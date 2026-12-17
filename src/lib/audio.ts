import { useEffect, useRef, useState } from 'react'
import { getLS, setLS } from './store'
import { indirildiMi, yerelSes } from './indir'

// Ücretsiz ayet ayet kıraat arşivi: everyayah.com
export const KARILER: [string, string][] = [
  ['Alafasy_128kbps', 'Mişari Raşid el-Afasi'],
  ['Husary_128kbps', 'Mahmud Halil el-Husarî'],
  ['Abdul_Basit_Murattal_192kbps', 'Abdulbasit Abdussamed (Murattal)'],
  ['Minshawy_Murattal_128kbps', 'Muhammed Sıddık el-Minşavî'],
  ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman es-Sudeys'],
  ['Ghamadi_40kbps', 'Saad el-Gamidi'],
  ['MaherAlMuaiqly128kbps', 'Mahir el-Muaykılî'],
]
const p3 = (n: number) => String(n).padStart(3, '0')
export const sesUrl = (kari: string, s: number, a: number) => `https://everyayah.com/data/${kari}/${p3(s)}${p3(a)}.mp3`

/** Bir surenin ayetlerini sırayla çalan oynatıcı */
export function useKiraat(s: number, toplam: number) {
  const el = useRef<HTMLAudioElement | null>(null)
  const [kari, setKariS] = useState(() => getLS('kari', KARILER[0][0]))
  const [ayet, setAyet] = useState(0) // 0: çalmıyor, -1: besmele
  const [calis, setCalis] = useState(false)
  const [devam, setDevamS] = useState(() => getLS('kiraatDevam', true))
  const [tekrar, setTekrarS] = useState(() => getLS('kiraatTekrar', 1))
  const [hata, setHata] = useState('')
  const sayac = useRef(1)
  const [sureTekrar, setSureTekrarS] = useState(() => getLS('sureTekrar', 1)) // 0 = sürekli
  const [tur, setTur] = useState(1)
  const turRef = useRef(1)
  const st = useRef({ s, ayet, devam, tekrar, toplam, kari, sureTekrar })
  st.current = { s, ayet, devam, tekrar, toplam, kari, sureTekrar }

  const cal = (a: number) => {
    const audio = el.current ?? (el.current = new Audio())
    const c = st.current
    const url = a === -1 ? sesUrl(c.kari, 1, 1) : sesUrl(c.kari, c.s, a)
    let deneme = 0
    const ind = indirildiMi(c.kari, c.s)
    if (ind) yerelSes(url).then(y => { if (st.current.ayet !== a) return; audio.src = y || url; audio.play().catch(() => {}) })
    else audio.src = url
    audio.onended = () => {
      const c = st.current
      if (c.ayet > 0 && sayac.current < c.tekrar) { sayac.current++; cal(c.ayet); return }
      sayac.current = 1
      if (c.ayet === -1) return cal(1)
      if (c.devam && c.ayet < c.toplam) cal(c.ayet + 1)
      else if (c.devam && (c.sureTekrar === 0 || turRef.current < c.sureTekrar)) { turRef.current++; setTur(turRef.current); cal(c.s !== 1 && c.s !== 9 ? -1 : 1) }
      else { setCalis(false); setAyet(0); turRef.current = 1; setTur(1) }
    }
    // Bağlantı anlık koptuysa 3 kez yeniden dene
    audio.onerror = () => {
      if (st.current.ayet !== a) return
      if (deneme < 3) { deneme++; setTimeout(() => { if (st.current.ayet !== a) return; audio.src = url + '?r=' + deneme; audio.play().catch(() => {}) }, 800 * deneme); return }
      setHata('Ses yüklenemedi. İnternet bağlantınızı kontrol edip ▶ ile tekrar deneyin veya başka bir kâri seçin.'); setCalis(false)
    }
    setHata(''); setAyet(a); st.current.ayet = a; setCalis(true)
    if (!ind) audio.play().catch(e => { if ((e as Error).name === 'NotAllowedError') { setCalis(false); setHata('Telefon sesi otomatik başlatmaya izin vermedi. ▶ düğmesine tekrar dokunun.') } })
  }
  const baslat = (a: number) => { sayac.current = 1; turRef.current = 1; setTur(1); cal(a === 1 && s !== 1 && s !== 9 ? -1 : a) }
  const duraklat = () => { el.current?.pause(); setCalis(false) }
  const surdur = () => { if (el.current && ayet && !hata) { el.current.play().catch(() => cal(ayet)); setCalis(true) } else if (ayet) cal(ayet); else baslat(1) }
  const durdur = () => { el.current?.pause(); setCalis(false); setAyet(0); turRef.current = 1; setTur(1) }
  useEffect(() => () => { el.current?.pause() }, [])
  useEffect(() => { durdur() }, [s]) // eslint-disable-line
  return {
    kari, setKari: (k: string) => { setLS('kari', k); setKariS(k); st.current.kari = k; if (ayet) { sayac.current = 1; cal(ayet) } },
    ayet, calis, hata, devam, tekrar, baslat, tur, sureTekrar, sesEl: () => el.current,
    setSureTekrar: (v: number) => { setLS('sureTekrar', v); setSureTekrarS(v); if (v !== 1) { setLS('kiraatDevam', true); setDevamS(true) } }, duraklat, surdur, durdur,
    setDevam: (v: boolean) => { setLS('kiraatDevam', v); setDevamS(v) },
    setTekrar: (v: number) => { setLS('kiraatTekrar', v); setTekrarS(v) },
  }
}

// Eski sürümün bozuk ses önbelleğini temizle
if (typeof caches !== 'undefined') caches.delete('kiraat').catch(() => {})

/** Tek bir ayeti seçili kâriden çalar (aynı anda tek ses; hata olursa 3 kez yeniden dener) */
let tekEl: HTMLAudioElement | null = null
export function ayetCal(s: number, a: number, bitti?: () => void) {
  tekEl?.pause()
  const u = sesUrl(getLS('kari', KARILER[0][0]), s, a); let d = 0
  const x = tekEl = new Audio(u)
  x.onended = () => bitti?.()
  x.onerror = () => {
    if (tekEl !== x) return
    if (d < 3) { d++; setTimeout(() => { if (tekEl !== x) return; x.src = u + '?r=' + d; x.play().catch(() => {}) }, 800 * d) }
    else { alert('Ses çalınamadı. İnternet bağlantınızı kontrol edin.'); bitti?.() }
  }
  x.play().catch(() => {})
}
export function sesDurdur() { tekEl?.pause(); tekEl = null }

/** Kelime kelime takip verisi olan kâriler (quran-align, CC BY 4.0) */
export const KELIME_KARI = ['Alafasy_128kbps', 'Husary_128kbps', 'Abdul_Basit_Murattal_192kbps', 'Minshawy_Murattal_128kbps', 'Abdurrahmaan_As-Sudais_192kbps']
const zamanOnbellek: Record<string, Promise<number[][] | null>> = {}
export function zamanlar(kari: string, s: number) {
  const k = kari + '/' + p3(s)
  return zamanOnbellek[k] ??= fetch(import.meta.env.BASE_URL + 'data/kelime/' + k + '.json').then(r => r.ok ? r.json() : null).catch(() => { delete zamanOnbellek[k]; return null })
}
/** Okunan kelimeyi #a{ayet} içindeki .w öğelerinde "okunan" sınıfıyla işaretler (React'i her karede yeniden çizmeden) */
export function useKelimeTakip(k: { kari: string; ayet: number; calis: boolean; sesEl: () => HTMLAudioElement | null }, s: number, acik: boolean, kaydir: boolean) {
  useEffect(() => {
    const temizle = () => document.querySelectorAll('.w.okunan').forEach(e => e.classList.remove('okunan'))
    if (!acik || !k.calis || k.ayet < 1 || !KELIME_KARI.includes(k.kari)) { temizle(); return }
    let iptal = false, id = 0, son = -1
    zamanlar(k.kari, s).then(z => {
      const t = z?.[k.ayet - 1]
      if (iptal || !t || !t.length) return
      const kelimeler = () => document.querySelectorAll<HTMLElement>('#a' + k.ayet + ' .w')
      const adim = () => {
        if (iptal) return
        const ms = (k.sesEl()?.currentTime || 0) * 1000
        let i = -1
        for (let j = 0; j < t.length / 2; j++) { if (ms >= t[2 * j] - 60) i = j; else break }
        if (i !== son) {
          temizle(); son = i
          const w = kelimeler()[i]
          if (w) {
            w.classList.add('okunan')
            if (kaydir) { const r = w.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 110) w.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
          }
        }
        id = requestAnimationFrame(adim)
      }
      adim()
    })
    return () => { iptal = true; cancelAnimationFrame(id); temizle() }
  }, [k.kari, k.ayet, k.calis, s, acik, kaydir]) // eslint-disable-line
}

/** Bir ayet sesinden yalnız [bas, son] ms aralığını çalar (Elif-Ba harf örnekleri için) */
let kesitEl: HTMLAudioElement | null = null, kesitZ = 0
export function kesitCal(kari: string, s: number, a: number, bas: number, son: number, bitti?: () => void) {
  kesitEl?.pause(); clearInterval(kesitZ)
  const x = kesitEl = new Audio(sesUrl(kari, s, a)); x.preload = 'auto'
  const b = Math.max(0, bas - 60) / 1000, e = (son + 160) / 1000
  x.addEventListener('loadedmetadata', () => { x.currentTime = b; x.play().catch(() => {}) }, { once: true })
  kesitZ = window.setInterval(() => { if (kesitEl !== x) return clearInterval(kesitZ); if (x.currentTime >= e || x.ended) { x.pause(); clearInterval(kesitZ); bitti?.() } }, 25)
  x.onerror = () => { clearInterval(kesitZ); alert('Ses yüklenemedi. İnternet bağlantınızı kontrol edin.'); bitti?.() }
}
