import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = 'dist';
fs.rmSync(root,{recursive:true,force:true});
fs.mkdirSync(root+'/vendor',{recursive:true});
for(const f of ['index.html','style.css','app.js','bootstrap.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png']) fs.copyFileSync(f,root+'/'+f);
for(const f of ['pdf.mjs','pdf.worker.mjs']) fs.copyFileSync('node_modules/pdfjs-dist/legacy/build/'+f,root+'/vendor/'+f);
fs.copyFileSync('node_modules/pdf-lib/dist/pdf-lib.esm.js',root+'/vendor/pdf-lib.esm.js');
for(const d of ['cmaps','standard_fonts','wasm']) if(fs.existsSync('node_modules/pdfjs-dist/'+d)) fs.cpSync('node_modules/pdfjs-dist/'+d,root+'/vendor/'+d,{recursive:true});
fs.copyFileSync('node_modules/pdfjs-dist/LICENSE',root+'/vendor/pdfjs-dist-LICENSE.txt');
fs.copyFileSync('node_modules/pdf-lib/LICENSE.md',root+'/vendor/pdf-lib-LICENSE.md');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
fs.copyFileSync('sw-template.js',root+'/sw.js');
const files=walk(root).sort();
const hash=createHash('sha256');
for(const f of files) hash.update(fs.readFileSync(f));
const sw=root+'/sw.js';
fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replace('__BUILD_HASH__',hash.digest('hex').slice(0,16)));
fs.writeFileSync(root+'/assets.json',JSON.stringify(['./',...files.map(f=>'./'+f.slice(root.length+1)),'./assets.json']));

/* Ship the same immutable assets in one binary archive for reliable first-time offline caching. */
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.wasm':'application/wasm','.ttf':'font/ttf','.pfb':'application/octet-stream'};
const assets=JSON.parse(fs.readFileSync(root+'/assets.json','utf8'));
let offset=0;
const chunks=[],entries=[];
for(const url of assets){
  const f=url==='./'?root+'/index.html':root+'/'+url.slice(2);
  const bytes=fs.readFileSync(f);
  entries.push({url,offset,length:bytes.length,type:mime[path.extname(f)]||'application/octet-stream'});
  chunks.push(bytes);offset+=bytes.length;
}
const header=Buffer.from(JSON.stringify(entries),'utf8'),prefix=Buffer.alloc(4);
prefix.writeUInt32LE(header.length);
fs.writeFileSync(root+'/offline.bundle',Buffer.concat([prefix,header,...chunks]));
