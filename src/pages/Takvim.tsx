import { useMemo } from 'react'
import { Page } from '../lib/ui'
import { AYLAR, diniGunler, hicri } from '../lib/takvim'

export default function Takvim() {
  const list = useMemo(() => diniGunler(), [])
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0)
  const h = hicri(new Date())
  return <Page title="Dini Günler ve Geceler" source="Tarihler cihazınızda Ümmü'l-Kurâ hicrî takvimine göre hesaplanır. Diyanet İşleri Başkanlığı takvimiyle bir gün fark olabilir; kesin tarihler için Diyanet'in yayımladığı takvime bakınız.">
    <div className="hero"><h2>Bugün</h2><div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{h.d} {AYLAR[h.m - 1]} {h.y}</div><p style={{ margin: 0 }}>{new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
    <ul className="list">{list.map((g, i) => {
      const kalan = Math.round((+new Date(g.tarih).setHours(0, 0, 0, 0) - +bugun) / 86400000)
      return <li key={i} className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ flex: 1, minWidth: 220 }}><b>{g.ad}</b><br /><small className="muted">{g.ac}</small></span>
        <span style={{ textAlign: 'right' }}><b>{g.tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' })}</b>{g.gece && <><br /><small>(o günün akşamı)</small></>}<br /><span className="badge">{kalan === 0 ? 'Bugün' : kalan === 1 ? 'Yarın' : kalan + ' gün kaldı'}</span></span>
      </li>
    })}</ul>
  </Page>
}
