# Elif-Ba için hafız sesinden örnek kesitler seçer (Husarî, everyayah; zamanlama quran-align CC BY 4.0)
# Her harf için üstün/esre/ötre ile başlayan kısa bir Kur'an kelimesi + huruf-ı mukattaa.
import json, re
K = 'Husary_128kbps'
q = json.load(open('public/data/quran.json'))
z = {s: json.load(open(f'public/data/kelime/{K}/{s:03d}.json')) for s in range(1, 115)}
HARF = 'ابتثجحخدذرزسشصضطظعغفقكلمنوهي'
HAREKE = {'u': '\u064E', 'e': '\u0650', 'o': '\u064F'}
YAKIN = [1, 112, 113, 114] + list(range(111, 77, -1)) + list(range(2, 78))  # önce bilinen kısa sureler
def zaman(s, a, w):
  t = z[s][a - 1]
  if 2 * w + 1 >= len(t) or not t: return None
  b, e = t[2 * w], t[2 * w + 1]
  return (b, e) if e and e - b > 250 and e - b < 2200 else None
sonuc = {}
for h in HARF:
  harfler = 'اأإ' if h == 'ا' else h
  sonuc[h] = {}
  for k, hr in HAREKE.items():
    aday = None
    for s in YAKIN:
      for a, v in enumerate(q[s - 1]['v'], 1):
        for w, kel in enumerate(v[0].split(' ')):
          if len(kel) < 2 or kel[0] not in harfler: continue
          i = 1
          while i < len(kel) and kel[i] in '\u0651\u0653\u0654': i += 1  # şedde/medde/hemze işaretleri
          if i >= len(kel) or kel[i] != hr: continue
          zt = zaman(s, a, w)
          if not zt: continue
          harf_say = len(re.sub('[\u064B-\u065F\u0670\u06D6-\u06ED]', '', kel))
          puan = harf_say * 10 + (0 if s in (1, 112, 113, 114) or s >= 78 else 40)
          if not aday or puan < aday[0]: aday = (puan, [s, a, zt[0], zt[1], kel])
      if aday and aday[0] < 40: break
    if aday: sonuc[h][k] = aday[1]
MUK = {  # huruf-ı mukattaa: (sure, ayet, okunuş)
  'الم': (2, 1, 'Elif Lâm Mîm'), 'ص': (38, 1, 'Sâd'), 'ق': (50, 1, 'Kâf'), 'ن': (68, 1, 'Nûn'), 'طه': (20, 1, 'Tâ Hâ'),
  'يس': (36, 1, 'Yâ Sîn'), 'طسم': (26, 1, 'Tâ Sîn Mîm'), 'حم': (40, 1, 'Hâ Mîm'), 'كهيعص': (19, 1, 'Kâf Hâ Yâ Ayn Sâd'), 'عسق': (42, 2, 'Ayn Sîn Kâf'), 'الر': (15, 1, 'Elif Lâm Râ'),
}
muk = {}
for iskelet, (s, a, ok) in MUK.items():
  t = z[s][a - 1]
  if t and t[1]: muk[iskelet] = [s, a, t[0], t[1], q[s - 1]['v'][a - 1][0].split(' ')[0], ok]
  else: print('mukattaa zamanı yok:', iskelet)
eksik = [(h, k) for h in HARF for k in HAREKE if k not in sonuc[h]]
print('eksik örnek:', eksik)
with open('src/content/elifbaSes.ts', 'w') as f:
  f.write('// Otomatik üretildi: scripts/elifba_ses.py — Husarî kıraatinden (everyayah.com) kelime kesitleri; zamanlama quran-align (CC BY 4.0)\n')
  f.write("export const ES_KARI = '" + K + "'\n")
  f.write('/** harf -> { u: üstün, e: esre, o: ötre } -> [sure, ayet, başlangıç ms, bitiş ms, kelime] */\n')
  f.write('export const HARF_ORNEK: Record<string, Record<string, [number, number, number, number, string]>> = ' + json.dumps(sonuc, ensure_ascii=False) + '\n')
  f.write('/** huruf-ı mukattaa -> [sure, ayet, başlangıç, bitiş, yazılış, okunuş] */\n')
  f.write('export const MUKATTAA: Record<string, [number, number, number, number, string, string]> = ' + json.dumps(muk, ensure_ascii=False) + '\n')
