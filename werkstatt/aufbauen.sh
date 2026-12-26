#!/bin/bash
# Arbeitsordner aus dem GitHub-Verzeichnis wiederherstellen. Aufruf aus dem Ordner werkstatt
set -e; W=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$W"); mkdir -p /home/claude/{g,klang/aus,server/src}
cp -r $W/spiel/* /home/claude/g/; mkdir -p /home/claude/g/src/web; cp $R/*.png /home/claude/g/src/web/; cp -r $R/klang /home/claude/g/src/klang
cp $W/musik/*.py $W/musik/alt_laut.json /home/claude/klang/; cp $W/musik/tafel.json /home/claude/klang/aus/
cp $R/server/server.js /home/claude/server/src/; sed "s#\"server.js\"#\"src/server.js\"#" $R/server/wrangler.jsonc > /home/claude/server/wrangler.jsonc; cp $R/server/package.json /home/claude/server/; cp -r $R/server/test /home/claude/server/
cd /home/claude/g && npm install --no-audit --no-fund; cd /home/claude/server && npm install --no-audit --no-fund
