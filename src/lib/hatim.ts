import { useLocal } from './store'

export type Hatim = { okunan: number[]; tamam: number; hedefGun: number; bitis: string; log: Record<string, number>; baslangic: number }
export const bugun = () => new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD yerel
const YENI: Hatim = { okunan: [], tamam: 0, hedefGun: 20, bitis: '', log: {}, baslangic: Date.now() }

export function useHatim() {
  const [h, setH] = useLocal<Hatim>('hatim', YENI)
  const isaretle = (p: number, okundu = true) => setH(x => {
    const var_ = x.okunan.includes(p)
    if (okundu === var_) return x
    const g = bugun()
    return { ...x, okunan: okundu ? [...x.okunan, p] : x.okunan.filter(y => y !== p), log: { ...x.log, [g]: Math.max(0, (x.log[g] || 0) + (okundu ? 1 : -1)) } }
  })
  const yeniHatim = (tamamlandi: boolean) => setH(x => ({ ...YENI, hedefGun: x.hedefGun, bitis: '', log: x.log, tamam: x.tamam + (tamamlandi ? 1 : 0), baslangic: Date.now() }))
  return { h, setH, isaretle, yeniHatim }
}

/** Bugün okunması gereken sayfa sayısı */
export function gunlukHedef(h: Hatim) {
  const kalan = 604 - h.okunan.length
  const gunKalan = h.bitis ? Math.max(1, Math.ceil((+new Date(h.bitis) - +new Date(bugun())) / 86400000) + 1) : 0
  return h.bitis ? Math.ceil(kalan / gunKalan) : h.hedefGun
}
