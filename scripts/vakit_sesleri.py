# Namaz vakti uyarı seslerini sentezler (özgün; ney benzeri ton, Hicaz makamı). Çıktı: public/ses/*.mp3
import numpy as np, subprocess, os, tempfile, wave
SR = 44100
D4 = 293.66
def f(semi): return D4 * 2 ** (semi / 12)
# Hicaz (Re): Re Mi♭ Fa# Sol La Si♭ Do Re
H = {'A3': -5, 'D': 0, 'Eb': 1, 'F#': 4, 'G': 5, 'A': 7, 'Bb': 8, 'C': 10, 'D5': 12}

def ney(notalar):
    toplam = sum(d for _, d in notalar); n = int(SR * (toplam + 1.2)); t = np.arange(n) / SR
    frek = np.zeros(n); onceki = None; i0 = 0
    for nota, d in notalar:
        i1 = i0 + int(d * SR); hedef = f(H[nota])
        if onceki is None: frek[i0:i1] = hedef
        else:
            g = min(int(0.07 * SR), i1 - i0)  # portamento
            frek[i0:i0 + g] = np.linspace(onceki, hedef, g); frek[i0 + g:i1] = hedef
        onceki = hedef; i0 = i1
    frek[i0:] = onceki
    vib = 1 + 0.0045 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 1.0, 0, 1)
    faz = 2 * np.pi * np.cumsum(frek * vib) / SR
    ses = np.sin(faz) + 0.28 * np.sin(2 * faz) + 0.12 * np.sin(3 * faz) + 0.05 * np.sin(4 * faz)
    rng = np.random.default_rng(1); nefes = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same') * 0.06
    zarf = np.ones(n); a = int(0.25 * SR); zarf[:a] = np.linspace(0, 1, a)
    son = int(toplam * SR); r = int(0.6 * SR); zarf[son - r:son] = np.linspace(1, 0, r); zarf[son:] = 0
    # ifade: her notada hafif nefes kabarması
    ifade = 0.85 + 0.15 * np.sin(np.pi * np.clip((t % 1.3) / 1.3, 0, 1))
    return (ses + nefes) * zarf * ifade

def zil(notalar):
    n = int(SR * (sum(d for _, d in notalar) + 3)); out = np.zeros(n); i0 = 0
    for nota, d in notalar:
        t = np.arange(n - i0) / SR; fr = f(H[nota]) * 2
        s = sum(a * np.sin(2 * np.pi * fr * m * t) * np.exp(-t * k) for m, a, k in [(1, 1, 1.6), (2.76, .45, 3), (5.4, .25, 5), (8.9, .1, 8)])
        out[i0:] += s; i0 += int(d * SR)
    return out

def yankı(x):
    y = x.copy()
    for gec, kaz in [(0.083, .35), (0.127, .28), (0.211, .2), (0.307, .14), (0.43, .09)]:
        k = int(gec * SR); y[k:] += kaz * x[:-k]
    return y

def yaz(ad, x):
    x = yankı(x); x = x / np.max(np.abs(x)) * 0.85
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf: yol = tf.name
    with wave.open(yol, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    out = os.path.join(os.path.dirname(__file__), '..', 'public', 'ses', ad + '.mp3')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', yol, '-codec:a', 'libmp3lame', '-b:a', '64k', out], check=True); os.remove(yol)

ifade1 = [('A3', 1.3), ('D', .7), ('Eb', .3), ('D', .9), ('F#', .6), ('Eb', .45), ('D', 1.8)]
ifade2 = [('G', .55), ('A', 1.3), ('Bb', .45), ('A', .4), ('G', .45), ('F#', .6), ('Eb', .45), ('D', 2.2)]
yaz('vakit-ney', ney(ifade1 + [('D', .25)] + ifade2))
yaz('vakit-ney-kisa', ney(ifade1))
yaz('vakit-zil', zil([('D5', .9), ('A', .9), ('F#', .9), ('D', 1.2)]))
