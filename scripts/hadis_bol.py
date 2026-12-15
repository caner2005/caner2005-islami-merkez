# public/data/hadis-{c}.json ve hadis-ar-{c}.json dosyalarını kitap (bölüm) bazında küçük dosyalara böler
# Çıktı: public/data/hadis/{c}/index.json, {bolum}.json, ar-{bolum}.json
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from bolum_tr import TR
D = os.path.join(os.path.dirname(__file__), '..', 'public', 'data')
for c, tr in TR.items():
    src = os.path.join(D, f'hadis-{c}.json')
    if not os.path.exists(src): continue
    d = json.load(open(src)); ar = json.load(open(os.path.join(D, f'hadis-ar-{c}.json')))
    out = os.path.join(D, 'hadis', c); os.makedirs(out, exist_ok=True)
    gr = {}
    for h in d['h']: gr.setdefault(str(h[1]), []).append(h)
    sira = sorted(gr, key=int)
    for b in sira:
        json.dump(gr[b], open(os.path.join(out, f'{b}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        json.dump({str(h[0]): ar[str(h[0])] for h in gr[b] if str(h[0]) in ar}, open(os.path.join(out, f'ar-{b}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    idx = {'b': [[b, tr.get(b) or tr.get(int(b)) or d['sections'].get(b, b), d['sections'].get(b, ''), len(gr[b]), gr[b][0][0], gr[b][-1][0]] for b in sira], 'n': len(d['h'])}
    json.dump(idx, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    os.remove(src); os.remove(os.path.join(D, f'hadis-ar-{c}.json'))
    print(c, len(sira), 'bölüm')
