import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { SEHIRLER } from '../content/sehirler'

export type Konum = { ad: string; lat: number; lng: number; tz?: string }

export function KonumSec({ k, setK }: { k: Konum; setK: (k: Konum) => void }) {
  const [msg, setMsg] = useState('')
  const gps = () => {
    if (!navigator.geolocation) return setMsg('Cihazınız konum özelliğini desteklemiyor.')
    setMsg('Konum alınıyor…')
    navigator.geolocation.getCurrentPosition(p => { setK({ ad: 'Bulunduğum konum', lat: +p.coords.latitude.toFixed(4), lng: +p.coords.longitude.toFixed(4) }); setMsg('') }, e => setMsg('Konum alınamadı: ' + e.message))
  }
  return <div className="row">
    <select value={SEHIRLER.some(s => s[0] === k.ad) ? k.ad : ''} onChange={e => { const s = SEHIRLER.find(x => x[0] === e.target.value); if (s) setK({ ad: s[0], lat: s[1], lng: s[2], tz: 'Europe/Istanbul' }) }}>
      <option value="" disabled>Şehir seçin</option>
      {[...SEHIRLER].sort((a, b) => a[0].localeCompare(b[0], 'tr')).map(s => <option key={s[0]}>{s[0]}</option>)}
    </select>
    <button className="ikonlu" onClick={gps}><MapPin size={17} /> Konumumu kullan</button>
    <span className="muted">{k.ad} ({k.lat}, {k.lng}) {msg}</span>
  </div>
}
