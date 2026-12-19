// Android uygulamasında (Capacitor) uygulama kapalıyken de çalışan yerel bildirimler
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { getLS } from './store'
import { SESLER, varsayilanAyar, vakitler, vakitSesi, type BildirimAyar } from './bildirim'
import { gunlukHedef, bugun, type Hatim } from './hatim'
import { AYETLER, gunNo } from '../content/gunluk'
import { loadQuran } from './data'
import { widgetGuncelle } from './widget'

export const yerelMi = () => Capacitor.isNativePlatform()
export type Hatirlatma = { ayet: boolean; ayetSaat: string; hatim: boolean; hatimSaat: string }
export const varsayilanHatirlatma: Hatirlatma = { ayet: true, ayetSaat: '08:30', hatim: true, hatimSaat: '20:30' }
// Her ses için ayrı bildirim kanalı (Android'de kanalın sesi sonradan değiştirilemez)
const KANALLAR = SESLER.filter(([ses]) => ses !== 'makam').map(([ses, ad]) => [ses, 'Vakit uyarısı · ' + ad.split(' (')[0], ses ? 'vakit_' + ses.replace(/-/g, '_') + '.mp3' : undefined] as const)
const kanalId = (ses: string) => 'vakit-' + (ses || 'sessiz') + '-v1'

let kanallarHazir = false
async function kanallar() {
  if (kanallarHazir) return
  for (const [ses, ad, dosya] of KANALLAR) await LocalNotifications.createChannel({ id: kanalId(ses), name: ad, importance: ses ? 5 : 3, sound: dosya, vibration: true, visibility: 1 })
  await LocalNotifications.createChannel({ id: 'hatirlatma-v1', name: 'Günlük hatırlatmalar', importance: 3, vibration: false, visibility: 1 })
  kanallarHazir = true
}
export async function yerelIzin() {
  if (!yerelMi()) return false
  const r = await LocalNotifications.requestPermissions()
  try { const e = await LocalNotifications.checkExactNotificationSetting(); if (e.exact_alarm !== 'granted') await LocalNotifications.changeExactNotificationSetting() } catch { /* eski Android */ }
  return r.display === 'granted'
}
const saatAt = (gun: Date, hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(gun); d.setHours(h, m, 0, 0); return d }

let calisiyor = false
/** Önümüzdeki 7 günün vakit ve hatırlatma bildirimlerini planlar (her açılışta ve ayar değişince yenilenir) */
export async function planla() {
  if (!yerelMi() || calisiyor) return
  calisiyor = true
  widgetGuncelle()
  try {
    await kanallar()
    const bekleyen = await LocalNotifications.getPending()
    if (bekleyen.notifications.length) await LocalNotifications.cancel({ notifications: bekleyen.notifications.map(n => ({ id: n.id })) })
    const a = { ...varsayilanAyar, ...getLS<Partial<BildirimAyar>>('bildirim', {}) }
    const hr = { ...varsayilanHatirlatma, ...getLS<Partial<Hatirlatma>>('hatirlatma', {}) }
    const l: LocalNotificationSchema[] = [], simdi = Date.now()
    const ekle = (id: number, at: Date, title: string, body: string, channelId: string) => { if (+at > simdi + 5000) l.push({ id, title, body, schedule: { at, allowWhileIdle: true }, channelId, smallIcon: 'ic_stat_icon' }) }
    for (let g = 0; g < 7; g++) {
      const gun = new Date(); gun.setDate(gun.getDate() + g)
      if (a.acik) vakitler(gun).forEach(([ad, t], i) => {
        if (!a.vakitler.includes(ad)) return
        const saat = t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        ekle(1000 + g * 20 + i, t, ad === 'Güneş' ? 'Güneş doğdu' : `${ad} vakti girdi`, ad === 'Güneş' ? `Sabah namazının vakti çıktı (${saat}).` : `${ad} namazı vakti girdi (${saat}). Haydi namaza!`, kanalId(vakitSesi(a, ad)))
        if (a.dk) ekle(1000 + g * 20 + 10 + i, new Date(+t - a.dk * 60000), `${ad} vaktine ${a.dk} dakika`, `${ad} vakti ${saat}'de girecek.`, kanalId(vakitSesi(a, ad) ? 'zil' : ''))
      })
      if (hr.ayet) {
        const q = await loadQuran(), [s, ay] = AYETLER[gunNo(gun) % AYETLER.length], su = q[s - 1]
        ekle(2000 + g, saatAt(gun, hr.ayetSaat), `Günün Ayeti · ${su.t} ${s}:${ay}`, su.v[ay - 1][1], 'hatirlatma-v1')
      }
      if (hr.hatim) {
        const h = getLS<Hatim | null>('hatim', null)
        if (h && h.okunan.length < 604) {
          const hedef = gunlukHedef(h), okunan = g === 0 ? (h.log[bugun()] || 0) : 0
          if (okunan < hedef) ekle(3000 + g, saatAt(gun, hr.hatimSaat), 'Hatim hatırlatması', g === 0 ? `Bugünkü hedefinize ${hedef - okunan} sayfa kaldı.` : `Bugünkü okuma hedefiniz: ${hedef} sayfa.`, 'hatirlatma-v1')
        }
      }
    }
    if (l.length) await LocalNotifications.schedule({ notifications: l })
  } catch (e) { console.warn('Bildirim planlanamadı', e) } finally { calisiyor = false }
}
