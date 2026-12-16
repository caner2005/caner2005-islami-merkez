// Dinî sorular ve cevaplar (fetva rehberi) – tüm bölümler
import type { Fetva } from './fetvaTip'
import { FETVA1 } from './fetva1'
import { FETVA2 } from './fetva2'
import { FETVA3 } from './fetva3'
export type { Fetva }
export const FETVALAR: Fetva[] = [...FETVA1, ...FETVA2, ...FETVA3]
export const FETVA_KATEGORI = [...new Set(FETVALAR.map(f => f.k))]
