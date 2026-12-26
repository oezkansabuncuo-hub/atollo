"""Die sechs Stücke von Atollo. Eigene Kompositionen. In jeder Welt taucht dasselbe kleine Viertonmotiv auf."""
import sys
from werk import *

# ---------------------------------------------------------------- Instrumente
def K(name):
    P = {
        'marimba': ('marimba', 'Percussion/Marimba/*.wav'), 'glock': ('glock', 'Percussion/Glock/*.wav'), 'harfe': ('harfe', 'Strings/Harp/*.wav'),
        'floete': ('floete', 'Woodwinds/Flute/susvib/*.wav'), 'floete_x': ('floete_x', 'Woodwinds/Flute/expvib/*.wav'), 'oboe': ('oboe', 'Woodwinds/Oboe/Vib/*.wav', 1, ['_v1', '_v1', '_v3']),
        'klarinette': ('klarinette', 'Woodwinds/Clarinet/susLong/*.wav', 1, ['_v1', '_v2', '_v3']), 'fagott': ('fagott', 'Woodwinds/Bassoon/vib/*.wav'),
        'bass_pizz': ('bass_pizz', 'Strings/Solo Contrabass/Pizz/*.wav', 1, ['_v1', '_v1', '_v3']), 'cello_pizz': ('cello_pizz', 'Strings/Cello Section/pizzT/*.wav', 1, ['_v1', '_v1', '_v2']),
        'viola_pizz': ('viola_pizz', 'Strings/Viola Section/pizz/*.wav'), 'geige_pizz': ('geige_pizz', 'Strings/Violin Section/Pizz/*.wav'), 'solo_pizz': ('solo_pizz', 'Strings/Solo Violin/Pizz/*.wav'),
        'celli': ('celli', 'Strings/Cello Section/susvib/*.wav', 1, ['_v1', '_v1', '_v3']), 'violen': ('violen', 'Strings/Viola Section/susvib/*.wav', 1, ['_v1', '_v1', '_v2']), 'geigen': ('geigen', 'Strings/Violin Section/susVib/*.wav', 1, ['_v1', '_v1', '_v2']),
        'geigen_trem': ('geigen_trem', 'Strings/Violin Section/Trem/*.wav'), 'celli_trem': ('celli_trem', 'Strings/Cello Section/trem/*.wav'), 'celli_spic': ('celli_spic', 'Strings/Cello Section/spic/*.wav', 1, ['_v1', '_v1', '_v2']), 'violen_spic': ('violen_spic', 'Strings/Viola Section/spic/*.wav'), 'bass_spic': ('bass_spic', 'Strings/Solo Contrabass/Spic/*.wav'),
        'geigen_spic': ('geigen_spic', 'Strings/Violin Section/Spic/*.wav'), 'bass_arco': ('bass_arco', 'Strings/Solo Contrabass/SusVib/*.wav'), 'solo': ('solo', 'Strings/Solo Violin/Arco Vib/*.wav', 1, ['_p', '_p', '_f']),
        'horn': ('horn', 'Brass/F Horn/sus/*.wav', 1, ['_v1', '_v2', '_v3|_v4']), 'posaune': ('posaune', 'Brass/Tenor Trombone/sus/*.wav', 1, ['_v1', '_v2', '_v3']), 'tuba': ('tuba', 'Brass/Tuba/sus/*.wav', 1, ['_v1', '_v2', '_v3']),
        'klavier': ('klavier', 'Keys/Upright Nr1/*.wav', 1, ['_pp_', '_mf_', '_f_']),
    }[name]
    return Klang(*P)
# Trommeln werden wie im Tonstudio auf die Tonart des Stücks gestimmt
STIMMUNG = {'conga': (52,), 'quinto': (57,), 'tumba': (50,), 'log_h': (50,), 'log_l': (45,), 'dum': (38, 50), 'dum_hand': (38, 45), 'tek': (55, 67), 'grosse': (33, 38), 'tenor_l': (38,), 'tenor_h': (45,)}
def eigenton(x):
    x = x.mean(1); p = int(np.argmax(np.abs(x) > np.abs(x).max() * .4)); w = x[p + int(.03 * SR):p + int(.53 * SR)]
    if len(w) < 8000: return None
    F = np.abs(np.fft.rfft(w * np.exp(-np.arange(len(w)) / SR / .25), 1 << 18)); fr = np.fft.rfftfreq(1 << 18, 1 / SR); b = (fr > 50) & (fr < 900); return 69 + 12 * np.log2(fr[b][np.argmax(F[b])] / 440)
def T(name, m, stufen=None):
    k = Klang(name, m, stufen=stufen, ton=False)
    for z in k.zonen if name in STIMMUNG else []:
        p = eigenton(z['x'])
        if p is None: continue
        t = min(STIMMUNG[name], key=lambda q: abs(q - p))
        if abs(t - p) < 3.4: q = 2 ** ((t - p) / 12); z['x'] = cubic(z['x'], np.arange(int((len(z['x']) - 3) / q)) * q).astype(np.float32)
    return k
D = Q + 'vdrums/Samples/'


def pad(st, sp, k, noten, b, l, v=.5, an=.5, ab=.9, st_=None):
    for i, m in enumerate(noten): sp.note(k, b, m, l, v, st=st_, an=an, ab=ab, wackel=.02)


def spiele(sp, k, text, b, v=.75, bogen=.12, tr=0, st=None, an=.02, wackel=.012, dyn=None, gleit=-1.2):
    N = melodie(text, b)
    for i, (t, n, l, g) in enumerate(N):
        vv = v * (1 + .10 * np.sin((t - b) / 16 * np.pi)) * (dyn(t - b) if dyn else 1); sp.note(k, t, midi(n) + tr, l * .98, vv, st=st, an=an if i else .03, ab=bogen, wackel=wackel, gleit=gleit if g else None)


# ================================================================ 1. Dschungel
def dschungel():
    s = Stueck(92, 48, seed=11); M, H, G = K('marimba'), K('harfe'), K('glock')
    ma, ha = s.spur('marimba', -.28, .62, .16), s.spur('harfe', .45, .40, .34); ba = s.spur('bass', .05, .86, .07, tief=38); pz = s.spur('pizz', .3, .42, .2); fl = s.spur('floete', .12, .62, .30, tief=220); kl = s.spur('klarinette', -.18, .56, .30); st = s.spur('streicher', 0, .40, .45, tief=110, hoch=7000); ge = s.spur('geigen', -.3, .34, .48, hoch=8500); gl = s.spur('glock', .5, .16, .5)
    sh, co, lo, xx = s.spur('shaker', .42, .20, .10), s.spur('congas', -.35, .50, .14), s.spur('log', .25, .40, .18), s.spur('zusatz', -.1, .3, .4)
    SH = T('shaker', D + 'perc/mid/shaker/LShaker_Shake1*')
    CO, QU, TU = T('conga', 'Percussion/Conga-HitN*.wav', ['_v1', '_v2', '_v3']), T('quinto', 'Percussion/Quinto-HitN*.wav', ['_v1', '_v2', '_v3']), T('tumba', 'Percussion/Tumba-HitN*.wav', ['_v1', '_v2', '_v3']); CT = T('conga_tap', 'Percussion/Conga-Tap1*.wav'); LH, LL = T('log_h', 'Percussion/LogDrumHi*.wav', ['_v1', '_v2', '_v3']), T('log_l', 'Percussion/LogDrumLo*.wav', ['_v1', '_v2', '_v3'])
    CA = {'D': ('D2', ['A3', 'D4', 'E4', 'F#4', 'A4']), 'G': ('G1', ['B3', 'D4', 'G4', 'A4', 'B4']), 'Bm': ('B1', ['B3', 'D4', 'F#4', 'A4', 'B4']), 'A': ('A1', ['A3', 'C#4', 'E4', 'A4', 'B4']), 'Em': ('E2', ['B3', 'E4', 'G4', 'B4', 'D5']), 'F#m': ('F#1', ['A3', 'C#4', 'F#4', 'A4', 'C#5']), 'A/C#': ('C#2', ['A3', 'E4', 'A4', 'B4', 'C#5'])}
    A = ['D', 'D', 'G', 'G', 'Bm', 'A', 'G', 'A']; B = ['Em', 'F#m', 'G', 'A', 'Bm', 'A/C#', 'D', 'A']; form = ['D', 'D', 'G', 'A'] + A + A + B + ['D', 'D', 'G', 'A'] + A + B
    P1 = [0, None, 3, 1, None, 2, 4, None, 1, None, 3, 2, None, 4, 1, None]; P2 = [0, None, 2, 3, None, 1, 4, None, 2, None, 3, 1, None, 3, 4, 2]
    for t, c in enumerate(form):
        b = t * 4; root, ch = CA[c]; teil = 'i' if t < 4 else 'a' if t < 20 else 'b' if t < 28 else 'p' if t < 32 else 'a' if t < 40 else 'b'; r = s.r
        for i, n in enumerate(P2 if t % 4 == 3 else P1):  # Marimba: durchlaufendes Muster, linke Hand auf 1, 2+, 4
            if n is None: continue
            if teil == 'b' and i % 4 == 2: continue
            ma.note(M, b + i / 4, ch[n], .5, (.80 if i in (0, 6, 13) else .52) * (.75 if t < 2 else 1) * r.uniform(.9, 1.08), ab=.25, wackel=.005)
        if t >= 2:
            for i in range(16): sh.rein(s.zeit(b + i / 4) + r.normal(0, .004), ton(SH, None, .16, r), (.9 if i % 4 == 2 else .55 if i % 4 == 0 else .32) * r.uniform(.8, 1.1) * min(1, (t - 1) / 3))
        if t >= 4 and teil != 'p':
            R = midi(root); f = R + (7 if R < 32 else -5); ba.note(K('bass_pizz'), b, R, 1.3, .92); ba.note(K('bass_pizz'), b + 1.5, f if t % 2 else R, .5, .55); ba.note(K('bass_pizz'), b + 2, R + 12 if t % 4 == 1 else R, 1.2, .74); ba.note(K('bass_pizz'), b + 3.5, f, .5, .58)
        if t >= 6:
            z = .6 if teil == 'b' else 1
            for i in range(8):
                if i % 2 == 0 or r.random() < .7: co.rein(s.zeit(b + i / 2) + r.normal(0, .005), ton(CT, None, .3, r), .28 * z)
            co.rein(s.zeit(b + 1), ton(QU, None, .5, r, 1), .48 * z); co.rein(s.zeit(b + 3), ton(CO, None, .7, r, 1), .70 * z); co.rein(s.zeit(b + 3.5), ton(CO, None, .7, r, 1), .56 * z)
            if t % 2: co.rein(s.zeit(b + 1.5), ton(TU, None, .9, r, 1), .62 * z); co.rein(s.zeit(b + 1.75), ton(TU, None, .9, r, 0), .40 * z)
            if t % 8 == 7:
                for i, k in enumerate((QU, QU, CO, QU, CO, TU)): co.rein(s.zeit(b + 2.5 + i / 4), ton(k, None, .6, r, 1), .42 + .05 * i)
        if teil in 'ap' and t >= 4:
            for p, k, v in ((.75, LH, .45), (1.25, LH, .32), (2.5, LL, .5)) if t % 2 == 0 else ((.5, LL, .42), (2.75, LH, .40), (3.25, LL, .46)): lo.rein(s.zeit(b + p) + r.normal(0, .005), ton(k, None, .8, r, 1), v * (1.25 if teil == 'p' else 1))
        if t >= 8 and teil == 'a':
            for p in (.5, 1.5, 2.5, 3.5): pz.note(K('viola_pizz'), b + p, ch[1 + (int(p) % 3)], .4, .42)
        if teil == 'b' or t >= 36 or 16 <= t < 20: pad(s, st, K('violen'), [ch[1], ch[2]], b, 4.1, .44); pad(s, st, K('celli'), [midi(root) + 12, midi(ch[0])], b, 4.1, .46)
        if teil == 'b' or t in (0, 4, 12, 28, 32):
            g = [midi(root) + 12, midi(root) + 19] + [midi(q) for q in ch] + [midi(q) + 12 for q in ch[1:4]]
            for i, m in enumerate(g): ha.note(H, b + i / 4 * (1 if teil == 'b' else .8), m, 2.5, .46 + .03 * i, ab=.6)
        if t in (11, 27, 31):  # Harfenlauf in den nächsten Teil
            L = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88]
            for i, m in enumerate(L): ha.note(H, b + 2.5 + i * .125, m, 1.5, .34 + .03 * i, ab=.5)
        if t >= 32 and t % 2 == 0:
            for q in range(3): gl.note(G, b + .5 + q * .75, midi(ch[2 + q]) + 24, 2, .5, ab=.8)
    A2 = 'F#5:1.5 E5:.5 D5:2 | -:1 A4:.5 B4:.5 D5:1 E5:1 | D5:1.5 B4:.5 A4:2 | -:1 G4:.5 A4:.5 B4:1 D5:1 | F#5:1.5 E5:.5 D5:1 B4:1 | E5:3 -:1 | D5:1 E5:.5 D5:.5 B4:1 G4:1 | A4:3 -:1'
    A3 = '~A5:1.5 F#5:.5 E5:1 F#5:1 | D5:2.5 -:.5 E5:.5 F#5:.5 | ~G5:1.5 F#5:.5 D5:2 | -:.5 B4:.5 D5:.5 E5:.5 G5:1 E5:1 | F#5:1.5 E5:.5 D5:1 F#5:1 | E5:1.5 C#5:.5 A4:2 | B4:1 D5:1 G5:1 F#5:.5 E5:.5 | E5:3 -:1'
    B1 = 'G4:1 B4:1 E5:1.5 D5:.5 | C#5:1.5 A4:.5 F#4:2 | -:.5 G4:.5 B4:.5 D5:.5 F#5:1.5 E5:.5 | E5:2 C#5:1 A4:1 | D5:1.5 C#5:.5 B4:2 | C#5:1 E5:1 A5:1.5 G5:.5 | F#5:3 E5:.5 D5:.5 | E5:3 -:1'
    spiele(fl, K('floete'), '-:1 A4:.5 B4:.5 D5:1 E5:1 | D5:3 -:1 | -:1 A4:.5 B4:.5 D5:1 B4:1 | A4:3 -:1', 32, .62); spiele(fl, K('floete'), A2, 48, .74); spiele(kl, K('klarinette'), B1, 80, .70, tr=0); spiele(fl, K('floete'), A3, 128, .78)
    spiele(ge, K('geigen'), B1, 160, .66, an=.09, bogen=.25); spiele(kl, K('klarinette'), B1, 160, .5, tr=-12); spiele(fl, K('floete'), '-:2 B5:1 A5:1 | F#5:3 -:1 | -:2 D5:1 E5:1 | C#5:3 -:1 | -:2 F#5:1 A5:1 | E5:3 -:1 | -:1 A4:.5 B4:.5 D5:1 E5:1 | C#5:3 -:1', 160, .5)
    return s, dict(raum=1.9, hell=.55, breit=1.1)


# ================================================================ 2. Sahara
def sahara():
    s = Stueck(84, 44, seed=23); CP, BP = K('cello_pizz'), K('bass_pizz')
    ou, ou2, ba = s.spur('oud', -.22, .80, .18, tief=90), s.spur('oud_hoch', .28, .40, .26), s.spur('bass', 0, .78, .06, tief=36); dr = s.spur('bordun', 0, .46, .40, tief=55, hoch=3800); ob = s.spur('oboe', .15, .52, .34, tief=200); ge = s.spur('geigen', -.2, .42, .42, hoch=8000); vi = s.spur('violen', .25, .38, .42)
    du, te, ta, sh, me = s.spur('dum', -.05, .74, .16, tief=45), s.spur('tek', .22, .40, .18), s.spur('schellen', .45, .20, .22), s.spur('rassel', -.45, .16, .12), s.spur('metall', .3, .22, .6)
    E = 'VSCO 1 Percussion/drums/other/ethnic/'; DU, DUl, TE, RS = T('dum', E + '**/ethnicLowOpen_hit_*.wav', ['_pp', '_mp', '_f_']), T('dum_hand', E + '**/EthnicLargeHand_hit_*.wav', ['_pp|_mp', '_f_', '_ff']), T('tek', E + '**/ethnicHigh*_hit_*.wav', ['_pp', '_mp', '_f_']), T('ethrim', E + '**/*rimshot*.wav'); TA, TAr = T('schelle', 'Percussion/Tamb1-Hit*.wav'), T('schelle_s', 'Percussion/Tamb1-Shake*.wav'); TR = T('triangel', 'Percussion/Triangle3-HitM*.wav'); GO = T('gong_leise', 'VSCO 1 Percussion/varMetal/Gong/gong_hit_p*.wav')
    r = s.r
    R1 = 'D3:.5 D3:.5 F#3:.5 G3:.5 A3:.5 G3:.5 F#3:.5 Eb3:.5 | D3:.5 Eb3:.5 F#3:.5 Eb3:.5 D3:1 C3:.5 D3:.5'; R2 = 'G3:.5 G3:.5 A3:.5 Bb3:.5 A3:.5 G3:.5 F#3:.5 G3:.5 | F#3:.5 Eb3:.5 F#3:.5 G3:.5 F#3:.5 Eb3:.5 D3:1'
    def zupf(text, b, v, sp=ou, tr=0):
        for t, n, l, g in melodie(text, b):
            sp.note(CP, t, midi(n) + tr, l * 1.6, v * r.uniform(.85, 1.1), ab=.3, wackel=.007)
            if l >= .5 and r.random() < .22: sp.note(CP, t + .25, midi(n) + tr, .4, v * .5, ab=.2)
            if (t - b) % 2 == 0: sp.note(CP, t, midi(n) + tr - 12, l * 1.6, v * .42, ab=.3, wackel=.007)
    for t in range(44):
        b = t * 4; teil = 'i' if t < 4 else 'a' if t < 12 else 'm' if t < 20 else 'b' if t < 28 else 'p' if t < 32 else 'c' if t < 40 else 'o'
        w = 'D' if teil in 'iampco' else ['G', 'G', 'D', 'D', 'C', 'Eb', 'D', 'D'][t - 20]; gr = {'D': 38, 'G': 43, 'C': 36, 'Eb': 39}[w]
        if t % 2 == 0 or teil == 'b': pad(s, dr, K('celli'), [gr, gr + 7], b, 4.1 if teil == 'b' else 8.1, .42, an=.7, ab=1.2)
        if t % 4 == 0 and teil != 'p': pad(s, dr, K('bass_arco'), [gr - 12 if gr - 12 >= 28 else gr], b, 8, .40, an=.8, ab=1.3)
        if teil in 'am' and t % 2 == 0: zupf(R2 if t % 8 == 4 else R1, b, .72)
        if teil == 'c' and t % 2 == 0: zupf(R2 if t % 8 == 4 else R1, b, .74); zupf(R2 if t % 8 == 4 else R1, b, .42, ou2, 12)
        if teil == 'b':
            for i, n in enumerate((0, 7, 12, 7, 0, 7, 12, 7)): ou.note(CP, b + i / 2, gr + n, .8, .62 if i % 4 == 0 else .46, ab=.3)
        if t >= 4 and teil != 'p': ba.note(BP, b, gr - 12 if gr >= 40 else gr, 1.8, .88); ba.note(BP, b + 2.5, (gr if gr >= 40 else gr + 12), 1, .60)
        # Maqsum: Dum Tek – Tek Dum – Tek –
        if t >= 6:
            k = .62 if t < 12 or teil == 'o' else 1
            for p, a, v in ((0, 'D', 1), (.5, 'T', .7), (1.5, 'T', .75), (2, 'D', .85), (3, 'T', .85)):
                y = ton(DU if a == 'D' else TE, None, 1.1 if a == 'D' else .35, r, 1 if k < 1 else 2); (du if a == 'D' else te).rein(s.zeit(b + p) + r.normal(0, .005), y, v * k * r.uniform(.9, 1.08))
            for p in (.75, 1.25, 2.5, 2.75, 3.5, 3.75):
                if r.random() < (.75 if k == 1 else .3): te.rein(s.zeit(b + p) + r.normal(0, .006), ton(TE, None, .25, r, 0), .34 * k * r.uniform(.7, 1.1))
        if teil in 'mbpc':
            for i in range(8): ta.rein(s.zeit(b + i / 2) + r.normal(0, .005), ton(TA if i % 4 == 2 else TAr, None, .4, r), (.8 if i % 4 == 2 else .36) * r.uniform(.85, 1.1))
        if teil == 'p':
            F = [(0, DUl, .9), (.5, TE, .6), (.75, TE, .5), (1, RS, .5), (1.5, DUl, .7), (1.75, TE, .5), (2, TE, .7), (2.5, DUl, .85), (3, TE, .6), (3.25, TE, .5), (3.5, RS, .5), (3.75, TE, .5)]
            for p, k, v in F: (du if k is DUl else te).rein(s.zeit(b + p) + r.normal(0, .005), ton(k, None, 1, r, 1 + (t % 4 == 3)), v)
            if t % 4 == 3:
                for i in range(8): te.rein(s.zeit(b + 3 + i / 8), ton(TE, None, .3, r, 1), .3 + .06 * i)
        if t in (0, 4, 12, 20, 32, 40): me.rein(s.zeit(b), ton(TR, None, 3, r), .5)
        if t in (0, 28, 40): me.rein(s.zeit(b), ton(GO, None, 6, r), .8)
    zupf('D4:1 -:.5 Eb4:.25 F#4:.25 G4:1.5 F#4:.5 | Eb4:.5 D4:2.5 -:1 | A4:1 G4:.5 F#4:.5 G4:.25 F#4:.25 Eb4:1.5 | D4:3 -:1', 0, .62, ou, 0); zupf('A3:1 G3:.5 F#3:.5 Eb3:1 F#3:1 | D3:4 | -:1 A3:.5 G3:.5 F#3:.5 Eb3:.5 F#3:1 | D3:4', 160, .56)
    M1 = 'A4:1.5 ~Bb4:.5 A4:1 G4:1 | F#4:2.5 -:.5 Eb4:.5 F#4:.5 | G4:1.5 A4:.5 G4:.5 F#4:.5 Eb4:1 | D4:3 -:1 | -:.5 F#4:.5 G4:.5 A4:.5 ~D5:1.5 C5:.5 | Bb4:1 A4:.5 G4:.5 F#4:2 | Eb4:.5 F#4:.5 G4:.5 A4:.5 G4:.5 F#4:.5 Eb4:1 | D4:3.5 -:.5'
    M2 = 'G4:1 Bb4:1 D5:1.5 C5:.5 | Bb4:1 A4:.5 G4:.5 A4:2 | F#4:1 A4:1 D5:1.5 Eb5:.5 | D5:3 -:1 | C5:1 Eb5:1 D5:.5 C5:.5 Bb4:1 | G4:1 Bb4:1 A4:.5 G4:.5 F#4:1 | Eb4:1 F#4:.5 G4:.5 A4:1 F#4:1 | D4:3 -:1'
    spiele(ob, K('oboe'), M1, 48, .74, st=0); spiele(ge, K('geigen'), M2, 80, .72, an=.07, bogen=.22); spiele(vi, K('violen'), M2, 80, .60, tr=-12, an=.07, bogen=.22); spiele(ob, K('oboe'), M1, 128, .74, st=0); spiele(ge, K('geigen'), M1, 128, .42, tr=12, an=.10, bogen=.25)
    return s, dict(raum=1.7, hell=.45, breit=1.1)


# ================================================================ 3. Eiswelt
def eis():
    s = Stueck(66, 32, seed=31); KL, HA, GL = K('klavier'), K('harfe'), K('glock')
    kl, ha, gl = s.spur('klavier', -.08, .92, .30, breite=.8), s.spur('harfe', .4, .30, .45), s.spur('glock', .35, .15, .65); pa = s.spur('flaeche', 0, .44, .60, tief=100, hoch=5200); ce, so, cl = s.spur('cello', -.22, .56, .48), s.spur('geige', .2, .40, .55, hoch=9000), s.spur('klarinette', .3, .40, .45); ba = s.spur('bass', 0, .40, .2, tief=36)
    C = {'Am': (45, [52, 57, 59, 60, 64]), 'F': (41, [48, 53, 57, 60, 64]), 'C': (48, [52, 55, 60, 62, 67]), 'G': (43, [50, 55, 59, 62, 67]), 'Dm': (50, [53, 57, 60, 64, 65]), 'E4': (40, [52, 57, 59, 64, 69]), 'E': (40, [52, 56, 59, 64, 68]), 'Em': (40, [52, 55, 59, 62, 67]), 'C/E': (40, [52, 55, 60, 64, 67])}
    A = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E']; B = ['F', 'G', 'Em', 'Am', 'F', 'C/E', 'Dm', 'E']; form = A + A + B + A; r = s.r
    O1, O2 = [0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 4, 2, 3, 1]
    for t, c in enumerate(form):
        b = t * 4; w, ch = C[c]; teil = t // 8; atem = .8 + .25 * np.sin((t % 8) / 8 * np.pi)
        kl.note(KL, b, w, 3.8, .62 * atem, st=0, ab=.7);
        if t % 2 == 0: kl.note(KL, b, w - 12, 3.8, .46 * atem, st=0, ab=.7)
        for i, n in enumerate(O1 if t % 4 < 2 else O2):
            if i == 0 and teil: continue
            if r.random() < .10: continue
            kl.note(KL, b + i / 2, ch[n] + (12 if teil == 2 and i % 4 == 2 else 0), 1.9, (.52 if i % 4 == 0 else .38) * atem, st=0, ab=.7, wackel=.014)
        if teil: pad(s, pa, K('violen'), ch[1:3], b, 4.1, .34, an=1.1, ab=1.6); pad(s, pa, K('celli'), [w if w >= 40 else w + 12], b, 4.1, .36, an=1.1, ab=1.6)
        if teil >= 2: pad(s, pa, K('geigen'), [ch[3] + 12], b, 4.1, .24, an=1.3, ab=1.8); ba.note(K('bass_arco'), b, w - 12 if w > 40 else w, 4, .5, an=.6, ab=1.2)
        if t >= 4:
            for i in range(2):
                if r.random() < .62: gl.note(GL, b + r.choice([.5, 1.5, 2, 2.5, 3, 3.5]), ch[r.integers(2, 5)] + 24, 3, r.uniform(.3, .55), ab=1.4)
        if t % 8 == 0 or teil == 2 and t % 2 == 0:
            for i, m in enumerate([w + 12] + [q for q in ch] + [q + 12 for q in ch[:4]]): ha.note(HA, b + i * .16, m, 3, .34 + .02 * i, ab=1)
    TH = 'E5:3 D5:1 | C5:2 A4:2 | G4:1 C5:1 E5:2 | D5:4 | -:1 E4:.5 G4:.5 A4:1 C5:1 | E5:3 C5:1 | F5:1 E5:1 D5:1 C5:1 | B4:4'
    spiele(kl, KL, '-:1 E5:1 G5:1 A5:1 | C6:3 -:1 | B5:1 G5:1 E5:2 | D5:4 | -:1 E5:1 G5:1 A5:1 | C6:2 B5:1 A5:1 | F5:2 A5:2 | G#5:4', 0, .52, st=0, bogen=.7)
    spiele(ce, K('celli'), TH, 32, .60, tr=-12, an=.16, bogen=.4, st=1, gleit=-.8); spiele(cl, K('klarinette'), 'A4:1 C5:1 E5:2 | D5:1 B4:1 G4:2 | B4:1 E5:1 D5:1.5 B4:.5 | C5:4 | A4:1 C5:1 F5:2 | E5:1 G5:1 C5:2 | D5:1 F5:1 A5:1 F5:1 | E5:3 -:1', 64, .56, an=.06, bogen=.25)
    spiele(so, K('solo'), TH, 96, .56, an=.12, bogen=.4, st=0, gleit=-.8); spiele(ce, K('celli'), 'A2:4 | F3:2 E3:2 | E3:2 G3:2 | G3:2 B3:2 | C4:4 | A3:2 F3:2 | F3:2 A3:2 | G#3:4', 96, .44, an=.3, bogen=.6, st=1)
    return s, dict(raum=3.4, hell=.6, breit=1.15, hallpegel=1.1)


# ================================================================ 4. Drachenreich
def drachenreich():
    s = Stueck(76, 40, seed=47); r = s.r
    cs, bs, vs = s.spur('celli_spic', -.25, .74, .20, tief=60), s.spur('bass_spic', .18, .60, .14, tief=36), s.spur('violen_spic', .32, .40, .24); ho, ho2 = s.spur('hoerner', -.15, .66, .46), s.spur('hoerner2', .2, .46, .50); po, tu = s.spur('posaunen', .28, .40, .40), s.spur('tuba', 0, .46, .30, tief=34); ge, tr, ce = s.spur('geigen', -.35, .40, .50, hoch=9000), s.spur('tremolo', .1, .26, .55, hoch=7500), s.spur('celli', .1, .44, .42)
    pk, gt, te, be, am = s.spur('pauken', .05, .66, .34, tief=34), s.spur('grosse', 0, .70, .30, tief=30), s.spur('trommeln', -.2, .52, .28), s.spur('becken', .3, .26, .55), s.spur('amboss', .5, .10, .7)
    PZ = [z for z in Klang('pauke', 'Percussion/Timpani/Timpani*_Hit*.wav', ton=False, stufen=['_v1', '_v3', '_v4|_v5']).zonen];
    PA = {}
    for i in range(1, 6): PA[i] = Klang(f'pauke{i}', f'Percussion/Timpani/Timpani{i}_Hit*.wav', ton=False, stufen=['_v1', '_v3', '_v4|_v5'])
    root = {i: grundton(max(k.zonen, key=lambda z: z['st'])['x'], 38 + 3 * i) for i, k in PA.items()}
    def pauke(b, m, v):
        i = min(root, key=lambda q: abs(root[q] - m)); z = PA[i].waehle(None, 2 if v > .75 else 1, r); q = 2 ** ((m - root[i]) / 12); n = int(min(len(z['x']) / q - 3, 2.4 * SR)); y = cubic(z['x'], np.arange(n) * q); y[-8000:] *= np.linspace(1, 0, 8000)[:, None]; pk.rein(s.zeit(b) + r.normal(0, .004), y, v)
    GT, TL, TH_ = T('grosse', 'Percussion/BDrumNewhit*.wav', ['_v1|_v2', '_v3|_v4', '_v5|_v6']), T('tenor_l', 'VSCO 1 Percussion/drums/tenor/tenor_lower/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_']), T('tenor_h', 'VSCO 1 Percussion/drums/tenor/tenor_higher/*.wav', ['_pp', '_mf|_mp', '_f_|_ff_']); CR = T('becken_an', 'VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_softmall_roll2*.wav'); CH = T('becken_h', 'VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_softmall_f*.wav'); AM = T('amboss', 'Percussion/Anvil_Hit1_v1*.wav'); GO = T('gong', 'VSCO 1 Percussion/varMetal/Gong/gong_hit_m*.wav')
    C = {'Dm': (38, [50, 57, 62, 65]), 'Bb': (34, [50, 58, 62, 65]), 'F': (41, [53, 57, 60, 65]), 'C': (36, [52, 55, 60, 64]), 'Gm': (43, [50, 55, 58, 62]), 'A': (33, [52, 57, 61, 64])}
    A = ['Dm', 'Dm', 'Bb', 'Bb', 'F', 'F', 'C', 'A']; B = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'Bb', 'A']; form = A[:4] + A + A + B + ['Dm', 'Dm', 'Bb', 'A'] + B
    for t, c in enumerate(form):
        b = t * 4; w, ch = C[c]; teil = 'i' if t < 4 else 'a' if t < 12 else 'm' if t < 20 else 'b' if t < 28 else 'r' if t < 32 else 'f'; stark = {'i': .55, 'a': .72, 'm': .82, 'b': .95, 'r': .5, 'f': 1}[teil]; g3 = ch[2] - 12 if ch[2] - 12 < 53 else ch[2] - 24
        # Ostinato: 3+3+2, dazwischen leise Sechzehntel
        if teil != 'r':
            for i in range(16):
                akz = i in (0, 3, 6, 8, 11, 14); n = w + 12 if i not in (6, 14) else g3 + (12 if g3 < w + 12 else 0)
                if not akz and (teil == 'i' or r.random() < .15): continue
                cs.note(K('celli_spic'), b + i / 4, n if n >= 36 else n + 12, .3, (.86 if akz else .42) * stark, st=2 if akz and stark > .8 else 1, ab=.1, wackel=.004)
                if akz: bs.note(K('bass_spic'), b + i / 4, w if w >= 28 else w + 12, .35, .72 * stark, ab=.12, wackel=.004)
                if teil in 'bf' and akz: vs.note(K('violen_spic'), b + i / 4, ch[1] if i % 8 else ch[2], .3, .62, ab=.1, wackel=.005)
        # Trommeln
        if teil != 'r': pauke(b, w + (12 if w < 38 else 0), .82 * stark)
        if teil in 'mbf': pauke(b + 2.5, w + (12 if w < 38 else 0), .5 * stark); pauke(b + 3, w + (12 if w < 38 else 0), .62 * stark)
        if teil in 'ambf': gt.rein(s.zeit(b), ton(GT, None, 2, r, 1 if stark < .9 else 2), .9 * stark)
        if teil in 'mbf':
            for p, k, v in ((.75, TL, .5), (1.5, TL, .62), (2, TH_, .5), (2.75, TL, .5), (3.5, TH_, .6), (3.75, TH_, .46)): te.rein(s.zeit(b + p) + r.normal(0, .005), ton(k, None, .9, r, 1 if v < .6 else 2), v * stark)
        if teil in 'bf' and t % 4 == 3:
            for i in range(8): te.rein(s.zeit(b + 3 + i / 8), ton(TH_ if i < 4 else TL, None, .7, r, 1), .32 + .06 * i)
        if t in (3, 11, 19, 27, 31): be.rein(s.zeit(b + 4) - 3.6, ton(CR, None, 6, r), .9)
        if t in (4, 12, 20, 32): be.rein(s.zeit(b), ton(CH, None, 5, r), .8); gt.rein(s.zeit(b), ton(GT, None, 2.4, r, 2), 1)
        if t in (0, 28): be.rein(s.zeit(b), ton(GO, None, 7, r), .9)
        if teil in 'bf' and t % 2 == 0: am.rein(s.zeit(b + 1), ton(AM, None, 2, r), .8)
        if teil in 'mbfr': pad(s, tr, K('geigen_trem'), [ch[2] + 12, ch[3] + 12], b, 4.05, .40 * stark + .1, an=.5, ab=.6)
        if teil in 'irb': pad(s, ce, K('celli'), [w + 12 if w + 12 >= 36 else w + 24, ch[1]], b, 4.1, .5, an=.5, ab=.8)
        if teil in 'bf':
            pad(s, po, K('posaune'), [ch[0], ch[1], ch[2] - 12 + (12 if ch[2] - 12 < 46 else 0)], b, 3.9, .52, an=.05, ab=.25, st_=1); tu.note(K('tuba'), b, w if w >= 29 else w + 12, 3.8, .62, st=1, an=.04, ab=.3)
        if teil == 'r':
            for i, n in enumerate((0, 1, 2, 3, 2, 1, 2, 3)): vs.note(K('violen_spic'), b + i / 2, ch[n], .6, .3, ab=.2)
    TH = 'D4:3 A4:1 | ~G4:1.5 F4:.5 E4:2 | F4:3 C5:1 | Bb4:1 A4:1 G4:2 | -:1 A3:.5 C4:.5 D4:1 E4:1 | F4:3 A4:1 | G4:1.5 F4:.5 E4:1 C4:1 | E4:4'
    TB = 'D5:3 C5:.5 Bb4:.5 | Bb4:2 F4:2 | A4:3 G4:.5 F4:.5 | G4:2 E4:2 | Bb4:2 A4:1 G4:1 | A4:2 F4:1 D4:1 | F4:2 G4:1 Bb4:1 | A4:4'
    spiele(ho, K('horn'), TH, 48, .74, an=.05, bogen=.22, st=1, gleit=-1); spiele(ho, K('horn'), TB, 80, .82, tr=-12, an=.04, bogen=.2, st=2); spiele(ge, K('geigen'), TB, 80, .66, an=.08, bogen=.25, st=2)
    spiele(ho2, K('horn'), '-:1 A3:.5 C4:.5 D4:1 E4:1 | F4:4 | -:1 G3:.5 Bb3:.5 D4:1 F4:1 | E4:4', 112, .60, an=.08, bogen=.3, st=0)
    spiele(ho, K('horn'), TB, 128, .86, tr=-12, an=.04, bogen=.2, st=2); spiele(ge, K('geigen'), TB, 128, .74, an=.08, bogen=.25, st=2); spiele(ho2, K('horn'), 'F4:4 | D4:4 | C4:4 | C4:4 | D4:4 | D4:4 | D4:4 | C#4:4', 128, .6, an=.06, bogen=.3, st=1)
    return s, dict(raum=2.8, hell=.42, breit=1.1, druck=2.4)


# ================================================================ 5. Neonstadt (Synthesizer, dazu ein echtes Schlagzeug)
def saege(f, n, ph=0.):
    """Sägezahn ohne Aliasing (PolyBLEP). f: Frequenz je Abtastwert."""
    dt = np.broadcast_to(f / SR, n).astype(np.float64); p = (ph + np.cumsum(dt)) % 1.0; y = 2 * p - 1; a = p < dt; t = p[a] / dt[a]; y[a] -= t + t - t * t - 1; b = p > 1 - dt; t = (p[b] - 1) / dt[b]; y[b] -= t * t + t + t + 1; return y


def tief(x, fc, q=.8):
    """Tiefpass 24 dB mit beweglicher Grenzfrequenz, blockweise."""
    B = 256; n = len(x); fc = np.broadcast_to(fc, n); z1 = z2 = np.zeros(2); y = np.empty(n)
    for i in range(0, n, B):
        f = float(np.clip(fc[i], 30, 18000)); w = np.tan(np.pi * f / SR); k = 1 / q; g = 1 / (1 + k * w + w * w); b = np.array([w * w * g, 2 * w * w * g, w * w * g]); a = np.array([1, 2 * (w * w - 1) * g, (1 - k * w + w * w) * g]); t, z1 = sg.lfilter(b, a, x[i:i + B], zi=z1); y[i:i + B], z2 = sg.lfilter(b, a, t, zi=z2)
    return y


def neon():
    s = Stueck(98, 52, seed=59); r = s.r
    bs, ar, fl, ld, su = s.spur('bass', 0, .62, .02, tief=32), s.spur('arp', .1, .30, .22), s.spur('flaeche', 0, .46, .30, tief=120), s.spur('lead', -.05, .42, .34), s.spur('glanz', .3, .2, .5); ki, sn, hh, be, rg = s.spur('kick', 0, .92, .03, tief=30), s.spur('snare', .02, .62, .30), s.spur('hihat', .28, .24, .06), s.spur('becken', -.25, .22, .3), s.spur('regen', 0, .05, .1, tief=900)
    KI = T('v_kick', D + 'kickmic/kick/kickmic_kick_snoff_vl[34]_*'); SN = T('v_snare', D + 'snaremic/snare/snaremic_snare_center_vl2[4-9].*'); HC = T('v_hh', D + 'oh/hh/oh_hh_closed_vl*'); HO = T('v_hho', D + 'oh/hh/oh_hh_half_vl*'); CR = T('v_crash', D + 'oh/crash/oh_crash_crash_vl*')
    C = {'F#m': (30, [54, 57, 61, 64]), 'D': (26, [54, 57, 61, 62]), 'A': (33, [52, 57, 59, 64]), 'E': (28, [52, 56, 59, 66]), 'Bm': (35, [54, 57, 59, 62]), 'C#m': (25, [52, 56, 59, 61])}
    A = ['F#m', 'F#m', 'D', 'D', 'A', 'A', 'E', 'E']; B = ['Bm', 'D', 'A', 'E', 'Bm', 'D', 'C#m', 'E']; form = A[:4] + A + A + B + ['F#m', 'F#m', 'D', 'E'] + A + B + ['F#m', 'F#m', 'D', 'E']
    duck = np.ones(s.n)
    def synthbass(b, m, l, v, fc):
        n = int((l * 60 / s.bpm + .05) * SR); f = hz(m); t = np.arange(n) / SR; x = saege(f * 1.003, n) * .5 + saege(f * .997, n, .4) * .5 + .7 * np.sin(2 * np.pi * f * t); y = tief(x, fc * (1 + 3.2 * np.exp(-t / .09)), .9); e = np.minimum(1, t / .004) * np.exp(-t / 1.2); e[-1200:] *= np.linspace(1, 0, 1200); y *= e * v; bs.rein(s.zeit(b), np.stack([y, y], 1).astype(np.float32))
    def supersaege(ms, b, l, v, f0, f1, sp, an=.4, ab=.8, breit=.02):
        n = int((l * 60 / s.bpm + ab) * SR); y = np.zeros((n, 2))
        for m in ms:
            for i, d in enumerate((-.13, -.08, -.03, .03, .08, .13)): x = saege(hz(m + d), n, r.random()); y[:, i % 2] += x; y[:, 1 - i % 2] += .35 * x
        t = np.arange(n) / n; fc = f0 + (f1 - f0) * np.sin(t * np.pi) ** 1.5
        for c in (0, 1): y[:, c] = tief(y[:, c], fc, .75)
        e = np.ones(n); a, z = int(an * SR), int(ab * SR); e[:a] = np.linspace(0, 1, a) ** 1.3; e[-z:] = np.linspace(1, 0, z) ** 1.6; sp.rein(s.zeit(b), (y * e[:, None] * v / (3.2 * np.sqrt(len(ms)))).astype(np.float32))
    def pluck(b, m, v, fc, pan):
        n = int(.34 * SR); t = np.arange(n) / SR; x = saege(hz(m + .05), n) + saege(hz(m - .05), n, .5) ; y = tief(x, 180 + fc * np.exp(-t / .07), 1.4) * np.exp(-t / .13) * v * .5; y2 = np.stack([y, y], 1).astype(np.float32); ar.rein(s.zeit(b), y2, 1, pan); ar.rein(s.zeit(b + .75), y2, .34, -pan); ar.rein(s.zeit(b + 1.5), y2, .16, pan)
    def lead(text, b, v, fc=2600):
        N = melodie(text, b); n = int(s.zeit(N[-1][0] + N[-1][2] - b) * SR) + SR; f = np.zeros(n); g = np.zeros(n);
        for t, k, l, gl in N: i, j = int(s.zeit(t - b) * SR), int(s.zeit(t - b + l * .96) * SR); f[i:] = midi(k); g[i:j] = 1
        f[f == 0] = midi(N[0][1]); f = sg.lfilter([1 - np.exp(-1 / (.028 * SR))], [1, -np.exp(-1 / (.028 * SR))], f - f[0]) + f[0]; g = sg.lfilter([1 - np.exp(-1 / (.02 * SR))], [1, -np.exp(-1 / (.02 * SR))], g); t = np.arange(n) / SR; vb = .16 * np.sin(2 * np.pi * 5.3 * t) * np.clip(g, 0, 1); y = np.zeros((n, 2))
        for i, d in enumerate((-.09, .0, .09)): x = saege(hz(f + d + vb), n, i * .31); y[:, 0] += x * (1, .8, .4)[i]; y[:, 1] += x * (.4, .8, 1)[i]
        for c in (0, 1): y[:, c] = tief(y[:, c], fc * (.35 + .65 * g), .9)
        y = (y * g[:, None] * v * .4).astype(np.float32); ld.rein(s.zeit(b), y); e = int(s.zeit(.75) * SR); ld.rein(s.zeit(b + .75), y[:, ::-1], .28); ld.rein(s.zeit(b + 1.5), y, .14)
    for t, c in enumerate(form):
        b = t * 4; w, ch = C[c]; teil = 'i' if t < 4 else 'a' if t < 20 else 'b' if t < 28 else 'p' if t < 32 else 'a' if t < 40 else 'b' if t < 48 else 'o'; hell = .5 + .5 * np.sin(t / 52 * np.pi * 2 - 1)
        if t % 2 == 0 or form[t] != form[t - 1]: supersaege([ch[0], ch[1], ch[2], ch[3]], b, 8 if t + 1 < 52 and form[t + 1] == c and t % 2 == 0 else 4, .8, 380 + 300 * hell, 1300 + 1500 * hell, fl, .5 if t else 1.5, 1.0)
        if teil not in 'p' and t >= 2:
            for i in range(8):
                m = w + 12 if w < 28 else w; m2 = m + 12 if i in (3, 6) else m; synthbass(b + i / 2, m2, .42, (.9 if i % 2 == 0 else .72), 190 + 260 * hell)
        if t >= 4 and teil != 'p':
            AP = [0, 2, 3, 1, 2, 3, 0, 3, 1, 3, 2, 0, 3, 2, 1, 2]
            for i in range(16):
                if teil == 'o' and i % 2: continue
                pluck(b + i / 4, ch[AP[i]] + 12 + (12 if i % 8 == 6 else 0), (.8 if i % 4 == 0 else .52) * r.uniform(.9, 1.05), 1500 + 2600 * hell, .5 * np.sin(i * .9))
        if t >= 8 and teil not in 'po':
            for p in (0, 1, 2, 3) if teil == 'b' else (0, 2, 2.75) if t % 2 else (0, 2):
                y = ton(KI, None, .4, r); n = int(.34 * SR); q = np.arange(n) / SR; k = np.sin(2 * np.pi * (47 * q + 95 * .035 * (1 - np.exp(-q / .035)))) * np.exp(-q / .13); z = np.zeros((max(n, len(y)), 2), np.float32); z[:len(y)] += y * .6; z[:n] += (k * .8)[:, None]; ki.rein(s.zeit(b + p), z, .95); i0 = int(s.zeit(b + p) * SR); m = int(.30 * SR); d = 1 - .62 * np.exp(-np.arange(m) / (SR * .075)); duck[i0:i0 + m] = np.minimum(duck[i0:i0 + m], d[:max(0, len(duck) - i0)][:m])
            for p in (1, 3): y = ton(SN, None, .5, r); sn.rein(s.zeit(b + p), y, .9); nz = r.normal(0, 1, int(.22 * SR)); nz = sg.sosfilt(sg.butter(2, [900, 7000], 'bp', fs=SR, output='sos'), nz) * np.concatenate([np.ones(int(.15 * SR)), np.linspace(1, 0, int(.22 * SR) - int(.15 * SR))]); sn.rein(s.zeit(b + p), np.stack([nz, nz[::-1]], 1).astype(np.float32), .10)
            for i in range(8 if t < 12 else 16):
                st_ = i / 2 if t < 12 else i / 4; auf = st_ % 1 == .5; hh.rein(s.zeit(b + st_) + r.normal(0, .002), ton(HO if auf and teil == 'b' else HC, None, .3 if auf else .12, r), (.9 if auf else .5) * r.uniform(.75, 1.05))
        if t in (8, 20, 32, 40): be.rein(s.zeit(b), ton(CR, None, 4, r), .9)
        if t in (7, 19, 31, 39):  # Rauschen zieht hoch
            n = int(s.zeit(4) * SR); x = r.normal(0, 1, n) * np.linspace(0, 1, n) ** 2.2; y = tief(x, np.linspace(300, 9000, n), 2.2); be.rein(s.zeit(b), np.stack([y, np.roll(y, 400)], 1).astype(np.float32), .5)
        if t % 2 == 0 and t >= 12:
            for i, q in enumerate((0, .75, 1.5)):
                n = int(1.6 * SR); u = np.arange(n) / SR; f = hz(ch[(i + t // 2) % 4] + 24); y = np.sin(2 * np.pi * f * u + 1.4 * np.exp(-u / .2) * np.sin(2 * np.pi * f * 3.5 * u)) * np.exp(-u / .5) * .4; su.rein(s.zeit(b + 2 + q), np.stack([y, y], 1).astype(np.float32))
    x = r.normal(0, 1, (s.n, 2)); rg.x += x.astype(np.float32) * .25
    L1 = 'C#5:1.5 E5:.5 F#5:2 | -:1 F#4:.5 A4:.5 B4:1 C#5:1 | D5:1.5 C#5:.5 A4:2 | -:1 A4:.5 B4:.5 C#5:1 E5:1 | C#5:1.5 B4:.5 A4:2 | -:1 A4:.5 B4:.5 C#5:1 A4:1 | B4:3 G#4:1 | B4:3 -:1'
    L2 = 'F#5:1.5 E5:.5 D5:1 B4:1 | A4:1 D5:1 F#5:2 | E5:1.5 C#5:.5 A4:1 C#5:1 | B4:3 G#4:1 | F#5:1.5 E5:.5 D5:1 F#5:1 | A5:1.5 F#5:.5 D5:2 | E5:1.5 C#5:.5 G#4:1 C#5:1 | B4:3 -:1'
    lead(L1, 48, .75, 2200); lead(L2, 80, .85, 3000); lead('-:1 F#4:.5 A4:.5 B4:1 C#5:1 | F#4:4 | -:1 A4:.5 B4:.5 C#5:1 D5:1 | E5:4', 112, .5, 1500); lead(L1, 128, .8, 2700); lead(L2, 160, .9, 3400)
    return s, dict(raum=2.2, hell=.7, breit=1.05, duck=(duck, {'bass', 'flaeche', 'arp', 'lead'}), druck=2.6)


# ================================================================ 6. Tokio
def tokio():
    s = Stueck(80, 40, seed=67, swing=.22); r = s.r; KL, HA = K('klavier'), K('harfe')
    kl, ba, ko, fl, gl = s.spur('klavier', -.12, .80, .16, tief=140, hoch=3400, breite=.6), s.spur('bass', .02, .92, .04, tief=36, hoch=2600), s.spur('koto', .30, .52, .28), s.spur('floete', -.22, .42, .42, tief=240, hoch=6500), s.spur('glock', .42, .10, .55); st = s.spur('streicher', 0, .26, .5, tief=160, hoch=4200); ki, sn, hh, kn = s.spur('kick', 0, .74, .04, hoch=5200), s.spur('snare', .05, .42, .18, hoch=7200), s.spur('hihat', .3, .20, .08, hoch=9500), s.spur('knistern', 0, .10, 0, tief=300)
    KI = T('t_kick', D + 'lofi/kick/lofi_kick_snoff_vl[23]_*'); SN = T('t_snare', D + 'lofi/snare/lofi_snare_crossstick_vl*'); S2 = T('t_snare2', D + 'lofi/snare/lofi_snare_center_vl1[2-9].*'); HC = T('t_hh', D + 'lofi/hh/lofi_hh_closed_vl*'); G = K('glock')
    C = {'Fmaj7': (29, [57, 60, 64, 67]), 'G7': (31, [59, 62, 65, 69]), 'Em7': (28, [59, 62, 67, 71]), 'Am7': (33, [60, 64, 67, 71]), 'Dm9': (26, [60, 64, 65, 69]), 'G9': (31, [57, 59, 65, 69]), 'Cmaj9': (24, [59, 62, 64, 67]), 'A7': (33, [61, 64, 67, 70]), 'Bb': (34, [57, 60, 62, 65])}
    A = ['Fmaj7', 'G7', 'Em7', 'Am7', 'Dm9', 'G9', 'Cmaj9', 'A7']; B = ['Fmaj7', 'Fmaj7', 'Em7', 'Am7', 'Bb', 'Bb', 'Dm9', 'G9']; form = A + A + B + A + A
    for t, c in enumerate(form):
        b = t * 4; w, ch = C[c]; teil = t // 8; leer = t < 4 or 24 <= t < 26
        for p, l, v in ((0, 2.3, .62), (1.5, .9, .40), (2.75, 1.2, .46)) if t % 2 == 0 else ((0, 1.4, .58), (1.5, 1.4, .46), (3, .9, .40)):
            for i, m in enumerate(ch): kl.note(KL, b + p + i * .018, m, l, v * r.uniform(.88, 1.05), st=1, ab=.35, wackel=.006)
        if not leer:
            W = w + 12 if w < 28 else w; ba.note(K('bass_pizz'), b, W, 1.4, .92); ba.note(K('bass_pizz'), b + 1.75, W + 7 if W + 7 < 48 else W, .5, .56); ba.note(K('bass_pizz'), b + 2.5, W + (12 if t % 2 else 7), 1, .72)
            if t % 4 == 3: ba.note(K('bass_pizz'), b + 3.5, W + 2, .5, .6)
            for p, v in ((0, .95), (1.75, .5), (2.5, .85)) if t % 2 == 0 else ((0, .95), (2.25, .6), (2.75, .8)): ki.rein(s.zeit(b + p) + r.normal(0, .004), ton(KI, None, .5, r), v)
            for p in (1, 3): sn.rein(s.zeit(b + p) + .012, ton(SN if teil in (0, 2) else S2, None, .5, r), .8 * r.uniform(.92, 1.06))
            if t % 4 == 3: sn.rein(s.zeit(b + 3.75), ton(S2, None, .3, r), .26)
            for i in range(8): hh.rein(s.zeit(b + i / 2 + (.055 if i % 2 else 0)) + r.normal(0, .005), ton(HC, None, .18, r), (.75 if i % 2 else .5) * r.uniform(.75, 1.1))
        if teil in (1, 2, 4): pad(s, st, K('violen'), [ch[1], ch[2]], b, 4.1, .32, an=.8, ab=1.1); pad(s, st, K('geigen'), [ch[3] + 12], b, 4.1, .20, an=.9, ab=1.2)
        if t % 4 == 2:
            for i in range(3): gl.note(G, b + 2 + i * .5, ch[(i + 1) % 4] + 24, 2.5, .5, ab=1)
    K1 = 'E5:.75 G5:.25 E5:.5 D5:.5 C5:1 -:1 | D5:.75 E5:.25 D5:.5 B4:.5 G4:1 -:1 | -:.5 G4:.5 B4:.5 D5:.5 G5:1 E5:1 | E5:1.5 C5:.5 A4:2 | A4:.5 C5:.5 D5:.5 F5:.5 E5:.5 D5:.5 C5:1 | D5:1.5 B4:.5 G4:2 | -:1 G4:.5 A4:.5 C5:1 D5:1 | E5:1 C#5:1 A4:2'
    def koto(text, b, v, tr=0):
        for t, n, l, g in melodie(text, b):
            m = midi(n) + tr; ko.note(HA, t, m, max(1.2, l * 2), v * r.uniform(.9, 1.08), ab=.5, gleit=-1 if r.random() < .16 else None); ko.note(K('solo_pizz'), t, m, .5, v * .34, ab=.2)
            if l >= 1.5 and r.random() < .5: ko.note(HA, t + .25, m, 1, v * .3, ab=.4)
    F1 = '-:2 E5:1 G5:1 | ~A5:2.5 G5:.5 E5:1 | D5:2 G5:1 D5:1 | E5:3 -:1 | ~F5:2 D5:1 C5:1 | D5:2.5 C5:.5 Bb4:1 | A4:1 C5:1 D5:1 F5:1 | D5:3 -:1'
    koto(K1, 32, .74); spiele(fl, K('floete_x'), F1, 64, .66, an=.05, bogen=.3, gleit=-1.6); koto(K1, 96, .70); spiele(fl, K('floete_x'), '-:4 | -:4 | -:2 B4:1 D5:1 | E5:3 -:1 | -:4 | -:4 | -:1 G4:.5 A4:.5 C5:1 D5:1 | E5:3 -:1', 96, .52, an=.05, bogen=.3)
    koto(K1, 128, .72, 0); spiele(fl, K('floete_x'), 'C5:3 -:1 | B4:3 -:1 | -:1 G4:.5 A4:.5 B4:1 D5:1 | C5:3 -:1 | F5:3 -:1 | D5:3 -:1 | -:1 G4:.5 A4:.5 C5:1 D5:1 | C#5:3 -:1', 128, .5, an=.05, bogen=.3)
    # Plattenknistern: feines Rauschen und vereinzelte Knackser
    x = r.normal(0, 1, s.n) * .05
    for i in r.integers(0, s.n - 400, int(s.dauer * 9)): x[i:i + 60] += r.normal(0, 1) * 1.6 * np.exp(-np.arange(60) / r.uniform(3, 14)) * r.choice([-1, 1], 60)
    x = sg.sosfilt(sg.butter(2, [700, 7000], 'bp', fs=SR, output='sos'), x); kn.x += np.stack([x, np.roll(x, 37)], 1).astype(np.float32)
    # leichtes Leiern wie bei einer alten Kassette, nur auf dem Klavier
    i = np.arange(s.n); p = i + 16 * np.sin(2 * np.pi * .55 * i / SR) + 5 * np.sin(2 * np.pi * 4.1 * i / SR); kl.x = cubic(kl.x, np.clip(p, 0, s.n - 1)).astype(np.float32)
    return s, dict(raum=1.6, hell=.38, breit=.95, druck=2.4)


STUECKE = {'jungle': dschungel, 'sahara': sahara, 'ice': eis, 'dragon': drachenreich, 'neon': neon, 'tokyo': tokio}
if __name__ == '__main__':
    import time, json
    for n in sys.argv[1:] or STUECKE:
        t0 = time.time(); s, o = STUECKE[n](); y = ausgleich(s.mische(name=n, ziel=-19, **o), s.dauer); gr = schreibe(y, n); print(n, f'{s.dauer:.2f} s Schleife, {len(y) / SR:.1f} s gesamt, {gr / 1e6:.2f} MB, Spitze {np.abs(y).max():.2f}, {lufs(y):.1f} LUFS, gerechnet in {time.time() - t0:.0f} s'); print('   ', '  '.join(f'{k} {v:.0f}' for k, v in s.anteile.items()), flush=True)
