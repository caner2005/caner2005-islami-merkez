import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FETVALAR, FETVA_KATEGORI } from '../content/fetva'
import { normTr, useLocal } from '../lib/store'
import type { Fetva as FetvaT, Gorus } from '../content/fetvaTip'
import { paylas } from '../lib/share'
import { Page } from '../lib/ui'

const SAYFA = 40
type Kaynak = 'diyanet' | keyof Gorus
const KAYNAKLAR: [Kaynak, string, string][] = [
  ['diyanet', 'Diyanet', 'Diyanet İşleri Başkanlığı / Din İşleri Yüksek Kurulu görüşleri ve Diyanet İlmihali'],
  ['hanefi', 'Hanefî', 'Hanefî mezhebi (İmam-ı Âzam Ebû Hanîfe, v. 767)'],
  ['safii', 'Şâfiî', 'Şâfiî mezhebi (İmam Şâfiî, v. 820)'],
  ['maliki', 'Mâlikî', 'Mâlikî mezhebi (İmam Mâlik, v. 795)'],
  ['hanbeli', 'Hanbelî', 'Hanbelî mezhebi (İmam Ahmed b. Hanbel, v. 855)'],
]
function Cevap({ f, kaynak, setKaynak }: { f: FetvaT; kaynak: Kaynak; setKaynak: (k: Kaynak) => void }) {
  const [hepsi, setHepsi] = useState(false)
  const metin = (k: Kaynak) => k === 'diyanet' ? f.c : f.g?.[k]
  const sec = KAYNAKLAR.find(x => x[0] === kaynak)!
  return <>
    <div className="kaynak-sec" role="tablist">{KAYNAKLAR.map(([k, ad]) => <button key={k} role="tab" className={(k === kaynak ? 'on ' : '') + (metin(k) ? '' : 'bos')} onClick={() => setKaynak(k)}>{ad}</button>)}</div>
    <small className="kaynak-ad">{sec[2]}</small>
    {metin(kaynak) ? <p>{metin(kaynak)}</p> : <p className="muted">Bu soru için {sec[1]} mezhebinin klasik kaynaklarında doğrudan bir hüküm bulunmuyor ya da henüz eklenmedi (çoğunlukla günümüze ait konular). Diyanet cevabına bakabilirsiniz.</p>}
    {f.g && <button className="link" onClick={() => setHepsi(!hepsi)}>{hepsi ? 'Karşılaştırmayı gizle' : 'Tüm görüşleri karşılaştır'}</button>}
    {hepsi && <div className="karsilastir">{KAYNAKLAR.filter(([k]) => metin(k)).map(([k, ad]) => <div key={k}><b>{ad}:</b> {metin(k)}</div>)}</div>}
  </>
}
export default function Fetva() {
  const [sp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || ''), [k, setK] = useState(sp.get('k') || '')
  const [acik, setAcik] = useState<number | null>(sp.get('n') ? +sp.get('n')! : null)
  const [adet, setAdet] = useState(SAYFA)
  const [kaynak, setKaynak] = useLocal<Kaynak>('fetvaKaynak', 'diyanet')
  useEffect(() => { setQ(sp.get('q') || ''); if (sp.get('n')) setAcik(+sp.get('n')!) }, [sp])
  useEffect(() => { setAdet(SAYFA) }, [q, k])
  const liste = useMemo(() => {
    const kel = normTr(q).split(/\s+/).filter(Boolean)
    const l = FETVALAR.map((f, i) => ({ f, i })).filter(({ f }) => !k || f.k === k)
    if (!kel.length) return l
    const puan = (s: string, c: string) => kel.reduce((p, w) => p + (normTr(s).includes(w) ? 3 : 0) + (normTr(c).includes(w) ? 1 : 0), 0)
    const hepsi = (f: { s: string; c: string }) => { const t = normTr(f.s + ' ' + f.c); return kel.every(w => t.includes(w)) }
    return l.filter(x => hepsi(x.f)).map(x => ({ ...x, p: puan(x.f.s, x.f.c) })).sort((a, b) => b.p - a.p)
  }, [q, k])
  return <Page title="Dinî Sorular (Fetva Rehberi)" source={<>Cevaplar, Diyanet İşleri Başkanlığı Din İşleri Yüksek Kurulu'nun yayımlanmış görüşleri ve Diyanet İlmihali esas alınarak özet hâlinde hazırlanmıştır. Dört mezhebin görüşleri, her mezhebin klasik fıkıh kaynaklarındaki tercih edilen (mu'temed) görüşten özetlenmiştir; özet olduğu için ayrıntı ve istisnalar için mezhebin fıkıh kitaplarına başvurulmalıdır. Bu bölüm resmî bir fetva değildir; kişiye ve duruma özel sorular için <a href="https://kurul.diyanet.gov.tr" target="_blank">Din İşleri Yüksek Kurulu</a>na, il/ilçe müftülüklerine veya <b>ALO 190</b> hattına başvurunuz.</>}>
    <div className="note">{FETVALAR.length} soru ve cevap. Âlimler arasında görüş ayrılığı bulunan konularda farklı görüşler birlikte verilmiştir; bunlar <span className="badge gorus">Görüş ayrılığı var</span> işaretiyle gösterilir. Her soruda <b>Diyanet</b> ve dört mezhebin (<b>Hanefî, Şâfiî, Mâlikî, Hanbelî</b>) görüşünü seçerek okuyabilirsiniz.</div>
    <div className="row kaynak-genel"><span>Varsayılan görüş:</span>{KAYNAKLAR.map(([k, ad]) => <button key={k} className={k === kaynak ? 'pri' : ''} onClick={() => setKaynak(k)}>{ad}</button>)}</div>
    <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Sorunuzu yazın: ör. oruç diş, kredi kartı, kaza namazı…" style={{ width: '100%', marginBottom: '.6rem' }} />
    <div className="tabs">
      <button className={!k ? 'on' : ''} onClick={() => setK('')}>Tümü ({FETVALAR.length})</button>
      {FETVA_KATEGORI.map(x => <button key={x} className={k === x ? 'on' : ''} onClick={() => setK(x)}>{x} ({FETVALAR.filter(f => f.k === x).length})</button>)}
    </div>
    {q && <p className="muted">{liste.length} sonuç</p>}
    <div className="fetva-liste">
      {liste.slice(0, adet).map(({ f, i }) => {
        const gorus = /görüş ayrılığı/i.test(f.c)
        return <details key={i} className="card fetva" open={acik === i} onToggle={e => { if ((e.target as HTMLDetailsElement).open) setAcik(i) }}>
          <summary><span className="fk">{f.k}</span><b>{f.s}</b></summary>
          <Cevap f={f} kaynak={kaynak} setKaynak={setKaynak} />
          <div className="row" style={{ margin: 0, justifyContent: 'space-between' }}>
            <small className="muted">{gorus && <span className="badge gorus">Görüş ayrılığı var</span>} {f.d && <>Dayanak: {f.d}</>}</small>
            <button className="star" title="Paylaş" onClick={() => paylas(`Soru: ${f.s}\n\nCevap: ${f.c}${f.d ? '\n\nDayanak: ' + f.d : ''}\n\n(İslami Dijital Merkez – Diyanet görüşleri esas alınarak özetlenmiştir; resmî fetva değildir.)`)}>📤</button>
          </div>
        </details>
      })}
    </div>
    {liste.length > adet && <button onClick={() => setAdet(adet + SAYFA)} style={{ width: '100%' }}>Daha fazla göster ({liste.length - adet} soru daha)</button>}
    {!liste.length && <p className="muted">Bu soruyu bulamadık. Farklı kelimelerle arayın ya da ALO 190 Diyanet hattına sorun.</p>}
  </Page>
}
