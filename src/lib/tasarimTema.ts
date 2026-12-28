// Ayet/hadis tasarımcısı için kodla çizilen arka plan temaları
type Ctx = CanvasRenderingContext2D
/** kutu: yazının yerleşeceği alan (piksel olarak sol, üst, sağ, alt). panel: yazının arkasına konan yarı saydam zemin. */
export type Tema = { ad: string; ciz: (c: Ctx, W: number, H: number) => void; ar: string; tr: string; kaynak: string; koyu: boolean; kutu?: (W: number, H: number) => [number, number, number, number]; panel?: string
  /** şablon seçicideki grup */ grup?: string
  /** Arapça yazı altın varak parlaklığında */ altin?: boolean
  /** şablonla gelen hizalama */ hiza?: CanvasTextAlign
  /** başlık en üste, kaynak en alta sabitlenir */ sabit?: boolean
  /** resmin altında veya üstünde çizim var: logo oraya gelirse çizimin üstüne binmez, ayrı bir şeride konur */ sahne?: 'alt' | 'ust' | 'iki'
  /** metnin üstünde büyük tırnak */ tirnak?: boolean
  /** iki renkli kart: Arapça üst alana, meal alt alana yazılır */ iki?: (W: number, H: number) => { ust: [number, number, number, number]; alt: [number, number, number, number] }; ustRenk?: string
  /** mukaddes yapı resimleri: renk tonu değiştirilmez */ tonsuz?: boolean
  /** [zemin, desen]: bu iki rengi kullanıcı değiştirebilir */ renkler?: [string, string]
  /** seçilen renklerle çizer; g desenin belirginliği */ boyali?: (c: Ctx, W: number, H: number, zemin: string, desen: string, g: number) => void }
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
function grad(c: Ctx, W: number, H: number, renkler: string[], radyal = false) {
  const g = radyal ? c.createRadialGradient(W / 2, H * .38, 0, W / 2, H / 2, Math.max(W, H) * .75) : c.createLinearGradient(0, 0, W * .3, H)
  renkler.forEach((r, i) => g.addColorStop(i / (renkler.length - 1), r)); c.fillStyle = g; c.fillRect(0, 0, W, H)
}
function yildizDesen(c: Ctx, W: number, H: number, renk: string, alfa: number, T: number) {
  c.save(); c.globalAlpha = alfa; c.strokeStyle = renk; c.lineWidth = Math.max(1, T / 45)
  for (let y = -T; y < H + T; y += T) for (let x = -T; x < W + T; x += T) {
    const cx = x + T / 2, cy = y + T / 2, r = T * .42
    for (const d of [0, Math.PI / 4]) { c.beginPath(); for (let k = 0; k < 4; k++) { const a = d + k * Math.PI / 2; c.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) } c.closePath(); c.stroke() }
    c.beginPath(); c.arc(cx, cy, r * .32, 0, Math.PI * 2); c.stroke()
    c.beginPath(); c.moveTo(x, y + T / 2); c.lineTo(x + T * .08, y + T / 2); c.moveTo(x + T / 2, y); c.lineTo(x + T / 2, y + T * .08); c.stroke()
  }
  c.restore()
}
function yildizlar(c: Ctx, W: number, H: number, n: number, ust = 1) {
  const r = rnd(7); c.save()
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H * ust, s = r() * 1.8 + .4; c.globalAlpha = .3 + r() * .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s * W / 1080, 0, Math.PI * 2); c.fill() }
  c.restore()
}
function hilal(c: Ctx, x: number, y: number, R: number, renk: string) {
  const o = document.createElement('canvas'); o.width = o.height = Math.ceil(R * 2.6); const k = o.getContext('2d')!
  k.fillStyle = renk; k.shadowColor = renk; k.shadowBlur = R * .35; k.beginPath(); k.arc(R * 1.3, R * 1.3, R, 0, Math.PI * 2); k.fill()
  k.globalCompositeOperation = 'destination-out'; k.shadowBlur = 0; k.beginPath(); k.arc(R * 1.3 + R * .45, R * 1.3 - R * .2, R * .88, 0, Math.PI * 2); k.fill()
  c.drawImage(o, x - R * 1.3, y - R * 1.3)
}
function camiSilueti(c: Ctx, W: number, H: number, renk: string, olcek = 1) {
  const s = Math.min(W, H) / 1080 * olcek, z = H, cx = W / 2
  c.save(); c.fillStyle = renk; c.beginPath(); c.moveTo(0, z)
  const kubbe = (x: number, w: number, h: number, taban: number) => { c.rect(x - w / 2, z - taban, w, taban); c.moveTo(x - w / 2, z - taban); c.quadraticCurveTo(x - w / 2, z - taban - h, x, z - taban - h * 1.05); c.quadraticCurveTo(x + w / 2, z - taban - h, x + w / 2, z - taban); c.rect(x - 2 * s, z - taban - h * 1.05 - 26 * s, 4 * s, 26 * s) }
  const minare = (x: number, h: number) => { c.rect(x - 9 * s, z - h, 18 * s, h); c.moveTo(x - 9 * s, z - h); c.lineTo(x, z - h - 60 * s); c.lineTo(x + 9 * s, z - h); c.rect(x - 13 * s, z - h * .72, 26 * s, 7 * s) }
  c.fill(); c.beginPath()
  kubbe(cx, 300 * s, 170 * s, 120 * s); kubbe(cx - 210 * s, 140 * s, 80 * s, 80 * s); kubbe(cx + 210 * s, 140 * s, 80 * s, 80 * s)
  c.rect(cx - 330 * s, z - 70 * s, 660 * s, 70 * s); minare(cx - 360 * s, 420 * s); minare(cx + 360 * s, 420 * s)
  c.rect(0, z - 22 * s, W, 22 * s); c.fill(); c.restore()
}
function cerceve(c: Ctx, W: number, H: number, renk: string, cift = true) {
  const m = Math.min(W, H) * .035; c.save(); c.strokeStyle = renk; c.lineWidth = Math.min(W, H) * .005
  c.strokeRect(m, m, W - 2 * m, H - 2 * m)
  if (cift) { const n = m * 1.45; c.lineWidth /= 2; c.strokeRect(n, n, W - 2 * n, H - 2 * n) }
  c.restore()
}
function mihrap(c: Ctx, W: number, H: number, cizgi: string, dolgu: string) {
  const s = Math.min(W, H), x0 = W * .12, x1 = W * .88, alt = H * .93, omuz = H * .34, tepe = H * .07
  const yol = (d: number) => { c.beginPath(); c.moveTo(x0 + d, alt); c.lineTo(x0 + d, omuz); c.bezierCurveTo(x0 + d, omuz - (omuz - tepe) * .55, W / 2 - s * .07, tepe + d * .6, W / 2, tepe + d); c.bezierCurveTo(W / 2 + s * .07, tepe + d * .6, x1 - d, omuz - (omuz - tepe) * .55, x1 - d, omuz); c.lineTo(x1 - d, alt); c.closePath() }
  c.save(); yol(0); c.fillStyle = dolgu; c.fill(); c.lineWidth = s * .008; c.strokeStyle = cizgi; c.stroke(); yol(s * .025); c.lineWidth = s * .003; c.stroke(); c.restore()
  // kandil
  c.save(); c.strokeStyle = cizgi; c.fillStyle = cizgi; c.lineWidth = s * .003; const kx = W / 2, ky = tepe + s * .2
  c.beginPath(); c.moveTo(kx, tepe + s * .03); c.lineTo(kx, ky - s * .03); c.stroke()
  c.globalAlpha = .9; c.beginPath(); c.moveTo(kx - s * .03, ky - s * .03); c.lineTo(kx + s * .03, ky - s * .03); c.lineTo(kx + s * .045, ky + s * .02); c.lineTo(kx, ky + s * .07); c.lineTo(kx - s * .045, ky + s * .02); c.closePath(); c.fill()
  c.globalAlpha = .35; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(kx, ky + s * .015, s * .06, 0, Math.PI * 2); c.fill(); c.restore()
}
function tezhip(c: Ctx, W: number, H: number) {
  const b = Math.min(W, H) * .06, s = b / 2
  c.save(); c.fillStyle = '#c9a646'; c.fillRect(0, 0, W, b); c.fillRect(0, H - b, W, b); c.fillRect(0, 0, b, H); c.fillRect(W - b, 0, b, H)
  c.fillStyle = '#1e4f74'; c.fillRect(b * .18, b * .18, W - b * .36, b * .14); c.fillRect(b * .18, H - b * .32, W - b * .36, b * .14); c.fillRect(b * .18, b * .18, b * .14, H - b * .36); c.fillRect(W - b * .32, b * .18, b * .14, H - b * .36)
  const motif = (x: number, y: number) => { c.fillStyle = '#7a1f2b'; c.beginPath(); c.arc(x, y, s * .38, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f6dd8f'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .55, s * .22, s * .1, a, 0, Math.PI * 2); c.fill() } }
  for (let x = b * 1.2; x < W - b; x += b * 1.2) { motif(x, b * .62); motif(x, H - b * .62) }
  for (let y = b * 1.2; y < H - b; y += b * 1.2) { motif(b * .62, y); motif(W - b * .62, y) }
  c.strokeStyle = '#8c6a1c'; c.lineWidth = 3; c.strokeRect(b, b, W - 2 * b, H - 2 * b); c.restore()
}
function mermer(c: Ctx, W: number, H: number) {
  grad(c, W, H, ['#fbfaf7', '#eceae4', '#f7f5f0']); const r = rnd(3); c.save()
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = .05 + r() * .12; c.strokeStyle = r() > .5 ? '#7d7a72' : '#b8b2a3'; c.lineWidth = .6 + r() * 3.2 * W / 1080
    c.beginPath(); let x = r() * W, y = -20; c.moveTo(x, y)
    while (y < H + 20) { const nx = x + (r() - .5) * W * .25, ny = y + H * (.08 + r() * .12); c.quadraticCurveTo(x + (r() - .5) * W * .2, (y + ny) / 2, nx, ny); x = nx; y = ny }
    c.stroke()
  }
  c.restore()
}
function cini(c: Ctx, W: number, H: number) {
  c.fillStyle = '#f5f8fb'; c.fillRect(0, 0, W, H)
  const T = Math.min(W, H) / 9
  const karo = (x: number, y: number) => {
    c.fillStyle = '#1d5fa3'; c.fillRect(x, y, T, T); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + T / 2, y + T / 2, T * .36, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x + T / 2, y + T / 2, T * .12, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#2a9d8f'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; c.beginPath(); c.ellipse(x + T / 2 + Math.cos(a) * T * .24, y + T / 2 + Math.sin(a) * T * .24, T * .1, T * .05, a, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#ffffff'; for (const [dx, dy] of [[0, 0], [T, 0], [0, T], [T, T]]) { c.beginPath(); c.arc(x + dx, y + dy, T * .13, 0, Math.PI * 2); c.fill() }
  }
  for (let x = 0; x < W; x += T) { karo(x, 0); karo(x, H - T) }
  for (let y = T; y < H - T; y += T) { karo(0, y); karo(W - T, y) }
  c.strokeStyle = '#1d5fa3'; c.lineWidth = 4; c.strokeRect(T * 1.15, T * 1.15, W - T * 2.3, H - T * 2.3)
}
function vinyet(c: Ctx, W: number, H: number, guc = .55) {
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${guc})`); c.fillStyle = g; c.fillRect(0, 0, W, H)
}

/** Kenarlardan eşit boşluk bırakan yazı alanı (m: kısa kenarın oranı) */
const pay = (m: number) => (W: number, H: number): [number, number, number, number] => { const p = Math.min(W, H) * m; return [p, p, W - p, H - p] }
/** Altta cami silueti olan temalarda yazı silüetin üstünde kalır */
const silUstu = (ust: number, olcek: number) => (W: number, H: number): [number, number, number, number] => { const s = Math.min(W, H), p = s * .1; return [p, H * ust, W - p, H - (480 * olcek * s / 1080) - s * .06] }

/** Sekiz köşeli yıldız (Rub'ul-hizb) */
export function yildiz8(c: Ctx, x: number, y: number, r: number, renk: string, dolu = true, kalin = 0) {
  c.save(); if (dolu) c.fillStyle = renk; else { c.strokeStyle = renk; c.lineWidth = kalin || r * .06 }
  for (const d of [0, Math.PI / 4]) { c.beginPath(); for (let k = 0; k < 4; k++) { const a = d + k * Math.PI / 2; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) } c.closePath(); if (dolu) c.fill(); else c.stroke() }
  if (!dolu) { c.beginPath(); c.arc(x, y, r * .42, 0, Math.PI * 2); c.stroke() }
  c.restore()
}
function kose(c: Ctx, W: number, H: number, renk: string, m: number) {
  for (const [x, y] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) yildiz8(c, x, y, m * .55, renk)
}
function gurultu(c: Ctx, W: number, H: number, renk: string, n: number, alfa: number) {
  const r = rnd(11); c.save(); c.fillStyle = renk
  for (let i = 0; i < n; i++) { c.globalAlpha = r() * alfa; const s = (r() * 2.2 + .4) * W / 1080; c.fillRect(r() * W, r() * H, s, s) }
  c.restore()
}
/** Ortada madalyonlu, iki yana incelen tezhip başlığı */
function basBezek(c: Ctx, W: number, y: number, renk: string, ic: string) {
  const s = Math.min(W, 1080) / 1080, cx = W / 2, L = W * .3
  c.save(); const g = c.createLinearGradient(cx - L, 0, cx + L, 0); g.addColorStop(0, renk + '00'); g.addColorStop(.5, renk); g.addColorStop(1, renk + '00')
  c.strokeStyle = g; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(cx - L, y); c.lineTo(cx + L, y); c.stroke()
  c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(cx - L * .8, y - 9 * s); c.lineTo(cx + L * .8, y - 9 * s); c.moveTo(cx - L * .8, y + 9 * s); c.lineTo(cx + L * .8, y + 9 * s); c.stroke()
  c.fillStyle = ic; c.strokeStyle = renk; c.lineWidth = 3 * s; c.beginPath(); c.ellipse(cx, y, 62 * s, 24 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke()
  yildiz8(c, cx, y, 15 * s, renk); for (const d of [-1, 1]) { c.fillStyle = renk; c.beginPath(); c.arc(cx + d * 40 * s, y, 4.5 * s, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(cx + d * 78 * s, y, 6 * s, 0, Math.PI * 2); c.fill() }
  c.restore()
}
function parsomen(c: Ctx, W: number, H: number) {
  grad(c, W, H, ['#f8efd6', '#efdfb6', '#e4cc95'], true); gurultu(c, W, H, '#7a5a26', 9000, .16)
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .72); g.addColorStop(0, 'rgba(110,70,20,0)'); g.addColorStop(1, 'rgba(110,70,20,.38)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
  const s = Math.min(W, H); basBezek(c, W, s * .085, '#a67c2e', '#1e3d5c'); basBezek(c, W, H - s * .085, '#a67c2e', '#1e3d5c')
}
function geceYildizi(c: Ctx, W: number, H: number) {
  grad(c, W, H, ['#1a2a58', '#0c1636', '#060b1e'], true); yildizlar(c, W, H, 90, 1)
  const s = Math.min(W, H); c.save(); c.globalAlpha = .07; yildiz8(c, W / 2, H / 2, s * .46, '#e8c873', false, s * .006); c.globalAlpha = .045; yildiz8(c, W / 2, H / 2, s * .34, '#e8c873', false, s * .004); c.restore()
  vinyet(c, W, H, .4); cerceve(c, W, H, '#c9a646', false)
}
function minimal(c: Ctx, W: number, H: number) {
  c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H); const s = Math.min(W, H), m = s * .07
  c.save(); c.strokeStyle = '#c4a052'; for (const y of [m, H - m]) { c.lineWidth = s * .0025; c.beginPath(); c.moveTo(W * .3, y); c.lineTo(W * .45, y); c.moveTo(W * .55, y); c.lineTo(W * .7, y); c.stroke(); yildiz8(c, W / 2, y, s * .016, '#c4a052') } c.restore()
}
function siyahAltin(c: Ctx, W: number, H: number) {
  grad(c, W, H, ['#22201c', '#0d0c0a', '#050505'], true); yildizDesen(c, W, H, '#d9b45a', .05, Math.min(W, H) / 6); vinyet(c, W, H, .5)
  const m = Math.min(W, H) * .045; cerceve(c, W, H, '#d9b45a'); kose(c, W, H, '#d9b45a', m)
}

export const TEMALAR: Tema[] = [
  { ad: 'Zümrüt Desen', koyu: true, ar: '#ffffff', tr: '#eef6f1', kaynak: '#e8c873', panel: 'rgba(3,38,26,.62)', kutu: pay(.12), ciz: (c, W, H) => { grad(c, W, H, ['#14805a', '#0b4f37', '#062e20'], true); yildizDesen(c, W, H, '#e8c873', .13, Math.min(W, H) / 6); vinyet(c, W, H, .45); cerceve(c, W, H, '#d9b45a'); kose(c, W, H, '#d9b45a', Math.min(W, H) * .035) } },
  { ad: 'Parşömen', koyu: false, ar: '#2a1c0c', tr: '#3b2c1a', kaynak: '#8a3b12', kutu: (W, H) => { const s = Math.min(W, H); return [s * .12, s * .17, W - s * .12, H - s * .17] }, ciz: parsomen },
  { ad: 'Gece Yıldızı', koyu: true, ar: '#ffffff', tr: '#dfe6f5', kaynak: '#e8c873', kutu: pay(.12), ciz: geceYildizi },
  { ad: 'Hilal Gecesi', koyu: true, ar: '#ffffff', tr: '#e6ecf7', kaynak: '#f2d27a', kutu: silUstu(.16, .62), ciz: (c, W, H) => { grad(c, W, H, ['#0a1630', '#14264d', '#2b2f5e']); yildizlar(c, W, H, 220, .7); hilal(c, W * .86, H * .09, Math.min(W, H) * .05, '#f6e3a1'); camiSilueti(c, W, H, '#070d1d', .62) } },
  { ad: 'Siyah Altın', koyu: true, ar: '#f3d58c', tr: '#f1ede4', kaynak: '#d9b45a', kutu: pay(.13), ciz: siyahAltin },
  { ad: 'Mihrap', koyu: true, ar: '#fff7dc', tr: '#f3efe2', kaynak: '#e8c873', kutu: (W, H) => [W * .2, H * .4, W * .8, H * .89], ciz: (c, W, H) => { grad(c, W, H, ['#0e4d4f', '#083436']); yildizDesen(c, W, H, '#e8c873', .07, Math.min(W, H) / 5); mihrap(c, W, H, '#d9b45a', 'rgba(4,30,32,.6)') } },
  { ad: 'Minimal', koyu: false, ar: '#123a2a', tr: '#2e2e2e', kaynak: '#a8842e', kutu: pay(.15), ciz: minimal },
  { ad: 'Altın Tezhip', koyu: false, ar: '#1d2a24', tr: '#2b2b2b', kaynak: '#7a1f2b', kutu: (W, H) => { const b = Math.min(W, H) * .06; return [b + W * .08, b + H * .07, W - b - W * .08, H - b - H * .07] }, ciz: (c, W, H) => { grad(c, W, H, ['#fbf3dc', '#f1e3bb']); yildizDesen(c, W, H, '#b8913a', .06, Math.min(W, H) / 7); tezhip(c, W, H) } },
  { ad: 'Gün Batımı', koyu: true, ar: '#ffffff', tr: '#fff4e6', kaynak: '#ffe0a3', kutu: silUstu(.09, .7), ciz: (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); [['#2c1b4d', 0], ['#7b2f5c', .4], ['#d9643a', .72], ['#f2b35a', 1]].forEach(([r, o]) => g.addColorStop(o as number, r as string)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = .5; c.fillStyle = '#ffd28a'; c.beginPath(); c.arc(W / 2, H * .92, Math.min(W, H) * .17, 0, Math.PI * 2); c.fill(); c.restore(); camiSilueti(c, W, H, '#1c1030', .7) } },
  { ad: 'Mermer', koyu: false, ar: '#0f4a35', tr: '#2b2b2b', kaynak: '#8c6a1c', kutu: pay(.12), ciz: (c, W, H) => { mermer(c, W, H); cerceve(c, W, H, '#b8913a'); kose(c, W, H, '#b8913a', Math.min(W, H) * .035) } },
  { ad: 'Bordo Kadife', koyu: true, ar: '#fff3d6', tr: '#f7ece6', kaynak: '#e8c873', panel: 'rgba(40,4,14,.5)', kutu: pay(.12), ciz: (c, W, H) => { grad(c, W, H, ['#8a1f33', '#5a1022', '#2e0712'], true); yildizDesen(c, W, H, '#e8c873', .1, Math.min(W, H) / 4); vinyet(c, W, H, .5); cerceve(c, W, H, '#d9b45a'); kose(c, W, H, '#d9b45a', Math.min(W, H) * .035) } },
  { ad: 'İznik Çini', koyu: false, ar: '#123a6b', tr: '#1f2b38', kaynak: '#b0322a', panel: 'rgba(255,255,255,.9)', kutu: (W, H) => { const m = Math.min(W, H) / 9 * 1.55; return [m, m, W - m, H - m] }, ciz: cini },
  { ad: 'Lacivert Sade', koyu: true, ar: '#ffffff', tr: '#dfe7f2', kaynak: '#e8c873', kutu: pay(.12), ciz: (c, W, H) => { grad(c, W, H, ['#1b2c4f', '#0c1730']); yildizlar(c, W, H, 70, 1); cerceve(c, W, H, '#c9a646', false) } },
  { ad: 'Krem Sade', koyu: false, ar: '#1d2a24', tr: '#2b2b2b', kaynak: '#8c6a1c', kutu: pay(.12), ciz: (c, W, H) => { grad(c, W, H, ['#fbf7ec', '#efe5cc']); cerceve(c, W, H, '#b8913a'); kose(c, W, H, '#b8913a', Math.min(W, H) * .035) } },
]
