import { useMemo, useState } from 'react'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { Loading, Page, Tabs, useAsync } from '../lib/ui'
import { sesUrl } from '../lib/audio'
import { getLS } from '../lib/store'

let ses: HTMLAudioElement | null = null
const dinle = (s: number, a: number) => { ses?.pause(); const u = sesUrl(getLS('kari', 'Alafasy_128kbps'), s, a); let d = 0; const x = ses = new Audio(u); x.onerror = () => { if (ses !== x) return; if (d < 3) { d++; setTimeout(() => { x.src = u + '?r=' + d; x.play().catch(() => {}) }, 800 * d) } else alert('Ses çalınamadı. İnternet bağlantınızı kontrol edin.') }; x.play().catch(() => {}) }

// Leitner tekrar sistemi: seviye arttıkça tekrar aralığı uzar (gün)
const ARALIK = [0, 1, 3, 7, 14, 30]
type Kart = { s: number; a: number; lv: number; due: number; ok: number; no: number }
const DAY = 86400000
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d }

export default function Hafizlik() {
  const { data, loading, err } = useAsync(loadQuran, [])
  const [t, setT] = useLocal<'tekrar' | 'ekle' | 'ilerleme'>('hafizTab', 'ekle')
  const [kartlar, setKartlar] = useLocal<Kart[]>('hafizKart', [])
  const [log, setLog] = useLocal<Record<string, number>>('hafizLog', {})
  if (loading) return <Loading />
  if (err || !data) return <p>{err}</p>
  const due = kartlar.filter(k => k.due <= Date.now())
  return <Page title="Hafızlık Merkezi" source="Ayet metinleri Kur'an modülündeki Diyanet meali ve Tanzil Arapça metnidir. Ezberinizi mutlaka bir hafız/hoca kontrolünde tashih ettiriniz; bu araç yalnızca tekrar takibine yardımcıdır.">
    <Tabs tabs={[['ekle', 'Ezber Ekle'], ['tekrar', `Tekrar (${due.length})`], ['ilerleme', 'İlerleme']]} value={t} onChange={setT} />
    {t === 'ekle' && <Ekle q={data} kartlar={kartlar} setKartlar={setKartlar} done={() => setT('tekrar')} />}
    {t === 'tekrar' && <Tekrar q={data} due={due} cevap={(k, r) => {
      const lv = r === 2 ? Math.min(k.lv + 1, ARALIK.length - 1) : r === 1 ? k.lv : 0
      setKartlar(kartlar.map(x => x === k ? { ...x, lv, due: r === 0 ? Date.now() + 60000 : today() + ARALIK[lv] * DAY, ok: x.ok + (r ? 1 : 0), no: x.no + (r ? 0 : 1) } : x))
      const g = new Date().toISOString().slice(0, 10); setLog({ ...log, [g]: (log[g] || 0) + 1 })
    }} />}
    {t === 'ilerleme' && <Ilerleme q={data} kartlar={kartlar} log={log} sil={s => confirm('Bu surenin ezber kayıtları silinsin mi?') && setKartlar(kartlar.filter(k => k.s !== s))} />}
  </Page>
}

function Ekle({ q, kartlar, setKartlar, done }: { q: Sure[]; kartlar: Kart[]; setKartlar: (k: Kart[]) => void; done: () => void }) {
  const [s, setS] = useState(114), [a1, setA1] = useState(1), [a2, setA2] = useState(6)
  const su = q[s - 1], max = su.v.length
  const ekle = () => {
    const yeni: Kart[] = []
    for (let a = Math.min(a1, a2); a <= Math.min(Math.max(a1, a2), max); a++) if (!kartlar.some(k => k.s === s && k.a === a)) yeni.push({ s, a, lv: 0, due: Date.now(), ok: 0, no: 0 })
    setKartlar([...kartlar, ...yeni]); alert(yeni.length ? `${yeni.length} ayet ezber listenize eklendi.` : 'Bu ayetler zaten listenizde.'); if (yeni.length) done()
  }
  return <div className="card">
    <p>Ezberlemek istediğiniz sure ve ayet aralığını seçin. Ayetler tekrar listenize eklenir; bildikçe tekrar aralığı uzar (1, 3, 7, 14, 30 gün).</p>
    <div className="row">
      <select value={s} onChange={e => { const n = +e.target.value; setS(n); setA1(1); setA2(Math.min(q[n - 1].v.length, 10)) }}>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t} ({x.v.length})</option>)}</select>
      <label>Ayet <input type="number" min={1} max={max} value={a1} onChange={e => setA1(Math.max(1, Math.min(max, +e.target.value)))} style={{ width: 80 }} /></label>
      <label>– <input type="number" min={1} max={max} value={a2} onChange={e => setA2(Math.max(1, Math.min(max, +e.target.value)))} style={{ width: 80 }} /></label>
      <button className="pri" onClick={ekle}>Ezber listeme ekle</button>
    </div>
    <h2>Önizleme</h2>
    {su.v.slice(Math.min(a1, a2) - 1, Math.max(a1, a2)).map((v, i) => <div className="ayet" key={i}><span className="no">{Math.min(a1, a2) + i}</span><button className="star" onClick={() => dinle(s, Math.min(a1, a2) + i)}>🔊</button><div className="ar ar-box">{v[0]}</div><small>{v[1]}</small></div>)}
  </div>
}

function Tekrar({ q, due, cevap }: { q: Sure[]; due: Kart[]; cevap: (k: Kart, r: 0 | 1 | 2) => void }) {
  const [acik, setAcik] = useState(false)
  const [mod, setMod] = useLocal<'gizli' | 'ilk'>('hafizMod', 'ilk')
  const k = useMemo(() => [...due].sort((x, y) => x.s - y.s || x.a - y.a)[0], [due])
  if (!k) return <div className="card"><h2>🎉 Bugünlük tekrar tamam!</h2><p>Yeni ayet ekleyebilir veya yarın tekrar gelebilirsiniz.</p></div>
  const su = q[k.s - 1], [ar, tr] = su.v[k.a - 1], words = ar.split(' ')
  const r = (x: 0 | 1 | 2) => { setAcik(false); cevap(k, x) }
  return <div className="card">
    <div className="row"><b>{su.t} {k.s}:{k.a}</b><span className="muted">Seviye {k.lv}/5 · kalan {due.length}</span>
      <button onClick={() => dinle(k.s, k.a)}>🔊 Dinle</button>
      <select value={mod} onChange={e => setMod(e.target.value as 'ilk')}><option value="ilk">İpucu: ilk kelime</option><option value="gizli">Tamamen gizli</option></select></div>
    {k.a > 1 && <p className="muted">Önceki ayet: <span className="ar" style={{ fontSize: '1.2rem' }}>{su.v[k.a - 2][0]}</span></p>}
    <p><i>Meal: {tr}</i></p>
    <div className="ar ar-box" onClick={() => setAcik(true)}>{acik ? ar : <>{mod === 'ilk' && words[0] + ' '}<span className="blur">{(mod === 'ilk' ? words.slice(1) : words).join(' ')}</span></>}</div>
    {!acik ? <button className="pri" onClick={() => setAcik(true)}>Ezberden okudum, cevabı göster</button> : <div className="row">
      <button onClick={() => r(0)}>❌ Bilemedim</button><button onClick={() => r(1)}>😐 Zorlandım</button><button className="pri" onClick={() => r(2)}>✅ Bildim</button>
    </div>}
  </div>
}

function Ilerleme({ q, kartlar, log, sil }: { q: Sure[]; kartlar: Kart[]; log: Record<string, number>; sil: (s: number) => void }) {
  const by = new Map<number, Kart[]>()
  kartlar.forEach(k => by.set(k.s, [...(by.get(k.s) || []), k]))
  const ezber = kartlar.filter(k => k.lv >= 3).length
  const son7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() - (6 - i) * DAY).toISOString().slice(0, 10); return [d.slice(5), log[d] || 0] as const })
  const mx = Math.max(1, ...son7.map(x => x[1]))
  return <>
    <div className="grid">
      <div className="card"><small>Listedeki ayet</small><b style={{ fontSize: '1.8rem' }}>{kartlar.length}</b></div>
      <div className="card"><small>Pekişmiş (seviye 3+)</small><b style={{ fontSize: '1.8rem' }}>{ezber}</b></div>
      <div className="card"><small>Toplam Kur'an'ın</small><b style={{ fontSize: '1.8rem' }}>%{(ezber / 6236 * 100).toFixed(2)}</b></div>
    </div>
    <h2>Son 7 gün tekrar sayısı</h2>
    <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 120 }}>{son7.map(([d, n]) => <div key={d} style={{ flex: 1, textAlign: 'center' }}><small>{n}</small><div style={{ height: n / mx * 80, background: 'var(--g)', borderRadius: 4 }} /><small>{d}</small></div>)}</div>
    <h2>Sure bazında</h2>
    {by.size === 0 && <p className="muted">Henüz ezber eklemediniz.</p>}
    {[...by].sort((a, b) => a[0] - b[0]).map(([s, ks]) => { const p = ks.filter(k => k.lv >= 3).length; return <div className="card" key={s}>
      <div className="row" style={{ justifyContent: 'space-between' }}><b>{q[s - 1].t}</b><span>{p}/{ks.length} pekişmiş · sure: {ks.length}/{q[s - 1].v.length} ayet <button onClick={() => sil(s)}>Sil</button></span></div>
      <div className="bar"><i style={{ width: (p / q[s - 1].v.length * 100) + '%' }} /></div>
    </div> })}
  </>
}
