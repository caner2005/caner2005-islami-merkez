import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'

export const VAKITLER = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'] as const

/** Bir günün altı vakti (Diyanet yöntemi; ikindi asr-ı evvel) */
export function gununVakitleri(lat: number, lng: number, gun: Date): Date[] {
  const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi
  const t = new PrayerTimes(new Coordinates(lat, lng), gun, p)
  return [t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha]
}

const gunKaydir = (now: Date, n: number) => { const x = new Date(now.toDateString()); x.setDate(x.getDate() + n); return x }

export type VakitDurum = {
  bugun: Date[]
  /** sıradaki vaktin bugünkü listedeki sırası; yatsıdan sonra yarının imsakı için 0 */
  sira: number
  ad: string
  hedef: Date
  yarin: boolean
  /** önceki vakitten sıradaki vakte geçen sürenin oranı (0–1) */
  oran: number
  kalanSn: number
}

export function vakitDurum(lat: number, lng: number, now: Date): VakitDurum {
  const bugun = gununVakitleri(lat, lng, gunKaydir(now, 0))
  const i = bugun.findIndex(t => t > now)
  let hedef: Date, onceki: Date
  if (i === -1) { hedef = gununVakitleri(lat, lng, gunKaydir(now, 1))[0]; onceki = bugun[5] }
  else if (i === 0) { hedef = bugun[0]; onceki = gununVakitleri(lat, lng, gunKaydir(now, -1))[5] }
  else { hedef = bugun[i]; onceki = bugun[i - 1] }
  const toplam = +hedef - +onceki
  return {
    bugun, sira: i === -1 ? 0 : i, ad: i === -1 ? 'İmsak' : VAKITLER[i], hedef, yarin: i === -1,
    oran: toplam > 0 ? Math.min(1, Math.max(0, (+now - +onceki) / toplam)) : 0,
    kalanSn: Math.max(0, Math.floor((+hedef - +now) / 1000)),
  }
}

/** 9312 sn → "2:35:12" */
export const sureYaz = (sn: number) => `${Math.floor(sn / 3600)}:${String(Math.floor(sn / 60) % 60).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`
/** 9312 sn → "2 sa 35 dk" */
export const sureKisa = (sn: number) => { const s = Math.floor(sn / 3600), d = Math.floor(sn / 60) % 60; return s ? `${s} sa ${d} dk` : `${Math.max(1, d)} dk` }
