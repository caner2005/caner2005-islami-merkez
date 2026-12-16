// Dinî sorular ve cevaplar (fetva rehberi) – tüm bölümler + dört mezhep görüşleri
import type { Fetva } from './fetvaTip'
import { FETVA1 } from './fetva1'
import { FETVA2 } from './fetva2'
import { FETVA3 } from './fetva3'
import { FETVA4 } from './fetva4'
import { FETVA5 } from './fetva5'
import { GORUS1 } from './fetvaGorus1'
import { GORUS2 } from './fetvaGorus2'
import { GORUS3 } from './fetvaGorus3'
export type { Fetva }
const GORUS = { ...GORUS1, ...GORUS2, ...GORUS3 }
export const FETVALAR: Fetva[] = [...FETVA1, ...FETVA2, ...FETVA3, ...FETVA4, ...FETVA5].map(f => f.g || !GORUS[f.s] ? f : { ...f, g: GORUS[f.s] })
export const FETVA_KATEGORI = [...new Set(FETVALAR.map(f => f.k))]
