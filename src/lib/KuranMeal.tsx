import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocal } from './store'
import { MealCalar, mealDizini, sureninCuzu, type MealDizin } from './MealSes'

/** Kur'an sayfasında açık surenin sesli mealini çalar (kayıt yoksa ilgili cüzü önerir). */
export default function KuranMeal({ s, ad, onCal, dur }: { s: number; ad: string; onCal: () => void; dur: boolean }) {
  const [d, setD] = useState<MealDizin | null>(null)
  const [hata, setHata] = useState('')
  useEffect(() => { mealDizini().then(setD).catch(e => setHata(e.message)) }, [])
  const [oid, setOid] = useLocal('mealOkuyucu', 'mazlum-kiper')
  const [cuzde, setCuzde] = useState(false)
  useEffect(() => setCuzde(false), [s, oid])
  if (hata) return <p style={{ color: '#c64b4b' }}>{hata}</p>
  if (!d) return <p className="muted">Sesli meal yükleniyor…</p>
  const liste = d.okuyucular
  const ok = liste.find(o => o.id === oid) ?? liste[0]
  const var_ = !!ok.sure[String(s)], c = sureninCuzu(s)
  return <div className="card kuran-meal">
    <div className="row">
      <b>🎧 Sesli meal</b>
      <select value={ok.id} onChange={e => setOid(e.target.value)} aria-label="Okuyan">{liste.map(o => <option key={o.id} value={o.id}>{o.ad}{o.sure[String(s)] ? '' : ' (bu sure: cüz kaydı)'}</option>)}</select>
      <Link to="/meal-dinle">Tüm kayıtlar →</Link>
    </div>
    {var_ && !cuzde ? <MealCalar okuyucu={ok} parca={{ tur: 'sure', no: s }} baslik={`${ad} Suresi meali`} on={d.on} onCal={onCal} dur={dur} />
      : ok.cuz[String(c)] ? <>
        {!var_ && <p className="muted" style={{ margin: '.3rem 0' }}>{ok.ad} için bu surenin ayrı kaydı yok. Sure, {c}. cüzün içinde; cüz kaydında ilgili yere ilerleyerek dinleyebilirsiniz.</p>}
        <MealCalar okuyucu={ok} parca={{ tur: 'cuz', no: c }} baslik={`${c}. Cüz meali`} on={d.on} onCal={onCal} dur={dur} />
      </> : <p className="muted">Bu okuyucunun bu sure için kaydı yok; başka bir okuyucu seçin.</p>}
    {var_ && <button className="link-btn" style={{ marginTop: '.3rem' }} onClick={() => setCuzde(!cuzde)}>{cuzde ? 'Sure kaydına dön' : `${c}. cüzün tamamını dinle`}</button>}
  </div>
}
