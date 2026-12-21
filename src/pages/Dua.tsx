import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { DUALAR, ESMA, KURAN_DUALARI, ZIKIRLER } from '../content/dualar'
import { loadQuran } from '../lib/data'
import { Loading, useAsync } from '../lib/ui'
import { normTr, useLocal } from '../lib/store'
import { Page, Tabs } from '../lib/ui'
import { Link } from 'react-router-dom'
import { paylas } from '../lib/share'
import { NotDugme } from '../lib/NotDugme'

type T = 'gunluk' | 'namazda' | 'sabah' | 'namaz' | 'kuran' | 'esma' | 'tesbih'
export default function Dua() {
  const [t, setT] = useLocal<T>('duaTab', 'gunluk')
  const [q, setQ] = useState('')
  const list = !(t in DUALAR) ? [] : DUALAR[t as keyof typeof DUALAR].filter(d => !q || normTr(d.ad + d.an + d.ok).includes(normTr(q)))
  return <Page title="Dua ve Zikir" source="Her duanın altında ayet veya hadis kaynağı verilmiştir (Kütüb-i Sitte bab/kitap numaralandırması). Okunuşlar yaklaşık Türkçe transkripsiyondur; doğru telaffuz için Arapça aslına ve bir hocaya başvurunuz.">
    <Tabs tabs={[['gunluk', `Günlük Dualar (${DUALAR.gunluk.length})`], ['namazda', 'Namazda Okunanlar'], ['sabah', 'Sabah-Akşam'], ['namaz', 'Namaz Sonrası'], ['kuran', `Kur'an'dan Dualar (${KURAN_DUALARI.length})`], ['esma', 'Esmâ-ül Hüsnâ (99)'], ['tesbih', 'Dijital Tesbih']]} value={t} onChange={setT} />
    {t === 'tesbih' ? <Tesbih /> : t === 'kuran' ? <KuranDua q={q} setQ={setQ} /> : t === 'esma' ? <Esma q={q} setQ={setQ} /> : <>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Dua ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
      {list.map(d => <div className="card" key={d.ad}>
        <b>{d.ad}</b>{d.adet && <small> · {d.adet}</small>}
        <div className="ar ar-box">{d.ar}</div>
        <p><i>{d.ok}</i></p><p>{d.an}</p>
        <small>📚 {d.k}</small>
        {d.ad.includes('Kürsî') && <> · <Link to="/kuran?s=2&a=255">Tam metni oku</Link></>}
        <div className="row" style={{ margin: '.3rem 0 0' }}><button className="star" title="Paylaş" aria-label="Paylaş" onClick={() => paylas(`${d.ad}\n\n${d.ar}\n\n${d.ok}\n\n${d.an}\n\n(${d.k})`)}><Share2 size={19} /></button><NotDugme k={'dua:' + d.ad} baslik={d.ad} link="/dua" /></div>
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

function KuranDua({ q, setQ }: { q: string; setQ: (s: string) => void }) {
  const { data, loading } = useAsync(loadQuran, [])
  if (loading || !data) return <Loading />
  return <>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Dua ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
    {KURAN_DUALARI.map(([ad, s, a1, a2]) => {
      const su = data[s - 1], vs = su.v.slice(a1 - 1, a2)
      // Diyanet mealinde bazı ayetler komşularıyla birlikte çevrilmiştir; meal dua aralığının dışına taşıyorsa belirt
      let gb = a1, ge = a2
      while (gb > 1 && su.v[gb - 2][1] === su.v[a1 - 1][1]) gb--
      while (ge < su.v.length && su.v[ge][1] === su.v[a2 - 1][1]) ge++
      const mealMetni = [...new Set(vs.map(v => v[1]))].join(' ')
      if (q && !normTr(ad + vs.map(v => v[1]).join(' ')).includes(normTr(q))) return null
      return <div className="card" key={ad}><b>{ad}</b><small> · {su.t} {s}:{a1}{a2 > a1 ? '-' + a2 : ''}</small>
        <div className="ar ar-box">{vs.map(v => v[0]).join(' ۝ ')}</div>
        <p>{mealMetni}{(gb < a1 || ge > a2) && <small className="muted"> (Bu meal, {gb}–{ge}. ayetlerin ortak mealidir.)</small>}</p>
        <small>📚 Kur'an, {su.t} {s}:{a1}{a2 > a1 ? '-' + a2 : ''} (Diyanet meali)</small> · <Link to={`/kuran?s=${s}&a=${a1}`}>Kur'an'da aç</Link>
        <div className="row" style={{ margin: '.3rem 0 0' }}><button className="star" title="Paylaş" aria-label="Paylaş" onClick={() => paylas(`${ad}\n\n${vs.map(v => v[0]).join(' ')}\n\n${mealMetni}\n\n(${su.t} ${s}:${a1}${a2 > a1 ? '-' + a2 : ''})`)}><Share2 size={19} /></button><NotDugme k={'dua:' + ad} baslik={ad} link={`/kuran?s=${s}&a=${a1}`} /></div>
      </div>
    })}
  </>
}

function Esma({ q, setQ }: { q: string; setQ: (s: string) => void }) {
  const l = ESMA.map((e, i) => [e, i] as const).filter(([e]) => !q || normTr(e[1] + ' ' + e[2]).includes(normTr(q)))
  return <>
    <div className="note">Allah'ın güzel isimleri. “Allah'ın doksan dokuz ismi vardır; kim onları ihsâ ederse (sayıp ezberler, anlamınca yaşarsa) cennete girer.” (Buhârî, Daavât 68; Müslim, Zikir 5). Bu sıralama Tirmizî, Daavât 82 rivayetine göredir.</div>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="İsim veya anlam ara…" style={{ width: '100%', marginBottom: '.8rem' }} />
    <div className="grid">{l.map(([e, i]) => <div className="card" key={i} style={{ textAlign: 'center', margin: 0 }}>
      <small className="muted">{i + 1}</small><div className="ar ar-box" style={{ textAlign: 'center', fontSize: '2rem', lineHeight: 1.8 }}>{e[0]}</div><b>{e[1]}</b><small>{e[2]}</small></div>)}</div>
  </>
}
