import { useCallback, useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { loadQuran, loadSayfa } from '../lib/data'
import { hareketVar } from '../lib/gorunum'
import { useHatim } from '../lib/hatim'
import { HatimKutlama } from '../lib/Kutlama'
import { Loading, Page, useAsync } from '../lib/ui'

const AR = (n: number) => n.toLocaleString('ar-EG')
const sinir = (n: number) => Math.min(604, Math.max(1, n))
type Quran = Awaited<ReturnType<typeof loadQuran>>
type Duzen = Awaited<ReturnType<typeof loadSayfa>>

const cuzOf = ({ pages, juzs }: Duzen, p: number) => juzs.filter(([js, ja]) => js < pages[p - 1][0] || (js === pages[p - 1][0] && ja <= pages[p - 1][1])).length

/** Mushafın tek bir sayfası */
function Sayfa({ p, q, d, sel, sec }: { p: number; q: Quran; d: Duzen; sel?: string; sec?: (s: string) => void }) {
  const [s0, a0] = d.pages[p - 1], son = d.pages[p] || [115, 1]
  const ayetler: [number, number][] = []
  for (let s = s0, a = a0; s < son[0] || (s === son[0] && a < son[1]);) { ayetler.push([s, a]); if (a < q[s - 1].v.length) a++; else { s++; a = 1 } if (s > 114) break }
  return <div className="mushaf-sayfa">
    <div className="mushaf-ust"><span>{cuzOf(d, p)}. Cüz</span><span>{q[s0 - 1].t} Suresi</span></div>
    <div className="ar mushaf" style={{ minHeight: '60vh' }}>
      {ayetler.map(([s, a]) => <span key={s + ':' + a}>
        {a === 1 && <span className="sure-baslik">سُورَةُ {q[s - 1].n} <small>({q[s - 1].t})</small></span>}
        {a === 1 && s !== 1 && s !== 9 && <span style={{ display: 'block', textAlign: 'center' }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</span>}
        <span className={'v' + (sel === s + ':' + a ? ' sel' : '')} onClick={() => sec?.(sel === s + ':' + a ? '' : s + ':' + a)}>{q[s - 1].v[a - 1][0]}</span> <span className="n">﴿{AR(a)}﴾</span>{' '}
      </span>)}
    </div>
    <div className="mushaf-alt">{AR(p)}</div>
  </div>
}

export default function Mushaf() {
  const [sp, setSp] = useSearchParams()
  const d = useAsync(() => Promise.all([loadQuran(), loadSayfa()]), [])
  const { h, isaretle } = useHatim()
  // açılışta bir kez belirlenir; sayfa okundu işaretlenince ekran kendiliğinden atlamasın
  const [ilkOkunmamis] = useState(() => { for (let i = 1; i <= 604; i++) if (!h.okunan.includes(i)) return i; return 1 })
  const p = sinir(Number(sp.get('p')) || ilkOkunmamis)
  const [sel, setSel] = useState('')
  const [kutla, setKutla] = useState(false)

  /* Sayfa çevirme: yon 1 = sonraki. Sayfanın serbest (sol) kenarı kalkıp sağdaki cilde doğru kıvrılır;
     f, kıvrım çizgisinin soldan uzaklığıdır. Önceki sayfada hareket tersine işler. */
  const [cev, setCev] = useState<{ p: number; yon: 1 | -1 } | null>(null)
  const kitap = useRef<HTMLDivElement>(null), f = useRef(0), raf = useRef(0), mesgul = useRef(false)
  const yaz = useCallback((x: number) => {
    const k = kitap.current; if (!k) return
    f.current = x; k.style.setProperty('--f', x.toFixed(1) + 'px'); k.style.setProperty('--kw', Math.max(0, Math.min(x, k.clientWidth - x)).toFixed(1) + 'px')
  }, [])
  const git = useCallback((n: number) => setSp({ p: String(sinir(n)) }), [setSp])
  // iki sayfanın boyu farklıysa çevirirken yükseklik oynamasın
  const boySabit = (v: boolean) => { const k = kitap.current; if (k) k.style.minHeight = v ? k.offsetHeight + 'px' : '' }
  /** Kıvrımı hedefe götürür; tamamlanınca yeni sayfaya geçer ya da vazgeçer */
  const bitir = useCallback((yon: 1 | -1, tamam: boolean) => {
    const W = kitap.current?.clientWidth || 1
    const hedef = (yon === 1) === tamam ? W : 0, bas = f.current, sure = Math.max(140, 430 * Math.abs(hedef - bas) / W), t0 = performance.now()
    mesgul.current = true
    const kare = (t: number) => {
      const o = Math.min(1, Math.max(0, (t - t0) / sure)); yaz(bas + (hedef - bas) * (1 - (1 - o) ** 2))
      if (o < 1) { raf.current = requestAnimationFrame(kare); return }
      if (tamam) git(p + yon) // kıvrım, yeni sayfa ekrana gelince kaldırılır (aşağıda)
      else { mesgul.current = false; boySabit(false); setCev(null) }
    }
    raf.current = requestAnimationFrame(kare)
  }, [git, p, yaz])
  const cevir = useCallback((yon: 1 | -1) => {
    if (sinir(p + yon) === p || mesgul.current) return
    if (!hareketVar()) { git(p + yon); return }
    window.scrollTo({ top: 0 }); boySabit(true)
    yaz(yon === 1 ? 0 : kitap.current?.clientWidth || 0); setCev({ p, yon }); bitir(yon, true)
  }, [bitir, git, p, yaz])
  useLayoutEffect(() => { mesgul.current = false; boySabit(false); setCev(null); setSel(''); window.scrollTo(0, 0) }, [p])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => { // klavyede ← sonraki, → önceki sayfa (mushaf sağdan sola)
    const t = (e: KeyboardEvent) => { if (/SELECT|INPUT/.test((e.target as HTMLElement).tagName)) return; if (e.key === 'ArrowLeft') cevir(1); if (e.key === 'ArrowRight') cevir(-1) }
    addEventListener('keydown', t); return () => removeEventListener('keydown', t)
  }, [cevir])

  const dok = useRef<{ x: number; y: number; yon: 0 | 1 | -1; iptal: boolean } | null>(null)
  const basla = (e: TouchEvent) => { dok.current = mesgul.current || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, yon: 0, iptal: false } }
  const surukle = (e: TouchEvent) => {
    const k = dok.current; if (!k || k.iptal || !hareketVar()) return
    const dx = e.touches[0].clientX - k.x, dy = e.touches[0].clientY - k.y, W = kitap.current?.clientWidth || 1
    if (!k.yon) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { k.iptal = true; return }
      if (Math.abs(dx) < 14) return
      const yon = dx > 0 ? 1 : -1
      if (sinir(p + yon) === p) { k.iptal = true; return }
      k.yon = yon; boySabit(true); yaz(yon === 1 ? 0 : W); setCev({ p, yon })
    }
    const yol = Math.min(W, Math.max(0, dx * k.yon) * .8)
    yaz(k.yon === 1 ? yol : W - yol)
  }
  const birak = (e: TouchEvent) => {
    const k = dok.current; dok.current = null; if (!k || k.iptal) return
    const dx = e.changedTouches[0].clientX - k.x
    if (k.yon) bitir(k.yon, dx * k.yon > 70)
    else if (!hareketVar() && Math.abs(dx) > 70) git(p + (dx > 0 ? 1 : -1))
  }
  const vazgec = () => { const k = dok.current; dok.current = null; if (k?.yon) bitir(k.yon, false) }

  if (d.loading) return <Loading />
  if (!d.data) return <p>{d.err}</p>
  const [q, duzen] = d.data, { pages, juzs } = duzen
  const sayfaOf = (s: number, a: number) => { let r = 1; pages.forEach(([ps, pa], i) => { if (ps < s || (ps === s && pa <= a)) r = i + 1 }); return r }
  const cuz = cuzOf(duzen, p)
  const okundu = h.okunan.includes(p)
  const oku = () => { if (!okundu && h.okunan.length === 603) setKutla(true); isaretle(p, true) }
  const secili = sel ? sel.split(':').map(Number) : null
  // çevrilirken altta duran ve üstte kıvrılan sayfa
  const c = cev && cev.p === p ? cev : null
  const ust = c ? (c.yon === 1 ? p : p - 1) : 0
  // Sayfa numarasıyla anahtarlanır: parmağın değdiği sayfa DOM'dan kalkarsa tarayıcı dokunuşu bize iletmez
  const sayfalar = !c ? [p] : c.yon === 1 ? [p, p + 1] : [p - 1, p]
  return <Page title={`Mushaf · Sayfa ${p}`} source="Sayfa düzeni 604 sayfalık standart mushaf düzenidir (fawazahmed0/quran-api). Arapça metin Türk mushafı imlasına uyarlanmıştır.">
    {kutla && <HatimKutlama kapat={() => setKutla(false)}><Link className="btn pri" to="/hatim">Hatim takibine git</Link></HatimKutlama>}
    <div className="row">
      <Link className="btn" to="/hatim">📈 Hatim takibi</Link>
      <select value={cuz} aria-label="Cüz" onChange={e => { const [js, ja] = juzs[+e.target.value - 1]; git(sayfaOf(js, ja)) }}>{juzs.map((_, i) => <option key={i} value={i + 1}>{i + 1}. Cüz</option>)}</select>
      <select value={p} aria-label="Sayfa" onChange={e => git(+e.target.value)}>{Array.from({ length: 604 }, (_, i) => <option key={i} value={i + 1}>Sayfa {i + 1}</option>)}</select>
      <select value="" aria-label="Sureye git" onChange={e => git(sayfaOf(+e.target.value, 1))}><option value="">Sureye git…</option>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t}</option>)}</select>
    </div>
    <div className={'kitap' + (c ? ' ceviriyor' : '')} ref={kitap} onTouchStart={basla} onTouchMove={surukle} onTouchEnd={birak} onTouchCancel={vazgec}>
      {sayfalar.map(n => <div key={n} className={n === ust ? 'kitap-ust' : ''}><Sayfa p={n} q={q} d={duzen} sel={sel} sec={setSel} /></div>)}
      {c && <div className="kitap-efekt" aria-hidden="true"><i className="kitap-golge" /><i className="kitap-kivrim" /></div>}
    </div>
    <p className="muted" style={{ textAlign: 'center', margin: '.3rem 0' }}><small>Sayfa çevirmek için sağa/sola kaydırın (sağa kaydırma: sonraki sayfa)</small></p>
    {secili && <div className="sticky row" style={{ marginTop: '.6rem' }}><b>{q[secili[0] - 1].t} {secili[0]}:{secili[1]}</b><span style={{ flex: 1, minWidth: 200 }}>{q[secili[0] - 1].v[secili[1] - 1][1]}</span><Link to={`/kuran?s=${secili[0]}&a=${secili[1]}`}>Ayete git</Link><button onClick={() => setSel('')}>✕</button></div>}
    <div className="row" style={{ justifyContent: 'center', marginTop: '.8rem' }}>
      <button onClick={() => cevir(-1)} disabled={p <= 1}>‹ Önceki sayfa</button>
      <button className={okundu ? '' : 'pri'} onClick={() => okundu ? isaretle(p, false) : oku()}>{okundu ? '✓ Okundu (geri al)' : '✓ Okudum'}</button>
      <button className="pri" onClick={() => { oku(); cevir(1) }} disabled={p >= 604}>Okudum, sonraki ›</button>
    </div>
    <p className="muted" style={{ textAlign: 'center' }}>{p}. sayfa · {cuz}. cüz · Hatim: {h.okunan.length}/604 sayfa</p>
  </Page>
}
