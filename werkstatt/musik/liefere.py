"""Fertige Aufnahmen ins Spiel legen: Dateiname enthält eine Prüfzahl, dadurch darf jeder Browser sie für immer behalten."""
import json, hashlib, os, shutil, glob, re
Z = '/home/claude/g/src/klang/'; os.makedirs(Z, exist_ok=True); J = json.load(open('aus/tafel.json')); L = {'jungle': (92, 48), 'sahara': (84, 44), 'ice': (66, 32), 'dragon': (76, 40), 'neon': (98, 52), 'tokyo': (80, 40)}; O, da = {}, set()
def lege(q, n):
    h = hashlib.sha256(open(q, 'rb').read()).hexdigest()[:6]; f = f'{n}-{h}.mp3'; shutil.copy(q, Z + f); da.add(f); return 'klang/' + f
for w, (bpm, takte) in L.items():
    s = {}
    for n, v in J[w].items(): s.setdefault(re.sub(r'\d$', '', n), []).append([round(v[0], 3), round(v[1], 3)])
    O[w] = {'m': lege(f'aus/{w}.mp3', w + '-musik'), 'l': round(takte * 4 * 60 / bpm, 6), 't': lege(f'aus/{w}-t.mp3', w + '-toene'), 's': s}
for f in os.listdir(Z):
    if f not in da: os.remove(Z + f)
json.dump(O, open('/home/claude/g/build/klang.json', 'w'), separators=(',', ':')); print(len(json.dumps(O)), 'Zeichen Tafel,', round(sum(os.path.getsize(Z + f) for f in da) / 1e6, 1), 'MB in', len(da), 'Dateien')
