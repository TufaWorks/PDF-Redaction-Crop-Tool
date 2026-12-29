import fitz
from pathlib import Path
p=fitz.open()
for i in range(4):
 q=p.new_page(width=612 if i!=2 else 500,height=792 if i!=2 else 700)
 if i==2:q.set_rotation(90)
 # paint visible page in coordinate system of the displayed page
 w,h=q.rect.width,q.rect.height
 for box,color in [(fitz.Rect(0,0,w,72),(1,0,0)),(fitz.Rect(0,72,w,h*.3),(0,1,0)),(fitz.Rect(0,h*.3,w,h),(0,0,1))]:
  q.draw_rect(box*q.derotation_matrix,color=None,fill=color)
 q.insert_text((20,25),'SECRET TOP '+str(i+1))
 q.insert_text((20,120),'KEEP '+str(i+1))
 q.insert_text((20,400),'SECRET BOTTOM '+str(i+1))
 q.insert_text((100,120),'HIDDEN SECRET',render_mode=3)
 q.add_text_annot((50,120),'ANNOTATION SECRET')
p.set_metadata({'author':'METADATA SECRET','title':'SECRET SOURCE'})
p.embfile_add('secret.txt',b'SECRET ATTACHMENT')
p.save('tests/fixture.pdf')
