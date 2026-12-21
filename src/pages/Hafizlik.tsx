import { useEffect, useMemo, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { Loading, Page, Tabs, useAsync } from '../lib/ui'
import { ayetCal, sesUrl } from '../lib/audio'
import { getLS } from '../lib/store'

const dinle = (s: number, a: number) => ayetCal(s, a)

// Leitner tekrar sistemi: seviye arttıkça tekrar aralığı uzar (gün)
const ARALIK = [0, 1, 3, 7, 14, 30]
type Kart = { s: number; a: number; lv: number; due: number; ok: number; no: number }
const DAY = 86400000
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d }

export default function Hafizlik() {
  const { data, loading, err } = useAsync(loadQuran, [])
  const [t, setT] = useLocal<'tekrar' | 'ekle' | 'ilerleme' | 'test' | 'dinle'>('hafizTab', 'ekle')
  const [kartlar, setKartlar] = useLocal<Kart[]>('hafizKart', [])
  const [log, setLog] = useLocal<Record<string, number>>('hafizLog', {})
  if (loading) return <Loading />
  if (err || !data) return <p>{err}</p>
  const due = kartlar.filter(k => k.due <= Date.now())
  return <Page title="Hafızlık Merkezi" source="Ayet metinleri Kur'an modülündeki Diyanet meali ve Tanzil Arapça metnidir. Ezberinizi mutlaka bir hafız/hoca kontrolünde tashih ettiriniz; bu araç yalnızca tekrar takibine yardımcıdır.">
    <Tabs tabs={[['ekle', 'Ezber Ekle'], ['tekrar', `Tekrar (${due.length})`], ['test', 'Ezber Testi'], ['dinle', 'Dinle-Tekrarla'], ['ilerleme', 'İlerleme']]} value={t} onChange={setT} />
    {t === 'test' && <EzberTesti q={data} />}
    {t === 'dinle' && <DinleTekrarla q={data} />}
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
    {su.v.slice(Math.min(a1, a2) - 1, Math.max(a1, a2)).map((v, i) => <div className="ayet" key={i}><span className="no">{Math.min(a1, a2) + i}</span><button className="star" title="Dinle" aria-label="Dinle" onClick={() => dinle(s, Math.min(a1, a2) + i)}><Volume2 size={19} /></button><div className="ar ar-box">{v[0]}</div><small>{v[1]}</small></div>)}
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
      <button className="ikonlu" onClick={() => dinle(k.s, k.a)}><Volume2 size={17} /> Dinle</button>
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

function SureAralik({ q, s, setS, a1, setA1, a2, setA2 }: { q: Sure[]; s: number; setS: (n: number) => void; a1: number; setA1: (n: number) => void; a2: number; setA2: (n: number) => void }) {
  const n = q[s - 1].v.length
  return <div className="row">
    <select value={s} onChange={e => { const y = +e.target.value; setS(y); setA1(1); setA2(Math.min(q[y - 1].v.length, 7)) }}>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t}</option>)}</select>
    <label>Ayet <input type="number" min={1} max={n} value={a1} onChange={e => setA1(Math.max(1, Math.min(n, +e.target.value)))} style={{ width: 64 }} /></label>
    <label>– <input type="number" min={a1} max={n} value={a2} onChange={e => setA2(Math.max(a1, Math.min(n, +e.target.value)))} style={{ width: 64 }} /></label>
  </div>
}

/** Kelimelerin bir kısmı gizlenir; kullanıcı hatırlamaya çalışıp dokunarak kontrol eder */
function EzberTesti({ q }: { q: Sure[] }) {
  const [s, setS] = useLocal('ezbTestS', 112), [a1, setA1] = useState(1), [a2, setA2] = useState(Math.min(q[s - 1].v.length, 7))
  const [oran, setOran] = useLocal('ezbTestOran', 0.4)
  const [tohum, setTohum] = useState(1)
  const [acik, setAcik] = useState<Set<string>>(new Set())
  useEffect(() => setAcik(new Set()), [s, a1, a2, oran, tohum])
  const gizli = (ay: number, i: number, n: number) => { if (oran >= 1) return i > 0; const x = Math.sin((ay * 97 + i * 31 + tohum * 13) * 12.9898) * 43758.5453; return (x - Math.floor(x)) < oran && !(n > 2 && i === 0) }
  const ayetler = q[s - 1].v.slice(a1 - 1, a2)
  let toplam = 0
  ayetler.forEach((v, j) => v[0].split(' ').forEach((_, i, l) => { if (gizli(a1 + j, i, l.length)) toplam++ }))
  return <>
    <p className="muted">Ezberlediğiniz ayetleri seçin. Gizlenen kelimeleri hatırlamaya çalışın, sonra kutuya dokunarak kontrol edin.</p>
    <SureAralik q={q} s={s} setS={setS} a1={a1} setA1={setA1} a2={a2} setA2={setA2} />
    <div className="row">
      <label>Zorluk <select value={oran} onChange={e => setOran(+e.target.value)}><option value={0.25}>Kolay (%25 gizli)</option><option value={0.4}>Orta (%40 gizli)</option><option value={0.65}>Zor (%65 gizli)</option><option value={1}>Hafız (yalnız ilk kelime)</option></select></label>
      <button onClick={() => setTohum(tohum + 1)}>🔀 Karıştır</button>
      <button onClick={() => { const y = new Set<string>(); ayetler.forEach((v, j) => v[0].split(' ').forEach((_, i) => y.add((a1 + j) + ':' + i))); setAcik(y) }}>Hepsini göster</button>
      <span className="badge">{acik.size >= toplam ? 'Tamamlandı ✓' : `Açılan ${Math.min(acik.size, toplam)} / ${toplam}`}</span>
    </div>
    <div className="ar mushaf ezber-test">{ayetler.map((v, j) => { const ay = a1 + j, l = v[0].split(' '); return <span key={ay}>{l.map((w, i) => {
      const id = ay + ':' + i
      return gizli(ay, i, l.length) && !acik.has(id) ? <button key={i} className="gizli-kelime" onClick={() => setAcik(new Set(acik).add(id))} aria-label="Gizli kelime">{'ـ'.repeat(Math.max(3, Math.min(8, w.length)))}</button> : <span key={i} className={acik.has(id) ? 'acilan' : ''}>{w} </span>
    })}<span className="n">﴿{ay.toLocaleString('ar-EG')}﴾</span> </span> })}</div>
  </>
}

/** Hafız ayeti okur, ardından kullanıcının tekrar etmesi için sessiz ara verilir */
function DinleTekrarla({ q }: { q: Sure[] }) {
  const [s, setS] = useLocal('dtS', 112), [a1, setA1] = useState(1), [a2, setA2] = useState(Math.min(q[s - 1].v.length, 7))
  const [kez, setKez] = useLocal('dtKez', 3), [ara, setAra] = useLocal('dtAra', 1)
  const [durum, setDurum] = useState<{ a: number; n: number; faz: 'dinle' | 'sen' } | null>(null)
  const el = useRef<HTMLAudioElement | null>(null), zam = useRef(0), aktif = useRef(false)
  const dur = () => { aktif.current = false; el.current?.pause(); clearTimeout(zam.current); setDurum(null) }
  useEffect(() => dur, []) // eslint-disable-line
  const cal = (a: number, n: number) => {
    if (!aktif.current) return
    if (a > a2) { dur(); return }
    setDurum({ a, n, faz: 'dinle' })
    const x = el.current ?? (el.current = new Audio())
    x.src = sesUrl(getLS('kari', 'Alafasy_128kbps'), s, a)
    x.onended = () => {
      if (!aktif.current) return
      const bekle = ara ? (x.duration || 5) * 1000 * 1.15 : 600
      setDurum({ a, n, faz: ara ? 'sen' : 'dinle' })
      zam.current = window.setTimeout(() => n < kez ? cal(a, n + 1) : cal(a + 1, 1), bekle)
    }
    x.onerror = () => { alert('Ses yüklenemedi. İnternet bağlantınızı kontrol edin.'); dur() }
    x.play().catch(() => {})
  }
  return <>
    <p className="muted">Hafız her ayeti okur; ardından aynı süre kadar sessiz kalınır, siz yüksek sesle tekrar edersiniz. Kâri, Kur'an bölümünde seçtiğiniz hafızdır.</p>
    <SureAralik q={q} s={s} setS={setS} a1={a1} setA1={setA1} a2={a2} setA2={setA2} />
    <div className="row">
      <label>Her ayet <select value={kez} onChange={e => setKez(+e.target.value)}>{[1, 2, 3, 5, 7, 10].map(n => <option key={n} value={n}>{n} kez</option>)}</select></label>
      <label><input type="checkbox" checked={!!ara} onChange={e => setAra(e.target.checked ? 1 : 0)} /> Tekrarım için ara ver</label>
      {durum ? <button onClick={dur}>⏹ Durdur</button> : <button className="pri" onClick={() => { aktif.current = true; cal(a1, 1) }}>▶ Başla</button>}
    </div>
    {durum && <div className={'card dt-durum' + (durum.faz === 'sen' ? ' sen' : '')}>
      <b>{q[s - 1].t} {s}:{durum.a}</b> · {durum.n}/{kez}. dinleme
      <div className="ar ar-box" style={{ fontSize: 'var(--arsize)' }}>{q[s - 1].v[durum.a - 1][0]}</div>
      <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{durum.faz === 'sen' ? '🗣️ Şimdi siz tekrar edin…' : '🎧 Dinleyin…'}</div>
    </div>}
  </>
}
