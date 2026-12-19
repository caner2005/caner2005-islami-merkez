// Sesli meal: Vav TV / Vav Radyo kayıtları. Sesler uygulamaya kopyalanmaz, Vav TV sunucusundan çalınır.
import { useEffect, useRef, useState } from 'react'
import { getLS, setLS } from './store'

export type MealKayit = [string, number] // [yol, MB]
export type MealOkuyucu = { id: string; ad: string; sure: Record<string, MealKayit>; cuz: Record<string, MealKayit> }
export type MealDizin = { on: string; kaynak: string; okuyucular: MealOkuyucu[] }
export type MealParca = { tur: 'sure' | 'cuz'; no: number }

let dizin: Promise<MealDizin> | null = null
export function mealDizini() {
  if (!dizin) dizin = fetch(import.meta.env.BASE_URL + 'data/meal-ses.json').then(r => { if (!r.ok) throw new Error('Sesli meal listesi yüklenemedi'); return r.json() })
  dizin.catch(() => (dizin = null))
  return dizin
}

// Cüzlerin başladığı yer [sure, ayet]
export const CUZ_BASI: [number, number][] = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]]
/** Surenin başladığı cüz */
export const sureninCuzu = (s: number) => { let c = 1; CUZ_BASI.forEach(([cs, ca], i) => { if (cs < s || (cs === s && ca === 1)) c = i + 1 }); return c }

export const KAYNAK_MEAL = <>Sesli meal kayıtları: <a href="https://www.vavtv.com.tr/podcast/meal" target="_blank">Vav TV / Vav Radyo</a> (izinle kullanılmaktadır). Sesler Vav TV sunucusundan çalınır, uygulamaya kopyalanmaz. Okunan meal metni, uygulamadaki yazılı Diyanet mealinden farklı olabilir.</>

const sureMb = (x: number) => x >= 10 ? Math.round(x) + ' MB' : x.toFixed(1).replace('.', ',') + ' MB'
export const boyutYaz = sureMb
const zaman = (t: number) => { if (!isFinite(t)) return '–'; const s = Math.floor(t % 60), m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0') }
const mobilVeri = () => (navigator as Navigator & { connection?: { type?: string } }).connection?.type === 'cellular'

/** Meal çalar. parca değişince yeni kaydı yükler; kaldığı yeri hatırlar. */
export function MealCalar({ okuyucu, parca, baslik, on, sonraki, onceki, otomatikBasla, onCal, dur }: {
  okuyucu: MealOkuyucu; parca: MealParca; baslik: string; on: string
  sonraki?: () => void; onceki?: () => void; otomatikBasla?: boolean; onCal?: () => void; dur?: boolean
}) {
  const ses = useRef<HTMLAudioElement | null>(null)
  const [calis, setCalis] = useState(false)
  const [yuk, setYuk] = useState(false)
  const [t, setT] = useState(0)
  const [sure, setSure] = useState(NaN)
  const [hiz, setHiz] = useState(() => getLS('mealHiz', 1))
  const [hata, setHata] = useState('')
  const kayit = okuyucu[parca.tur][String(parca.no)]
  const anahtar = `${okuyucu.id}/${parca.tur}/${parca.no}`
  const st = useRef({ sonraki, otomatik: !!otomatikBasla })
  st.current = { sonraki, otomatik: !!otomatikBasla }

  useEffect(() => {
    const x = ses.current ?? (ses.current = new Audio())
    x.pause(); setCalis(false); setT(0); setSure(NaN); setHata('')
    if (!kayit) return
    x.preload = 'metadata'
    x.src = on + kayit[0]
    x.playbackRate = hiz
    const konumlar = getLS<Record<string, number>>('mealKonum', {})
    const bas = konumlar[anahtar] || 0
    x.onloadedmetadata = () => { setSure(x.duration); if (bas > 5 && bas < x.duration - 10) x.currentTime = bas }
    x.ontimeupdate = () => { setT(x.currentTime); if (Math.floor(x.currentTime) % 5 === 0) { const k = getLS<Record<string, number>>('mealKonum', {}); k[anahtar] = x.currentTime; setLS('mealKonum', k) } }
    x.onplaying = () => { setCalis(true); setYuk(false) }
    x.onpause = () => setCalis(false)
    x.onwaiting = () => setYuk(true)
    x.onerror = () => { setYuk(false); setCalis(false); setHata('Ses yüklenemedi. İnternet bağlantınızı kontrol edin.') }
    x.onended = () => { const k = getLS<Record<string, number>>('mealKonum', {}); delete k[anahtar]; setLS('mealKonum', k); setCalis(false); st.current.sonraki?.() }
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: baslik, artist: okuyucu.ad + ' · Sesli meal', album: 'İslami Dijital Merkez' })
      navigator.mediaSession.setActionHandler('nexttrack', sonraki ? () => sonraki() : null)
      navigator.mediaSession.setActionHandler('previoustrack', onceki ? () => onceki() : null)
    }
    if (st.current.otomatik) { setYuk(true); x.play().then(() => onCal?.()).catch(() => setYuk(false)) }
    return () => { x.pause() }
  }, [anahtar]) // eslint-disable-line
  useEffect(() => () => { ses.current?.pause(); ses.current = null }, [])
  useEffect(() => { if (dur) ses.current?.pause() }, [dur])
  useEffect(() => { if (ses.current) ses.current.playbackRate = hiz; setLS('mealHiz', hiz) }, [hiz])

  const oynat = () => {
    const x = ses.current
    if (!x || !kayit) return
    if (!x.paused) { x.pause(); return }
    if (x.currentTime < 1 && mobilVeri() && kayit[1] > 20 && !confirm(`Bu kayıt ${sureMb(kayit[1])}. Mobil veri kullanıyorsunuz; dinlediğiniz kadarı internetinizden düşer. Devam edilsin mi?`)) return
    setYuk(true); setHata('')
    x.play().then(() => onCal?.()).catch(() => { setYuk(false); setHata('Ses başlatılamadı.') })
  }
  const atla = (d: number) => { const x = ses.current; if (x) x.currentTime = Math.max(0, Math.min((x.duration || 0) - 1, x.currentTime + d)) }

  if (!kayit) return <p className="muted">Bu okuyucunun bu kaydı yok.</p>
  return <div className="meal-calar">
    <div className="meal-calar-ust"><b>{baslik}</b><small>{okuyucu.ad} · {sureMb(kayit[1])}</small></div>
    <input type="range" min={0} max={isFinite(sure) ? sure : 0} step={1} value={t} onChange={e => { if (ses.current) ses.current.currentTime = +e.target.value }} aria-label="Konum" />
    <div className="meal-calar-zaman"><span>{zaman(t)}</span><span>{zaman(sure)}</span></div>
    <div className="meal-calar-dugme">
      {onceki && <button onClick={onceki} title="Önceki">⏮</button>}
      <button onClick={() => atla(-15)} title="15 sn geri">↺15</button>
      <button className="pri meal-oynat" onClick={oynat}>{yuk && !calis ? '…' : calis ? '⏸' : '▶'}</button>
      <button onClick={() => atla(15)} title="15 sn ileri">15↻</button>
      {sonraki && <button onClick={sonraki} title="Sonraki">⏭</button>}
      <select value={hiz} onChange={e => setHiz(+e.target.value)} aria-label="Hız">{[0.75, 1, 1.25, 1.5].map(h => <option key={h} value={h}>{h === 1 ? '1×' : String(h).replace('.', ',') + '×'}</option>)}</select>
    </div>
    {hata && <p style={{ color: '#c64b4b', margin: '.3rem 0 0' }}>{hata}</p>}
  </div>
}
