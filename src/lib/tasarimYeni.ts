// Tasarımcının yeni şablonları: kemer, varak çerçeve, iki renkli kart, dergi sayfası, manzara ve bezemeler
import { yildiz8, type Tema } from './tasarimTema'
type Ctx = CanvasRenderingContext2D
export const TAU = Math.PI * 2
export const rasgele = (t: number) => () => { t = (t * 16807) % 2147483647; return (t - 1) / 2147483646 }
export const dik = (c: Ctx, H: number, r: [number, string][], y0 = 0) => { const g = c.createLinearGradient(0, y0, 0, H); r.forEach(([o, k]) => g.addColorStop(o, k)); return g }
export const isik = (c: Ctx, x: number, y: number, r: number, renk: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, renk); g.addColorStop(1, renk + '00'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore() }
/** Altın varak parlaklığı */
export function varak(c: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const g = c.createLinearGradient(x0, y0, x1, y1); ([[0, '#9c7426'], [.18, '#f4dc97'], [.36, '#c1953c'], [.52, '#fbeeba'], [.7, '#b5862f'], [.86, '#efd183'], [1, '#97701f']] as [number, string][]).forEach(([o, r]) => g.addColorStop(o, r)); return g
}
export function doku(c: Ctx, W: number, H: number, renk: string, a: number, n = 2600) {
  const r = rasgele(29), b = Math.max(.7, W / 1080); c.save(); c.fillStyle = renk
  for (let i = 0; i < n; i++) { c.globalAlpha = r() * a; c.fillRect(r() * W, r() * H, b * (1 + r()), b * (1 + r())) } c.restore()
}
export function yildizlar(c: Ctx, W: number, H: number, n: number, alt: number) {
  const r = rasgele(17), k = Math.min(W, H) / 1080; c.save(); c.fillStyle = '#fff'
  for (let i = 0; i < n; i++) { c.globalAlpha = .25 + r() * .7; c.beginPath(); c.arc(r() * W, r() * H * alt, (r() ** 3 * 2.4 + .6) * k, 0, TAU); c.fill() } c.restore()
}
/** Birbirine geçen çokgenlerden Selçuklu gülü */
export function gul(c: Ctx, x: number, y: number, R: number, renk: string, a: number, kalin: number) {
  c.save(); c.translate(x, y); c.strokeStyle = renk; c.globalAlpha = a; c.lineWidth = kalin
  for (const [o, adim] of [[1, 5], [.72, 5], [.46, 4]]) {
    c.beginPath(); for (let i = 0; i < 12; i++) for (const j of [i, i + adim]) { const t = j * TAU / 12 - Math.PI / 2, px = Math.cos(t) * R * o, py = Math.sin(t) * R * o; if (j === i) c.moveTo(px, py); else c.lineTo(px, py) } c.stroke()
    c.beginPath(); c.arc(0, 0, R * o, 0, TAU); c.stroke()
  }
  c.beginPath(); c.arc(0, 0, R * 1.05, 0, TAU); c.stroke(); c.restore()
}
export function desen(c: Ctx, W: number, H: number, renk: string, a: number, T: number) {
  c.save(); c.globalAlpha = a
  for (let y = 0; y < H + T; y += T) for (let x = 0; x < W + T; x += T) yildiz8(c, x, y, T * .46, renk, false, Math.max(.6, T * .018))
  c.restore()
}

/* ---- 1. İç içe kemerler ---- */
function kemer(c: Ctx, W: number, H: number, zemin: [string, string], kat: string[], altin: boolean, desenRenk: string) {
  const s = Math.min(W, H), g = dik(c, H, [[0, zemin[0]], [1, zemin[1]]]); c.fillStyle = g; c.fillRect(0, 0, W, H)
  desen(c, W, H, desenRenk, .3, s / 9)
  const yol = (d: number) => { const x0 = W * .07 + d, x1 = W - x0, om = H * .37 + d * .5, tp = H * .045 + d * 1.05, m = W / 2
    c.beginPath(); c.moveTo(x0, H + 5); c.lineTo(x0, om); c.bezierCurveTo(x0, om - (om - tp) * .62, m - (m - x0) * .42, tp + (om - tp) * .24, m, tp); c.bezierCurveTo(m + (m - x0) * .42, tp + (om - tp) * .24, x1, om - (om - tp) * .62, x1, om); c.lineTo(x1, H + 5); c.closePath() }
  kat.forEach((r, i) => { c.save(); c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = s * .028; yol(i * s * .037); c.fillStyle = r; c.fill(); c.restore(); yol(i * s * .037 + s * .005); c.strokeStyle = altin ? varak(c, 0, 0, W, H) : '#b58a34'; c.lineWidth = s * (i === kat.length - 1 ? .0045 : .0025); c.stroke() })
}
/* ---- 2. Varak çerçeve ---- */
function varakCerceve(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); const z = c.createRadialGradient(W / 2, H * .4, 0, W / 2, H / 2, Math.max(W, H) * .75); z.addColorStop(0, '#10504b'); z.addColorStop(1, '#04201f'); c.fillStyle = z; c.fillRect(0, 0, W, H); doku(c, W, H, '#ffffff', .07)
  const yol = (m: number, r: number) => { c.beginPath(); c.moveTo(m + r, m); c.lineTo(W - m - r, m); c.arc(W - m, m, r, Math.PI, Math.PI / 2, true); c.lineTo(W - m, H - m - r); c.arc(W - m, H - m, r, -Math.PI / 2, Math.PI, true); c.lineTo(m + r, H - m); c.arc(m, H - m, r, 0, -Math.PI / 2, true); c.lineTo(m, m + r); c.arc(m, m, r, Math.PI / 2, 0, true); c.closePath() }
  c.strokeStyle = varak(c, 0, 0, W, H); c.lineWidth = s * .011; yol(s * .05, s * .085); c.stroke(); c.lineWidth = s * .0022; yol(s * .068, s * .085); c.stroke(); yol(s * .034, s * .085); c.stroke()
  for (const [x, y] of [[s * .068, s * .068], [W - s * .068, s * .068], [s * .068, H - s * .068], [W - s * .068, H - s * .068]]) yildiz8(c, x, y, s * .026, '#e7c878')
}
/* ---- 3. İki renkli kart ---- */
const BOLME = .47
function ikili(c: Ctx, W: number, H: number, ust: [string, string], alt: string, cizgi: string) {
  const s = Math.min(W, H), y = H * BOLME, e = s * .075
  c.fillStyle = alt; c.fillRect(0, 0, W, H); doku(c, W, H, '#7a6a48', .06)
  const yol = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, y - e); c.quadraticCurveTo(W / 2, y + e, 0, y - e); c.closePath() }
  c.save(); yol(); c.clip(); c.fillStyle = dik(c, y, [[0, ust[1]], [1, ust[0]]]); c.fillRect(0, 0, W, H); gul(c, W / 2, y * .42, s * .5, cizgi, .13, s * .002); c.restore()
  c.strokeStyle = varak(c, 0, 0, W, 0); c.lineWidth = s * .007; c.beginPath(); c.moveTo(0, y - e); c.quadraticCurveTo(W / 2, y + e, W, y - e); c.stroke()
  c.fillStyle = alt; c.beginPath(); c.arc(W / 2, y, s * .042, 0, TAU); c.fill(); yildiz8(c, W / 2, y, s * .03, cizgi)
}
const ikiliKutu = (W: number, H: number) => { const s = Math.min(W, H), y = H * BOLME, m = s * .1; return { ust: [m, s * .06, W - m, y - s * .06], alt: [m, y + s * .075, W - m, H - s * .06] } as { ust: Kutu; alt: Kutu } }
type Kutu = [number, number, number, number]
/* ---- 4. Dergi sayfası ---- */
function dergi(c: Ctx, W: number, H: number, zemin: string, cizgi: string, gulA: number) {
  const s = Math.min(W, H); c.fillStyle = zemin; c.fillRect(0, 0, W, H)
  gul(c, W, H, s * .5, cizgi, gulA, s * .0026); c.fillStyle = cizgi; c.fillRect(s * .075, s * .1, s * .008, H - s * .2)
}
/* ---- 5. Çöl gecesi ---- */
function col(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); c.fillStyle = dik(c, H, [[0, '#0b1230'], [.45, '#2b2a5c'], [.75, '#8a4c62'], [1, '#d98a5b']]); c.fillRect(0, 0, W, H); yildizlar(c, W, H, 190, .55)
  const mx = W * .83, my = H * .1; isik(c, mx, my, s * .22, '#fff0c4', .5); c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(mx, my, s * .043, 0, TAU); c.fill()
  const kum: [number, string, string, number][] = [[.76, '#7d4a57', '#5c3548', 1], [.83, '#6a3a45', '#47273a', -1], [.9, '#432538', '#251526', 1]]
  for (const [y, a, b, yon] of kum) { const Y = H * y, d = H * .05 * yon
    c.fillStyle = dik(c, H, [[0, a], [1, b]], Y - H * .05); c.beginPath(); c.moveTo(0, Y + d); c.bezierCurveTo(W * .28, Y - d * 1.5, W * .55, Y + d * 1.7, W, Y - d * .7); c.lineTo(W, H); c.lineTo(0, H); c.fill()
    c.strokeStyle = 'rgba(255,205,160,.28)'; c.lineWidth = s * .002; c.beginPath(); c.moveTo(0, Y + d); c.bezierCurveTo(W * .28, Y - d * 1.5, W * .55, Y + d * 1.7, W, Y - d * .7); c.stroke() }
}
/* ---- 6. Sisli dağlar ---- */
function daglar(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(41); c.fillStyle = dik(c, H, [[0, '#f6efe2'], [.5, '#f3dcc3'], [1, '#d7b9a6']]); c.fillRect(0, 0, W, H)
  isik(c, W * .72, H * .6, s * .5, '#fff7e0', .95)
  const renk = ['#c9b9b5', '#9fa3a6', '#6d8184', '#3f5e61', '#1f3f43']
  renk.forEach((k, i) => { const Y = H * (.67 + i * .066), gen = H * (.06 + i * .006); let n = [r(), r() * .6 + .2, r()]
    for (let t = 0; t < 6; t++) { const m: number[] = []; for (let j = 0; j < n.length - 1; j++) m.push(n[j], (n[j] + n[j + 1]) / 2 + (r() - .5) * .62 / 1.75 ** t); m.push(n[n.length - 1]); n = m }
    c.fillStyle = dik(c, Y + H * .13, [[0, k], [1, k + (i < 4 ? '99' : 'ff')]], Y - gen); c.beginPath(); c.moveTo(0, H); n.forEach((v, j) => c.lineTo(j * W / (n.length - 1), Y - v * gen)); c.lineTo(W, H); c.fill() })
}
/* ---- 7. Kandiller ---- */
function kandiller(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(5); const z = c.createRadialGradient(W / 2, H * .1, 0, W / 2, H * .3, Math.max(W, H)); z.addColorStop(0, '#5a3318'); z.addColorStop(.45, '#27150f'); z.addColorStop(1, '#0d0809'); c.fillStyle = z; c.fillRect(0, 0, W, H)
  for (let i = 0; i < 26; i++) isik(c, r() * W, H * (.35 + r() * .65), s * (.02 + r() * .06), '#ffb45c', .1 + r() * .16)
  for (const [x, y, b] of [[.12, .15, .8], [.31, .085, .62], [.5, .165, 1], [.69, .085, .62], [.88, .15, .8]]) {
    const X = W * x, Y = H * y, k = s * .05 * b; isik(c, X, Y + k * .3, k * 5, '#ffb649', .5)
    c.strokeStyle = '#c99a45'; c.lineWidth = s * .002; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, Y - k * 1.5); c.moveTo(X, Y - k * 1.5); c.lineTo(X - k * .62, Y - k * .5); c.moveTo(X, Y - k * 1.5); c.lineTo(X + k * .62, Y - k * .5); c.stroke()
    c.beginPath(); c.moveTo(X - k * .62, Y - k * .55); c.quadraticCurveTo(X - k * .3, Y - k * .1, X - k * .5, Y + k * .1); c.bezierCurveTo(X - k * 1.25, Y + k * .7, X - k * .6, Y + k * 1.35, X, Y + k * 1.4); c.bezierCurveTo(X + k * .6, Y + k * 1.35, X + k * 1.25, Y + k * .7, X + k * .5, Y + k * .1); c.quadraticCurveTo(X + k * .3, Y - k * .1, X + k * .62, Y - k * .55); c.closePath()
    const g = c.createRadialGradient(X, Y + k * .5, 0, X, Y + k * .5, k * 1.2); g.addColorStop(0, '#fff3c9'); g.addColorStop(.5, '#f2ae48'); g.addColorStop(1, '#9a5518'); c.fillStyle = g; c.fill(); c.strokeStyle = '#f0cf86'; c.stroke()
    c.beginPath(); c.moveTo(X - k * .86, Y + k * .7); c.lineTo(X + k * .86, Y + k * .7); c.strokeStyle = 'rgba(110,55,12,.7)'; c.stroke()
  }
}
/* ---- 8. Suluboya ---- */
function suluboya(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), r = rasgele(23); c.fillStyle = '#fdfbf6'; c.fillRect(0, 0, W, H)
  const leke = (x: number, y: number, R: number, renk: string) => { for (let k = 0; k < 16; k++) { c.save(); c.globalAlpha = .05; c.fillStyle = renk; c.beginPath(); const n = 18, f = r() * TAU, q = Array.from({ length: n }, () => .72 + r() * .42)
    for (let i = 0; i <= n; i++) { const a = f + i * TAU / n, u = f + (i + .5) * TAU / n, d = q[i % n] * R, e = q[(i + 1) % n] * R; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(px, py, x + Math.cos(u) * (d + e) / 2, y + Math.sin(u) * (d + e) / 2 * .8) } c.fill(); c.restore() } }
  leke(W * .02, H * .02, s * .3, '#4f9a86'); leke(W * .3, -H * .03, s * .17, '#8dbf9f'); leke(W * 1.01, H * 1.0, s * .31, '#3f8391'); leke(W * .7, H * 1.04, s * .17, '#d9a45f'); leke(W * .99, H * .1, s * .16, '#e2b87c'); leke(0, H * .93, s * .17, '#8dbf9f')
  c.fillStyle = '#c69a45'; for (let i = 0; i < 46; i++) { const sol = i % 2, x = sol ? r() * W * .42 : W * (.58 + r() * .42), y = sol ? r() * H * .13 : H * (.87 + r() * .13); c.globalAlpha = .35 + r() * .5; c.beginPath(); c.arc(x, y, s * (.0012 + r() * .0035), 0, TAU); c.fill() } c.globalAlpha = 1
}
/* ---- 9. Zeytin dalı ---- */
function dallar(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, W, H); doku(c, W, H, '#8a7850', .08)
  const yaprak = (x: number, y: number, a: number, b: number, renk: string) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = renk; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(b * .45, -b * .24, b, 0); c.quadraticCurveTo(b * .45, b * .2, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = s * .0012; c.beginPath(); c.moveTo(b * .06, 0); c.lineTo(b * .86, 0); c.stroke(); c.restore() }
  const dal = (P: number[], n: number, boy: number) => { const B = (t: number, i: number) => (1 - t) ** 3 * P[i] + 3 * (1 - t) ** 2 * t * P[i + 2] + 3 * (1 - t) * t * t * P[i + 4] + t ** 3 * P[i + 6]
    c.strokeStyle = '#6e7446'; c.lineWidth = s * .004; c.beginPath(); c.moveTo(P[0], P[1]); c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]); c.stroke()
    for (let i = 1; i <= n; i++) { const t = i / n, x = B(t, 0), y = B(t, 1), a = Math.atan2(B(Math.min(1, t), 1) - B(t - .02, 1), B(Math.min(1, t), 0) - B(t - .02, 0)), b = boy * (1.1 - t * .5); if (i === n) yaprak(x, y, a, b, '#7f8f5a'); else for (const d of [-1, 1]) yaprak(x, y, a + d * .72, b, (i + (d > 0 ? 1 : 0)) % 3 ? '#66784a' : '#93a06c')
      if (i % 3 === 1) { c.fillStyle = '#b98b36'; c.beginPath(); c.arc(x + Math.cos(a + 1.5) * boy * .3, y + Math.sin(a + 1.5) * boy * .3, s * .009, 0, TAU); c.fill() } } }
  const kose = () => { dal([-s * .02, s * .3, s * .05, s * .18, s * .1, s * .08, s * .36, s * .055], 9, s * .075); dal([-s * .02, s * .2, s * .03, s * .3, s * .055, s * .38, s * .05, s * .5], 6, s * .062) }
  kose(); c.save(); c.translate(W, H); c.rotate(Math.PI); kose(); c.restore()
  c.strokeStyle = '#b98b36'; c.lineWidth = s * .002; c.strokeRect(s * .085, s * .085, W - s * .17, H - s * .17)
}
/* ---- 10. Örtü kuşağı ---- */
function kusak(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); c.fillStyle = '#0c0c0d'; c.fillRect(0, 0, W, H); c.save(); c.strokeStyle = '#fff'; c.globalAlpha = .045; c.lineWidth = s * .003; const d = s * .03
  for (let y = -d; y < H + d; y += d) { c.beginPath(); for (let x = 0, i = 0; x <= W + d; x += d, i++) c.lineTo(x, y + (i % 2 ? d * .5 : 0)); c.stroke() } c.restore()
  const y0 = H * .075, h = s * .15, al = varak(c, 0, 0, W, h)
  c.fillStyle = al; c.fillRect(0, y0, W, h); c.fillStyle = '#121212'; c.fillRect(0, y0 + h * .07, W, h * .86); c.fillStyle = al; c.fillRect(0, y0 + h * .11, W, h * .025); c.fillRect(0, y0 + h * .865, W, h * .025)
  const n = Math.max(5, Math.round(W / (h * .98))) | 1, T = W / n
  for (let i = 0; i < n; i++) { const x = (i + .5) * T, y = y0 + h / 2; c.strokeStyle = al; c.lineWidth = s * .003; yildiz8(c, x, y, h * .29, '#e0bd68', false, s * .0028); yildiz8(c, x, y, h * .1, '#f1d891'); if (i) { c.fillStyle = al; c.beginPath(); c.moveTo(i * T, y - h * .22); c.lineTo(i * T + h * .07, y); c.lineTo(i * T, y + h * .22); c.lineTo(i * T - h * .07, y); c.fill() } }
  c.fillStyle = al; for (const [y, k] of [[H - s * .07, .008], [H - s * .055, .0025]]) c.fillRect(0, y, W, s * k)
}
/* ---- 11. Ebru ---- */
function ebru(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H), renk = ['#1f4e5f', '#e9dcc0', '#2f7f86', '#c46a4a', '#f3ead6', '#173a48', '#d9a75c'], a = s * .046; c.fillStyle = '#1f4e5f'; c.fillRect(0, 0, W, H)
  for (let i = -4, y = -a * 4; y < H + a * 5; y += a * .62, i++) { c.fillStyle = renk[((i % 7) + 7) % 7]; c.beginPath(); c.moveTo(0, H + 9)
    for (let x = 0; x <= W + 4; x += Math.max(2, W / 260)) { const f = (x / a) % 2, tarak = f < 1 ? f : 2 - f; c.lineTo(x, y + tarak ** 2 * a * 2.1 + Math.sin(x / s * 5 + y / s * 3) * a * .9 + Math.sin(x / s * 13) * a * .22) } c.lineTo(W + 9, H + 9); c.fill() }
}
/* ---- 12. Turkuaz gül ---- */
function turkuaz(c: Ctx, W: number, H: number) {
  const s = Math.min(W, H); c.fillStyle = dik(c, H, [[0, '#0f6d78'], [1, '#08363f']]); c.fillRect(0, 0, W, H)
  for (const [x, y] of [[W, 0], [0, H]]) { gul(c, x, y, s * .36, '#f0d28c', .55, s * .003); gul(c, x, y, s * .52, '#ffffff', .07, s * .002) }
  isik(c, W / 2, H / 2, s * .55, '#0a4650', .8); c.strokeStyle = '#d8b566'; c.lineWidth = s * .003; c.strokeRect(s * .04, s * .04, W - s * .08, H - s * .08)
}

export const pay = (x: number, y = x) => (W: number, H: number): Kutu => { const s = Math.min(W, H); return [s * x, s * y, W - s * x, H - s * y] }
const kemerKutu = (W: number, H: number): Kutu => [W * .2, H * .27, W * .8, H * .95]
export const YENI_TEMALAR: Tema[] = [
  { ad: 'Endülüs Kemeri', grup: 'Klasik', koyu: true, altin: true, ar: '#f3d58c', tr: '#f5efe0', kaynak: '#e3c173', kutu: kemerKutu, ciz: (c, W, H) => kemer(c, W, H, ['#23406b', '#0d1b33'], ['#1b3357', '#132747', '#0b1931'], true, '#e3c173') },
  { ad: 'Fildişi Kemer', grup: 'Klasik', koyu: false, ar: '#0f4a35', tr: '#2c2a25', kaynak: '#94691c', kutu: kemerKutu, ciz: (c, W, H) => kemer(c, W, H, ['#1a6a50', '#0a3a2a'], ['#d9c79c', '#ebdfc1', '#fbf7ec'], false, '#e3c173') },
  { ad: 'Altın Varak', grup: 'Klasik', koyu: true, altin: true, ar: '#f3d58c', tr: '#eef4f1', kaynak: '#e7c878', kutu: pay(.15), ciz: varakCerceve },
  { ad: 'Zümrüt Kart', grup: 'Modern', koyu: false, altin: true, ar: '#f8e7b8', tr: '#26332c', kaynak: '#8a6318', kutu: pay(.1), iki: ikiliKutu, ustRenk: '#ecd08a', ciz: (c, W, H) => ikili(c, W, H, ['#156249', '#073526'], '#faf6ea', '#c79c43') },
  { ad: 'Gül Kurusu Kart', grup: 'Modern', koyu: false, ar: '#fff3e6', tr: '#3a2528', kaynak: '#8c3f4d', kutu: pay(.1), iki: ikiliKutu, ustRenk: '#f3d3c4', ciz: (c, W, H) => ikili(c, W, H, ['#a35564', '#6b2c3c'], '#fdf5f0', '#c98f63') },
  { ad: 'Lacivert Kart', grup: 'Modern', koyu: false, altin: true, ar: '#f8e7b8', tr: '#1f2a3d', kaynak: '#8a6318', kutu: pay(.1), iki: ikiliKutu, ustRenk: '#ecd08a', ciz: (c, W, H) => ikili(c, W, H, ['#23467a', '#0d2144'], '#f7f5ef', '#c79c43') },
  { ad: 'Dergi Krem', grup: 'Modern', koyu: false, hiza: 'left', sabit: true, tirnak: true, ar: '#7a2a2a', tr: '#26221c', kaynak: '#9a3b2c', kutu: (W, H) => { const s = Math.min(W, H); return [s * .135, s * .1, W - s * .1, H - s * .1] }, ciz: (c, W, H) => dergi(c, W, H, '#f4eee1', '#a8452f', .15) },
  { ad: 'Dergi Gece', grup: 'Modern', koyu: true, hiza: 'left', sabit: true, tirnak: true, ar: '#f3d58c', tr: '#f2f0ea', kaynak: '#d9b45a', kutu: (W, H) => { const s = Math.min(W, H); return [s * .135, s * .1, W - s * .1, H - s * .1] }, ciz: (c, W, H) => dergi(c, W, H, '#16181d', '#d9b45a', .15) },
  { ad: 'Çöl Gecesi', grup: 'Manzara', koyu: true, ar: '#ffffff', tr: '#fbeee2', kaynak: '#ffd89a', kutu: (W, H) => { const s = Math.min(W, H); return [s * .09, H * .17, W - s * .09, H * .74] }, ciz: col },
  { ad: 'Sisli Dağlar', grup: 'Manzara', koyu: false, ar: '#1f3f43', tr: '#2b3a3b', kaynak: '#8a4b2c', kutu: (W, H) => { const s = Math.min(W, H); return [s * .1, s * .07, W - s * .1, H * .6] }, ciz: daglar },
  { ad: 'Kandiller', grup: 'Manzara', koyu: true, altin: true, ar: '#ffe3a6', tr: '#fbeedd', kaynak: '#f0bd6a', kutu: (W, H) => { const s = Math.min(W, H); return [s * .1, H * .27, W - s * .1, H - s * .06] }, ciz: kandiller },
  { ad: 'Suluboya', grup: 'Modern', koyu: false, ar: '#1f5a55', tr: '#2d3a38', kaynak: '#a06f22', kutu: pay(.13, .17), ciz: suluboya },
  { ad: 'Zeytin Dalı', grup: 'Klasik', koyu: false, ar: '#3c4a26', tr: '#33352a', kaynak: '#966b1c', kutu: pay(.16, .19), ciz: dallar },
  { ad: 'Örtü Kuşağı', grup: 'Klasik', koyu: true, altin: true, ar: '#f3d58c', tr: '#f3efe4', kaynak: '#dcb863', kutu: (W, H) => { const s = Math.min(W, H); return [s * .1, H * .075 + s * .2, W - s * .1, H - s * .12] }, ciz: kusak },
  { ad: 'Ebru', grup: 'Klasik', koyu: false, ar: '#173a48', tr: '#2a2f30', kaynak: '#a04c30', panel: 'rgba(253,250,242,.96)', kutu: pay(.12), ciz: ebru },
  { ad: 'Turkuaz Gül', grup: 'Klasik', koyu: true, altin: true, ar: '#f8e7b8', tr: '#eef7f6', kaynak: '#f0d28c', kutu: pay(.14), ciz: turkuaz },
]
