import { useEffect, useMemo, useRef, useState, type CSSProperties, type ComponentType } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Compass, GraduationCap, Landmark, MoonStar, ScrollText, Search, Share2, Swords, Telescope, Users, type LucideProps } from 'lucide-react'
import { TARIH, type Olay } from '../content/tarih'
import { ALIM, GRUP, SAHABE, type Kisi } from '../content/kisiler'
import { normTr } from '../lib/store'
import { paylas } from '../lib/share'
import { Page } from '../lib/ui'

const KAYNAK = 'metinler bilgilendirme amaçlı kısa özetlerdir, belirli bir kitaptan alıntı değildir. Ayrıntı için TDV İslâm Ansiklopedisi’ne bakabilirsiniz. Tarihler miladidir; bazıları kaynaklara göre bir-iki yıl farklılık gösterebilir (~ işareti yaklaşık demektir). Peygamberlerin sıralaması geleneksel kabule dayanır.'

type Kapak = { ar: string; ac: string; I: ComponentType<LucideProps>; r: [string, string] }
const KAPAK: Record<string, Kapak> = {
  siyer: { ar: 'السيرة النبوية', ac: 'Doğumundan vefatına, yıl yıl', I: MoonStar, r: ['#14694c', '#07301f'] },
  sahabe: { ar: 'الصحابة الكرام', ac: 'Hz. Peygamber\'in arkadaşları', I: Users, r: ['#7a2a3d', '#38101b'] },
  alim: { ar: 'العلماء والأئمة', ac: 'Mezhep imamları ve âlimler', I: GraduationCap, r: ['#41377c', '#1b1640'] },
  peygamber: { ar: 'الأنبياء', ac: 'Kur\'an\'da adı geçen peygamberler', I: ScrollText, r: ['#7a6023', '#372a0c'] },
  halife: { ar: 'الخلفاء الراشدون', ac: '632-661, adalet ve fetih yılları', I: Compass, r: ['#23507d', '#0d223a'] },
  medeniyet: { ar: 'الحضارة', ac: 'Bilim, sanat ve mimari', I: Telescope, r: ['#1f6a72', '#0a2d32'] },
  olay: { ar: 'التاريخ', ac: 'Tarihin dönüm noktaları', I: Swords, r: ['#84492a', '#3a1c0d'] },
  osmanli: { ar: 'الترك والإسلام', ac: 'Karahanlılardan günümüze', I: Landmark, r: ['#8c2f2f', '#3c1010'] },
}
const SIRA = ['siyer', 'sahabe', 'alim', 'peygamber', 'halife', 'medeniyet', 'olay', 'osmanli']
/** Zaman çizgisinde yeni bir dönemin başladığı olaylar */
const DONEM: Record<string, Record<string, string>> = {
  siyer: { 'Soyu ve ailesi': 'Peygamberlikten önce', 'İlk vahiy': 'Mekke dönemi', 'Hicret izni ve Müslümanların göçü': 'Hicret ve Medine dönemi', 'Eşleri (Ezvâc-ı tâhirât)': 'Şahsiyeti ve ahlakı' },
  peygamber: { 'Hz. Âdem': 'Yirmi beş peygamber', 'Hz. Meryem': 'Kur\'an\'daki diğer kıssalar' },
  halife: { 'Hz. Ebû Bekir': 'Hz. Ebû Bekir dönemi', 'Hz. Ömer': 'Hz. Ömer dönemi', 'Hz. Osman': 'Hz. Osman dönemi', 'Hz. Ali': 'Hz. Ali dönemi' },
}
const kisaAd = (k: string) => TARIH[k].ad.split(' (')[0]
const kisiler = (b: string): Kisi[] | null => b === 'sahabe' ? SAHABE : b === 'alim' ? ALIM : null
const stil = (b: string) => ({ '--t1': KAPAK[b].r[0], '--t2': KAPAK[b].r[1] }) as CSSProperties
const kisiYol = (b: string, ad: string) => `/tarih?b=${b}&k=${encodeURIComponent(ad)}`
const yuzyil = (v: string) => Math.ceil(+v.replace(/\D/g, '') / 100)
const icerir = (metin: string, q: string) => normTr(metin).includes(q)

/** Kapakların köşesindeki ince geometrik gül */
function Gul() {
  return <svg className="th-gul" viewBox="-100 -100 200 200" aria-hidden="true">{[96, 74, 46].map(r => <g key={r}>{[0, 22.5, 45, 67.5].map(a => <rect key={a} x={-r * .707} y={-r * .707} width={r * 1.414} height={r * 1.414} transform={`rotate(${a})`} />)}</g>)}<circle r="18" /></svg>
}
/** Sekiz köşeli yıldız içinde adın baş harfleri */
function Madalyon({ ad, buyuk }: { ad: string; buyuk?: boolean }) {
  const h = ad.replace(/^(Hz\.|İmam|Molla|Seyyid|Kâdî|Hacı) /, '').replace(/\(.*\)/, '').split(/[\s-]+/).filter(x => /^\p{Lu}/u.test(x)).slice(0, 2).map(x => x[0]).join('')
  return <span className={'th-madalyon' + (buyuk ? ' buyuk' : '')} aria-hidden="true"><svg viewBox="-50 -50 100 100"><rect x="-33" y="-33" width="66" height="66" /><rect x="-33" y="-33" width="66" height="66" transform="rotate(45)" /><circle r="29" /></svg><b>{h}</b></span>
}

function AramaKutu({ q, setQ, yer }: { q: string; setQ: (s: string) => void; yer: string }) {
  return <label className="th-ara"><Search size={18} /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={yer} aria-label={yer} /></label>
}

function KisiSatir({ b, k }: { b: string; k: Kisi }) {
  return <li><Link className="th-kisi" to={kisiYol(b, k.ad)}><Madalyon ad={k.ad} /><span className="th-kisi-ad"><b>{k.ad}</b><small>{k.oz}</small></span>{k.v && <span className="th-kisi-yil">{k.v}</span>}<ChevronRight size={17} className="th-ok" /></Link></li>
}

function OlaySatir({ o, acik0, isaretli }: { o: Olay; acik0?: boolean; isaretli?: boolean }) {
  const [acik, setAcik] = useState(!!acik0)
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => { if (isaretli) ref.current?.scrollIntoView({ block: 'center' }) }, [isaretli])
  return <li className={'th-olay' + (acik ? ' acik' : '') + (isaretli ? ' isaretli' : '')} ref={ref}>
    <button type="button" aria-expanded={acik} onClick={() => setAcik(!acik)}>
      <span className="th-yil">{o[0]}</span>
      <b>{o[1]}<ChevronDown size={17} /></b>
      <span className="th-metin">{o[2]}</span>
    </button>
  </li>
}

function Giris() {
  const [q, setQ] = useState('')
  const n = normTr(q.trim())
  const toplam = SIRA.reduce((t, k) => t + TARIH[k].olaylar.length, 0)
  const gunluk = useMemo(() => { const h = [...SAHABE.map(k => ['sahabe', k] as const), ...ALIM.map(k => ['alim', k] as const)]; return h[Math.floor(Date.now() / 864e5) * 37 % h.length] }, [])
  const sonuc = n.length < 2 ? [] : SIRA.map(b => ({ b, l: TARIH[b].olaylar.filter(o => icerir(o.join(' '), n)).sort((x, y) => +icerir(y[1], n) - +icerir(x[1], n)) })).filter(x => x.l.length)
  return <Page title="İslam Tarihi" source={KAYNAK}>
    <AramaKutu q={q} setQ={setQ} yer="Kişi, olay veya yer ara…" />
    {n.length >= 2 ? <>
      {!sonuc.length && <p className="muted">Sonuç bulunamadı. Farklı bir yazım deneyin.</p>}
      {sonuc.map(({ b, l }) => <section key={b} style={stil(b)}><h2 className="th-donem">{kisaAd(b)}<small>{l.length}</small></h2>
        <ul className="th-sonuc">{l.slice(0, 12).map(o => <li key={o[1]}><Link to={kisiYol(b, o[1])}><b>{o[1]}</b><small>{o[0].replace('ö. ', '')}</small></Link></li>)}</ul></section>)}
    </> : <>
      <div className="th-raf">{SIRA.map(b => { const K = KAPAK[b]; return <Link key={b} to={'/tarih?b=' + b} className={'th-kapak' + (b === 'siyer' || b === 'osmanli' ? ' genis' : '')} style={stil(b)}>
        <Gul /><span className="th-kapak-ust"><K.I size={20} strokeWidth={1.7} /><small>{TARIH[b].olaylar.length} {kisiler(b) ? 'kişi' : 'başlık'}</small></span>
        <span className="ar" lang="ar">{K.ar}</span><b>{b === 'alim' ? 'Âlimler' : kisaAd(b)}</b><small className="th-kapak-ac">{K.ac}</small></Link> })}</div>
      <h2 className="th-donem">Günün şahsiyeti</h2>
      <Link to={kisiYol(gunluk[0], gunluk[1].ad)} className="th-gunun" style={stil(gunluk[0])}><Madalyon ad={gunluk[1].ad} buyuk /><span><b>{gunluk[1].ad}</b><span className="ar" lang="ar">{gunluk[1].ar}</span><small>{gunluk[1].oz}</small></span></Link>
      <p className="muted th-toplam">Toplam {toplam} başlık, {SAHABE.length} sahâbî ve {ALIM.length} âlim</p>
    </>}
  </Page>
}

function BolumUst({ b, geri, geriAd }: { b: string; geri: string; geriAd: string }) {
  const K = KAPAK[b]
  return <div className="th-bant" style={stil(b)}><Gul /><Link to={geri} className="th-geri"><ArrowLeft size={17} /> {geriAd}</Link><span className="ar" lang="ar">{K.ar}</span><small>{TARIH[b].olaylar.length} {kisiler(b) ? 'kişi' : 'başlık'} · {K.ac}</small></div>
}

function Bolum({ b, isaret }: { b: string; isaret: string }) {
  const [q, setQ] = useState(''), [g, setG] = useState(''), [uzun, setUzun] = useState(false)
  const n = normTr(q.trim()), B = TARIH[b], ks = kisiler(b)
  const gruplar: [string, Kisi[]][] = []
  if (ks) {
    const metin = new Map(B.olaylar.map(o => [o[1], o[2]]))
    const l = ks.filter(k => (!g || k.g.includes(g)) && (!n || icerir(`${k.ad} ${k.oz} ${k.yer} ${k.e.join(' ')} ${metin.get(k.ad) || ''}`, n)))
    const ekle = (ad: string, k: Kisi) => { const s = gruplar.find(x => x[0] === ad); if (s) s[1].push(k); else gruplar.push([ad, [k]]) }
    if (b === 'alim') for (const k of [...l].sort((x, y) => +x.v.replace(/\D/g, '') - +y.v.replace(/\D/g, ''))) ekle(yuzyil(k.v) + '. yüzyıl', k)
    else if (g) { if (l.length) gruplar.push([GRUP.sahabe.find(x => x[0] === g)![1], l]) }
    else for (const [h, ad] of GRUP.sahabe) for (const k of l) if (k.g[0] === h) ekle(ad, k)
  }
  const olaylar = ks ? [] : B.olaylar.filter(o => !n || icerir(o.join(' '), n))
  const parca: [string, Olay[]][] = []
  for (const o of olaylar) { const d = !n && DONEM[b]?.[o[1]]; if (d || !parca.length) parca.push([d || '', []]); parca[parca.length - 1][1].push(o) }
  return <Page title={kisaAd(b)} source={KAYNAK}>
    <BolumUst b={b} geri="/tarih" geriAd="İslam Tarihi" />
    <button type="button" className={'th-giris' + (uzun ? ' acik' : '')} aria-expanded={uzun} onClick={() => setUzun(!uzun)}><span>{B.giris}</span><i>{uzun ? 'Kısalt' : 'Devamını oku'}</i></button>
    {b === 'peygamber' && <p><Link to="/kissalar">Peygamber kıssalarını ayetleriyle oku →</Link></p>}
    <AramaKutu q={q} setQ={setQ} yer={ks ? 'İsim, şehir veya eser ara…' : 'Bu bölümde ara…'} />
    {ks && <div className="kaydir th-suz">{[['', 'Tümü'], ...GRUP[b as 'sahabe' | 'alim']].map(([h, ad]) => <button key={h} type="button" className={'chip' + (g === h ? ' on' : '')} aria-pressed={g === h} onClick={() => setG(h)}>{ad}</button>)}</div>}
    <div style={stil(b)}>
      {gruplar.map(([ad, l]) => <section key={ad}><h2 className="th-donem">{ad}<small>{l.length}</small></h2><ul className="th-kisiler">{l.map(k => <KisiSatir key={k.ad} b={b} k={k} />)}</ul></section>)}
      {parca.map(([ad, l]) => <section key={ad || 'x'}>{ad && <h2 className="th-donem">{ad}<small>{l.length}</small></h2>}<ol className="th-cizgi">{l.map(o => <OlaySatir key={o[0] + o[1]} o={o} acik0={o[1] === isaret} isaretli={o[1] === isaret} />)}</ol></section>)}
      {!gruplar.length && !parca.length && <p className="muted">Sonuç bulunamadı.</p>}
    </div>
  </Page>
}

function KisiSayfa({ b, k }: { b: 'sahabe' | 'alim'; k: Kisi }) {
  useEffect(() => { window.scrollTo(0, 0) }, [k])
  const git = useNavigate()
  const liste = kisiler(b)!, i = liste.indexOf(k), on = liste[i - 1], son = liste[i + 1]
  const metin = k.m || TARIH[b].olaylar.find(o => o[1] === k.ad)?.[2] || ''
  const anahtar = k.ad.replace(/ \(.*\)/, '')
  const gecen = SIRA.filter(x => !kisiler(x)).flatMap(x => TARIH[x].olaylar.filter(o => (o[1] + ' ' + o[2]).includes(anahtar)).map(o => ({ x, o }))).slice(0, 6)
  return <Page title={k.ad} source={KAYNAK}>
    <div className="th-bant kisi" style={stil(b)}><Gul /><Link to={'/tarih?b=' + b} className="th-geri"><ArrowLeft size={17} /> {b === 'alim' ? 'Âlimler' : 'Sahâbîler'}</Link><Madalyon ad={k.ad} buyuk /><span className="ar" lang="ar">{k.ar}</span><b>{k.oz}</b></div>
    <dl className="th-kunye">
      {k.v && <div><dt>Vefatı</dt><dd>{k.v.replace('~', 'yaklaşık ')}</dd></div>}
      {k.yer && <div><dt>Vefat yeri</dt><dd>{k.yer}</dd></div>}
      <div><dt>{b === 'alim' ? 'Alanı' : 'Topluluğu'}</dt><dd>{[...k.g].map(h => GRUP[b].find(x => x[0] === h)![1]).join(', ')}</dd></div>
    </dl>
    <p className="th-hayat">{metin}</p>
    {k.e.length > 0 && <><h2 className="th-donem">Öne çıkan eserleri</h2><ul className="th-eser">{k.e.map(e => <li key={e}><BookOpen size={17} />{e}</li>)}</ul></>}
    {gecen.length > 0 && <><h2 className="th-donem">Adının geçtiği olaylar</h2><ul className="th-sonuc">{gecen.map(({ x, o }) => <li key={x + o[1]}><Link to={kisiYol(x, o[1])}><b>{o[1]}</b><small>{o[0]}</small></Link></li>)}</ul></>}
    <div className="th-alt">
      <button type="button" disabled={!on} aria-label="Önceki kişi" onClick={() => on && git(kisiYol(b, on.ad))}><ChevronLeft size={19} /></button>
      <button type="button" className="ikonlu" onClick={() => paylas(`${k.ad}${k.v ? ` (ö. ${k.v})` : ''}\n${k.oz}\n\n${metin}\n\n— İslami Dijital Merkez`)}><Share2 size={17} /> Paylaş</button>
      <button type="button" disabled={!son} aria-label="Sonraki kişi" onClick={() => son && git(kisiYol(b, son.ad))}><ChevronRight size={19} /></button>
    </div>
  </Page>
}

export default function Tarih() {
  const [sp] = useSearchParams()
  const b = sp.get('b') || '', ad = sp.get('k') || ''
  useEffect(() => { if (!ad) window.scrollTo(0, 0) }, [b, ad])
  if (!(b in KAPAK)) return <Giris />
  const k = kisiler(b)?.find(x => x.ad === ad)
  return k ? <KisiSayfa key={ad} b={b as 'sahabe' | 'alim'} k={k} /> : <Bolum key={b + ad} b={b} isaret={ad} />
}
