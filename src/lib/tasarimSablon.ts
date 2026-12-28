// Tasarımcıda gösterilen şablonlar: yalnız zemini tam kaplayan, çerçevesiz olanlar
import { TEMALAR as ESKI, type Tema } from './tasarimTema'
import { YENI_TEMALAR, dergi, ikili } from './tasarimYeni'
import { YENI_TEMALAR2 } from './tasarimYeni2'
import { TAM_TEMALAR, TUM, ag } from './tasarimTam'
import { DERGI_TEMALAR } from './tasarimDergi'
import { karis, koyuMu } from './tasarimRenk'

/** Önceki şablonlardan kalanlar: ad → [grup, yazı alanı genişletilsin mi] */
const KALAN: Record<string, [string, boolean?]> = {
  'Palmiye Gölgesi': ['Sade', true], Minareler: ['Gece'], 'Kitaptan Nur': ['Gece'], 'Toprak Tonları': ['Manzara'], 'Çizgi Cami': ['Sade'], 'Lale Bahçesi': ['Manzara'], Fenerler: ['Manzara'], 'Pencere Işığı': ['Desen', true],
  'Zümrüt Kart': ['İki renkli'], 'Gül Kurusu Kart': ['İki renkli'], 'Lacivert Kart': ['İki renkli'], 'Dergi Krem': ['Dergi'], 'Dergi Gece': ['Dergi'], 'Çöl Gecesi': ['Gece'], 'Sisli Dağlar': ['Manzara'], Kandiller: ['Gece'], Suluboya: ['Sade'], 'Zeytin Dalı': ['Sade'], 'Örtü Kuşağı': ['Desen'], 'Turkuaz Gül': ['Desen', true],
  'Hilal Gecesi': ['Gece'], 'Gün Batımı': ['Manzara'],
}
const SAHNE: Record<string, Tema['sahne']> = { Minareler: 'alt', 'Kitaptan Nur': 'alt', 'Toprak Tonları': 'iki', 'Çizgi Cami': 'alt', 'Lale Bahçesi': 'alt', Fenerler: 'ust', 'Zeytin Dalı': 'iki', Kandiller: 'ust', 'Örtü Kuşağı': 'iki', 'Hilal Gecesi': 'alt', 'Gün Batımı': 'alt' }
const onceki = [...YENI_TEMALAR2, ...YENI_TEMALAR, ...ESKI].filter(t => t.ad in KALAN).map((t): Tema => { const [grup, genis] = KALAN[t.ad]; return { ...t, grup, panel: undefined, sahne: SAHNE[t.ad], kutu: genis ? TUM : t.kutu } })
const mermer = YENI_TEMALAR2.find(t => t.ad === 'Mermer')
/** Önceki şablonlardan zemin ve desen rengi değiştirilebilenler */
const agla: Tema['boyali'] = (c, W, H, z, d, g) => ag(c, W, H, z, koyuMu(z) ? karis(z, '#000000', .6) : karis(z, '#8a6a30', .16), d, g)
const kartla: Tema['boyali'] = (c, W, H, z, d) => ikili(c, W, H, [z, karis(z, '#000000', .45)], '#faf6ea', d)
const dergiyle: Tema['boyali'] = (c, W, H, z, d, g) => dergi(c, W, H, z, d, Math.min(1, .15 * g))
const BOYALI: Record<string, Pick<Tema, 'renkler' | 'boyali'>> = {
  'Dergi Krem': { renkler: ['#f4eee1', '#a8452f'], boyali: dergiyle }, 'Dergi Gece': { renkler: ['#16181d', '#d9b45a'], boyali: dergiyle },
  'Zümrüt Ağ': { renkler: ['#12644a', '#e8c873'], boyali: agla }, 'Lacivert Ağ': { renkler: ['#1d3d74', '#e8c873'], boyali: agla }, 'Bordo Ağ': { renkler: ['#7b2338', '#f0cf9a'], boyali: agla }, 'Fildişi Ağ': { renkler: ['#fdf9ee', '#b08a3c'], boyali: agla },
  'Zümrüt Kart': { renkler: ['#156249', '#c79c43'], boyali: kartla }, 'Gül Kurusu Kart': { renkler: ['#a35564', '#c98f63'], boyali: kartla }, 'Lacivert Kart': { renkler: ['#23467a', '#c79c43'], boyali: kartla },
}
const dergiler = onceki.filter(t => t.grup === 'Dergi')
export const SABLONLAR: Tema[] = [...DERGI_TEMALAR, ...dergiler, ...TAM_TEMALAR, ...(mermer ? [{ ...mermer, grup: 'Sade', kutu: TUM }] : []), ...onceki.filter(t => t.grup !== 'Dergi')].map(t => ({ ...t, ...BOYALI[t.ad] }))
export const YENI_SAYI = DERGI_TEMALAR.length
export const GRUPLAR = ['Tümü', 'Yeni', 'Dergi', 'Manzara', 'Gece', 'Desen', 'Sade', 'İki renkli']
