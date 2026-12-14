import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { TERIMLER } from '../content/terimler'
import { normTr } from '../lib/store'
import { Page } from '../lib/ui'

const harf = (s: string) => s[0].toLocaleUpperCase('tr').replace('Â', 'A')
export default function Terimler() {
  const [sp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || ''), [h, setH] = useState('')
  const sirali = [...TERIMLER].sort((a, b) => a[0].localeCompare(b[0], 'tr'))
  const harfler = [...new Set(sirali.map(t => harf(t[0])))]
  const list = sirali.filter(t => (!h || harf(t[0]) === h) && (!q || normTr(t.join(' ')).includes(normTr(q))))
  return <Page title="İslami Terimler Sözlüğü" source="TDV İslâm Ansiklopedisi ve Diyanet İşleri Başkanlığı Dinî Kavramlar Sözlüğü esas alınarak kısaltılmıştır. Fıkhî tanımlar Hanefî mezhebine göredir.">
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Terim ara…" style={{ width: '100%', marginBottom: '.6rem' }} />
    <div className="tabs"><button className={!h ? 'on' : ''} onClick={() => setH('')}>Tümü</button>{harfler.map(x => <button key={x} className={h === x ? 'on' : ''} onClick={() => setH(x)}>{x}</button>)}</div>
    <dl>{list.map(t => <div key={t[0]} className="card"><dt><b>{t[0]}</b></dt><dd style={{ margin: 0 }}>{t[1]}</dd></div>)}</dl>
    {!list.length && <p className="muted">Sonuç bulunamadı.</p>}
  </Page>
}
