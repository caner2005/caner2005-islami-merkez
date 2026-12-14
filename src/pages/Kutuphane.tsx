import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { kitapEkle, kitaplar, kitapSil, type Kitap } from '../lib/idb'
import { normTr, useLocal } from '../lib/store'
import { Page } from '../lib/ui'

pdfjs.GlobalWorkerOptions.workerSrc = worker
type Doc = Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>

export default function Kutuphane() {
  const [list, setList] = useState<Kitap[]>([])
  const [q, setQ] = useState('')
  const [acik, setAcik] = useState<Kitap | null>(null)
  const yenile = () => kitaplar().then(l => setList(l.sort((a, b) => b.eklendi - a.eklendi)))
  useEffect(() => { yenile() }, [])
  const ekle = async (fs: FileList | null) => {
    for (const f of Array.from(fs || [])) {
      if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) { alert(f.name + ' bir PDF dosyası değil.'); continue }
      await kitapEkle({ id: crypto.randomUUID(), ad: f.name.replace(/\.pdf$/i, ''), boyut: f.size, eklendi: Date.now(), blob: f })
    }
    yenile()
  }
  if (acik) return <Okuyucu k={acik} kapat={() => setAcik(null)} />
  const f = list.filter(k => normTr(k.ad).includes(normTr(q)))
  return <Page title="Dijital İslami Kütüphane" source={<>Telif hakları nedeniyle uygulamaya kitap gömülmemiştir. Ücretsiz ve yasal dijital yayınlar için: <a href="https://yayin.diyanet.gov.tr" target="_blank">Diyanet Yayınları</a>, <a href="https://islamansiklopedisi.org.tr" target="_blank">TDV İslâm Ansiklopedisi</a>. İndirdiğiniz PDF'leri buraya ekleyerek çevrimdışı okuyabilirsiniz.</>}>
    <div className="note">Kendi PDF dosyalarınızı ekleyin. Dosyalar yalnızca bu cihazda (tarayıcı veritabanında) saklanır, hiçbir sunucuya gönderilmez.</div>
    <div className="row">
      <label className="btn pri">📂 PDF ekle<input type="file" accept="application/pdf,.pdf" multiple hidden onChange={e => { ekle(e.target.files); e.target.value = '' }} /></label>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Kitap ara…" style={{ flex: 1 }} />
    </div>
    {!list.length && <p className="muted">Kütüphaneniz boş. “PDF ekle” ile başlayın.</p>}
    <ul className="list">{f.map(k => <li key={k.id} className="row" style={{ justifyContent: 'space-between' }}>
      <button className="link" onClick={() => setAcik(k)}>📕 {k.ad}</button>
      <span><small className="muted">{(k.boyut / 1048576).toFixed(1)} MB · {new Date(k.eklendi).toLocaleDateString('tr-TR')}</small> <button onClick={async () => { if (confirm(k.ad + ' silinsin mi?')) { await kitapSil(k.id); yenile() } }}>Sil</button></span>
    </li>)}</ul>
  </Page>
}

function Okuyucu({ k, kapat }: { k: Kitap; kapat: () => void }) {
  const [doc, setDoc] = useState<Doc | null>(null), [err, setErr] = useState('')
  const [sayfalar, setSayfalar] = useLocal<Record<string, number>>('pdfSayfa', {})
  const [p, setP] = useState(sayfalar[k.id] || 1), [zoom, setZoom] = useState(1.2)
  const [ara, setAra] = useState(''), [bulunan, setBulunan] = useState<number[] | null>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => { let t: ReturnType<typeof pdfjs.getDocument> | undefined; k.blob.arrayBuffer().then(b => (t = pdfjs.getDocument({ data: b })).promise).then(setDoc, e => setErr('PDF açılamadı: ' + e.message)); return () => { t?.destroy() } }, [k])
  useEffect(() => {
    if (!doc) return
    let task: { cancel: () => void } | undefined
    doc.getPage(p).then(pg => {
      const vp = pg.getViewport({ scale: zoom * (window.devicePixelRatio || 1) }), c = cv.current!
      c.width = vp.width; c.height = vp.height; c.style.width = vp.width / (window.devicePixelRatio || 1) + 'px'
      const t = pg.render({ canvas: c, viewport: vp }); task = t; t.promise.catch(() => {})
    })
    setSayfalar(s => ({ ...s, [k.id]: p }))
    return () => task?.cancel()
  }, [doc, p, zoom]) // eslint-disable-line
  const metinAra = async () => {
    if (!doc || ara.trim().length < 2) return
    const r: number[] = [], n = normTr(ara)
    for (let i = 1; i <= doc.numPages; i++) { const tc = await (await doc.getPage(i)).getTextContent(); if (normTr(tc.items.map(x => ('str' in x ? x.str : '')).join(' ')).includes(n)) r.push(i) }
    setBulunan(r); if (r.length) setP(r[0])
  }
  const go = (n: number) => doc && setP(Math.max(1, Math.min(doc.numPages, n)))
  return <Page title={k.ad}>
    <div className="row">
      <button onClick={kapat}>← Kütüphane</button>
      <button onClick={() => go(p - 1)} disabled={p <= 1}>‹</button>
      <span><input type="number" value={p} onChange={e => go(+e.target.value)} style={{ width: 70 }} /> / {doc?.numPages ?? '…'}</span>
      <button onClick={() => go(p + 1)} disabled={!doc || p >= doc.numPages}>›</button>
      <button onClick={() => setZoom(Math.max(.5, zoom - .2))}>−</button><button onClick={() => setZoom(Math.min(3, zoom + .2))}>+</button>
    </div>
    <div className="row"><input value={ara} onChange={e => setAra(e.target.value)} onKeyDown={e => e.key === 'Enter' && metinAra()} placeholder="Kitap içinde ara" /><button onClick={metinAra}>Ara</button>
      {bulunan && (bulunan.length ? <span>Bulunan sayfalar: {bulunan.slice(0, 30).map(b => <button key={b} className={b === p ? 'pri' : ''} onClick={() => setP(b)}>{b}</button>)}</span> : <span className="muted">Bulunamadı (taranmış/resim PDF'lerde metin araması çalışmaz).</span>)}</div>
    {err ? <p>{err}</p> : <div style={{ overflow: 'auto' }}><canvas ref={cv} /></div>}
  </Page>
}
