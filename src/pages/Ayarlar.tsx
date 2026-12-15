import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { hepsiniSil, indirilenler } from '../lib/indir'
import { KARILER } from '../lib/audio'
import { useState } from 'react'

export default function Ayarlar() {
  const [theme, setTheme] = useLocal<'light' | 'dark'>('theme', 'light')
  const [ar, setAr] = useLocal('arSize', 1.7)
  const [tr, setTr] = useLocal('trSize', 1)
  const [lh, setLh] = useLocal('satirAraligi', 1.6)
  const css = (k: string, v: string) => document.documentElement.style.setProperty(k, v)
  const disaAktar = () => {
    const d: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith('idm:')) d[k] = localStorage.getItem(k)! }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })); a.download = 'islami-merkez-yedek.json'; a.click()
  }
  const iceAktar = async (f?: File) => {
    if (!f) return
    try { const d = JSON.parse(await f.text()); Object.entries(d).forEach(([k, v]) => k.startsWith('idm:') && localStorage.setItem(k, String(v))); alert('Yedek yüklendi.'); location.reload() } catch { alert('Geçersiz yedek dosyası.') }
  }
  return <Page title="Ayarlar">
    <div className="card">
      <div className="row"><b>Tema:</b><button className={theme === 'light' ? 'pri' : ''} onClick={() => { setTheme('light'); location.reload() }}>☀️ Aydınlık</button><button className={theme === 'dark' ? 'pri' : ''} onClick={() => { setTheme('dark'); location.reload() }}>🌙 Karanlık</button></div>
      <label>Arapça yazı boyutu: {ar.toFixed(1)} <input type="range" min={1.2} max={3} step={0.1} value={ar} onChange={e => { setAr(+e.target.value); css('--arsize', e.target.value + 'rem') }} /></label>
      <label style={{ display: 'block' }}>Meal, hadis ve metin yazı boyutu: %{Math.round(tr * 100)} <input type="range" min={0.85} max={1.6} step={0.05} value={tr} onChange={e => { setTr(+e.target.value); css('--trsize', e.target.value) }} /></label>
      <label style={{ display: 'block' }}>Satır aralığı: {lh.toFixed(1)} <input type="range" min={1.3} max={2.2} step={0.1} value={lh} onChange={e => { setLh(+e.target.value); css('--lh', e.target.value) }} /></label>
      <p style={{ fontSize: `calc(1rem * ${tr})`, lineHeight: lh, background: 'var(--g2)', padding: '.6rem', borderRadius: 8 }}>Örnek metin: Rahmân ve Rahîm olan Allah'ın adıyla. Hamd, âlemlerin Rabbi Allah'a mahsustur.</p>
      <p className="ar ar-box">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</p>
    </div>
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
