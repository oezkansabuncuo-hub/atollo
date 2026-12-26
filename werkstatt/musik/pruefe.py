"""Klang ohne Ohren prüfen: Klangbild (LTAS), Tonart je Takt, Verlauf der Lautheit, Bild der Frequenzen."""
import sys, numpy as np
from werk import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.io import wavfile
N = sys.argv[1:]; fig, ax = plt.subplots(len(N), 2, figsize=(19, 3.1 * len(N)), gridspec_kw={'width_ratios': [3.2, 1]}, squeeze=False)
for i, n in enumerate(N):
    sr, y = wavfile.read(f'aus/{n}.wav'); y = y / 32768; m = y.mean(1); f, t, S = sg.spectrogram(m, SR, nperseg=4096, noverlap=2048); D = 10 * np.log10(S + 1e-13); ax[i][0].pcolormesh(t, f, D, vmin=-105, vmax=-40, cmap='magma', shading='auto', rasterized=True); ax[i][0].set_yscale('log'); ax[i][0].set_ylim(40, 16000); ax[i][0].set_title(n)
    P = S.mean(1); B = [(31.5 * 2 ** k / 2 ** .5, 31.5 * 2 ** k * 2 ** .5) for k in range(9)]; L = [10 * np.log10(P[(f >= a) & (f < b)].sum()) for a, b in B]; L = np.array(L) - max(L); ax[i][1].bar([str(int(31.5 * 2 ** k)) for k in range(9)], L + 45); ax[i][1].set_ylim(0, 48)
    st = [lufs(y[int(a * SR):int((a + 8) * SR)]) for a in range(0, int(len(y) / SR) - 8, 8)]; ko = np.corrcoef(y[:, 0], y[:, 1])[0, 1]; print(n, 'Oktaven dB:', ' '.join(f'{q:.0f}' for q in L), '| Lautheit je 8 s:', ' '.join(f'{q:.0f}' for q in st), f'| Stereo-Korrelation {ko:.2f}', f'| Scheitel {20 * np.log10(np.abs(y).max() / np.sqrt((y ** 2).mean())):.0f} dB')
plt.tight_layout(); plt.savefig('aus/bild.png', dpi=62)
