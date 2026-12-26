#!/bin/bash
# Fertiges Spiel und alle Einzelteile in das GitHub-Verzeichnis legen (hochladen danach von Hand mit git push)
set -e; G=/home/claude/g; M=/home/claude/klang; S=/home/claude/server; R=/home/claude/atollo-repo; W=$R/werkstatt
cp $G/dist/*.{html,js,webmanifest,png} $R/; rm -rf $R/klang $W; cp -r $G/dist/klang $R/klang; mkdir -p $W/spiel/src/web $W/musik $R/server/test
cp -r $G/test $G/build $G/package.json $W/spiel/; cp $G/src/*.{js,css,html} $W/spiel/src/; cp $G/src/web/{sw.js,manifest.webmanifest} $W/spiel/src/web/
cp $M/{werk,stuecke,geraeusche,liefere,pruefe,klangbild,stimmung,tonart}.py $M/alt_laut.json $M/aus/tafel.json $W/musik/
cp $S/src/server.js $R/server/server.js; cp $S/package.json $R/server/; cp $S/test/*.mjs $R/server/test/
cp $G/test/werkstatt.md $W/LIESMICH.md; cp $G/test/aufbauen.sh $W/; du -sh $R/klang $W
