import json,sys,re
S=sys.argv[1]; O='public/data'
def turk(s):
  # Medine (Tanzil Uthmani) imlasını Shaikh Hamdullah (Türk mushafı) yazı tipine uygun hâle getirir
  s=s.replace('\u0671','\u0627').replace('\u06E1','\u0652').replace('\u0657','\u064B').replace('\u065E','\u064C').replace('\u0656','\u064D').replace('\u065C','\u0650')
  s=s.replace('\u2009',' ').replace('\u064E\u0670','\u0670')
  # Lafzatullah: لّٰه (sükûnlu "lehv" vb. hariç)
  return re.sub('(\u0644[\u064E-\u0650]?\u0644)\u064E?\u0651\u064E?(\u0647)(?![\u0652]|[\u064E-\u0650]?\u0628)','\\1\u0651\u0670\\2',s)
q=json.load(open(S+'/qj/package/dist/quran_tr.json'))
out=[{'i':s['id'],'n':s['name'],'t':s['translation'],'m':s['transliteration'],'y':s['type'],'v':[[turk(v['text']),v['translation']] for v in s['verses']]} for s in q]
json.dump(out,open(O+'/quran.json','w'),ensure_ascii=False,separators=(',',':'))
TR=[('Hasan Sahih','Hasen Sahih'),('Sahih - Agreed Upon','Sahih (müttefekun aleyh)'),('Isnaad','İsnadı'),('Lighairihi','li-ğayrihî'),('Mauquf','Mevkûf'),('Maqtu','Maktû'),('Daif Jiddan','Çok zayıf'),('Daif','Zayıf'),('Hasan','Hasen'),('Munkar','Münker'),('Mawdu','Mevzû'),('Shadh','Şâz'),('Sahih','Sahih')]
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
