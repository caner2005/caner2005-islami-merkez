import { Link } from 'react-router-dom'
import { bugun, useHatim } from '../lib/hatim'
import { Page } from '../lib/ui'
import { useState } from 'react'
import { Halka, HatimKutlama } from '../lib/Kutlama'

export default function Hatim() {
  const { h, setH, yeniHatim } = useHatim()
  const [kutla, setKutla] = useState(false)
  const n = h.okunan.length, kalan = 604 - n
  const gunKalan = h.bitis ? Math.max(1, Math.ceil((+new Date(h.bitis) - +new Date(bugun())) / 86400000) + 1) : 0
  const gunluk = h.bitis ? Math.ceil(kalan / gunKalan) : h.hedefGun
  const bugunOkunan = h.log[bugun()] || 0
  const son14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('sv-SE'); return [d, h.log[d] || 0] as const })
  const mx = Math.max(gunluk, ...son14.map(x => x[1]), 1)
  let ilk = 1; while (h.okunan.includes(ilk) && ilk < 604) ilk++
  const cuzler = Array.from({ length: 30 }, (_, i) => { const bas = i === 0 ? 1 : i * 20 + 2, bit = i === 29 ? 604 : (i + 1) * 20 + 1; let c = 0; for (let p = bas; p <= bit; p++) if (h.okunan.includes(p)) c++; return c / (bit - bas + 1) })
  return <Page title="Hatim Takibi" source="Sayfa takibi 604 sayfalık mushaf düzenine göredir. Cüz çubukları yaklaşık 20 sayfalık cüz aralıklarına göre gösterilir.">
    {kutla && <HatimKutlama kapat={() => setKutla(false)} />}
    <div className="two">
      <div className="hero"><h2>Mevcut hatim</h2><div className="hatim-ozet"><Halka oran={n / 604} boy={118}><b>%{Math.floor(n / 604 * 100)}</b></Halka><div><p><b>{n}</b> / 604 sayfa okundu</p><p>{kalan} sayfa kaldı</p></div></div>
        <p style={{ marginTop: '.8rem' }}><Link to={`/mushaf?p=${ilk}`}>▶ Okumaya devam et (sayfa {ilk}) →</Link></p></div>
      <div className="card"><b>Bugün</b><Halka oran={bugunOkunan / Math.max(1, gunluk)} boy={118}><b>{bugunOkunan}</b><small className="muted">hedef {gunluk}</small></Halka>
        <p style={{ textAlign: 'center' }}>{bugunOkunan >= gunluk ? '🎉 Günlük hedefinize ulaştınız!' : `Hedefe ${gunluk - bugunOkunan} sayfa kaldı`}</p>
        <p className="muted" style={{ textAlign: 'center' }}>Tamamlanan hatim: <b>{h.tamam}</b></p></div>
    </div>
    <div className="card">
      <h2>Hedef ve plan</h2>
      <div className="row"><label>Bitiş tarihi: <input type="date" value={h.bitis} min={bugun()} onChange={e => setH({ ...h, bitis: e.target.value })} /></label>
        {!h.bitis && <label>veya günlük <input type="number" min={1} max={604} value={h.hedefGun} onChange={e => setH({ ...h, hedefGun: Math.max(1, +e.target.value) })} style={{ width: 80 }} /> sayfa</label>}
        {h.bitis && <button onClick={() => setH({ ...h, bitis: '' })}>Tarihi kaldır</button>}</div>
      <p>{h.bitis ? `Hatmi ${new Date(h.bitis).toLocaleDateString('tr-TR')} tarihine kadar bitirmek için ${gunKalan} gün boyunca günde ${gunluk} sayfa okumalısınız.` : `Günde ${h.hedefGun} sayfa ile hatminiz yaklaşık ${Math.ceil(kalan / h.hedefGun)} gün sonra tamamlanır.`}</p>
      <div className="row"><button onClick={() => { const r = new Date(); r.setDate(r.getDate() + 29); setH({ ...h, bitis: r.toLocaleDateString('sv-SE') }) }}>30 günde hatim (Ramazan)</button><button onClick={() => setH({ ...h, bitis: '', hedefGun: 20 })}>Günde 1 cüz</button><button onClick={() => setH({ ...h, bitis: '', hedefGun: 5 })}>Günde 5 sayfa</button></div>
    </div>
    <h2>Son 14 gün</h2>
    <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 130 }}>{son14.map(([d, v]) => <div key={d} style={{ flex: 1, textAlign: 'center' }}><small>{v || ''}</small><div style={{ height: v / mx * 90, background: v >= gunluk ? 'var(--g)' : 'var(--gold)', borderRadius: 4, minHeight: v ? 3 : 0 }} /><small style={{ fontSize: '.65rem' }}>{d.slice(8)}</small></div>)}</div>
    <h2>Cüzler</h2>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(90px,1fr))', gap: '.4rem' }}>{cuzler.map((o, i) => <Link key={i} to={`/mushaf?p=${i === 0 ? 1 : i * 20 + 2}`} className="card" style={{ padding: '.5rem', textAlign: 'center' }}><small>{i + 1}. cüz</small><div className="bar"><i style={{ width: o * 100 + '%' }} /></div></Link>)}</div>
    <div className="row" style={{ marginTop: '1rem' }}>
      {n === 604 && <button className="pri" onClick={() => { yeniHatim(true); setKutla(true) }}>🎉 Hatmi tamamla ve yenisine başla</button>}
      <button onClick={() => confirm('Mevcut hatim ilerlemesi sıfırlansın mı?') && yeniHatim(false)}>Hatmi sıfırla</button>
    </div>
  </Page>
}
