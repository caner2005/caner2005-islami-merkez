import { useEffect, useState } from 'react'

const P = 'idm:'
export function getLS<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(P + k); return v ? (JSON.parse(v) as T) : d } catch { return d }
}
export function setLS<T>(k: string, v: T) { localStorage.setItem(P + k, JSON.stringify(v)); window.dispatchEvent(new CustomEvent('idm-ls', { detail: k })) }

/** useState that persists to localStorage */
export function useLocal<T>(k: string, d: T) {
  const [v, setV] = useState<T>(() => getLS(k, d))
  useEffect(() => setLS(k, v), [k, v])
  return [v, setV] as const
}

/** Arapça harekeleri ve özel işaretleri kaldırıp karşılaştırma için normalleştirir */
export function normAr(s: string) {
  return s.replace(/[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g, '')
    .replace(/[ٱآأإ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
}
/** Türkçe aramada büyük/küçük harf ve şapka farkını kaldırır */
export function normTr(s: string) {
  return s.toLocaleLowerCase('tr').replace(/[âàá]/g, 'a').replace(/[îı]/g, 'i').replace(/[ûü]/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g')
}

// Ön ekleri (و ف ب ل ك ال) ayırarak kelimenin olası çıplak hâllerini döndürür
export const coz = (t: string) => {
  const o = [t]; let x = t
  if (/^[وف]/.test(x) && x.length > 3) { x = x.slice(1); o.push(x) }
  if (x.startsWith('لل') && x.length > 4) o.push('ال' + x.slice(2), x.slice(2)) // li + el (لِلْمُؤْمِن۪ينَ)
  if (/^[بلك]/.test(x) && x.length > 4) { x = x.slice(1); o.push(x) }
  if (x.startsWith('ال') && x.length > 3) o.push(x.slice(2))
  return o
}
// İmla farklarını (tam/kısa elif, hemze) yok sayan karşılaştırma anahtarı
export const anahtar = (x: string) => x.replace(/ءا/g, 'ا').replace(/^ء/, '').replace(/(?<=.)ا(?=.)/g, '')
