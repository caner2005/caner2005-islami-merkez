import { useMemo, useState } from 'react'
import { Halka, Yildizlar } from './Kutlama'

export type Soru = { s: string; c: string[]; d: number; ar?: boolean; a?: string }
const shuffle = <T,>(x: T[]) => { const a = [...x]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

/** Çoktan seçmeli test. d: doğru şıkkın indeksi. onEnd: doğru sayısı ile çağrılır */
export function Quiz({ sorular, onEnd, sure }: { sorular: Soru[]; onEnd?: (dogru: number, toplam: number) => void; sure?: number }) {
  const qs = useMemo(() => shuffle(sorular).map(q => { const o = shuffle(q.c.map((c, i) => ({ c, ok: i === q.d }))); return { ...q, o } }), [sorular])
  const [i, setI] = useState(0), [sec, setSec] = useState<number | null>(null), [dogru, setDogru] = useState(0)
  const q = qs[i]
  if (!q) return qs.length === 0 ? <p className="muted">Bu seçimde soru yok.</p> : <div className="card" style={{ textAlign: 'center' }}><h2>Test bitti</h2><Halka oran={dogru / qs.length} boy={150}><b>{dogru}/{qs.length}</b><small className="muted">%{Math.round(dogru / qs.length * 100)}</small></Halka><p>{dogru / qs.length >= .8 ? 'Maşallah, çok iyi!' : dogru / qs.length >= .5 ? 'Güzel, biraz daha tekrarla daha iyi olur.' : 'Tekrar deneyin; her denemede yeni bir şey öğrenirsiniz.'}</p>{dogru / qs.length >= .7 && <Yildizlar />}</div>
  const pick = (k: number) => { if (sec != null) return; setSec(k); if (q.o[k].ok) setDogru(dogru + 1) }
  const next = () => { const d = dogru; setSec(null); setI(i + 1); if (i + 1 === qs.length) onEnd?.(d, qs.length) }
  return <div className="card">
    <div className="row" style={{ justifyContent: 'space-between' }}><small>Soru {i + 1}/{qs.length}{sure ? ` · ${sure} puan` : ''}</small><small>Doğru: {dogru}</small></div>
    <div className="bar"><i style={{ width: (i / qs.length * 100) + '%' }} /></div>
    <h2 className={q.ar ? 'ar' : ''}>{q.s}</h2>
    {q.o.map((o, k) => <button key={k} className={'opt' + (sec != null && o.ok ? ' ok' : sec === k ? ' no' : '')} onClick={() => pick(k)}>{o.c}</button>)}
    {sec != null && <>{q.a && <p className="note">{q.a}</p>}<button className="pri" onClick={next}>{i + 1 < qs.length ? 'Sonraki soru ›' : 'Sonucu gör'}</button></>}
  </div>
}
