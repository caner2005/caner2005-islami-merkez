import { getLS } from './store'

/** Renk temaları: [anahtar, ad, örnek renk 1, örnek renk 2] */
export const RENKLER = [
  ['zumrut', 'Zümrüt', '#0e5f42', '#e2c071'],
  ['lacivert', 'Lacivert', '#1d3f77', '#d9bd7a'],
  ['bordo', 'Bordo', '#7a1f35', '#e0b978'],
  ['gece', 'Gece siyahı', '#17181c', '#d9b05a'],
] as const
export type Renk = typeof RENKLER[number][0]

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Ayarlardan seçilmemişse telefonun "animasyonları azalt" ayarına uyar */
export const hareketVar = () => getLS<boolean>('animasyon', !azHareket())

/** Seçili renk temasını ve animasyon ayarını sayfaya uygular */
export function gorunumUygula() {
  const d = document.documentElement.dataset
  d.renk = getLS<Renk>('renk', 'zumrut')
  if (hareketVar()) delete d.hareket; else d.hareket = 'yok'
}
