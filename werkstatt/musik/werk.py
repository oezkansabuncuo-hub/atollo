"""Kleines Tonstudio für Atollo: spielt Noten mit echten Aufnahmen (VSCO 2 CE und Virtuosity Drums, beide CC0),
mischt mit Raumklang und schreibt fertige Stücke. Zeiten in Schlägen, Tonhöhen als MIDI-Zahl oder Name (C4 = mittleres C)."""
import numpy as np, os, re, glob, hashlib, pickle, subprocess, warnings
import scipy.signal as sg
from scipy.io import wavfile
warnings.filterwarnings('ignore')
SR = 44100
Q = '/home/claude/klang/quellen/'
V = Q + 'vsco/'
LAGER = '/home/claude/klang/lager/'
os.makedirs(LAGER, exist_ok=True)
NAMEN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(n):
    if not isinstance(n, str): return float(n)
    m = re.match(r'^([A-G])([#b]?)(-?\d)$', n)
    return NAMEN[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)


def lade(pfad):
    if pfad.endswith('.wav'):
        try:
            sr, x = wavfile.read(pfad)
            if x.dtype == np.int16: x = x / 32768.0
            elif x.dtype == np.int32: x = x / 2147483648.0
            elif x.dtype == np.uint8: x = (x - 128) / 128.0
            x = np.asarray(x, np.float32)
        except Exception:
            sr, x = None, None
    else: sr, x = None, None
    if x is None:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', pfad, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        x = np.frombuffer(r, np.float32).reshape(-1, 2).copy(); sr = SR
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x[:, :2]
    if sr != SR:
        g = np.gcd(sr, SR); x = sg.resample_poly(x, SR // g, sr // g, axis=0).astype(np.float32)
    return x


def grundton(x, soll, okts=(0, 12, -12)):
    """Tatsächliche Tonhöhe nahe am Namen (auf Bruchteile eines Halbtons genau)."""
    m = x.mean(1); e = np.abs(m); p = int(np.argmax(e > e.max() * .5)); s = m[p + int(.06 * SR):p + int(.06 * SR) + 32768]
    if len(s) < 6000: s = m[p:p + 16384]
    if len(s) < 3000: return soll
    s = s * np.hanning(len(s)); n = 1 << 18; F = np.abs(np.fft.rfft(s, n)); fr = np.fft.rfftfreq(n, 1 / SR)
    best, bw = soll, -1
    for okt in okts:
        for c in np.arange(-1.2, 1.21, .04):
            f = hz(soll + okt + c); w = 0
            for h in range(1, 7):
                i = int(round(f * h / SR * n))
                if i < len(F) - 2: w += F[i - 1:i + 2].max() / h ** .4
            w *= {0: 1, 12: .80, -12: .62}[okt]
            if w > bw: bw, best = w, soll + okt + c
    return best


class Klang:
    """Ein Instrument: Zonen mit Tonhöhe, Lautstärkestufe und Wechselaufnahmen."""
    def __init__(s, name, muster, oktave=1, stufen=None, ton=True, vor=.003, stumm=None, angleich=.8):
        s.name = name; key = hashlib.md5(repr((name, muster, oktave, stufen, ton, vor, angleich, 'v5')).encode()).hexdigest()[:12]; lp = LAGER + name.replace(' ', '_') + '_' + key + '.pkl'
        if os.path.exists(lp):
            s.zonen = pickle.load(open(lp, 'rb')); s.stufen_naeher(); return
        s.zonen = []
        for p in sorted(sum([glob.glob(m if m.startswith('/') else V + m, recursive=True) for m in ([muster] if isinstance(muster, str) else muster)], [])):
            b = os.path.basename(p)
            if stumm and re.search(stumm, b): continue
            x = lade(p); e = np.abs(x).max(1); mx = e.max()
            if mx < 1e-4: continue
            a = int(np.argmax(e > mx * (.02 if ton else .03))); x = x[max(0, a - int(vor * SR)):]
            st = 1
            if stufen:
                for i, q in enumerate(stufen):
                    if re.search(q, b): st = i
            root = None
            if ton:
                m = re.search(r'(?:^|_|-)([A-G]#?)(-?\d)(?=_|\.|$)', b)
                if not m: continue
                soll = midi(m[1] + str(int(m[2]) + oktave)); root = (soll, grundton(x, soll))
            r = np.sqrt((x[int(.02 * SR):int(.6 * SR)] ** 2).mean()) + 1e-6
            s.zonen.append({'root': root, 'st': st, 'x': x, 'rms': r, 'b': b})
        if ton and s.zonen:  # Lautstärke der einzelnen Töne angleichen, je Stufe
            for st in {z['st'] for z in s.zonen}:
                Z = [z for z in s.zonen if z['st'] == st]; med = np.median([z['rms'] for z in Z])
                for z in Z: z['x'] = z['x'] * (med / z['rms']) ** angleich
        if ton and s.zonen:  # Welche Oktave die Dateinamen meinen, entscheidet die Mehrheit. Danach nur noch fein nachmessen
            o = 12 * int(np.round(np.median([(z['root'][1] - z['root'][0]) / 12 for z in s.zonen])))
            for z in s.zonen: z['root'] = grundton(z['x'], z['root'][0] + o, (0,))
        if not s.zonen: raise SystemExit(f'Keine Aufnahmen für {name}: {muster}')
        mx = max(np.abs(z['x']).max() for z in s.zonen)
        for z in s.zonen: z['x'] = (z['x'] / mx).astype(np.float32)
        pickle.dump(s.zonen, open(lp, 'wb')); s.stufen_naeher()

    def stufen_naeher(s, teil=.72):
        """Leise und laute Aufnahmen liegen bis zu 25 dB auseinander. Davon bleibt nur ein Rest, die Betonung kommt aus der Partitur."""
        m = {st: np.median([20 * np.log10(np.sqrt((z['x'][:int(.6 * SR)].astype(np.float64) ** 2).mean()) + 1e-9) for z in s.zonen if z['st'] == st]) for st in {z['st'] for z in s.zonen}}; r = max(m.values())
        for z in s.zonen: z['x'] = z['x'] * np.float32(10 ** ((r - m[z['st']]) * teil / 20))

    def waehle(s, m, st, r):
        Z = s.zonen
        if m is not None and Z[0]['root'] is not None:
            S = sorted({z['st'] for z in Z}); st = min(S, key=lambda q: abs(q - st)); Z = [z for z in Z if z['st'] == st]
            d = min(abs(z['root'] - m) for z in Z); Z = [z for z in Z if abs(z['root'] - m) < d + .6]
        else:
            S = sorted({z['st'] for z in Z}); st = min(S, key=lambda q: abs(q - st)); Z = [z for z in Z if z['st'] == st]
        return Z[r.integers(len(Z))]


def cubic(x, pos):
    i = pos.astype(np.int64); f = (pos - i)[:, None].astype(np.float32); n = len(x) - 1
    a, b, c, d = x[np.clip(i - 1, 0, n)], x[np.clip(i, 0, n)], x[np.clip(i + 1, 0, n)], x[np.clip(i + 2, 0, n)]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def ton(k, m, dur, r, st=1, an=.0, ab=.12, versatz=0., gleit=None):
    """Ein Ton von dur Sekunden. an/ab: Ein- und Ausblenden, gleit: Halbtöne, von denen er herkommt."""
    z = k.waehle(m, st, r); x = z['x']; q = 1.0 if z['root'] is None or m is None else 2 ** ((m - z['root']) / 12)
    n = int((dur + ab) * SR); n = min(n, int((len(x) - versatz * SR - 3) / q))
    if n < 64: return np.zeros((64, 2), np.float32)
    p = np.arange(n) * q
    if gleit: g = 2 ** (gleit * np.exp(-np.arange(n) / (SR * .035)) / 12); p = np.cumsum(g) * q
    y = cubic(x, p + versatz * SR); N = len(y); e = np.ones(N, np.float32)
    if an: a = min(N, int(an * SR)); e[:a] = np.sin(np.linspace(0, np.pi / 2, a))
    a = min(N, max(32, int(ab * SR))); e[-a:] *= np.cos(np.linspace(0, np.pi / 2, a)) ** 1.5
    return y * e[:, None]


class Spur:
    """Eine Spur im Mischpult."""
    def __init__(s, st, name, pan=0., gain=1., hall=.2, breite=1., tief=None, hoch=None):
        s.st, s.name, s.pan, s.gain, s.hall, s.breite, s.tief, s.hoch = st, name, pan, gain, hall, breite, tief, hoch
        s.x = np.zeros((st.n, 2), np.float32)

    def rein(s, t, y, g=1., pan=None):
        i = int(t * SR)
        if i < 0: y = y[-i:]; i = 0
        n = min(len(y), s.st.n - i)
        if n <= 0: return
        p = s.pan if pan is None else pan; w = s.breite; mi = y[:n].mean(1, keepdims=True); y2 = mi + (y[:n] - mi) * w
        s.x[i:i + n] += y2 * g * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], np.float32) * 1.414

    def note(s, k, schlag, m, laenge, v=.7, r=None, st=None, an=0., ab=.12, wackel=.006, gleit=None, versatz=0.):
        r = r or s.st.r; t = s.st.zeit(schlag) + r.normal(0, wackel); d = s.st.zeit(schlag + laenge) - s.st.zeit(schlag)
        s.rein(max(0, t), ton(k, midi(m) if m is not None else None, d, r, st if st is not None else (0 if v < .45 else 1 if v < .8 else 2), an, ab, versatz, gleit), v * r.uniform(.93, 1.07))


class Stueck:
    def __init__(s, bpm, takte, schlaege=4, nachklang=4.5, seed=1, swing=0.):
        s.bpm, s.takte, s.sl, s.swing = bpm, takte, schlaege, swing; s.dauer = takte * schlaege * 60 / bpm; s.n = int((s.dauer + nachklang) * SR); s.r = np.random.default_rng(seed); s.spuren = []

    def zeit(s, b):
        if s.swing:  # Sechzehntel nach hinten ziehen
            i = np.floor(b * 4 + 1e-6);
            if int(i) % 2: b = b + s.swing / 4
        return b * 60 / s.bpm

    def spur(s, *a, **k): q = Spur(s, *a, **k); s.spuren.append(q); return q

    def mische(s, raum=2.4, hell=.5, ziel=-18., duck=None, breit=1.0, hallpegel=1.0, name='', druck=2.0):
        tr, ha = np.zeros((s.n, 2), np.float64), np.zeros((s.n, 2), np.float64); s.anteile = {}
        for q in s.spuren:
            x = q.x.astype(np.float64)
            if q.tief: x = sg.sosfilt(sg.butter(2, q.tief, 'hp', fs=SR, output='sos'), x, axis=0)
            if q.hoch: x = sg.sosfilt(sg.butter(2, q.hoch, 'lp', fs=SR, output='sos'), x, axis=0)
            if np.abs(x).max() < 1e-5: continue
            x *= 10 ** ((PEGEL.get(name, {}).get(q.name, -8) - lufs(x)) / 20); s.anteile[q.name] = PEGEL.get(name, {}).get(q.name, -8)
            if duck and q.name in duck[1]: x *= duck[0][:s.n, None]
            tr += x; ha += x * q.hall
        h = raumklang(raum, hell); w = np.stack([sg.oaconvolve(ha[:, c], h[:, c])[:s.n] for c in (0, 1)], 1); y = tr + w * hallpegel
        y = sg.sosfilt(sg.butter(2, 32, 'hp', fs=SR, output='sos'), y, axis=0)
        # sanfter Summenkompressor
        e = np.sqrt(sg.lfilter([1 - np.exp(-1 / (.05 * SR))], [1, -np.exp(-1 / (.05 * SR))], (y ** 2).mean(1))); med = np.percentile(e[e > 1e-5], 70); g = np.minimum(1, (np.maximum(e, 1e-6) / med) ** (1 / druck - 1)); g = sg.lfilter([1 - np.exp(-1 / (.08 * SR))], [1, -np.exp(-1 / (.08 * SR))], g); y *= g[:, None]
        m, si = y.mean(1), (y[:, 0] - y[:, 1]) / 2 * breit; y = np.stack([m + si, m - si], 1)
        y *= 10 ** ((ziel - lufs(y)) / 20); pk = np.abs(y).max()
        if pk > .89:  # weiche Spitzenbegrenzung
            t = .62; a = np.abs(y); over = a > t; y[over] = np.sign(y[over]) * (t + (.89 - t) * np.tanh((a[over] - t) / (.89 - t)))
        s.y = y; return y


# Lautheit jeder Spur gegenüber der Melodie (0), gemessen nur dort, wo sie spielt
PEGEL = {
    'jungle': dict(marimba=-6, harfe=-10, bass=-6, pizz=-14, floete=0, klarinette=-1, streicher=-10, geigen=-3, glock=-16, shaker=-19, congas=-9, log=-12),
    'sahara': dict(oud=-4, oud_hoch=-10, bass=-8, bordun=-13, oboe=0, geigen=-2, violen=-6, dum=-6, tek=-10, schellen=-18, metall=-18),
    'ice': dict(klavier=-2, harfe=-14, glock=-16, flaeche=-11, cello=-2, geige=-1, klarinette=-3, bass=-13),
    'dragon': dict(celli_spic=-5, bass_spic=-9, violen_spic=-11, hoerner=0, hoerner2=-6, posaunen=-7, tuba=-10, geigen=-2, tremolo=-13, celli=-9, pauken=-5, grosse=-6, trommeln=-8, becken=-13, amboss=-22),
    'neon': dict(bass=-5, arp=-10, flaeche=-8, lead=-1, glanz=-17, kick=-4, snare=-6, hihat=-17, becken=-15, regen=-40),
    'tokyo': dict(klavier=-3, bass=-6, koto=0, floete=-1, glock=-18, streicher=-14, kick=-6, snare=-9, hihat=-19, knistern=-34)}

_ir = {}
def raumklang(rt, hell):
    k = (rt, hell)
    if k in _ir: return _ir[k]
    r = np.random.default_rng(7); n = int(rt * 1.25 * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for lo, hi, f in ((40, 250, 1.0), (250, 900, 1.05), (900, 2600, .92), (2600, 6000, .62), (6000, 13000, .36)):
        b = sg.butter(2, [lo, hi], 'bp', fs=SR, output='sos')
        for c in (0, 1): o[:, c] += sg.sosfilt(b, r.normal(0, 1, n)) * 10 ** (-3 * t / (rt * f)) * (hell if lo >= 2600 else 1)
    an = np.clip(t / .035, 0, 1) ** 1.5; o *= an[:, None]
    for d, g in ((.011, .5), (.017, .42), (.023, .38), (.031, .30), (.041, .24), (.053, .2)):
        o[int(d * SR), 0] += g * 6; o[int((d + .0037) * SR), 1] += g * 6
    o /= np.sqrt((o ** 2).sum(0)); _ir[k] = o; return o


def lufs(y):
    """Lautheit nach ITU BS.1770 (mit Gating)."""
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; b2, a2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
    z = sg.lfilter(b2, a2, sg.lfilter(b1, a1, y, axis=0), axis=0); n, h = int(.4 * SR), int(.1 * SR); c = np.concatenate([[0], np.cumsum((z ** 2).sum(1))]); i = np.arange(0, len(z) - n, h); P = (c[i + n] - c[i]) / n + 1e-12; L = -.691 + 10 * np.log10(P); g = L > -70; L2 = -.691 + 10 * np.log10(P[g].mean()) - 10; g &= L > L2
    return -.691 + 10 * np.log10(P[g].mean())


def ausgleich(y, dauer, ziel=-19., staerke=.5, hoch=6., runter=2.):
    """Leise Stellen sanft anheben, damit man im Hintergrund immer etwas hört. Läuft über die Schleife glatt durch."""
    n = int(dauer * SR); z = y[:n].copy(); k = min(len(y) - n, n); z[:k] += y[n:n + k]; B = SR // 2; m = n // B
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; b2, a2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
    e = (sg.lfilter(b2, a2, sg.lfilter(b1, a1, z, axis=0), axis=0) ** 2).sum(1); E = np.array([e[i * B:(i + 1) * B].mean() for i in range(m)]); w = np.hanning(17)[1:-1]; w /= w.sum()
    rund = lambda x, w: np.convolve(np.concatenate([x[-(len(w) // 2):], x, x[:len(w) // 2]]), w, 'valid'); L = -.691 + 10 * np.log10(rund(E, w) + 1e-9); g = np.clip(staerke * (ziel - L), -runter, hoch); v = np.hanning(11)[1:-1]; v /= v.sum(); g = rund(g, v)
    t = np.arange(len(y)) % n / B - .5; y = y * 10 ** (np.interp(t, np.arange(m), g, period=m) / 20)[:, None]; y *= 10 ** ((ziel - lufs(y)) / 20)
    if np.abs(y).max() > .8: u = .55; a = np.abs(y); o = a > u; y[o] = np.sign(y[o]) * (u + (.8 - u) * np.tanh((a[o] - u) / (.8 - u)))
    return y


def schreibe(y, name, kbit=112):
    p = f'/home/claude/klang/aus/{name}'; os.makedirs(os.path.dirname(p), exist_ok=True); wavfile.write(p + '.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + '.wav', '-c:a', 'libmp3lame', '-b:a', f'{kbit}k', '-ac', '2', p + '.mp3'], check=True); return os.path.getsize(p + '.mp3')


def melodie(text, start=0.):
    """'D5:1 E5:.5 -:1 F#5:2' -> [(Schlag, Ton, Länge)], - ist eine Pause, ~ vor dem Ton: hineingleiten."""
    o, t = [], start
    for w in text.replace('|', ' ').split():
        n, l = w.split(':'); l = float(l)
        if n != '-': o.append((t, n.lstrip('~'), l, n[0] == '~'))
        t += l
    return o
