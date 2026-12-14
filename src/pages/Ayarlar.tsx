import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'

export default function Ayarlar() {
  const [theme, setTheme] = useLocal<'light' | 'dark'>('theme', 'light')
  const [ar, setAr] = useLocal('arSize', 1.7)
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
      <label>Arapça yazı boyutu: {ar.toFixed(1)} <input type="range" min={1.2} max={3} step={0.1} value={ar} onChange={e => { setAr(+e.target.value); document.documentElement.style.setProperty('--arsize', e.target.value + 'rem') }} /></label>
      <p className="ar ar-box">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ</p>
    </div>
    <div className="card">
      <h2>Verilerim</h2>
      <p className="muted">Favoriler, son okunanlar, ezber kayıtları, tesbih ve puanlarınız yalnızca bu cihazda saklanır. Başka cihaza taşımak için yedek alın.</p>
      <div className="row"><button onClick={disaAktar}>⬇ Yedeği indir</button><label className="btn">⬆ Yedek yükle<input type="file" accept=".json" hidden onChange={e => iceAktar(e.target.files?.[0])} /></label>
        <button onClick={() => { if (confirm('Tüm kayıtlı verileriniz silinecek. Emin misiniz?')) { Object.keys(localStorage).filter(k => k.startsWith('idm:')).forEach(k => localStorage.removeItem(k)); location.reload() } }}>🗑 Tüm verileri sil</button></div>
      <p className="muted">PDF kitaplarınız ayrıca tarayıcı veritabanında saklanır ve Kütüphane sayfasından yönetilir.</p>
    </div>
  </Page>
}
