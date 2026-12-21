import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '../lib/ui'
import { paylas, useNotlar } from '../lib/share'
import { normTr } from '../lib/store'

export default function Notlar() {
  const { notlar, kaydet } = useNotlar()
  const [q, setQ] = useState('')
  const [yeni, setYeni] = useState('')
  const l = Object.values(notlar).sort((a, b) => b.t - a.t).filter(n => !q || normTr(n.baslik + ' ' + n.metin).includes(normTr(q)))
  const tur = (k: string) => k.startsWith('kuran') ? '📖' : k.startsWith('hadis') ? '📜' : k.startsWith('dua') ? '🤲' : '🗒️'
  return <Page title="Notlarım" source="Notlarınız yalnızca bu cihazda, tarayıcınızın yerel deposunda saklanır. Tarayıcı verilerini silerseniz notlar da silinir; Ayarlar'dan yedek alabilirsiniz.">
    <div className="card">
      <b>Serbest not ekle</b>
      <textarea value={yeni} onChange={e => setYeni(e.target.value)} rows={3} style={{ width: '100%', marginTop: '.4rem' }} placeholder="Notunuzu yazın…" />
      <button className="pri" disabled={!yeni.trim()} onClick={() => { kaydet({ k: 'serbest:' + Date.now(), baslik: 'Serbest not', metin: yeni, link: '/notlar' }); setYeni('') }}>Kaydet</button>
    </div>
    <p className="muted">Ayet, hadis ve dua kartlarındaki 🗒️ düğmesiyle de not ekleyebilirsiniz.</p>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Notlarda ara" style={{ width: '100%' }} />
    {l.length ? l.map(n => <div className="card" key={n.k}>
      <div className="row" style={{ justifyContent: 'space-between', margin: 0 }}>
        <b>{tur(n.k)} {n.link !== '/notlar' ? <Link to={n.link}>{n.baslik}</Link> : n.baslik}</b>
        <small className="muted">{new Date(n.t).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</small>
      </div>
      <p style={{ whiteSpace: 'pre-wrap' }}>{n.metin}</p>
      <button className="star" title="Paylaş" aria-label="Paylaş" onClick={() => paylas(`${n.baslik}\n\n${n.metin}`)}><Share2 size={19} /></button>
      <button onClick={() => confirm('Bu not silinsin mi?') && kaydet({ ...n, metin: '' })}>Sil</button>
    </div>) : <p className="muted">{q ? 'Eşleşen not yok.' : 'Henüz not yok.'}</p>}
  </Page>
}
