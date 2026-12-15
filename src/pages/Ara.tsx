import { ModulIkon } from '../lib/Ikon'
import { Link, useSearchParams } from 'react-router-dom'
import { MODULES } from '../modules'
import { TERIMLER } from '../content/terimler'
import { DUALAR } from '../content/dualar'
import { KELIMELER } from '../content/kelimeler'
import { loadQuran } from '../lib/data'
import { normAr, normTr } from '../lib/store'
import { Loading, Page, useAsync } from '../lib/ui'

export default function Ara() {
  const q = useSearchParams()[0].get('q') || '', n = normTr(q)
  const { data, loading } = useAsync(loadQuran, [])
  const has = (s: string) => normTr(s).includes(n)
  const mod = MODULES.filter(m => has(m.ad + ' ' + m.ac))
  const sure = data?.filter(s => has(`${s.t} ${s.m}`) || String(s.i) === q) || []
  const ayet: { s: number; a: number; t: string; m: string }[] = []
  if (data && q.length >= 3) for (const s of data) s.v.forEach((v, i) => { if (ayet.length < 20 && (normTr(v[1]).includes(n) || normAr(v[0]).includes(normAr(q)))) ayet.push({ s: s.i, a: i + 1, t: s.t, m: v[1] }) })
  const terim = TERIMLER.filter(t => has(t[0])).concat(TERIMLER.filter(t => !has(t[0]) && has(t[1]))).slice(0, 10)
  const dua = Object.values(DUALAR).flat().filter(d => has(d.ad + ' ' + d.an))
  const kel = KELIMELER.filter(k => has(k[1] + ' ' + k[3]))
  const bos = !mod.length && !sure.length && !ayet.length && !terim.length && !dua.length && !kel.length
  return <Page title={`“${q}” için arama sonuçları`}>
    {mod.length > 0 && <><h2>Modüller</h2><ul className="list">{mod.map(m => <li key={m.path}><Link to={m.path}><ModulIkon path={m.path} /> {m.ad}</Link></li>)}</ul></>}
    {sure.length > 0 && <><h2>Sureler</h2><ul className="list">{sure.map(s => <li key={s.i}><Link to={`/kuran?s=${s.i}`}>{s.i}. {s.t} ({s.m})</Link></li>)}</ul></>}
    {terim.length > 0 && <><h2>Terimler</h2><ul className="list">{terim.map(t => <li key={t[0]}><Link to={`/terimler?q=${encodeURIComponent(t[0])}`}><b>{t[0]}</b></Link>: {t[1]}</li>)}</ul></>}
    {kel.length > 0 && <><h2>Kur'an kelimeleri</h2><ul className="list">{kel.map(k => <li key={k[1]}><Link to="/kelime">{k[1]}</Link>: {k[3]}</li>)}</ul></>}
    {dua.length > 0 && <><h2>Dualar</h2><ul className="list">{dua.map(d => <li key={d.ad}><Link to="/dua">{d.ad}</Link></li>)}</ul></>}
    {loading ? <Loading /> : ayet.length > 0 && <><h2>Ayetler (ilk 20)</h2><ul className="list">{ayet.map(a => <li key={a.s + ':' + a.a}><Link to={`/kuran?s=${a.s}&a=${a.a}`}><b>{a.t} {a.s}:{a.a}</b></Link> — {a.m}</li>)}</ul>
      <Link to={`/kuran?t=ara&q=${encodeURIComponent(q)}`}>Tüm ayet sonuçları →</Link></>}
    {q && <p><Link to={`/hadis?q=${encodeURIComponent(q)}`}>Hadis kütüphanesinde “{q}” ara →</Link></p>}
    {!loading && bos && <p className="muted">Sonuç bulunamadı.</p>}
  </Page>
}
