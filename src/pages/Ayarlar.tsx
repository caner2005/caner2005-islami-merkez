import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { dosyaKaydet } from '../lib/dosya'
import { getLS, setLS } from '../lib/store'
import { yerelMi, varsayilanHatirlatma, type Hatirlatma } from '../lib/yerel'
import { APK_URL } from '../lib/uygulama'
import { hepsiniSil, indirilenler } from '../lib/indir'
import { KARILER } from '../lib/audio'
import { useState } from 'react'
import { MezhepSec } from '../lib/mezhep'
import { gorunumUygula, hareketVar, RENKLER, type Renk } from '../lib/gorunum'

export default function Ayarlar() {
  const [theme, setTheme] = useLocal<'light' | 'dark'>('theme', 'light')
  const [ar, setAr] = useLocal('arSize', 1.7)
  const [tr, setTr] = useLocal('trSize', 1)
  const [lh, setLh] = useLocal('satirAraligi', 1.6)
  const [renk, setRenk] = useState(() => getLS<Renk>('renk', 'zumrut'))
  const [hareket, setHareket] = useState(hareketVar)
  const css = (k: string, v: string) => document.documentElement.style.setProperty(k, v)
  const disaAktar = () => {
    const d: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith('idm:')) d[k] = localStorage.getItem(k)! }
    dosyaKaydet('islami-merkez-yedek.json', new Blob([JSON.stringify(d)], { type: 'application/json' })); setLS('sonYedek', Date.now())
  }
  const iceAktar = async (f?: File) => {
    if (!f) return
    try { const d = JSON.parse(await f.text()); Object.entries(d).forEach(([k, v]) => k.startsWith('idm:') && localStorage.setItem(k, String(v))); alert('Yedek yüklendi.'); location.reload() } catch { alert('Geçersiz yedek dosyası.') }
  }
  return <Page title="Ayarlar">
    <div className="card"><h2 style={{ marginTop: 0 }}>Mezhebim</h2><p className="muted">Dinî hükümler bu seçime göre gösterilir.</p><MezhepSec /></div>
    <div className="card">
      <div className="row"><b>Tema:</b><button className={theme === 'light' ? 'pri' : ''} onClick={() => { setTheme('light'); location.reload() }}>☀️ Aydınlık</button><button className={theme === 'dark' ? 'pri' : ''} onClick={() => { setTheme('dark'); location.reload() }}>🌙 Karanlık</button></div>
      <b>Renk</b>
      <div className="renk-sec" role="radiogroup" aria-label="Renk teması">{RENKLER.map(([k, ad, r1, r2]) => <button key={k} type="button" role="radio" aria-checked={renk === k} className={renk === k ? 'on' : ''} onClick={() => { setRenk(k); setLS('renk', k); gorunumUygula() }}><i style={{ background: `linear-gradient(135deg, ${r1} 62%, ${r2} 63%)` }} />{ad}</button>)}</div>
      <label className="row"><input type="checkbox" checked={hareket} onChange={e => { setHareket(e.target.checked); setLS('animasyon', e.target.checked); gorunumUygula() }} /> Animasyonlar açık</label>
      <label>Arapça yazı boyutu: {ar.toFixed(1)} <input type="range" min={1.2} max={3} step={0.1} value={ar} onChange={e => { setAr(+e.target.value); css('--arsize', e.target.value + 'rem') }} /></label>
      <label style={{ display: 'block' }}>Meal, hadis ve metin yazı boyutu: %{Math.round(tr * 100)} <input type="range" min={0.85} max={1.6} step={0.05} value={tr} onChange={e => { setTr(+e.target.value); css('--trsize', e.target.value) }} /></label>
      <label style={{ display: 'block' }}>Satır aralığı: {lh.toFixed(1)} <input type="range" min={1.3} max={2.2} step={0.1} value={lh} onChange={e => { setLh(+e.target.value); css('--lh', e.target.value) }} /></label>
      <p style={{ fontSize: `calc(1rem * ${tr})`, lineHeight: lh, background: 'var(--g2)', padding: '.6rem', borderRadius: 8 }}>Örnek metin: Rahmân ve Rahîm olan Allah'ın adıyla. Hamd, âlemlerin Rabbi Allah'a mahsustur.</p>
      <p className="ar ar-box">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</p>
    </div>
    {yerelMi() && <div className="card">
      <h2 style={{ marginTop: 0 }}>🧩 Ana ekran widget'ı</h2>
      <p>Sıradaki namaz vaktine kalan süreyi, bugünün vakitlerini ve günün ayetini uygulamayı açmadan ana ekranda görebilirsiniz.</p>
      <ol style={{ margin: 0 }}><li>Ana ekranda boş bir yere parmağınızı basılı tutun.</li><li><b>Widget'lar</b>'a dokunun.</li><li><b>İslami Dijital Merkez</b> altındaki <b>Namaz Vakti ve Günün Ayeti</b>'ni ana ekrana sürükleyin.</li></ol>
      <p className="muted"><small>Widget, uygulama son açıldığında hesaplanan 30 günlük vakitlerle çalışır; konumu değiştirdiğinizde kendiliğinden güncellenir.</small></p>
    </div>}
    {yerelMi() ? <Hatirlatmalar /> : <div className="card android-kart">
      <h2 style={{ marginTop: 0 }}>📱 Android uygulaması</h2>
      <p>Android uygulamasında namaz vakti uyarıları <b>uygulama kapalıyken de</b> seçtiğiniz ezan ya da ney sesiyle gelir; günün ayeti ve hatim hatırlatmaları da eklenir. Ana ekrana namaz vakti ve günün ayeti widget'ı da ekleyebilirsiniz. Ücretsizdir, reklamsızdır.</p>
      <a className="btn pri" href={APK_URL}>⬇ Android uygulamasını indir (APK)</a>
      <p className="muted"><small>Kurulum: İndirilen dosyaya dokunun. Telefon “bilinmeyen kaynaklardan yükleme” izni isterse, bu tarayıcıya izin verin ve “Yükle”ye dokunun. Uygulama, bu sitedeki aynı uygulamanın cihaza kurulan hâlidir; verileriniz (notlar, hatim vb.) yeni uygulamaya otomatik taşınmaz, Ayarlar’dan yedek alıp orada yükleyebilirsiniz. iPhone için bu sürüm yoktur.</small></p>
    </div>}
    <div className="card">
      <h2>Verilerim</h2>
      <p className="muted">Favoriler, son okunanlar, ezber kayıtları, tesbih ve puanlarınız yalnızca bu cihazda saklanır. Başka cihaza taşımak için yedek alın.</p>
      <IndirilenSureler />
      <div className="row"><button onClick={disaAktar}>⬇ Yedeği indir</button><label className="btn">⬆ Yedek yükle<input type="file" accept=".json" hidden onChange={e => iceAktar(e.target.files?.[0])} /></label>
        <button onClick={() => { if (confirm('Tüm kayıtlı verileriniz silinecek. Emin misiniz?')) { Object.keys(localStorage).filter(k => k.startsWith('idm:')).forEach(k => localStorage.removeItem(k)); location.reload() } }}>🗑 Tüm verileri sil</button></div>
      <p className="muted">PDF kitaplarınız ayrıca tarayıcı veritabanında saklanır ve Kütüphane sayfasından yönetilir.</p>
    </div>
  </Page>
}

function IndirilenSureler() {
  const [l, setL] = useState(indirilenler())
  if (!l.length) return <p className="muted">İndirilmiş kıraat yok. Kur'an'da bir sure açıp kıraat bölümündeki “⬇ İndir” ile sureleri internetsiz dinlemek için indirebilirsiniz.</p>
  return <div className="card"><b>İnternetsiz dinlenebilen sureler ({l.length})</b>
    <p style={{ margin: '.3rem 0' }}><small>{l.map(x => { const [k, s] = x.split('|'); return `${s}. sure (${KARILER.find(a => a[0] === k)?.[1] || k})` }).join(' · ')}</small></p>
    <button onClick={async () => { if (confirm('İndirilen tüm kıraatler silinsin mi?')) { await hepsiniSil(); setL([]) } }}>Hepsini sil</button></div>
}

function Hatirlatmalar() {
  const [h0, setH] = useLocal<Hatirlatma>('hatirlatma', varsayilanHatirlatma)
  const h = { ...varsayilanHatirlatma, ...h0 }
  return <div className="card">
    <h2 style={{ marginTop: 0 }}>⏰ Günlük hatırlatmalar</h2>
    <div className="row"><label><input type="checkbox" checked={h.ayet} onChange={e => setH({ ...h, ayet: e.target.checked })} /> Günün ayeti</label><input type="time" value={h.ayetSaat} onChange={e => setH({ ...h, ayetSaat: e.target.value || '08:30' })} /></div>
    <div className="row"><label><input type="checkbox" checked={h.hatim} onChange={e => setH({ ...h, hatim: e.target.checked })} /> Hatim hedefi hatırlatması (hedefe ulaşmadıysanız)</label><input type="time" value={h.hatimSaat} onChange={e => setH({ ...h, hatimSaat: e.target.value || '20:30' })} /></div>
    <p className="muted"><small>Namaz vakti uyarıları Namaz Rehberi → Namaz Vakitleri sayfasından ayarlanır.</small></p>
  </div>
}
