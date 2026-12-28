import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import type { Alan } from './tasarimLogo'

export type Parca = 'logo' | 'yazi'
type Olay = {
  secili: Parca | null; sec: (p: Parca | null) => void
  basla: (p: Parca) => void
  /** dx, dy: başlangıçtan beri alınan yol, görselin oranı olarak */ tasi: (p: Parca, dx: number, dy: number) => void
  /** oran: başlangıçtaki boyun kaç katı */ boyla: (p: Parca, oran: number) => void
  bitir: () => void
}
const AD: Record<Parca, string> = { logo: 'Logo', yazi: 'Yazı' }
/** Önizlemenin üstünde logo ve yazıyı tutup taşımaya, köşesinden büyütmeye yarayan kutular. Tuvale çizilmez, indirilen görselde görünmez. */
export function TasarimKatman({ alanlar, W, H, kilavuz, ...o }: Olay & { alanlar: Partial<Record<Parca, Alan | null>>; W: number; H: number; kilavuz: { x: boolean; y: boolean } }) {
  const kap = useRef<HTMLDivElement>(null), is = useRef<{ p: Parca; id: number; x: number; y: number; w: number; h: number; mx: number; my: number; boy: number } | null>(null)
  const bas = (e: PointerEvent, p: Parca, boy: boolean) => {
    if (is.current || e.button) return
    // Dokunmatik ekranda yazı önce seçilir, sonra taşınır; seçili değilken parmak sayfayı kaydırabilsin
    if (e.pointerType !== 'mouse' && p === 'yazi' && o.secili !== 'yazi') return
    const k = kap.current!.getBoundingClientRect(), a = alanlar[p]!, mx = k.left + (a.x + a.w / 2) / W * k.width, my = k.top + (a.y + a.h / 2) / H * k.height
    e.preventDefault(); e.stopPropagation(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    is.current = { p, id: e.pointerId, x: e.clientX, y: e.clientY, w: k.width, h: k.height, mx, my, boy: boy ? Math.max(12, Math.hypot(e.clientX - mx, e.clientY - my)) : 0 }; o.sec(p); o.basla(p)
  }
  const git = (e: PointerEvent) => {
    const s = is.current; if (!s || s.id !== e.pointerId) return
    if (s.boy) o.boyla(s.p, Math.hypot(e.clientX - s.mx, e.clientY - s.my) / s.boy); else if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 2) o.tasi(s.p, (e.clientX - s.x) / s.w, (e.clientY - s.y) / s.h)
  }
  const birak = (e: PointerEvent) => { if (is.current?.id === e.pointerId) { is.current = null; o.bitir() } }
  const tus = (e: KeyboardEvent, p: Parca) => {
    const y = ({ ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] } as Record<string, [number, number]>)[e.key], b = e.key === '+' ? 1.06 : e.key === '-' ? .94 : 0
    if (e.key === 'Escape') { o.sec(null); return } if (!y && !b) return
    e.preventDefault(); o.sec(p); o.basla(p); if (y) o.tasi(p, ...y); else o.boyla(p, b); o.bitir()
  }
  return <div ref={kap} className="ts-katman" onPointerMove={git} onPointerUp={birak} onPointerCancel={birak} onClick={e => { if (e.target === e.currentTarget) o.sec(null) }}>
    {kilavuz.x && <i className="ts-kilavuz dikey" />}{kilavuz.y && <i className="ts-kilavuz yatay" />}
    {(['yazi', 'logo'] as Parca[]).map(p => { const a = alanlar[p]; return a && a.w > 0 && <div key={p} role="button" tabIndex={0} className={`ts-kutu ${p}${o.secili === p ? ' secili' : ''}`} aria-pressed={o.secili === p} aria-label={`${AD[p]}: sürükleyerek veya ok tuşlarıyla taşı, artı ve eksiyle boyunu değiştir`}
      style={{ left: a.x / W * 100 + '%', top: a.y / H * 100 + '%', width: a.w / W * 100 + '%', height: a.h / H * 100 + '%' }} onPointerDown={e => bas(e, p, false)} onClick={() => o.sec(p)} onKeyDown={e => tus(e, p)}>
      {o.secili === p && <><b>{AD[p]}</b><span className="ts-tutamac" onPointerDown={e => bas(e, p, true)} /></>}
    </div> })}
  </div>
}
