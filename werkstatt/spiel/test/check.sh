#!/bin/bash
# Baut die Seite und prüft die Schreibweise des Programms
cd /home/claude/g && python3 test/build.py && python3 - <<'P' && node --check /tmp/atollo_check.js && echo "Schreibweise ok"
import re
s=open('/home/claude/g/dist/index.html',encoding='utf8').read()
open('/tmp/atollo_check.js','w').write(max(re.findall(r'<script>(.*?)</script>',s,re.S),key=len))
P
