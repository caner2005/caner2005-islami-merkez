// Tasarımcının üçüncü şablon grubu: kart, silüet, çini, kâğıt ve ışık düzenleri. Hepsi kodla çizilir, hazır görsel kullanılmaz.
import { yildiz8, type Tema } from './tasarimTema'
import { TAU, desen, dik, doku, gul, isik, pay, rasgele, varak, yildizlar } from './tasarimYeni'
type Ctx = CanvasRenderingContext2D
type Kutu = [number, number, number, number]
const boya = (c: Ctx, W: number, H: number, r: string | CanvasGradient) => { c.fillStyle = r; c.fillRect(0, 0, W, H) }
/** Dört kollu parıltı */
function pirilti(c: Ctx, x: number, y: number, r: number, renk: string) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill()
}
function hilal(c: Ctx, x: number, y: number, r: number, renk: string | CanvasGradient) {
  c.save(); c.translate(x, y); c.rotate(-.5); c.fillStyle = renk; c.beginPath(); c.arc(0, 0, r, .62, TAU - .62); c.arc(r * .36, 0, r * .76, TAU - .87, .87, true); c.closePath(); c.fill(); c.restore()
}
function yuvarlak(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
}
/** Kubbe yolu: tabanı (x, y), yarı genişliği r; tepesi hafif sivri */
function kubbe(c: Ctx, x: number, y: number, r: number) {
  c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.12, y - r * .72, x - r * .5, y - r * 1.02, x, y - r * 1.32); c.bezierCurveTo(x + r * .5, y - r * 1.02, x + r * 1.12, y - r * .72, x + r, y)
}
/** Cami silueti: x orta, y zemin, b toplam genişlik */
function cami(c: Ctx, x: number, y: number, b: number, renk: string | CanvasGradient, pencere?: string) {
  c.fillStyle = renk
  const kub = (dx: number, dy: number, r: number) => { const X = x + dx * b, Y = y - dy * b, R = r * b; c.beginPath(); kubbe(c, X, Y, R); c.closePath(); c.fill(); c.fillRect(X - R * 1.06, Y - 1, R * 2.12, R * .14); c.fillRect(X - b * .003, Y - R * 1.62, b * .006, R * .36); hilal(c, X, Y - R * 1.72, b * .012, renk) }
  c.fillRect(x - b * .36, y - b * .15, b * .72, b * .16); c.fillRect(x - b * .22, y - b * .22, b * .44, b * .1)
  kub(0, .22, .17); kub(-.27, .15, .075); kub(.27, .15, .075)
  for (const d of [-1, 1]) for (const [dx, h] of [[.43, .5], [.36, .38]]) { const X = x + d * dx * b, w = b * .026, T = y - h * b
    c.fillRect(X - w / 2, T, w, h * b); c.fillRect(X - w * .95, T + b * .06, w * 1.9, b * .014); c.fillRect(X - w * .8, T + b * .17, w * 1.6, b * .011)
    c.beginPath(); c.moveTo(X - w * .62, T); c.lineTo(X, T - b * .075); c.lineTo(X + w * .62, T); c.fill() }
  if (pencere) { c.fillStyle = pencere; for (const dx of [-.16, -.08, 0, .08, .16]) { const w = b * (dx ? .034 : .05), h = b * (dx ? .075 : .11), X = x + dx * b; c.beginPath(); c.moveTo(X - w / 2, y); c.lineTo(X - w / 2, y - h * .6); c.quadraticCurveTo(X - w / 2, y - h * .85, X, y - h); c.quadraticCurveTo(X + w / 2, y - h * .85, X + w / 2, y - h * .6); c.lineTo(X + w / 2, y); c.fill() } }
}
function fener(c: Ctx, x: number, y: number, h: number, metal: string, cam: string) {
  const w = h * .3; isik(c, x, y + h * .56, h * .8, cam, .4); c.strokeStyle = metal; c.lineWidth = h * .014; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke()
  c.beginPath(); c.arc(x, y + h * .03, h * .035, 0, TAU); c.stroke(); c.fillStyle = metal
  c.beginPath(); c.moveTo(x - w * .62, y + h * .3); c.quadraticCurveTo(x - w * .5, y + h * .13, x, y + h * .07); c.quadraticCurveTo(x + w * .5, y + h * .13, x + w * .62, y + h * .3); c.fill()
  const g = c.createRadialGradient(x, y + h * .56, 0, x, y + h * .56, h * .32); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, cam); c.fillStyle = g
  c.beginPath(); c.moveTo(x - w * .5, y + h * .3); c.lineTo(x + w * .5, y + h * .3); c.lineTo(x + w * .62, y + h * .55); c.lineTo(x + w * .42, y + h * .84); c.lineTo(x - w * .42, y + h * .84); c.lineTo(x - w * .62, y + h * .55); c.closePath(); c.fill(); c.stroke()
  c.beginPath(); for (const d of [-.2, .2]) { c.moveTo(x + d * w, y + h * .3); c.lineTo(x + d * w * 1.25, y + h * .55); c.lineTo(x + d * w * .9, y + h * .84) } c.moveTo(x - w * .62, y + h * .55); c.lineTo(x + w * .62, y + h * .55); c.stroke()
  c.fillStyle = metal; c.fillRect(x - w * .52, y + h * .84, w * 1.04, h * .05); c.fillRect(x - w * .34, y + h * .89, w * .68, h * .04)
}
function lale(c: Ctx, x: number, y: number, b: number, renk: string, ic: string) {
  c.fillStyle = renk; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + d * b * .62, y - b * .05, x + d * b * .5, y - b * .62, x + d * b * .52, y - b * 1.06); c.bezierCurveTo(x + d * b * .24, y - b * .8, x + d * b * .06, y - b * .6, x, y - b * .4); c.fill() }
  c.fillStyle = ic; c.beginPath(); c.moveTo(x, y - b * .04); c.bezierCurveTo(x - b * .36, y - b * .32, x - b * .2, y - b * .8, x, y - b * 1.16); c.bezierCurveTo(x + b * .2, y - b * .8, x + b * .36, y - b * .32, x, y - b * .04); c.fill()
}
/** Tepe sırası; tohum aynı kaldıkça şekil değişmez */
function tepe(c: Ctx, W: number, H: number, Y: number, gen: number, renk: string | CanvasGradient, f: number) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 80; i++) { const t = i / 80; c.lineTo(t * W, Y - gen * (.5 + .32 * Math.sin(t * 5.1 + f) + .18 * Math.sin(t * 11.3 + f * 2.1))) } c.lineTo(W, H); c.fill()
}

/* 1. Günün hadisi kartı */
const kartAlani = (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * .08, s * .08, W - s * .08, H * .83] }
function kart(c: Ctx, W: number, H: number, gok: [number, string][], zemin: string, cizgi: string, dag: [string, string], tirnak: string) {
  const s = Math.min(W, H); boya(c, W, H, dik(c, H, gok)); isik(c, W * .5, H * .86, s * .6, '#ffe2a8', .5)
  tepe(c, W, H, H * .92, H * .06, dag[0], 1.1); cami(c, W * .76, H * .955, s * .27, dag[1]); tepe(c, W, H, H * .965, H * .035, dag[1], 3)
  const [l, t, r, b] = kartAlani(W, H), m = s * .032, q = s * .1
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = s * .04; c.shadowOffsetY = s * .012; c.fillStyle = zemin; yuvarlak(c, l, t, r - l, b - t, s * .045); c.fill(); c.restore()
  c.strokeStyle = cizgi; c.lineWidth = s * .0035; const L = l + m, T = t + m, R = r - m, B = b - m, k = s * .028
  c.beginPath(); c.moveTo(L + q, T); c.lineTo(R - k, T); c.arcTo(R, T, R, T + k, k); c.lineTo(R, B - q * .75); c.moveTo(R - q, B); c.lineTo(L + k, B); c.arcTo(L, B, L, B - k, k); c.lineTo(L, T + q * .75); c.stroke()
  c.fillStyle = tirnak; c.font = `700 ${s * .17}px Georgia, 'Noto Serif', serif`; c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.fillText('\u201C', L + q * .4, T + s * .1); c.fillText('\u201D', R - q * .4, B + s * .075)
}
const kartKutu = (W: number, H: number): Kutu => { const s = Math.min(W, H), [l, t, r, b] = kartAlani(W, H); return [l + s * .09, t + s * .095, r - s * .09, b - s * .085] }
/* 2. Dalgalı altın köşeler */
function dalga(c: Ctx, W: number, H: number, ic: string, dis: string, kose: string) {
  const s = Math.min(W, H), z = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .62); z.addColorStop(0, ic); z.addColorStop(1, dis); boya(c, W, H, z); desen(c, W, H, '#ffffff', .05, s / 13)
  const R = s * .33, yol = (r: number) => { c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(r * .1, r * .72, r * .3, r * .86, r * .33, r * .62); c.bezierCurveTo(r * .35, r * .42, r * .42, r * .35, r * .62, r * .33); c.bezierCurveTo(r * .86, r * .3, r * .72, r * .1, r, 0) }
  for (const [x, y, a, b] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { c.save(); c.translate(x, y); c.scale(a, b); yol(R); c.lineTo(0, 0); c.closePath(); c.fillStyle = kose; c.fill(); c.strokeStyle = varak(c, 0, 0, R, R); c.lineWidth = s * .006; yol(R); c.stroke(); c.lineWidth = s * .0022; yol(R * 1.12); c.stroke(); pirilti(c, R * .26, R * .26, s * .034, '#f0d28c'); c.restore() }
}
/* 3. Kubbe biçimli pano */
function kubbePano(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), Y = H * .33, x = W / 2, r = Math.min(W * .3, H * .17); boya(c, W, H, dik(c, H, [[0, '#1d5a45'], [1, '#0d3527']])); desen(c, W, H, '#e9cf8f', .12, s / 8)
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = s * .035; c.fillStyle = '#fbf6e8'; c.beginPath(); kubbe(c, x, Y + 2, r); const m = W * .07, k = s * .05
  c.lineTo(W - m - k, Y); c.arcTo(W - m, Y, W - m, Y + k, k); c.lineTo(W - m, H + 9); c.lineTo(m, H + 9); c.lineTo(m, Y + k); c.arcTo(m, Y, m + k, Y, k); c.closePath(); c.fill(); c.restore()
  c.strokeStyle = varak(c, 0, 0, W, H); c.lineWidth = s * .004; const e = s * .02; c.beginPath(); kubbe(c, x, Y + e, r - e); c.lineTo(W - m - k, Y + e); c.arcTo(W - m - e, Y + e, W - m - e, Y + e + k, k); c.lineTo(W - m - e, H + 9); c.moveTo(m + e, H + 9); c.lineTo(m + e, Y + e + k); c.arcTo(m + e, Y + e, m + k, Y + e, k); c.lineTo(x - r + e, Y + e); c.stroke()
  c.fillStyle = '#e3c173'; c.fillRect(x - s * .003, Y - r * 1.52, s * .006, r * .24); hilal(c, x, Y - r * 1.52 - s * .022, s * .026, '#e3c173'); yildiz8(c, x, Y - r * .48, r * .24, '#c79c43', false, s * .003); yildiz8(c, x, Y - r * .48, r * .1, '#c79c43')
  for (const [a, b, q] of [[.12, .09, .022], [.88, .09, .022], [.2, .2, .013], [.8, .2, .013], [.08, .25, .01], [.92, .25, .01]]) pirilti(c, W * a, H * b, s * q, '#f0d28c')
}
/* 4. Fenerli pembe kart */
function fenerli(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); boya(c, W, H, dik(c, H, [[0, '#f8ebe2'], [1, '#efd6c8']])); doku(c, W, H, '#9b6a55', .07)
  c.strokeStyle = '#b9835f'; for (const [m, k] of [[.035, .004], [.05, .0016]]) { c.lineWidth = s * k; c.strokeRect(s * m, s * m, W - s * m * 2, H - s * m * 2) }
  for (const [x, y, h] of [[.13, .06, .17], [.25, .03, .12], [.75, .03, .12], [.87, .06, .17]]) fener(c, W * x, H * y, Math.min(s * h * 1.15, H * h), '#8a5338', '#f6b765')
  const a = c.createLinearGradient(W * .4, 0, W * .6, H * .2); a.addColorStop(0, '#c98a4a'); a.addColorStop(1, '#e8bd7c'); hilal(c, W / 2, H * .135, s * .055, a); pirilti(c, W / 2 + s * .05, H * .135 - s * .035, s * .018, '#c98a4a')
}
/* 5. Palmiye gölgesi */
function palmiye(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); boya(c, W, H, dik(c, H, [[0, '#f3e8d4'], [1, '#e2cfae']])); isik(c, W * .4, H * .45, s * .7, '#fffaf0', .85)
  // Yumuşak kenar için dal birkaç kez, azar azar kaydırılıp çok saydam çizilir
  const dal = (x: number, y: number, a: number, boy: number) => { for (let g = 0; g < 7; g++) { c.save(); c.translate(x + g * s * .0022, y + g * s * .003); c.rotate(a); c.globalAlpha = .04; c.fillStyle = c.strokeStyle = '#4a3f26'; c.beginPath()
    for (let i = 1; i <= 15; i++) { const t = i / 15, px = t * boy, py = t * t * boy * .16, u = boy * (.2 + .34 * Math.sin(Math.PI * (.2 + t * .68))), e = boy * .014; for (const d of [-1, 1]) { const q = .3 + d * (1.08 - t * .62), ux = px + Math.cos(q) * u, uy = py + Math.sin(q) * u + u * .1, nx = -Math.sin(q) * e, ny = Math.cos(q) * e; c.moveTo(px, py); c.quadraticCurveTo(px + (ux - px) * .4 + nx, py + (uy - py) * .4 + ny, ux, uy); c.quadraticCurveTo(px + (ux - px) * .4 - nx, py + (uy - py) * .4 - ny, px, py) } }
    c.fill('nonzero'); c.lineWidth = boy * .012; c.beginPath(); c.moveTo(-boy * .2, 0); c.quadraticCurveTo(boy * .5, 0, boy, boy * .16); c.stroke(); c.restore() } }
  dal(W * 1.02, -s * .02, 2.2, s * .4); dal(W * .8, -s * .08, 1.75, s * .26); dal(-s * .02, H + s * .02, -.95, s * .4); dal(W * .2, H + s * .08, -1.4, s * .26)
  doku(c, W, H, '#7a6542', .1)
}
/* 6. Toprak tonları */
function toprak(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); boya(c, W, H, '#f5e8d6'); doku(c, W, H, '#8a5a3a', .08); c.fillStyle = '#e39a5f'; c.beginPath(); c.arc(W / 2, H * .115, s * .062, 0, TAU); c.fill(); c.strokeStyle = '#e39a5f'; c.lineWidth = s * .003; for (const r of [.078, .092]) { c.beginPath(); c.arc(W / 2, H * .115, s * r, 0, TAU); c.stroke() }
  tepe(c, W, H, H * .84, H * .07, '#e8bb93', .4); tepe(c, W, H, H * .885, H * .06, '#cf7f55', 2.2); cami(c, W * .24, H * .925, s * .27, '#24514c', '#f0c58e'); tepe(c, W, H, H * .935, H * .045, '#a9533a', 4.4); tepe(c, W, H, H * .975, H * .035, '#24514c', .9)
}
/* 7. Cami silüeti */
function camiGece(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(37); boya(c, W, H, dik(c, H, [[0, '#0f2f26'], [1, '#1e5743']])); isik(c, W / 2, H * .9, s * .7, '#f3dfa6', .3)
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? r() * .11 : 1 - r() * .11) * W, y = (.03 + r() * .6) * H; if (x > W * .78 && y < H * .17) continue; pirilti(c, x, y, s * (.004 + r() * .009), 'rgba(243,223,166,.65)') }
  hilal(c, W * .86, H * .09, s * .05, '#f3dfa6'); cami(c, W / 2, H * .97, Math.min(W * .92, H * .52), '#f3e7c6', '#1e5743'); c.fillStyle = '#f3e7c6'; c.fillRect(0, H * .965, W, H * .04)
}
/* 8. Yırtık kâğıt */
function kagit(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(61); boya(c, W, H, dik(c, H, [[0, '#2f6b66'], [1, '#174340']])); desen(c, W, H, '#ffffff', .12, s / 7)
  const yol = (d: number) => { const x0 = W * .065, x1 = W - x0, y0 = H * .07 - d, y1 = H * .93 + d, n = Math.round(W / s * 60); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x0 + (x1 - x0) * i / n, y0 + Math.sin(i * .5) * s * .005 + r() * s * .013); for (let i = n; i >= 0; i--) c.lineTo(x0 + (x1 - x0) * i / n, y1 - Math.sin(i * .4) * s * .005 - r() * s * .013); c.closePath() }
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = s * .035; c.shadowOffsetY = s * .01; yol(s * .007); c.fillStyle = '#ffffff'; c.fill(); c.restore(); yol(-s * .004); c.fillStyle = '#f7f1e3'; c.fill(); c.save(); c.clip(); doku(c, W, H, '#9a835a', .13, 4200); c.restore()
  c.save(); c.translate(W / 2, H * .072); c.rotate(-.035); c.fillStyle = 'rgba(214,168,92,.82)'; c.fillRect(-s * .13, -s * .026, s * .26, s * .052); c.fillStyle = 'rgba(255,255,255,.28)'; for (let i = -5; i < 6; i++) c.fillRect(i * s * .024, -s * .026, s * .008, s * .052); c.restore()
}
/* 9. Açık kitaptan yükselen ışık */
function kitap(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(19), x = W / 2, y = H * .9, b = Math.min(W * .34, s * .34); boya(c, W, H, dik(c, H, [[0, '#0b1733'], [.7, '#142a55'], [1, '#0a1228']])); yildizlar(c, W, H, 45, .7)
  for (let i = -5; i <= 5; i++) { const a = i * .17, L = H * .85, g = c.createLinearGradient(x, y, x + Math.sin(a) * L, y - Math.cos(a) * L); g.addColorStop(0, 'rgba(255,214,130,.3)'); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a - .05) * L, y - Math.cos(a - .05) * L); c.lineTo(x + Math.sin(a + .05) * L, y - Math.cos(a + .05) * L); c.fill() }
  isik(c, x, y - s * .02, s * .38, '#ffdf9a', .75)
  for (const d of [-1, 1]) for (let k = 4; k >= 0; k--) { const o = k * s * .006; c.fillStyle = k === 4 ? '#7a4a1c' : k % 2 ? '#e6d6b0' : '#fffaf0'; c.beginPath(); c.moveTo(x, y + o); c.bezierCurveTo(x + d * b * .3, y - s * .06 + o, x + d * b * .7, y - s * .05 + o, x + d * b, y - s * .015 + o); c.lineTo(x + d * b * .9, y - s * .1 + o); c.bezierCurveTo(x + d * b * .62, y - s * .13 + o, x + d * b * .26, y - s * .13 + o, x, y - s * .075 + o); c.fill() }
  c.strokeStyle = 'rgba(120,90,40,.45)'; c.lineWidth = s * .002; for (const d of [-1, 1]) for (let i = 1; i < 5; i++) { const o = i * s * .0145; c.beginPath(); c.moveTo(x + d * b * .1, y - s * .012 - o); c.bezierCurveTo(x + d * b * .35, y - s * .05 - o, x + d * b * .62, y - s * .044 - o, x + d * b * .86, y - s * .022 - o); c.stroke() }
  for (let i = 0; i < 34; i++) { c.globalAlpha = .3 + r() * .6; pirilti(c, x + (r() - .5) * b * 2.4, y - s * .1 - r() * H * .1, s * (.003 + r() * .008), '#ffe2a0') } c.globalAlpha = 1
}
/* 10. Kafesli pencereden süzülen ışık */
function pencere(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); boya(c, W, H, dik(c, H, [[0, '#3a2a20'], [1, '#17100d']])); doku(c, W, H, '#ffdca8', .05)
  c.save(); c.transform(1, .2, -.42, 1, W * .3, -H * .1); const w = W * .4, h = H * .98
  for (const x0 of [0, w * 1.2]) { c.save(); c.beginPath(); c.moveTo(x0, h); c.lineTo(x0, h * .3); c.quadraticCurveTo(x0, h * .13, x0 + w / 2, h * .04); c.quadraticCurveTo(x0 + w, h * .13, x0 + w, h * .3); c.lineTo(x0 + w, h); c.closePath(); c.clip(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,196,112,.42)'); g.addColorStop(1, 'rgba(255,170,80,.12)'); c.fillStyle = g; c.fillRect(x0, 0, w, h)
    const T = w / 4; c.globalAlpha = .5; for (let y = 0; y < h + T; y += T) for (let i = 0; i <= 4; i++) yildiz8(c, x0 + i * T, y, T * .5, '#2a1c14', false, T * .075); c.restore() }
  c.restore(); isik(c, W * .5, H * .5, s * .62, '#1c120d', .55); c.strokeStyle = 'rgba(240,200,130,.6)'; c.lineWidth = s * .0022; c.strokeRect(s * .045, s * .045, W - s * .09, H - s * .09)
}
/* 11. Mermer ve altın */
function mermer(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(73); boya(c, W, H, dik(c, H, [[0, '#fbfaf8'], [1, '#eceae6']]))
  const damar = (renk: string, a: number, k: number, n: number) => { for (let i = 0; i < n; i++) { let x = r() * W * 1.3 - W * .3, y = r() * H * 1.2 - H * .1, u = .5 + r() * .5; c.strokeStyle = renk; c.lineCap = 'round'; for (let j = 0; j < 46; j++) { const nx = x + Math.cos(u) * s * .028, ny = y + Math.sin(u) * s * .028; c.globalAlpha = a * (.35 + r() * .65); c.lineWidth = s * k * (.4 + r()); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; u += (r() - .5) * .75; u = u * .93 + .055 } } c.globalAlpha = 1; c.lineCap = 'butt' }
  damar('#a8a6a3', .07, .03, 9); damar('#8d8b89', .2, .0035, 12); damar('#c79c43', .55, .0028, 3)
  isik(c, W / 2, H / 2, s * .62, '#fcfbf9', .85); c.strokeStyle = varak(c, 0, 0, W, H); for (const [m, k] of [[.045, .008], [.063, .0022]]) { c.lineWidth = s * k; c.strokeRect(s * m, s * m, W - s * m * 2, H - s * m * 2) }
  for (const [x, y] of [[s * .063, s * .063], [W - s * .063, s * .063], [s * .063, H - s * .063], [W - s * .063, H - s * .063]]) { c.fillStyle = '#f5f3ef'; c.beginPath(); c.arc(x, y, s * .034, 0, TAU); c.fill(); yildiz8(c, x, y, s * .026, '#c79c43') }
}
/* 12. Çini bordür */
function cini(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), nx = Math.max(3, Math.round(W / (s * .118))) | 1, ny = Math.max(3, Math.round(H / (s * .118))) | 1, tw = W / nx, th = H / ny, b = Math.min(tw, th); boya(c, W, H, '#fdfcf7')
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (i && j && i < nx - 1 && j < ny - 1) continue; const x = (i + .5) * tw, y = (j + .5) * th, tek = (i + j) % 2
    c.fillStyle = tek ? '#1c4a94' : '#fbfaf4'; c.fillRect(i * tw, j * th, tw + 1, th + 1); c.strokeStyle = 'rgba(20,50,100,.35)'; c.lineWidth = s * .0015; c.strokeRect(i * tw, j * th, tw, th)
    if (tek) { for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c.fillStyle = k % 2 ? '#39a6b4' : '#ffffff'; c.beginPath(); c.ellipse(x + Math.cos(a) * b * .2, y + Math.sin(a) * b * .2, b * .17, b * .075, a, 0, TAU); c.fill() } c.fillStyle = '#c93a2b'; c.beginPath(); c.arc(x, y, b * .09, 0, TAU); c.fill() }
    else { c.save(); c.translate(x, y); c.rotate(j === 0 ? Math.PI : j === ny - 1 ? 0 : i === 0 ? Math.PI / 2 : -Math.PI / 2); c.strokeStyle = '#2a8a6e'; c.lineWidth = b * .035; c.beginPath(); c.moveTo(0, b * .42); c.lineTo(0, b * .1); c.moveTo(0, b * .36); c.quadraticCurveTo(b * .3, b * .3, b * .32, b * .02); c.moveTo(0, b * .36); c.quadraticCurveTo(-b * .3, b * .3, -b * .32, b * .02); c.stroke(); lale(c, 0, b * .14, b * .44, '#c93a2b', '#1c4a94'); c.restore() } }
  c.strokeStyle = '#1c4a94'; c.lineWidth = s * .008; c.strokeRect(tw, th, W - tw * 2, H - th * 2); c.strokeStyle = '#39a6b4'; c.lineWidth = s * .0028; c.strokeRect(tw + s * .015, th + s * .015, W - tw * 2 - s * .03, H - th * 2 - s * .03)
}
/* 13. Tek çizgi cami */
function cizgiCami(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), y = H * .93, b = Math.min(W * .9, H * .75), x = W / 2; boya(c, W, H, '#fcfbf7'); isik(c, W / 2, H * .82, s * .5, '#f4e3b8', .6)
  c.strokeStyle = '#1f4e43'; c.lineWidth = s * .0042; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(0, y); c.lineTo(x - b * .42, y)
  const minare = (X: number, h: number, w: number) => { const T = y - h; c.lineTo(X - w, y); c.lineTo(X - w, T + h * .28); c.lineTo(X - w * 1.8, T + h * .26); c.lineTo(X - w * 1.8, T + h * .22); c.lineTo(X - w * .8, T + h * .22); c.lineTo(X - w * .8, T + h * .13); c.lineTo(X, T); c.lineTo(X + w * .8, T + h * .13); c.lineTo(X + w * .8, T + h * .22); c.lineTo(X + w * 1.8, T + h * .22); c.lineTo(X + w * 1.8, T + h * .26); c.lineTo(X + w, T + h * .28); c.lineTo(X + w, y) }
  const kub = (X: number, Y: number, r: number) => { c.lineTo(X - r, Y); c.bezierCurveTo(X - r * 1.12, Y - r * .72, X - r * .5, Y - r * 1.02, X, Y - r * 1.32); c.bezierCurveTo(X + r * .5, Y - r * 1.02, X + r * 1.12, Y - r * .72, X + r, Y) }
  minare(x - b * .37, b * .34, b * .012); c.lineTo(x - b * .31, y); c.lineTo(x - b * .31, y - b * .08); kub(x - b * .235, y - b * .08, b * .062); c.lineTo(x - b * .15, y - b * .08); c.lineTo(x - b * .15, y - b * .12); kub(x, y - b * .12, b * .125); c.lineTo(x + b * .15, y - b * .12); c.lineTo(x + b * .15, y - b * .08); kub(x + b * .235, y - b * .08, b * .062); c.lineTo(x + b * .31, y - b * .08); c.lineTo(x + b * .31, y); minare(x + b * .37, b * .34, b * .012); c.lineTo(W, y); c.stroke()
  c.beginPath(); for (const dx of [-.09, -.045, 0, .045, .09]) { const X = x + dx * b, w = b * .012; c.moveTo(X - w, y); c.lineTo(X - w, y - b * .04); c.quadraticCurveTo(X - w, y - b * .055, X, y - b * .062); c.quadraticCurveTo(X + w, y - b * .055, X + w, y - b * .04); c.lineTo(X + w, y) } c.stroke(); hilal(c, x, y - b * .315, s * .014, '#b98b36')
  c.lineWidth = s * .003; for (const [a, d, q] of [[.13, .67, .02], [.19, .645, .014], [.87, .66, .017]]) { const X = W * a, Y = H * d, k = s * q; c.beginPath(); c.moveTo(X - k, Y - k * .4); c.quadraticCurveTo(X - k * .4, Y - k * .6, X, Y); c.quadraticCurveTo(X + k * .4, Y - k * .6, X + k, Y - k * .4); c.stroke() }
  c.lineCap = 'butt'; c.lineJoin = 'miter'
}
/* 14. Lale bahçesi */
function laleler(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), n = Math.round(W / s * 9), r = rasgele(83); boya(c, W, H, dik(c, H, [[0, '#fffaf0'], [1, '#f6e8cf']])); gul(c, W / 2, H * .36, s * .42, '#c79c43', .1, s * .002); const renk: [string, string][] = [['#b8322a', '#e2604c'], ['#1d4f8f', '#4d86c6'], ['#c98a2e', '#ecbf62'], ['#7c2747', '#b1507a']]
  for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const x = (i + (k ? .5 : 0)) * W / n, h = s * ((k ? .1 : .17) + r() * .06), y = H - h, e = (r() - .5) * s * .03, b = s * (k ? .062 : .056)
    c.strokeStyle = k ? '#2f6b4d' : '#5a8a68'; c.lineWidth = s * .0055; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x, y + h * .5, x + e, y); c.stroke(); c.fillStyle = c.strokeStyle
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + d * s * .012, H - h * .5, x + d * s * .045, H - h * .78); c.quadraticCurveTo(x + d * s * .045, H - h * .3, x, H); c.fill() }
    const [a, q] = renk[(i + k * 2) % 4]; lale(c, x + e, y + b * .1, b, a, q) }
  c.strokeStyle = '#c79c43'; c.lineWidth = s * .0022; c.beginPath(); c.moveTo(s * .05, H - s * .34); c.lineTo(s * .05, s * .05); c.lineTo(W - s * .05, s * .05); c.lineTo(W - s * .05, H - s * .34); c.stroke()
}

const kutuY = (x: number, ust: number, alt: number) => (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * x, H * ust, W - s * x, H * alt] }
export const YENI_TEMALAR2: Tema[] = [
  { ad: 'Günün Hadisi', grup: 'Kart', koyu: false, ar: '#174b52', tr: '#23302f', kaynak: '#a2511f', kutu: kartKutu, ciz: (c, W, H) => kart(c, W, H, [[0, '#123f4c'], [.55, '#3f8279'], [.85, '#e39a52'], [1, '#d9743a']], '#fdf6e6', '#c98a3c', ['#5a4a40', '#142b30'], '#c0692c') },
  { ad: 'Gece Kartı', grup: 'Kart', koyu: true, altin: true, ar: '#f3d58c', tr: '#f3efe6', kaynak: '#e3c173', kutu: kartKutu, ciz: (c, W, H) => kart(c, W, H, [[0, '#0b1533'], [.6, '#2b3a72'], [1, '#7a5a8c']], '#101c3d', '#d5ad5c', ['#232a55', '#080e22'], '#e3c173') },
  { ad: 'Kubbe', grup: 'Kart', koyu: false, ar: '#14533e', tr: '#28332d', kaynak: '#946a1c', kutu: (W, H) => [W * .14, H * .37, W * .86, H * .95], ciz: kubbePano },
  { ad: 'Altın Dalga', grup: 'Klasik', koyu: true, altin: true, ar: '#f3d58c', tr: '#f1f5f7', kaynak: '#e7c878', kutu: pay(.13, .16), ciz: (c, W, H) => dalga(c, W, H, '#1d5a70', '#0a2735', '#071d29') },
  { ad: 'Bordo Dalga', grup: 'Klasik', koyu: true, altin: true, ar: '#f3d58c', tr: '#f9efe9', kaynak: '#e7c878', kutu: pay(.13, .16), ciz: (c, W, H) => dalga(c, W, H, '#7c2a3a', '#3a0f1b', '#2b0a13') },
  { ad: 'Çini', grup: 'Klasik', koyu: false, ar: '#1c4a94', tr: '#22304a', kaynak: '#b5382a', kutu: pay(.17), ciz: cini },
  { ad: 'Fenerler', grup: 'Manzara', koyu: false, ar: '#7a3f2a', tr: '#43302a', kaynak: '#9c5a34', kutu: kutuY(.12, .25, .93), ciz: fenerli },
  { ad: 'Palmiye Gölgesi', grup: 'Modern', koyu: false, ar: '#4a3a1e', tr: '#332c20', kaynak: '#8a5a20', kutu: pay(.13, .13), ciz: palmiye },
  { ad: 'Toprak Tonları', grup: 'Manzara', koyu: false, ar: '#24514c', tr: '#3b2c24', kaynak: '#a9533a', kutu: kutuY(.11, .235, .75), ciz: toprak },
  { ad: 'Minareler', grup: 'Manzara', koyu: true, ar: '#f8ecc6', tr: '#f6f3ea', kaynak: '#ecd08a', kutu: kutuY(.12, .07, .66), ciz: camiGece },
  { ad: 'Yırtık Kâğıt', grup: 'Modern', koyu: false, ar: '#1c4f4b', tr: '#2e2a22', kaynak: '#9a641c', kutu: (W, H) => { const s = Math.min(W, H); return [W * .065 + s * .07, H * .07 + s * .075, W * .935 - s * .07, H * .93 - s * .06] }, ciz: kagit },
  { ad: 'Kitaptan Nur', grup: 'Manzara', koyu: true, altin: true, ar: '#ffe3a6', tr: '#f7f3e8', kaynak: '#f0cf86', kutu: kutuY(.1, .07, .71), ciz: kitap },
  { ad: 'Pencere Işığı', grup: 'Modern', koyu: true, ar: '#ffe9c4', tr: '#fdf4e6', kaynak: '#f3c478', kutu: pay(.12), ciz: pencere },
  { ad: 'Mermer', grup: 'Modern', koyu: false, ar: '#3a3428', tr: '#2f2d2a', kaynak: '#8f661a', kutu: pay(.14), ciz: mermer },
  { ad: 'Çizgi Cami', grup: 'Modern', koyu: false, ar: '#1f4e43', tr: '#2a3330', kaynak: '#946a1c', kutu: kutuY(.1, .07, .62), ciz: cizgiCami },
  { ad: 'Lale Bahçesi', grup: 'Klasik', koyu: false, ar: '#7c2747', tr: '#3a2c2a', kaynak: '#946a1c', kutu: (W, H) => { const s = Math.min(W, H); return [s * .12, s * .1, W - s * .12, H - s * .33] }, ciz: laleler },
]
