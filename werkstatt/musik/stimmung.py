"""Prüft jeden gespielten Ton: klingt die Aufnahme wirklich in der notierten Höhe? Messung mit YIN auf dem fertigen Einzelton."""
import sys, collections, numpy as np
import werk, stuecke
from werk import *
noten = collections.Counter(); aktuell = ['']
alt = Spur.note
def merke(s, k, schlag, m, laenge, v=.7, r=None, st=None, **kw):
    if m is not None: noten[(aktuell[0], k.name, round(midi(m)), st if st is not None else (0 if v < .45 else 1 if v < .8 else 2))] += 1
Spur.note = merke
KL = {}
_i = Klang.__init__
def init(s, *a, **k): _i(s, *a, **k); KL[s.name] = s
Klang.__init__ = init
F = {'jungle': stuecke.dschungel, 'sahara': stuecke.sahara, 'ice': stuecke.eis, 'dragon': stuecke.drachenreich, 'neon': stuecke.neon, 'tokyo': stuecke.tokio}
for n, f in F.items():
    aktuell[0] = n; f()
def yin(x, lo, hi):
    n = min(len(x), 12000); x = x[:n].astype(np.float64); W = n // 2; t0, t1 = int(SR / hi), min(W - 2, int(SR / lo))
    S = np.fft.rfft(x, 2 * n); a = np.fft.irfft(np.conj(np.fft.rfft(x[:W], 2 * n)) * S)[:W]; e = np.concatenate([[0], np.cumsum(x * x)]); d = e[W] + e[np.arange(W) + W] - e[np.arange(W)] - 2 * a
    c = d.copy(); c[0] = 1; c[1:] = d[1:] * np.arange(1, W) / (np.cumsum(d[1:]) + 1e-12); q = c[t0:t1]; i = np.argmax(q < .15) if (q < .15).any() else np.argmin(q)
    while i + 1 < len(q) and q[i + 1] < q[i]: i += 1
    i += t0; a_, b_, c_ = c[i - 1], c[i], c[i + 1]; i = i + .5 * (a_ - c_) / (a_ - 2 * b_ + c_ + 1e-12); return SR / i, b_
r = np.random.default_rng(1); schlecht = collections.defaultdict(list); alle = collections.defaultdict(list)
for (st_, k, m, st), z in sorted(noten.items()):
    if k not in KL: continue
    y = ton(KL[k], m, 1.2, r, st).mean(1); p = int(np.argmax(np.abs(y) > np.abs(y).max() * .4)); best = None
    for off in (.05, .12, .25, .45):
        w = y[p + int(off * SR):p + int(off * SR) + 12000]
        if len(w) < 9000 or np.abs(w).max() < .004: continue
        f, g = yin(w, 24, 4600); c = 1200 * np.log2(f / hz(m))
        if best is None or g < best[1]: best = (c, g)
    if best is None: continue
    alle[k].append((m, best[0], best[1], st_, z))
for k, L in alle.items():
    c = np.array([q[1] for q in L]); g = np.array([q[2] for q in L]); w = np.array([q[4] for q in L]); fein = c[np.abs(c) < 80]
    aus = [(q[3], q[0], round(q[1]), round(q[2], 2), q[4]) for q in L if abs(q[1]) > 22 and q[2] < .35]
    print(f'{k:12s} Töne {len(L):3d} von {min(q[0] for q in L)} bis {max(q[0] for q in L)} | mittlere Abweichung {np.median(fein) if len(fein) else 0:+.0f} Cent, Streuung {fein.std() if len(fein) else 0:.0f} |', 'auffällig:' if aus else 'ok', aus[:9])
