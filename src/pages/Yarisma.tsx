import { useMemo, useState } from 'react'
import { SORULAR } from '../content/sorular'
import { Quiz, type Soru } from '../lib/Quiz'
import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'

const KAT: Record<string, string> = { karisik: 'Karışık', kuran: 'Kur\'an', hadis: 'Hadis', tarih: 'Tarih', ibadet: 'İbadet' }
const SEV = ['', 'Kolay', 'Orta', 'Zor']
type Skor = { tarih: string; kat: string; sev: number; puan: number; d: number; t: number }

export default function Yarisma() {
  const [kat, setKat] = useState('karisik'), [sev, setSev] = useState(1), [oyun, setOyun] = useState(0)
  const [toplam, setToplam] = useLocal('yarismaPuan', 0)
  const [skorlar, setSkorlar] = useLocal<Skor[]>('yarismaSkor', [])
  const sorular: Soru[] = useMemo(() => SORULAR.filter(s => (kat === 'karisik' || s[0] === kat) && s[1] === sev).map(s => ({ s: s[2], c: [s[3], s[4], s[5], s[6]], d: 0, a: 'Kaynak/açıklama: ' + s[7] })).sort(() => Math.random() - .5).slice(0, 10), [kat, sev, oyun])
  return <Page title="İslami Bilgi Yarışması" source="Sorular Diyanet İlmihali, TDV İslâm Ansiklopedisi ve hadis kaynaklarına dayanır. Fıkhî sorular Hanefî mezhebine göredir; her sorunun altında kaynak/açıklama gösterilir.">
    {!oyun ? <div className="card">
      <p>Toplam puanınız: <b>{toplam}</b> · Her doğru cevap: Kolay 10, Orta 20, Zor 30 puan.</p>
      <div className="row"><b>Kategori:</b>{Object.entries(KAT).map(([k, v]) => <button key={k} className={k === kat ? 'pri' : ''} onClick={() => setKat(k)}>{v}</button>)}</div>
      <div className="row"><b>Seviye:</b>{[1, 2, 3].map(s => <button key={s} className={s === sev ? 'pri' : ''} onClick={() => setSev(s)}>{SEV[s]}</button>)}</div>
      <button className="pri" onClick={() => setOyun(oyun + 1)}>Başla ▶</button>
    </div> : <>
      <Quiz key={oyun} sorular={sorular} sure={sev * 10} onEnd={(d, t) => { const puan = d * sev * 10; setToplam(toplam + puan); setSkorlar([{ tarih: new Date().toLocaleString('tr-TR'), kat: KAT[kat], sev, puan, d, t }, ...skorlar].slice(0, 20)) }} />
      <div className="row"><button onClick={() => setOyun(oyun + 1)}>Tekrar oyna</button><button onClick={() => setOyun(0)}>Kategori değiştir</button></div>
    </>}
    <h2>Son oyunlar</h2>
    {skorlar.length ? <table><thead><tr><th>Tarih</th><th>Kategori</th><th>Seviye</th><th>Doğru</th><th>Puan</th></tr></thead>
      <tbody>{skorlar.map((s, i) => <tr key={i}><td>{s.tarih}</td><td>{s.kat}</td><td>{SEV[s.sev]}</td><td>{s.d}/{s.t}</td><td>{s.puan}</td></tr>)}</tbody></table> : <p className="muted">Henüz oyun oynanmadı.</p>}
  </Page>
}
