// Tasarımcıdaki yazı tipleri. Hepsi SIL Open Font License'lıdır ve uygulamayla birlikte gelir.
/** olcek: aynı puntoda daha küçük görünen yazıları dengeler. buyuk: yazı tipi yalnız büyük harflidir */
export type YaziTipi = { ad: string; aile: string; ince: number; kalin: number; olcek: number; buyuk?: boolean }
export const TR_YAZI = {
  klasik: { ad: 'Klasik', aile: 'Lora', ince: 400, kalin: 700, olcek: 1 },
  kitap: { ad: 'Kitap', aile: 'Cormorant Garamond', ince: 600, kalin: 700, olcek: 1.16 },
  sik: { ad: 'Şık', aile: 'Playfair Display', ince: 400, kalin: 700, olcek: .97 },
  modern: { ad: 'Modern', aile: 'Inter', ince: 400, kalin: 700, olcek: .92 },
  yumusak: { ad: 'Yumuşak', aile: 'Poppins', ince: 400, kalin: 700, olcek: .9 },
  guclu: { ad: 'Güçlü', aile: 'Montserrat', ince: 600, kalin: 700, olcek: .9 },
  elyazisi: { ad: 'El yazısı', aile: 'Dancing Script', ince: 400, kalin: 700, olcek: 1.14 },
  kaligrafi: { ad: 'Kaligrafi', aile: 'Great Vibes', ince: 400, kalin: 400, olcek: 1.26 },
  kalem: { ad: 'Kalem', aile: 'Caveat', ince: 400, kalin: 700, olcek: 1.24 },
  anit: { ad: 'Anıt', aile: 'Cinzel', ince: 400, kalin: 700, olcek: .86, buyuk: true },
} satisfies Record<string, YaziTipi>
export const AR_YAZI = {
  hamdullah: { ad: 'Şeyh Hamdullah', aile: 'Hamdullah', ince: 400, kalin: 400, olcek: 1 },
  amiri: { ad: 'Nesih', aile: 'Amiri', ince: 400, kalin: 700, olcek: .92 },
  sehrazat: { ad: 'Mushaf', aile: 'Scheherazade New', ince: 400, kalin: 700, olcek: 1 },
  ruqa: { ad: 'Rik\'a', aile: 'Aref Ruqaa', ince: 400, kalin: 700, olcek: .9 },
} satisfies Record<string, YaziTipi>
export type TrYazi = keyof typeof TR_YAZI
export type ArYazi = keyof typeof AR_YAZI
export const trTip = (k: string): YaziTipi => TR_YAZI[k as TrYazi] || TR_YAZI.klasik
export const arTip = (k: string): YaziTipi => AR_YAZI[k as ArYazi] || AR_YAZI.hamdullah
/** Tuval, yüklenmemiş yazı tipini beklemez; çizmeden önce yüklenir */
export const yaziYukle = (l: YaziTipi[], kalin = false) => Promise.allSettled(l.map(t => document.fonts.load(`${kalin ? t.kalin : t.ince} 40px '${t.aile}'`, 'Aağışİ بسم')))
