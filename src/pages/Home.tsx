import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sureKisa, VAKITLER, vakitDurum } from '../lib/vakit'
import { DonemKart } from '../lib/Donem'
import { Gokyuzu } from '../lib/Gokyuzu'
import { Check, Pencil, Pin } from 'lucide-react'
import { GRUPLAR, MODULES, type Modul } from '../modules'
import { AYETLER, gunNo } from '../content/gunluk'
import { ModulIkon } from '../lib/Ikon'
import { Hukum, kaynakBilgi, useMezhep } from '../lib/mezhep'
import { getLS, useLocal } from '../lib/store'
import { loadHadis, loadQuran } from '../lib/data'
import { Page, useAsync } from '../lib/ui'

// Günün ayeti için seçilmiş ayetler [sure, ayet]
const gun = gunNo()

// Günün hükmü yalnız günlük ibadet konularından seçilir
const HUKUM_KONU = ['Temizlik', 'Namaz', 'Oruç']

function Kareler() {
  const [sabit, setSabit] = useLocal<string[]>('sabitModul', ['/namaz', '/kuran', '/mezhep'])
  const [duzen, setDuzen] = useState(false)
  const [m] = useMezhep()
  const kare = (x: Modul, anahtar = x.path) => {
    const on = sabit.includes(x.path)
    const ic = <><ModulIkon path={x.path} size={26} kutu /><b>{x.kisa}</b>{x.path === '/mezhep' && <small>{kaynakBilgi(m).ad}</small>}</>
    return duzen
      ? <button key={anahtar} type="button" className={'kare duzen' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setSabit(on ? sabit.filter(p => p !== x.path) : [...sabit, x.path])}><span className="kare-isaret">{on ? <Check size={14} strokeWidth={3} /> : <Pin size={13} />}</span>{ic}</button>
      : <Link key={anahtar} to={x.path} className="kare" title={x.ac}>{ic}</Link>
  }
  const sabitler = sabit.map(p => MODULES.find(x => x.path === p)).filter(x => x !== undefined)
  return <>
    <div className="bolum-ust"><h2 className="bolum-baslik">Sık kullandıklarım</h2><button type="button" className="chip" onClick={() => setDuzen(!duzen)}>{duzen ? <><Check size={14} /> Bitti</> : <><Pencil size={14} /> Düzenle</>}</button></div>
    {duzen
      ? <p className="note">Buraya eklemek ya da çıkarmak istediğiniz bölümlere aşağıdan dokunun.</p>
      : sabitler.length ? <div className="kare-izgara">{sabitler.map(x => kare(x))}</div> : <p className="muted">Henüz bölüm eklemediniz.</p>}
    {GRUPLAR.map(g => <section key={g}><h2 className="bolum-baslik">{g}</h2><div className="kare-izgara">{MODULES.filter(x => x.grup === g).map(x => kare(x))}</div></section>)}
  </>
}

function GununHukmu() {
  const f = useAsync(async () => { const l = (await import('../content/fetva')).FETVALAR.filter(x => x.g && HUKUM_KONU.includes(x.k)); return l[gun % l.length] }, [])
  if (!f.data) return null
  return <div className="card fetva"><span className="fk">Günün hükmü · {f.data.k}</span><h3 className="hukum-soru">{f.data.s}</h3><Hukum f={f.data} /></div>
}

export default function Home() {
  const last = getLS<{ s: number; a: number; ad: string } | null>('lastRead', null)
  const k = getLS('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  const ayet = useAsync(async () => { const q = await loadQuran(); const [s, a] = AYETLER[gun % AYETLER.length]; return { s, a, t: q[s - 1].t, ar: q[s - 1].v[a - 1][0], m: q[s - 1].v[a - 1][1] } }, [])
  const hadis = useAsync(async () => { const d = await loadHadis('nawawi'); return d.h[gun % d.h.length] }, [])
  const [now, setNow] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i) }, [])
  const v = vakitDurum(k.lat, k.lng, now)
  const saat = (d: Date) => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  return <Page title="Esselâmü Aleyküm">
    <DonemKart />
    <div className="two">
      <div className="hero">
        <h2>Günün Ayeti</h2>
        {ayet.data ? <><div className="ar" style={{ fontSize: '1.6rem' }}>{ayet.data.ar}</div><p style={{ margin: '.3rem 0' }}>{ayet.data.m}</p>
          <Link to={`/kuran?s=${ayet.data.s}&a=${ayet.data.a}`}>{ayet.data.t} {ayet.data.s}:{ayet.data.a} →</Link></> : '…'}
      </div>
      <div className="hero gok-kart">
        <Gokyuzu v={v} now={now} />
        <h2 style={{ color: '#fff3cf' }}>Namaz Vakti · {k.ad}</h2>
        <div className="ana-vakit"><span>{v.ad}{v.yarin ? ' (yarın)' : ''}</span><b>{saat(v.hedef)}</b></div>
        <p style={{ margin: '.1rem 0 .6rem' }}>{sureKisa(v.kalanSn)} kaldı</p>
        <div className="vakit-serit">{VAKITLER.map((ad, i) => <div key={ad} className={!v.yarin && v.sira === i ? 'on' : ''}><small>{ad}</small><b>{saat(v.bugun[i])}</b></div>)}</div>
        <Link to="/namaz" style={{ color: '#fff3cf' }}>Tüm vakitler ve kıble →</Link>
      </div>
    </div>
    {last && <div className="note">📌 Son okunan: <Link to={`/kuran?s=${last.s}&a=${last.a}`}>{last.ad} Suresi, {last.a}. ayet</Link> — kaldığınız yerden devam edin.</div>}
    <Kareler />
    {hadis.data && <div className="card" style={{ borderLeft: '4px solid var(--gold)' }}><b>Günün Hadisi</b><p style={{ marginBottom: '.3rem' }}>{hadis.data[2]}</p><small>Nevevî, Kırk Hadis, No: {hadis.data[0]} · <Link to="/hadis">Hadis kütüphanesi →</Link></small></div>}
    <GununHukmu />
    <p className="source">Bu uygulama ücretsizdir, reklam içermez ve verilerinizi yalnızca kendi cihazınızda saklar. Dinî konularda nihai bilgi için ehil âlimlere ve Diyanet İşleri Başkanlığı kaynaklarına başvurunuz.</p>
  </Page>
}
