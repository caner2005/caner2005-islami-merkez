import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { FETVALAR } from '../content/fetva'
import { Hukum, hukumMetni, kaynakBilgi, MezhepSec, useMezhep } from '../lib/mezhep'
import { KonuIkon } from '../lib/Ikon'
import { normTr } from '../lib/store'
import { Page } from '../lib/ui'

const ADIM = 30
// Yalnızca dört mezhebin görüşü eklenmiş sorular
const SORULAR = FETVALAR.filter(f => f.g)
const KONULAR = [...new Set(SORULAR.map(f => f.k))].map(k => ({ k, n: SORULAR.filter(f => f.k === k).length })).sort((a, b) => b.n - a.n)

export default function Mezhep() {
  const [m] = useMezhep()
  const [sp, setSp] = useSearchParams()
  const k = sp.get('k') || ''
  const [q, setQ] = useState(''), [adet, setAdet] = useState(ADIM)
  useEffect(() => { setAdet(ADIM) }, [q, k])
  const b = kaynakBilgi(m)
  const liste = useMemo(() => {
    const kel = normTr(q).split(/\s+/).filter(Boolean)
    if (!k && !kel.length) return []
    return SORULAR.filter(f => (!k || f.k === k) && (!kel.length || kel.every(w => normTr(f.s + ' ' + (hukumMetni(f, m) || '')).includes(w))))
  }, [q, k, m])
  return <Page title="Mezhebim" source={<>Mezhep görüşleri, her mezhebin klasik fıkıh kaynaklarındaki tercih edilen (mu'temed) görüşten özetlenmiştir; ayrıntı ve istisnalar için mezhebin fıkıh kitaplarına başvurulmalıdır. Bu bölüm resmî bir fetva değildir. Kişiye özel sorular için müftülüklere veya <b>ALO 190</b> hattına başvurunuz.</>}>
    <p className="muted" style={{ marginTop: 0 }}>Bir kez seçin; hükümler uygulamanın her yerinde buna göre gösterilir.</p>
    <MezhepSec />
    <div className="mezhep-secili" style={{ borderColor: b.renk }}><b>{b.ad}</b><small>{b.ac}</small></div>
    <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={k ? `${k} içinde ara…` : 'Hüküm ara: ör. abdest, vitir, kusmak…'} aria-label="Hüküm ara" style={{ width: '100%', marginBottom: '.9rem' }} />
    {!k && !q && <>
      <h2 className="bolum-baslik">Konu seçin</h2>
      <div className="kare-izgara">{KONULAR.map(x => <button key={x.k} type="button" className="kare" onClick={() => setSp({ k: x.k })}><KonuIkon konu={x.k} /><b>{x.k}</b><small>{x.n} hüküm</small></button>)}</div>
    </>}
    {k && <div className="row"><button type="button" className="geri" onClick={() => { setQ(''); setSp({}) }}><ArrowLeft size={18} /> Konular</button><h2 style={{ margin: 0 }}>{k}</h2></div>}
    {(k || q) && <p className="muted">{liste.length} hüküm</p>}
    {liste.slice(0, adet).map(f => <article key={f.s} className="card fetva"><span className="fk">{f.k}</span><h3 className="hukum-soru">{f.s}</h3><Hukum f={f} /></article>)}
    {liste.length > adet && <button type="button" style={{ width: '100%' }} onClick={() => setAdet(adet + ADIM)}>Daha fazla göster ({liste.length - adet})</button>}
    {(k || q) && !liste.length && <p className="muted">Sonuç bulunamadı. <Link to={'/fetva?q=' + encodeURIComponent(q)}>Tüm dinî sorularda ara →</Link></p>}
  </Page>
}
