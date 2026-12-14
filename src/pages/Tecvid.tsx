import { useMemo, useState } from 'react'
import { KURALLAR } from '../content/tecvid'
import { Quiz, type Soru } from '../lib/Quiz'
import { useLocal } from '../lib/store'
import { Page, Tabs } from '../lib/ui'

export default function Tecvid() {
  const [t, setT] = useState<'kural' | 'test'>('kural')
  const [n, setN] = useState(0)
  const [en, setEn] = useLocal<number | null>('tecvidEnIyi', null)
  const gruplar = [...new Set(KURALLAR.map(k => k.grup))]
  const sorular: Soru[] = useMemo(() => {
    const r: Soru[] = []
    KURALLAR.forEach(k => k.ornek.forEach(o => {
      const yanlis = KURALLAR.filter(x => x.ad !== k.ad).sort(() => Math.random() - .5).slice(0, 3).map(x => x.ad)
      r.push({ s: o.replace(/\s*\(.*\)/, ''), ar: true, c: [k.ad, ...yanlis], d: 0, a: `${k.ad}: ${k.ac}` })
    }))
    return r.sort(() => Math.random() - .5).slice(0, 10)
  }, [n]) // eslint-disable-line
  return <Page title="Tecvid Eğitimi" source="Diyanet İşleri Başkanlığı Kur'an-ı Kerim'i Güzel Okuma Rehberi ve Hafs rivayeti tecvid kaynakları. Tecvid ancak bir hocadan dinleyerek ve okuyarak tam öğrenilir; buradaki bilgiler özet niteliğindedir.">
    <Tabs tabs={[['kural', 'Kurallar'], ['test', 'Test Çöz']]} value={t} onChange={setT} />
    {t === 'kural' ? gruplar.map(g => <div key={g}><h2>{g}</h2>{KURALLAR.filter(k => k.grup === g).map(k => <div className="card" key={k.ad}>
      <b>{k.ad}</b><p>{k.ac}</p><div className="row">{k.ornek.map(o => <span key={o} className="ar" style={{ background: 'var(--g2)', padding: '0 .7rem', borderRadius: 8 }}>{o}</span>)}</div></div>)}</div>)
      : <>{en != null && <p className="muted">En iyi sonucunuz: {en}/10</p>}
        <Quiz key={n} sorular={sorular} onEnd={d => { if (en == null || d > en) setEn(d) }} />
        <button onClick={() => setN(n + 1)}>Yeni test</button></>}
  </Page>
}
