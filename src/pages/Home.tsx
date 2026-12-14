import { Link } from 'react-router-dom'
import { MODULES } from '../modules'
import { getLS } from '../lib/store'
import { Page } from '../lib/ui'

export default function Home() {
  const last = getLS<{ s: number; a: number; ad: string } | null>('lastRead', null)
  return <Page title="İslami Dijital Merkez">
    {last && <div className="note">Son okunan: <Link to={`/kuran?s=${last.s}&a=${last.a}`}>{last.ad} Suresi, {last.a}. ayet</Link> — kaldığınız yerden devam edin.</div>}
    <div className="grid">
      {MODULES.map(m => <Link key={m.path} to={m.path} className="card"><span className="ic">{m.ic}</span><b>{m.ad}</b><small>{m.ac}</small></Link>)}
    </div>
    <p className="source">Bu uygulama ücretsizdir, reklam içermez ve verilerinizi yalnızca kendi cihazınızda saklar. Dinî konularda nihai bilgi için ehil âlimlere ve Diyanet İşleri Başkanlığı kaynaklarına başvurunuz.</p>
  </Page>
}
