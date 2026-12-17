import { useEffect, useRef } from 'react'
import { ADIM, midiHz, notaAdi, type Ezgi } from './perde'

export type SenNokta = { t: number; m: number }   // t: ayet içindeki saniye, m: MIDI (aktarılmış)
type Props = {
  ezgi: Ezgi | null
  kelimeler: string[]
  zaman: number[] | null          // kelime başlangıç/bitiş ms (düz dizi)
  simdi: () => number             // ayet içindeki geçerli saniye
  canli: boolean                  // çalarken her karede yeniden çiz
  sen?: { current: SenNokta[] }   // kullanıcının canlı çizgisi
  yukseklik?: number
  bilgi?: string                  // sağ üstte kısa yazı (ör. "Fâtiha 2")
}

const PPS = 120          // saniye başına piksel
const OYNATMA = 0.62     // oynatma çizgisinin soldan konumu (oran); sağ taraf geçmiş, sol taraf gelecek (Arapça yönü)

/** Kaydırmalı, nota ızgaralı ezgi çizimi (sağdan sola akar) */
export function EzgiCizim({ ezgi, kelimeler, zaman, simdi, canli, sen, yukseklik = 240, bilgi }: Props) {
  const cv = useRef<HTMLCanvasElement>(null)
  const surukle = useRef<{ x: number; t: number } | null>(null)
  const goz = useRef(0)            // durunca elle kaydırılan zaman
  const sonSimdi = useRef(0)
  const aralik = useRef<[number, number] | null>(null)

  useEffect(() => { goz.current = 0; aralik.current = null }, [ezgi])
  // yapışkan panel başlığın altında dursun diye başlık yüksekliğini CSS'e ver
  useEffect(() => {
    const ayarla = () => { const h = document.querySelector('header'); if (h) document.documentElement.style.setProperty('--hdr', h.getBoundingClientRect().height + 'px') }
    ayarla(); window.addEventListener('resize', ayarla); return () => window.removeEventListener('resize', ayarla)
  }, [])

  useEffect(() => {
    let id = 0, iptal = false
    const ciz = () => {
      const c = cv.current
      if (!c || iptal) return
      const dpr = window.devicePixelRatio || 1
      const W = c.parentElement!.clientWidth, H = yukseklik
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px' }
      const g = c.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      // arka plan
      const bg = g.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#0b2219'); bg.addColorStop(1, '#123a2d')
      g.fillStyle = bg; g.fillRect(0, 0, W, H)
      const t0 = canli ? simdi() : goz.current
      sonSimdi.current = t0
      const px = W * OYNATMA
      const x = (t: number) => px - (t - t0) * PPS
      const UST = 40, ALT = H - 10
      if (!ezgi) {
        g.fillStyle = '#9fc2b4'; g.font = '14px system-ui'; g.textAlign = 'center'
        g.fillText('Ezgi hazırlanıyor…', W / 2, H / 2)
        if (canli) id = requestAnimationFrame(ciz)
        return
      }
      // dikey aralık (ezgiye göre, yumuşak geçişli)
      if (!aralik.current) {
        const v = ezgi.st.filter(m => !isNaN(m)).sort((a, b) => a - b)
        const a = v.length ? v[Math.floor(v.length * 0.01)] : 55, b = v.length ? v[Math.floor(v.length * 0.99)] : 65
        const orta = (a + b) / 2, yari = Math.max(5, (b - a) / 2 + 1.5)
        aralik.current = [orta - yari, orta + yari]
      }
      const [mAlt, mUst] = aralik.current
      const y = (m: number) => ALT - (m - mAlt) / (mUst - mAlt) * (ALT - UST)
      // nota ızgarası
      g.font = '10px system-ui'; g.textAlign = 'left'; g.textBaseline = 'middle'
      let sonEt = Infinity
      for (let m = Math.ceil(mAlt); m <= mUst; m++) {
        const ad = notaAdi(m), dogal = !ad.includes('♯')
        g.strokeStyle = dogal ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.05)'
        g.lineWidth = 1
        g.beginPath(); g.moveTo(0, y(m)); g.lineTo(W, y(m)); g.stroke()
        if (dogal && sonEt - y(m) >= 14) { sonEt = y(m); g.fillStyle = 'rgba(214,236,226,.55)'; g.fillText(`${ad} ${Math.round(midiHz(m))} Hz`, 4, y(m) - 6) }
      }
      // kelime bantları
      if (zaman) {
        g.textAlign = 'center'; g.textBaseline = 'top'
        for (let j = 0; j < kelimeler.length; j++) {
          const b = zaman[2 * j] / 1000, e = (zaman[2 * j + 1] || zaman[2 * j + 2] || zaman[2 * j] + 400) / 1000
          if (isNaN(b) || x(b) < -200 || x(e) > W + 200) continue
          const okunan = t0 >= b && t0 < e
          if (okunan) { g.fillStyle = 'rgba(232,196,104,.10)'; g.fillRect(x(e), UST - 6, x(b) - x(e), ALT - UST + 12) }
          g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(x(b), 30); g.lineTo(x(b), ALT); g.stroke()
          g.font = (okunan ? '24px' : '20px') + ' Hamdullah, "Traditional Arabic", serif'
          g.fillStyle = okunan ? '#f3d58a' : 'rgba(230,242,236,.8)'
          g.fillText(kelimeler[j], (x(b) + x(e)) / 2, 2)
        }
      }
      // hafızın çizgisi: renk perdeye göre (alçak yeşil → yüksek altın), dolgu kısımları soluk
      const i0 = Math.max(0, Math.floor((t0 - (W - px) / PPS) / ADIM) - 2)
      const i1 = Math.min(ezgi.st.length - 1, Math.ceil((t0 + px / PPS) / ADIM) + 2)
      g.lineCap = 'round'; g.lineJoin = 'round'
      const renk = (m: number) => { const o = Math.max(0, Math.min(1, (m - mAlt) / (mUst - mAlt))); return `hsl(${150 - o * 110}, 80%, ${55 + o * 10}%)` }
      let onceki = -1
      for (let i = i0; i <= i1; i++) {
        const m = ezgi.st[i]
        if (isNaN(m)) continue
        if (onceki >= 0) {
          const bosluk = i - onceki > 1
          g.strokeStyle = renk(m)
          g.globalAlpha = bosluk ? 0.35 : ezgi.dolgu[i] ? 0.5 : 1
          g.lineWidth = bosluk ? 1.5 : 3.2
          g.setLineDash(bosluk ? [3, 5] : [])
          g.shadowColor = renk(m); g.shadowBlur = bosluk ? 0 : 6
          g.beginPath(); g.moveTo(x(onceki * ADIM), y(ezgi.st[onceki])); g.lineTo(x(i * ADIM), y(m)); g.stroke()
        }
        onceki = i
      }
      g.globalAlpha = 1; g.setLineDash([]); g.shadowBlur = 0
      // kullanıcının çizgisi
      const s = sen?.current
      if (s && s.length > 1) {
        g.strokeStyle = '#ff8a5c'; g.lineWidth = 2.6; g.shadowColor = '#ff8a5c'; g.shadowBlur = 5
        g.beginPath(); let acik = false
        for (let k = 0; k < s.length; k++) {
          const p = s[k]
          if (isNaN(p.m) || (k && p.t - s[k - 1].t > 0.12)) { acik = false; if (isNaN(p.m)) continue }
          if (acik) g.lineTo(x(p.t), y(p.m)); else { g.moveTo(x(p.t), y(p.m)); acik = true }
        }
        g.stroke(); g.shadowBlur = 0
      }
      // işaretler (ne yapmalı)
      g.font = 'bold 11px system-ui'; g.textBaseline = 'middle'; g.textAlign = 'center'
      for (const is of ezgi.isaret) {
        const xx = x(is.t)
        if (xx < -60 || xx > W + 60) continue
        const iy = Math.round(is.t / ADIM)
        let m = ezgi.st[iy]
        for (let k = 1; isNaN(m) && k < 40; k++) m = ezgi.st[iy + k] ?? ezgi.st[iy - k]
        const yy = Math.max(UST + 8, Math.min(ALT - 8, (isNaN(m) ? (mAlt + mUst) / 2 : y(m)) - 20))
        const genis = g.measureText(is.metin).width + 12
        const RENK: Record<string, string> = { yuksel: '#f0b44c', alcal: '#5cc6e8', uzat: '#8fd18a', dalga: '#c79bf2', nefes: '#cfd8d3', zirve: '#ffd36b' }
        g.fillStyle = 'rgba(8,24,18,.82)'; g.strokeStyle = RENK[is.tip]; g.lineWidth = 1
        const rx = xx - genis / 2
        g.beginPath(); g.roundRect(rx, yy - 9, genis, 18, 9); g.fill(); g.stroke()
        if (is.sure && is.tip === 'uzat') { g.strokeStyle = RENK.uzat; g.globalAlpha = .5; g.beginPath(); g.moveTo(xx, yy + 10); g.lineTo(x(is.t + is.sure), yy + 10); g.stroke(); g.globalAlpha = 1 }
        g.fillStyle = RENK[is.tip]; g.fillText(is.metin, xx, yy)
      }
      // oynatma çizgisi ve geçerli nokta
      g.strokeStyle = 'rgba(243,213,138,.9)'; g.lineWidth = 2
      g.beginPath(); g.moveTo(px, 28); g.lineTo(px, H); g.stroke()
      const ii = Math.round(t0 / ADIM), mm = ezgi.st[ii]
      if (!isNaN(mm)) {
        g.fillStyle = '#fff3cf'; g.shadowColor = '#f3d58a'; g.shadowBlur = 14
        g.beginPath(); g.arc(px, y(mm), 6, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0
        g.fillStyle = 'rgba(255,243,207,.9)'; g.font = 'bold 11px system-ui'; g.textAlign = 'left'
        g.fillText(`${notaAdi(mm)} · ${Math.round(midiHz(mm))} Hz`, px + 9, Math.max(UST, y(mm) - 14))
      }
      if (bilgi) { g.font = '11px system-ui'; g.textAlign = 'right'; g.textBaseline = 'top'; g.fillStyle = 'rgba(214,236,226,.6)'; g.fillText(bilgi, W - 6, H - 16) }
      if (canli) id = requestAnimationFrame(ciz)
    }
    ciz()
    const yeniden = () => ciz()
    window.addEventListener('resize', yeniden)
    // durunca parmakla/fareyle kaydır
    const c = cv.current!
    const bas = (e: PointerEvent) => { if (canli) return; surukle.current = { x: e.clientX, t: goz.current }; c.setPointerCapture(e.pointerId) }
    const hareket = (e: PointerEvent) => { if (!surukle.current || !ezgi) return; goz.current = Math.max(0, Math.min(ezgi.sure, surukle.current.t + (e.clientX - surukle.current.x) / PPS)); ciz() }
    const bit = () => { surukle.current = null }
    c.addEventListener('pointerdown', bas); c.addEventListener('pointermove', hareket); c.addEventListener('pointerup', bit); c.addEventListener('pointercancel', bit)
    return () => { iptal = true; cancelAnimationFrame(id); window.removeEventListener('resize', yeniden); c.removeEventListener('pointerdown', bas); c.removeEventListener('pointermove', hareket); c.removeEventListener('pointerup', bit); c.removeEventListener('pointercancel', bit) }
  }, [ezgi, kelimeler, zaman, canli, yukseklik, bilgi]) // eslint-disable-line

  return <div className="ezgi-tuval"><canvas ref={cv} style={{ touchAction: canli ? 'auto' : 'pan-y' }} /></div>
}
