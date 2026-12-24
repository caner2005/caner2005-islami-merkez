import { useEffect, useRef } from 'react'
import { hareketVar } from './gorunum'

// 33 tane + 1 imame, halka hâlinde; üstteki boşluk parmağın tuttuğu yerdir
const YUVA = 34, BOSLUK = 15, ADIM = (360 - 2 * BOSLUK) / (YUVA - 1), R = 138, M = 170
/** n çekimden sonra ipin kaç yuva ilerlediği (her 33 tanede imame de geçer) */
const ilerleme = (n: number) => n ? n + Math.floor((n - 1) / 33) : 0
const mod = (a: number, b: number) => ((a % b) + b) % b

/** yuva 1–33: tane, 34: imame. x: ipin (ondalıklı) ilerlemesi */
function yer(yuva: number, x: number) {
  const d = mod(yuva - x, YUVA)
  const aci = d < 1 ? -BOSLUK + 2 * BOSLUK * d : BOSLUK + (d - 1) * ADIM
  const r = aci * Math.PI / 180
  return `translate(${(M + R * Math.sin(r)).toFixed(2)} ${(M - R * Math.cos(r)).toFixed(2)}) rotate(${aci.toFixed(2)})`
}

/** Dokundukça taneleri ipte kayan tesbih */
export function TesbihHalka({ n, hedef, cek }: { n: number; hedef: number; cek: () => void }) {
  const kap = useRef<SVGGElement>(null), x = useRef(ilerleme(n))
  useEffect(() => {
    const hedefX = ilerleme(n)
    const ciz = () => kap.current?.childNodes.forEach((g, i) => (g as SVGGElement).setAttribute('transform', yer(i + 1, x.current)))
    // sıfırlama gibi büyük atlamalarda ip boşuna dönmesin
    if (!hareketVar() || Math.abs(hedefX - x.current) > 12) { x.current = hedefX; ciz(); return }
    let raf = 0, once = performance.now()
    const kare = (t: number) => {
      const dt = Math.min(.05, (t - once) / 1000); once = t
      const fark = hedefX - x.current
      if (Math.abs(fark) < .004) { x.current = hedefX; ciz(); return }
      x.current += fark * (1 - Math.exp(-dt * 13)); ciz(); raf = requestAnimationFrame(kare)
    }
    raf = requestAnimationFrame(kare)
    return () => cancelAnimationFrame(raf)
  }, [n])
  const tur = n ? (n - 1) % 33 + 1 : 0
  return <button type="button" className="tesbih-halka" onClick={cek} aria-label={`Çek. Şu an ${n}`}>
    <svg viewBox="0 0 340 340" aria-hidden="true">
      <defs>
        <radialGradient id="tane" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#b98252" /><stop offset=".45" stopColor="#7b4a26" /><stop offset="1" stopColor="#3d2110" /></radialGradient>
        <radialGradient id="tane-c" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff0bf" /><stop offset=".45" stopColor="#dcb45a" /><stop offset="1" stopColor="#8f6a1c" /></radialGradient>
      </defs>
      <circle cx={M} cy={M} r="112" fill="var(--g2)" />
      <circle cx={M} cy={M} r="112" fill="none" stroke="var(--bd)" />
      <circle cx={M} cy={M} r={R} fill="none" stroke="#a8842f" strokeWidth="2.200" />
      <g ref={kap}>{Array.from({ length: YUVA }, (_, i) => <g key={i} transform={yer(i + 1, x.current)}>
        {i === 33
          ? <><path d="M-5 6h10l3-18a8 8 0 0 0-16 0z" fill="url(#tane-c)" stroke="#6e5116" strokeWidth=".8" /><path d="M-3-20h6l4-12h-14z" fill="#c9a646" /></>
          : <circle r="11" fill={i < tur ? 'url(#tane-c)' : 'url(#tane)'} />}
      </g>)}</g>
      <g key={n && n % 33 === 0 ? n : 0} className={n && n % 33 === 0 ? 'tesbih-vur' : ''}>
        <text x={M} y={M + 16} textAnchor="middle" className="tesbih-sayi">{n}</text>
      </g>
      <text x={M} y={M + 46} textAnchor="middle" className="tesbih-alt">{hedef ? `${n && n % hedef === 0 ? hedef : n % hedef} / ${hedef}` : 'hedefsiz'}</text>
      {n === 0 && <text x={M} y={M - 48} textAnchor="middle" className="tesbih-alt">Çekmek için dokunun</text>}
    </svg>
  </button>
}
