"""Bild aller Geräusche einer Welt: Frequenzbild mit Namen, dazu Tonhöhe der Töne und Lautheit gegen früher"""
import sys, json, numpy as np
from werk import *
from geraeusche import kurz, SKALA, ALT, G_FX
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
J = json.load(open('aus/tafel.json')); W = sys.argv[1:] or list(J); fig, ax = plt.subplots(len(W), 1, figsize=(24, 3.3 * len(W)), squeeze=False)
for i, w in enumerate(W):
    x = lade(f'aus/{w}-t.mp3'); kn = int(np.argmax(np.abs(x).max(1) > .1)); off = kn / SR - .05; m = x.mean(1); f, t, S = sg.spectrogram(m, SR, nperseg=2048, noverlap=1024); a = ax[i][0]; a.pcolormesh(t, f, 10 * np.log10(S + 1e-13), vmin=-115, vmax=-45, cmap='magma', shading='auto', rasterized=True); a.set_yscale('log'); a.set_ylim(50, 16000); a.set_title(f'{w}  Versatz {off * 1000:.1f} ms')
    for n, (s, d) in J[w].items(): a.axvline(s + off, color='c', lw=.6); a.text(s + off, 11000, n, color='w', fontsize=7)
    o = []
    for n, (s, d) in J[w].items():
        y = x[int((s + off) * SR):int((s + off + d) * SR)]; o.append(f'{n} {kurz(y) - G_FX:.0f}')
    print(w, 'Lautheit bei Standardreglern:', '  '.join(o)); q = ALT[w]; print('   früher: Ton %.0f  Karte %.0f  Figur %.0f  ziehen %.0f  Sieg %.0f  Leuchtturm %.0f' % (q['pick'][0] + 1.9, q['place'][0], q['figure'][0], q['draw'][0], q['win'][0], q['light'][0]))
    z = []
    for j, soll in enumerate(SKALA[w]):
        s, d = J[w][f'n{j}']; y = m[int((s + off + .06) * SR):int((s + off + .5) * SR)] * 1.0; y = y * np.hanning(len(y)); F = np.abs(np.fft.rfft(y, 1 << 18)); fr = np.fft.rfftfreq(1 << 18, 1 / SR); b = (fr > hz(soll) * .96) & (fr < hz(soll) * 1.04); z.append(f'{1200 * np.log2(fr[np.argmax(F * b)] / hz(soll)):+.0f}({20 * np.log10(F[b].max() / F.max()):.0f})')
    print('   Stimmung der Töne in Cent (Anteil am Klang in dB):', ' '.join(z))
plt.tight_layout(); plt.savefig('aus/klaenge.png', dpi=58)
