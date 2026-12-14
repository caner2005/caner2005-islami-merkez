import { useState } from 'react'
import { DUALAR, ZIKIRLER } from '../content/dualar'
import { normTr, useLocal } from '../lib/store'
import { Page, Tabs } from '../lib/ui'
import { Link } from 'react-router-dom'

type T = 'gunluk' | 'sabah' | 'namaz' | 'tesbih'
export default function Dua() {
  const [t, setT] = useLocal<T>('duaTab', 'gunluk')
  const [q, setQ] = useState('')
  const list = t === 'tesbih' ? [] : DUALAR[t].filter(d => !q || normTr(d.ad + d.an + d.ok).includes(normTr(q)))
  return <Page title="Dua ve Zikir" source="Her duanın altında ayet veya hadis kaynağı verilmiştir (Kütüb-i Sitte bab/kitap numaralandırması). Okunuşlar yaklaşık Türkçe transkripsiyondur; doğru telaffuz için Arapça aslına ve bir hocaya başvurunuz.">
    <Tabs tabs={[['gunluk', 'Günlük Dualar'], ['sabah', 'Sabah-Akşam Zikirleri'], ['namaz', 'Namaz Sonrası'], ['tesbih', 'Dijital Tesbih']]} value={t} onChange={setT} />
    {t === 'tesbih' ? <Tesbih /> : <>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Dua ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
      {list.map(d => <div className="card" key={d.ad}>
        <b>{d.ad}</b>{d.adet && <small> · {d.adet}</small>}
        <div className="ar">{d.ar}</div>
        <p><i>{d.ok}</i></p><p>{d.an}</p>
        <small>📚 {d.k}</small>
        {d.ad.includes('Kürsî') && <> · <Link to="/kuran?s=2&a=255">Tam metni oku</Link></>}
      </div>)}
    </>}
  </Page>
}

function Tesbih() {
  const [n, setN] = useLocal('tesbihN', 0)
  const [hedef, setHedef] = useLocal('tesbihHedef', 33)
  const [zikir, setZikir] = useLocal('tesbihZikir', ZIKIRLER[0])
  const [toplam, setToplam] = useLocal<Record<string, number>>('tesbihToplam', {})
  const click = () => {
    const y = n + 1; setN(y); setToplam({ ...toplam, [zikir]: (toplam[zikir] || 0) + 1 })
    if (hedef && y % hedef === 0) navigator.vibrate?.([80, 60, 80]); else navigator.vibrate?.(15)
  }
  return <div className="card" style={{ textAlign: 'center' }}>
    <div className="row" style={{ justifyContent: 'center' }}>
      <select value={zikir} onChange={e => { setZikir(e.target.value); setN(0) }}>{ZIKIRLER.map(z => <option key={z}>{z}</option>)}</select>
      <select value={hedef} onChange={e => setHedef(+e.target.value)}>{[33, 99, 100, 500, 1000, 0].map(h => <option key={h} value={h}>{h ? 'Hedef: ' + h : 'Hedefsiz'}</option>)}</select>
    </div>
    <h2>{zikir}</h2>
    <div className="big">{n}</div>
    {hedef > 0 && <p className="muted">{Math.floor(n / hedef)} tur tamamlandı · bu turda {n % hedef}/{hedef}</p>}
    <button className="pri" onClick={click} style={{ width: 180, height: 180, borderRadius: '50%', fontSize: '1.4rem' }}>Çek</button>
    <div className="row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
      <button onClick={() => n > 0 && setN(n - 1)}>−1 Geri al</button>
      <button onClick={() => confirm('Sayaç sıfırlansın mı?') && setN(0)}>Sıfırla</button>
    </div>
    <h2>Toplam zikirlerim</h2>
    <table><tbody>{Object.entries(toplam).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
    {Object.keys(toplam).length > 0 && <button style={{ marginTop: '.5rem' }} onClick={() => confirm('Tüm toplamlar silinsin mi?') && setToplam({})}>Toplamları temizle</button>}
  </div>
}
