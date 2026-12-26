# Kontaktbogen: python3 test/sheet.py spalten breite datei…
import sys
from PIL import Image
c=int(sys.argv[1]);w=int(sys.argv[2]);f=[Image.open('shots/'+x+'.png').convert('RGB') for x in sys.argv[3:]]
q=w//c;im=[i.resize((q,round(i.height*q/i.width)),Image.LANCZOS) for i in f]
rows=[im[i:i+c] for i in range(0,len(im),c)];h=sum(max(i.height for i in r) for r in rows)
o=Image.new('RGB',(w,h));y=0
for r in rows:
    for k,i in enumerate(r):o.paste(i,(k*q,y))
    y+=max(i.height for i in r)
o.save('shots/m.png')
