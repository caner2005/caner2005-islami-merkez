# Kelime kelime takip için zaman verisi üretir.
# Kaynak: quran-align (Collin Fair), CC BY 4.0 — https://github.com/cpfair/quran-align
# Kullanım: python3 scripts/kelime_zaman.py <quran-align json klasörü>
# Bizim metnimiz nidâ "يا"sını ayrı kelime yazar (يَا قَوْمِ); quran-align bunu tek kelime sayar. Burada eşlenir.
import json, os, re, sys
K = sys.argv[1]; O = 'public/data/kelime'
ESLE = {  # bizim everyayah klasörümüz : quran-align dosyası (aynı kayıt)
  'Alafasy_128kbps': 'Alafasy_128kbps', 'Husary_128kbps': 'Husary_64kbps',
  'Abdul_Basit_Murattal_192kbps': 'Abdul_Basit_Murattal_64kbps', 'Minshawy_Murattal_128kbps': 'Minshawy_Murattal_128kbps',
  'Abdurrahmaan_As-Sudais_192kbps': 'Abdurrahmaan_As-Sudais_192kbps'}
q = json.load(open('public/data/quran.json'))
NIDA = re.compile('^و?يَٓ?ا$')
uyumsuz = 0
for bizim, dosya in ESLE.items():
  veri = {(x['surah'], x['ayah']): x['segments'] for x in json.load(open(os.path.join(K, dosya + '.json')))}
  os.makedirs(f'{O}/{bizim}', exist_ok=True)
  for s in range(1, 115):
    sure = []
    for a, v in enumerate(q[s - 1]['v'], 1):
      w = v[0].split(' ')
      # bizim kelime -> quran-align kelime sırası
      grup = []; i = 0
      while i < len(w):
        if NIDA.match(w[i]) and i + 1 < len(w): grup.append([i, i + 1]); i += 2
        else: grup.append([i]); i += 1
      zt = {}
      for g in veri.get((s, a), []):
        for k in range(g[0], g[1]): zt[k] = (g[2], g[3]) if g[1] - g[0] == 1 else (g[2] + (g[3] - g[2]) * (k - g[0]) // (g[1] - g[0]), g[2] + (g[3] - g[2]) * (k - g[0] + 1) // (g[1] - g[0]))
      if zt and max(zt) >= len(grup): uyumsuz += 1; sure.append([]); continue
      duz = []; onceki = 0
      for k, g in enumerate(grup):
        bas, son = zt.get(k, (onceki + 10, 0))  # hizalanamayan kelime: öncekinin ardından, sonu belirsiz (0)
        if len(g) == 2:
          orta = bas + (son - bas) * 35 // 100 if son else bas + 400
          duz += [bas, orta, orta, son]
        else: duz += [bas, son]
        onceki = son or bas
      sure.append(duz)
    json.dump(sure, open(f'{O}/{bizim}/{s:03d}.json', 'w'), separators=(',', ':'))
print('uyumsuz ayet:', uyumsuz)
