import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { hareketVar } from './gorunum'

export type Okunan = { ad?: string; ar: string; ok: string; an?: string; kez?: string }
/** sure: adımın saniye olarak süresi; not: mezhep farkı gibi ek açıklama */
export type Adim = { ad: string; ac: string; sure: number; etiket?: string; okunan?: Okunan[]; not?: string }

/** Çizimin zamanı: adım açılınca 0'dan 1'e bir kez ilerler */
function Sahne({ sure, ciz, bitti }: { sure: number; ciz: (t: number) => ReactNode; bitti: () => void }) {
  const [t, setT] = useState(0)
  const son = useRef(bitti); son.current = bitti
  useEffect(() => {
    let raf = 0
    const bas = performance.now(), hareketli = hareketVar()
    if (!hareketli) setT(1)
    const kare = (n: number) => {
      const x = Math.min(1, Math.max(0, (n - bas) / (sure * 1000)))
      if (hareketli) setT(x)
      if (x < 1) raf = requestAnimationFrame(kare); else son.current()
    }
    raf = requestAnimationFrame(kare)
    return () => cancelAnimationFrame(raf)
  }, [sure])
  return <div className="adimli-sahne">{ciz(t)}</div>
}

/** Adım adım canlandırmalı anlatım: çizim, metin ve İleri / Geri / Oynat düğmeleri */
export function AdimOynatici<T extends Adim>({ adimlar, ciz }: { adimlar: T[]; ciz: (a: T, i: number, t: number) => ReactNode }) {
  const [i, setI] = useState(0), [oynuyor, setOynuyor] = useState(false)
  const doldu = useRef(false)
  const a = adimlar[i], sonAdim = i === adimlar.length - 1
  const git = (n: number) => { doldu.current = false; setI(n) }
  const bitti = () => { doldu.current = true; if (oynuyor) { if (sonAdim) setOynuyor(false); else git(i + 1) } }
  const oynat = () => {
    if (oynuyor) { setOynuyor(false); return }
    setOynuyor(true)
    if (sonAdim) git(0); else if (doldu.current) git(i + 1)
  }
  return <div className="adimli">
    <Sahne key={i} sure={a.sure} ciz={t => ciz(a, i, t)} bitti={bitti} />
    <div className="adimli-cubuk" aria-hidden="true">{adimlar.map((_, k) => <i key={k} className={k < i ? 'gecti' : k === i ? 'simdi' : ''} />)}</div>
    <div className="adimli-dugme">
      <button type="button" aria-label="Önceki adım" disabled={!i} onClick={() => git(i - 1)}><ChevronLeft size={22} /></button>
      <button type="button" className="pri" onClick={oynat}>{oynuyor ? <><Pause size={18} /> Durdur</> : <><Play size={18} /> {sonAdim ? 'Baştan oynat' : 'Oynat'}</>}</button>
      <small className="muted">{i + 1}/{adimlar.length}</small>
      <button type="button" aria-label="Sonraki adım" disabled={sonAdim} onClick={() => git(i + 1)}><ChevronRight size={22} /></button>
    </div>
    <div className="adimli-metin" aria-live={oynuyor ? 'off' : 'polite'}>
      <h3>{a.ad}{a.etiket && <small>{a.etiket}</small>}</h3>
      <p>{a.ac}</p>
      {a.okunan?.map(o => <div key={o.ok} className="adimli-okunan">
        {o.ad && <small>{o.ad}</small>}
        <div className="ar">{o.ar}</div><b>{o.ok}</b>
        {o.an && <small>{o.an}</small>}{o.kez && <small className="adimli-kez">{o.kez}</small>}
      </div>)}
      {a.not && <p className="adimli-not">{a.not}</p>}
    </div>
  </div>
}
