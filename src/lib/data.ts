export type Sure = { i: number; n: string; t: string; m: string; y: string; v: [string, string][] }
export type HadisSatir = [number, number, string, string] // [no, bölüm, metin, derece]
export type HadisData = { sections: Record<string, string>; h: HadisSatir[] }
export type HadisIndex = { b: [string, string, string, number, number, number][]; n: number } // [bölüm, Türkçe ad, İngilizce ad, adet, ilk no, son no]

let quran: Promise<Sure[]> | null = null
export function loadQuran() {
  if (!quran) quran = fetch(import.meta.env.BASE_URL + 'data/quran.json').then(r => { if (!r.ok) throw new Error('Kur\'an verisi yüklenemedi'); return r.json() })
  quran.catch(() => (quran = null))
  return quran
}

export const HADIS_KAYNAK = {
  nawawi: { ad: 'Nevevî – Kırk Hadis', n: 42, not: 'İmam Nevevî\'nin (ö. 676/1277) derlediği temel hadisler. Her hadisin sonunda asıl kaynağı belirtilmiştir.' },
  bukhari: { ad: 'Sahîh-i Buhârî', n: 7521, not: 'İmam Buhârî (ö. 256/870). İslam âlimlerince sahih kabul edilen en temel hadis kaynağı.' },
  muslim: { ad: 'Sahîh-i Müslim', n: 7380, not: 'İmam Müslim (ö. 261/875). Buhârî ile birlikte “Sahîhayn” olarak bilinir; hadisleri sahih kabul edilir.' },
  tirmidhi: { ad: 'Sünen-i Tirmizî', n: 3769, not: 'İmam Tirmizî (ö. 279/892). Kütüb-i Sitte\'den. Sahih, hasen ve zayıf hadisler içerir; derece rozetine dikkat ediniz.' },
  abudawud: { ad: 'Sünen-i Ebû Dâvûd', n: 5266, not: 'Ebû Dâvûd es-Sicistânî (ö. 275/889). Kütüb-i Sitte\'den; ahkâm hadisleri ağırlıklıdır. Derece rozetine dikkat ediniz.' },
  ibnmajah: { ad: 'Sünen-i İbn Mâce', n: 4319, not: 'İbn Mâce (ö. 273/887). Kütüb-i Sitte\'den; zayıf rivayet oranı diğerlerinden yüksektir. Derece rozetine dikkat ediniz.' },
  nasai: { ad: 'Sünen-i Nesâî', n: 629, not: 'İmam Nesâî (ö. 303/915). Kütüb-i Sitte\'den. Kaynaktaki Türkçe çeviri henüz eksiktir (yalnızca 629 hadis).' },
  malik: { ad: 'Muvatta (İmam Mâlik)', n: 1558, not: 'İmam Mâlik (ö. 179/795). Günümüze ulaşan en eski hadis ve fıkıh eserlerindendir. Sahâbe ve tâbiûn sözleri (mevkûf/maktû) de içerir.' },
} as const
export type Koleksiyon = keyof typeof HADIS_KAYNAK

const cache: Record<string, Promise<unknown>> = {}
/** public/data altındaki bir JSON dosyasını bir kez yükler */
export function loadJSON<T>(ad: string): Promise<T> {
  if (!cache[ad]) {
    cache[ad] = fetch(import.meta.env.BASE_URL + 'data/' + ad + '.json').then(r => { if (!r.ok) throw new Error('Veri yüklenemedi (internet bağlantısı gerekebilir)'); return r.json() })
    cache[ad].catch(() => delete cache[ad])
  }
  return cache[ad] as Promise<T>
}
export const MEALLER: Record<string, string> = {
  diyanet: 'Diyanet İşleri', elmalili: 'Elmalılı Hamdi Yazır', dvakfi: 'Diyanet Vakfı', ates: 'Süleyman Ateş', cantay: 'Hasan Basri Çantay (açıklamalı)',
}
export const loadMeal = (id: string) => loadJSON<string[][]>('meal-' + id)
export type SayfaBilgi = { pages: [number, number][]; juzs: [number, number][] }
export const loadSayfa = () => loadJSON<SayfaBilgi>('sayfa')

// Hadisler kitap (bölüm) bazında küçük dosyalardadır: data/hadis/{koleksiyon}/{bölüm}.json
export const loadHadisIndex = (k: Koleksiyon) => loadJSON<HadisIndex>(`hadis/${k}/index`)
export const loadHadisBolum = (k: Koleksiyon, b: string) => loadJSON<HadisSatir[]>(`hadis/${k}/${b}`)
export const loadHadisAr = (k: Koleksiyon, b: string) => loadJSON<Record<string, string>>(`hadis/${k}/ar-${b}`)
/** Bölümleri (6'şar paralel) yükleyip birleştirir; arama için */
export async function loadHadisBolumler(k: Koleksiyon, bolumler: string[], ilerleme?: (yuzde: number) => void) {
  const out: HadisSatir[][] = new Array(bolumler.length); let i = 0, biten = 0
  const isci = async () => { while (i < bolumler.length) { const j = i++; out[j] = await loadHadisBolum(k, bolumler[j]); ilerleme?.(Math.round(++biten / bolumler.length * 100)) } }
  await Promise.all(Array.from({ length: Math.min(6, bolumler.length) }, isci))
  return out.flat()
}
export async function loadHadis(k: Koleksiyon): Promise<HadisData> {
  const idx = await loadHadisIndex(k)
  return { sections: Object.fromEntries(idx.b.map(b => [b[0], b[1]])), h: await loadHadisBolumler(k, idx.b.map(b => b[0])) }
}
