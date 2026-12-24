import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { hareketVar } from './gorunum'

/** Dolarak açılan ilerleme halkası (oran 0–1) */
export function Halka({ oran, boy = 132, children }: { oran: number; boy?: number; children?: ReactNode }) {
  const [o, setO] = useState(0)
  useEffect(() => { const z = setTimeout(() => setO(Math.min(1, Math.max(0, oran))), 60); return () => clearTimeout(z) }, [oran])
  const C = 2 * Math.PI * 54
  return <div className="halka" style={{ width: boy, height: boy }}>
    <svg viewBox="0 0 128 128" aria-hidden="true">
      <circle cx="64" cy="64" r="54" className="h-zemin" />
      <circle cx="64" cy="64" r="54" className="h-dolu" strokeDasharray={C} strokeDashoffset={C * (1 - o)} transform="rotate(-90 64 64)" style={{ opacity: o ? 1 : 0 }} />
    </svg>
    <div className="halka-ic">{children}</div>
  </div>
}

const RENK = ['#e2c071', '#c9a646', '#f3e3b5', '#3aa877', '#ffffff']
/** Bir kez süzülüp kaybolan altın yıldızlar; dokunmayı engellemez */
export function Yildizlar() {
  const l = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ x: Math.random() * 100, g: Math.random() * 1.1, s: 2.6 + Math.random() * 1.6, b: 10 + Math.random() * 14, r: RENK[i % RENK.length], k: Math.random() * 60 - 30 })), [])
  if (!hareketVar()) return null
  return <div className="yildiz-yagmuru" aria-hidden="true">{l.map((y, i) => <svg key={i} viewBox="0 0 24 24" width={y.b} height={y.b} style={{ left: y.x + '%', animationDelay: y.g + 's', animationDuration: y.s + 's', ['--kay' as string]: y.k + 'px' }}>
    <path d="M12 1l3 5.2 5.8-1.5L19.300 10.500 23 12l-3.700 1.500 1.500 5.800L15 17.800 12 23l-3-5.200-5.800 1.500 1.500-5.800L1 12l3.700-1.500L3.200 4.700 9 6.200z" fill={y.r} />
  </svg>)}</div>
}

/** Hatim bitince açılan kutlama kartı */
export function HatimKutlama({ kapat, children }: { kapat: () => void; children?: ReactNode }) {
  return <>
    <div className="karsilama-arka" onClick={kapat}>
      <div className="karsilama kutlama-kart" role="dialog" aria-modal="true" aria-label="Hatim tamamlandı" onClick={e => e.stopPropagation()}>
        <Halka oran={1} boy={120}><b style={{ fontSize: '1.5rem' }}>604</b><small>sayfa</small></Halka>
        <h2>Hatminiz tamamlandı</h2>
        <p>Allah kabul etsin. Kur'an-ı Kerim'i baştan sona okudunuz.</p>
        <div className="row">{children}<button type="button" onClick={kapat}>Kapat</button></div>
      </div>
    </div>
    <Yildizlar />
  </>
}
