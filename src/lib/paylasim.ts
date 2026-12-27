// Tasarımcıda paylaşılacak ayet, hadis ve dualar tek biçimde burada toplanır
import { DUALAR, KURAN_DUALARI } from '../content/dualar'
import { PEYGAMBER_DUALARI, SERBEST_DUALAR } from '../content/duaArsivi'
import { GUNLUK_AYET, GUNLUK_HADIS } from '../content/paylasimListesi'
import { loadQuran } from './data'

export type Tur = 'ayet' | 'hadis' | 'dua'
export type Icerik = { id: string; ad: string; konu: string; ar: string; tr: string; src: string; baslik: string }
export const KITAP: Record<string, string> = { bukhari: 'Buhârî', muslim: 'Müslim', abudawud: 'Ebû Dâvûd', tirmidhi: 'Tirmizî', ibnmajah: 'İbn Mâce', nasai: 'Nesâî' }
export const hadisKaynak = (k: string, n: number) => `${KITAP[k] || k}, Hadis No: ${n}`
export const AYET = "Kur'ân-ı Kerîm", HADIS = 'Hadîs-i Şerîf'
const BOLUM = { gunluk: 'Günlük dualar', namazda: 'Namazda okunanlar', sabah: 'Sabah ve akşam', namaz: 'Namaz sonrası' }
const kis = (s: string, n = 70) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s

let bellek: Promise<Record<Tur, Icerik[]>> | null = null
/** Bütün listeler. Ayet metinleri Kur'an verisinden okunur. */
export function icerikler() {
  return bellek ||= loadQuran().then(q => {
    const ayet = GUNLUK_AYET.map(([s, a]): Icerik => { const su = q[s - 1], v = su.v[a - 1]; return { id: `a${s}:${a}`, ad: `${su.t} ${s}:${a}`, konu: `${s}. ${su.t}`, ar: v[0], tr: v[1], src: `${su.t} Suresi, ${a}. ayet`, baslik: AYET } })
    const hadis = GUNLUK_HADIS.map(([konu, ar, tr, k, n], i): Icerik => ({ id: 'h' + i, ad: kis(tr), konu, ar, tr, src: hadisKaynak(k, n), baslik: HADIS }))
    const dua: Icerik[] = [
      ...PEYGAMBER_DUALARI.map(([ad, , ar, tr, k, n], i): Icerik => ({ id: 'p' + i, ad, konu: 'Peygamber duaları', ar, tr, src: hadisKaynak(k, n), baslik: 'Peygamber Duası' })),
      ...KURAN_DUALARI.map(([ad, s, a1, a2], i): Icerik => {
        // Bazı ayetlerin meali komşu ayetle ortaktır; o durumda Arapçası da birlikte alınır
        const su = q[s - 1]; let b = a1, e = a2
        while (b > 1 && su.v[b - 2][1] === su.v[a1 - 1][1]) b--
        while (e < su.v.length && su.v[e][1] === su.v[a2 - 1][1]) e++
        const v = su.v.slice(b - 1, e)
        return { id: 'k' + i, ad, konu: "Kur'an'dan dualar", ar: v.map(x => x[0]).join(' '), tr: [...new Set(v.map(x => x[1]))].join(' '), src: e > b ? `${su.t} Suresi, ${b}-${e}. ayetler` : `${su.t} Suresi, ${b}. ayet`, baslik: "Kur'an'dan Dua" }
      }),
      ...(Object.keys(BOLUM) as (keyof typeof BOLUM)[]).flatMap(b => DUALAR[b].map((d, i): Icerik => ({ id: `g${b}${i}`, ad: d.ad, konu: BOLUM[b], ar: d.ar, tr: d.an, src: d.k, baslik: d.ad })).filter(x => !x.ar.includes('…'))),
      ...SERBEST_DUALAR.map(([konu, tr], i): Icerik => ({ id: 's' + i, ad: kis(tr), konu: 'Serbest: ' + konu, ar: '', tr, src: '', baslik: 'Dua' })),
    ]
    return { ayet, hadis, dua }
  })
}
const kisa = (l: Icerik[]) => l.filter(x => x.ar.length + x.tr.length < 620)
/** Bugünün içeriği: her gün değişir, aynı gün içinde sabit kalır */
export function bugunun(l: Icerik[]) { const k = kisa(l), d = new Date(), g = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return k[(g * 37) % k.length] }
export function baskasi(l: Icerik[], simdi: string) { const k = kisa(l).filter(x => x.id !== simdi); return k[Math.floor(Math.random() * k.length)] }
