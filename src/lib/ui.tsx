import { useEffect, useState, type ReactNode } from 'react'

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

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: [T, string][]; value: T; onChange: (t: T) => void }) {
  return <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>
}

export const Loading = () => <p className="muted">Yükleniyor…</p>
