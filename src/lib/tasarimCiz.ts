// Ayet/hadis görselinin yazı yerleşimi: dengeli satırlar, başlık, süslü ayıraç ve kaynak
import type { Tema } from './tasarimTema'
import { yildiz8 } from './tasarimTema'
import { varak } from './tasarimYeni'
import { logoCiz, logoVar, type Alan, type Logo } from './tasarimLogo'
import { boyaliCiz, renkCoz, type Boya } from './tasarimRenk'
import { arTip, trTip, type ArYazi, type TrYazi, type YaziTipi } from './yaziTipleri'

export type YaziStili = TrYazi
export type Ayar = { ar: string; tr: string; src: string; baslik: string; fs: number; renk: string; hiza: CanvasTextAlign; yazi: YaziStili; arYazi: ArYazi; kalin: boolean; img: HTMLImageElement | null; karart: number; zemin: boolean; logo?: Logo; boya?: Boya; /** yazının elle kaydırılması, görselin oranı olarak */ kay?: { x: number; y: number } | null }
/** kucuk: yazı okunmayacak kadar küçüldü. fs: yazının sığan gerçek boyu, ayardaki ölçüyle. logo, yazi: kapladıkları alanlar */
export type Sonuc = { kucuk: boolean; fs: number; logo: Alan | null; yazi: Alan }
const aile = (t: YaziTipi, f: number, kalin: boolean, yedek: string) => `${kalin ? t.kalin : t.ince} ${f * t.olcek}px '${t.aile}', ${yedek}`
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

/** Türkçede “fi” bitişince i harfinin noktası kaybolur; sıfırdan farklı harf aralığı bitişmeyi kapatır */
const bitisme = (c: CanvasRenderingContext2D) => { c.letterSpacing = '.01px' }
/** Logonun altında kalan zemin koyu mu */
function altiKoyu(c: CanvasRenderingContext2D, g: Logo, W: number, H: number, y: number, h: number) {
  const w = Math.round(W * .36), x = Math.round(g.xy ? Math.max(0, Math.min(W - w, g.xy.x * W - w / 2)) : g.yer.endsWith('sol') ? W * .05 : g.yer.endsWith('sag') ? W * .59 : W * .32), y0 = Math.max(0, Math.round(y)), h0 = Math.max(1, Math.min(H - y0, Math.round(h))), d = c.getImageData(x, y0, w, h0).data; let t = 0, n = 0
  for (let i = 0; i < d.length; i += 164) { t += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; n++ } return t / n < 140
}

/** Son çizilen büyük zemin saklanır: yazı değişince manzara baştan çizilmez */
let sonZemin: { k: string; cv: HTMLCanvasElement } | null = null
function zeminCiz(c: CanvasRenderingContext2D, T: Tema, W: number, H: number, ust: number, alt: number, boya?: Boya) {
  if (Math.min(W, H) < 600) { boyaliCiz(T, boya, c, W, H); return }
  const k = `${T.ad}|${W}x${H}|${ust}|${alt}|${boya?.z}|${boya?.d}|${boya?.t}|${boya?.g}`
  if (sonZemin?.k !== k) {
    const cv = document.createElement('canvas'), h = H - ust - alt; cv.width = W; cv.height = h; const x = cv.getContext('2d')!; boyaliCiz(T, boya, x, W, h)
    if (!ust && !alt) sonZemin = { k, cv }
    else {
      // Logo şeridi: üstte zeminin ilk satırı uzatılır, altta son satır düzse uzatılır, desenliyse ortalama rengi sürer
      const b = document.createElement('canvas'); b.width = W; b.height = H; const y = b.getContext('2d')!; y.drawImage(cv, 0, ust); if (ust) y.drawImage(cv, 0, 0, W, 1, 0, 0, W, ust + 1)
      if (alt) { const d = x.getImageData(0, h - 2, W, 1).data, t = [0, 0, 0]; let fark = 0; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) { t[j] += d[i + j]; if (i) fark = Math.max(fark, Math.abs(d[i + j] - d[i + j - 4])) }
        if (fark < 14) y.drawImage(cv, 0, h - 2, W, 1, 0, ust + h - 1, W, alt + 1); else { y.fillStyle = `rgb(${t.map(v => Math.round(v / W)).join()})`; y.fillRect(0, ust + h - 1, W, alt + 1) } }
      sonZemin = { k, cv: b }
    }
  }
  c.drawImage(sonZemin.cv, 0, 0)
}
/** Görseli tuvale çizer */
export function tasarimCiz(cv: HTMLCanvasElement, T: Tema, W: number, H: number, o: Ayar): Sonuc {
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')!, s = Math.min(W, H), k = s / 1080
  let kutu: [number, number, number, number]
  const lg = logoVar(o.logo) ? o.logo : null, kenar = s * .045
  /** logonun üst kenarı: elle taşındıysa oradan, değilse seçilen köşeden */
  const ustKenar = (h: number, xy?: { x: number; y: number } | null) => xy ? Math.max(0, Math.min(H - h, xy.y * H - h / 2)) : lg!.yer.startsWith('ust') ? kenar : H - kenar - h
  const lh = lg ? s * lg.boy : 0, ly = lg ? ustKenar(lh, lg.xy) : 0
  // Yazı, üst veya alt kenardaki logoya yer açar; ortaya bırakılan logo için yer açılmaz
  const rxy = lg?.bekle ? lg.bekle.xy : lg?.xy, rh = lg ? s * (lg.bekle?.boy ?? lg.boy) : 0, ry = lg ? ustKenar(rh, rxy) : 0, bolge = !lg ? '' : rxy ? rxy.y < .3 ? 'ust' : rxy.y > .7 ? 'alt' : '' : lg.yer.startsWith('ust') ? 'ust' : 'alt'
  const lPay = Math.min(H * .3, bolge === 'ust' ? ry + rh : bolge ? H - ry : 0), lUst = bolge === 'ust'
  const serit = bolge && !o.img && T.sahne && (T.sahne === 'iki' || T.sahne === bolge) ? Math.round(lPay + s * .03) : 0, sUst = lUst ? serit : 0, R = renkCoz(T, o.boya)
  if (o.img) {
    const r = Math.max(W / o.img.width, H / o.img.height); c.drawImage(o.img, (W - o.img.width * r) / 2, (H - o.img.height * r) / 2, o.img.width * r, o.img.height * r)
    const g = c.createRadialGradient(W / 2, H / 2, s * .1, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, `rgba(0,0,0,${o.karart})`); g.addColorStop(1, `rgba(0,0,0,${Math.min(.92, o.karart + .25)})`); c.fillStyle = g; c.fillRect(0, 0, W, H)
    kutu = [s * .085, s * .085, W - s * .085, H - s * .085]
  } else { zeminCiz(c, T, W, H, sUst, serit - sUst, o.boya); kutu = T.kutu ? T.kutu(W, H - serit) : [s * .12, s * .12, W - s * .12, H - s * .12]; kutu[1] += sUst; kutu[3] += sUst }
  const koyu = o.img ? true : R.koyu
  const cAr = o.renk || (o.img ? '#ffffff' : R.ar), cTr = o.renk || (o.img ? '#f4f1ea' : R.tr), vurgu = o.img ? o.boya?.v || '#e3c06f' : R.vurgu
  const panel = o.zemin ? (o.img ? 'rgba(0,0,0,.32)' : T.panel) : undefined
  const trT = trTip(o.yazi), arT = arTip(o.arYazi), trF = (f: number) => aile(trT, f, o.kalin, "Georgia, serif"), arF = (f: number) => aile(arT, f, o.kalin, "Hamdullah, serif")
  // Logo görselin kenar boşluğuna konur; yazı alanı yalnız gerçekten çakışan kadar kısalır, böylece yazı küçülmez
  let [l, t, r, b] = kutu
  const iki = T.iki && !o.img ? T.iki(W, H) : null
  const lKoyu = !!lg && altiKoyu(c, lg, W, H, ly, lh), lm = lg?.xy ? 0 : s * .06
  const logoAlan = lg ? logoCiz(c, lg, lm, W - lm, ly, lh, lKoyu, vurgu, lg.xy ? lg.xy.x * W : undefined) : null
  if (lUst) { t = Math.max(t, lPay + s * .03); if (iki) iki.ust[1] = Math.max(iki.ust[1], lPay + s * .025) } else if (bolge) { b = Math.min(b, H - lPay - s * .03); if (iki) iki.alt[3] = Math.min(iki.alt[3], H - lPay - s * .025) }
  const kx = (o.kay?.x || 0) * W, ky = (o.kay?.y || 0) * H; c.save(); c.translate(kx, ky)
  /** Sonucu hazırlar ve yazı kaydırmasını geri alır */
  const bitir = (f: number, x0: number, y0: number, x1: number, y1: number): Sonuc => { c.restore(); return { kucuk: f < 24 * k, fs: f / k / (iki ? 1.25 : 1.45), logo: logoAlan, yazi: { x: x0 + kx, y: y0 + ky, w: x1 - x0, h: y1 - y0 } } }
  const bw = r - l, bh = b - t
  const ic = panel ? s * .055 : 0, mw = bw - ic * 2
  const x = o.hiza === 'center' ? (l + r) / 2 : o.hiza === 'left' ? l + ic : r - ic
  const ar = o.ar.trim(), tr = trT.buyuk ? buyuk(savDuzelt(o.tr).trim()) : savDuzelt(o.tr).trim(), baslik = buyuk(o.baslik.trim()), kaynak = buyuk(o.src.trim())

  if (iki) {
    const { ust, alt } = iki, u = R.ustRenk || vurgu, mx = W / 2, bs = 30 * k
    let y0 = ust[1]; c.textBaseline = 'middle'
    if (baslik && ar) { etiket(c, baslik, mx, y0 + bs / 2, bs, u, 'center', ust[2] - ust[0], true); y0 += bs * 1.7 }
    const uy = ar || baslik, uFont = (f: number) => ar ? arF(f) : aile(trTip('sik'), f, true, 'Georgia, serif'), ls = ar ? 1.85 * (arT.satir || 1) : 1.35
    const A = sigdir(c, ar || o.baslik.trim(), o.fs * k * (ar ? 1.9 : 1.6), ust[2] - ust[0], ust[3] - y0, ls, uFont, 16 * k)
    if (uy) { c.font = uFont(A.f); c.textAlign = 'center'; c.fillStyle = o.renk || (R.altin ? varak(c, ust[0], ust[1], ust[2], ust[3]) : R.ar); if (ar) c.direction = 'rtl'; let y = y0 + (ust[3] - y0 - A.h) / 2; for (const s1 of A.l) { c.fillText(s1, mx, y + A.f * ls / 2); y += A.f * ls } c.direction = 'ltr' }
    const ks = kaynak ? 32 * k : 0, tf = trF, x = o.hiza === 'center' ? mx : o.hiza === 'left' ? alt[0] : alt[2]
    const M = sigdir(c, tr, o.fs * k * 1.25, alt[2] - alt[0], alt[3] - alt[1] - ks * 2.2, 1.5, tf, 13 * k)
    let y = alt[1] + (alt[3] - alt[1] - ks * 2.2 - M.h) / 2; c.font = tf(M.f); c.fillStyle = cTr; c.textAlign = o.hiza; for (const s1 of M.l) { c.fillText(s1, x, y + M.f * .75); y += M.f * 1.5 }
    if (kaynak) etiket(c, kaynak, x, alt[3] - ks * .6, ks, vurgu, o.hiza, alt[2] - alt[0], true)
    return bitir(M.f, Math.min(ust[0], alt[0]), ust[1], Math.max(ust[2], alt[2]), alt[3])
  }
  // En büyük yazıdan başlayıp alana sığana kadar küçült
  let f = o.fs * k * 1.45, arL: string[] = [], trL: string[] = [], arS = 0, lhA = 0, lhT = 0, basS = 0, srcS = 0, ayr = 0, basH = 0, kayH = 0, kayB = 0, top = 0
  // Yer daralınca önce satır araları ve boşluklar sıkışır, yazı en son küçülür
  dis: for (let i = 0; i < 80; i++) {
    arS = f * 1.32; basS = Math.max(f * .34, 22 * k); srcS = Math.max(f * .38, 24 * k)
    c.letterSpacing = '0px'; c.font = arF(arS); arL = ar ? dengeli(c, ar, mw) : []
    bitisme(c); c.font = trF(f); trL = tr ? dengeli(c, tr, Math.min(mw, f * 24)) : []; c.letterSpacing = '0px'
    for (const q of [1, .5, 0]) {
      lhA = arS * (1.6 + .28 * q) * (arT.satir || 1); lhT = f * (1.32 + .2 * q); ayr = arL.length && trL.length ? f * (1 + .7 * q) : 0
      basH = baslik ? basS + f * (.6 + .6 * q) : 0; if (T.tirnak && !o.img) basH += f * 1.5
      kayB = f * (.55 + .5 * q); kayH = kaynak ? kayB + srcS : 0
      top = basH + arL.length * lhA + ayr + trL.length * lhT + kayH
      if (top <= bh - ic * 2) break dis
    }
    if (f < 14 * k) break
    f *= .955
  }
  let y = t + (bh - top) / 2
  const sabit = !!T.sabit && !o.img && !kx && !ky, orta = t + basH + (bh - top) * .42

  if (panel) {
    const pw = bw, py = y - ic, ph = top + ic * 2
    c.save(); c.fillStyle = panel; yuvarlak(c, l, py, pw, ph, s * .03); c.fill(); c.restore()
  }
  c.textBaseline = 'middle'
  const golge = () => { if (koyu) { c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = f * .3; c.shadowOffsetY = f * .04 } }
  const golgesiz = () => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0 }

  if (baslik) { golgesiz(); etiket(c, baslik, x, (sabit ? t : y) + basS / 2, basS, vurgu, o.hiza, mw, true) }
  y = sabit ? orta : y + basH
  if (T.tirnak && !o.img) { golgesiz(); c.save(); c.globalAlpha = .9; c.fillStyle = vurgu; c.font = `700 ${f * 3.4}px Georgia, 'Noto Serif', serif`; c.textAlign = o.hiza; c.textBaseline = 'alphabetic'; c.fillText('\u201C', x, y + f * 1.15); c.restore() }
  golge()
  if (arL.length) { c.fillStyle = R.altin && !o.renk && !o.img ? varak(c, l, y, r, y + arL.length * lhA) : cAr; c.font = arF(arS); c.textAlign = o.hiza; c.direction = 'rtl'; for (const sat of arL) { c.fillText(sat, x, y + lhA / 2); y += lhA } c.direction = 'ltr' }
  if (ayr) { golgesiz(); ayirac(c, x, y + ayr / 2, f, vurgu, o.hiza); golge(); y += ayr }
  if (trL.length) { c.fillStyle = cTr; bitisme(c); c.font = trF(f); c.textAlign = o.hiza; for (const sat of trL) { c.fillText(sat, x, y + lhT / 2); y += lhT } c.letterSpacing = '0px' }
  if (kaynak) { golgesiz(); y = sabit ? b - srcS : y + kayB; etiket(c, kaynak, x, y + srcS / 2, srcS, vurgu, o.hiza, mw, true) }
  golgesiz()
  // Yazının gerçekte kapladığı genişlik: en uzun satır, başlık veya kaynak
  let en = 0; const olc = (m: string, font: string, ek = 0) => { c.font = font; c.letterSpacing = ek + 'px'; en = Math.max(en, c.measureText(m).width); c.letterSpacing = '0px' }
  for (const a of arL) olc(a, arF(arS)); for (const a of trL) olc(a, trF(f)); if (baslik) olc(baslik, `600 ${basS}px ${UI_FONT}`, basS * .2); if (kaynak) olc(kaynak, `600 ${srcS}px ${UI_FONT}`, srcS * .2)
  en = Math.min(mw, en) + ic * 2; const x0 = o.hiza === 'center' ? (l + r - en) / 2 : o.hiza === 'left' ? l : r - en, yUst = sabit ? t : t + (bh - top) / 2 - ic, yAlt = sabit ? b : yUst + top + ic * 2
  return bitir(f, x0, yUst, x0 + en, yAlt)
}
