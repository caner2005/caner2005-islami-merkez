import { useEffect, useRef, useState } from 'react'
import { getLS, setLS } from './store'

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
  const st = useRef({ s, ayet, devam, tekrar, toplam, kari })
  st.current = { s, ayet, devam, tekrar, toplam, kari }

  const cal = (a: number) => {
    const audio = el.current ?? (el.current = new Audio())
    const c = st.current
    audio.src = a === -1 ? sesUrl(c.kari, 1, 1) : sesUrl(c.kari, c.s, a)
    audio.onended = () => {
      const c = st.current
      if (c.ayet > 0 && sayac.current < c.tekrar) { sayac.current++; cal(c.ayet); return }
      sayac.current = 1
      if (c.ayet === -1) return cal(1)
      if (c.devam && c.ayet < c.toplam) cal(c.ayet + 1); else { setCalis(false); setAyet(0) }
    }
    audio.onerror = () => { setHata('Ses yüklenemedi. İnternet bağlantınızı kontrol edin veya başka bir kâri seçin.'); setCalis(false) }
    setHata(''); setAyet(a); st.current.ayet = a; setCalis(true)
    audio.play().catch(() => setCalis(false))
  }
  const baslat = (a: number) => { sayac.current = 1; cal(a === 1 && s !== 1 && s !== 9 ? -1 : a) }
  const duraklat = () => { el.current?.pause(); setCalis(false) }
  const surdur = () => { if (el.current && ayet) { el.current.play(); setCalis(true) } else baslat(1) }
  const durdur = () => { el.current?.pause(); setCalis(false); setAyet(0) }
  useEffect(() => () => { el.current?.pause() }, [])
  useEffect(() => { durdur() }, [s]) // eslint-disable-line
  return {
    kari, setKari: (k: string) => { setLS('kari', k); setKariS(k); st.current.kari = k; if (ayet) { sayac.current = 1; cal(ayet) } },
    ayet, calis, hata, devam, tekrar, baslat, duraklat, surdur, durdur,
    setDevam: (v: boolean) => { setLS('kiraatDevam', v); setDevamS(v) },
    setTekrar: (v: number) => { setLS('kiraatTekrar', v); setTekrarS(v) },
  }
}
