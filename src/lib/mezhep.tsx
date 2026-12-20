import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { Fetva, Gorus } from '../content/fetvaTip'
import { getLS, setLS } from './store'

/** Kullanıcının bir kez seçtiği görüş: Diyanet ya da dört mezhepten biri */
export type Kaynak = 'diyanet' | keyof Gorus
type KaynakBilgi = { k: Kaynak; ad: string; imam: string; ac: string; harf: string; renk: string }
export const KAYNAKLAR: KaynakBilgi[] = [
  { k: 'hanefi', ad: 'Hanefî', imam: 'Ebû Hanîfe', ac: 'Hanefî mezhebi (İmam-ı Âzam Ebû Hanîfe, v. 767)', harf: 'ح', renk: '#0f6b47' },
  { k: 'safii', ad: 'Şâfiî', imam: 'İmam Şâfiî', ac: 'Şâfiî mezhebi (İmam Şâfiî, v. 820)', harf: 'ش', renk: '#1e6a8a' },
  { k: 'maliki', ad: 'Mâlikî', imam: 'İmam Mâlik', ac: 'Mâlikî mezhebi (İmam Mâlik, v. 795)', harf: 'م', renk: '#8a4f2a' },
  { k: 'hanbeli', ad: 'Hanbelî', imam: 'İbn Hanbel', ac: 'Hanbelî mezhebi (İmam Ahmed b. Hanbel, v. 855)', harf: 'ن', renk: '#5b4b9a' },
  { k: 'diyanet', ad: 'Diyanet', imam: 'Genel görüş', ac: 'Diyanet İşleri Başkanlığı / Din İşleri Yüksek Kurulu görüşleri ve Diyanet İlmihali', harf: 'د', renk: '#8a6a1f' },
]
// Fetva bölümünün eski "varsayılan görüş" anahtarı: önceden yapılmış seçimler korunur
const ANAHTAR = 'fetvaKaynak'
export const kaynakBilgi = (k: Kaynak) => KAYNAKLAR.find(x => x.k === k) || KAYNAKLAR[4]
const oku = () => kaynakBilgi(getLS<Kaynak>(ANAHTAR, 'diyanet')).k

/** Seçili mezhep; uygulamanın bir yerinde değişince her yerde değişir */
export function useMezhep() {
  const [m, setM] = useState<Kaynak>(oku)
  useEffect(() => {
    const f = (e: Event) => { if ((e as CustomEvent).detail === ANAHTAR) setM(oku()) }
    addEventListener('idm-ls', f); return () => removeEventListener('idm-ls', f)
  }, [])
  return [m, (k: Kaynak) => setLS(ANAHTAR, k)] as const
}

/** Yan yana kare mezhep kartları */
export function MezhepSec() {
  const [m, sec] = useMezhep()
  return <div className="mezhep-izgara" role="radiogroup" aria-label="Mezhep seçimi">
    {KAYNAKLAR.map(x => <button key={x.k} type="button" role="radio" aria-checked={m === x.k} className={'mezhep-kare' + (m === x.k ? ' on' : '')} onClick={() => sec(x.k)}>
      <span className="mezhep-harf" style={{ background: x.renk }}>{m === x.k ? <Check size={22} strokeWidth={3} /> : x.harf}</span>
      <b>{x.ad}</b><small>{x.imam}</small>
    </button>)}
  </div>
}

export const hukumMetni = (f: Fetva, k: Kaynak) => k === 'diyanet' ? f.c : f.g?.[k]

/** Sorunun seçili mezhebe göre hükmü; hüküm yoksa bunu açıkça söyleyip Diyanet cevabını gösterir */
export function Hukum({ f }: { f: Fetva }) {
  const [m] = useMezhep()
  const [hepsi, setHepsi] = useState(false)
  const b = kaynakBilgi(m), metin = hukumMetni(f, m)
  return <>
    {metin
      ? <div className="hukum" style={{ borderLeftColor: b.renk }}><span className="hukum-ad" style={{ background: b.renk }}>{m === 'diyanet' ? 'Diyanet cevabı' : `${b.ad} mezhebine göre`}</span><p>{metin}</p></div>
      : <div className="hukum"><span className="hukum-ad" style={{ background: kaynakBilgi('diyanet').renk }}>Diyanet cevabı</span><p>{f.c}</p><small className="muted">Bu soru için {b.ad} mezhebine ait ayrı bir hüküm henüz eklenmedi; bu yüzden Diyanet cevabı gösteriliyor.</small></div>}
    {f.g && <button type="button" className="link" aria-expanded={hepsi} onClick={() => setHepsi(!hepsi)}>{hepsi ? 'Karşılaştırmayı gizle' : 'Diğer görüşlerle karşılaştır'}</button>}
    {hepsi && <div className="karsilastir">{KAYNAKLAR.filter(x => x.k !== m && hukumMetni(f, x.k)).map(x => <div key={x.k}><b>{x.ad}:</b> {hukumMetni(f, x.k)}</div>)}</div>}
  </>
}
