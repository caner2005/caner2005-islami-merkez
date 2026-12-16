import { Page } from '../lib/ui'
import { useLocal } from '../lib/store'

const NISAP_GR = 80.18
const tl = (n: number) => n.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 })
const ALANLAR: [string, string][] = [
  ['nakit', 'Nakit para ve banka hesapları (TL)'], ['doviz', 'Döviz (TL karşılığı)'], ['altinTl', 'Altın dışındaki ziynet / gümüş (TL karşılığı)'],
  ['ticari', 'Satış amaçlı ticaret malları (TL)'], ['alacak', 'Tahsili umulan alacaklar (TL)'], ['hisse', 'Hisse senedi, fon vb. (TL)'],
]

export default function Zekat() {
  const [v, setV] = useLocal<Record<string, number>>('zekat', {})
  const [fitre, setFitre] = useLocal('fitreTutar', 0)
  const [kisi, setKisi] = useLocal('fitreKisi', 1)
  const n = (k: string) => +v[k] || 0
  const set = (k: string, x: string) => setV({ ...v, [k]: +x })
  const altinDeger = n('altinGr') * n('fiyat')
  const toplam = altinDeger + ALANLAR.reduce((t, [k]) => t + n(k), 0) - n('borc')
  const nisap = NISAP_GR * n('fiyat')
  const gerekli = n('fiyat') > 0 && toplam >= nisap
  const inp = (k: string, lbl: string) => <label key={k} style={{ display: 'block', margin: '.45rem 0' }}>{lbl}<br />
    <input type="number" inputMode="decimal" min={0} value={v[k] || ''} onChange={e => set(k, e.target.value)} style={{ width: '100%' }} /></label>
  return <Page title="Zekât ve Fitre Hesaplayıcı" source={<>Nisap: 80,18 gram altın (20 miskal); zekât oranı kırkta bir (%2,5). Bu hesaplayıcı yalnızca yaklaşık bir hesap sunar. Zekâtın şartları (malın üzerinden bir kamerî yıl geçmesi, aslî ihtiyaçlar vb.) ve fitre miktarı için <a href="https://www.diyanet.gov.tr" target="_blank">Diyanet İşleri Başkanlığı</a> ve <a href="https://kurul.diyanet.gov.tr" target="_blank">Din İşleri Yüksek Kurulu</a> açıklamalarına başvurunuz.</>}>
    <div className="two">
      <div className="card">
        <h3>Zekât</h3>
        {inp('fiyat', 'Gram altın fiyatı (TL), güncel fiyatı kendiniz girin')}
        {inp('altinGr', 'Sahip olunan altın (gram, 24 ayar karşılığı)')}
        {ALANLAR.map(([k, l]) => inp(k, l))}
        {inp('borc', 'Düşülecek borçlar (TL)')}
        <button onClick={() => confirm('Tüm alanlar temizlensin mi?') && setV({})}>Temizle</button>
      </div>
      <div>
        <div className="hero">
          <div>Zekâta tabi net varlık</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{tl(Math.max(0, toplam))}</div>
          <div>Nisap miktarı: {n('fiyat') ? tl(nisap) : '(altın fiyatı girin)'}</div>
          <hr style={{ borderColor: 'rgba(255,255,255,.3)' }} />
          {!n('fiyat') ? <p>Hesap için önce gram altın fiyatını girin.</p> : gerekli
            ? <><div>Verilmesi gereken zekât (1/40)</div><div style={{ fontSize: '2rem', fontWeight: 700 }}>{tl(toplam / 40)}</div>
              {n('altinGr') > 0 && <small>Altın olarak vermek isterseniz: {(n('altinGr') / 40).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} gram altın (yalnız altın kısmı için)</small>}</>
            : <p>Net varlığınız nisap miktarının altında; zekât farz değildir.</p>}
        </div>
        <div className="card">
          <h3>Fıtır Sadakası (Fitre)</h3>
          <p className="muted">Fitre miktarı her yıl Diyanet tarafından açıklanır. Açıklanan kişi başı tutarı girin.</p>
          <label>Kişi başı fitre (TL)<br /><input type="number" min={0} value={fitre || ''} onChange={e => setFitre(+e.target.value)} style={{ width: '100%' }} /></label>
          <label style={{ display: 'block', marginTop: '.5rem' }}>Kişi sayısı (kendiniz ve bakmakla yükümlü olduklarınız)<br /><input type="number" min={1} value={kisi} onChange={e => setKisi(Math.max(1, +e.target.value))} style={{ width: '100%' }} /></label>
          <p style={{ fontSize: '1.3rem' }}>Toplam fitre: <b>{tl(fitre * kisi)}</b></p>
          <small>Fitrenin Ramazan Bayramı namazından önce (Ramazan içinde) verilmesi faziletlidir. Zekât ve fitre; fakir, miskin, borçlu gibi Tevbe 9:60'ta sayılan kimselere verilir. Anne-baba, çocuklar ve eşe verilmez.</small>
        </div>
      </div>
    </div>
  </Page>
}
