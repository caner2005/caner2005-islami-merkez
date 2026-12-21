import { useEffect, useState } from 'react'
import { MoonStar, Sparkles, Star } from 'lucide-react'
import { diniGunler, hicri } from './takvim'
import { getLS } from './store'
import { sureKisa, vakitDurum } from './vakit'

export type DonemTip = 'ramazan' | 'bayram' | 'kandil'
export type Donem = { tip: DonemTip; baslik: string; ac: string }

/** Bugün özel bir gün ya da Ramazan ise onu döndürür (Ümmü'l-Kurâ takvimine göre) */
export function donemBul(): Donem | null {
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0)
  const olay = diniGunler(1).filter(g => new Date(g.tarih).setHours(0, 0, 0, 0) === +bugun)
  const bayram = olay.find(g => /Bayramı \d/.test(g.ad))
  if (bayram) return { tip: 'bayram', baslik: 'Bayramınız mübarek olsun', ac: bayram.ad }
  const gece = olay.find(g => g.gece)
  if (gece) return { tip: 'kandil', baslik: gece.ad.includes('Kandili') ? `${gece.ad.replace(' Kandili', '')} Kandiliniz mübarek olsun` : gece.ad, ac: `Bu akşam ${gece.ad}. ${gece.ac}` }
  if (hicri(new Date()).m === 9) return { tip: 'ramazan', baslik: 'Hayırlı Ramazanlar', ac: olay[0]?.ad || 'Ramazan-ı Şerif' }
  return null
}

/** Uygulamanın renk temasını özel günlere göre değiştirir; günde bir kez yeniden bakar */
export function useDonemTema() {
  useEffect(() => {
    const uygula = () => { const d = donemBul(); if (d) document.documentElement.dataset.donem = d.tip; else delete document.documentElement.dataset.donem }
    uygula(); const i = setInterval(uygula, 3600000); return () => clearInterval(i)
  }, [])
}

/** Ana sayfadaki özel gün kartı; Ramazan'da iftara ve imsaka kalan süreyi gösterir */
export function DonemKart() {
  const [d] = useState(donemBul)
  const [now, setNow] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i) }, [])
  if (!d) return null
  const Ikon = d.tip === 'ramazan' ? MoonStar : d.tip === 'kandil' ? Sparkles : Star
  let sayac: [string, string] | null = null
  if (d.tip === 'ramazan') {
    const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
    const v = vakitDurum(k.lat, k.lng, now), aksam = v.bugun[4]
    const iftar = now >= v.bugun[0] && now < aksam
    const hedef = iftar ? aksam : v.sira === 0 ? v.hedef : null
    if (hedef) sayac = [iftar ? 'İftara' : 'İmsaka', sureKisa(Math.floor((+hedef - +now) / 1000))]
  }
  return <div className={'donem-kart ' + d.tip} role="status">
    <span className="donem-ikon"><Ikon size={26} /></span>
    <div style={{ flex: 1 }}><b>{d.baslik}</b><small>{d.ac}</small></div>
    {sayac && <div className="donem-sayac"><small>{sayac[0]}</small><b>{sayac[1]}</b></div>}
  </div>
}
