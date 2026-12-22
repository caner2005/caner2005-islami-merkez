import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { HADIS_KAYNAK, loadHadisAr, loadHadisBolum, loadHadisBolumler, loadHadisIndex, type HadisSatir, type Koleksiyon } from '../lib/data'
import { normTr, useLocal } from '../lib/store'
import { Loading, Page, useAsync, useSeciliGorunsun } from '../lib/ui'
import { Palette, Share2, Star } from 'lucide-react'
import { paylas } from '../lib/share'
import { NotDugme } from '../lib/NotDugme'

type Fav = { k: Koleksiyon; n: number; t: string }
const PER = 25
const KONULAR = ['niyet', 'namaz', 'oruç', 'zekât', 'sadaka', 'hac', 'abdest', 'ilim', 'sabır', 'şükür', 'tevbe', 'ahlâk', 'komşu', 'anne', 'yetim', 'yalan', 'gıybet', 'kardeş', 'cennet', 'dua', 'zikir', 'Kur\'an', 'ticaret', 'nikâh', 'merhamet', 'tevazu', 'haya', 'cihad']

/** Tasarımcıya gönderilen hadisi cümle sonundan kısaltır */
function kisalt(m: string, n = 700) {
  if (m.length <= n) return m
  const p = m.slice(0, n), i = Math.max(p.lastIndexOf('. '), p.lastIndexOf('! '), p.lastIndexOf('? '), p.lastIndexOf('."'))
  return i > n * .5 ? p.slice(0, i + 1).trim() + ' …' : p.slice(0, p.lastIndexOf(' ')) + ' …'
}

export default function Hadis() {
  const [sp] = useSearchParams()
  const [k, setK] = useLocal<Koleksiyon | 'fav'>('hadisKol', 'nawawi')
  useEffect(() => { const x = sp.get('k'); if (x && x in HADIS_KAYNAK) setK(x as Koleksiyon) }, [sp]) // eslint-disable-line
  const [sec, setSec] = useState('')
  const [q, setQ] = useState(sp.get('q') || '')
  const konuRef = useSeciliGorunsun(q)
  useEffect(() => { const x = sp.get('q'); if (x !== null) { setQ(x); setSec(''); setPage(0) } }, [sp])
  const [page, setPage] = useState(0)
  const [yuzde, setYuzde] = useState(0)
  const [favs, setFavs] = useLocal<Fav[]>('favHadis', [])
  const [arOn, setArOn] = useLocal('hadisAr', false)
  const kol: Koleksiyon = k === 'fav' ? 'nawawi' : k
  const idx = useAsync(() => loadHadisIndex(kol), [kol])
  const tq = q.trim(), no = /^\d+$/.test(tq) ? +tq : 0, araniyor = normTr(tq).length >= 2 || no > 0
  // Hangi bölümler yüklenecek: seçili bölüm; arama varken tümü (numara aramasında yalnız ilgili bölümler)
  const hedef = useMemo(() => {
    if (!idx.data) return null
    const b = idx.data.b
    if (sec) return [sec]
    if (no) { const l = b.filter(x => x[4] <= no && no <= x[5]).map(x => x[0]); return l.length ? l : b.map(x => x[0]) }
    return araniyor ? b.map(x => x[0]) : [b[0][0]]
  }, [idx.data, sec, no, araniyor])
  const data = useAsync(() => hedef ? (setYuzde(0), hedef.length === 1 ? loadHadisBolum(kol, hedef[0]) : loadHadisBolumler(kol, hedef, setYuzde)) : Promise.resolve(null), [kol, hedef?.join()])
  const list = useMemo(() => {
    if (!data.data) return []
    const nq = normTr(tq)
    return data.data.filter(h => no ? h[0] === no : nq.length < 2 || normTr(h[2]).includes(nq))
  }, [data.data, tq, no])
  const sayfa = list.slice(page * PER, page * PER + PER)
  const arBolum = [...new Set(sayfa.map(h => String(h[1])))].join()
  const ar = useAsync(() => arOn && arBolum ? Promise.all(arBolum.split(',').map(b => loadHadisAr(kol, b))).then(l => Object.assign({}, ...l) as Record<string, string>) : Promise.resolve(null), [kol, arOn, arBolum])
  const ad = (b: number | string) => idx.data?.b.find(x => x[0] === String(b))?.[1]
  const isFav = (n: number) => favs.some(f => f.k === kol && f.n === n)
  const tog = (n: number, t: string) => setFavs(isFav(n) ? favs.filter(f => !(f.k === kol && f.n === n)) : [...favs, { k: kol, n, t }])
  const ch = (f: () => void) => { f(); setPage(0); window.scrollTo(0, 0) }
  const bi = idx.data && hedef?.length === 1 ? idx.data.b.findIndex(x => x[0] === hedef[0]) : -1

  return <Page title="Hadis Kütüphanesi" source={<>Türkçe hadis metinleri: <a href="https://github.com/fawazahmed0/hadith-api" target="_blank">fawazahmed0/hadith-api</a> (açık kaynak). Hadis numaraları ilgili eserin standart numaralandırmasına göredir. Derece rozetleri (Sahih, Hasen, Zayıf) çoğunlukla Elbânî'nin değerlendirmesidir; diğer âlimlerin farklı hükümleri olabilir. Bölüm (kitap) adlarının Türkçesi uygulama tarafından verilmiştir. Çeviriler gönüllü/derleme çevirilerdir; hüküm çıkarmadan önce şerhlerine ve uzmanlara başvurunuz.</>}>
    <div className="row">
      <select value={k} onChange={e => ch(() => { setK(e.target.value as Koleksiyon | 'fav'); setSec('') })} style={{ fontWeight: 600 }}>
        {Object.entries(HADIS_KAYNAK).map(([key, v]) => <option key={key} value={key}>{v.ad} ({v.n.toLocaleString('tr-TR')} hadis)</option>)}
        <option value="fav">★ Favori hadislerim ({favs.length})</option>
      </select>
      <span className="muted">Toplam {Object.values(HADIS_KAYNAK).reduce((t, v) => t + v.n, 0).toLocaleString('tr-TR')} hadis · 8 kaynak</span>
    </div>
    {k === 'fav' ? (favs.length ? favs.map(f => <div className="card" key={f.k + f.n}><b>{HADIS_KAYNAK[f.k].ad}, Hadis No: {f.n}</b><p>{f.t}</p><button onClick={() => setFavs(favs.filter(x => x !== f))}>Favoriden çıkar</button></div>) : <p className="muted">Henüz favori hadis yok.</p>) : <>
      <div className="note">{HADIS_KAYNAK[kol].not}</div>
      {idx.loading ? <Loading /> : idx.err ? <p>{idx.err}</p> : idx.data && <>
        <div className="row">
          <input value={q} onChange={e => ch(() => setQ(e.target.value))} placeholder="Konu, kelime veya hadis no" style={{ flex: 1, minWidth: 180 }} />
          {idx.data.b.length > 1 && <select value={sec || (araniyor ? '' : idx.data.b[0][0])} onChange={e => ch(() => setSec(e.target.value))} style={{ maxWidth: 280 }}>
            <option value="">{araniyor ? 'Tüm kitaplarda ara' : 'Kitap (bölüm) seçin'}</option>
            {idx.data.b.map(b => <option key={b[0]} value={b[0]}>{b[1]} ({b[3]})</option>)}
          </select>}
          <label className="row" style={{ margin: 0 }}><input type="checkbox" checked={arOn} onChange={e => setArOn(e.target.checked)} /> Arapça aslı</label>
        </div>
        <div className="kaydir" ref={konuRef} aria-label="Konular">{KONULAR.map(t => <button key={t} className={'chip' + (q === t ? ' on' : '')} onClick={() => ch(() => setQ(q === t ? '' : t))}>{t}</button>)}</div>
        {data.loading ? <><Loading />{hedef && hedef.length > 1 && <p className="muted" style={{ textAlign: 'center' }}>Tüm kitaplar yükleniyor… %{yuzde} (ilk seferde biraz sürebilir, sonra internetsiz de açılır)</p>}</> : data.err ? <p>{data.err}</p> : <>
          <p className="muted">{hedef && hedef.length === 1 && !araniyor ? <><b>{ad(hedef[0])}</b> · </> : null}{list.length} hadis{q && KONULAR.includes(q) ? ' (konu, metin içinde kelime aramasıyla bulunur)' : ''}</p>
          {sayfa.map(h => <Kart key={h[0]} h={h} kol={kol} bolum={ad(h[1])} ar={arOn ? ar.data?.[h[0]] : undefined} fav={isFav(h[0])} tog={() => tog(h[0], h[2])} />)}
          <div className="row">
            <button disabled={!page} onClick={() => { setPage(page - 1); window.scrollTo(0, 0) }}>‹ Önceki</button>
            <span>Sayfa {page + 1} / {Math.max(1, Math.ceil(list.length / PER))}</span>
            <button disabled={(page + 1) * PER >= list.length} onClick={() => { setPage(page + 1); window.scrollTo(0, 0) }}>Sonraki ›</button>
          </div>
          {bi >= 0 && !araniyor && (page + 1) * PER >= list.length && bi + 1 < idx.data.b.length && <button className="pri" onClick={() => ch(() => setSec(idx.data!.b[bi + 1][0]))}>Sonraki kitap: {idx.data.b[bi + 1][1]} ›</button>}
        </>}
      </>}
    </>}
  </Page>
}

function Kart({ h, kol, bolum, ar, fav, tog }: { h: HadisSatir; kol: Koleksiyon; bolum?: string; ar?: string; fav: boolean; tog: () => void }) {
  const kaynak = HADIS_KAYNAK[kol].ad
  return <div className="card">
    <div className="row" style={{ justifyContent: 'space-between', marginBottom: '.3rem' }}>
      <b>{kaynak}, Hadis No: {h[0]}</b>
      <span className="eylemler"><button className={'star' + (fav ? ' on' : '')} title={fav ? 'Favoriden çıkar' : 'Favorilere ekle'} aria-label={fav ? 'Favoriden çıkar' : 'Favorilere ekle'} aria-pressed={fav} onClick={tog}><Star size={19} fill={fav ? 'currentColor' : 'none'} /></button><button className="star" title="Paylaş" aria-label="Paylaş" onClick={() => paylas(`${h[2]}\n\n(${kaynak}, ${h[0]})`)}><Share2 size={19} /></button><Link className="star" title="Görsel hazırla" aria-label="Görsel hazırla" to={`/tasarim?h=${encodeURIComponent(kisalt(h[2]))}&src=${encodeURIComponent(kaynak + ', ' + h[0])}`}><Palette size={19} /></Link></span>
    </div>
    <div className="row" style={{ margin: 0 }}>{h[3] ? <span className={'badge' + (/zayıf|mevzû|münker|bâtıl|muallel/i.test(h[3]) ? ' z' : '')} title="Hadis âliminin derecelendirmesi">{h[3]}</span> : (kol === 'bukhari' || kol === 'muslim') && <span className="badge">Sahih (Sahîhayn)</span>}
      {bolum && <small>Bölüm: {bolum}</small>}</div>
    {ar && <div className="ar-box" dir="rtl" lang="ar" style={{ fontSize: '1.35rem' }}>{ar}</div>}
    <p style={{ marginBottom: 0 }}>{h[2]}</p>
    <NotDugme k={`hadis:${kol}:${h[0]}`} baslik={`${kaynak}, ${h[0]}`} link={`/hadis?k=${kol}&q=${h[0]}`} />
  </div>
}
