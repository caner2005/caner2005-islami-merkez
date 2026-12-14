import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { loadQuran, type Sure } from '../lib/data'
import { normAr, normTr, useLocal } from '../lib/store'
import { Loading, Page, Tabs, useAsync } from '../lib/ui'

const SRC = <>Arapça metin ve Türkçe meal: Diyanet İşleri Başkanlığı meali (Tanzil.net üzerinden, <a href="https://github.com/risan/quran-json" target="_blank">quran-json</a>). Meal, ayetin anlamını tam olarak karşılamaz; bir yorumdur.</>
type Fav = { s: number; a: number }

export default function Kuran() {
  const { data, err, loading } = useAsync(loadQuran, [])
  const [sp, setSp] = useSearchParams()
  const s = Number(sp.get('s')) || 0
  if (loading) return <Loading />
  if (err || !data) return <p>{err}</p>
  return s ? <Reader q={data} s={s} a={Number(sp.get('a')) || 0} /> : <Index q={data} tab={(sp.get('t') as 'sure') || 'sure'} setTab={t => setSp({ t })} initQ={sp.get('q') || ''} />
}

function Index({ q, tab, setTab, initQ }: { q: Sure[]; tab: 'sure' | 'ara' | 'fav'; setTab: (t: string) => void; initQ: string }) {
  const [f, setF] = useState(initQ)
  const [favs] = useLocal<Fav[]>('favAyet', [])
  const [last] = useLocal<{ s: number; a: number; ad: string } | null>('lastRead', null)
  const results = useMemo(() => {
    if (tab !== 'ara' || f.trim().length < 2) return []
    const m = /^(\d+)[:.\s]+(\d+)$/.exec(f.trim())
    if (m) { const su = q[+m[1] - 1]; return su?.v[+m[2] - 1] ? [{ s: su.i, a: +m[2], su }] : [] }
    const nt = normTr(f), na = normAr(f), r: { s: number; a: number; su: Sure }[] = []
    for (const su of q) su.v.forEach((v, i) => { if (r.length < 200 && (normTr(v[1]).includes(nt) || normAr(v[0]).includes(na))) r.push({ s: su.i, a: i + 1, su }) })
    return r
  }, [q, f, tab])
  const sl = q.filter(x => !f || tab !== 'sure' || normTr(`${x.i} ${x.t} ${x.m}`).includes(normTr(f)) || x.n.includes(f))
  return <Page title="Kur'an-ı Kerim" source={SRC}>
    {last && <div className="note">Son okunan: <Link to={`/kuran?s=${last.s}&a=${last.a}`}>{last.ad} {last.a}. ayet</Link></div>}
    <Tabs tabs={[['sure', 'Sureler'], ['ara', 'Ayet Ara'], ['fav', `Favoriler (${favs.length})`]]} value={tab} onChange={setTab} />
    {tab !== 'fav' && <div className="row"><input value={f} onChange={e => setF(e.target.value)} style={{ flex: 1 }} placeholder={tab === 'sure' ? 'Sure adı veya numarası' : 'Mealde/Arapçada kelime ya da 2:255 gibi sure:ayet'} /></div>}
    {tab === 'sure' && <div className="grid">{sl.map(x => <Link key={x.i} to={`/kuran?s=${x.i}`} className="card"><small>{x.i}. sure · {x.y === 'meccan' ? 'Mekkî' : 'Medenî'} · {x.v.length} ayet</small><b>{x.t} <span className="ar" style={{ fontSize: '1.3rem', float: 'right' }}>{x.n}</span></b><small>{x.m}</small></Link>)}</div>}
    {tab === 'ara' && <>{f.length >= 2 && <p className="muted">{results.length >= 200 ? 'İlk 200 sonuç' : results.length + ' sonuç'}</p>}
      {results.map(r => <AyetRow key={r.s + ':' + r.a} su={r.su} a={r.a} />)}</>}
    {tab === 'fav' && (favs.length ? favs.map(fv => <AyetRow key={fv.s + ':' + fv.a} su={q[fv.s - 1]} a={fv.a} />) : <p className="muted">Henüz favori ayet yok. Okurken ☆ işaretine dokunun.</p>)}
  </Page>
}

function AyetRow({ su, a }: { su: Sure; a: number }) {
  return <div className="ayet"><Link to={`/kuran?s=${su.i}&a=${a}`}><b>{su.t} {su.i}:{a}</b></Link><div className="ar">{su.v[a - 1][0]}</div><div>{su.v[a - 1][1]}</div></div>
}

const AR_NUM = (n: number) => n.toLocaleString('ar-EG')
type Mod = 'meal' | 'mushaf' | 'tr'

function Reader({ q, s, a }: { q: Sure[]; s: number; a: number }) {
  const su = q[s - 1]
  const [favs, setFavs] = useLocal<Fav[]>('favAyet', [])
  const [last, setLast] = useLocal<{ s: number; a: number; ad: string } | null>('lastRead', null)
  const [mod, setMod] = useLocal<Mod>('kMod', 'meal')
  const [sel, setSel] = useState(0)
  useEffect(() => { setSel(0); if (a) setTimeout(() => document.getElementById('a' + a)?.scrollIntoView({ block: 'center' }), 50) }, [s, a, mod])
  useEffect(() => { if (!last || last.s !== s) setLast({ s, a: a || 1, ad: su.t }) }, [s]) // eslint-disable-line
  if (!su) return <p>Sure bulunamadı.</p>
  const isFav = (i: number) => favs.some(f => f.s === s && f.a === i)
  const tog = (i: number) => setFavs(isFav(i) ? favs.filter(f => !(f.s === s && f.a === i)) : [...favs, { s, a: i }])
  const besmele = s !== 1 && s !== 9 && mod !== 'tr' && <p className="ar" style={{ textAlign: 'center' }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</p>
  const araclar = (i: number) => <>
    <button className="star" title="Favori" onClick={() => tog(i)}>{isFav(i) ? '★' : '☆'}</button>
    <button className="star" title="Kaldığım yer" onClick={() => setLast({ s, a: i, ad: su.t })}>{last?.s === s && last.a === i ? '📌' : '📍'}</button>
    <Link className="star" title="Görsel hazırla" to={`/tasarim?s=${s}&a=${i}`}>🎨</Link>
  </>
  return <Page title={`${su.i}. ${su.t} Suresi`} source={SRC}>
    <div className="row">
      <Link className="btn" to="/kuran">← Sureler</Link>
      {s > 1 && <Link className="btn" to={`/kuran?s=${s - 1}`}>‹ Önceki</Link>}
      {s < 114 && <Link className="btn" to={`/kuran?s=${s + 1}`}>Sonraki ›</Link>}
      <span className="muted">{su.n} · {su.y === 'meccan' ? 'Mekkî' : 'Medenî'} · {su.v.length} ayet</span>
    </div>
    <Tabs tabs={[['meal', 'Arapça + Meal'], ['mushaf', 'Mushaf (sadece Arapça)'], ['tr', 'Sadece Meal']]} value={mod} onChange={setMod} />
    {besmele}
    {mod === 'mushaf' ? <>
      <div className="ar mushaf">{su.v.map((v, i) => <span key={i}><span id={'a' + (i + 1)} className={'v' + (sel === i + 1 || (!sel && a === i + 1) ? ' sel' : '')} onClick={() => setSel(sel === i + 1 ? 0 : i + 1)}>{v[0]}</span> <span className="n">﴿{AR_NUM(i + 1)}﴾</span> </span>)}</div>
      {sel > 0 && <div className="sticky row" style={{ marginTop: '.6rem' }}><b>{su.t} {s}:{sel}</b>{araclar(sel)}<span style={{ flex: 1, minWidth: 200 }}>{su.v[sel - 1][1]}</span><button onClick={() => setSel(0)}>✕</button></div>}
      <p className="muted">Bir ayete dokunarak mealini görebilir, favoriye ekleyebilir veya kaldığınız yer olarak işaretleyebilirsiniz.</p>
    </> : su.v.map((v, i) => <div key={i} id={'a' + (i + 1)} className={'ayet' + (a === i + 1 ? ' hl' : '')}>
      <div className="row" style={{ marginBottom: 0 }}><span className="no">{i + 1}</span>{araclar(i + 1)}</div>
      {mod === 'meal' && <div className="ar ar-box">{v[0]} <span className="n" style={{ color: 'var(--gold)', fontSize: '.8em' }}>﴿{AR_NUM(i + 1)}﴾</span></div>}
      <div>{v[1]}</div>
    </div>)}
    <div className="row" style={{ marginTop: '1rem', justifyContent: 'center' }}>
      {s > 1 && <Link className="btn" to={`/kuran?s=${s - 1}`}>‹ {q[s - 2].t}</Link>}
      {s < 114 && <Link className="btn pri" to={`/kuran?s=${s + 1}`}>{q[s].t} ›</Link>}
    </div>
  </Page>
}
