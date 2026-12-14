import json,sys,os
S=sys.argv[1]; O='public/data'
q=json.load(open(S+'/qj/package/dist/quran_tr.json'))
out=[{'i':s['id'],'n':s['name'],'t':s['translation'],'m':s['transliteration'],'y':s['type'],'v':[[v['text'],v['translation']] for v in s['verses']]} for s in q]
json.dump(out,open(O+'/quran.json','w'),ensure_ascii=False,separators=(',',':'))
for c in ['bukhari','muslim','nawawi']:
  d=json.load(open(f'{S}/tur-{c}.json'))
  secs={k:v for k,v in d['metadata']['sections'].items() if v}
  h=[[x['hadithnumber'],x['reference']['book'],x['text']] for x in d['hadiths'] if x['text'].strip()]
  json.dump({'sections':secs,'h':h},open(f'{O}/hadis-{c}.json','w'),ensure_ascii=False,separators=(',',':'))
