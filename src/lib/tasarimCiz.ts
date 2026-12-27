// Ayet/hadis görselinin yazı yerleşimi: dengeli satırlar, başlık, süslü ayıraç ve kaynak
import type { Tema } from './tasarimTema'
import { yildiz8 } from './tasarimTema'
import { varak } from './tasarimYeni'
import { logoCiz, logoVar, type Logo } from './tasarimLogo'

export type YaziStili = 'klasik' | 'modern'
export type Ayar = { ar: string; tr: string; src: string; baslik: string; fs: number; renk: string; hiza: CanvasTextAlign; yazi: YaziStili; img: HTMLImageElement | null; karart: number; zemin: boolean; logo?: Logo }
export const TR_FONT: Record<YaziStili, string> = { klasik: "'Noto Serif', Georgia, 'Times New Roman', serif", modern: 'Inter, system-ui, sans-serif' }
const AR_FONT = "Hamdullah, 'Traditional Arabic', 'Noto Naskh Arabic', serif"
const UI_FONT = 'Inter, system-ui, sans-serif'

function sar(c: CanvasRenderingContext2D, metin: string, maxW: number) {
  const satir: string[] = []
  for (const para of metin.split('\n')) {
    let s = ''
    for (const w of para.split(/\s+/).filter(Boolean)) { const t = s ? s + ' ' + w : w; if (c.measureText(t).width > maxW && s) { satir.push(s); s = w } else s = t }
    satir.push(s)
  }
  return satir
}
/** Satır sayısını artırmadan en dar genişliği bulur: satırlar eşit uzunlukta olur, son satırda tek kelime kalmaz */
function dengeli(c: CanvasRenderingContext2D, metin: string, maxW: number) {
  const ilk = sar(c, metin, maxW)
  if (ilk.length < 2) return ilk
  let alt = maxW * .4, ust = maxW
  for (let i = 0; i < 16; i++) { const o = (alt + ust) / 2; if (sar(c, metin, o).length <= ilk.length) ust = o; else alt = o }
  return sar(c, metin, ust)
}
const buyuk = (s: string) => s.toLocaleUpperCase('tr-TR')
/** Hadis metinlerindeki ﷺ işareti her yazı tipinde çıkmadığı için (s.a.v.) yazılır */
export const savDuzelt = (s: string) => s.replace(/\(\s*ﷺ\s*\)/g, '(s.a.v.)').replace(/ﷺ/g, '(s.a.v.)')

function cizgi(c: CanvasRenderingContext2D, x0: number, x1: number, y: number, renk: string, kalin: number, solaSonuk: boolean) {
  const g = c.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, solaSonuk ? renk + '00' : renk); g.addColorStop(1, solaSonuk ? renk : renk + '00')
  c.strokeStyle = g; c.lineWidth = kalin; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke()
}
/** Ortada sekiz köşeli yıldız, iki yana incelen çizgiler */
function ayirac(c: CanvasRenderingContext2D, x: number, y: number, f: number, renk: string, hiza: CanvasTextAlign) {
  const r = f * .2, L = f * 2.6, k = Math.max(1.5, f * .035)
  c.save(); c.shadowColor = 'transparent'
  if (hiza === 'center') { cizgi(c, x - r * 1.8 - L, x - r * 1.8, y, renk, k, true); cizgi(c, x + r * 1.8, x + r * 1.8 + L, y, renk, k, false); yildiz8(c, x, y, r, renk); for (const d of [-1, 1]) { c.fillStyle = renk; c.beginPath(); c.arc(x + d * r * 1.8, y, k * 1.3, 0, Math.PI * 2); c.fill() } }
  else if (hiza === 'left') { yildiz8(c, x + r, y, r, renk); cizgi(c, x + r * 2.6, x + r * 2.6 + L * 1.4, y, renk, k, false) }
  else { yildiz8(c, x - r, y, r, renk); cizgi(c, x - r * 2.6 - L * 1.4, x - r * 2.6, y, renk, k, true) }
  c.restore()
}
function yuvarlak(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
}
/** Harf aralıklı küçük başlık/kaynak satırı; ortalıysa iki yanına ince çizgi çekilir */
function etiket(c: CanvasRenderingContext2D, metin: string, x: number, y: number, boy: number, renk: string, hiza: CanvasTextAlign, maxW: number, yanCizgi: boolean) {
  let b = boy
  c.font = `600 ${b}px ${UI_FONT}`; c.letterSpacing = `${b * .2}px`
  while (c.measureText(metin).width > maxW && b > 8) { b *= .93; c.font = `600 ${b}px ${UI_FONT}`; c.letterSpacing = `${b * .2}px` }
  const w = c.measureText(metin).width
  c.fillStyle = renk; c.textAlign = hiza
  // harf aralığı son harften sonra da boşluk bırakır; ortalamada bunu dengeler
  c.fillText(metin, hiza === 'center' ? x + b * .1 : x, y)
  c.letterSpacing = '0px'
  if (yanCizgi && hiza === 'center') { const g = b * 1.1, L = Math.min(b * 3.2, (maxW - w) / 2 - g); if (L > b) { c.save(); c.shadowColor = 'transparent'; cizgi(c, x - w / 2 - g - L, x - w / 2 - g, y, renk, Math.max(1.2, b * .07), true); cizgi(c, x + w / 2 + g, x + w / 2 + g + L, y, renk, Math.max(1.2, b * .07), false); c.restore() } }
}

/** Metni verilen alana sığan en büyük boyda, dengeli satırlarla böler */
function sigdir(c: CanvasRenderingContext2D, metin: string, f0: number, w: number, h: number, satir: number, font: (f: number) => string, enAz: number) {
  let f = f0, l: string[] = []
  for (let i = 0; i < 80; i++) { c.font = font(f); l = dengeli(c, metin, w); if (l.length * f * satir <= h || f < enAz) break; f *= .955 }
  return { f, l, h: l.length * f * satir }
}

/** Görseli tuvale çizer. kucuk: yazı okunmayacak kadar küçüldüyse true */
export function tasarimCiz(cv: HTMLCanvasElement, T: Tema, W: number, H: number, o: Ayar): { kucuk: boolean } {
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')!, s = Math.min(W, H), k = s / 1080
  let kutu: [number, number, number, number]
  if (o.img) {
    const r = Math.max(W / o.img.width, H / o.img.height); c.drawImage(o.img, (W - o.img.width * r) / 2, (H - o.img.height * r) / 2, o.img.width * r, o.img.height * r)
    const g = c.createRadialGradient(W / 2, H / 2, s * .1, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, `rgba(0,0,0,${o.karart})`); g.addColorStop(1, `rgba(0,0,0,${Math.min(.92, o.karart + .25)})`); c.fillStyle = g; c.fillRect(0, 0, W, H)
    const m = s * .035; c.strokeStyle = '#e3c06f'; c.lineWidth = s * .004; c.strokeRect(m, m, W - 2 * m, H - 2 * m)
    kutu = [s * .11, s * .11, W - s * .11, H - s * .11]
  } else { T.ciz(c, W, H); kutu = T.kutu ? T.kutu(W, H) : [s * .12, s * .12, W - s * .12, H - s * .12] }
  const koyu = o.img ? true : T.koyu
  const cAr = o.renk || (o.img ? '#ffffff' : T.ar), cTr = o.renk || (o.img ? '#f4f1ea' : T.tr), vurgu = o.img ? '#e3c06f' : T.kaynak
  const panel = o.zemin ? (o.img ? 'rgba(0,0,0,.32)' : T.panel) : undefined
  // Logo için yazı alanının üstünden veya altından bir şerit ayrılır; yazı logonun üstüne hiç binmez
  const lg = logoVar(o.logo) ? o.logo : null, lUst = !!lg && lg.yer.startsWith('ust'), lh = lg ? s * lg.boy : 0, serit = lg ? lh + s * .045 : 0
  let [l, t, r, b] = kutu
  if (lg && !panel && !(T.iki && !o.img)) { logoCiz(c, lg, l, r, lUst ? t : b - lh, lh, koyu, vurgu); if (lUst) t += serit; else b -= serit }
  const bw = r - l, bh = b - t - (panel ? serit : 0)
  const ic = panel ? s * .055 : 0, mw = bw - ic * 2
  const x = o.hiza === 'center' ? (l + r) / 2 : o.hiza === 'left' ? l + ic : r - ic
  const ar = o.ar.trim(), tr = savDuzelt(o.tr).trim(), baslik = buyuk(o.baslik.trim()), kaynak = buyuk(o.src.trim())

  if (T.iki && !o.img) {
    const { ust, alt } = T.iki(W, H), u = T.ustRenk || vurgu, mx = W / 2, bs = 30 * k
    if (lg) { const a = lUst ? ust : alt; logoCiz(c, lg, a[0], a[2], lUst ? a[1] : a[3] - lh, lh, lUst || T.koyu, lUst ? u : vurgu); if (lUst) a[1] += serit; else a[3] -= serit }
    let y0 = ust[1]; c.textBaseline = 'middle'
    if (baslik && ar) { etiket(c, baslik, mx, y0 + bs / 2, bs, u, 'center', ust[2] - ust[0], true); y0 += bs * 1.7 }
    const uy = ar || baslik, uFont = (f: number) => ar ? `${f}px ${AR_FONT}` : `600 ${f}px ${TR_FONT.klasik}`, ls = ar ? 1.85 : 1.35
    const A = sigdir(c, ar || o.baslik.trim(), o.fs * k * (ar ? 1.9 : 1.6), ust[2] - ust[0], ust[3] - y0, ls, uFont, 16 * k)
    if (uy) { c.font = uFont(A.f); c.textAlign = 'center'; c.fillStyle = o.renk || (T.altin ? varak(c, ust[0], ust[1], ust[2], ust[3]) : T.ar); if (ar) c.direction = 'rtl'; let y = y0 + (ust[3] - y0 - A.h) / 2; for (const s1 of A.l) { c.fillText(s1, mx, y + A.f * ls / 2); y += A.f * ls } c.direction = 'ltr' }
    const ks = kaynak ? 32 * k : 0, tf = (f: number) => `${f}px ${TR_FONT[o.yazi]}`, x = o.hiza === 'center' ? mx : o.hiza === 'left' ? alt[0] : alt[2]
    const M = sigdir(c, tr, o.fs * k * 1.25, alt[2] - alt[0], alt[3] - alt[1] - ks * 2.2, 1.5, tf, 13 * k)
    let y = alt[1] + (alt[3] - alt[1] - ks * 2.2 - M.h) / 2; c.font = tf(M.f); c.fillStyle = cTr; c.textAlign = o.hiza; for (const s1 of M.l) { c.fillText(s1, x, y + M.f * .75); y += M.f * 1.5 }
    if (kaynak) etiket(c, kaynak, x, alt[3] - ks * .6, ks, vurgu, o.hiza, alt[2] - alt[0], true)
    return { kucuk: M.f < 24 * k }
  }
  // En büyük yazıdan başlayıp alana sığana kadar küçült
  let f = o.fs * k * 1.45, arL: string[] = [], trL: string[] = [], arS = 0, lhA = 0, lhT = 0, basS = 0, srcS = 0, ayr = 0, basH = 0, kayH = 0, top = 0
  for (let i = 0; i < 80; i++) {
    arS = f * 1.32; lhA = arS * 1.9; lhT = f * 1.52; basS = Math.max(f * .36, 22 * k); srcS = Math.max(f * .4, 24 * k)
    c.font = `${arS}px ${AR_FONT}`; arL = ar ? dengeli(c, ar, mw) : []
    c.font = `${f}px ${TR_FONT[o.yazi]}`; trL = tr ? dengeli(c, tr, Math.min(mw, f * 24)) : []
    ayr = arL.length && trL.length ? f * 1.7 : 0
    basH = baslik ? basS + f * 1.25 : 0; if (T.tirnak && !o.img) basH += f * 1.5
    kayH = kaynak ? f * 1.05 + srcS : 0
    top = basH + arL.length * lhA + ayr + trL.length * lhT + kayH
    if (top <= bh - ic * 2 || f < 14 * k) break
    f *= .955
  }
  let y = t + (bh - top) / 2
  const sabit = !!T.sabit && !o.img, orta = t + basH + (bh - top) * .42

  if (panel) {
    const pw = bw, py = y - ic, ph = top + ic * 2 + serit
    c.save(); c.fillStyle = panel; yuvarlak(c, l, py, pw, ph, s * .03); c.fill()
    c.strokeStyle = vurgu; c.globalAlpha = .55; c.lineWidth = Math.max(1.5, s * .002); yuvarlak(c, l + s * .012, py + s * .012, pw - s * .024, ph - s * .024, s * .022); c.stroke(); c.restore()
    if (lg) { logoCiz(c, lg, l + ic, r - ic, lUst ? y : y + top + serit - lh, lh, koyu, vurgu); if (lUst) y += serit }
  }
  c.textBaseline = 'middle'
  const golge = () => { if (koyu) { c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = f * .3; c.shadowOffsetY = f * .04 } }
  const golgesiz = () => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0 }

  if (baslik) { golgesiz(); etiket(c, baslik, x, (sabit ? t : y) + basS / 2, basS, vurgu, o.hiza, mw, true) }
  y = sabit ? orta : y + basH
  if (T.tirnak && !o.img) { golgesiz(); c.save(); c.globalAlpha = .9; c.fillStyle = vurgu; c.font = `700 ${f * 3.4}px Georgia, 'Noto Serif', serif`; c.textAlign = o.hiza; c.textBaseline = 'alphabetic'; c.fillText('\u201C', x, y + f * 1.15); c.restore() }
  golge()
  if (arL.length) { c.fillStyle = T.altin && !o.renk && !o.img ? varak(c, l, y, r, y + arL.length * lhA) : cAr; c.font = `${arS}px ${AR_FONT}`; c.textAlign = o.hiza; c.direction = 'rtl'; for (const sat of arL) { c.fillText(sat, x, y + lhA / 2); y += lhA } c.direction = 'ltr' }
  if (ayr) { golgesiz(); ayirac(c, x, y + ayr / 2, f, vurgu, o.hiza); golge(); y += ayr }
  if (trL.length) { c.fillStyle = cTr; c.font = `${f}px ${TR_FONT[o.yazi]}`; c.textAlign = o.hiza; for (const sat of trL) { c.fillText(sat, x, y + lhT / 2); y += lhT } }
  if (kaynak) { golgesiz(); y = sabit ? b - srcS : y + f * 1.05; etiket(c, kaynak, x, y + srcS / 2, srcS, vurgu, o.hiza, mw, true) }
  golgesiz()
  return { kucuk: f < 24 * k }
}
