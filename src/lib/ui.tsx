import { useEffect, useRef, useState, type ReactNode } from 'react'

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [s, setS] = useState<{ data?: T; err?: string; loading: boolean }>({ loading: true })
  useEffect(() => {
    let ok = true
    setS({ loading: true })
    fn().then(d => ok && setS({ data: d, loading: false }), e => ok && setS({ err: String(e.message || e), loading: false }))
    return () => { ok = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return s
}

export function Page({ title, children, source }: { title: string; children: ReactNode; source?: ReactNode }) {
  useEffect(() => { document.title = title + ' – İslami Dijital Merkez' }, [title])
  return <section className="page"><h1>{title}</h1>{children}{source && <p className="source">Kaynak: {source}</p>}</section>
}

/** Seçili öğeyi yatay kayan şeridin görünür yerine getirir */
export function useSeciliGorunsun<T>(deger: T) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const kap = ref.current, on = kap?.querySelector<HTMLElement>('.on')
    if (!kap || !on) return
    const hedef = on.offsetLeft - (kap.clientWidth - on.offsetWidth) / 2
    kap.scrollTo({ left: Math.max(0, hedef), behavior: 'smooth' })
  }, [deger])
  return ref
}

/** Tek satırda, parmakla yana kaydırılan sekmeler */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: [T, string][]; value: T; onChange: (t: T) => void }) {
  const ref = useSeciliGorunsun(value)
  return <div className="tabs" ref={ref} role="tablist">{tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={k === value} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>
}


/** Alttan açılan ayar penceresi (telefonda alt sayfa, geniş ekranda ortada) */
export function AltPencere({ baslik, kapat, children }: { baslik: string; kapat: () => void; children: ReactNode }) {
  const kapatRef = useRef(kapat)
  kapatRef.current = kapat
  useEffect(() => {
    const tus = (e: KeyboardEvent) => { if (e.key === 'Escape') kapatRef.current() }
    addEventListener('keydown', tus); document.body.classList.add('pencere-acik')
    return () => { removeEventListener('keydown', tus); document.body.classList.remove('pencere-acik') }
  }, [])
  return <div className="pencere-arka" onClick={() => kapatRef.current()}>
    <div className="alt-pencere" role="dialog" aria-modal="true" aria-label={baslik} onClick={e => e.stopPropagation()}>
      <div className="pencere-ust"><b>{baslik}</b><button type="button" className="pencere-kapat" aria-label="Kapat" onClick={() => kapatRef.current()}>✕</button></div>
      {children}
    </div>
  </div>
}

export const Loading = () => <p className="muted">Yükleniyor…</p>
