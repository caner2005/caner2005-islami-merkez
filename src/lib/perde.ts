// Ses perdesi (ezgi çizgisi) analizi: YIN yöntemi, tamamen cihazda çalışır.
// Hafız sesi indirilip çözülür; mikrofon sesi yalnızca anlık incelenir, hiçbir yere kaydedilmez.
import { sesUrl } from './audio'

export const SR = 8000          // analiz örnekleme hızı (insan sesi perdesi için yeterli)
export const ADIM = 0.02        // 20 ms'de bir ölçüm
const PENCERE = 400             // 50 ms pencere
const MIN_HZ = 70, MAX_HZ = 520
const TMIN = Math.floor(SR / MAX_HZ), TMAX = Math.ceil(SR / MIN_HZ)

/** Bir pencerenin perdesini (Hz) döndürür; sessiz/perdesizse 0 */
export function yin(x: Float32Array, bas: number): number {
  const n = PENCERE
  if (bas + n + TMAX > x.length) return 0
  let enerji = 0
  for (let i = 0; i < n; i++) enerji += x[bas + i] * x[bas + i]
  if (enerji / n < 2e-5) return 0
  const d = new Float32Array(TMAX + 1)
  for (let t = 1; t <= TMAX; t++) {
    let s = 0
    for (let i = 0; i < n; i++) { const f = x[bas + i] - x[bas + i + t]; s += f * f }
    d[t] = s
  }
  // birikimli ortalamaya göre normalleştirilmiş fark
  let top = 0
  const c = new Float32Array(TMAX + 1); c[0] = 1
  for (let t = 1; t <= TMAX; t++) { top += d[t]; c[t] = top ? d[t] * t / top : 1 }
  let tau = -1
  for (let t = TMIN; t <= TMAX; t++) {
    if (c[t] < 0.15) { while (t + 1 <= TMAX && c[t + 1] < c[t]) t++; tau = t; break }
  }
  if (tau < 0) return 0
  // parabolik ara değer
  const a = c[tau - 1] ?? c[tau], b = c[tau], e = c[tau + 1] ?? c[tau]
  const pay = a + e - 2 * b
  const kesin = pay ? tau + (a - e) / (2 * pay) : tau
  return SR / kesin
}

/** 8 kHz'e indirger (basit ortalama ile) */
export function indirge(x: Float32Array, sr: number): Float32Array {
  const oran = sr / SR
  const n = Math.floor(x.length / oran), y = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const b = Math.floor(i * oran), e = Math.max(b + 1, Math.floor((i + 1) * oran))
    let s = 0
    for (let j = b; j < e; j++) s += x[j]
    y[i] = s / (e - b)
  }
  return y
}

/** Hz dizisini yarım ses (semiton) dizisine çevirir; perdesiz kareler NaN */
export function semiton(hz: number[]): number[] {
  return hz.map(h => h > 0 ? 12 * Math.log2(h / 100) : NaN)
}

/** Oktav sıçramalarını düzeltir ve kısa boşlukları/titreşimleri yumuşatır */
export function temizle(st: number[]): number[] {
  const y = st.slice()
  // oktav hatası: komşuların ortancasından ~12 yarım ses saparsa katla
  for (let i = 0; i < y.length; i++) {
    if (isNaN(y[i])) continue
    const k = y.slice(Math.max(0, i - 6), i + 7).filter(v => !isNaN(v)).sort((a, b) => a - b)
    const m = k[k.length >> 1]
    while (y[i] - m > 8) y[i] -= 12
    while (m - y[i] > 8) y[i] += 12
  }
  // komşusu az olan noktalar için genel ortancaya göre de oktav düzelt
  const hepsi = y.filter(v => !isNaN(v)).sort((a, b) => a - b), gm = hepsi[hepsi.length >> 1]
  if (hepsi.length) for (let i = 0; i < y.length; i++) { if (isNaN(y[i])) continue; while (y[i] - gm > 9) y[i] -= 12; while (gm - y[i] > 9) y[i] += 12 }
  // tek başına kalan noktaları at (gürültü)
  for (let i = 0; i < y.length; i++) if (!isNaN(y[i]) && isNaN(y[i - 1] ?? NaN) && isNaN(y[i + 1] ?? NaN)) y[i] = NaN
  // 5'li ortanca süzgeç
  const z = y.slice()
  for (let i = 0; i < y.length; i++) {
    if (isNaN(y[i])) continue
    const k = y.slice(Math.max(0, i - 2), i + 3).filter(v => !isNaN(v)).sort((a, b) => a - b)
    z[i] = k[k.length >> 1]
  }
  // ünsüzlerin yarattığı kısa boşlukları (≤160 ms) iki yandaki perde yakınsa doğrusal birleştir
  for (let i = 1; i < z.length; i++) {
    if (!isNaN(z[i]) || isNaN(z[i - 1])) continue
    let j = i
    while (j < z.length && isNaN(z[j])) j++
    if (j < z.length && j - i <= 8 && Math.abs(z[j] - z[i - 1]) < 3)
      for (let k = i; k < j; k++) z[k] = z[i - 1] + (z[j] - z[i - 1]) * (k - i + 1) / (j - i + 1)
    i = j
  }
  return z
}

/** Ortancaya göre ortalar: ses yüksekliği farklı olan kişiler şekil olarak karşılaştırılabilsin */
export function ortala(st: number[]): number[] {
  const k = st.filter(v => !isNaN(v)).sort((a, b) => a - b)
  const m = k.length ? k[k.length >> 1] : 0
  return st.map(v => v - m)
}

export function perdeDizisi(x8: Float32Array): number[] {
  const adim = Math.round(SR * ADIM), r: number[] = []
  for (let b = 0; b + PENCERE + TMAX < x8.length; b += adim) r.push(yin(x8, b))
  return r
}

export type Ezgi = { st: number[]; sure: number }
const onbellek: Record<string, Promise<Ezgi>> = {}

async function sesVerisi(url: string): Promise<ArrayBuffer> {
  if ('caches' in window) {
    const r = await (await caches.open('kiraat-indir')).match(url)
    if (r) return r.arrayBuffer()
  }
  let r: Response
  try { r = await fetch(url, { mode: 'cors' }) } catch { throw new Error('CORS') }
  if (!r.ok) throw new Error('Ses dosyası alınamadı (' + r.status + ').')
  return r.arrayBuffer()
}

/** Hafızın bir ayetteki ezgi çizgisi (yarım ses, ortalanmış) */
export function hafizEzgisi(kari: string, s: number, a: number): Promise<Ezgi> {
  const k = kari + '/' + s + '/' + a
  return onbellek[k] ??= (async () => {
    const buf = await sesVerisi(sesUrl(kari, s, a))
    const ctx = new OfflineAudioContext(1, 1, 44100)
    const ses = await ctx.decodeAudioData(buf)
    const ham = ses.getChannelData(0)
    const x8 = indirge(ham, ses.sampleRate)
    const st = ortala(temizle(semiton(perdeDizisi(x8))))
    return { st, sure: ses.duration }
  })().catch(e => { delete onbellek[k]; throw e })
}

/** İki ezgiyi şekil olarak karşılaştırır (sesli kısımlar zaman olarak eşlenir). 0–100 */
export function benzerlik(a: number[], b: number[]): number {
  const ornek = (x: number[]) => {
    const i0 = x.findIndex(v => !isNaN(v)), i1 = x.length - 1 - [...x].reverse().findIndex(v => !isNaN(v))
    if (i0 < 0 || i1 <= i0) return null
    const p = x.slice(i0, i1 + 1)
    // boşlukları doğrusal doldur
    let son = p[0]
    for (let i = 0; i < p.length; i++) { if (isNaN(p[i])) p[i] = son; else son = p[i] }
    return Array.from({ length: 120 }, (_, j) => p[Math.min(p.length - 1, Math.round(j * (p.length - 1) / 119))])
  }
  const x0 = ornek(a), y0 = ornek(b)
  if (!x0 || !y0) return 0
  const merkez = (v: number[]) => { const m = v.reduce((s, t) => s + t, 0) / v.length; return v.map(t => t - m) }
  const x = merkez(x0), y = merkez(y0)
  // Okuma hızı farklarını tolere etmek için dinamik zaman bükme (DTW), %20 bant
  const N = 120, W = 24, INF = 1e9
  const D = Array.from({ length: N + 1 }, () => new Float64Array(N + 1).fill(INF))
  const geri = Array.from({ length: N + 1 }, () => new Uint8Array(N + 1))
  D[0][0] = 0
  for (let i = 1; i <= N; i++) for (let j = Math.max(1, i - W); j <= Math.min(N, i + W); j++) {
    const m = Math.min(D[i - 1][j - 1], D[i - 1][j], D[i][j - 1])
    geri[i][j] = m === D[i - 1][j - 1] ? 0 : m === D[i - 1][j] ? 1 : 2
    D[i][j] = Math.abs(x[i - 1] - y[j - 1]) + m
  }
  const px: number[] = [], py: number[] = []
  for (let i = N, j = N; i > 0 && j > 0;) { px.push(x[i - 1]); py.push(y[j - 1]); const g = geri[i][j]; if (g === 0) { i--; j-- } else if (g === 1) i--; else j-- }
  const ort = (v: number[]) => v.reduce((s, t) => s + t, 0) / v.length
  const mx = ort(px), my = ort(py)
  let sxy = 0, sxx = 0, syy = 0
  for (let i = 0; i < px.length; i++) { const dx = px[i] - mx, dy = py[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy }
  if (!sxx || !syy) return 0
  const r = Math.max(0, sxy / Math.sqrt(sxx * syy))
  // ortalama fark (yarım ses): büyük farklar puanı düşürür
  let fark = 0
  for (let i = 0; i < px.length; i++) fark += Math.abs(px[i] - py[i])
  fark /= px.length
  return Math.round(r * Math.exp(-fark / 3) * 100)
}

/** Mikrofondan canlı perde ölçümü. Ses hiçbir yere kaydedilmez: gelen ses parçaları yalnızca bellekte
 *  8 kHz'e indirgenip perdesi hesaplanır; durdurulunca hepsi atılır. */
export async function mikrofonBaslat(her: (hz: number) => void): Promise<() => void> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Bu cihaz mikrofona erişimi desteklemiyor.')
  const akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } })
  const ctx = new AudioContext()
  await ctx.resume().catch(() => {})
  const kaynak = ctx.createMediaStreamSource(akis)
  const isl = ctx.createScriptProcessor(2048, 1, 1)
  const sessiz = ctx.createGain(); sessiz.gain.value = 0
  kaynak.connect(isl); isl.connect(sessiz); sessiz.connect(ctx.destination)
  let tampon = new Float32Array(SR * 4), uzun = 0, konum = 0
  const adim = Math.round(SR * ADIM)
  isl.onaudioprocess = e => {
    const p = indirge(e.inputBuffer.getChannelData(0), ctx.sampleRate)
    if (uzun + p.length > tampon.length) { const y = new Float32Array(tampon.length * 2); y.set(tampon.subarray(0, uzun)); tampon = y }
    tampon.set(p, uzun); uzun += p.length
    while (konum + PENCERE + TMAX < uzun) { her(yin(tampon, konum)); konum += adim }
  }
  return () => { isl.onaudioprocess = null; try { kaynak.disconnect(); isl.disconnect() } catch { /* */ } akis.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}) }
}
