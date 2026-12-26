# Schriften auf die nötigen Zeichen kürzen und als Base64 ablegen
import subprocess,base64,os,sys
B='/home/claude/g/node_modules/@fontsource/';txt=''.join(chr(c) for c in range(32,127))+'äöüÄÖÜßéèêáàóçñğışİĞŞ„“”‚‘’–—…·×•°€+−'
F=[('Marcellus',400,'marcellus',400),('Cinzel',400,'cinzel',600),('Chakra Petch',500,'chakra-petch',500),('Chakra Petch',700,'chakra-petch',700),('Zen Antique',400,'zen-antique',400),('Barlow',500,'barlow',500),('Barlow',700,'barlow',700)]
o=[];tot=0
for fam,w,d,src in F:
    p=f'{B}{d}/files/{d}-latin-{src}-normal.woff2';e=p.replace('-latin-','-latin-ext-');t='/tmp/f.woff2'
    subprocess.run(['pyftsubset',p,'--text='+txt,'--flavor=woff2','--layout-features=kern,liga,tnum,lnum','--output-file='+t],check=True)
    b=open(t,'rb').read();tot+=len(b);rng='100 599' if fam in('Barlow','Chakra Petch') and w==500 else '600 900' if w==700 else '100 900'
    o.append(f'@font-face{{font-family:"{fam}";font-weight:{rng};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format("woff2")}}')
open('/home/claude/g/build/fonts.css','w').write('\n'.join(o));print('Schriften',tot,'Byte')
