import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useDonemTema } from './lib/Donem'
import { ModulIkon } from './lib/Ikon'
import { useBildirimZamanlayici, useVakitUyari } from './lib/bildirim'
import { planla, yerelMi } from './lib/yerel'
import { Karsilama, YedekHatirlat } from './lib/Karsilama'
import { lazy, Suspense, useEffect, useState } from 'react'
import { HashRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { GRUPLAR, MODULES } from './modules'
import { useLocal } from './lib/store'
import { Loading } from './lib/ui'
import Home from './pages/Home'

const pages: Record<string, ReturnType<typeof lazy>> = {
  '/kuran': lazy(() => import('./pages/Kuran')),
  '/hadis': lazy(() => import('./pages/Hadis')),
  '/dua': lazy(() => import('./pages/Dua')),
  '/namaz': lazy(() => import('./pages/Namaz')),
  '/hafizlik': lazy(() => import('./pages/Hafizlik')),
  '/tecvid': lazy(() => import('./pages/Tecvid')),
  '/tarih': lazy(() => import('./pages/Tarih')),
  '/yarisma': lazy(() => import('./pages/Yarisma')),
  '/tasarim': lazy(() => import('./pages/Tasarim')),
  '/kutuphane': lazy(() => import('./pages/Kutuphane')),
  '/kelime': lazy(() => import('./pages/Kelime')),
  '/terimler': lazy(() => import('./pages/Terimler')),
  '/ara': lazy(() => import('./pages/Ara')),
  '/ayarlar': lazy(() => import('./pages/Ayarlar')),
  '/mushaf': lazy(() => import('./pages/Mushaf')),
  '/hatim': lazy(() => import('./pages/Hatim')),
  '/takvim': lazy(() => import('./pages/Takvim')),
  '/notlar': lazy(() => import('./pages/Notlar')),
  '/elifba': lazy(() => import('./pages/ElifBa')),
  '/zekat': lazy(() => import('./pages/Zekat')),
  '/mezhep': lazy(() => import('./pages/Mezhep')),
  '/fetva': lazy(() => import('./pages/Fetva')),
  '/ezgi': lazy(() => import('./pages/Ezgi')),
  '/kissalar': lazy(() => import('./pages/Kissalar')),
  '/meal-dinle': lazy(() => import('./pages/SesliMeal')),
  '/hac': lazy(() => import('./pages/Hac')),
}

function Shell() {
  useBildirimZamanlayici()
  useDonemTema()
  useEffect(() => { // yapışkan paneller başlığın altında dursun: başlık yüksekliği CSS değişkeninde
    const h = document.querySelector('header'); if (!h) return
    const ayarla = () => document.documentElement.style.setProperty('--hdr', h.getBoundingClientRect().height + 'px')
    ayarla(); const ro = new ResizeObserver(ayarla); ro.observe(h); return () => ro.disconnect()
  }, [])
  useEffect(() => { // Android: bildirimleri planla ve ilgili ayarlar değişince yenile
    if (!yerelMi()) return
    let t = 0; const yenile = () => { clearTimeout(t); t = window.setTimeout(planla, 1500) }
    const ls = (e: Event) => { if (['bildirim', 'hatirlatma', 'hatim', 'konum'].includes((e as CustomEvent).detail)) yenile() }
    const gorunur = () => { if (document.visibilityState === 'visible') yenile() }
    planla(); addEventListener('idm-ls', ls); document.addEventListener('visibilitychange', gorunur)
    return () => { removeEventListener('idm-ls', ls); document.removeEventListener('visibilitychange', gorunur) }
  }, [])
  const [theme, setTheme] = useLocal<'light' | 'dark'>('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const [arSize] = useLocal('arSize', 1.7)
  const [trSize] = useLocal('trSize', 1)
  const [lh] = useLocal('satirAraligi', 1.6)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [araAcik, setAraAcik] = useState(false)
  const nav = useNavigate(), loc = useLocation()
  const sayfa = loc.pathname === '/ayarlar' ? 'Ayarlar' : loc.pathname === '/ara' ? 'Arama' : MODULES.find(m => m.path === loc.pathname)?.ad
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { const r = document.documentElement.style; r.setProperty('--arsize', arSize + 'rem'); r.setProperty('--trsize', String(trSize)); r.setProperty('--lh', String(lh)) }, [arSize, trSize, lh])
  useEffect(() => { setOpen(false); setAraAcik(false); window.scrollTo(0, 0) }, [loc.pathname])
  return <>
    <header>
      <button className="menu-btn" aria-label="Menü" onClick={() => setOpen(!open)}><Menu size={22} /></button>
      {araAcik
        ? <form className="ust-ara" role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) nav('/ara?q=' + encodeURIComponent(q.trim())) }}>
          <Search size={18} aria-hidden="true" />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Sure, ayet, terim, dua ara…" aria-label="Arama" enterKeyHint="search" />
          <button type="button" className="ust-dugme" aria-label="Aramayı kapat" onClick={() => setAraAcik(false)}><X size={20} /></button>
        </form>
        : <>
          {sayfa
            ? <Link to="/" className="logo sayfa-adi" title="Ana sayfaya dön"><span className="logo-ay">☪</span><span className="sayfa-ad-metin">{sayfa}</span></Link>
            : <Link to="/" className="logo">☪ İslami <span>Dijital</span> Merkez</Link>}
          <button className="ust-dugme" aria-label="Ara" title="Ara" onClick={() => setAraAcik(true)}><Search size={20} /></button>
          <button className="ust-dugme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Tema değiştir" aria-label="Tema değiştir">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
        </>}
    </header>
    {open && <div className="shade" onClick={() => setOpen(false)} />}
    <nav className={'side' + (open ? ' open' : '')}>
      <div className="side-bas"><span className="side-logo">☪</span><div><b>İslami Dijital Merkez</b><small>Tüm bölümler</small></div></div>
      <NavLink to="/" end className="alt-var"><ModulIkon path="/" /> Ana Sayfa</NavLink>
      {GRUPLAR.map(g => <div key={g} className="side-grup"><small className="side-grup-ad">{g}</small>
        {MODULES.filter(m => m.grup === g).map(m => <NavLink key={m.path} to={m.path} className={ALT.some(a => a[0] === m.path) ? 'alt-var' : ''}><ModulIkon path={m.path} /> {m.ad}</NavLink>)}</div>)}
      <NavLink to="/ayarlar"><ModulIkon path="/ayarlar" /> Ayarlar</NavLink>
    </nav>
    <AltMenu />
    <VakitBanner />
    <Karsilama />
    <main>
      {loc.pathname === '/' && <YedekHatirlat />}
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          {Object.entries(pages).map(([p, C]) => <Route key={p} path={p} element={<C />} />)}
          <Route path="*" element={<p>Sayfa bulunamadı. <Link to="/">Ana sayfaya dön</Link></p>} />
        </Routes>
      </Suspense>
    </main>
  </>
}

export default function App() { return <HashRouter><Shell /></HashRouter> }

/** Alt menüde hep duran 5 bölüm; ortadaki büyük gösterilir */
const ALT: [string, string][] = [['/', 'Ana Sayfa'], ['/namaz', 'Namaz'], ['/kuran', 'Kur\'an'], ['/hadis', 'Hadis'], ['/dua', 'Dua']]

function AltMenu() {
  return <nav className="alt-menu" aria-label="Ana bölümler">
    {ALT.map(([p, ad], i) => <NavLink key={p} to={p} end={p === '/'} className={i === 2 ? 'orta' : ''}>
      <span className="am-ic"><ModulIkon path={p} size={i === 2 ? 28 : 22} /></span><span className="am-ad">{ad}</span>
    </NavLink>)}
  </nav>
}

function VakitBanner() {
  const [u, kapat] = useVakitUyari()
  if (!u) return null
  return <div className="vakit-banner" role="alert">
    <div className="vb-ic">🕌</div>
    <div style={{ flex: 1 }}><b>{u.once ? `${u.ad} vaktine ${u.once} dakika kaldı` : u.ad === 'Güneş' ? 'Güneş doğdu' : `${u.ad} vakti girdi`}</b><br /><small>{u.once ? `${u.ad} vakti ${u.saat}'de` : u.ad === 'Güneş' ? `Sabah namazının vakti çıktı (${u.saat})` : `Saat ${u.saat} · Haydi namaza!`}</small></div>
    <button onClick={kapat}>Tamam</button>
  </div>
}
