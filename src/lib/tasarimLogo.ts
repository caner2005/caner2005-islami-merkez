// Tasarımcıdaki isteğe bağlı logo alanı
export const LOGO_YER = { 'ust-orta': 'Üst orta', 'ust-sol': 'Üst sol', 'ust-sag': 'Üst sağ', 'alt-orta': 'Alt orta', 'alt-sol': 'Alt sol', 'alt-sag': 'Alt sağ' } as const
export const LOGO_RENK = { asil: 'Kendi rengi', beyaz: 'Beyaz', altin: 'Altın', koyu: 'Koyu', zemin: 'Beyaz zemin üstünde' } as const
export type LogoYer = keyof typeof LOGO_YER
export type LogoRenk = keyof typeof LOGO_RENK
/** taslak: logo henüz seçilmediyse yeri kesik çizgiyle gösterilir; indirilen görselde boş kalır */
export type Logo = { img: HTMLCanvasElement | null; yazi: string; yer: LogoYer; boy: number; renk: LogoRenk; taslak: boolean; bos?: boolean
  /** elle taşındıysa ortasının yeri (0–1) */ xy?: { x: number; y: number } | null
  /** sürüklerken yazı yerinden oynamasın diye, yer ayırmada kullanılan önceki değerler */ bekle?: { boy: number; xy: { x: number; y: number } | null } }
/** Tuval üstünde bir alan, piksel */
export type Alan = { x: number; y: number; w: number; h: number }

/** Seçilen dosyayı küçültür; cihazda saklanabilecek boyda PNG döndürür */
export function logoOku(f: File): Promise<string> {
  return new Promise((ok, hata) => {
    const i = new Image(), u = URL.createObjectURL(f)
    i.onerror = () => { URL.revokeObjectURL(u); hata(new Error('Bu dosya açılamadı. PNG veya JPG seçin.')) }
    i.onload = () => {
      URL.revokeObjectURL(u); const w0 = i.width || 480, h0 = i.height || 480, r = Math.min(1, 480 / Math.max(w0, h0)), c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(w0 * r)); c.height = Math.max(1, Math.round(h0 * r)); const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/png'))
    }
    i.src = u
  })
}
/** Logoyu çizime hazırlar: istenirse kenardan başlayan beyaz zemini siler, boş kenarları kırpar. dolu: arka planı saydam değil */
export function logoHazirla(url: string, zeminSil: boolean): Promise<{ img: HTMLCanvasElement; dolu: boolean }> {
  return new Promise((ok, hata) => {
    const i = new Image(); i.onerror = hata
    i.onload = () => {
      const w = i.width, h = i.height, c = document.createElement('canvas'); c.width = w; c.height = h
      const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(i, 0, 0); const v = x.getImageData(0, 0, w, h), d = v.data
      const dolu = [0, w - 1, (h - 1) * w, h * w - 1].every(p => d[p * 4 + 3] > 240)
      if (dolu && zeminSil) {
        const gor = new Uint8Array(w * h), y: number[] = []
        const ekle = (p: number) => { if (!gor[p] && Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) > 222) { gor[p] = 1; y.push(p) } }
        for (let a = 0; a < w; a++) { ekle(a); ekle((h - 1) * w + a) } for (let a = 0; a < h; a++) { ekle(a * w); ekle(a * w + w - 1) }
        while (y.length) { const p = y.pop()!, a = p % w; d[p * 4 + 3] = 0; if (a) ekle(p - 1); if (a < w - 1) ekle(p + 1); if (p >= w) ekle(p - w); if (p < w * (h - 1)) ekle(p + w) }
      }
      let l = w, t = h, r = -1, b = -1
      for (let p = 0; p < w * h; p++) if (d[p * 4 + 3] > 12) { const a = p % w, e = (p - a) / w; if (a < l) l = a; if (a > r) r = a; if (e < t) t = e; if (e > b) b = e }
      if (r < 0) { l = t = 0; r = w - 1; b = h - 1 }
      const s = document.createElement('canvas'); s.width = r - l + 1; s.height = b - t + 1; x.putImageData(v, 0, 0); s.getContext('2d')!.drawImage(c, -l, -t); ok({ img: s, dolu })
    }
    i.src = url
  })
}

const FONT = 'Inter, system-ui, sans-serif'
export const logoVar = (g?: Logo): g is Logo => !!g && !!(g.img || g.yazi.trim() || g.taslak)
/** Logoyu (l..r arasında, üst kenarı y, yüksekliği h) çizer. ox: elle taşındıysa ortasının x yeri. Kapladığı alanı döndürür */
export function logoCiz(c: CanvasRenderingContext2D, g: Logo, l: number, r: number, y: number, h: number, koyu: boolean, vurgu: string, ox?: number): Alan {
  const yazi = g.yazi.trim(), renk = g.renk === 'beyaz' ? '#ffffff' : g.renk === 'altin' ? '#d9b45a' : g.renk === 'koyu' ? '#1c2420' : ''
  const W = r - l, p = g.renk === 'zemin' ? h * .12 : 0; let lh = h - p * 2, lw = 0
  if (g.img) { lw = g.img.width / g.img.height * lh; const enCok = W * (yazi ? .5 : .75); if (lw > enCok) { lh *= enCok / lw; lw = enCok } } else if (g.taslak && !yazi) lw = Math.min(W, h * 2.1)
  let f = h * (g.img ? .3 : .38); c.font = `600 ${f}px ${FONT}`; const ara = lw && yazi ? h * .2 : 0; let tw = yazi ? c.measureText(yazi).width : 0
  const yer = W - lw - ara - p * 2; if (tw > yer) { f *= yer / tw; tw = yer }
  const gen = lw + ara + tw + p * 2, x = ox !== undefined ? Math.max(l, Math.min(r - gen, ox - gen / 2)) : g.yer.endsWith('sol') ? l : g.yer.endsWith('sag') ? r - gen : (l + r - gen) / 2, oy = y + h / 2
  // Manzaranın üstüne gelse de seçilsin diye arkasına yumuşak gölge verilir
  c.save(); c.shadowColor = p ? 'transparent' : koyu ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.75)'; c.shadowBlur = h * .16
  if (p && (g.img || yazi)) { const q = h * .16; c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + gen, y, x + gen, y + h, q); c.arcTo(x + gen, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + gen, y, q); c.fill() }
  if (g.img) {
    let k: CanvasImageSource = g.img
    if (renk) { const b = document.createElement('canvas'); b.width = g.img.width; b.height = g.img.height; const z = b.getContext('2d')!; z.drawImage(g.img, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = renk; z.fillRect(0, 0, b.width, b.height); k = b }
    c.imageSmoothingQuality = 'high'; c.drawImage(k, x + p, oy - lh / 2, lw, lh)
  } else if (lw && !g.bos) {
    c.strokeStyle = c.fillStyle = vurgu; c.lineWidth = Math.max(1.5, h * .02); c.setLineDash([h * .09, h * .07]); c.strokeRect(x, y, lw, h); c.font = `600 ${h * .26}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOGO', x + lw / 2, oy)
  }
  if (yazi) { c.font = `600 ${f}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = p ? '#1c2420' : renk || (koyu ? '#ffffff' : '#26302b'); c.fillText(yazi, x + p + lw + ara, oy) }
  c.restore(); return { x, y, w: gen, h }
}
