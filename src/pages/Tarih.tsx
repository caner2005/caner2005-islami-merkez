import { useState } from 'react'
import { TARIH } from '../content/tarih'
import { normTr, useLocal } from '../lib/store'
import { Page, Tabs } from '../lib/ui'

export default function Tarih() {
  const [t, setT] = useLocal<string>('tarihTab', 'siyer')
  const [q, setQ] = useState('')
  const b = TARIH[t] || TARIH.siyer
  const list = b.olaylar.filter(o => !q || normTr(o.join(' ')).includes(normTr(q)))
  return <Page title="İslam Tarihi" source="Diyanet İşleri Başkanlığı yayınları (Hz. Muhammed\'in Hayatı, İslam Tarihi), TDV İslâm Ansiklopedisi. Bazı tarihler kaynaklara göre bir-iki yıl farklılık gösterebilir; peygamberlerin sıralaması geleneksel kabule dayanır.">
    <Tabs tabs={Object.entries(TARIH).map(([k, v]) => [k, v.ad.split(' (')[0]] as [string, string])} value={t} onChange={setT} />
    <h2>{b.ad}</h2><p>{b.giris}</p>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Bu bölümde ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
    <ul className="list">{list.map(o => <li key={o[1]}><b style={{ color: 'var(--gold)' }}>{o[0]}</b> — <b>{o[1]}</b><br />{o[2]}</li>)}</ul>
  </Page>
}
