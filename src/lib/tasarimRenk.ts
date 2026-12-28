// Şablon renklerini kişiye göre değiştirme: zemin, desen, vurgu ve renk tonu
import type { Tema } from './tasarimTema'
/** z zemin, d desen, v başlık ve kaynak, t renk tonu (manzaralar), g desen belirginliği (1 = şablondaki gibi) */
export type Boya = { z?: string; d?: string; v?: string; t?: string; g?: number }
/** Hazır renk takımları; ton, manzaralı şablonlarda kullanılır */
export const TAKIM: { ad: string; z: string; d: string; ton: string }[] = [
  { ad: 'Krem ve kiremit', z: '#f4eee1', d: '#a8452f', ton: '#b0603c' },
  { ad: 'Beyaz ve zümrüt', z: '#fbfaf5', d: '#0f6b4a', ton: '#1f8a5f' },
  { ad: 'Zümrüt ve altın', z: '#0c3b2e', d: '#d9b45a', ton: '#0f6b4a' },
  { ad: 'Lacivert ve altın', z: '#12233f', d: '#dcb867', ton: '#2a4f94' },
  { ad: 'Bordo ve şampanya', z: '#4a1420', d: '#e6c79a', ton: '#93263f' },
  { ad: 'Siyah ve altın', z: '#15161a', d: '#d9b45a', ton: '#8a7440' },
  { ad: 'Pudra ve gül', z: '#f8e8e4', d: '#a34a62', ton: '#c4607c' },
  { ad: 'Adaçayı', z: '#dfe6d8', d: '#4c6547', ton: '#6d8f5f' },
  { ad: 'Gök ve lacivert', z: '#dfeaf2', d: '#1f4a78', ton: '#3f86bd' },
  { ad: 'Lavanta', z: '#ebe5f3', d: '#5d4488', ton: '#7d5cb8' },
  { ad: 'Kum ve kahve', z: '#e6d6bd', d: '#6b4423', ton: '#9a6a34' },
  { ad: 'Petrol ve krem', z: '#0f4550', d: '#f0dfb8', ton: '#1b7a89' },
]
const ayir = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
/** a renginden b rengine t kadar yaklaşır */
export const karis = (a: string, b: string, t: number) => { const y = ayir(b); return '#' + ayir(a).map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const parlak = (h: string) => { const [r, g, b] = ayir(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
const zitlik = (a: string, b: string) => { const x = parlak(a), y = parlak(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
export const koyuMu = (h: string) => zitlik(h, '#ffffff') > zitlik(h, '#141414')
/** Rengi, verilen zeminde okunana kadar açar veya koyulaştırır */
export function okunur(renk: string, zemin: string, enAz = 4.5) { const u = koyuMu(zemin) ? '#ffffff' : '#000000'; let r = renk; for (let i = 0; i < 12 && zitlik(r, zemin) < enAz; i++) r = karis(r, u, .16); return r }

/** Seçilen renklere göre yazı renkleri: zemin değişince yazı okunur kalır */
export function renkCoz(T: Tema, b: Boya = {}) {
  const asil = { koyu: T.koyu, ar: T.ar, tr: T.tr, vurgu: b.v || T.kaynak, ustRenk: b.v || T.ustRenk, altin: !!T.altin }
  if (!T.renkler || (!b.z && !b.d)) return asil
  const z = b.z || T.renkler[0], d = b.d || T.renkler[1], koyu = koyuMu(z), ar = okunur(karis(d, koyu ? '#ffffff' : '#000000', .3), z, 5.5)
  if (T.iki) return { koyu: false, ar, tr: T.tr, vurgu: b.v || okunur(d, '#faf6ea'), ustRenk: b.v || okunur(d, z), altin: false }
  return { koyu, ar, tr: koyu ? '#f7f4ec' : '#25241f', vurgu: b.v || okunur(d, z), ustRenk: undefined, altin: false }
}
/** Zemini seçilen renklerle çizer */
export function boyaliCiz(T: Tema, b: Boya | undefined, c: CanvasRenderingContext2D, W: number, H: number) {
  if (T.boyali && T.renkler) { T.boyali(c, W, H, b?.z || T.renkler[0], b?.d || T.renkler[1], b?.g ?? 1); return }
  T.ciz(c, W, H)
  if (b?.t && !T.tonsuz) { c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = .82; c.fillStyle = b.t; c.fillRect(0, 0, W, H); c.restore() }
}
