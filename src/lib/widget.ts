// Android ana ekran widget'ı için veri: önümüzdeki 30 günün vakitleri ve günün ayeti.
// Widget uygulama kapalıyken bu veriyle çalışır; uygulama her açıldığında yenilenir.
import { Capacitor, registerPlugin } from '@capacitor/core'
import { getLS } from './store'
import { vakitler } from './bildirim'
import { AYETLER, gunNo } from '../content/gunluk'
import { loadQuran } from './data'

const VakitWidget = registerPlugin<{ guncelle(o: { veri: string }): Promise<void> }>('VakitWidget')
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export async function widgetGuncelle() {
  if (!Capacitor.isNativePlatform()) return
  try {
    const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
    const q = await loadQuran()
    const gunler = []
    for (let g = 0; g < 30; g++) {
      const gun = new Date(); gun.setHours(12, 0, 0, 0); gun.setDate(gun.getDate() + g)
      const [s, a] = AYETLER[gunNo(gun) % AYETLER.length], su = q[s - 1]
      gunler.push({ g: ymd(gun), v: vakitler(gun).map(([, t]) => +t), ayet: su.v[a - 1][1], ref: `${su.t} ${s}:${a}` })
    }
    await VakitWidget.guncelle({ veri: JSON.stringify({ konum: k.ad, gunler }) })
  } catch (e) { console.warn('Widget güncellenemedi', e) }
}
