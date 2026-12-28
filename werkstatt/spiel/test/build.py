# Baut eine einzige, lesbare index.html aus allen Quelldateien
import json,os,sys
B='/home/claude/g/';S=lambda f:open(B+'src/'+f,encoding='utf8').read()
ORDER=['core','engine','shape','gfx','kit','tile','board','w_jungle','w_sahara','w_ice','w_dragon','w_neon','w_tokyo','figures','life','stage','audio','net','theme','ui','sim','rule','menu','blick','bell','main']
rd=lambda p,d:open(B+'build/'+p,encoding='utf8').read() if os.path.exists(B+'build/'+p) else d
demo=rd('demo.json','null');thumbs=rd('thumbs.json','{}');klang=rd('klang.json','null')
js='\n\n'.join(S(f+'.js').rstrip() for f in ORDER)
data='/* Startbild-Aufbau und Vorschaubilder der Welten (mit der eigenen 3D-Grafik gerendert) */\nconst DEMO='+demo+';\nconst THUMBS='+thumbs+';\n/* Echte Aufnahmen je Welt: m = Musikstück, l = Länge der Schleife, t = Geräusche, s = wo welches Geräusch in der Datei liegt [Beginn, Dauer] */\nconst KLANG='+klang+';\n'
CDN='three@0.159.0/build/three.min.js'
out=f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#0b0806">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="description" content="Atollo ist ein Legespiel in 3D für bis zu zwölf Leute: Karten anlegen, Inseln schließen, Punkte holen. Sechs Welten, online mit Einladungscode.">
<meta name="claude:search" content="Atollo, 3D-Legespiel im Browser für bis zu zwölf Leute, Inseln, Brücken, Leuchttürme, sechs Welten, Online-Räume mit Code">
<title>Atollo Legespiel</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23120c06'/%3E%3Cpath d='M32 9c13 0 23 9 22 22s-9 24-22 24S9 45 10 32 19 9 32 9Zm1 13c-7 0-11 4-11 10s4 10 10 10 11-4 11-10-4-10-10-10Z' fill='%23dcb45c' fill-rule='evenodd'/%3E%3C/svg%3E">
<script>
// Als App auf den Startbildschirm: nur auf der eigenen Seite, nicht in einer eingebetteten Vorschau
if(location.protocol==='https:'&&self===top&&!self.claude)document.head.insertAdjacentHTML('beforeend','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png">');
</script>
<style>
{rd('fonts.css','')}
{S('style.css').rstrip()}
</style>
</head>
<body>
{S('page.html').rstrip()}
<script src="https://cdn.jsdelivr.net/npm/{CDN}"></script>
<script>self.THREE||document.write('<script src="https://unpkg.com/{CDN}"><\\/script>')</script>
<script>
{data}
{js}
</script>
</body>
</html>
"""
os.makedirs(B+'dist',exist_ok=True)
import shutil
for f in os.listdir(B+'src/web'):shutil.copy(B+'src/web/'+f,B+'dist/'+f)
if os.path.isdir(B+'src/klang'):shutil.rmtree(B+'dist/klang',ignore_errors=True);shutil.copytree(B+'src/klang',B+'dist/klang')
open(B+'dist/index.html','w',encoding='utf8').write(out);print('index.html',len(out.encode()),'Byte')
