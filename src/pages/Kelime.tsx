import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { KELIMELER } from '../content/kelimeler'
import { loadQuran } from '../lib/data'
import { normAr, normTr } from '../lib/store'
import { Loading, Page, useAsync } from '../lib/ui'

// Ön ekleri (و ف ب ل ك ال) ayırarak kelimenin olası çıplak hâllerini döndürür
const coz = (t: string) => {
  const o = [t]; let x = t
  if (/^[وف]/.test(x) && x.length > 3) { x = x.slice(1); o.push(x) }
  if (/^[بلك]/.test(x) && x.length > 4) { x = x.slice(1); o.push(x) }
  if (x.startsWith('ال') && x.length > 3) o.push(x.slice(2))
  return o
}
// İmla farklarını (tam/kısa elif, hemze) yok sayan karşılaştırma anahtarı
const anahtar = (x: string) => x.replace(/ءا/g, 'ا').replace(/^ء/, '').replace(/(?<=.)ا(?=.)/g, '')

export default function Kelime() {
  const [q, setQ] = useState(''), [sec, setSec] = useState<number | null>(null)
  const list = KELIMELER.map((k, i) => [k, i] as const).filter(([k]) => !q || normTr(k[1] + ' ' + k[3]).includes(normTr(q)) || normAr(k[0]).includes(normAr(q)))
  return <Page title="Kur'an Kelime Sözlüğü" source="Anlamlar: Diyanet Kur'an Yolu Tefsiri ve klasik Arapça sözlükler (Râgıb el-İsfahânî, el-Müfredât) esas alınarak özetlenmiştir. “Geçtiği yerler” listesi, uygulamanın Kur'an metni üzerinde yaptığı otomatik taramadır; ön ekli hâller dahil edilir, nadiren benzer yazılışlı başka kelimeler de çıkabilir.">
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Türkçe anlam, okunuş veya Arapça kelime ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
    {sec != null ? <Detay i={sec} geri={() => setSec(null)} /> : <div className="grid">{list.map(([k, i]) => <button key={i} className="card" style={{ textAlign: 'left' }} onClick={() => setSec(i)}>
      <span className="ar" style={{ fontSize: '1.6rem', display: 'block' }}>{k[0]}</span><b>{k[1]}</b><small>{k[3]}</small></button>)}</div>}
  </Page>
}

function Detay({ i, geri }: { i: number; geri: () => void }) {
  const k = KELIMELER[i]
  const { data, loading } = useAsync(loadQuran, [])
  const [lim, setLim] = useState(30)
  const yerler = useMemo(() => {
    if (!data) return []
    const f = new Set(k[4].map(x => anahtar(normAr(x)))), r: { s: number; a: number; t: string; m: string }[] = []
    for (const su of data) su.v.forEach((v, j) => { if (normAr(v[0]).split(/\s+/).some(t => coz(t).some(y => f.has(anahtar(y))))) r.push({ s: su.i, a: j + 1, t: su.t, m: v[1] }) })
    return r
  }, [data, k])
  return <div>
    <button onClick={geri}>← Tüm kelimeler</button>
    <div className="card"><div className="ar ar-box" style={{ fontSize: '2.4rem' }}>{k[0]}</div><b>{k[1]}</b> · Kök: <span className="ar" style={{ fontSize: '1.2rem' }}>{k[2]}</span><p>{k[3]}</p></div>
    {loading ? <Loading /> : <><h2>Kur'an'da geçtiği yerler ({yerler.length} ayet)</h2>
      <ul className="list">{yerler.slice(0, lim).map(y => <li key={y.s + ':' + y.a}><Link to={`/kuran?s=${y.s}&a=${y.a}`}><b>{y.t} {y.s}:{y.a}</b></Link> — {y.m}</li>)}</ul>
      {lim < yerler.length && <button onClick={() => setLim(lim + 50)}>Daha fazla göster</button>}</>}
  </div>
}
