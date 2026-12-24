import type { VakitDurum } from './vakit'

type Renk3 = [string, string, string]
const DK = 60000
const kar = (a: string, b: string, o: number) => '#' + [1, 3, 5].map(i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * o).toString(16).padStart(2, '0') }).join('')

/** Günün vakitlerine göre gökyüzü renkleri (üst, orta, ufuk); beyaz yazı her saatte okunsun diye koyu tonlar */
function duraklar([imsak, gunes, ogle, ikindi, aksam, yatsi]: number[]): [number, Renk3][] {
  const gece: Renk3 = ['#060a1f', '#0e1738', '#1c2a55']
  return [
    [imsak - 20 * DK, gece],
    [imsak + (gunes - imsak) * .5, ['#17214f', '#4b3a70', '#b0644f']],
    [gunes, ['#28477f', '#8d5f74', '#cf8040']],
    [gunes + 70 * DK, ['#1a5a96', '#2f79b0', '#5b93b5']],
    [ogle, ['#0d4b87', '#1c6cab', '#3885b8']],
    [ikindi, ['#1b558c', '#3d789f', '#a38148']],
    [aksam - 25 * DK, ['#2b3f77', '#94525b', '#c97536']],
    [aksam, ['#212858', '#74355c', '#c0592f']],
    [aksam + (yatsi - aksam) * .55, ['#10163a', '#2f2452', '#66364f']],
    [yatsi + 10 * DK, gece],
  ]
}
function renkler(v: number[], now: number): Renk3 {
  const d = duraklar(v)
  if (now <= d[0][0]) return d[0][1]
  for (let i = 1; i < d.length; i++) if (now <= d[i][0]) { const o = (now - d[i - 1][0]) / Math.max(1, d[i][0] - d[i - 1][0]); return d[i][1].map((r, k) => kar(d[i - 1][1][k], r, o)) as Renk3 }
  return d[d.length - 1][1]
}

const YILDIZ = Array.from({ length: 80 }, (_, i) => ({ x: (i * 61.8 + 7) % 100, y: (i * 37.3 + 5) % 62, r: .8 + (i % 4) * .35, g: (i * .37) % 4 }))
  .filter(y => y.x > 72 || y.y < 10) // yazıların üstüne binmesin

/** Ana sayfadaki vakit kartının canlı gökyüzü: güneş, ay, yıldızlar ve bulutlar saate göre değişir */
export function Gokyuzu({ v, now }: { v: VakitDurum; now: Date }) {
  const t = v.bugun.map(d => +d), n = +now
  const [a, b, c] = renkler(t, n)
  const [imsak, gunes, , , aksam, yatsi] = t
  const gunduz = n >= gunes && n <= aksam
  // 0: gündüz, 1: tam gece
  const gece = gunduz ? 0 : n > aksam ? Math.min(1, (n - aksam) / Math.max(1, yatsi - aksam)) : n < imsak ? 1 : Math.max(0, 1 - (n - imsak) / Math.max(1, gunes - imsak))
  const o = gunduz ? (n - gunes) / Math.max(1, aksam - gunes) : 0
  // güneş kartın sağ yarısında doğar, yükselir ve batar
  const gx = 70 + o * 24, gy = 58 - Math.sin(o * Math.PI) * 42
  const alcak = 1 - Math.sin(o * Math.PI)
  return <div className="gok" aria-hidden="true" style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 55%, ${c} 100%)` }}>
    {gece > 0 && <div className="gok-yildizlar" style={{ opacity: gece }}>{YILDIZ.map((y, i) => <i key={i} style={{ left: y.x + '%', top: y.y + '%', width: y.r * 2, height: y.r * 2, animationDelay: y.g + 's' }} />)}</div>}
    {gece > .35 && <svg className="gok-ay" viewBox="0 0 60 60" style={{ opacity: gece }}><circle cx="30" cy="30" r="27" fill="#fff6d8" opacity=".1" /><path d="M37 12a19 19 0 1 0 0 36 15.500 15.500 0 0 1 0-36z" fill="#fdf0c4" /></svg>}
    {gunduz && <div className="gok-gunes" style={{ left: gx + '%', top: gy + '%', background: `radial-gradient(circle, ${kar('#fff6cf', '#ffd9a0', alcak)} 0 34%, ${kar('#ffe58a', '#ff9d4d', alcak)} 60%)` }} />}
    {gunduz && <><i className="gok-bulut b1" /><i className="gok-bulut b2" /></>}
    <svg className="gok-cami" viewBox="0 0 400 70" preserveAspectRatio="xMidYMax slice"><path d="M0 70V58h40v-6h18v6h52V50h12v-6q0-3 4-3V20l3-9 3 9v21h6v9h14q2-22 28-27l0-6 1-3 1 3v6q26 5 28 27h14v-9h6V20l3-9 3 9v21q4 0 4 3v6h12v8h48v-9q8-10 18-10t18 10v9h120v12z" /></svg>
  </div>
}
