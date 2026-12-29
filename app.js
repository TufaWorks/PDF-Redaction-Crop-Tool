import * as pdfjs from './vendor/pdf.mjs';
import { PDFDocument } from './vendor/pdf-lib.esm.js';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.mjs',import.meta.url).href;

const $=id=>document.getElementById(id), sides=['top','bottom','left','right'];
let doc=null, page=1, busy=false, loading=false, cancelled=false, previewTask=null, revision=0, outputURL=null, renderTask=null;
for(const side of sides){
  const label=document.createElement('label'), span=document.createElement('span');
  span.textContent=side[0].toUpperCase()+side.slice(1);
  const n=document.createElement('input'); n.id=side; n.type='number'; n.min='0'; n.step='any'; n.value=side==='top'?1:side==='bottom'?70:0;
  n.setAttribute('aria-label',side+' amount');
  const u=document.createElement('select'); u.id=side+'unit'; u.setAttribute('aria-label',side+' unit');
  for(const unit of ['in','%','cm','mm','pt']) u.add(new Option(unit,unit));
  u.value=side==='bottom'?'%':'in'; label.append(span,n,u); $('margins').append(label);
}
function status(s){$('status').textContent=s;}
function clearOutput(){
  if(outputURL)URL.revokeObjectURL(outputURL);
  outputURL=null; $('download').hidden=true; $('download').removeAttribute('href');
}
function refresh(){
  const locked=busy||loading;
  for(const el of document.querySelectorAll('#settings input,#settings select,#file'))el.disabled=locked;
  $('clear').disabled=locked||!doc; $('cancel').disabled=!busy;
  $('page').disabled=locked||!doc;
  $('prev').disabled=locked||!doc||page<=1; $('next').disabled=locked||!doc||page>=doc.numPages;
  $('run').disabled=true;
  if(doc){
    $('page').value=page; $('page').max=doc.numPages; $('total').textContent='/ '+doc.numPages;
    try{const nums=selected();$('selection').textContent=nums.length+' of '+doc.numPages+' pages retained';$('run').disabled=locked;}
    catch(e){$('selection').textContent=e.message;}
  } else {$('total').textContent='/ —';$('selection').textContent='';}
}
function marginValues(w,h){
  const m=sides.map((side,i)=>{
    const n=Number($(side).value), u=$(side+'unit').value;
    if(!$(side).value.trim()||!Number.isFinite(n)||n<0)throw Error('Invalid '+side+' margin');
    return n*({in:72,cm:72/2.54,mm:72/25.4,pt:1,'%':(i<2?h:w)/100}[u]);
  });
  if(m[0]+m[1]>=h||m[2]+m[3]>=w)throw Error('Crop leaves no content');
  return m;
}
function selection(spec,n,empty){
  const a=new Set();
  if(!spec.trim()){if(empty)return a;throw Error('Empty keep selection');}
  for(const raw of spec.toLowerCase().split(',')){
    const t=raw.trim();
    if(['all','odd','even'].includes(t)){
      for(let i=1;i<=n;i++)if(t==='all'||i%2===(t==='odd'?1:0))a.add(i);
      continue;
    }
    const m=/^(\d+)(?:\s*-\s*(\d+))?$/.exec(t);
    if(!m)throw Error('Invalid page selector: '+t);
    const x=Number(m[1]),y=Number(m[2]||m[1]);
    if(x<1||y<x||y>n)throw Error('Page range outside document: '+t);
    for(let i=x;i<=y;i++)a.add(i);
  }
  return a;
}
function selected(){
  const keep=selection($('keep').value,doc.numPages,false),omit=selection($('omit').value,doc.numPages,true);
  const nums=[...keep].filter(x=>!omit.has(x)).sort((a,b)=>a-b);
  if(!nums.length)throw Error('No retained pages');return nums;
}
function crop(p,dpi){
  const v=p.getViewport({scale:1}), s=dpi/72, [t,b,l,r]=marginValues(v.width,v.height);
  const x=Math.ceil(l*s), y=Math.ceil(t*s), w=Math.floor((v.width-r)*s)-x, h=Math.floor((v.height-b)*s)-y;
  if(w<1||h<1)throw Error('Crop leaves no pixels');
  if(w*h>24000000||w>16384||h>16384)throw Error('Retained region exceeds canvas limits; reduce DPI');
  return {x,y,w,h,s,vp:p.getViewport({scale:s})};
}
async function stopPreview(){
  ++revision;
  const task=previewTask;
  if(task){task.cancel();try{await task.promise;}catch{}if(previewTask===task)previewTask=null;}
}
async function preview(){
  const pending=stopPreview();const rev=revision;await pending;
  if(!doc||busy||loading||rev!==revision)return;
  const current=doc, num=page;
  try{
    const p=await current.getPage(num);if(rev!==revision||current!==doc||busy)return;
    const v=p.getViewport({scale:1}),scale=Math.min(1,1000/v.width,1200/v.height),vp=p.getViewport({scale}),c=$('preview');
    c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);c.hidden=false;
    const ctx=c.getContext('2d',{alpha:false});
    const task=p.render({canvasContext:ctx,viewport:vp,background:'white',annotationMode:0});
    previewTask=task;await task.promise;if(previewTask===task)previewTask=null;
    if(rev!==revision)return;
    const [t,b,l,r]=marginValues(v.width,v.height).map(x=>x*scale);
    ctx.fillStyle='rgba(190,30,40,.35)';
    ctx.fillRect(0,0,c.width,t);ctx.fillRect(0,vp.height-b,c.width,b);
    ctx.fillRect(0,t,l,vp.height-t-b);ctx.fillRect(vp.width-r,t,r,vp.height-t-b);
    const dpi=Number($('dpi').value);
    if(!Number.isInteger(dpi)||dpi<72||dpi>600)throw Error('DPI must be 72–600');
    const box=crop(p,dpi), included=selected().includes(num);
    $('pageinfo').textContent=(included?'Retained':'Omitted')+' · Output region '+(box.w/box.s/72).toFixed(2)+' × '+(box.h/box.s/72).toFixed(2)+' in';
    status('Ready');
  }catch(e){if(rev===revision&&e.name!=='RenderingCancelledException'){$('pageinfo').textContent=e.message;status(e.message);}}
}
async function clearDocument(){
  await stopPreview();clearOutput();
  if(doc)await doc.destroy();doc=null;page=1;
  $('preview').width=$('preview').height=1;$('preview').hidden=true;
  $('pageinfo').textContent='Open a PDF to preview.';$('filename').textContent='Or drop a PDF here';$('file').value='';refresh();
}
async function loadFile(f){
  if(!f||busy||loading)return;
  loading=true;refresh();let task=null;
  try{
    await clearDocument();$('filename').textContent=f.name;status('Reading PDF…');
    task=pdfjs.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,enableXfa:false,stopAtErrors:true,
      cMapUrl:new URL('./vendor/cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('./vendor/standard_fonts/',import.meta.url).href,
      wasmUrl:new URL('./vendor/wasm/',import.meta.url).href});
    doc=await task.promise;page=1;
  }catch(e){if(task)try{await task.destroy();}catch{}status('Cannot open PDF: '+e.message);}
  finally{loading=false;refresh();if(doc)await preview();}
}
$('file').onchange=()=>loadFile($('file').files[0]);
for(const type of ['dragover','dragenter'])$('drop').addEventListener(type,e=>{e.preventDefault();if(!busy&&!loading)$('drop').classList.add('drag');});
$('drop').addEventListener('dragleave',()=>$('drop').classList.remove('drag'));
$('drop').addEventListener('drop',e=>{e.preventDefault();$('drop').classList.remove('drag');if(e.dataTransfer.files.length===1)loadFile(e.dataTransfer.files[0]);else status('Drop exactly one PDF');});
$('clear').onclick=async()=>{loading=true;refresh();try{await clearDocument();status('Choose a PDF');}finally{loading=false;refresh();}};
$('settings').oninput=()=>{clearOutput();refresh();preview();};
function go(n){if(!doc||busy||loading)return;page=Math.min(doc.numPages,Math.max(1,n||1));refresh();preview();}
$('prev').onclick=()=>go(page-1);$('next').onclick=()=>go(page+1);$('page').onchange=()=>go(Number($('page').value));
$('cancel').onclick=()=>{cancelled=true;if(renderTask)renderTask.cancel();status('Cancelling…');};
$('run').onclick=async()=>{
  if(!doc||busy||loading)return;
  busy=true;cancelled=false;clearOutput();refresh();$('progress').hidden=false;
  try{
    await stopPreview();
    const dpi=Number($('dpi').value);
    if(!Number.isInteger(dpi)||dpi<72||dpi>600)throw Error('DPI must be 72–600');
    const nums=selected(),out=await PDFDocument.create();
    $('progress').max=nums.length;$('progress').value=0;
    // Preflight every retained page before producing output.
    for(const num of nums){if(cancelled)throw Error('Cancelled');try{crop(await doc.getPage(num),dpi);}catch(e){throw Error('Page '+num+': '+e.message);}}
    for(const [i,num] of nums.entries()){
      if(cancelled)throw Error('Cancelled');
      status('Processing '+(i+1)+' / '+nums.length+' (source page '+num+')');
      const p=await doc.getPage(num),{x,y,w,h,s,vp}=crop(p,dpi),c=document.createElement('canvas');
      c.width=w;c.height=h;
      try{
        const ctx=c.getContext('2d',{alpha:false});
        if(!ctx)throw Error('Canvas allocation failed; reduce DPI');
        renderTask=p.render({canvasContext:ctx,viewport:vp,transform:[1,0,0,1,-x,-y],background:'white',annotationMode:0});
        await renderTask.promise;renderTask=null;
        if(cancelled)throw Error('Cancelled');
        // The only data that enters the new PDF are the pixels of this cropped canvas.
        const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image encoding failed')),'image/png'));
        const image=await out.embedPng(await blob.arrayBuffer());
        const op=out.addPage([w/s,h/s]);op.drawImage(image,{x:0,y:0,width:w/s,height:h/s});
      }finally{renderTask=null;c.width=c.height=0;p.cleanup();}
      $('progress').value=i+1;await new Promise(r=>setTimeout(r,0));
    }
    if(cancelled)throw Error('Cancelled');
    status('Saving PDF…');
    const bytes=await out.save();if(cancelled)throw Error('Cancelled');
    outputURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    $('download').href=outputURL;$('download').download='redacted.pdf';$('download').hidden=false;
    status('Completed '+nums.length+' pages. Inspect before sharing.');
  }catch(e){status(cancelled?'Cancelled. No output created.':e.message);}
  finally{busy=false;$('progress').hidden=true;refresh();}
};
if('serviceWorker'in navigator){
  const timer=setTimeout(()=>{$('offline').textContent='Offline setup pending — online use available';},30000);
  navigator.serviceWorker.register('./sw.js').then(reg=>{
    const observe=worker=>{if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active){clearTimeout(timer);$('offline').textContent='Offline setup failed — online use available';}});};
    observe(reg.installing);reg.addEventListener('updatefound',()=>observe(reg.installing));
    return navigator.serviceWorker.ready;
  }).then(()=>{clearTimeout(timer);$('offline').textContent='Offline ready';}).catch(()=>{clearTimeout(timer);$('offline').textContent='Offline setup failed — online use available';});
}else $('offline').textContent='Offline installation unavailable';
refresh();status('Choose a PDF');
