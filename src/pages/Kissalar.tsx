import { useEffect, useState } from 'react'
import { Share2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { KISSALAR, type Kissa } from '../content/kissalar'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { paylas } from '../lib/share'
import { Page } from '../lib/ui'

const KAYNAK = <>Kıssalar yalnızca Kur'an-ı Kerim ayetlerine dayanılarak özetlenmiştir; her bölümün altında dayandığı ayetler verilmiştir. Meal: Diyanet İşleri Başkanlığı. Kur'an'da adı geçmeyen kişilerin tefsirlerdeki adları "tefsirlerde … olarak anılır" diye ayrıca belirtilmiştir; İsrâiliyat ve kaynağı zayıf rivayetler eklenmemiştir. Ayrıntılı bilgi için: <a href="https://islamansiklopedisi.org.tr" target="_blank">TDV İslâm Ansiklopedisi</a>, ilgili peygamber maddeleri.</>

type Aralik = { s: number; b: number; e: number }
const coz = (r: string): Aralik => { const [s, a] = r.split(':'); const [b, e] = a.split('-').map(Number); return { s: +s, b, e: e || b } }

function AyetCip({ r, q }: { r: string; q: Sure[] | null }) {
  const [acik, setAcik] = useState(false)
  const { s, b, e } = coz(r), su = q?.[s - 1]
  const ad = `${su ? su.t + ' ' : ''}${s}:${b}${e > b ? '–' + e : ''}`
  // Diyanet mealinde birlikte çevrilen ardışık ayetler tek meal olarak gösterilir
  const gruplar: { b: number; e: number; m: string }[] = []
  if (su) for (let i = b; i <= e; i++) { const m = su.v[i - 1][1], son = gruplar[gruplar.length - 1]; if (son && son.m === m) son.e = i; else gruplar.push({ b: i, e: i, m }) }
  return <>
    <button className={'btn chip kissa-cip' + (acik ? ' on' : '')} onClick={() => setAcik(!acik)} aria-expanded={acik}>📖 {ad}</button>
    {acik && <div className="kissa-ayet">
      {!su ? <p className="muted">Yükleniyor…</p> : <>
        <p className="ar" style={{ fontSize: '1.45rem', lineHeight: 2.1, margin: '.2rem 0' }}>{su.v.slice(b - 1, e).map((v, i) => <span key={i}>{v[0]} <span style={{ color: 'var(--gold)' }}>﴿{b + i}﴾</span> </span>)}</p>
        {gruplar.map(g => <p key={g.b} className="meal" style={{ margin: '.3rem 0' }}><b>{g.b === g.e ? g.b : `${g.b}–${g.e}`}.</b> {g.m}</p>)}
        <Link to={`/kuran?s=${s}&a=${b}`}>Kur'an'da aç ve dinle →</Link>
      </>}
    </div>}
  </>
}

function Detay({ k, q, cocuk }: { k: Kissa; q: Sure[] | null; cocuk: boolean }) {
  const i = KISSALAR.indexOf(k), onceki = KISSALAR[i - 1], sonraki = KISSALAR[i + 1]
  useEffect(() => { window.scrollTo(0, 0) }, [k])
  const metin = `${k.ad}\n\n${cocuk ? k.cocuk : k.giris + '\n\n' + k.bolumler.map(b => `${b.b}: ${b.m} (${b.a.join(', ')})`).join('\n\n')}\n\n— Kur'an-ı Kerim'e dayalı özet, İslami Dijital Merkez`
  return <>
    <div className="row"><Link className="btn" to="/kissalar">← Tüm peygamberler</Link><button className="ikonlu" onClick={() => paylas(metin)}><Share2 size={17} /> Paylaş</button></div>
    <div className="kissa-baslik"><h2>{k.ad}</h2><span className="ar">{k.ar}</span></div>
    {cocuk ? <div className="card kissa-cocuk">
      <p>{k.cocuk}</p>
      <p className="muted" style={{ fontSize: '.9rem' }}>Bu kısa anlatım çocuklar içindir. Ayrıntılı anlatım ve ayetler için üstteki "Çocuklar için" düğmesini kapatın.</p>
    </div> : <>
      <p>{k.giris}</p>
      {k.bolumler.map((b, j) => <div key={j} className="card kissa-bolum">
        <h3>{j + 1}. {b.b}</h3>
        <p>{b.m}</p>
        <div className="kissa-cipler">{b.a.map(r => <AyetCip key={r} r={r} q={q} />)}</div>
      </div>)}
      <div className="card"><h3 style={{ marginTop: 0 }}>Kıssadan alınacak dersler</h3><ul>{k.dersler.map((d, j) => <li key={j}>{d}</li>)}</ul></div>
      {k.not && <p className="note">{k.not}</p>}
    </>}
    <div className="row" style={{ justifyContent: 'space-between' }}>
      {onceki ? <Link className="btn" to={`/kissalar?k=${onceki.id}`}>‹ {onceki.ad}</Link> : <span />}
      {sonraki && <Link className="btn" to={`/kissalar?k=${sonraki.id}`}>{sonraki.ad} ›</Link>}
    </div>
  </>
}

export default function Kissalar() {
  const [sp] = useSearchParams()
  const [cocuk, setCocuk] = useLocal('kissaCocuk', false)
  const [q, setQ] = useState<Sure[] | null>(null)
  useEffect(() => { loadQuran().then(setQ).catch(() => {}) }, [])
  const k = KISSALAR.find(x => x.id === sp.get('k'))
  return <Page title={k ? `${k.ad} Kıssası` : 'Peygamber Kıssaları'} source={KAYNAK}>
    <div className="row">
      <button className={cocuk ? 'pri' : ''} onClick={() => setCocuk(!cocuk)}>👶 Çocuklar için {cocuk ? 'açık' : ''}</button>
      {!k && <span className="muted">Kur'an'da adı geçen 25 peygamber, ayetleriyle</span>}
    </div>
    {k ? <Detay k={k} q={q} cocuk={cocuk} /> : <div className="grid">
      {KISSALAR.map(x => <Link key={x.id} to={`/kissalar?k=${x.id}`} className="card kissa-kart">
        <span className="ar">{x.ar}</span>
        <b>{x.ad}</b>
        <small className="muted">{cocuk ? x.cocuk.split('. ')[0] + '.' : x.kisa}</small>
      </Link>)}
    </div>}
  </Page>
}
