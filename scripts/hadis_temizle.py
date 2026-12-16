# Türkçe hadis metinlerinde kaynak siteden kalmış artıkları temizler:
#  - "BUHARİ HADİSİ VE İZAH İÇİN TIKLA", "İZAH 2881 DE" gibi bağlantı yazıları
#  - metnin sonuna yapışmış sonraki bölüm başlığı ("باب: ... 7. EKİN ORTAKLIĞINDA ...")
#  - bir hadisin içine karışmış sonraki hadisler ("[-300-] ..."; o hadisler ayrıca mevcutsa kesilir)
# Kullanım: python3 scripts/hadis_temizle.py [--dene]
import json, glob, os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'data', 'hadis')
DENE = '--dene' in sys.argv
B = "A-ZÇĞİÖŞÜÂÎÛ"
BUYUK = f"[{B}0-9’'`\\-–:,.!?()/ ]"
# İçinde TIKLA/İZAH/LİNK geçen, tamamen büyük harfli parça
LINK = re.compile(f"(?:{BUYUK})*(?:TIKLA\\w*|TIK\\b|İZAH\\w*|LİNK\\w*|AÇIKLAMA\\w*)(?:{BUYUK})*")
BAB = re.compile(r"\s*باب\s*:.*$", re.S)
IZAH_NO = re.compile(r"\s*\bİZAH\s*:?\s*(?:SAYFA\s*:\s*\d+\s*,?\s*)?(?:HADİS\s*NO\s*:?\s*)?\d*\s*(?:['’]?\s*(?:DE|DA|TE|TA))?\b")

IZAH_KUCUK = re.compile(r"\s*\b[İi]zah\s+\d+\s*['’]?\s*(?:de|da|te|ta)\s*$")

def temizle(t, var):
    ilk = t
    m = re.search(r"\s*\[-(\d+)-\]", t)
    if m and int(m.group(1)) in var:
        t = t[:m.start()]
    t = BAB.sub('', t)
    def link(mm):
        s = mm.group(0)
        harf = re.sub(f"[^{B}]", '', s)
        return ' ' if len(harf) >= 4 else s
    t = LINK.sub(link, t)
    t = IZAH_NO.sub(' ', t)
    t = IZAH_KUCUK.sub('', t)
    if t == ilk: return ilk
    t = re.sub(r"\s{2,}", ' ', t).strip()
    return t

top = deg = 0
ornek = []
for k in sorted(glob.glob(D + '/*')):
    dosyalar = sorted(glob.glob(k + '/[0-9]*.json'))
    veri = {f: json.load(open(f)) for f in dosyalar}
    var = {h[0] for v in veri.values() for h in v}
    for f, v in veri.items():
        dg = False
        for h in v:
            top += 1
            y = temizle(h[2], var)
            if y != h[2]:
                deg += 1; dg = True
                if len(ornek) < 400: ornek.append((os.path.basename(k), h[0], h[2][-160:], y[-160:]))
                h[2] = y
        if dg and not DENE:
            json.dump(v, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
print('hadis', top, 'değişen', deg)
if DENE:
    import random
    random.seed(3)
    for o in random.sample(ornek, min(25, len(ornek))):
        print('\n##', o[0], o[1], '\n  ÖNCE:', o[2], '\n  SONRA:', o[3])
