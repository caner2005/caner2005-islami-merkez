// Tasarımcının tam ekran şablonları: çerçeve ve kenarlık yoktur, zemin görselin tamamını kaplar. Hepsi kodla çizilir.
import type { Tema } from './tasarimTema'
import { TAU, desen, dik, doku, gul, isik, rasgele, yildizlar } from './tasarimYeni'
import { cami, hilal, pirilti, tepe } from './tasarimYeni2'
type Ctx = CanvasRenderingContext2D
type Kutu = [number, number, number, number]
const boya = (c: Ctx, W: number, H: number, r: string | CanvasGradient) => { c.fillStyle = r; c.fillRect(0, 0, W, H) }
const orta = (c: Ctx, W: number, H: number, ic: string, dis: string) => { const g = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, ic); g.addColorStop(1, dis); return g }

/** Kâbe: örtüsü ve altın kuşağıyla, çevresinde tavaf edenlerin ışıkları */
function kabe(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(41), x = W / 2, y = H * .94, w = s * .15, h = s * .24
  boya(c, W, H, dik(c, H, [[0, '#0a1226'], [.55, '#1b2850'], [.85, '#6b4a4f'], [1, '#a9764f']])); yildizlar(c, W, H, 110, .6); isik(c, x, y - h * .4, s * .62, '#ffdf9f', .55)
  c.fillStyle = '#1a1a30'; for (const Y of [.0, .055]) { const yy = y - s * (.085 + Y), n = Math.round(W / s * 15), a = W / n; c.fillRect(0, yy - s * .012, W, s * .014); for (let i = 0; i <= n; i++) { c.fillRect(i * a - s * .004, yy, s * .008, s * .055); c.beginPath(); c.arc((i + .5) * a, yy + a * .28, a * .42, Math.PI, 0); c.lineTo(i * a + a, yy); c.lineTo(i * a, yy); c.fill() } }
  for (const d of [-.4, .4]) { const X = x + d * Math.min(W, s * 1.3), m = s * .018; c.fillStyle = '#e8d6ae'; c.fillRect(X - m / 2, y - s * .31, m, s * .26); for (const q of [.24, .15]) c.fillRect(X - m, y - s * (q + .05), m * 2, s * .009); c.beginPath(); c.moveTo(X - m * .6, y - s * .31); c.lineTo(X, y - s * .365); c.lineTo(X + m * .6, y - s * .31); c.fill(); isik(c, X, y - s * .2, s * .05, '#ffe9b8', .8) }
  c.fillStyle = '#0d0c10'; c.beginPath(); c.moveTo(x - w, y - h); c.lineTo(x + w * .35, y - h * 1.05); c.lineTo(x + w * .35, y + s * .012); c.lineTo(x - w, y); c.fill()
  c.fillStyle = '#1c1a20'; c.beginPath(); c.moveTo(x + w * .35, y - h * 1.05); c.lineTo(x + w, y - h * .98); c.lineTo(x + w, y - s * .004); c.lineTo(x + w * .35, y + s * .012); c.fill()
  c.fillStyle = '#d9ae4e'; c.beginPath(); c.moveTo(x - w, y - h * .76); c.lineTo(x + w * .35, y - h * .8); c.lineTo(x + w, y - h * .75); c.lineTo(x + w, y - h * .66); c.lineTo(x + w * .35, y - h * .7); c.lineTo(x - w, y - h * .67); c.fill()
  c.fillRect(x - w * .1, y - h * .42, w * .28, h * .4); c.fillStyle = '#0d0c10'; for (let i = 0; i < 9; i++) { const q = (i + .5) / 9; c.fillRect(x - w + q * w * 1.3, y - h * (.75 + q * .028), w * .07, h * .045) }
  for (let i = 0; i < 900; i++) { const a = r() * TAU, q = .35 + r() ** .7 * 1.3, X = x + Math.cos(a) * q * s * .5, Y = y + s * .012 + Math.abs(Math.sin(a)) * q * s * .055; c.globalAlpha = .45 + r() * .5; c.fillStyle = r() < .72 ? '#fff6e2' : '#cbb58f'; c.fillRect(X, Y, s * .004, s * .007) } c.globalAlpha = 1
}
/** Yeşil kubbe ve minareler, seher vakti */
function yesilKubbe(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), x = W / 2, y = H; boya(c, W, H, dik(c, H, [[0, '#dcebe6'], [.5, '#f3ead2'], [.8, '#f2c998'], [1, '#e0a273']])); isik(c, x, H * .82, s * .6, '#fff3cf', .9)
  for (const [X, w, h] of [[-.4, .03, .42], [.36, .034, .47], [-.24, .024, .3]]) { const m = s * w, q = x + X * Math.min(W, s * 1.2), T = y - s * h * (H < s * 1.2 ? .84 : 1); const g = c.createLinearGradient(q - m, 0, q + m, 0); g.addColorStop(0, '#c9b594'); g.addColorStop(.45, '#f7ecd4'); g.addColorStop(1, '#b79f7c'); c.fillStyle = g; c.fillRect(q - m / 2, T, m, y - T); for (const k of [.08, .2]) c.fillRect(q - m * .85, T + s * k, m * 1.7, s * .014); c.beginPath(); c.moveTo(q - m * .55, T); c.quadraticCurveTo(q - m * .4, T - s * .04, q, T - s * .065); c.quadraticCurveTo(q + m * .4, T - s * .04, q + m * .55, T); c.fill(); c.fillStyle = '#c1953c'; c.fillRect(q - s * .002, T - s * .095, s * .004, s * .034) }
  const r = s * .16, k = y - s * .13; c.fillStyle = '#e9dabc'; c.fillRect(0, y - s * .075, W, s * .08); c.fillRect(x - r * 1.05, k - s * .01, r * 2.1, s * .15); c.fillStyle = '#8f7a58'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(x + i * r * .22, k + s * .035, r * .06, Math.PI, 0); c.rect(x + i * r * .22 - r * .06, k + s * .035, r * .12, s * .03); c.fill() }
  const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, '#2a6b4d'); g.addColorStop(.38, '#4f9d72'); g.addColorStop(1, '#16452f'); c.fillStyle = g; c.beginPath(); c.moveTo(x - r, k); c.bezierCurveTo(x - r * 1.1, k - r * .75, x - r * .55, k - r * 1.05, x, k - r * 1.25); c.bezierCurveTo(x + r * .55, k - r * 1.05, x + r * 1.1, k - r * .75, x + r, k); c.fill()
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = s * .002; for (const d of [-.7, -.35, 0, .35, .7]) { c.beginPath(); c.moveTo(x + d * r, k); c.quadraticCurveTo(x + d * r * 1.05, k - r * .75, x, k - r * 1.25); c.stroke() }
  c.fillStyle = '#c1953c'; c.fillRect(x - s * .003, k - r * 1.62, s * .006, r * .38); hilal(c, x, k - r * 1.7, s * .016, '#c1953c')
  c.fillStyle = '#b9a37d'; const n = Math.round(W / s * 16); for (let i = 0; i < n; i++) { const a = W / n; c.beginPath(); c.arc((i + .5) * a, y - s * .03, a * .3, Math.PI, 0); c.rect(i * a + a * .2, y - s * .03, a * .6, s * .04); c.fill() }
}
/** Dağların üstünde kutup ışığı */
function kutup(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); boya(c, W, H, dik(c, H, [[0, '#04101f'], [.6, '#0a2a3c'], [1, '#0e3b45']])); yildizlar(c, W, H, 240, .8)
  for (const [y0, renk, a, f] of [[.3, '#3ff0a8', .2, .4], [.4, '#35c9d6', .17, 2.1], [.22, '#8f6bf0', .13, 3.6]] as [number, string, number, number][]) for (let i = 0; i < 130; i++) { const t = i / 129, X = t * W, y = H * (y0 + .09 * Math.sin(t * 5 + f) + .04 * Math.sin(t * 13 + f * 2)), h = H * (.24 + .08 * Math.sin(t * 9 + f)), g = c.createLinearGradient(0, y - h, 0, y + h * .25); g.addColorStop(0, renk + '00'); g.addColorStop(.75, renk); g.addColorStop(1, renk + '00'); c.globalAlpha = a * (.6 + .4 * Math.sin(t * 40 + f)); c.fillStyle = g; c.fillRect(X, y - h, W / 100, h * 1.25) } c.globalAlpha = 1
  isik(c, W / 2, H * .45, s * .6, '#06182a', .5); tepe(c, W, H, H * .9, H * .1, '#0b2a35', 1.2); tepe(c, W, H, H * .96, H * .08, '#051620', 3.4)
}
function bulut(c: Ctx, x: number, y: number, b: number, renk: string, a: number, r: () => number) { for (let i = 0; i < 16; i++) { const d = r() - .5; isik(c, x + d * b * 1.7, y - (1 - Math.abs(d) * 2) * b * .22 * r() + r() * b * .1, b * (.2 + r() * .22), renk, a) } }
function bulutlar(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(53); boya(c, W, H, dik(c, H, [[0, '#a9cfe6'], [.45, '#d9e9ee'], [.72, '#f8dfcb'], [1, '#e9ae93']])); isik(c, W * .5, H * .74, s * .5, '#fff3dc', .7)
  // Her sıranın altı gölgeli, üstü aydınlık: bulutlar birbirinden ayrılır
  for (const [y, n, b, golge, ust] of [[.82, 5, .26, '#d9a39a', '#fff4ea'], [.91, 5, .32, '#c98f92', '#ffe9dc'], [1.01, 5, .38, '#b77f8d', '#ffdccb']] as [number, number, number, string, string][]) for (let i = 0; i < n; i++) { const x = (i + .1 + r() * .8) * W / n, w = Math.max(s, W * .8) * b; bulut(c, x, H * y + w * .16, w, golge, .2, r); bulut(c, x, H * y, w * .85, ust, .17, r) }
  for (const [x, y, b] of [[.1, .09, .28], [.93, .15, .25]]) bulut(c, W * x, H * y, s * b, '#ffffff', .3, r)
}
function samanyolu(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(67), L = Math.hypot(W, H); boya(c, W, H, dik(c, H, [[0, '#070b1e'], [.6, '#131a3d'], [1, '#2a2250']])); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.atan2(H, W) * .85)
  for (let i = 0; i < 60; i++) isik(c, (r() - .5) * L, (r() - .5) * s * .24, s * (.08 + r() * .16), ['#6f7fd6', '#b58ad0', '#e0b7a0', '#4d62b8'][i % 4], .13)
  for (let i = 0; i < 1500; i++) { const y = (r() + r() + r() - 1.5) * s * .34; c.globalAlpha = .2 + r() * .7; c.fillStyle = r() < .85 ? '#ffffff' : '#ffe2b8'; const b = s * (.0007 + r() ** 5 * .003); c.beginPath(); c.arc((r() - .5) * L, y, b, 0, TAU); c.fill() } c.restore(); c.globalAlpha = 1
  yildizlar(c, W, H, 160, 1); isik(c, W / 2, H / 2, s * .55, '#0b1030', .5); tepe(c, W, H, H * .99, H * .07, '#050714', 2.6)
}
function deniz(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(71), u = H * .77; boya(c, W, H, dik(c, H, [[0, '#23305e'], [.4, '#6d4076'], [.66, '#b9566a'], [.77, '#f2a765']])); isik(c, W / 2, u, s * .55, '#ffe3a4', .8)
  c.fillStyle = '#fff0c4'; c.beginPath(); c.arc(W / 2, u, s * .075, Math.PI, 0); c.fill(); const g = c.createLinearGradient(0, u, 0, H); g.addColorStop(0, '#c9705a'); g.addColorStop(.35, '#5b3c68'); g.addColorStop(1, '#1b2147'); c.fillStyle = g; c.fillRect(0, u, W, H - u)
  for (let i = 0; i < 260; i++) { const t = r(), y = u + t * t * (H - u), g2 = s * (.02 + t * .1) * (.4 + r()), x = W / 2 + (r() + r() - 1) * s * (.1 + t * .3); c.globalAlpha = .55 * (1 - t * .6); c.fillStyle = '#ffdc9a'; c.fillRect(x - g2 / 2, y, g2, s * (.0012 + t * .003)) }
  for (let i = 0; i < 160; i++) { const t = r(), y = u + t * (H - u); c.globalAlpha = .12; c.fillStyle = '#ffffff'; c.fillRect(r() * W, y, s * (.03 + t * .12), s * .0014) } c.globalAlpha = 1
}
/** Zemini baştan sona kaplayan geometrik ağ; ortası yazı için sakinleşir */
export function ag(c: Ctx, W: number, H: number, ic: string, dis: string, renk: string, g = 1) {
  const s = Math.min(W, H); boya(c, W, H, orta(c, W, H, ic, dis)); desen(c, W, H, renk, Math.min(1, .3 * g), s / 5); isik(c, W / 2, H / 2, Math.max(W, H) * .52, ic, .93); isik(c, W * .5, 0, s * .6, '#ffffff', .07)
}
function ebruTam(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(97), renk = ['#0f3f55', '#1a6476', '#0b2c40', '#2f8792', '#c9a55c', '#123a52', '#e9dcc0', '#0d3348']; boya(c, W, H, '#0f3a50'); const n = 46
  for (let i = 0; i < n; i++) { const y0 = (i / n) * H * 1.5 - H * .25, f = r() * TAU, k = s * (.05 + r() * .05); c.fillStyle = renk[i % renk.length]; c.beginPath(); const yy = (x: number) => y0 + Math.sin(x / s * 3.1 + 1) * s * .13 + Math.sin(x / s * 7.3 + f * .25) * s * .045 + Math.sin(x / s * 17 + i * .7) * s * .008; const ince = i % 8 === 4 || i % 8 === 6 ? .16 : 1; for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, yy(x)); for (let x = W + 8; x >= 0; x -= 8) c.lineTo(x, yy(x) + k * ince * (1 + .5 * Math.sin(x / s * 5 + f))); c.fill() }
  isik(c, W / 2, H / 2, Math.max(W, H) * .56, '#0a2a3b', .92); c.fillStyle = 'rgba(8,34,48,.35)'; c.fillRect(0, 0, W, H)
}
function altinToz(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(101); boya(c, W, H, orta(c, W, H, '#221d16', '#0a0908')); isik(c, W * .5, -s * .05, s * .75, '#d9a84a', .32); isik(c, W * .5, H + s * .1, s * .7, '#d9a84a', .3)
  for (let i = 0; i < 1500; i++) { const ust = i % 2, t = r() ** 2.3, y = ust ? t * H * .2 : H - t * H * .2, x = r() * W; c.globalAlpha = (1 - t) * (.25 + r() * .75); c.fillStyle = ['#f7e2a4', '#d9ae4e', '#a87a2a', '#fff4d0'][i % 4]; c.beginPath(); c.arc(x, y, s * (.0008 + r() ** 4 * .005), 0, TAU); c.fill() }
  c.globalAlpha = 1; for (let i = 0; i < 14; i++) pirilti(c, r() * W, i % 2 ? r() * H * .05 : H - r() * H * .05, s * (.008 + r() * .014), 'rgba(255,236,180,.8)')
}
function isikTop(c: Ctx, W: number, H: number, g: [number, string][], renk: string[], t: number) {
  const s = Math.min(W, H), r = rasgele(t); boya(c, W, H, dik(c, H, g)); c.globalCompositeOperation = 'screen'
  for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, b = s * (.03 + r() * .09), u = Math.min(1, Math.hypot((x - W / 2) / W, (y - H / 2) / H) * 2.1); c.globalAlpha = (.05 + r() * .22) * (.25 + u); const k = c.createRadialGradient(x, y, 0, x, y, b); const q = renk[i % renk.length]; k.addColorStop(0, q + '88'); k.addColorStop(.86, q); k.addColorStop(1, q + '00'); c.fillStyle = k; c.beginPath(); c.arc(x, y, b, 0, TAU); c.fill() }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1
}
/** Cami kubbesinin içinden bakış: iç içe bezeme halkaları */
function kubbeIci(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), x = W / 2, y = H / 2, R = Math.hypot(W, H) / 2; boya(c, W, H, orta(c, W, H, '#1f6f78', '#0a2f3d'))
  for (const [q, n, renk, a] of [[1, 40, '#d9ae4e', .5], [.84, 36, '#e9d9b0', .34], [.69, 32, '#d9ae4e', .3]] as [number, number, string, number][]) { const r = R * q; c.globalAlpha = a; c.strokeStyle = renk; c.lineWidth = s * .0026; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke()
    for (let i = 0; i < n; i++) { const t = i * TAU / n, d = TAU / n / 2, u = r * .85; c.beginPath(); c.moveTo(x + Math.cos(t - d) * r, y + Math.sin(t - d) * r); c.quadraticCurveTo(x + Math.cos(t - d * .8) * u * 1.04, y + Math.sin(t - d * .8) * u * 1.04, x + Math.cos(t) * u, y + Math.sin(t) * u); c.quadraticCurveTo(x + Math.cos(t + d * .8) * u * 1.04, y + Math.sin(t + d * .8) * u * 1.04, x + Math.cos(t + d) * r, y + Math.sin(t + d) * r); c.stroke(); c.beginPath(); c.arc(x + Math.cos(t) * r * .94, y + Math.sin(t) * r * .94, r * .014, 0, TAU); c.fillStyle = renk; c.fill() } }
  c.globalAlpha = 1; gul(c, x, y, R * .56, '#f0d28c', .16, s * .002); isik(c, x, y, R * .72, '#134f5b', .86)
}
function kumul(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(103); boya(c, W, H, dik(c, H, [[0, '#f7e6cb'], [.6, '#f5cf9f'], [1, '#e9ac72']])); isik(c, W * .74, H * .68, s * .42, '#fffbe8', .95); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(W * .74, H * .68, s * .045, 0, TAU); c.fill()
  const kum = (y: number, gen: number, f: number, a: string, b: string) => { const yy = (t: number) => H * y - H * gen * Math.sin(t * Math.PI * 1.25 + f); const g = c.createLinearGradient(0, H * (y - gen), 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 60; i++) c.lineTo(i / 60 * W, yy(i / 60)); c.lineTo(W, H); c.fill()
    c.save(); c.clip(); c.strokeStyle = 'rgba(120,60,20,.13)'; c.lineWidth = s * .002; for (let k = 1; k < 16; k++) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(i / 60 * W, yy(i / 60) + k * s * .017 + Math.sin(i * .7 + k) * s * .003); c.stroke() } c.restore() }
  kum(.8, .06, .5, '#e8b078', '#c9834c'); kum(.88, .07, 2.4, '#d6935a', '#a9622f'); kum(.97, .07, .2, '#b86f3a', '#7c4320')
  c.strokeStyle = 'rgba(90,50,25,.6)'; c.lineWidth = s * .003; for (let i = 0; i < 5; i++) { const X = W * (.14 + r() * .2), Y = H * (.65 + r() * .06), k = s * .013; c.beginPath(); c.moveTo(X - k, Y - k * .5); c.quadraticCurveTo(X - k * .4, Y - k * .6, X, Y); c.quadraticCurveTo(X + k * .4, Y - k * .6, X + k, Y - k * .5); c.stroke() }
}
function orman(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(107); boya(c, W, H, dik(c, H, [[0, '#e6eeea'], [.5, '#cfdfd9'], [1, '#8fb0a5']])); isik(c, W * .3, H * .15, s * .6, '#fffdf2', .8)
  for (const [y, h, renk, n] of [[.8, .15, '#a5c0b6', 26], [.88, .2, '#6d9488', 20], [1.0, .27, '#1f4a40', 13]] as [number, number, string, number][]) { const N = Math.round(n * W / s); for (let i = 0; i <= N; i++) { const X = (i + (r() - .5) * .8) * W / N, b = s * h * (.6 + r() * .6), Y = H * y + s * .02; c.fillStyle = renk; c.beginPath(); c.moveTo(X, Y - b); for (let k = 1; k <= 6; k++) { const q = k / 6; c.lineTo(X + b * .2 * q, Y - b * (1 - q) + b * .02); c.lineTo(X + b * .1 * q, Y - b * (1 - q)) } for (let k = 6; k >= 1; k--) { const q = k / 6; c.lineTo(X - b * .1 * q, Y - b * (1 - q)); c.lineTo(X - b * .2 * q, Y - b * (1 - q) + b * .02) } c.fill() } c.fillStyle = renk; c.fillRect(0, H * y, W, H); if (y < 1) { const g = c.createLinearGradient(0, H * y - s * .1, 0, H * y + s * .08); g.addColorStop(0, 'rgba(225,236,231,0)'); g.addColorStop(1, 'rgba(225,236,231,.75)'); c.fillStyle = g; c.fillRect(0, H * y - s * .1, W, s * .3) } }
}
/** Birbirine karışan yumuşak renkler */
function renkGecis(c: Ctx, W: number, H: number, zemin: string, lekeler: [number, number, number, string][]) {
  const b = Math.max(W, H); boya(c, W, H, zemin); for (const [x, y, r, k] of lekeler) isik(c, W * x, H * y, b * r, k, .9); doku(c, W, H, '#ffffff', .05, 3000); doku(c, W, H, '#000000', .05, 3000)
}
function keten(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(109); boya(c, W, H, orta(c, W, H, '#f8f3e8', '#e6dbc6')); c.lineWidth = Math.max(.8, s / 1080); for (let i = 0; i < W + H; i += s * .0045) { c.globalAlpha = .05 + r() * .09; c.strokeStyle = r() < .5 ? '#8d7a58' : '#ffffff'; c.beginPath(); if (i < W) { c.moveTo(i, 0); c.lineTo(i + (r() - .5) * s * .006, H) } else { c.moveTo(0, i - W); c.lineTo(W, i - W + (r() - .5) * s * .006) } c.stroke() } c.globalAlpha = 1
}
function tasDoku(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(113); boya(c, W, H, orta(c, W, H, '#34393b', '#141718')); for (let i = 0; i < 90; i++) isik(c, r() * W, r() * H, s * (.05 + r() * .2), r() < .5 ? '#ffffff' : '#000000', .035); doku(c, W, H, '#ffffff', .1, 5200); isik(c, W * .15, 0, s * .8, '#e9d9b0', .12)
}
function yagmur(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(127); boya(c, W, H, dik(c, H, [[0, '#2b3f4e'], [.6, '#4a6675'], [1, '#6d8a94']])); for (let i = 0; i < 8; i++) bulut(c, r() * W, H * .04, s * .5, '#1c2b36', .35, r)
  c.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = r() * W * 1.1, y = r() * H * .95, h = s * (.02 + r() * .05); c.globalAlpha = .08 + r() * .22; c.strokeStyle = '#dcebf0'; c.lineWidth = s * (.0008 + r() * .0016); c.beginPath(); c.moveTo(x, y); c.lineTo(x - h * .16, y + h); c.stroke() }
  for (let i = 0; i < 34; i++) { const t = r(), x = r() * W, y = H * (.88 + t * .11), q = s * (.012 + t * .035); c.globalAlpha = .4; c.lineWidth = s * .0016; for (const k of [1, .55]) { c.beginPath(); c.ellipse(x, y, q * k, q * k * .28, 0, 0, TAU); c.stroke() } } c.globalAlpha = 1; c.lineCap = 'butt'; isik(c, W / 2, H * .45, s * .6, '#2b3f4e', .35)
}
/** Şehir silueti, doğan güneş ve kuşlar */
function safak(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(131), y = H * .95; boya(c, W, H, dik(c, H, [[0, '#f9dcc4'], [.45, '#f7bfa0'], [.8, '#ef8f7c'], [1, '#c8596a']])); c.save(); c.translate(W / 2, y - s * .05); for (let i = -9; i <= 9; i++) { c.save(); c.rotate(i * .17); const g = c.createLinearGradient(0, 0, 0, -H); g.addColorStop(0, 'rgba(255,248,220,.5)'); g.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(-H * .035, -H); c.lineTo(H * .035, -H); c.fill(); c.restore() } c.restore()
  c.fillStyle = '#fff3d2'; c.beginPath(); c.arc(W / 2, y - s * .06, s * .13, 0, TAU); c.fill(); cami(c, W * .22, y, s * .36, '#8a3a52'); cami(c, W * .8, y, s * .42, '#7a2f4a'); c.fillStyle = '#6a2743'; const n = Math.round(W / s * 26); for (let i = 0; i < n; i++) { const h = s * (.02 + r() * .045), b = W / n; c.fillRect(i * b, y - h, b + 1, H); if (r() < .4) { c.beginPath(); c.moveTo(i * b, y - h); c.lineTo(i * b + b / 2, y - h - s * .016); c.lineTo(i * b + b, y - h); c.fill() } }
  c.strokeStyle = '#7a2f4a'; c.lineWidth = s * .0034; for (const [a, d, q] of [[.4, .69, .02], [.46, .665, .015], [.57, .7, .017], [.62, .672, .012]]) { const X = W * a, Y = H * d, k = s * q; c.beginPath(); c.moveTo(X - k, Y - k * .5); c.quadraticCurveTo(X - k * .4, Y - k * .7, X, Y); c.quadraticCurveTo(X + k * .4, Y - k * .7, X + k, Y - k * .5); c.stroke() }
}

/** Yazı alanı: yanlardan ve üstten pay, alt sınır yükseklik oranı */
const alan = (ust: number, alt: number) => (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * .085, H * ust, W - s * .085, H * alt] }
export const TUM = (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * .085, s * .085, W - s * .085, H - s * .085] }
const altin = { koyu: true, altin: true, ar: '#f3d58c', tr: '#f6f2e8', kaynak: '#e7c878' }
export const TAM_TEMALAR: Tema[] = [
  { ad: 'Kâbe', tonsuz: true, grup: 'Manzara', sahne: 'alt', ...altin, kutu: alan(.06, .66), ciz: kabe },
  { ad: 'Yeşil Kubbe', tonsuz: true, grup: 'Manzara', sahne: 'alt', koyu: false, ar: '#17513a', tr: '#2c3a33', kaynak: '#8a5a1c', kutu: alan(.06, .58), ciz: yesilKubbe },
  { ad: 'Kutup Işığı', grup: 'Gece', koyu: true, ar: '#ffffff', tr: '#eafaf4', kaynak: '#a9f0cf', kutu: alan(.07, .84), ciz: kutup },
  { ad: 'Bulutlar', grup: 'Manzara', koyu: false, ar: '#1f4a63', tr: '#24404f', kaynak: '#9a5a2c', kutu: alan(.09, .8), ciz: bulutlar },
  { ad: 'Samanyolu', grup: 'Gece', koyu: true, ar: '#ffffff', tr: '#eef0fb', kaynak: '#f3d7a8', kutu: alan(.07, .9), ciz: samanyolu },
  { ad: 'Gün Batımında Deniz', grup: 'Manzara', koyu: true, ar: '#ffffff', tr: '#fff6ec', kaynak: '#fff3d6', kutu: alan(.07, .67), ciz: deniz },
  { ad: 'Şafak', grup: 'Manzara', sahne: 'alt', koyu: false, ar: '#6a2140', tr: '#4a2233', kaynak: '#8a2f4a', kutu: alan(.06, .65), ciz: safak },
  { ad: 'Zümrüt Ağ', grup: 'Desen', ...altin, kutu: TUM, ciz: (c, W, H) => ag(c, W, H, '#12644a', '#052a1e', '#e8c873') },
  { ad: 'Lacivert Ağ', grup: 'Desen', ...altin, kutu: TUM, ciz: (c, W, H) => ag(c, W, H, '#1d3d74', '#081631', '#e8c873') },
  { ad: 'Bordo Ağ', grup: 'Desen', ...altin, kutu: TUM, ciz: (c, W, H) => ag(c, W, H, '#7b2338', '#2c0813', '#f0cf9a') },
  { ad: 'Fildişi Ağ', grup: 'Desen', koyu: false, ar: '#14533e', tr: '#2b332e', kaynak: '#946a1c', kutu: TUM, ciz: (c, W, H) => ag(c, W, H, '#fdf9ee', '#eadfc4', '#b08a3c') },
  { ad: 'Kubbe İçi', grup: 'Desen', ...altin, kutu: TUM, ciz: kubbeIci },
  { ad: 'Ebru Akışı', grup: 'Desen', koyu: true, ar: '#ffffff', tr: '#eef6f7', kaynak: '#ecd08a', kutu: TUM, ciz: ebruTam },
  { ad: 'Altın Tozu', grup: 'Gece', ...altin, kutu: TUM, ciz: altinToz },
  { ad: 'Işık Damlaları', grup: 'Gece', koyu: true, ar: '#fff1cf', tr: '#fdf5ea', kaynak: '#f5c877', kutu: TUM, ciz: (c, W, H) => isikTop(c, W, H, [[0, '#2a1626'], [1, '#160c1c']], ['#f0a04a', '#e8c873', '#d0607a', '#f6d9a0'], 139) },
  { ad: 'Kumullar', grup: 'Manzara', koyu: false, ar: '#6b3616', tr: '#4a2c18', kaynak: '#96501f', kutu: alan(.06, .6), ciz: kumul },
  { ad: 'Sisli Orman', grup: 'Manzara', sahne: 'alt', koyu: false, ar: '#1b463c', tr: '#22403a', kaynak: '#7d5a1c', kutu: alan(.06, .64), ciz: orman },
  { ad: 'Yağmur', grup: 'Manzara', koyu: true, ar: '#ffffff', tr: '#f0f6f8', kaynak: '#f3dcae', kutu: alan(.07, .86), ciz: yagmur },
  { ad: 'Pastel Tan', grup: 'Sade', koyu: false, ar: '#5a3350', tr: '#40303c', kaynak: '#95486a', kutu: TUM, ciz: (c, W, H) => renkGecis(c, W, H, '#f8e9e4', [[.05, .05, .6, '#f9cdbb'], [.95, .2, .55, '#e3cdf0'], [.1, .95, .6, '#cfe0f4'], [.95, .95, .5, '#fbe3b8']]) },
  { ad: 'Mor Alaca', grup: 'Sade', koyu: true, ar: '#ffffff', tr: '#f6eefb', kaynak: '#f7cfa0', kutu: TUM, ciz: (c, W, H) => renkGecis(c, W, H, '#2a1850', [[.05, .05, .6, '#5a2a8a'], [1, .25, .5, '#8a2f6a'], [.1, 1, .55, '#1d3a86'], [.95, 1, .5, '#40206e']]) },
  { ad: 'Derin Yeşil', grup: 'Sade', koyu: true, ar: '#ffffff', tr: '#eef8f3', kaynak: '#ecd08a', kutu: TUM, ciz: (c, W, H) => renkGecis(c, W, H, '#0b3a34', [[.1, .02, .6, '#157062'], [1, .3, .5, '#0a4a5a'], [0, 1, .5, '#08281f'], [.9, 1, .5, '#1f6a48']]) },
  { ad: 'Keten', grup: 'Sade', koyu: false, ar: '#2c3a2e', tr: '#33302a', kaynak: '#8f661a', kutu: TUM, ciz: keten },
  { ad: 'Taş Siyahı', grup: 'Sade', koyu: true, ar: '#ffffff', tr: '#f0eee8', kaynak: '#d9b45a', kutu: TUM, ciz: tasDoku },
]
