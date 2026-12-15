import { getLS, setLS } from './store'
import { sesUrl } from './audio'

// Kullanıcının seçtiği sureleri internetsiz dinlemek için telefona indirir (Cache Storage)
const CACHE = 'kiraat-indir'
const anahtar = (kari: string, s: number) => kari + '|' + s
export const indirilenler = () => getLS<string[]>('indirilen', [])
export const indirildiMi = (kari: string, s: number) => indirilenler().includes(anahtar(kari, s))
const urller = (kari: string, s: number, toplam: number) => [...(s !== 1 && s !== 9 ? [sesUrl(kari, 1, 1)] : []), ...Array.from({ length: toplam }, (_, i) => sesUrl(kari, s, i + 1))]

export async function sureIndir(kari: string, s: number, toplam: number, ilerleme: (y: number) => void) {
  if (!('caches' in window)) throw new Error('Bu tarayıcı indirmeyi desteklemiyor.')
  const c = await caches.open(CACHE), l = urller(kari, s, toplam)
  let i = 0, biten = 0
  const isci = async () => {
    while (i < l.length) {
      const u = l[i++]
      if (!(await c.match(u))) {
        let r: Response
        try { r = await fetch(u, { mode: 'cors' }) } catch { throw new Error('İndirilemedi. İnternet bağlantınızı kontrol edin; sorun sürerse ses kaynağı indirmeye izin vermiyor olabilir.') }
        if (!r.ok) throw new Error('Ses dosyası alınamadı (' + r.status + ').')
        await c.put(u, r)
      }
      ilerleme(Math.round(++biten / l.length * 100))
    }
  }
  await Promise.all([isci(), isci(), isci(), isci()])
  setLS('indirilen', [...new Set([...indirilenler(), anahtar(kari, s)])])
}

export async function sureSil(kari: string, s: number, toplam: number) {
  const c = await caches.open(CACHE)
  for (const u of urller(kari, s, toplam)) if (!u.includes('/001001.mp3') || s === 1) await c.delete(u)
  setLS('indirilen', indirilenler().filter(x => x !== anahtar(kari, s)))
}
export async function hepsiniSil() { await caches.delete(CACHE); setLS('indirilen', []) }

/** İndirilmiş bir ses varsa onu cihazdan çalınabilir adrese çevirir */
let sonUrl = ''
export async function yerelSes(u: string): Promise<string | null> {
  if (!('caches' in window)) return null
  const r = await (await caches.open(CACHE)).match(u)
  if (!r) return null
  if (sonUrl) URL.revokeObjectURL(sonUrl)
  return sonUrl = URL.createObjectURL(await r.blob())
}
