// Tasarımcıda gösterilen şablonlar: yalnız zemini tam kaplayan, çerçevesiz olanlar
import { TEMALAR as ESKI, type Tema } from './tasarimTema'
import { YENI_TEMALAR } from './tasarimYeni'
import { YENI_TEMALAR2 } from './tasarimYeni2'
import { TAM_TEMALAR, TUM } from './tasarimTam'

/** Önceki şablonlardan kalanlar: ad → [grup, yazı alanı genişletilsin mi] */
const KALAN: Record<string, [string, boolean?]> = {
  'Palmiye Gölgesi': ['Sade', true], Minareler: ['Gece'], 'Kitaptan Nur': ['Gece'], 'Toprak Tonları': ['Manzara'], 'Çizgi Cami': ['Sade'], 'Lale Bahçesi': ['Manzara'], Fenerler: ['Manzara'], 'Pencere Işığı': ['Desen', true],
  'Zümrüt Kart': ['İki renkli'], 'Gül Kurusu Kart': ['İki renkli'], 'Lacivert Kart': ['İki renkli'], 'Dergi Krem': ['Sade'], 'Dergi Gece': ['Sade'], 'Çöl Gecesi': ['Gece'], 'Sisli Dağlar': ['Manzara'], Kandiller: ['Gece'], Suluboya: ['Sade'], 'Zeytin Dalı': ['Sade'], 'Örtü Kuşağı': ['Desen'], 'Turkuaz Gül': ['Desen', true],
  'Hilal Gecesi': ['Gece'], 'Gün Batımı': ['Manzara'],
}
const SAHNE: Record<string, Tema['sahne']> = { Minareler: 'alt', 'Kitaptan Nur': 'alt', 'Toprak Tonları': 'iki', 'Çizgi Cami': 'alt', 'Lale Bahçesi': 'alt', Fenerler: 'ust', 'Zeytin Dalı': 'iki', Kandiller: 'ust', 'Örtü Kuşağı': 'iki', 'Hilal Gecesi': 'alt', 'Gün Batımı': 'alt' }
const onceki = [...YENI_TEMALAR2, ...YENI_TEMALAR, ...ESKI].filter(t => t.ad in KALAN).map((t): Tema => { const [grup, genis] = KALAN[t.ad]; return { ...t, grup, panel: undefined, sahne: SAHNE[t.ad], kutu: genis ? TUM : t.kutu } })
const mermer = YENI_TEMALAR2.find(t => t.ad === 'Mermer')
export const SABLONLAR: Tema[] = [...TAM_TEMALAR, ...(mermer ? [{ ...mermer, grup: 'Sade', kutu: TUM }] : []), ...onceki]
export const YENI_SAYI = TAM_TEMALAR.length
export const GRUPLAR = ['Tümü', 'Yeni', 'Manzara', 'Gece', 'Desen', 'Sade', 'İki renkli']
