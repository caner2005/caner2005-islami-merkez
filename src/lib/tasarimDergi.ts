// Dergi sayfası havasındaki sade şablonlar: düz zemin, tek renk ince çizim. Zemin ve desen rengi kullanıcı tarafından değiştirilebilir.
import { yildiz8, type Tema } from './tasarimTema'
import { TAU, desen, doku, gul, isik, rasgele } from './tasarimYeni'
import { cami, hilal, pirilti } from './tasarimYeni2'
import { karis, koyuMu } from './tasarimRenk'
type Ctx = CanvasRenderingContext2D
type Kutu = [number, number, number, number]
type Boyali = NonNullable<Tema['boyali']>
const enCok = (a: number) => Math.max(0, Math.min(1, a))
const zeminle = (c: Ctx, W: number, H: number, z: string) => { c.fillStyle = z; c.fillRect(0, 0, W, H); isik(c, W * .3, H * .15, Math.max(W, H) * .8, karis(z, '#ffffff', .5), koyuMu(z) ? .1 : .45) }
const cizgiyle = (c: Ctx, renk: string, a: number, kalin: number, f: () => void) => { c.save(); c.strokeStyle = c.fillStyle = renk; c.globalAlpha = enCok(a); c.lineWidth = kalin; c.lineCap = c.lineJoin = 'round'; f(); c.restore() }

const koseGulu: Boyali = (c, W, H, z, d, g) => { const s = Math.min(W, H); zeminle(c, W, H, z); gul(c, W, 0, s * .52, d, enCok(.22 * g), s * .0026); gul(c, 0, H, s * .27, d, enCok(.2 * g), s * .0024); c.fillStyle = d; c.fillRect(0, H * .5 - s * .11, s * .016, s * .22) }
const yarimGul: Boyali = (c, W, H, z, d, g) => { const s = Math.min(W, H); zeminle(c, W, H, z); gul(c, W / 2, H, s * .6, d, enCok(.2 * g), s * .0026); gul(c, W / 2, H, s * .3, d, enCok(.16 * g), s * .0022); gul(c, W / 2, 0, s * .085, d, enCok(.26 * g), s * .0022) }
/** Solda boydan boya sekiz köşeli yıldızlı renk şeridi */
const serit: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H), w = s * .15, n = Math.round(H / w), a = H / n; zeminle(c, W, H, z); c.fillStyle = d; c.fillRect(0, 0, w, H); c.fillRect(w + s * .012, 0, s * .004, H)
  c.save(); c.beginPath(); c.rect(0, 0, w, H); c.clip(); c.globalAlpha = enCok(.62 * g)
  for (let i = 0; i < n; i++) { const y = (i + .5) * a; yildiz8(c, w / 2, y, w * .36, z, false, s * .0028); yildiz8(c, w / 2, y, w * .1, z); for (const x of [0, w]) yildiz8(c, x, y + a / 2, w * .2, z, false, s * .0024) } c.restore()
}
/** Köşeden açılan çeyrek mandala */
const mandala: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H), R = s * .78; zeminle(c, W, H, z); c.save(); c.translate(W, H)
  cizgiyle(c, d, .3 * g, s * .0025, () => { for (const [q, n, u] of [[1, 24, .8], [.76, 24, .76], [.54, 16, .7], [.34, 12, .6]] as [number, number, number][]) { const r = R * q, e = TAU / n / 2; c.beginPath(); c.arc(0, 0, r * u, 0, TAU); c.stroke()
    for (let i = 0; i < n; i++) { const t = i * TAU / n + (q < .8 && q > .5 ? e : 0), nok = (a: number, b: number) => [Math.cos(a) * b, Math.sin(a) * b] as const; for (const k of [1, .55]) { c.beginPath(); c.moveTo(...nok(t - e * k, r * u)); c.quadraticCurveTo(...nok(t - e * k * 1.05, r * (u + (1 - u) * .72)), ...nok(t, r * (k === 1 ? 1 : u + (1 - u) * .62))); c.quadraticCurveTo(...nok(t + e * k * 1.05, r * (u + (1 - u) * .72)), ...nok(t + e * k, r * u)); c.stroke() } c.beginPath(); c.arc(...nok(t + e, r * (u + (1 - u) * .8)), s * .004, 0, TAU); c.fill() } } }); c.restore()
}
/** Tek çizgi zeytin dalı */
const zeytin: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z)
  const dal = (x0: number, y0: number, boy: number, aci: number, egri: number, n: number, a: number) => { c.save(); c.translate(x0, y0); c.rotate(aci); const nok = (t: number) => [egri * boy * Math.sin(t * 1.7), -t * boy] as const
    cizgiyle(c, d, a * g, s * .0032, () => { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...nok(i / 40)); c.stroke()
      for (let i = 1; i <= n; i++) { const t = i / n * .97, [x, y] = nok(t), b = boy * .17 * (1.15 - t * .55), yon = i % 2 ? 1 : -1; c.save(); c.translate(x, y); c.rotate(yon * (i === n ? .1 : .95 - t * .3) + egri * .6); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(b * .26, -b * .5, 0, -b); c.quadraticCurveTo(-b * .26, -b * .5, 0, 0); c.save(); c.globalAlpha *= .28; c.fill(); c.restore(); c.stroke(); c.beginPath(); c.moveTo(0, -b * .08); c.lineTo(0, -b * .82); c.stroke(); c.restore()
        if (i % 3 === 0) { c.beginPath(); c.ellipse(x - yon * b * .3, y + b * .12, b * .1, b * .135, yon * .4, 0, TAU); c.fill() } } }); c.restore() }
  dal(W * .99, H * 1.03, s * .78, -.22, .1, 15, .42); dal(W * .72, H * 1.05, s * .42, -.62, .12, 10, .26)
}
/** Tek çizgi laleler */
const lale: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z)
  for (const [x, h, b, e, a] of [[.9, .36, .11, -.02, .38], [.77, .23, .09, .03, .26], [1.0, .2, .085, .02, .24], [.66, .12, .07, -.02, .2]]) { const X = W - (1 - x) * s, Y = H - h * s, B = b * s, k = e * s * 2
    cizgiyle(c, d, a * g, s * .003, () => { c.beginPath(); c.moveTo(X + k, H); c.quadraticCurveTo(X + k * .4, (Y + H) / 2, X, Y); c.stroke()
      const yaprak = () => { c.save(); c.globalAlpha *= .22; c.fill(); c.restore(); c.stroke() }
      for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + q * B * .66, Y - B * .05, X + q * B * .5, Y - B * .7, X + q * B * .56, Y - B * 1.18); c.bezierCurveTo(X + q * B * .28, Y - B * .92, X + q * B * .12, Y - B * .72, X + q * B * .05, Y - B * .5); yaprak() }
      c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X - B * .4, Y - B * .35, X - B * .22, Y - B * .9, X, Y - B * 1.32); c.bezierCurveTo(X + B * .22, Y - B * .9, X + B * .4, Y - B * .35, X, Y); yaprak()
      for (const q of [-1, 1]) { const y0 = H - s * .01, u = (H - Y) * (q > 0 ? .78 : .62); c.beginPath(); c.moveTo(X + k * .8, y0); c.bezierCurveTo(X + q * B * .9, y0 - u * .3, X + q * B * .95, y0 - u * .7, X + q * B * .72, y0 - u); c.bezierCurveTo(X + q * B * .45, y0 - u * .6, X + q * B * .2, y0 - u * .3, X + k * .8, y0); yaprak() } }) }
}
/** Suyun üstünde halkalanan ince çizgiler */
const dalga: Boyali = (c, W, H, z, d, g) => { const s = Math.min(W, H); zeminle(c, W, H, z); const n = 30; for (let k = 0; k < n; k++) { const t = k / (n - 1); cizgiyle(c, d, (.05 + t * .38) * g, s * .0024, () => { c.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, x = u * W; c.lineTo(x, H - s * .02 - (1 - t) * s * .25 - s * .055 * Math.sin(u * 5.2 + t * 2.4) * (1 - t * .3) - s * .022 * Math.sin(u * 11 - t * 3.1)) } c.stroke() }) } }
/** İnce çizgilerle taranmış büyük hilal ve yıldızlar */
const ay: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H), R = s * .25, x = W - s * .09, y = s * .09, r = rasgele(31); zeminle(c, W, H, z); if (koyuMu(z)) isik(c, x, y, R * 1.7, d, .16)
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(x + R * .36, y - R * .2, R * .84, 0, TAU, true); c.clip('evenodd'); c.beginPath(); c.arc(x, y, R, 0, TAU); c.save(); c.globalAlpha = enCok(.1 * g); c.fillStyle = d; c.fill(); c.restore(); c.clip()
  cizgiyle(c, d, .36 * g, s * .002, () => { for (let k = 1; k <= 26; k++) { c.beginPath(); c.arc(x + R * .36 * (1 - k / 26), y - R * .2 * (1 - k / 26), R * (.84 + .16 * k / 26), 0, TAU); c.stroke() } }); c.restore()
  c.save(); for (let i = 0; i < 34; i++) { const X = r() * W, Y = r() * H, b = s * (.004 + r() ** 3 * .016); c.globalAlpha = enCok((.12 + r() * .3) * g); pirilti(c, X, Y, b, d) } c.restore()
}
/** İnce çizgi kandiller */
const kandil: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z)
  for (const [x, ip, b, a] of [[.075, .05, .16, .6], [.2, .01, .125, .44], [.31, -.01, .09, .3]]) { const X = W - x * s, Y = ip * s, h = b * s, w = h * .36
    isik(c, X, Y + h * .62, h * .95, koyuMu(z) ? '#ffd98a' : d, koyuMu(z) ? .3 : .1)
    cizgiyle(c, d, a * g, s * .0028, () => { c.beginPath(); c.moveTo(X, 0); c.lineTo(X, Y + h * .06); c.stroke(); c.beginPath(); c.arc(X, Y + h * .1, h * .035, 0, TAU); c.stroke()
      c.beginPath(); c.moveTo(X, Y + h * .135); c.quadraticCurveTo(X + w * .3, Y + h * .26, X + w * .75, Y + h * .34); c.lineTo(X - w * .75, Y + h * .34); c.quadraticCurveTo(X - w * .3, Y + h * .26, X, Y + h * .135); c.stroke()
      c.beginPath(); c.moveTo(X - w * .62, Y + h * .34); c.lineTo(X - w * .9, Y + h * .58); c.lineTo(X - w * .5, Y + h * .88); c.lineTo(X + w * .5, Y + h * .88); c.lineTo(X + w * .9, Y + h * .58); c.lineTo(X + w * .62, Y + h * .34); c.save(); c.globalAlpha *= .16; c.fill(); c.restore(); c.stroke()
      c.beginPath(); for (const q of [-1, 1]) { c.moveTo(X + q * w * .22, Y + h * .34); c.lineTo(X + q * w * .32, Y + h * .58); c.lineTo(X + q * w * .18, Y + h * .88) } c.moveTo(X - w * .9, Y + h * .58); c.lineTo(X + w * .9, Y + h * .58); c.stroke()
      c.strokeRect(X - w * .56, Y + h * .88, w * 1.12, h * .055); c.beginPath(); c.moveTo(X, Y + h * .935); c.lineTo(X, Y + h * 1.06); c.stroke(); c.beginPath(); c.arc(X, Y + h * 1.08, h * .022, 0, TAU); c.fill() }) }
}
/** Köşeden yazıya doğru silinen yıldız örgüsü */
const orgu: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H), b = document.createElement('canvas'); b.width = W; b.height = H; const x = b.getContext('2d')!; zeminle(c, W, H, z); desen(x, W, H, d, 1, s / 6.5)
  x.globalCompositeOperation = 'destination-in'; const e = x.createRadialGradient(W, H, 0, W, H, Math.hypot(W, H) * .82); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(.35, 'rgba(0,0,0,.55)'); e.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = e; x.fillRect(0, 0, W, H)
  c.save(); c.globalAlpha = enCok(.48 * g); c.drawImage(b, 0, 0); c.restore()
}
/** Üst üste kesilmiş kâğıt katmanları */
const kagit: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z); c.fillStyle = karis(z, d, enCok(.3 * g)); c.beginPath(); c.arc(W - s * .1, H - s * .26, s * .065, 0, TAU); c.fill()
  for (let k = 0; k < 4; k++) { const t = k / 3; c.save(); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = s * .022; c.shadowOffsetY = -s * .004; c.fillStyle = karis(z, d, enCok((.28 + t * .72) * (.4 + .6 * g))); c.beginPath(); c.moveTo(-s * .05, H + s * .1); for (let i = -4; i <= 84; i++) { const u = i / 80; c.lineTo(u * W, H - s * (.25 - t * .19) - s * .05 * Math.sin(u * 4.4 + k * 1.9) - s * .016 * Math.sin(u * 9.5 + k)) } c.lineTo(W * 1.05, H + s * .1); c.fill(); c.restore() }
  doku(c, W, H, '#000000', .04)
}
const daire: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z); c.fillStyle = d; c.beginPath(); c.arc(W, 0, s * .24, 0, TAU); c.fill(); gul(c, W, 0, s * .21, z, enCok(.6 * g), s * .0024)
  cizgiyle(c, d, .5 * g, s * .003, () => { for (const q of [.27, .3]) { c.beginPath(); c.arc(W, 0, s * q, 0, TAU); c.stroke() } for (const q of [.05, .07, .09]) { c.beginPath(); c.arc(0, H, s * q, 0, TAU); c.stroke() } })
  c.save(); c.globalAlpha = enCok(.3 * g); c.fillStyle = d; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(W - s * (.08 + i * .028), H - s * (.08 + j * .028), s * .0036, 0, TAU); c.fill() } c.restore()
}
const huzme: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H), L = Math.hypot(W, H) * 1.1; zeminle(c, W, H, z); c.save(); c.translate(W * .5, H + s * .12)
  for (let i = -12; i <= 12; i++) { const a = -Math.PI / 2 + i * TAU / 44, e = TAU / 88 * .5, k = c.createRadialGradient(0, 0, 0, 0, 0, L); k.addColorStop(0, d); k.addColorStop(1, d + '00'); c.globalAlpha = enCok(.3 * g); c.fillStyle = k; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - e) * L, Math.sin(a - e) * L); c.lineTo(Math.cos(a + e) * L, Math.sin(a + e) * L); c.fill() } c.restore()
  gul(c, W * .5, H + s * .12, s * .3, d, enCok(.4 * g), s * .0026)
}
const ufuk: Boyali = (c, W, H, z, d, g) => {
  const s = Math.min(W, H); zeminle(c, W, H, z); const a = karis(z, d, enCok(.16 * g)), b = karis(z, d, enCok(.3 * g)); isik(c, W * .5, H, s * .7, karis(z, '#ffffff', .6), koyuMu(z) ? .12 : .6)
  hilal(c, W - s * .1, s * .1, s * .04, d); cami(c, W * .2, H * .97, s * .4, a); cami(c, W * .84, H * .97, s * .36, a); cami(c, W * .52, H * .985, s * .52, b); c.fillStyle = b; c.fillRect(0, H * .965, W, H)
}

const sol = (ust = .1, l = .1, r = .1): ((W: number, H: number) => Kutu) => (W, H) => { const s = Math.min(W, H); return [s * l, s * ust, W - s * r, H - s * .1] }
const orta = (alt = 0) => (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * .1, s * .1, W - s * .1, H - s * (.1 + alt)] }
type Kisa = Pick<Tema, 'ad' | 'ar' | 'tr' | 'kaynak' | 'kutu'> & Partial<Tema> & { renkler: [string, string]; boyali: Boyali }
const yap = (t: Kisa): Tema => ({ grup: 'Dergi', koyu: koyuMu(t.renkler[0]), ciz: (c, W, H) => t.boyali(c, W, H, t.renkler[0], t.renkler[1], 1), ...t })
export const DERGI_TEMALAR: Tema[] = [
  yap({ ad: 'Yarım Gül', renkler: ['#f4eee1', '#0f6b4a'], boyali: yarimGul, tirnak: true, ar: '#0b4a34', tr: '#24281f', kaynak: '#0f6b4a', kutu: orta() }),
  yap({ ad: 'Köşe Gülü', renkler: ['#e9efe9', '#2f5d50'], boyali: koseGulu, hiza: 'left', sabit: true, tirnak: true, ar: '#1f463b', tr: '#22302b', kaynak: '#2f5d50', kutu: sol() }),
  yap({ ad: 'Çini Şerit', renkler: ['#f7f4ec', '#1f4a78'], boyali: serit, hiza: 'left', sabit: true, ar: '#173a60', tr: '#1f2833', kaynak: '#1f4a78', kutu: sol(.1, .24, .08) }),
  yap({ ad: 'Mandala', renkler: ['#4a1420', '#e6c79a'], boyali: mandala, hiza: 'left', sabit: true, tirnak: true, ar: '#f3dcb8', tr: '#fbf3ea', kaynak: '#e6c79a', kutu: sol() }),
  yap({ ad: 'Zeytin Çizgi', renkler: ['#f3f0e2', '#5b6b34'], boyali: zeytin, hiza: 'left', sabit: true, tirnak: true, ar: '#3f4c22', tr: '#2a2c20', kaynak: '#5b6b34', kutu: sol() }),
  yap({ ad: 'Lale Çizgi', renkler: ['#f8e8e4', '#a34a62'], boyali: lale, hiza: 'left', sabit: true, tirnak: true, ar: '#7c3047', tr: '#35242a', kaynak: '#96405a', kutu: sol() }),
  yap({ ad: 'Su Halkaları', renkler: ['#0f4550', '#f0dfb8'], boyali: dalga, ar: '#f7e9c8', tr: '#f3f8f7', kaynak: '#f0dfb8', kutu: orta(.17) }),
  yap({ ad: 'Çizgi Hilal', renkler: ['#12233f', '#dcb867'], boyali: ay, hiza: 'left', sabit: true, ar: '#f3d99c', tr: '#f2f3f7', kaynak: '#dcb867', kutu: sol() }),
  yap({ ad: 'Çizgi Kandil', renkler: ['#f5ead6', '#8a4b1f'], boyali: kandil, hiza: 'left', sabit: true, ar: '#6d3814', tr: '#33271c', kaynak: '#8a4b1f', kutu: sol() }),
  yap({ ad: 'Yıldız Örgü', renkler: ['#0c3b2e', '#d9b45a'], boyali: orgu, hiza: 'left', sabit: true, tirnak: true, ar: '#f3d99c', tr: '#f2f6f1', kaynak: '#d9b45a', kutu: sol() }),
  yap({ ad: 'Kâğıt Kesim', renkler: ['#f6e7d3', '#b5532f'], boyali: kagit, ar: '#8a3a1c', tr: '#3a281d', kaynak: '#9c4524', kutu: orta(.21) }),
  yap({ ad: 'Köşe Daire', renkler: ['#ebe5f3', '#5d4488'], boyali: daire, hiza: 'left', ar: '#46306d', tr: '#2b2536', kaynak: '#5d4488', kutu: sol(.27) }),
  yap({ ad: 'Işık Huzmesi', renkler: ['#f8efd9', '#c08a2c'], boyali: huzme, ar: '#7d5511', tr: '#332a18', kaynak: '#86590f', kutu: orta(.05) }),
  yap({ ad: 'Cami Ufku', renkler: ['#dfeaf2', '#1f4a78'], boyali: ufuk, sahne: 'alt', ar: '#173a60', tr: '#1d2b3a', kaynak: '#1f4a78', kutu: (W, H) => { const s = Math.min(W, H); return [s * .1, s * .1, W - s * .1, H - s * .37] } }),
]
