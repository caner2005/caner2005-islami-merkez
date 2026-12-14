import { useEffect } from 'react'
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import { getLS, setLS } from './store'

export type BildirimAyar = { acik: boolean; dk: number; vakitler: string[] }
export const VAKIT_ADLARI = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı']
export const varsayilanAyar: BildirimAyar = { acik: false, dk: 10, vakitler: ['İmsak', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'] }

export function vakitler(gun: Date): [string, Date][] {
  const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi
  const pt = new PrayerTimes(new Coordinates(k.lat, k.lng), gun, p)
  return [['İmsak', pt.fajr], ['Güneş', pt.sunrise], ['Öğle', pt.dhuhr], ['İkindi', pt.asr], ['Akşam', pt.maghrib], ['Yatsı', pt.isha]]
}

export async function bildirimGoster(baslik: string, govde: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const opt = { body: govde, icon: './icon.svg', tag: baslik }
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined)
  if (reg) reg.showNotification(baslik, opt); else new Notification(baslik, opt)
}

/** Uygulama açıkken (ya da arka planda canlıyken) her 20 sn'de bir vakitleri kontrol eder */
export function useBildirimZamanlayici() {
  useEffect(() => {
    const kontrol = () => {
      const a = getLS<BildirimAyar>('bildirim', varsayilanAyar)
      if (!a.acik || !('Notification' in window) || Notification.permission !== 'granted') return
      const now = Date.now()
      for (const [ad, t] of vakitler(new Date())) {
        if (!a.vakitler.includes(ad)) continue
        const hedef = t.getTime() - a.dk * 60000, anahtar = ad + t.toDateString()
        if (now >= hedef && now - hedef < 5 * 60000 && getLS('bildirimSon', '') !== anahtar + a.dk) {
          setLS('bildirimSon', anahtar + a.dk)
          const saat = t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
          bildirimGoster(`${ad} vakti${a.dk ? ' yaklaşıyor' : ''}`, a.dk ? `${ad} vaktine ${a.dk} dakika kaldı (${saat}).` : `${ad} vakti girdi (${saat}).`)
        }
      }
    }
    kontrol(); const id = setInterval(kontrol, 20000)
    return () => clearInterval(id)
  }, [])
}
