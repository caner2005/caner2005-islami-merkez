"""Vav TV sesli meal dizini (public/data/meal-ses.json) oluşturur.
Kullanım: python3 scripts/meal_ses.py <indirilen_sayfalar_klasoru> <boyut.json>
Sayfalar: https://www.vavtv.com.tr/podcast/meal/<okuyucu>/ ve /podcast/meal-sure/<okuyucu>/
Sesler dosyaya kopyalanmaz; uygulama onları Vav TV sunucusundan (audios.tmgrup.com.tr) çalar."""
import glob, html, json, os, re, sys, unicodedata

kok, boyut_dosya = sys.argv[1], sys.argv[2]
boyut = json.load(open(boyut_dosya))
q = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'quran.json')))

def nrm(x):
    x = x.lower().replace('ı', 'i').replace('suresi', '')
    x = unicodedata.normalize('NFKD', x)
    return re.sub(r'[^a-z]', '', ''.join(c for c in x if not unicodedata.combining(c)))

SURE = {nrm(s['t']): s['i'] for s in q}
SURE['saff'] = 61
ON = 'https://audios.tmgrup.com.tr/'
ok = {}
for f in sorted(glob.glob(os.path.join(kok, 'meal*_*.html'))):
    tur, oid = os.path.basename(f)[:-5].split('_', 1)
    s = open(f, encoding='utf-8').read()
    eps = re.findall(r'podcast-url="([^"]+)"\s+data-playing-name="pod([^"]*)"\s+data-episode-title="([^"]*)"', s)
    if not eps: continue
    o = ok.setdefault(oid, {'id': oid, 'ad': html.unescape(eps[0][1]), 'sure': {}, 'cuz': {}})
    for u, _, t in eps:
        t = html.unescape(t)
        assert u.startswith(ON), u
        if boyut[u] < 100_000: print('bozuk dosya (atlandı):', oid, t, boyut[u]); continue
        kayit = [u[len(ON):], round(boyut[u] / 1e6, 1)]
        if tur == 'meal-sure':
            n = SURE.get(nrm(t))
            if not n: print('eşleşmedi:', oid, t); continue
            o['sure'][n] = kayit
        else:
            m = re.match(r'\s*(\d+)', t)
            if not m: print('cüz no yok:', oid, t); continue
            o['cuz'][int(m.group(1))] = kayit
for o in ok.values():
    if o['ad'].startswith('Kur'): o['ad'] = 'Kur\'an-ı Kerim Meali (Vav TV)'
    o['sure'] = {str(k): o['sure'][k] for k in sorted(o['sure'])}
    o['cuz'] = {str(k): o['cuz'][k] for k in sorted(o['cuz'])}
    eksik = [i for i in range(1, 115) if str(i) not in o['sure']] if o['sure'] else []
    print(f"{o['ad']}: {len(o['sure'])} sure, {len(o['cuz'])} cüz" + (f", eksik sureler: {eksik}" if eksik and len(eksik) < 20 else ''))
liste = sorted(ok.values(), key=lambda o: (-len(o['sure']), o['ad'] != 'Mazlum Kiper', o['ad']))
json.dump({'on': ON, 'kaynak': 'https://www.vavtv.com.tr/podcast/meal', 'okuyucular': liste}, open(os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'meal-ses.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
