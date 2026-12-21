import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { indirildiMi, sureIndir, sureSil } from '../lib/indir'
import { loadMeal, loadQuran, MEALLER, type Sure } from '../lib/data'
import { paylas } from '../lib/share'
import { NotDugme } from '../lib/NotDugme'
import { KELIMELER } from '../content/kelimeler'
import { anahtar, coz } from '../lib/store'
import { normAr, normTr, useLocal } from '../lib/store'
import { AltPencere, Loading, Page, Tabs, useAsync } from '../lib/ui'
import { ArrowLeft, Bookmark, BookmarkCheck, BookCheck, BookMarked, ChevronLeft, ChevronRight, Download, Headphones, Palette, Pause, Play, Share2, SlidersHorizontal, Square, Star, AudioWaveform } from 'lucide-react'
import { KARILER, KELIME_KARI, useKelimeTakip, useKiraat } from '../lib/audio'
const KuranEzgi = lazy(() => import('../lib/KuranEzgi'))
const KuranMeal = lazy(() => import('../lib/KuranMeal'))

const SRC = <>Arapça metin ve Türkçe meal: Diyanet İşleri Başkanlığı meali (Tanzil.net üzerinden, <a href="https://github.com/risan/quran-json" target="_blank">quran-json</a>). Meal, ayetin anlamını tam olarak karşılamaz; bir yorumdur. Arapça metin Türk mushafı imlasına uyarlanmış, Shaikh Hamdullah Mushaf yazı tipiyle gösterilmektedir. Kıraat sesleri: <a href="https://everyayah.com" target="_blank">EveryAyah.com</a> (internet gerektirir). Kelime kelime takip zamanlaması: <a href="https://github.com/cpfair/quran-align" target="_blank">quran-align</a> (Collin Fair, CC BY 4.0); otomatik hizalamadır, bazı kelimelerde küçük kaymalar olabilir.</>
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
    <div className="row"><Link className="btn ikonlu" to="/mushaf"><BookMarked size={17} /> Mushaf'tan sayfa sayfa oku</Link><Link className="btn ikonlu" to="/hatim"><BookCheck size={17} /> Hatim takibi</Link></div>
    {tab !== 'fav' && <div className="row"><input value={f} onChange={e => setF(e.target.value)} style={{ flex: 1 }} placeholder={tab === 'sure' ? 'Sure adı veya numarası' : 'Mealde/Arapçada kelime ya da 2:255 gibi sure:ayet'} /></div>}
    {tab === 'sure' && <div className="grid">{sl.map(x => <Link key={x.i} to={`/kuran?s=${x.i}`} className="card"><small>{x.i}. sure · {x.y === 'meccan' ? 'Mekkî' : 'Medenî'} · {x.v.length} ayet</small><b>{x.t} <span className="ar" style={{ fontSize: '1.3rem', float: 'right' }}>{x.n}</span></b><small>{x.m}</small></Link>)}</div>}
    {tab === 'ara' && <>{f.length >= 2 && <p className="muted">{results.length >= 200 ? 'İlk 200 sonuç' : results.length + ' sonuç'}</p>}
      {results.map(r => <AyetRow key={r.s + ':' + r.a} su={r.su} a={r.a} />)}</>}
    {tab === 'fav' && (favs.length ? favs.map(fv => <AyetRow key={fv.s + ':' + fv.a} su={q[fv.s - 1]} a={fv.a} />) : <p className="muted">Henüz favori ayet yok. Okurken ayetin yanındaki yıldıza dokunun.</p>)}
  </Page>
}

function AyetRow({ su, a }: { su: Sure; a: number }) {
  return <div className="ayet"><Link to={`/kuran?s=${su.i}&a=${a}`}><b>{su.t} {su.i}:{a}</b></Link><div className="ar ar-box">{su.v[a - 1][0]}</div><div>{su.v[a - 1][1]}</div></div>
}

const AR_NUM = (n: number) => n.toLocaleString('ar-EG')
type Mod = 'meal' | 'mushaf' | 'tr'

function Reader({ q, s, a }: { q: Sure[]; s: number; a: number }) {
  const su = q[s - 1]
  const [favs, setFavs] = useLocal<Fav[]>('favAyet', [])
  const [last, setLast] = useLocal<{ s: number; a: number; ad: string } | null>('lastRead', null)
  const [mod, setMod] = useLocal<Mod>('kMod', 'meal')
  const [sel, setSel] = useState(0)
  const [mealId, setMealId] = useLocal('mealId', 'diyanet')
  const [okunus, setOkunus] = useLocal('kOkunus', false)
  const [kel, setKel] = useState('')
  const md = useAsync(() => mealId === 'diyanet' ? Promise.resolve(null) : loadMeal(mealId), [mealId])
  const ok = useAsync(() => okunus ? loadMeal('latin') : Promise.resolve(null), [okunus])
  const meal = (i: number) => md.data?.[s - 1]?.[i - 1] ?? su.v[i - 1][1]
  // Bazı meallerde art arda ayetler birlikte çevrilmiştir; aynı meal her ayette tekrarlanmasın
  const ortak = (i: number): [number, number] => { const m = meal(i); let b = i, e = i; while (b > 1 && meal(b - 1) === m) b--; while (e < su.v.length && meal(e + 1) === m) e++; return [b, e] }
  const mealNot = (i: number) => { const [b, e] = ortak(i); return b === e ? '' : ` (${b}–${e}. ayetlerin ortak meali)` }
  const mealKutu = (i: number) => { const [b, e] = ortak(i); if (b === e) return <div className="meal">{meal(i)}</div>; if (i === b) return <div className="meal">{meal(i)} <span className="muted" style={{ fontSize: '.85em' }}>({b}–{e}. ayetlerin ortak meali)</span></div>; return <div className="meal muted" style={{ fontSize: '.9em' }}>Bu ayetin meali, {b}–{e}. ayetlerle birlikte {b}. ayette verilmiştir.</div> }
  const k = useKiraat(s, su?.v.length || 0)
  const [takip, setTakip] = useLocal('kiraatTakip', true)
  const [kelimeTakip, setKelimeTakip] = useLocal('kelimeTakip', true)
  const [ezgiAcik, setEzgiAcik] = useLocal('kuranEzgi', false)
  const [mealAcik, setMealAcik] = useState(false)
  const [ayarAcik, setAyarAcik] = useState(false)
  useKelimeTakip(k, s, kelimeTakip, takip)
  useEffect(() => { if (takip && k.ayet > 0) document.getElementById('a' + k.ayet)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [k.ayet, takip])
  useEffect(() => { if (k.ayet > 0) { document.getElementById('a' + k.ayet)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (k.calis) setLast({ s, a: k.ayet, ad: su.t }) } }, [k.ayet]) // eslint-disable-line
  useEffect(() => { setSel(0); if (a) setTimeout(() => document.getElementById('a' + a)?.scrollIntoView({ block: 'center' }), 50) }, [s, a, mod])
  useEffect(() => { if (!last || last.s !== s) setLast({ s, a: a || 1, ad: su.t }) }, [s]) // eslint-disable-line
  if (!su) return <p>Sure bulunamadı.</p>
  const isFav = (i: number) => favs.some(f => f.s === s && f.a === i)
  const tog = (i: number) => setFavs(isFav(i) ? favs.filter(f => !(f.s === s && f.a === i)) : [...favs, { s, a: i }])
  const besmele = s !== 1 && s !== 9 && mod !== 'tr' && <p className="ar ar-box" style={{ textAlign: 'center' }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</p>
  const araclar = (i: number) => <>
    <button className="star" title={k.ayet === i && k.calis ? 'Duraklat' : 'Bu ayetten itibaren dinle'} aria-label={k.ayet === i && k.calis ? 'Duraklat' : `${i}. ayetten itibaren dinle`} onClick={() => k.ayet === i && k.calis ? k.duraklat() : k.baslat(i)}>{k.ayet === i && k.calis ? <Pause size={19} /> : <Play size={19} />}</button>
    <button className={'star' + (isFav(i) ? ' on' : '')} title={isFav(i) ? 'Favoriden çıkar' : 'Favorilere ekle'} aria-label={isFav(i) ? 'Favoriden çıkar' : 'Favorilere ekle'} aria-pressed={isFav(i)} onClick={() => tog(i)}><Star size={19} fill={isFav(i) ? 'currentColor' : 'none'} /></button>
    <button className={'star' + (last?.s === s && last.a === i ? ' on' : '')} title="Kaldığım yer olarak işaretle" aria-label="Kaldığım yer olarak işaretle" onClick={() => setLast({ s, a: i, ad: su.t })}>{last?.s === s && last.a === i ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}</button>
    <Link className="star" title="Görsel hazırla" aria-label="Görsel hazırla" to={`/tasarim?s=${s}&a=${i}`}><Palette size={19} /></Link>
    <button className="star" title="Paylaş" aria-label="Paylaş" onClick={() => paylas(`${su.v[i - 1][0]}\n\n${meal(i)}\n— ${su.t} Suresi, ${s}:${i}${mealNot(i)} (${MEALLER[mealId]} meali)`)}><Share2 size={19} /></button>
    <NotDugme k={`kuran:${s}:${i}`} baslik={`${su.t} ${s}:${i}`} link={`/kuran?s=${s}&a=${i}`} />
  </>
  return <Page title={`${su.i}. ${su.t} Suresi`} source={SRC}>
    <div className="sure-ust">
      <Link className="btn ikonlu" to="/kuran"><ArrowLeft size={17} /> Sureler</Link>
      <span className="muted sure-bilgi"><span className="ar">{su.n}</span> · {su.y === 'meccan' ? 'Mekkî' : 'Medenî'} · {su.v.length} ayet</span>
      <span className="sure-gecis">
        {s > 1 && <Link className="btn" to={`/kuran?s=${s - 1}`} aria-label={`Önceki sure: ${q[s - 2].t}`} title={q[s - 2].t}><ChevronLeft size={18} /></Link>}
        {s < 114 && <Link className="btn" to={`/kuran?s=${s + 1}`} aria-label={`Sonraki sure: ${q[s].t}`} title={q[s].t}><ChevronRight size={18} /></Link>}
      </span>
    </div>
    {mealAcik && <Suspense fallback={null}><KuranMeal s={s} ad={su.t} onCal={() => { if (k.calis) k.duraklat() }} dur={k.calis} /></Suspense>}
    {ezgiAcik && <Suspense fallback={null}><KuranEzgi kari={k.kari} s={s} ayet={k.ayet} calis={k.calis} sesEl={k.sesEl} metin={i => su.v[i - 1]?.[0] ?? ''} /></Suspense>}
    {md.loading && mealId !== 'diyanet' && <p className="muted">Meal yükleniyor…</p>}{md.err && <p style={{ color: '#c64b4b' }}>{md.err}</p>}
    <Tabs tabs={[['meal', 'Arapça + Meal'], ['mushaf', 'Mushaf (sadece Arapça)'], ['tr', 'Sadece Meal']]} value={mod} onChange={setMod} />
    {besmele}
    {mod === 'mushaf' ? <>
      <div className="ar mushaf">{su.v.map((v, i) => <span key={i}><span id={'a' + (i + 1)} className={'v' + (sel === i + 1 || k.ayet === i + 1 || (!sel && !k.ayet && a === i + 1) ? ' sel' : '')} onClick={() => setSel(sel === i + 1 ? 0 : i + 1)}>{v[0].split(' ').map((w, j) => <span key={j} className="w">{j ? ' ' : ''}{w}</span>)}</span> <span className="n">﴿{AR_NUM(i + 1)}﴾</span> </span>)}</div>
      <p className="muted">Bir ayete dokunarak mealini görebilir, favoriye ekleyebilir veya kaldığınız yer olarak işaretleyebilirsiniz.</p>
    </> : su.v.map((v, i) => <div key={i} id={'a' + (i + 1)} className={'ayet' + (a === i + 1 || k.ayet === i + 1 ? ' hl' : '')}>
      <div className="row" style={{ marginBottom: 0 }}><span className="no">{i + 1}</span>{araclar(i + 1)}</div>
      {mod === 'meal' && <div className="ar ar-box">{v[0].split(' ').map((w, j) => <span key={j} className="w" onClick={() => setKel(w)}>{w} </span>)}<span className="n" style={{ color: 'var(--gold)', fontSize: '.8em' }}>﴿{AR_NUM(i + 1)}﴾</span></div>}
      {okunus && ok.data && <div className="muted" style={{ fontStyle: 'italic' }}>{ok.data[s - 1][i]}</div>}
      {mealKutu(i + 1)}
    </div>)}
    <div className="row" style={{ marginTop: '1rem', justifyContent: 'center' }}>
      {s > 1 && <Link className="btn" to={`/kuran?s=${s - 1}`}>‹ {q[s - 2].t}</Link>}
      {s < 114 && <Link className="btn pri" to={`/kuran?s=${s + 1}`}>{q[s].t} ›</Link>}
    </div>
    <div className="alt-dok">
      {mod === 'mushaf' && sel > 0 && <div className="sticky row"><b>{su.t} {s}:{sel}</b>{araclar(sel)}<span style={{ flex: 1, minWidth: 200 }}>{meal(sel)}<span className="muted">{mealNot(sel)}</span></span><button aria-label="Kapat" onClick={() => setSel(0)}>✕</button></div>}
      {kel && <KelimeBilgi w={kel} q={q} kapat={() => setKel('')} />}
      <div className="oynatici" role="region" aria-label="Kıraat">
        <button className="oyn-ana" aria-label={k.calis ? 'Duraklat' : k.ayet ? 'Devam et' : 'Sureyi dinle'} onClick={k.calis ? k.duraklat : k.surdur}>{k.calis ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
        <div className="oyn-bilgi"><b>{KARILER.find(x => x[0] === k.kari)?.[1] || k.kari}</b>
          <small aria-live="polite">{k.hata ? <span style={{ color: '#ffb4a8' }}>{k.hata}</span> : k.ayet > 0 ? <>{k.ayet}. ayet okunuyor{k.sureTekrar !== 1 ? ` · tekrar ${k.tur}${k.sureTekrar ? '/' + k.sureTekrar : ''}` : ''}</> : k.ayet === -1 ? 'Besmele' : 'Sureyi dinlemek için dokunun'}</small></div>
        {k.ayet !== 0 && <button className="oyn-dugme" aria-label="Durdur" title="Durdur" onClick={k.durdur}><Square size={18} fill="currentColor" /></button>}
        <button className={'oyn-dugme' + (mealAcik || ezgiAcik ? ' on' : '')} aria-label="Kıraat ve okuma ayarları" title="Kıraat ve okuma ayarları" onClick={() => setAyarAcik(true)}><SlidersHorizontal size={20} /></button>
      </div>
    </div>
    {ayarAcik && <AltPencere baslik="Kıraat ve okuma ayarları" kapat={() => setAyarAcik(false)}>
      <label className="ayar-blok">Okuyucu (hafız)<select value={k.kari} onChange={e => k.setKari(e.target.value)}>{KARILER.map(([v, ad]) => <option key={v} value={v}>{ad}</option>)}</select></label>
      <label className="ayar-satir"><input type="checkbox" checked={k.devam} onChange={e => k.setDevam(e.target.checked)} /> Sonraki ayete kendiliğinden geç</label>
      <label className="ayar-satir"><input type="checkbox" checked={takip} onChange={e => setTakip(e.target.checked)} /> Okunan ayete sayfa kaysın</label>
      <label className="ayar-satir"><input type="checkbox" checked={kelimeTakip} onChange={e => setKelimeTakip(e.target.checked)} /> Okunan kelime renklensin</label>
      {kelimeTakip && !KELIME_KARI.includes(k.kari) && <p className="muted ayar-not">Bu okuyucu için kelime takibi yok; Afasi, Husarî, Abdulbasit, Minşavî veya Sudeys'i seçin.</p>}
      <div className="ayar-iki">
        <label className="ayar-blok">Sureyi tekrarla<select value={k.sureTekrar} onChange={e => k.setSureTekrar(+e.target.value)}>{[1, 2, 3, 5, 7, 10, 20, 30, 40, 50, 100, 0].map(n => <option key={n} value={n}>{n === 0 ? 'Sürekli ∞' : n === 1 ? '1 kez' : n + ' kez'}</option>)}</select></label>
        <label className="ayar-blok">Her ayeti<select value={k.tekrar} onChange={e => k.setTekrar(+e.target.value)}>{[1, 2, 3, 5, 7, 10, 20].map(n => <option key={n} value={n}>{n} kez</option>)}</select></label>
      </div>
      <div className="ayar-satir"><Download size={18} /> <IndirDugme kari={k.kari} s={s} toplam={su.v.length} /></div>
      <hr />
      <label className="ayar-blok">Meal<select value={mealId} onChange={e => setMealId(e.target.value)}>{Object.entries(MEALLER).map(([v, ad]) => <option key={v} value={v}>{ad}</option>)}</select></label>
      <label className="ayar-satir"><input type="checkbox" checked={okunus} onChange={e => setOkunus(e.target.checked)} /> Latin harfli okunuşu göster</label>
      <div className="ayar-iki">
        <button type="button" className={'ikonlu' + (mealAcik ? ' pri' : '')} aria-pressed={mealAcik} onClick={() => { setMealAcik(!mealAcik); setAyarAcik(false) }}><Headphones size={17} /> Meal dinle</button>
        <button type="button" className={'ikonlu' + (ezgiAcik ? ' pri' : '')} aria-pressed={ezgiAcik} onClick={() => { setEzgiAcik(!ezgiAcik); setAyarAcik(false) }}><AudioWaveform size={17} /> Ezgiyi göster</button>
      </div>
    </AltPencere>}
  </Page>
}

function KelimeBilgi({ w, q, kapat }: { w: string; q: Sure[]; kapat: () => void }) {
  const n = normAr(w), keys = coz(n).map(anahtar)
  const sozluk = KELIMELER.find(k => k[4].some(f => keys.includes(anahtar(normAr(f)))))
  let adet = 0
  for (const su of q) for (const v of su.v) for (const t of normAr(v[0]).split(' ')) if (t === n) adet++
  return <div className="sticky" style={{ marginTop: '.6rem' }}>
    <div className="row" style={{ justifyContent: 'space-between', margin: 0 }}><span className="ar" style={{ fontSize: '2rem' }}>{w.replace(/[ۖ-ۜ]/g, '')}</span><button onClick={kapat}>✕</button></div>
    {sozluk ? <p style={{ margin: '.2rem 0' }}><b>{sozluk[1]}</b> (kök: {sozluk[2]}): {sozluk[3]}</p> : <p className="muted" style={{ margin: '.2rem 0' }}>Bu kelime uygulamanın sözlüğünde yok. Anlamı için ayetin mealine bakınız.</p>}
    <p style={{ margin: '.2rem 0' }}>Bu yazılışıyla Kur'an'da <b>{adet}</b> kez geçiyor. <Link to={`/kuran?t=ara&q=${encodeURIComponent(n)}`}>Geçtiği ayetleri gör →</Link></p>
  </div>
}

function IndirDugme({ kari, s, toplam }: { kari: string; s: number; toplam: number }) {
  const [, yenile] = useState(0)
  const [y, setY] = useState(-1)
  const [hata, setHata] = useState('')
  const var_ = indirildiMi(kari, s)
  if (y >= 0) return <span className="muted">İndiriliyor… %{y}</span>
  return var_
    ? <span className="row" style={{ margin: 0 }}><span className="badge">✓ İnternetsiz dinlenebilir</span><button onClick={async () => { await sureSil(kari, s, toplam); yenile(x => x + 1) }}>Sil</button></span>
    : <><button title="Bu sureyi seçili hafızın sesiyle telefona indirir" onClick={async () => { setHata(''); setY(0); try { await sureIndir(kari, s, toplam, setY) } catch (e) { setHata((e as Error).message) } setY(-1) }}>İnternetsiz dinlemek için indir</button>{hata && <span style={{ color: '#c64b4b' }}>{hata}</span>}</>
}
