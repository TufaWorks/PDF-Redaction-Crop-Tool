import io, fitz
from PIL import Image
src=fitz.open('tests/fixture.pdf')
for name in ('tests/output.pdf', 'tests/custom-output.pdf'):
    out=fitz.open(name)
    assert len(out)==2 and out.embfile_count()==0 and out.metadata.get('author')!='METADATA SECRET'
    for q,n in zip(out,[0,2]):
        w,h=src[n].rect.width,src[n].rect.height
        expected=(int(w*2),int(h*.3*2)-144)
        assert len(q.get_images())==1 and not q.get_text() and not list(q.annots() or []) and not q.get_links()
        assert q.get_images()[0][2:4]==expected
        img=Image.open(io.BytesIO(out.extract_image(q.get_images()[0][0])['image'])).convert('RGB')
        assert img.getpixel((img.width-10,10))==(0,255,0)
        assert img.getpixel((img.width-10,img.height-10))==(0,255,0)
        for r,g,b in img.getdata():
            assert not(r>230 and g<20 and b<20) and not(b>230 and g<20 and r<20)
    assert b'SECRET' not in open(name,'rb').read()
print('PASS: exact inward-rounded geometry, no excluded red/blue pixel bands, image-only pages, no retained source text, links, annotations, attachment or author metadata.')
