import { useState } from 'react'
import { NotebookPen } from 'lucide-react'
import { useNotlar } from './share'

/** Bir ayet/hadis/dua için not yazma düğmesi ve kutusu */
export function NotDugme({ k, baslik, link }: { k: string; baslik: string; link: string }) {
  const { notlar, kaydet } = useNotlar()
  const [acik, setAcik] = useState(false)
  const [m, setM] = useState('')
  const var_ = notlar[k]
  return <>
    <button className={'star' + (var_ ? ' on' : '')} title={var_ ? 'Notu düzenle' : 'Not ekle'} aria-label={var_ ? 'Notu düzenle' : 'Not ekle'} aria-expanded={acik} onClick={() => { setM(var_?.metin || ''); setAcik(!acik) }}><NotebookPen size={19} /></button>
    {acik && <div className="card" style={{ width: '100%', margin: '.4rem 0', flexBasis: '100%' }}>
      <b>Not: {baslik}</b>
      <textarea rows={3} value={m} onChange={e => setM(e.target.value)} style={{ width: '100%', marginTop: '.4rem' }} placeholder="Notunuzu yazın…" />
      <div className="row" style={{ margin: 0 }}><button className="pri" onClick={() => { kaydet({ k, baslik, metin: m, link }); setAcik(false) }}>Kaydet</button>
        {var_ && <button onClick={() => { kaydet({ k, baslik, metin: '', link }); setAcik(false) }}>Sil</button>}<button onClick={() => setAcik(false)}>Vazgeç</button></div>
    </div>}
  </>
}
