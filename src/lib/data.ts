export type Sure = { i: number; n: string; t: string; m: string; y: string; v: [string, string][] }
export type HadisData = { sections: Record<string, string>; h: [number, number, string][] }

let quran: Promise<Sure[]> | null = null
export function loadQuran() {
  if (!quran) quran = fetch(import.meta.env.BASE_URL + 'data/quran.json').then(r => { if (!r.ok) throw new Error('Kur\'an verisi yüklenemedi'); return r.json() })
  quran.catch(() => (quran = null))
  return quran
}

export const HADIS_KAYNAK = {
  nawawi: { ad: 'İmam Nevevî – Kırk Hadis', not: 'Her hadisin sonunda asıl kaynağı (Buhârî, Müslim vb.) belirtilmiştir.' },
  bukhari: { ad: 'Sahîh-i Buhârî', not: 'İmam Buhârî (ö. 256/870). Sahih kabul edilen en temel hadis kaynağı.' },
  muslim: { ad: 'Sahîh-i Müslim', not: 'İmam Müslim (ö. 261/875). Buhârî ile birlikte “Sahîhayn” olarak bilinir.' },
} as const
export type Koleksiyon = keyof typeof HADIS_KAYNAK

const hc: Partial<Record<Koleksiyon, Promise<HadisData>>> = {}
export function loadHadis(k: Koleksiyon) {
  if (!hc[k]) {
    hc[k] = fetch(import.meta.env.BASE_URL + `data/hadis-${k}.json`).then(r => { if (!r.ok) throw new Error('Hadis verisi yüklenemedi'); return r.json() })
    hc[k]!.catch(() => delete hc[k])
  }
  return hc[k]!
}
