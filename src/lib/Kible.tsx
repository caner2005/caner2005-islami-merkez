import { useEffect, useRef, useState } from 'react'
import { Coordinates, Qibla } from 'adhan'

const KABE = { lat: 21.4225, lng: 39.8262 }
function mesafe(lat: number, lng: number) {
  const r = (x: number) => x * Math.PI / 180, R = 6371
  const a = Math.sin(r(KABE.lat - lat) / 2) ** 2 + Math.cos(r(lat)) * Math.cos(r(KABE.lat)) * Math.sin(r(KABE.lng - lng) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

/** Sade, perspektifli Kâbe çizimi */
export function KabeSVG({ w = 120, opacity = 1 }: { w?: number; opacity?: number }) {
  return <svg viewBox="0 0 120 110" width={w} height={w * 110 / 120} style={{ opacity }} aria-hidden>
    <defs><linearGradient id="kb-on" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#262626" /><stop offset="1" stopColor="#0c0c0c" /></linearGradient>
      <linearGradient id="kb-yan" x1="0" x2="1"><stop offset="0" stopColor="#1a1a1a" /><stop offset="1" stopColor="#060606" /></linearGradient>
      <linearGradient id="kb-alt" x1="0" x2="1"><stop offset="0" stopColor="#f6dd8f" /><stop offset=".5" stopColor="#c9a646" /><stop offset="1" stopColor="#8c6a1c" /></linearGradient></defs>
    <path d="M10 30 L70 22 L110 30 L50 39 Z" fill="#333" />
    <path d="M10 30 L50 39 L50 104 L10 94 Z" fill="url(#kb-on)" />
    <path d="M50 39 L110 30 L110 92 L50 104 Z" fill="url(#kb-yan)" />
    <path d="M10 40 L50 49 L50 56 L10 47 Z" fill="url(#kb-alt)" /><path d="M50 49 L110 40 L110 47 L50 56 Z" fill="url(#kb-alt)" opacity=".85" />
    <path d="M14 43.5 L46 50.8 M54 50.6 L106 43" stroke="#6b4f12" strokeWidth=".8" strokeDasharray="2 1.5" />
    <path d="M60 64 L76 61.5 L76 88 L60 91 Z" fill="url(#kb-alt)" /><path d="M63 66 L73 64.3 L73 86 L63 88 Z" fill="none" stroke="#8c6a1c" strokeWidth=".8" />
    <path d="M6 96 L50 107 L114 94" stroke="#d9d2bf" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
}

export function KiblePusula({ lat, lng, ad }: { lat: number; lng: number; ad: string }) {
  const deg = Qibla(new Coordinates(lat, lng))
  const [head, setHead] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const titredi = useRef(false)
  const start = async () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (D.requestPermission && (await D.requestPermission()) !== 'granted') return setMsg('Pusula izni verilmedi.')
    const h = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => {
      const v = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null)
      if (v != null) setHead(v)
    }
    window.addEventListener('deviceorientationabsolute', h as EventListener)
    window.addEventListener('deviceorientation', h as EventListener)
    setMsg('Telefonunuzu yere paralel tutun ve yavaşça kendi etrafınızda dönün.')
  }
  const fark = head == null ? null : ((deg - head + 540) % 360) - 180
  const hizali = fark != null && Math.abs(fark) < 4
  useEffect(() => { if (hizali && !titredi.current) { navigator.vibrate?.(120); titredi.current = true } if (!hizali) titredi.current = false }, [hizali])
  const kadran = head == null ? 0 : -head
  const C = 150, R = 128
  const tikler = Array.from({ length: 72 }, (_, i) => i * 5)
  return <div className={'kible-kart' + (hizali ? ' hizali' : '')}>
    <div className="kible-arka"><KabeSVG w={330} opacity={0.13} /></div>
    <div className="kible-ust">
      <span className="kible-chip">📍 {ad}</span>
      <span className="kible-chip">🧭 {deg.toFixed(1)}°</span>
      <span className="kible-chip">🕋 {Math.round(mesafe(lat, lng)).toLocaleString('tr-TR')} km</span>
    </div>
    <svg viewBox="0 0 300 300" className="kible-svg">
      <defs>
        <radialGradient id="kp-yuz" cx=".5" cy=".42" r=".65"><stop offset="0" stopColor="#13563d" /><stop offset="1" stopColor="#062a1d" /></radialGradient>
        <linearGradient id="kp-halka" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f6dd8f" /><stop offset=".5" stopColor="#c9a646" /><stop offset="1" stopColor="#7d5d17" /></linearGradient>
        <linearGradient id="kp-igne" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe9a6" /><stop offset="1" stopColor="#b68b2a" /></linearGradient>
        <filter id="kp-golge"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity=".45" /></filter>
      </defs>
      <circle cx={C} cy={C} r={146} fill="url(#kp-halka)" />
      <circle cx={C} cy={C} r={139} fill="url(#kp-yuz)" />
      <g transform={`rotate(${kadran} ${C} ${C})`} style={{ transition: 'transform .25s linear' }}>
        {tikler.map(t => { const buyuk = t % 30 === 0; return <line key={t} x1={C} y1={C - R - 6} x2={C} y2={C - R + (buyuk ? 8 : 3)} stroke={buyuk ? '#f3e3b5' : '#8fb7a5'} strokeWidth={buyuk ? 2 : 1} transform={`rotate(${t} ${C} ${C})`} /> })}
        {[30, 60, 120, 150, 210, 240, 300, 330].map(t => <text key={t} x={C} y={C - R + 22} textAnchor="middle" fontSize="10" fill="#a9cdbd" transform={`rotate(${t} ${C} ${C})`}>{t}</text>)}
        {([['K', 0, '#ff8a7a'], ['D', 90, '#f3e3b5'], ['G', 180, '#f3e3b5'], ['B', 270, '#f3e3b5']] as const).map(([h, t, r]) => <text key={h} x={C} y={C - R + 26} textAnchor="middle" fontSize="18" fontWeight="700" fill={r} transform={`rotate(${t} ${C} ${C})`}>{h}</text>)}
        <circle cx={C} cy={C} r={84} fill="none" stroke="#2f7d5c" strokeDasharray="2 5" />
        <g transform={`rotate(${deg} ${C} ${C})`}>
          <path d={`M${C} ${C - 86} L${C} ${C - R + 32}`} stroke="#c9a646" strokeWidth="1.5" strokeDasharray="3 3" />
          <g transform={`translate(${C - 17} ${C - R - 4}) rotate(${-deg - kadran} 17 15)`} filter="url(#kp-golge)"><KabeIkon /></g>
        </g>
      </g>
      <g transform={`rotate(${head == null ? deg : deg + kadran} ${C} ${C})`} style={{ transition: 'transform .25s linear' }} filter="url(#kp-golge)">
        <path d={`M${C} ${C - 92} L${C + 11} ${C} L${C} ${C + 14} L${C - 11} ${C} Z`} fill="url(#kp-igne)" />
        <path d={`M${C} ${C - 92} L${C} ${C + 14} L${C - 11} ${C} Z`} fill="#000" opacity=".12" />
        <path d={`M${C} ${C + 14} L${C + 7} ${C + 52} L${C} ${C + 60} L${C - 7} ${C + 52} Z`} fill="#0d3f2c" stroke="#c9a646" strokeWidth="1" />
      </g>
      <circle cx={C} cy={C} r={16} fill="url(#kp-halka)" />
      <path d={`M${C + 5} ${C - 7} a8 8 0 1 0 0 14 a6.4 6.4 0 1 1 0 -14 Z`} fill="#0d3f2c" />
      <path d={`M${C} 4 l6 10 h-12 Z`} fill="#fff" opacity={head == null ? 0 : .9} />
    </svg>
    <div className="kible-durum">{head == null ? <>Kuzeyden saat yönünde <b>{deg.toFixed(0)}°</b></> : hizali ? <b>✓ Kıbleye dönüksünüz</b> : <>{Math.abs(fark!).toFixed(0)}° {fark! > 0 ? 'sağa' : 'sola'} dönün</>}</div>
    {head == null && <button className="kible-btn" onClick={start}>🧭 Pusulayı başlat</button>}
    {msg && <p className="kible-not">{msg}</p>}
    <p className="kible-not">Pusula yoksa kuzeyi bulun ve saat yönünde {deg.toFixed(0)}° dönün. Metal ve elektronik eşyalar pusulayı etkileyebilir.</p>
  </div>
}

function KabeIkon() {
  return <svg width="34" height="30" viewBox="0 0 34 30"><rect x="0" y="0" width="34" height="30" rx="7" fill="#f6dd8f" /><path d="M7 9 L17 6 L27 9 L27 24 L17 27 L7 24 Z" fill="#111" /><path d="M7 11.5 L17 8.5 L27 11.5 L27 13.5 L17 10.5 L7 13.5 Z" fill="#c9a646" /><path d="M19 17 L23 16 L23 23 L19 24 Z" fill="#c9a646" /></svg>
}
