"""Prüft Takt für Takt, ob nur Töne der jeweiligen Tonart klingen. Fremde Töne fallen als hoher Anteil auf."""
from werk import *
L = {'jungle': (92, 48, [2, 4, 6, 7, 9, 11, 1]), 'sahara': (84, 44, [2, 3, 6, 7, 9, 10, 0]), 'ice': (66, 32, [9, 11, 0, 2, 4, 5, 7, 8]), 'dragon': (76, 40, [2, 4, 5, 7, 9, 10, 0, 1]), 'neon': (98, 52, [6, 8, 9, 11, 1, 2, 4]), 'tokyo': (80, 40, [0, 2, 4, 5, 7, 9, 11, 1, 10])}
for n, (bpm, takte, ton_) in L.items():
    sr, y = wavfile.read(f'aus/{n}.wav'); m = y.mean(1) / 32768; T = 4 * 60 / bpm; o = []
    for t in range(takte):
        s = m[int(t * T * SR):int((t + 1) * T * SR)]; N = 1 << 17; F = np.abs(np.fft.rfft(s * np.hanning(len(s)), N)) ** 2; fr = np.fft.rfftfreq(N, 1 / SR); b = (fr > 130) & (fr < 1400); F, f = F[b], fr[b]
        # nur deutliche Spitzen zählen, damit Trommeln und Rauschen nicht stören
        k = sg.find_peaks(F, height=F.max() * 10 ** -2.6)[0]; p = 69 + 12 * np.log2(f[k] / 440); c = np.round(p).astype(int) % 12; fr_ = F[k]; o.append(fr_[~np.isin(c, ton_)].sum() / fr_.sum())
    o = np.array(o); w = np.argsort(o)[::-1][:5]; print(f'{n:7s} fremde Töne im Mittel {o.mean() * 100:.1f} %, höchstens', ', '.join(f'Takt {i + 1}: {o[i] * 100:.0f} %' for i in w))
