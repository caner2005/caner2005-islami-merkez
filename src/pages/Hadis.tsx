import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { HADIS_KAYNAK, loadHadis, loadJSON, type Koleksiyon } from '../lib/data'
import { paylas } from '../lib/share'
import { NotDugme } from '../lib/NotDugme'
import { normTr, useLocal } from '../lib/store'
import { Loading, Page, useAsync } from '../lib/ui'
import { Link } from 'react-router-dom'

type Fav = { k: Koleksiyon; n: number; t: string }
const PER = 25
const KONULAR = ['niyet', 'namaz', 'oruç', 'zekât', 'sadaka', 'hac', 'abdest', 'ilim', 'sabır', 'şükür', 'tevbe', 'ahlâk', 'komşu', 'anne', 'yetim', 'yalan', 'gıybet', 'kardeş', 'cennet', 'dua', 'zikir', 'Kur\'an', 'ticaret', 'nikâh', 'merhamet', 'tevazu', 'haya', 'cihad']

export default function Hadis() {
  const [sp] = useSearchParams()
  const [k, setK] = useLocal<Koleksiyon | 'fav'>('hadisKol', 'nawawi')
  const [sec, setSec] = useState('')
  const [q, setQ] = useState(sp.get('q') || '')
  const [page, setPage] = useState(0)
  const [favs, setFavs] = useLocal<Fav[]>('favHadis', [])
  const kol: Koleksiyon = k === 'fav' ? 'nawawi' : k
  const { data, err, loading } = useAsync(() => loadHadis(kol), [kol])
  const list = useMemo(() => {
    if (!data) return []
    const nq = normTr(q.trim())
    return data.h.filter(h => (!sec || String(h[1]) === sec) && (nq.length < 2 || normTr(h[2]).includes(nq) || String(h[0]) === q.trim()))
  }, [data, sec, q])
  const isFav = (n: number) => favs.some(f => f.k === kol && f.n === n)
  const tog = (n: number, t: string) => setFavs(isFav(n) ? favs.filter(f => !(f.k === kol && f.n === n)) : [...favs, { k: kol, n, t }])
  const ch = (f: () => void) => { f(); setPage(0) }
  const [arOn, setArOn] = useLocal('hadisAr', false)
  const ar = useAsync(() => arOn ? loadJSON<Record<string, string>>('hadis-ar-' + kol) : Promise.resolve(null), [kol, arOn])

  return <Page title="Hadis Kütüphanesi" source={<>Türkçe hadis metinleri: <a href="https://github.com/fawazahmed0/hadith-api" target="_blank">fawazahmed0/hadith-api</a> (açık kaynak). Hadis numaraları ilgili eserin standart numaralandırmasına göredir. Derece rozetleri (Sahih, Hasen, Zayıf) çoğunlukla Elbânî'nin değerlendirmesidir; diğer âlimlerin farklı hükümleri olabilir. Bölüm adları kaynakta İngilizcedir. Çeviriler gönüllü/derleme çevirilerdir; hüküm çıkarmadan önce şerhlerine ve uzmanlara başvurunuz.</>}>
    <div className="row">
      <select value={k} onChange={e => ch(() => { setK(e.target.value as Koleksiyon | 'fav'); setSec('') })} style={{ fontWeight: 600 }}>
        {Object.entries(HADIS_KAYNAK).map(([key, v]) => <option key={key} value={key}>{v.ad} ({v.n.toLocaleString('tr-TR')} hadis)</option>)}
        <option value="fav">★ Favori hadislerim ({favs.length})</option>
      </select>
      <span className="muted">Toplam {Object.values(HADIS_KAYNAK).reduce((t, v) => t + v.n, 0).toLocaleString('tr-TR')} hadis · 8 kaynak</span>
    </div>
    {k === 'fav' ? (favs.length ? favs.map(f => <div className="card" key={f.k + f.n}><b>{HADIS_KAYNAK[f.k].ad}, Hadis No: {f.n}</b><p>{f.t}</p><button onClick={() => setFavs(favs.filter(x => x !== f))}>Favoriden çıkar</button></div>) : <p className="muted">Henüz favori hadis yok.</p>) : <>
      <div className="note">{HADIS_KAYNAK[kol].not}</div>
      {loading ? <Loading /> : err ? <p>{err}</p> : data && <>
        <div className="row">
          <input value={q} onChange={e => ch(() => setQ(e.target.value))} placeholder="Konu, kelime veya hadis no" style={{ flex: 1 }} />
          <label className="row" style={{ margin: 0 }}><input type="checkbox" checked={arOn} onChange={e => setArOn(e.target.checked)} /> Arapça aslı</label>
          {Object.keys(data.sections).length > 1 && <select value={sec} onChange={e => ch(() => setSec(e.target.value))} style={{ maxWidth: 260 }}>
            <option value="">Tüm kitaplar (bölümler)</option>
            {Object.entries(data.sections).map(([id, ad]) => <option key={id} value={id}>{id}. {ad}</option>)}
          </select>}
        </div>
        <div className="row" style={{ gap: '.35rem' }}><small className="muted">Konular:</small>{KONULAR.map(t => <button key={t} className={'chip' + (q === t ? ' on' : '')} onClick={() => ch(() => setQ(q === t ? '' : t))}>{t}</button>)}</div>
        <p className="muted">{list.length} hadis{q && KONULAR.includes(q) ? ' (konu, metin içinde kelime aramasıyla bulunur)' : ''}</p>
        {list.slice(page * PER, page * PER + PER).map(h => <div className="card" key={h[0]}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: '.3rem' }}>
            <b>{HADIS_KAYNAK[kol].ad}, Hadis No: {h[0]}</b>
            <span><button className="star" onClick={() => tog(h[0], h[2])}>{isFav(h[0]) ? '★' : '☆'}</button><button className="star" title="Paylaş" onClick={() => paylas(`${h[2]}\n\n(${HADIS_KAYNAK[kol].ad}, ${h[0]})`)}>📤</button><Link className="star" to={`/tasarim?h=${encodeURIComponent(h[2].slice(0, 400))}&src=${encodeURIComponent(HADIS_KAYNAK[kol].ad + ', ' + h[0])}`}>🎨</Link></span>
          </div>
          <div className="row" style={{ margin: 0 }}>{h[3] ? <span className={'badge' + (/Zayıf|Mevzû|Münker/.test(h[3]) ? ' z' : '')} title="Hadis âliminin derecelendirmesi">{h[3]}</span> : (kol === 'bukhari' || kol === 'muslim') && <span className="badge">Sahih (Sahîhayn)</span>}
            {data.sections[h[1]] && <small>Bölüm: {data.sections[h[1]]}</small>}</div>
          {arOn && ar.data?.[h[0]] && <div className="ar-box" dir="rtl" lang="ar" style={{ fontSize: '1.35rem' }}>{ar.data[h[0]]}</div>}
          <p style={{ marginBottom: 0 }}>{h[2]}</p>
          <NotDugme k={`hadis:${kol}:${h[0]}`} baslik={`${HADIS_KAYNAK[kol].ad}, ${h[0]}`} link={`/hadis?q=${h[0]}`} />
        </div>)}
        <div className="row">
          <button disabled={!page} onClick={() => setPage(page - 1)}>‹ Önceki</button>
          <span>Sayfa {page + 1} / {Math.max(1, Math.ceil(list.length / PER))}</span>
          <button disabled={(page + 1) * PER >= list.length} onClick={() => setPage(page + 1)}>Sonraki ›</button>
        </div>
      </>}
    </>}
  </Page>
}
