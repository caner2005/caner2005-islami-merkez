import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import { MODULES } from '../modules'
import { ModulIkon } from '../lib/Ikon'
import { getLS } from '../lib/store'
import { loadHadis, loadQuran } from '../lib/data'
import { Page, useAsync } from '../lib/ui'

// Günün ayeti için seçilmiş ayetler [sure, ayet]
const AYETLER: [number, number][] = [[2, 152], [2, 186], [2, 286], [3, 139], [3, 159], [6, 162], [9, 51], [13, 28], [14, 7], [16, 97], [16, 128], [17, 23], [20, 114], [21, 87], [29, 69], [33, 41], [39, 53], [40, 60], [49, 10], [49, 13], [55, 13], [57, 4], [64, 16], [65, 3], [93, 5], [94, 5], [94, 6], [103, 3], [2, 45], [3, 200], [8, 46]]
const gun = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)

export default function Home() {
  const last = getLS<{ s: number; a: number; ad: string } | null>('lastRead', null)
  const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  const ayet = useAsync(async () => { const q = await loadQuran(); const [s, a] = AYETLER[gun % AYETLER.length]; return { s, a, t: q[s - 1].t, ar: q[s - 1].v[a - 1][0], m: q[s - 1].v[a - 1][1] } }, [])
  const hadis = useAsync(async () => { const d = await loadHadis('nawawi'); return d.h[gun % d.h.length] }, [])
  const [now, setNow] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i) }, [])
  const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi
  const pt = new PrayerTimes(new Coordinates(k.lat, k.lng), now, p)
  const vakit: [string, Date][] = [['İmsak', pt.fajr], ['Güneş', pt.sunrise], ['Öğle', pt.dhuhr], ['İkindi', pt.asr], ['Akşam', pt.maghrib], ['Yatsı', pt.isha]]
  const next = vakit.find(v => v[1] > now)
  const dk = next ? Math.round((+next[1] - +now) / 60000) : 0
  return <Page title="Esselâmü Aleyküm">
    <div className="two">
      <div className="hero">
        <h2>Günün Ayeti</h2>
        {ayet.data ? <><div className="ar" style={{ fontSize: '1.6rem' }}>{ayet.data.ar}</div><p style={{ margin: '.3rem 0' }}>{ayet.data.m}</p>
          <Link to={`/kuran?s=${ayet.data.s}&a=${ayet.data.a}`}>{ayet.data.t} {ayet.data.s}:{ayet.data.a} →</Link></> : '…'}
      </div>
      <div className="hero" style={{ background: 'linear-gradient(135deg,#8a6a22,#5e4614)' }}>
        <h2 style={{ color: '#fff3cf' }}>Namaz Vakti · {k.ad}</h2>
        {next ? <><div style={{ fontSize: '2.2rem', fontWeight: 700 }}>{next[0]} {next[1].toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div><p>{Math.floor(dk / 60) ? Math.floor(dk / 60) + ' saat ' : ''}{dk % 60} dakika kaldı</p></> : <p>Bugünün vakitleri tamamlandı.</p>}
        <Link to="/namaz" style={{ color: '#fff3cf' }}>Tüm vakitler ve kıble →</Link>
      </div>
    </div>
    {hadis.data && <div className="card" style={{ borderLeft: '4px solid var(--gold)' }}><b>Günün Hadisi</b><p style={{ marginBottom: '.3rem' }}>{hadis.data[2]}</p><small>Nevevî, Kırk Hadis, No: {hadis.data[0]} · <Link to="/hadis">Hadis kütüphanesi →</Link></small></div>}
    {last && <div className="note">📌 Son okunan: <Link to={`/kuran?s=${last.s}&a=${last.a}`}>{last.ad} Suresi, {last.a}. ayet</Link> — kaldığınız yerden devam edin.</div>}
    <div className="grid">
      {MODULES.map(m => <Link key={m.path} to={m.path} className="card"><ModulIkon path={m.path} size={26} kutu /><b>{m.ad}</b><small>{m.ac}</small></Link>)}
    </div>
    <p className="source">Bu uygulama ücretsizdir, reklam içermez ve verilerinizi yalnızca kendi cihazınızda saklar. Dinî konularda nihai bilgi için ehil âlimlere ve Diyanet İşleri Başkanlığı kaynaklarına başvurunuz.</p>
  </Page>
}
