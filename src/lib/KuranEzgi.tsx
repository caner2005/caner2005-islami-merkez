import { useEffect, useState } from 'react'
import { KELIME_KARI, zamanlar } from './audio'
import { hafizEzgisi, type Ezgi } from './perde'
import { EzgiCizim } from './EzgiCizim'

/** Kur'an sayfasında, okunan ayetin ezgi (perde) çizgisini canlı gösteren panel. */
export default function KuranEzgi({ kari, s, ayet, calis, sesEl, metin }: { kari: string; s: number; ayet: number; calis: boolean; sesEl: () => HTMLAudioElement | null; metin: (a: number) => string }) {
  const [ezgi, setEzgi] = useState<Ezgi | null>(null)
  const [hata, setHata] = useState('')
  const [z, setZ] = useState<number[][] | null>(null)
  useEffect(() => { setZ(null); if (KELIME_KARI.includes(kari)) zamanlar(kari, s).then(setZ) }, [kari, s])
  useEffect(() => {
    setEzgi(null); setHata('')
    if (ayet < 1) return
    let iptal = false
    hafizEzgisi(kari, s, ayet).then(e => { if (!iptal) setEzgi(e) }).catch(() => { if (!iptal) setHata('Ezgi hesaplanamadı (bağlantıyı kontrol edin).') })
    hafizEzgisi(kari, s, ayet + 1).catch(() => {})
    return () => { iptal = true }
  }, [kari, s, ayet])
  const kel = ayet > 0 ? metin(ayet).split(' ') : []
  const za = z?.[ayet - 1]
  const zaman = za && za.length / 2 === kel.length ? za : null
  return <div className="kuran-ezgi">
    {ayet < 1 ? <p className="ezgi-ipucu" style={{ margin: '.5rem' }}>{ayet === -1 ? 'Besmele okunuyor…' : 'Sureyi dinlemeye başlayın (▶); okunan ayetin ezgisi burada akacak.'}</p>
      : <EzgiCizim ezgi={ezgi} kelimeler={zaman ? kel : []} zaman={zaman} simdi={() => sesEl()?.currentTime ?? 0} canli={calis} yukseklik={200} />}
    {hata && <p className="ezgi-ipucu" style={{ color: '#ffb3a0' }}>{hata}</p>}
    <p className="ezgi-ipucu">↑ yükselt · ↓ alçalt · ━ uzat · 〰 dalgalandır · ⏸ nefes — perdeden otomatik hesaplanır, yaklaşıktır. <a href="#/ezgi" style={{ color: '#e2c071' }}>Ezgi çalışması →</a></p>
  </div>
}
