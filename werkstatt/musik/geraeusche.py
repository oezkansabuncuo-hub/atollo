"""Geräusche von Atollo aus echten Aufnahmen: Karten, Figuren, Töne, Siegesmusik und Umgebung.
Je Welt eine Datei. Vorn steht ein kurzer Knack, damit das Spiel die genaue Lage im Browser findet.
Quellen (alle CC0 oder gemeinfrei): VSCO 2 CE, Virtuosity Drums, Kenney Casino/Impact/RPG/Interface, rubberduck (OpenGameArt), kvgarlic, felix.blume, ezwa, Lisa Redfern."""
import sys, json, zlib
import stuecke
from werk import *
sys.path.insert(0, '/tmp')
KEN, NAT = Q + 'kenney/audio/', Q + 'natur/'
K, T, D = stuecke.K, stuecke.T, stuecke.D
ALT = json.load(open('/home/claude/klang/alt_laut.json'))
G_FX, G_AMB = 6.78, 10.8            # so viel leiser kommen Effekte und Umgebung bei Standardreglern an
WELTEN = ('jungle', 'sahara', 'ice', 'dragon', 'neon', 'tokyo')


def _k(y):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]; b2, a2 = [1, -2, 1], [1, -1.99004745483398, .99007225036621]
    return sg.lfilter(b2, a2, sg.lfilter(b1, a1, y, axis=0), axis=0)
def kurz(y, w=.10):
    z = _k(y); n = int(w * SR); z = np.concatenate([z, np.zeros((n, 2))]); c = np.concatenate([[0], np.cumsum((z ** 2).sum(1))]); return -.691 + 10 * np.log10((c[n:] - c[:-n]).max() / n + 1e-12)
db = lambda q: 10 ** (q / 20)
_c = {}
def A(p, rate=1., lang=None, ab=.02, vor=.002, schwelle=.05):
    """Eine Aufnahme: Stille vorn weg, auf gleiche Lautheit gebracht, bei Bedarf anders schnell abgespielt."""
    p = next(q for b in (KEN, NAT, V) for q in glob.glob(b + p)); k = (p, rate, lang, ab, schwelle)
    if k in _c: return _c[k].copy()
    x = lade(p).astype(np.float64); e = np.abs(x).max(1); a = max(0, int(np.argmax(e > e.max() * schwelle)) - int(vor * SR)); x = x[a:]
    if rate != 1: n = int((len(x) - 3) / rate); x = cubic(x, np.arange(n) * rate).astype(np.float64)
    if lang: x = x[:int(lang * SR)]
    n = min(len(x), max(16, int(ab * SR))); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]; x *= db(-20 - kurz(x)); _c[k] = x; return x.copy()
def F(x, art, f, o=2): return sg.sosfilt(sg.butter(o, f, art, fs=SR, output='sos'), x, axis=0)
def P(x, p):  # Lage im Stereobild
    m = x.mean(1); return np.stack([m * np.cos((p + 1) * np.pi / 4), m * np.sin((p + 1) * np.pi / 4)], 1) * 1.414
class Bild:
    """Kleine Mischfläche: Teile mit Zeit (s) und Pegel (dB)."""
    def __init__(s, dauer): s.x = np.zeros((int(dauer * SR), 2))
    def __call__(s, y, t=0., g=0., pan=None):
        if pan is not None: y = P(y, pan)
        i = int(t * SR); n = min(len(y), len(s.x) - i)
        if n > 0: s.x[i:i + n] += y[:n] * db(g)
        return s
    def note(s, k, t, m, d, g=0., st=1, an=.0, ab=.3, pan=0., gleit=None, r=np.random.default_rng(3)):
        y = ton(K(k), midi(m), d, r, st, an, ab, gleit=gleit).astype(np.float64); L = kurz(y, .25); return s(y * db(-20 - L), t, g, pan)
def fertig(y, ziel, rt=1.2, hell=.5, hall=-14., ab=.5, tief=45):
    """Raum dazu, auf Ziellautheit bringen, sauber ausblenden."""
    h = raumklang(rt, hell); w = np.stack([sg.oaconvolve(y[:, c], h[:, c])[:len(y)] for c in (0, 1)], 1); z = y + w * db(hall); z = F(z, 'hp', tief); n = int(ab * SR); z[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None] ** 1.5; z[:48] *= np.linspace(0, 1, 48)[:, None]; z *= db(ziel - kurz(z)); pk = np.abs(z).max()
    if pk > .8: t = .55; a = np.abs(z); o = a > t; z[o] = np.sign(z[o]) * (t + (.8 - t) * np.tanh((a[o] - t) / (.8 - t)))
    return z
RAUM = {'jungle': (1.0, .5), 'sahara': (1.3, .4), 'ice': (2.4, .6), 'dragon': (2.2, .4), 'neon': (1.6, .7), 'tokyo': (1.4, .5)}
SKALA = {'jungle': [62, 66, 69, 74, 78, 81], 'sahara': [62, 63, 66, 69, 74, 75], 'ice': [69, 72, 76, 81, 83, 88], 'dragon': [50, 57, 62, 65, 69, 74], 'neon': [66, 69, 73, 78, 81, 85], 'tokyo': [67, 69, 72, 76, 79, 84]}
R = np.random.default_rng(5)
rausch = lambda d: R.normal(0, 1, (int(d * SR), 2)) * .1
def huelle(x, an, ab): n = len(x); t = np.arange(n) / SR; return x * (np.clip(t / max(an, 1e-4), 0, 1) * np.exp(-np.maximum(0, t - an) / ab))[:, None]
def zeit(d): return np.arange(int(d * SR)) / SR
st2 = lambda y: np.stack([y, y], 1)


# ---------------------------------------------------------------- Synthesizer der Neonstadt
def syn(m, d, fc=2600, res=1.1, ver=.09, an=.003, ab=.12, breit=.07):
    n = int((d + ab) * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for i, q in enumerate((-breit, 0, breit)): x = stuecke.saege(hz(m + q), n, i * .37); y[:, 0] += x * (1, .7, .35)[i]; y[:, 1] += x * (.35, .7, 1)[i]
    f = 300 + fc * np.exp(-t / ver)
    for c in (0, 1): y[:, c] = stuecke.tief(y[:, c], f, res)
    e = np.minimum(1, t / an); e *= np.where(t < d, 1, np.exp(-(t - d) / (ab / 4))); return y * e[:, None] * .2
def glas(m, d=1.4, v=1.4, r=3.5):
    t = zeit(d); f = hz(m); return st2(np.sin(2 * np.pi * f * t + v * np.exp(-t / .18) * np.sin(2 * np.pi * f * r * t)) * np.exp(-t / (d * .3)) * .3)
def norm(y, g=-20., w=.1): return y * db(g - kurz(y, w))


# ---------------------------------------------------------------- Töne der Tonleiter
def toene(w, m, i):
    b = Bild(2.1 if w != 'dragon' else 1.7)
    if w == 'jungle': b.note('marimba', 0, m, 1.4, 0, ab=.5); b.note('harfe', .004, m, 1.4, -7, ab=.5, pan=.2)
    if w == 'sahara': b.note('cello_pizz' if m < 70 else 'viola_pizz', 0, m, 1.4, 0, ab=.5); b.note('harfe', .003, m, 1.2, -8, ab=.5, pan=-.2); b.note('solo_pizz' if m > 66 else 'viola_pizz', 0, m, .6, -9)
    if w == 'ice': b.note('glock', 0, m + (12 if m < 79 else 0), 1.6, -2, ab=.7); b.note('klavier', 0, m, 1.6, -1, st=0, ab=.6); b.note('harfe', .01, m, 1.4, -8, ab=.6, pan=.25)
    if w == 'dragon': b.note('horn', 0, m, .42, 0, st=1, an=.012, ab=.35); b.note('harfe', 0, m, 1.1, -5, ab=.5, pan=.2); b.note('celli_spic', 0, m if m < 62 else m - 12, .4, -6, pan=-.2)
    if w == 'neon': b(norm(syn(m, .16, 3400)), 0, 0); b(norm(glas(m + 12)), 0, -9, .2); b(norm(syn(m, .10, 2200)), .19, -13, -.5); b(norm(syn(m, .10, 1600)), .38, -19, .5)
    if w == 'tokyo': b.note('harfe', 0, m, 1.4, 0, ab=.5, gleit=-.5 if i in (1, 4) else None); b.note('solo_pizz' if m > 66 else 'viola_pizz', 0, m, .5, -8)
    return fertig(b.x, ALT[w]['pick'][0] + 1.94 + G_FX, *RAUM[w], hall=-13)


# ---------------------------------------------------------------- Karte legen
def legen(w, i):
    b = Bild(1.25); C = 'casino-audio/'; I = 'impact-sounds/'; RP = 'oga-rubberduck-rpg-80/'; MW = 'oga-rubberduck-metal-wood-100/'; q = (1, .94, 1.06)[i]
    karte = A(C + ('card-place-1', 'card-place-3', 'card-place-4')[i] + '.ogg'); holz = A(I + f'impactWood_light_00{(0, 2, 4)[i]}.ogg', .92 * q); tisch = A(I + f'impactPlank_medium_00{(0, 2, 4)[i]}.ogg', q); t = .010
    if w == 'jungle': b(karte, 0, -3)(holz, t, 0)(tisch, t, -4)(A(I + f'footstep_grass_00{(1, 2, 0)[i]}.ogg', 1.1), t + .02, -7)(F(huelle(rausch(.3), .03, .07), 'bp', [2800, 7500]) * 2, .03, -12)
    if w == 'sahara': b(karte, 0, -4)(tisch, t, -1)(A('VSCO 1 Percussion/drums/other/ethnic/**/EthnicLargeHand_hit_mp*.wav' if False else I + f'impactSoft_medium_00{i}.ogg', 1.25), t, -3)(norm(F(huelle(rausch(.5), .035, .12), 'bp', [1500, 6500])), .02, -11)(holz, t, -5)
    if w == 'ice': b(A(I + f'footstep_snow_00{(1, 2, 3)[i]}.ogg', 1.12 * q), 0, 0)(F(karte, 'hp', 900), 0, -5)(A(I + f'impactSoft_medium_00{i + 1}.ogg'), t, -4)(A(I + f'impactGlass_light_00{(0, 2, 4)[i]}.ogg', 1.3), t + .01, -15).note('glock', .03, (100, 93, 96)[i], .8, -15, ab=.5)
    if w == 'dragon': b(A(I + f'impactMining_00{(0, 1, 3)[i]}.ogg', 1.05 * q), 0, -1)(A(RP + ('stones_04', 'item_stone_01', 'stones_04')[i] + '.ogg', (1, 1, .85)[i]), .015, -8)(karte, 0, -7)(ton(T('grosse', 'Percussion/BDrumNewhit*.wav', ['_v1|_v2', '_v3|_v4', '_v5|_v6']), None, .9, R, 0).astype(np.float64) * 1., .005, -2)
    if w == 'neon':
        z = zeit(.42); kick = st2(np.sin(2 * np.pi * (46 * z + 120 * .03 * (1 - np.exp(-z / .03)))) * np.exp(-z / .10) * .5); b(norm(kick), .004, 0)(A(C + ('chip-lay-1', 'chip-lay-2', 'chips-stack-1')[i] + '.ogg', .8), 0, -10)(A('interface-sounds/' + ('switch_002', 'switch_004', 'switch_005')[i] + '.ogg'), .012, -8)(karte, 0, -8)
        b(norm(syn((78, 73, 76)[i], .05, 4200)), .05, -10, -.3)(norm(syn((85, 81, 83)[i], .08, 5200)), .11, -10, .3)(norm(F(huelle(rausch(.3), .02, .08), 'bp', [1200, 6000])), .02, -14)
    if w == 'tokyo': b(A(MW + ('wood_hit_07', 'wood_misc_08', 'wood_hit_05')[i] + '.ogg', (1.25, 1.1, 1.4)[i]), .006, -1)(karte, 0, -5)(holz, .008, -3)(ton(T('claves', 'Percussion/Claves1_Hit*.wav'), None, .3, R).astype(np.float64), .008, -10).note('glock', .06, (91, 88, 96)[i], .8, -15, ab=.5)
    ziel = {'jungle': -29.5, 'sahara': -29.5, 'ice': -31.5, 'dragon': -26.5, 'neon': -27.5, 'tokyo': -31}[w]; return fertig(b.x, ziel + G_FX, *RAUM[w], hall=-15, ab=.35)


# ---------------------------------------------------------------- Figur setzen
def figur(w, i):
    b = Bild(1.6); I = 'impact-sounds/'; t2 = (.085, .10)[i]; zwei = lambda f, r1, r2, g=0.: b(A(f, r1), 0, g)(A(f, r2), t2, g - 3)
    bauer = I + ('impactWood_light_001.ogg', 'impactWood_light_003.ogg')[i]; zwei(bauer, 1.55, 1.75); b(A('casino-audio/chip-lay-3.ogg', 1.3), 0, -6)
    if w == 'jungle': L = T('log_h', 'Percussion/LogDrumHi*.wav', ['_v1', '_v2', '_v3']); b(norm(ton(L, None, .7, R, 1).astype(np.float64)), t2, -7).note('marimba', t2, (74, 78)[i], 1.1, -4, ab=.4)
    if w == 'sahara': b.note('cello_pizz', .02, 62, .9, -4).note('viola_pizz', t2 + .02, 69, .9, -5); b(norm(ton(T('tri3', 'Percussion/Triangle3-HitFM*.wav'), None, .8, R).astype(np.float64), w=.3), .02, -17)
    if w == 'ice': b.note('glock', .02, (93, 88)[i], 1.2, -6, ab=.6).note('glock', t2 + .05, (100, 96)[i], 1.2, -8, ab=.6)
    if w == 'dragon': b(norm(ton(T('amboss', 'Percussion/Anvil*.wav'), None, 1.2, R).astype(np.float64), w=.2), t2, -15)(norm(ton(T('tenor_l', 'VSCO 1 Percussion/drums/tenor/tenor_lower/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_']), None, 1, R, 1).astype(np.float64)), 0, -2)(A('rpg-audio/drawKnife2.ogg', .9), 0, -14)
    if w == 'neon':
        for j, m in enumerate((66, 73, 78, 85)): b(norm(syn(m, .05 if j < 3 else .16, 3800)), .02 + j * .055, -3 - (j < 3) * 2, (-.4, .4, -.2, .2)[j])
    if w == 'tokyo':
        for j, m in enumerate((67, 69, 72, 74, 76, 79)[i:]): b.note('harfe', .03 + j * .042, m, .9, -7 + j, ab=.4, pan=-.3 + j * .1)
        b(norm(ton(T('tenor_h', 'VSCO 1 Percussion/drums/tenor/tenor_higher/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_']), None, .8, R, 0).astype(np.float64)), 0, -5)
    return fertig(b.x, {'dragon': -26.5}.get(w, -29.5) + G_FX, *RAUM[w], hall=-13, ab=.5)


# ---------------------------------------------------------------- Karten in der Hand, Wasser
def hand(n, i, w):
    C = 'casino-audio/'; b = Bild({'dr': .5, 'fl': .4, 'ro': .3, 'li': .3, 'wa': 1.1}[n])
    if n == 'dr': b(A(C + ('card-slide-4', 'card-slide-7', 'card-slide-6')[i] + '.ogg'), 0, 0); z = -40
    if n == 'fl': b(A(C + ('card-place-2', 'card-place-3')[i] + '.ogg', 1.08), 0, 0); z = -41
    if n == 'ro': b(A(C + ('card-slide-5', 'card-slide-8', 'card-shove-2')[i] + '.ogg', 1.2), 0, 0); z = -44
    if n == 'li': b(A(C + 'card-shove-3.ogg', 1.1), 0, 0); z = -48
    if n == 'wa': b(A('oga-rubberduck-water-40/splash_10.ogg', .9), 0, 0)(A('oga-rubberduck-water-40/splash_12.ogg'), .02, -9)(A('impact-sounds/impactWood_light_002.ogg', 1.2), 0, -5); z = -30
    return fertig(b.x, z + G_FX, 1.0, .45, hall=-18, ab=.12 if n != 'wa' else .4, tief=90)


# ---------------------------------------------------------------- Sieg, Leuchtturm, Besonderes
SCHWEIF = lambda b, t, g, laut=0: b(norm(ton(T('crash', 'Percussion/cymbal-crash1_mf*.wav'), None, 4, R).astype(np.float64), w=.4), t, g)
def lauf(b, t, dt, toene_, g, k='harfe', d=1.6, steig=.35, ab=.6):
    for i, m in enumerate(toene_): b.note(k, t + i * dt, m, d, g + i * steig, ab=ab, pan=-.5 + i / max(1, len(toene_) - 1))
def akkord(b, t, k, ms, d, g, an=.15, ab=1.2, st=1):
    for i, m in enumerate(ms): b.note(k, t, m, d, g, st=st, an=an, ab=ab, pan=(i / max(1, len(ms) - 1) - .5) * .7)
def sieg(w):
    b = Bild(6.4)
    if w == 'jungle':
        for i, m in enumerate(('A4', 'B4', 'D5', 'E5', 'F#5')): b.note('marimba', i * .13, m, .8, -1 + i * .5); b.note('floete', i * .13, m, .16, -5, an=.01, ab=.08, pan=.2)
        t = .78; b.note('floete', t, 'A5', 2.4, -3, an=.03, ab=.7, pan=.15); b.note('marimba', t, 'A5', 1.4, 0); b.note('marimba', t, 'D5', 1.4, -2); akkord(b, t, 'violen', ('D4', 'F#4', 'A4'), 2.6, -9); akkord(b, t, 'celli', ('D3', 'A3'), 2.6, -8); akkord(b, t + .1, 'geigen', ('F#5',), 2.4, -11); b.note('bass_pizz', t, 'D2', 1.6, 0); b.note('bass_pizz', t + .52, 'A1', 1.4, -3)
        lauf(b, .52, .055, (62, 66, 69, 74, 78, 81, 86, 90), -8); CO = T('conga', 'Percussion/Conga-HitN*.wav', ['_v1', '_v2', '_v3'])
        for p, g in ((0, -6), (.26, -8), (.52, -4), (.78, -1), (1.17, -9), (1.30, -7)): b(norm(ton(CO, None, .7, R, 1).astype(np.float64)), p, g, -.3)
        for i, m in enumerate((86, 90, 93, 98)): b.note('glock', 1.17 + i * .13, m, 2, -14, ab=1)
    if w == 'sahara':
        for i, m in enumerate(('D4', 'F#4', 'G4', 'A4', 'Bb4', 'A4')): b.note('cello_pizz', i * .14, m, .8, 0); b.note('oboe', i * .14, midi(m) + 12, .16, -8, an=.01, ab=.08, pan=.2, st=0)
        t = .84; b.note('oboe', t, 'D5', 2.3, -4, an=.03, ab=.6, gleit=-1, pan=.15, st=0); akkord(b, t, 'violen', ('D4', 'A4'), 2.6, -9); akkord(b, t, 'celli', ('D3', 'A3'), 2.6, -8); akkord(b, t, 'geigen', ('F#5',), 2.4, -13); b.note('bass_pizz', t, 'D2', 1.6, 0); lauf(b, t, .07, (62, 66, 69, 74, 78, 81), -8)
        E = 'VSCO 1 Percussion/drums/other/ethnic/'; DU, TE = T('dum', E + '**/ethnicLowOpen_hit_*.wav', ['_pp', '_mp', '_f_']), T('tek', E + '**/ethnicHigh*_hit_*.wav', ['_pp', '_mp', '_f_'])
        for p, k, g in ((0, DU, -2), (.28, TE, -8), (.56, TE, -7), (.70, TE, -8), (.84, DU, 0), (1.12, TE, -9), (1.40, TE, -8), (1.54, TE, -11), (1.68, DU, -4)): b(norm(ton(k, None, 1, R, 2).astype(np.float64)), p, g, -.1 if k is DU else .25)
        b(norm(ton(T('tri3', 'Percussion/Triangle3-HitFM*.wav'), None, 2.5, R).astype(np.float64), w=.4), t, -17, .4)
    if w == 'ice':
        for i, m in enumerate(('E5', 'G5', 'A5', 'C6')): b.note('klavier', i * .19, m, 1.8, -1 + .4 * i, st=0, ab=.8); b.note('glock', i * .19, midi(m) + 12, 1.6, -11, ab=.8, pan=.3)
        t = .76; b.note('klavier', t, 'E6', 3, -1, st=0, ab=1.2); b.note('klavier', t, 'C3', 3.2, -2, st=0, ab=1.2); b.note('klavier', t, 'G3', 3.2, -4, st=0, ab=1.2); b.note('klavier', t, 'C2', 3.2, -3, st=0, ab=1.2); lauf(b, t, .075, (60, 64, 67, 72, 76, 79, 84, 88), -7); akkord(b, t, 'violen', ('E4', 'G4'), 3, -10, an=.4, ab=1.6); akkord(b, t, 'celli', ('C3', 'C4'), 3, -10, an=.4, ab=1.6); akkord(b, t + .1, 'geigen', ('C5', 'E5'), 2.9, -12, an=.5, ab=1.6)
        for i, m in enumerate((96, 91, 100)): b.note('glock', 1.6 + i * .3, m, 2, -13, ab=1)
    if w == 'dragon':
        for t, h, tief_, mel, d in ((0, (58, 62, 65), 34, 70, .52), (.55, (55, 60, 64), 36, 72, .52), (1.10, (57, 62, 66), 38, 74, 3.0)):
            for i, m in enumerate(h): b.note('posaune', t, m if m < 60 else m - 12, d, -5, st=1, an=.02, ab=.3 if d < 1 else 1, pan=.3 - i * .15)
            b.note('horn', t, mel - 12, d, 0, st=2, an=.02, ab=.25 if d < 1 else 1, pan=-.15); b.note('horn', t, mel - 5 if d > 1 else mel - 8, d, -4, st=1, an=.02, ab=.25 if d < 1 else 1, pan=-.35); b.note('tuba', t, tief_ + 0, d, -4, st=1, an=.02, ab=.3); b.note('geigen', t, mel, d, -5, st=2, an=.05, ab=.3 if d < 1 else 1.2, pan=-.2); b.note('celli', t, tief_ + 12, d, -7, an=.04, ab=.3)
        b(norm(ton(T('grosse', 'Percussion/BDrumNewhit*.wav', ['_v1|_v2', '_v3|_v4', '_v5|_v6']), None, 2.4, R, 2).astype(np.float64)), 1.10, 0); TL = T('tenor_l', 'VSCO 1 Percussion/drums/tenor/tenor_lower/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_'])
        for p, g in ((0, -2), (.275, -8), (.4125, -7), (.55, -2), (.6875, -9), (.825, -6), (.9625, -4), (1.10, 0)): b(norm(ton(TL, None, .9, R, 2).astype(np.float64)), p, g, -.15)
        SCHWEIF(b, 1.10, -9)
    if w == 'neon':
        for i, m in enumerate((66, 69, 71, 73, 76, 78)): b(norm(syn(m, .09, 3600)), i * .10, -3, (-.4, .4)[i % 2]); b(norm(syn(m + 12, .05, 5200)), i * .10 + .05, -12, (.5, -.5)[i % 2])
        for t, ms, bs, d in ((0, (62, 66, 69), 38, .30), (.30, (64, 68, 71), 40, .30), (.60, (61, 66, 69, 73, 80), 30, 2.4)):
            for m in ms: b(norm(syn(m, d, 1500 if d < 1 else 2600, .8, .5 if d < 1 else 1.4, .01, .12 if d < 1 else 1.6, .11)), t, -11)
            b(norm(syn(bs, d, 500, .9, .3, .004, .15 if d < 1 else 1.0, .03)), t, -6)
        KI, SN, CR = T('v_kick', D + 'kickmic/kick/kickmic_kick_snoff_vl[34]_*'), T('v_snare', D + 'snaremic/snare/snaremic_snare_center_vl2[4-9].*'), T('v_crash', D + 'oh/crash/oh_crash_crash_vl*')
        for p, k, g in ((0, KI, -3), (.30, KI, -3), (.45, SN, -8), (.525, SN, -6), (.60, KI, -1), (.60, SN, -6), (.60, CR, -11)): b(norm(ton(k, None, 3 if k is CR else .5, R).astype(np.float64)), p, g)
        for i, m in enumerate((90, 97, 102)): b(norm(glas(m, 2)), .9 + i * .15, -14, (-.4, 0, .4)[i])
    if w == 'tokyo':
        for i, m in enumerate((67, 69, 72, 74, 76, 79, 81)): b.note('harfe', i * .075, m, 1.4, -3 + i * .4, ab=.5, pan=-.4 + i * .12); b.note('solo_pizz', i * .075, m, .4, -13)
        t = .56; b.note('harfe', t, 84, 2.4, 0, ab=.8); b.note('solo_pizz', t, 84, .6, -8); b.note('floete_x', t + .04, 'G5', 2.2, -6, an=.05, ab=.7, gleit=-1.6, pan=-.2)
        for i, m in enumerate((48, 59, 62, 64, 67)): b.note('klavier', t + i * .02, m, 3, -6, st=1, ab=1)
        akkord(b, t, 'violen', ('E4', 'G4'), 2.6, -13, an=.3); akkord(b, t, 'geigen', ('D5',), 2.6, -15, an=.3); b.note('bass_pizz', t, 'C2', 1.6, -1); b(norm(ton(T('tenor_h', 'VSCO 1 Percussion/drums/tenor/tenor_higher/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_']), None, .9, R, 1).astype(np.float64)), t, -4)
        for i, m in enumerate((88, 91, 96)): b.note('glock', 1.2 + i * .16, m, 2, -14, ab=1)
    return fertig(b.x, {'dragon': -20}.get(w, -21.5) + G_FX, RAUM[w][0] * 1.3, RAUM[w][1], hall=-11, ab=1.6)


def leuchtturm(w):
    b = Bild(4.6); s = SKALA[w]; L = sorted({m + o for m in s for o in (-12, 0, 12) if 55 <= m + o <= 96})
    if w == 'neon':
        for i, m in enumerate(L[:14]): b(norm(syn(m, .05, 4200)), i * .05, -8 + i * .25, -.6 + i * .09)
        for m in (s[0], s[2], s[3]): b(norm(syn(m, 1.8, 2200, .8, 1.2, .25, 1.4, .1)), .35, -9)
        for i, m in enumerate((90, 97, 102)): b(norm(glas(m, 2.4)), .75 + i * .12, -7, (-.4, 0, .4)[i])
    else:
        lauf(b, 0, .05, L[:15], -7, d=2.0, steig=.25, ab=.8); hoch = [m for m in L if m >= 84][:3] or [84, 88, 91]
        for i, m in enumerate(hoch): b.note('glock', .75 + i * .13, m, 2.4, -7, ab=1.2, pan=(-.4, 0, .4)[i])
        akkord(b, .25, 'violen', [m for m in (s[0], s[2]) if m >= 50], 2.0, -7, an=.35, ab=1.4); akkord(b, .3, 'geigen', [m if m >= 60 else m + 12 for m in (s[3], s[4])], 2.0, -8, an=.4, ab=1.4); akkord(b, .25, 'celli', (s[0] - 12,), 2.0, -8, an=.35, ab=1.4)
        if w == 'dragon': akkord(b, .3, 'horn', (62, 69), 1.9, -5, an=.12, ab=1)
        b(norm(ton(T('becken_an', 'VSCO 1 Percussion/varMetal/Cymbals/susp/*.wav'), None, 2.2, R, ab=1).astype(np.float64), w=.4) if False else A('Percussion/susCymb1-hit_pp*.wav', 1, 3, 1.5), .2, -14)
    return fertig(b.x, -22 + G_FX, RAUM[w][0] * 1.4, RAUM[w][1], hall=-10, ab=1.6)


def besonders(w):
    if w == 'jungle':  # Schatz gehoben
        b = Bild(3.2); b(A('oga-rubberduck-rpg-80/item_coins_04.ogg'), .05, -4)(A('rpg-audio/handleCoins2.ogg'), .45, -6)(A('oga-rubberduck-100-foley/wooded_box_open.ogg'), 0, -3)
        for i, m in enumerate((74, 78, 81, 86, 90, 93)): b.note('marimba' if m < 85 else 'glock', .22 + i * .09, m, 1.5, -5 - (m > 85) * 3, ab=.6, pan=-.3 + i * .12)
        b(A('Percussion/BellTree_Stroke2*.wav', 1, 2.6, 1.2), .25, -9); return fertig(b.x, -25 + G_FX, 1.4, .55, hall=-12, ab=1)
    if w == 'sahara':  # Sandsturm
        d = 4.2; x = np.concatenate([lade(NAT + 'wind.ogg')] * 2).astype(np.float64); n = int(d * SR); q = 1 + .55 * np.sin(np.linspace(0, np.pi, n)) ** 2; y = cubic(x, SR * 2 + np.cumsum(q)).astype(np.float64); e = np.sin(np.linspace(0, np.pi, n)) ** 1.3; b = Bild(d); b(norm(y, w=.5) * e[:, None], 0, 0); s = F(rausch(d), 'bp', [2200, 7000]) * (e ** 2 * (.7 + .3 * np.sin(np.arange(n) / SR * 9)))[:, None]; b(norm(s, w=.5), 0, -9); b(A('Percussion/gongscrape_mf.wav', .8, 3.4, 1.4), .5, -13); return fertig(b.x, -28 + G_FX, 1.6, .4, hall=-16, ab=1)
    if w == 'ice':  # Polarlicht
        b = Bild(4.4); b(A('Percussion/susCymb1-bow-1*.wav', 1, 3.8, 1.8), .1, -10); lauf(b, 0, .17, (57, 64, 69, 72, 76, 81, 83, 88, 93), -8, d=2.4, ab=1.1); akkord(b, .3, 'geigen_trem', (81, 88 if False else 84), 2.6, -11, an=.9, ab=1.5); akkord(b, .3, 'violen', (64, 69), 2.6, -10, an=.9, ab=1.5)
        for i, m in enumerate((100, 95, 96, 91)): b.note('glock', .9 + i * .33, m, 2, -10, ab=1, pan=(-.6, .5, -.2, .6)[i])
        return fertig(b.x, -28 + G_FX, 3.2, .65, hall=-7, ab=1.6)
    if w == 'neon':  # Chip getauscht
        b = Bild(1.6)
        for i, m in enumerate((78, 85, 73, 90, 85, 97)): b(norm(syn(m, .03, 6000)), i * .055, -4 - i * .4, (-.6, .6)[i % 2])
        b(A('interface-sounds/glitch_002.ogg'), 0, -8)(A('interface-sounds/glitch_004.ogg'), .16, -8)(norm(glas(90, 1.2)), .36, -6)(A('casino-audio/chips-handle-3.ogg', .8), 0, -9); return fertig(b.x, -29 + G_FX, 1.6, .7, hall=-12, ab=.6)
    if w == 'tokyo':  # Expresszug: Bahnhofsmelodie, dann rauscht er durch
        b = Bild(4.0)
        for i, m in enumerate((76, 72, 67, 72, 79)): b.note('glock', i * .15, m + 12, 1.4, -4, ab=.6); b.note('klavier', i * .15, m, .9, -7, st=0, ab=.4)
        n = int(2.6 * SR); t = np.arange(n) / SR; lage = np.tanh((t - 1.15) * 2.6); e = 1 / (1 + ((t - 1.15) * 2.3) ** 2); z = F(rausch(2.6), 'lp', 1500) * 1.5 + F(rausch(2.6), 'bp', [2500, 6000]) * .5; z = z.mean(1) * e; y = np.stack([z * np.cos((lage + 1) * np.pi / 4), z * np.sin((lage + 1) * np.pi / 4)], 1); b(norm(y, w=.4), .75, -4)
        for j in range(12):
            p = .95 + j * .085 + (j % 2) * -.02 + (j // 2) * .075
            if p < 2.7: q = p - .75; b(A('impact-sounds/impactMetal_light_000.ogg' if j % 2 else 'impact-sounds/impactPlate_light_001.ogg', .62), p, -12 + 10 * np.log10(1 / (1 + ((q - 1.15) * 2.3) ** 2) + .02), float(np.tanh((q - 1.15) * 2.6)))
        return fertig(b.x, -27 + G_FX, 1.6, .5, hall=-13, ab=.9)
    return None


# ---------------------------------------------------------------- Umgebung: ruhige Schleife und seltene Einzelklänge
def schleife(x, L, ue=2.5):
    """Nahtlose Schleife der Länge L aus x (mindestens L + ue lang), mit Vor- und Nachlauf."""
    n, u = int(L * SR), int(ue * SR); y = x[:n].copy(); a = np.sin(np.linspace(0, np.pi / 2, u))[:, None]; y[:u] = x[:u] * a + x[n:n + u] * np.cos(np.linspace(0, np.pi / 2, u))[:, None]; v = int(.12 * SR); return np.concatenate([y[-v:], y, y[:v]])
def boe(y, L, tief_, perioden=(2, 3, 5)):
    """Auf- und abschwellen, damit nie ein gleichförmiges Rauschen stehen bleibt. Läuft über die Schleife glatt durch."""
    t = np.arange(len(y)) / SR; e = sum(np.sin(2 * np.pi * k * t / L + R.uniform(0, 6.3)) for k in perioden); e = (e - e.min()) / (e.max() - e.min()); return y * (tief_ + (1 - tief_) * e ** 1.6)[:, None]
def umgebung(w):
    if w == 'jungle': x = lade(NAT + 'birds.ogg').astype(np.float64); L = 30; i = int(36 * SR); y = F(x[i:i + int((L + 3) * SR)], 'hp', 700); y = y + np.stack([sg.oaconvolve(y[:, c], raumklang(1.6, .4)[:, c])[:len(y)] for c in (0, 1)], 1) * db(-12); z = -42
    if w == 'sahara': x = np.concatenate([schleife(lade(NAT + 'wind.ogg').astype(np.float64), 12)[int(.12 * SR):-int(.12 * SR)]] * 3); L = 24; y = cubic(x, np.arange(int((L + 3) * SR)) * .9).astype(np.float64); y = F(F(y, 'lp', 1400), 'hp', 90); s = F(rausch(L + 3), 'bp', [3000, 7500]); lf = np.interp(np.arange(len(s)) / SR, np.arange(0, L + 5, 1.7), R.uniform(.1, 1, len(np.arange(0, L + 5, 1.7)))); y = boe(norm(y, w=2) + norm(s * lf[:, None], w=2) * db(-19), L, .10); z = -46
    if w == 'ice': x = np.concatenate([schleife(lade(NAT + 'wind.ogg').astype(np.float64), 12)[int(.12 * SR):-int(.12 * SR)]] * 3); L = 24; y = cubic(x, SR * 3 + np.arange(int((L + 3) * SR)) * .78).astype(np.float64)[:, ::-1]; y = F(F(y, 'hp', 260), 'lp', 3800); p = np.interp(np.arange(len(y)) / SR, np.arange(0, L + 5, 3), R.uniform(.45, 1, len(np.arange(0, L + 5, 3)))); y = boe(y * p[:, None], L, .10); z = -47
    if w == 'dragon': x = lade(NAT + 'fireplace.ogg').astype(np.float64); L = 22; y = F(x[:int((L + 2.6) * SR)], 'hp', 120); g = np.concatenate([schleife(lade(NAT + 'wind.ogg').astype(np.float64), 12)[int(.12 * SR):-int(.12 * SR)]] * 3)[:len(y)]; y = norm(y, w=2) + boe(norm(F(g, 'lp', 260), w=2) * db(-5), L, .08); z = -45
    if w == 'neon': x = lade(KEN + 'oga-rubberduck-foley-100-v2/sfx100v2_loop_highway.ogg').astype(np.float64); u = schleife(x[:int(16.6 * SR)], 13.5)[int(.12 * SR):-int(.12 * SR)]; L = 24; y = np.concatenate([u, u, u])[:int((L + 3) * SR)]; y = F(F(y, 'lp', 700), 'hp', 50); r = schleife(lade(KEN + 'oga-rubberduck-water-40/loop_rain.ogg').astype(np.float64), 5.2, 1.4)[int(.12 * SR):-int(.12 * SR)]; r = np.concatenate([r] * 7)[:len(y)]; t = np.arange(len(y)) / SR; s = st2(np.sin(2 * np.pi * 55 * t) + .4 * np.sin(2 * np.pi * 110 * t) + .15 * np.sin(2 * np.pi * 220.0 * t)); y = boe(norm(y, w=2) + norm(F(r, 'hp', 1200), w=2) * db(-15), L, .15) + norm(s, w=2) * db(-14); z = -47
    if w == 'tokyo': x = lade(NAT + 'summer-night.ogg').astype(np.float64); L = 26; y = F(F(x[:int((L + 3) * SR)], 'hp', 1800), 'lp', 7500); y = boe(y, L, .12, (1, 2, 3)); z = -50
    y = schleife(y, L); return y * db(z + G_AMB - lufs(y)), L
def einzeln(w):
    o = []
    if w == 'sahara': n = int(4 * SR); x = np.concatenate([lade(NAT + 'wind.ogg')] * 2).astype(np.float64); y = cubic(x, SR + np.cumsum(1.15 + .3 * np.sin(np.linspace(0, np.pi, n)))).astype(np.float64) * (np.sin(np.linspace(0, np.pi, n)) ** 1.6)[:, None]; o.append((F(F(y, 'hp', 200), 'lp', 2500), 1.6, -13, -40))
    if w == 'ice':
        for r_, f in ((.42, 'wood_cracking_03'), (.36, 'wood_cracking_01')): b = Bild(2.6); b(F(A(f'oga-rubberduck-metal-wood-100/{f}.ogg', r_), 'lp', 3200), 0, 0)(A('impact-sounds/impactSoft_heavy_003.ogg', .8), .01, -6); o.append((b.x, 3.0, -4, -43))
    if w == 'dragon': b = Bild(3.4); b(F(A('oga-rubberduck-rpg-80/creature_roar_03.ogg', .72), 'lp', 1100), 0, 0); o.append((b.x, 3.6, 2, -41)); b = Bild(6); b(F(A('oga-rubberduck-foley-100-v2/sfx100v2_thunder_01.ogg', .8, 5, 2), 'lp', 420), 0, 0); o.append((b.x, 3.0, -4, -41))
    if w == 'neon':  # ein Gleiter zieht vorbei
        n = int(3.4 * SR); t = np.arange(n) / SR; v = np.tanh((t - 1.6) * 1.6); f = 118 * (1 - .10 * v); e = 1 / (1 + ((t - 1.6) * 1.5) ** 2); x = stuecke.tief(stuecke.saege(f, n) + stuecke.saege(f * 1.01, n, .3), 260 + 900 * e, .8) * .4 + F(rausch(3.4), 'bp', [300, 1800]).mean(1) * 2; x *= e * np.sin(np.linspace(0, np.pi, n)) ** .7; o.append((np.stack([x * np.cos((v + 1) * np.pi / 4), x * np.sin((v + 1) * np.pi / 4)], 1), 2.2, -9, -42))
    if w == 'tokyo':
        b = Bild(3.4)
        for t, m in ((0, 96), (.22, 91), (.41, 98), (.95, 93)): b.note('glock', t, m, 1.8, 0 if t < .3 else -4, ab=1, pan=t * .4)
        o.append((b.x, 2.4, -8, -45)); b = Bild(5.5); b(A('Percussion/TB_hit_C4*.wav', .5, 5.4, 3), 0, 0); o.append((F(b.x, 'lp', 1500), 3.4, -6, -43))
    return [fertig(y, z + G_FX, rt, .4, hall=h, ab=min(1.5, len(y) / SR * .4)) for y, rt, h, z in o]


def baue(w):
    T_ = {}; Y = [np.zeros((int(.05 * SR), 2))]; kn = R.choice([-1, 1], int(.0015 * SR)) * .35; Y.append(st2(kn)); Y.append(np.zeros((int(.10 * SR), 2))); lage = lambda: sum(len(q) for q in Y) / SR
    def rein(n, y): T_[n] = [round(lage(), 4), round(len(y) / SR, 3)]; Y.append(y); Y.append(np.zeros((int(.07 * SR), 2)))
    for i, m in enumerate(SKALA[w]): rein(f'n{i}', toene(w, m, i))
    for i in range(3): rein(f'pl{i}', legen(w, i))
    for i in range(2): rein(f'fi{i}', figur(w, i))
    for n, z in (('dr', 3), ('fl', 2), ('ro', 3), ('li', 1), ('wa', 1)):
        for i in range(z): rein(f'{n}{i}', hand(n, i, w))
    rein('win0', sieg(w)); rein('lt0', leuchtturm(w)); x = besonders(w)
    if x is not None: rein('x0', x)
    for i, y in enumerate(einzeln(w)): rein(f'a{i}', y)
    y, L = umgebung(w); T_['amb'] = [round(lage() + .12, 4), L]; Y.append(y); y = np.concatenate(Y); schreibe(y, w + '-t', 96); return T_, len(y) / SR, float(np.abs(y).max())


if __name__ == '__main__':
    import time
    p = '/home/claude/klang/aus/tafel.json'; J = json.load(open(p)) if os.path.exists(p) else {}
    for w in sys.argv[1:] or WELTEN:
        t0 = time.time(); R = np.random.default_rng(zlib.crc32(w.encode())); J[w], d, pk = baue(w); json.dump(J, open(p, 'w')); print(w, f'{d:.1f} s, Spitze {pk:.2f}, {os.path.getsize("/home/claude/klang/aus/" + w + "-t.mp3") / 1e3:.0f} KB, {time.time() - t0:.0f} s,', len(J[w]), 'Klänge', flush=True)
