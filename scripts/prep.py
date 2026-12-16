import json,sys,re
S=sys.argv[1]; O='public/data'
HAREKE='[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED]'
# Türk mushafında kısa (hançer) elifle yazılan kelimelerin iskeletleri
KISA=['ذلك','هذا','هذه','هذان','هذين','هؤلاء','اولئك','لكن','رحمن','اله','ابرهيم','اسحق','اسمعيل','سليمن','هرون','لقمن','صلوة','زكوة','حيوة','مشكوة','نجوة','منوة','ملئكة','ثلث','ذلكم','هذنك']
def iskelet(w): return re.sub(HAREKE,'',w).replace('أ','ا').replace('إ','ا').replace('ء','').replace('ى','ي')
def kelime(w):
  # nida: يَٰقَوْمِ -> يَا قَوْمِ , يَٰٓأَيُّهَا -> يَٓا اَيُّهَا
  m=re.match('^(و?)ي\u064E\u0670(\u0653?)(.+)$',w)
  if m: return m.group(1)+'ي\u064E'+('\u0653' if m.group(2) else '')+'ا '+kelime(m.group(3))
  w=w.replace('\u064E\u0649\u0670','\u0670\u0649').replace('\u0649\u0670','\u0670\u0649')  # عَلَىٰ -> عَلٰى
  w=w.replace('\u0645\u064E\u0670\u0648\u064E\u0670\u062A','\u0645\u0670\u0648\u064E\u0627\u062A')  # سَمَٰوَٰت -> سَمٰوَات
  sk=iskelet(w)
  if any(k in sk for k in KISA): w=w.replace('\u064E\u0670','\u0670')
  else: w=w.replace('\u064E\u0670','\u064E\u0627')
  return w
def turk(s):
  # Medine (Tanzil Uthmani) imlasını Türk mushafı imlasına yaklaştırır
  s=s.replace('\u0671','\u0627').replace('\u06E1','\u0652').replace('\u0657','\u064B').replace('\u065E','\u064C').replace('\u0656','\u064D').replace('\u065C','\u0650').replace('\u2009',' ')
  s=re.sub('[\u06DF\u06E0]','',s)                      # sessiz harflerdeki küçük sıfır
  s=s.replace('\u0621\u064E\u0627','\u0627\u0670').replace('\u0623\u0653','\u0627\u0670')  # ءَا / أٓ -> اٰ
  s=re.sub('[\u0623\u0625](?=[\u064B-\u0650])','\u0627',s)  # harekeli hemzeli elif -> düz elif
  s=re.sub('\u0625','\u0627\u0650',s)
  s=s.replace('\u064F\u06E2','\u064C').replace('\u064E\u06E2','\u064B').replace('\u0650\u06E2','\u064D').replace('\u06E2','')  # ikleb işareti
  s=s.replace('\u06ED','')
  s=s.replace('\u0640\u0670','\u0670').replace('\u0640','')      # uzatma çizgisi
  s=s.replace('\u0627\u0652','\u0627').replace('\u0627\u06E1','\u0627')  # sessiz elifte sükûn olmaz
  s=re.sub('\u0648\u0652(?=\u0644)','\u0648',s)                 # اُوْلٰٓئِكَ -> اُولٰٓئِكَ
  s=re.sub('([\u0646\u0645])(?![\u064B-\u0652\u0670\u0653-\u0655])','\\1\u0652',s)  # harekesiz nun/mim -> sakin
  s=re.sub('\u064E\u0627\u0653','\u064E\u0653\u0627',s)          # بِمَآ -> بِمَٓا
  s=' '.join(kelime(w) for w in s.split(' '))
  s=' '.join(re.sub('^((?:[\u0648\u0641][\u064E])?[\u0621-\u064A])([\u064B-\u0650]?)\u0651',r'\1\2',w) for w in s.split(' '))  # kelime başı idğam şeddesi
  # Lafzatullah: لّٰه
  return re.sub('(\u0644[\u064E-\u0650]?\u0644)\u064E?\u0651\u064E?(\u0647)(?![\u0652]|[\u064E-\u0650]?\u0628)','\\1\u0651\u0670\\2',s)
q=json.load(open(S+'/qj/package/dist/quran_tr.json'))
out=[{'i':s['id'],'n':s['name'],'t':s['translation'],'m':s['transliteration'],'y':s['type'],'v':[[turk(v['text']),v['translation']] for v in s['verses']]} for s in q]
json.dump(out,open(O+'/quran.json','w'),ensure_ascii=False,separators=(',',':'))
TR=[('Very Daif','Çok Zayıf'),('Sahih Hadith','Sahih'),('Muquf','Mevkûf'),('Mutawatir','Mütevâtir'),('Mursal','Mürsel'),('Batil','Bâtıl'),('Malool','Muallel'),('Sanad','Senedi'),('Sahih Matn','Metni sahih'),('Sahih Bukhari','Sahih, Buhârî'),('Sahih Muslim','Sahih, Müslim'),('Hasan Sahih','Hasen Sahih'),('Sahih - Agreed Upon','Sahih (müttefekun aleyh)'),('Isnaad','İsnadı'),('Lighairihi','li-ğayrihî'),('Mauquf','Mevkûf'),('Maqtu','Maktû'),('Daif Jiddan','Çok zayıf'),('Daif','Zayıf'),('Hasan','Hasen'),('Munkar','Münker'),('Mawdu','Mevzû'),('Shadh','Şâz'),('Sahih','Sahih')]
def grade(gs):
  if not gs: return ''
  g=next((x for x in gs if x['name']=='Al-Albani'),gs[0]); t=g['grade']
  for a,b in TR: t=t.replace(a,b)
  return f"{t} ({g['name'].replace('Al-Albani','Elbânî')})"
for c in ['nawawi','bukhari','muslim','tirmidhi','abudawud','nasai','ibnmajah','malik']:
  d=json.load(open(f'{S}/tur-{c}.json'))
  secs={k:v for k,v in d['metadata']['sections'].items() if v}
  h=[[x['hadithnumber'],x['reference']['book'],x['text'].strip(),grade(x['grades'])] for x in d['hadiths'] if x['text'].strip()]
  json.dump({'sections':secs,'h':h},open(f'{O}/hadis-{c}.json','w'),ensure_ascii=False,separators=(',',':'))
  print(c,len(h))

# --- Ek mealler, okunuş, sayfa/cüz bilgisi ve hadislerin Arapça asılları ---
D=S+'/dl'
for e,ad in [('tur-elmalilihamdiya','elmalili'),('tur-diyanetvakfi','dvakfi'),('tur-suleymanates','ates'),('tur-hasanbasricanta','cantay'),('tur-latinalphabet','latin')]:
  d=json.load(open(f'{D}/{e}.json'))['quran']; m=[[] for _ in range(114)]
  for x in d: m[x['chapter']-1].append(x['text'].strip())
  json.dump(m,open(f'{O}/meal-{ad}.json','w'),ensure_ascii=False,separators=(',',':'))
info=json.load(open(f'{D}/info.json'))
json.dump({'pages':[[p['start']['chapter'],p['start']['verse']] for p in info['pages']['references']],
           'juzs':[[j['start']['chapter'],j['start']['verse']] for j in info['juzs']['references']]},open(f'{O}/sayfa.json','w'),separators=(',',':'))
for c in ['nawawi','bukhari','muslim','tirmidhi','abudawud','nasai','ibnmajah','malik']:
  tr={x[0] for x in json.load(open(f'{O}/hadis-{c}.json'))['h']}
  ar={str(x['hadithnumber']):x['text'].strip() for x in json.load(open(f'{D}/ara-{c}.json'))['hadiths'] if x['hadithnumber'] in tr and x['text'].strip()}
  json.dump(ar,open(f'{O}/hadis-ar-{c}.json','w'),ensure_ascii=False,separators=(',',':'))

# Hadis dosyalarını kitap bazında böl (hızlı yükleme için)
import subprocess
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hadis_bol.py')], check=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hadis_temizle.py')], check=True)
