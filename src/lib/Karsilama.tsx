import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getLS, setLS, useLocal } from './store'
import { KonumSec, type Konum } from './KonumSec'
import { SESLER, sesCal, sesDur, varsayilanAyar, type BildirimAyar } from './bildirim'
import { yerelIzin, yerelMi } from './yerel'
import { APK_URL } from './uygulama'
import { MezhepSec } from './mezhep'

/** İlk açılışta 4 adımlık karşılama: şehir, mezhep, vakit uyarısı, yazı boyutu */
export function Karsilama() {
  const [goster, setGoster] = useState(() => !getLS('karsilandi', false))
  const [adim, setAdim] = useState(0)
  const [k, setK] = useLocal<Konum>('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  const [b0, setB] = useLocal<BildirimAyar>('bildirim', varsayilanAyar)
  const b = { ...varsayilanAyar, ...b0 }
  const [ar, setAr] = useLocal('arSize', 1.7)
  if (!goster) return null
  const bitir = () => { sesDur(); setLS('karsilandi', true); if (!getLS('ilkAcilis', 0)) setLS('ilkAcilis', Date.now()); setGoster(false) }
  const uyariAc = async (v: boolean) => {
    if (v) { if (yerelMi()) await yerelIzin(); else if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission() }
    setB({ ...b, acik: v })
  }
  const android = /Android/i.test(navigator.userAgent) && !yerelMi()
  return <div className="karsilama-arka">
    <div className="karsilama" role="dialog" aria-label="Hoş geldiniz">
      <div className="karsilama-nokta">{[0, 1, 2, 3].map(i => <span key={i} className={i === adim ? 'on' : ''} />)}</div>
      {adim === 0 && <>
        <div className="karsilama-ic">☪</div>
        <h2>Hoş geldiniz</h2>
        <p>Kur'an, hadis, dua, namaz vakitleri ve daha fazlası; ücretsiz ve reklamsız. Önce bulunduğunuz şehri seçelim; namaz vakitleri ve kıble buna göre hesaplanır.</p>
        <KonumSec k={k} setK={setK} />
      </>}
      {adim === 1 && <>
        <div className="karsilama-ic">⚖️</div>
        <h2>Mezhebinizi seçin</h2>
        <p>Dinî hükümler seçtiğiniz mezhebe göre gösterilir. Emin değilseniz Diyanet'i seçin; sonra istediğiniz zaman değiştirebilirsiniz.</p>
        <MezhepSec />
      </>}
      {adim === 2 && <>
        <div className="karsilama-ic">🔔</div>
        <h2>Namaz vakti uyarısı</h2>
        <p>Vakit girince ezan sesiyle (ya da isterseniz ney nağmesiyle) uyarılmak ister misiniz?</p>
        <label className="row" style={{ justifyContent: 'center', fontWeight: 600 }}><input type="checkbox" checked={b.acik} onChange={e => uyariAc(e.target.checked)} /> Evet, vakitlerde uyar</label>
        {b.acik && <div className="row" style={{ justifyContent: 'center' }}><select value={b.ses} onChange={e => setB({ ...b, ses: e.target.value })}>{SESLER.map(([v, ad]) => <option key={v} value={v}>{ad}</option>)}</select>{b.ses && <button onClick={() => sesCal(b.ses)}>▶ Dinle</button>}</div>}
        {!yerelMi() && <p className="muted"><small>Web sürümünde uyarı yalnız uygulama açıkken gelir.{android && <> Kapalıyken de uyarı için <a href={APK_URL}>Android uygulamasını indirin</a>.</>}</small></p>}
      </>}
      {adim === 3 && <>
        <div className="karsilama-ic">🔤</div>
        <h2>Arapça yazı boyutu</h2>
        <p>Rahat okuyabileceğiniz boyutu seçin. Sonra Ayarlar'dan meal yazı boyutunu da değiştirebilirsiniz.</p>
        <div className="ar ar-box" style={{ fontSize: ar + 'rem', textAlign: 'center' }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</div>
        <input type="range" min={1.2} max={3} step={0.1} value={ar} onChange={e => { setAr(+e.target.value); document.documentElement.style.setProperty('--arsize', e.target.value + 'rem') }} style={{ width: '100%' }} />
      </>}
      <div className="row" style={{ justifyContent: 'space-between', marginTop: '1rem' }}>
        {adim ? <button onClick={() => setAdim(adim - 1)}>‹ Geri</button> : <button onClick={bitir}>Atla</button>}
        {adim < 3 ? <button className="pri" onClick={() => setAdim(adim + 1)}>Devam ›</button> : <button className="pri" onClick={bitir}>Başla</button>}
      </div>
    </div>
  </div>
}

/** Verisi olan kullanıcıya ayda bir yedek almayı hatırlatır */
export function YedekHatirlat() {
  const [goster, setGoster] = useState(() => {
    const veri = ['notlar', 'hatim', 'favHadis', 'fav', 'ezber'].some(x => localStorage.getItem('idm:' + x) && localStorage.getItem('idm:' + x)!.length > 30)
    const son = Math.max(getLS('sonYedek', 0), getLS('yedekErtele', 0), getLS('ilkAcilis', Date.now()))
    return veri && Date.now() - son > 30 * 86400000
  })
  if (!goster) return null
  return <div className="note row" style={{ justifyContent: 'space-between' }}>
    <span>💾 Notlarınız, hatim ilerlemeniz ve favorileriniz yalnız bu cihazda. Telefon değişirse kaybolmaması için yedek almayı unutmayın.</span>
    <span className="row" style={{ margin: 0 }}><Link className="btn pri" to="/ayarlar" onClick={() => setGoster(false)}>Yedek al</Link><button onClick={() => { setLS('yedekErtele', Date.now()); setGoster(false) }}>Sonra</button></span>
  </div>
}
