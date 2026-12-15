import { useEffect, useState } from 'react'
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import { Capacitor } from '@capacitor/core'
import { getLS, setLS } from './store'

/** ozel: her vakit için ayrı seçilen ses (yoksa genel ses kullanılır) */
export type BildirimAyar = { acik: boolean; dk: number; vakitler: string[]; ses: string; ozel?: Record<string, string> }
export const VAKIT_ADLARI = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı']
export const SESLER: [string, string][] = [
  ['makam', 'Makamlı ezan · her vakte kendi makamı (önerilen)'],
  ['sabah-saba', 'Sabah ezanı · Saba makamı (Fatih Koca, 4 dk)'], ['ogle-ussak', 'Öğle ezanı · Uşşak makamı (Nurettin Okumuş, 4 dk)'],
  ['ikindi-rast', 'İkindi ezanı · Rast makamı (Nurettin Okumuş, 3,5 dk)'], ['aksam-segah', 'Akşam ezanı · Segâh makamı (Nurettin Okumuş, 2 dk)'],
  ['yatsi-hicaz', 'Yatsı ezanı · Hicaz makamı (Nurettin Okumuş, 3,5 dk)'],
  ['ezan1', 'Ezan 1 · tam (2 dk 40 sn)'], ['ezan2', 'Ezan 2 · tam (2 dk 33 sn)'], ['ezan3', 'Ezan 3 · kısa okuyuş (1 dk 25 sn)'], ['ezan-giris', 'Ezan girişi · ilk tekbirler (31 sn)'],
  ['ney', 'Ney nağmesi (14 sn)'], ['ney-kisa', 'Kısa ney nağmesi (7 sn)'], ['zil', 'Yumuşak zil (7 sn)'], ['', 'Sessiz (yalnız bildirim)']]
/** Her vakte geleneksel makamıyla okunmuş ezan */
export const MAKAM: Record<string, string> = { İmsak: 'sabah-saba', Öğle: 'ogle-ussak', İkindi: 'ikindi-rast', Akşam: 'aksam-segah', Yatsı: 'yatsi-hicaz' }
export const ezanMi = (ses: string) => ses.startsWith('ezan') || ses === 'makam' || Object.values(MAKAM).includes(ses)
/** O vakte uygun sesler: Güneş namaz vakti değildir, ezan okunmaz; "es-salâtü hayrun mine'n-nevm"
 *  içeren sabah ezanı yalnız imsakta, diğer tam ezanlar imsakta çalınmaz. */
export const vakteUygun = (ad: string, ses: string) => {
  if (ad === 'Güneş') return !ezanMi(ses)
  if (ses === 'sabah-saba') return ad === 'İmsak'
  if (ad === 'İmsak') return !ezanMi(ses) || ses === 'ezan-giris' || ses === 'makam'
  return true
}
export function vakitSesi(a: BildirimAyar, ad: string) {
  let s = a.ozel?.[ad] ?? a.ses
  if (s === 'makam') s = MAKAM[ad] || 'ney-kisa'
  if (vakteUygun(ad, s)) return s
  return ad === 'İmsak' ? 'sabah-saba' : 'ney-kisa'
}
export const varsayilanAyar: BildirimAyar = { acik: false, dk: 0, vakitler: ['İmsak', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'], ses: 'makam' }
const ayar = () => ({ ...varsayilanAyar, ...getLS<Partial<BildirimAyar>>('bildirim', {}) })

export function vakitler(gun: Date): [string, Date][] {
  const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi
  const pt = new PrayerTimes(new Coordinates(k.lat, k.lng), gun, p)
  return [['İmsak', pt.fajr], ['Güneş', pt.sunrise], ['Öğle', pt.dhuhr], ['İkindi', pt.asr], ['Akşam', pt.maghrib], ['Yatsı', pt.isha]]
}

let calan: HTMLAudioElement | null = null
export function sesCal(ses: string) {
  sesDur(); if (!ses) return
  if (ses === 'makam') ses = 'ogle-ussak'
  // Android uygulamasında uzun ezanlar yalnız bildirim için (res/raw) paketlenir; ön dinleme siteden yapılır
  const kok = Capacitor.isNativePlatform() && !/^(ney|ney-kisa|zil)$/.test(ses) ? 'https://caner2005.github.io/caner2005-islami-merkez/' : import.meta.env.BASE_URL
  calan = new Audio(kok + `ses/vakit-${ses}.mp3`); calan.play().catch(() => {})
}
export function sesDur() { calan?.pause(); calan = null }

export async function bildirimGoster(baslik: string, govde: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const opt = { body: govde, icon: './icon.svg', badge: './icon.svg', tag: baslik, vibrate: [400, 200, 400, 200, 400], requireInteraction: true } as NotificationOptions
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined)
  if (reg) reg.showNotification(baslik, opt); else new Notification(baslik, opt)
}

export type VakitUyari = { ad: string; saat: string; once: number } | null
const dinleyiciler = new Set<(u: VakitUyari) => void>()
const yay = (u: VakitUyari) => dinleyiciler.forEach(f => f(u))
/** Uygulama içinde gösterilen vakit uyarısı */
export function useVakitUyari() {
  const [u, setU] = useState<VakitUyari>(null)
  useEffect(() => { dinleyiciler.add(setU); return () => { dinleyiciler.delete(setU) } }, [])
  return [u, () => { sesDur(); setU(null) }] as const
}

/** Uygulama açıkken (ya da arka planda canlıyken) her 15 sn'de bir vakitleri kontrol eder */
export function useBildirimZamanlayici() {
  useEffect(() => {
    const kontrol = () => {
      const a = ayar()
      if (!a.acik) return
      const now = Date.now()
      for (const [ad, t] of vakitler(new Date())) {
        if (!a.vakitler.includes(ad)) continue
        const saat = t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        const tetikle = (once: number) => {
          const hedef = t.getTime() - once * 60000, anahtar = ad + t.toDateString() + ':' + once
          if (now < hedef || now - hedef > 5 * 60000 || getLS<string[]>('bildirimGiden', []).includes(anahtar)) return
          setLS('bildirimGiden', [...getLS<string[]>('bildirimGiden', []).slice(-30), anahtar])
          const yerel = Capacitor.isNativePlatform() // Android uygulamasında ses ve bildirimi sistem çalar; burada yalnız ekran uyarısı
          if (yerel) { /* yalnız ekran uyarısı */ }
          else if (once) { bildirimGoster(`${ad} vaktine ${once} dakika`, `${ad} vakti ${saat}'de girecek.`); sesCal(a.ses ? 'zil' : '') }
          else { bildirimGoster(ad === 'Güneş' ? 'Güneş doğdu' : `${ad} vakti girdi`, ad === 'Güneş' ? `Sabah namazının vakti çıktı (${saat}).` : `${ad} namazı vakti girdi (${saat}). Haydi namaza!`); sesCal(vakitSesi(a, ad)) }
          yay({ ad, saat, once })
        }
        tetikle(0); if (a.dk) tetikle(a.dk)
      }
    }
    kontrol(); const id = setInterval(kontrol, 15000)
    return () => clearInterval(id)
  }, [])
}
export function denemeUyari(ses: string) {
  const saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  bildirimGoster('Öğle vakti girdi (deneme)', `Öğle namazı vakti girdi (${saat}). Haydi namaza!`); sesCal(ses === 'makam' ? MAKAM['Öğle'] : ses); yay({ ad: 'Öğle', saat, once: 0 })
}
