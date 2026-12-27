import { useMemo } from 'react'
import { ModulIkon } from '../lib/Ikon'
import { Link, useSearchParams } from 'react-router-dom'
import { MODULES } from '../modules'
import { TERIMLER } from '../content/terimler'
import { FETVALAR } from '../content/fetva'
import { DUALAR } from '../content/dualar'
import { PEYGAMBER_DUALARI, SERBEST_DUALAR } from '../content/duaArsivi'
import { KELIMELER } from '../content/kelimeler'
import { TARIH } from '../content/tarih'
import { KURALLAR } from '../content/tecvid'
import { KISSALAR } from '../content/kissalar'
import { loadHadis, loadQuran } from '../lib/data'
import { anahtar, normAr, normTr } from '../lib/store'
import { Loading, Page, useAsync } from '../lib/ui'

const ARAPCA = /[؀-ۿ]/
const akey = (s: string) => normAr(s).split(/\s+/).map(anahtar).join(' ')

export default function Ara() {
  const q = (useSearchParams()[0].get('q') || '').trim(), n = normTr(q), arapca = ARAPCA.test(q), aq = akey(q)
  const kur = useAsync(loadQuran, [])
  const nev = useAsync(() => loadHadis('nawawi'), [])
  const has = (s: string) => n.length > 0 && normTr(s).includes(n)
  const ayet = useMemo(() => {
    const r: { s: number; a: number; t: string; m: string }[] = []
    if (kur.data && (q.length >= 3 || (arapca && q.length >= 2))) for (const s of kur.data) s.v.forEach((v, i) => {
      if (arapca ? akey(v[0]).includes(aq) : normTr(v[1]).includes(n)) r.push({ s: s.i, a: i + 1, t: s.t, m: v[1] })
    })
    return r
  }, [kur.data, q]) // eslint-disable-line
  const mod = arapca ? [] : MODULES.filter(m => has(m.ad + ' ' + m.ac))
  const sure = kur.data?.filter(s => arapca ? akey(s.n).includes(aq) : has(`${s.t} ${s.m}`) || String(s.i) === q) || []
  const terim = arapca ? [] : TERIMLER.filter(t => has(t[0])).concat(TERIMLER.filter(t => !has(t[0]) && has(t[1])))
  const dua = [...Object.values(DUALAR).flat().filter(d => arapca ? akey(d.ar).includes(aq) : has(d.ad + ' ' + d.an + ' ' + d.ok)).map(d => ({ ad: d.ad, an: d.an, t: '' })),
    ...PEYGAMBER_DUALARI.filter(d => arapca ? akey(d[2]).includes(aq) : has(d[0] + ' ' + d[3])).map(d => ({ ad: d[0], an: d[3], t: `?t=peygamber&q=${encodeURIComponent(d[0])}` })),
    ...SERBEST_DUALAR.filter(d => !arapca && has(d[1])).map(d => ({ ad: d[0] + ' duası', an: d[1], t: `?t=serbest&q=${encodeURIComponent(d[1].slice(0, 60))}` }))]
  const kel = KELIMELER.filter(k => arapca ? k[4].some(f => anahtar(normAr(f)) === anahtar(normAr(q))) : has(k[1] + ' ' + k[3]))
  const tarih = arapca ? [] : Object.entries(TARIH).flatMap(([id, b]) => b.olaylar.filter(o => has(o[0] + ' ' + o[1] + ' ' + o[2])).map(o => ({ id, b: b.ad, o })))
  const fetva = arapca || n.length < 3 ? [] : FETVALAR.map((f, i) => ({ f, i })).filter(({ f }) => has(f.s)).concat(FETVALAR.map((f, i) => ({ f, i })).filter(({ f }) => !has(f.s) && has(f.c)))
  const kissa = arapca ? [] : KISSALAR.filter(k => has(k.ad + ' ' + k.kisa + ' ' + k.bolumler.map(b => b.b + ' ' + b.m).join(' ')))
  const tecvid = arapca ? [] : KURALLAR.filter(k => has(k.ad + ' ' + k.ac))
  const hadis = arapca || n.length < 3 ? [] : nev.data?.h.filter(h => normTr(h[2]).includes(n)) || []
  const gruplar: [string, string, number][] = [['mod', 'Bölümler', mod.length], ['sure', 'Sureler', sure.length], ['ayet', 'Ayetler', ayet.length], ['hadis', 'Hadisler (Kırk Hadis)', hadis.length], ['dua', 'Dualar', dua.length], ['kel', 'Kelimeler', kel.length], ['fetva', 'Dinî Sorular', fetva.length], ['terim', 'Terimler', terim.length], ['kissa', 'Peygamber Kıssaları', kissa.length], ['tarih', 'İslam Tarihi', tarih.length], ['tecvid', 'Tecvid', tecvid.length]]
  const bos = gruplar.every(g => !g[2])
  const B = ({ id, ad }: { id: string; ad: string }) => <h2 id={'g-' + id}>{ad} <small className="muted">({gruplar.find(g => g[0] === id)![2]})</small></h2>
  return <Page title={`“${q}” için arama sonuçları`}>
    {arapca && <p className="note">Arapça arama harekesiz yapılır; harekeli veya harekesiz yazabilirsiniz.</p>}
    {!bos && <div className="row" style={{ gap: '.35rem' }}>{gruplar.filter(g => g[2]).map(([id, ad, c]) => <a key={id} className="btn chip" href={'#g-' + id} onClick={e => { e.preventDefault(); document.getElementById('g-' + id)?.scrollIntoView({ behavior: 'smooth' }) }}>{ad} · {c}</a>)}</div>}
    {mod.length > 0 && <><B id="mod" ad="Bölümler" /><ul className="list">{mod.map(m => <li key={m.path}><Link to={m.path}><ModulIkon path={m.path} /> {m.ad}</Link></li>)}</ul></>}
    {sure.length > 0 && <><B id="sure" ad="Sureler" /><ul className="list">{sure.map(s => <li key={s.i}><Link to={`/kuran?s=${s.i}`}>{s.i}. {s.t} ({s.m})</Link></li>)}</ul></>}
    {kur.loading ? <Loading /> : ayet.length > 0 && <><B id="ayet" ad="Ayetler" /><ul className="list">{ayet.slice(0, 20).map(a => <li key={a.s + ':' + a.a}><Link to={`/kuran?s=${a.s}&a=${a.a}`}><b>{a.t} {a.s}:{a.a}</b></Link> — {a.m}</li>)}</ul>
      {ayet.length > 20 && <Link to={`/kuran?t=ara&q=${encodeURIComponent(q)}`}>Tüm {ayet.length} ayet sonucunu gör →</Link>}</>}
    {hadis.length > 0 && <><B id="hadis" ad="Hadisler (Kırk Hadis)" /><ul className="list">{hadis.slice(0, 5).map(h => <li key={h[0]}><Link to={`/hadis?k=nawawi&q=${h[0]}`}><b>Kırk Hadis, {h[0]}</b></Link> — {h[2].slice(0, 220)}…</li>)}</ul></>}
    {dua.length > 0 && <><B id="dua" ad="Dualar" /><ul className="list">{dua.slice(0, 40).map((d, i) => <li key={i}><Link to={'/dua' + d.t}>{d.ad}</Link> — <small>{d.an.slice(0, 140)}</small></li>)}</ul></>}
    {kel.length > 0 && <><B id="kel" ad="Kelimeler" /><ul className="list">{kel.map(k => <li key={k[1]}><Link to={`/kelime?q=${encodeURIComponent(k[1])}`}>{k[1]}</Link> <span className="ar" style={{ fontSize: '1.2em' }}>{k[0]}</span>: {k[3]}</li>)}</ul></>}
    {fetva.length > 0 && <><B id="fetva" ad="Dinî Sorular" /><ul className="list">{fetva.slice(0, 15).map(({ f, i }) => <li key={i}><Link to={`/fetva?n=${i}&q=${encodeURIComponent(q)}`}><b>{f.s}</b></Link> <small className="muted">· {f.k}</small></li>)}</ul></>}
    {terim.length > 0 && <><B id="terim" ad="Terimler" /><ul className="list">{terim.slice(0, 15).map(t => <li key={t[0]}><Link to={`/terimler?q=${encodeURIComponent(t[0])}`}><b>{t[0]}</b></Link>: {t[1]}</li>)}</ul></>}
    {kissa.length > 0 && <><B id="kissa" ad="Peygamber Kıssaları" /><ul className="list">{kissa.map(k => <li key={k.id}><Link to={`/kissalar?k=${k.id}`}><b>{k.ad}</b></Link>: {k.kisa}</li>)}</ul></>}
    {tarih.length > 0 && <><B id="tarih" ad="İslam Tarihi" /><ul className="list">{tarih.slice(0, 15).map(({ id, b, o }, i) => <li key={i}><Link to={`/tarih?b=${id}&k=${encodeURIComponent(o[1])}`}><b>{o[0]} · {o[1]}</b></Link> <small className="muted">({b})</small><br />{o[2]}</li>)}</ul></>}
    {tecvid.length > 0 && <><B id="tecvid" ad="Tecvid" /><ul className="list">{tecvid.map(k => <li key={k.ad}><Link to="/tecvid"><b>{k.ad}</b></Link>: {k.ac}</li>)}</ul></>}
    {q && !arapca && <p><Link className="btn" to={`/hadis?q=${encodeURIComponent(q)}`}>Tüm hadis kitaplarında “{q}” ara →</Link></p>}
    {!kur.loading && bos && <p className="muted">Sonuç bulunamadı. Farklı bir kelime veya yazım deneyin (örneğin “namaz” yerine “salat”).</p>}
  </Page>
}
