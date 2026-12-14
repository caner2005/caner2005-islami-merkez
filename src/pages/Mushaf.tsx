import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { loadQuran, loadSayfa } from '../lib/data'
import { useHatim } from '../lib/hatim'
import { Loading, Page, useAsync } from '../lib/ui'

const AR = (n: number) => n.toLocaleString('ar-EG')

export default function Mushaf() {
  const [sp, setSp] = useSearchParams()
  const d = useAsync(() => Promise.all([loadQuran(), loadSayfa()]), [])
  const { h, isaretle } = useHatim()
  const ilkOkunmamis = useMemo(() => { for (let i = 1; i <= 604; i++) if (!h.okunan.includes(i)) return i; return 1 }, [h.okunan])
  const p = Math.min(604, Math.max(1, Number(sp.get('p')) || ilkOkunmamis))
  const [sel, setSel] = useState('')
  useEffect(() => { setSel(''); window.scrollTo(0, 0) }, [p])
  if (d.loading) return <Loading />
  if (!d.data) return <p>{d.err}</p>
  const [q, { pages, juzs }] = d.data
  const sayfaOf = (s: number, a: number) => { let r = 1; pages.forEach(([ps, pa], i) => { if (ps < s || (ps === s && pa <= a)) r = i + 1 }); return r }
  const cuz = juzs.filter(([js, ja]) => js < pages[p - 1][0] || (js === pages[p - 1][0] && ja <= pages[p - 1][1])).length
  // bu sayfadaki ayetler
  const [s0, a0] = pages[p - 1], son = pages[p] || [115, 1]
  const ayetler: [number, number][] = []
  for (let s = s0, a = a0; s < son[0] || (s === son[0] && a < son[1]);) { ayetler.push([s, a]); if (a < q[s - 1].v.length) a++; else { s++; a = 1 } if (s > 114) break }
  const git = (n: number) => setSp({ p: String(Math.min(604, Math.max(1, n))) })
  const okundu = h.okunan.includes(p)
  const secili = sel ? sel.split(':').map(Number) : null
  return <Page title={`Mushaf · Sayfa ${p}`} source="Sayfa düzeni 604 sayfalık standart mushaf düzenidir (fawazahmed0/quran-api). Arapça metin Türk mushafı imlasına uyarlanmıştır.">
    <div className="row">
      <Link className="btn" to="/hatim">📈 Hatim takibi</Link>
      <select value={cuz} onChange={e => { const [js, ja] = juzs[+e.target.value - 1]; git(sayfaOf(js, ja)) }}>{juzs.map((_, i) => <option key={i} value={i + 1}>{i + 1}. Cüz</option>)}</select>
      <select value={p} onChange={e => git(+e.target.value)}>{Array.from({ length: 604 }, (_, i) => <option key={i} value={i + 1}>Sayfa {i + 1}</option>)}</select>
      <select value="" onChange={e => git(sayfaOf(+e.target.value, 1))}><option value="">Sureye git…</option>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t}</option>)}</select>
    </div>
    <div className="ar mushaf" style={{ minHeight: '60vh' }}>
      {ayetler.map(([s, a]) => <span key={s + ':' + a}>
        {a === 1 && <span style={{ display: 'block', textAlign: 'center', margin: '.4rem 0', borderTop: '2px solid #c9a44c', borderBottom: '2px solid #c9a44c', fontSize: '.85em' }}>سُورَةُ {q[s - 1].n} <small style={{ fontFamily: 'system-ui', fontSize: '.5em' }}>({q[s - 1].t})</small></span>}
        {a === 1 && s !== 1 && s !== 9 && <span style={{ display: 'block', textAlign: 'center' }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</span>}
        <span className={'v' + (sel === s + ':' + a ? ' sel' : '')} onClick={() => setSel(sel === s + ':' + a ? '' : s + ':' + a)}>{q[s - 1].v[a - 1][0]}</span> <span className="n">﴿{AR(a)}﴾</span>{' '}
      </span>)}
    </div>
    {secili && <div className="sticky row" style={{ marginTop: '.6rem' }}><b>{q[secili[0] - 1].t} {secili[0]}:{secili[1]}</b><span style={{ flex: 1, minWidth: 200 }}>{q[secili[0] - 1].v[secili[1] - 1][1]}</span><Link to={`/kuran?s=${secili[0]}&a=${secili[1]}`}>Ayete git</Link><button onClick={() => setSel('')}>✕</button></div>}
    <div className="row" style={{ justifyContent: 'center', marginTop: '.8rem' }}>
      <button onClick={() => git(p - 1)} disabled={p <= 1}>‹ Önceki sayfa</button>
      <button className={okundu ? '' : 'pri'} onClick={() => isaretle(p, !okundu)}>{okundu ? '✓ Okundu (geri al)' : '✓ Okudum'}</button>
      <button className="pri" onClick={() => { isaretle(p, true); git(p + 1) }} disabled={p >= 604}>Okudum, sonraki ›</button>
    </div>
    <p className="muted" style={{ textAlign: 'center' }}>{p}. sayfa · {cuz}. cüz · Hatim: {h.okunan.length}/604 sayfa</p>
  </Page>
}
