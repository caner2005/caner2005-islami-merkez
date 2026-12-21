import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Tabs } from '../lib/ui'
import { useLocal } from '../lib/store'
import { Quiz, type Soru } from '../lib/Quiz'
import { Volume2 } from 'lucide-react'
import { kesitCal } from '../lib/audio'
import { ES_KARI, HARF_ORNEK, MUKATTAA } from '../content/elifbaSes'
import { HARF_MAHREC, KALIN_HARFLER, MAHRECLER } from '../content/mahrec'

/** Hafız sesinden (Husarî) kelime kesiti çalan düğme */
function HafizDugme({ o, etiket }: { o?: [number, number, number, number, string]; etiket: string }) {
  const [c, setC] = useState(false)
  if (!o) return null
  return <button className={'hafiz-dugme' + (c ? ' calisiyor' : '')} onClick={() => { setC(true); kesitCal(ES_KARI, o[0], o[1], o[2], o[3], () => setC(false)) }} title={`${o[0]}:${o[1]} ayetinden`}>
    <span className="ar" style={{ fontSize: '1.5rem', lineHeight: 1.6 }}>{o[4]}</span><small>{c ? '🔊 çalıyor…' : '🔊 ' + etiket}</small>
  </button>
}
const mukattaaFor = (h: string) => Object.entries(MUKATTAA).filter(([k]) => k.includes(h === 'ا' ? 'ا' : h))

// [harf, adı, okunuşu/ipucu]
const HARFLER: [string, string, string][] = [
  ['ا', 'Elif', 'Harekesine göre e, i, u okunur'], ['ب', 'Be', 'b'], ['ت', 'Te', 't'], ['ث', 'Se', 'Peltek s, dil ucu dişler arasında'],
  ['ج', 'Cim', 'c'], ['ح', 'Ha', 'Boğazın ortasından, hırıltısız h'], ['خ', 'Hı', 'Gırtlaktan hırıltılı h'], ['د', 'Dal', 'd'],
  ['ذ', 'Zel', 'Peltek z, dil ucu dişler arasında'], ['ر', 'Ra', 'r'], ['ز', 'Ze', 'z'], ['س', 'Sin', 's'],
  ['ش', 'Şın', 'ş'], ['ص', 'Sad', 'Kalın s'], ['ض', 'Dad', 'Kalın d (dil kenarı azı dişlerine)'], ['ط', 'Tı', 'Kalın t'],
  ['ظ', 'Zı', 'Kalın ve peltek z'], ['ع', 'Ayn', 'Boğazın ortasından sıkıştırılarak'], ['غ', 'Ğayn', 'Gırtlaktan ğ (gargara sesi)'], ['ف', 'Fe', 'f'],
  ['ق', 'Kaf', 'Dilin dibinden kalın k'], ['ك', 'Kef', 'İnce k'], ['ل', 'Lam', 'l'], ['م', 'Mim', 'm'],
  ['ن', 'Nun', 'n'], ['و', 'Vav', 'v (dudaklar yuvarlanarak)'], ['ه', 'He', 'Göğüsten ince h'], ['ي', 'Ye', 'y'],
]
const BAGLANMAZ = 'ادذرزو'
// Türkçe okunuşta harflerin karşılığı ve kalın okunanlar
const LATIN: Record<string, string> = { 'ا': '', 'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'c', 'ح': 'h', 'خ': 'h', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ş', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': '\'', 'غ': 'ğ', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'v', 'ه': 'h', 'ي': 'y' }
const KALIN = 'خصضطظغق'
function heceler(h: string): [string, string, string][] {
  const c = LATIN[h], k = KALIN.includes(h), e = k || h === 'ر' ? 'a' : 'e', i = k ? 'ı' : 'i', u = 'u'
  if (h === 'ا') return [['اَ', 'e', 'Üstün'], ['اِ', 'i', 'Esre'], ['اُ', 'u', 'Ötre'], ['اٰ', 'â', 'Med']]
  return [
    [h + 'َ', c + e, 'Üstün'], [h + 'ِ', c + i, 'Esre'], [h + 'ُ', c + u, 'Ötre'],
    [h + 'َا', c + 'â', 'Uzatma (elif)'], [h + 'ِي', c + 'î', 'Uzatma (ye)'], [h + 'ُو', c + 'û', 'Uzatma (vav)'],
    ['اَ' + h + 'ْ', e + c, 'Cezm'], ['اِ' + h + 'ْ', i + c, 'Cezm'], ['اُ' + h + 'ْ', u + c, 'Cezm'],
    [h + 'ًا', c + e + 'n', 'İki üstün'], [h + 'ٍ', c + i + 'n', 'İki esre'], [h + 'ٌ', c + u + 'n', 'İki ötre'],
  ]
}
// [Arapça, okunuş, anlam] — kolaydan zora
const KELIMELER: [string, [string, string, string][]][] = [
  ['1. Üç harfli, harekeli', [['كَتَبَ', 'ketebe', 'yazdı'], ['خَلَقَ', 'halaka', 'yarattı'], ['جَعَلَ', 'ce\'ale', 'kıldı'], ['ذَهَبَ', 'zehebe', 'gitti'], ['فَتَحَ', 'fetaha', 'açtı'], ['سَمِعَ', 'semi\'a', 'işitti'], ['عَلِمَ', '\'alime', 'bildi'], ['نَصَرَ', 'nasara', 'yardım etti']]],
  ['2. Tenvinli', [['حَسَنٌ', 'hasenun', 'güzel'], ['قَلَمٌ', 'kalemun', 'kalem'], ['وَلَدٌ', 'veledun', 'çocuk'], ['بَشَرٌ', 'beşerun', 'insan'], ['مَلَكٌ', 'melekun', 'melek'], ['قَمَرٌ', 'kamerun', 'ay']]],
  ['3. Uzatmalı (med)', [['قَالَ', 'kâle', 'dedi'], ['بَابٌ', 'bâbun', 'kapı'], ['نُورٌ', 'nûrun', 'nur, ışık'], ['دِينٌ', 'dînun', 'din'], ['كِتَابٌ', 'kitâbun', 'kitap'], ['رَسُولٌ', 'rasûlun', 'elçi, peygamber'], ['سَلَامٌ', 'selâmun', 'esenlik']]],
  ['4. Cezimli', [['قُلْ', 'kul', 'de ki'], ['مِنْ', 'min', '-den'], ['أَرْضٌ', 'ardun', 'yer, dünya'], ['يَوْمٌ', 'yevmun', 'gün'], ['عِلْمٌ', '\'ilmun', 'ilim'], ['مَسْجِدٌ', 'mescidun', 'mescit'], ['رَحْمَةٌ', 'rahmetun', 'rahmet']]],
  ['5. Şeddeli', [['رَبٌّ', 'rabbun', 'Rab'], ['حَقٌّ', 'hakkun', 'hak, gerçek'], ['جَنَّةٌ', 'cennetun', 'cennet'], ['أُمَّةٌ', 'ümmetun', 'ümmet'], ['مُحَمَّدٌ', 'muhammedun', 'Hz. Muhammed']]],
  ['6. Kur\'an\'dan ifadeler', [['اَللّٰهُ', 'allâhu', 'Allah'], ['اَلْحَمْدُ لِلّٰهِ', 'elhamdu lillâhi', 'hamd Allah\'a mahsustur'], ['اَلرَّحْمٰنِ الرَّح۪يمِ', 'errahmânirrahîm', 'Rahmân ve Rahîm olan'], ['رَبِّ الْعَالَم۪ينَ', 'rabbil\'âlemîn', 'âlemlerin Rabbi'], ['قُلْ هُوَ اللّٰهُ اَحَدٌ', 'kul huvallâhu ehad', 'De ki: O Allah birdir']]],
]
const HAREKE: [string, string, string, string][] = [
  ['Üstün (fetha)', 'بَ', 'be', 'Harfin üstüne konan eğik çizgi; "e" veya kalın harflerde "a" sesi verir.'],
  ['Esre (kesra)', 'بِ', 'bi', 'Harfin altına konan eğik çizgi; "i" veya kalın harflerde "ı" sesi verir.'],
  ['Ötre (damme)', 'بُ', 'bu', 'Harfin üstüne konan küçük vav; "u" veya "ü" sesi verir.'],
  ['Cezm (sükûn)', 'اَبْ', 'eb', 'Harfi harekesiz kılar; önceki harfle birleşerek okunur.'],
  ['Şedde', 'اَبَّ', 'ebbe', 'Harfi iki kere okutur: ilki cezimli, ikincisi harekeli.'],
  ['İki üstün (tenvin)', 'بً', 'ben', 'Sonuna "n" sesi eklenerek okunur.'],
  ['İki esre (tenvin)', 'بٍ', 'bin', 'Sonuna "n" sesi eklenerek okunur.'],
  ['İki ötre (tenvin)', 'بٌ', 'bun', 'Sonuna "n" sesi eklenerek okunur.'],
  ['Med (uzatma)', 'بَا بِي بُو', 'bâ bî bû', 'Harekeli harften sonra gelen elif, ye, vav sesi bir elif miktarı uzatır.'],
  ['Medde', 'جَٓاءَ', 'câ-e', 'Dalgalı çizgi; sesi normalden daha fazla uzatır (miktarı med çeşidine göre değişir, bk. Tecvid bölümü).'],
]
const KISA: [number, string, string][] = [
  [1, 'Fâtiha', 'Her rekâtta okunan sure'], [112, 'İhlâs', 'Allah\'ın birliği'], [113, 'Felak', 'Sığınma duası'], [114, 'Nâs', 'Sığınma duası'],
  [108, 'Kevser', 'En kısa sure'], [103, 'Asr', 'Zamana yemin'], [105, 'Fîl', 'Fil olayı'], [106, 'Kureyş', 'Kureyş kabilesi'],
  [107, 'Mâûn', 'Yardımlaşma'], [109, 'Kâfirûn', 'Tevhid ve şirkten uzak durma'], [110, 'Nasr', 'Yardım ve fetih'], [111, 'Tebbet', 'Ebû Leheb'],
  [97, 'Kadr', 'Kadir Gecesi'], [99, 'Zilzâl', 'Deprem'], [102, 'Tekâsür', 'Çoğalma yarışı'],
]

function useArSes() {
  const [var_, setVar] = useState(false)
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const kontrol = () => setVar(speechSynthesis.getVoices().some(v => v.lang.startsWith('ar')))
    kontrol(); speechSynthesis.addEventListener('voiceschanged', kontrol)
    return () => speechSynthesis.removeEventListener('voiceschanged', kontrol)
  }, [])
  const soyle = (t: string) => {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = .7
    const v = speechSynthesis.getVoices().find(x => x.lang.startsWith('ar')); if (v) u.voice = v
    speechSynthesis.speak(u)
  }
  return { var_, soyle }
}

export default function ElifBa() {
  const [tab, setTab] = useState('harf')
  const [sec, setSec] = useState(0)
  const [ogr, setOgr] = useLocal<number[]>('elifbaOgrenilen', [])
  const ses = useArSes()
  const [h, ad, ip] = HARFLER[sec]
  const b = BAGLANMAZ.includes(h)
  const Ses = ({ t }: { t: string }) => ses.var_ ? <button className="star" title="Dinle (cihaz sesi)" aria-label="Dinle" onClick={() => ses.soyle(t)}><Volume2 size={19} /></button> : null
  return <Page title="Elif-Ba (Çocuklar ve Yeni Başlayanlar)" source={<>Harf okunuşları Türkiye'deki geleneksel Elif-Ba öğretimine, mahreç bilgileri geleneksel tecvid öğretimine göredir. Hafız sesleri: Mahmud Halil el-Husarî'nin kıraatinden (<a href="https://everyayah.com" target="_blank">everyayah.com</a>) kesilen kelimelerdir; kelime zamanlaması <a href="https://github.com/cpfair/quran-align" target="_blank">quran-align</a> (CC BY 4.0) verisinden otomatik alınmıştır, bazı kesitlerde ses bir an erken/geç başlayabilir. Kelimeler ayet içinde okunduğu için önceki kelimeye bağlanma (vasl) duyulabilir. Küçük 🔊 düğmesi cihazın yapay sesini kullanır. Doğru telaffuzu bir hocadan öğrenmek en iyisidir.</>}>
    <Tabs value={tab} onChange={setTab} tabs={[['harf', 'Harfler'], ['mahrec', 'Mahreçler'], ['hareke', 'Harekeler'], ['hece', 'Hece'], ['kelime', 'Kelime Oku'], ['test', 'Harf Testi'], ['sure', 'Kısa Sureler']]} />
    {tab === 'harf' && <>
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="ar-box" style={{ fontSize: '5rem', lineHeight: 1.6, margin: 0 }} dir="rtl">{h}</div>
        <h2 style={{ margin: '.3rem 0' }}>{ad} <Ses t={h} /></h2>
        <p style={{ margin: 0 }}>{ip}</p>
        <div className="mahrec-kutu"><strong>Çıkış yeri (mahreç):</strong> {HARF_MAHREC[h]}{KALIN_HARFLER.includes(h) && <> · <strong>kalın</strong> okunur</>} <button className="link" onClick={() => setTab('mahrec')}>ayrıntı →</button></div>
        <div className="hafiz-satir">
          <small className="muted" style={{ width: '100%' }}>Hafız Husarî'nin okuyuşundan, bu harfle başlayan kelimeler:</small>
          <HafizDugme o={HARF_ORNEK[h]?.u} etiket="üstün" /><HafizDugme o={HARF_ORNEK[h]?.e} etiket="esre" /><HafizDugme o={HARF_ORNEK[h]?.o} etiket="ötre" />
          {mukattaaFor(h).map(([k, m]) => <HafizDugme key={k} o={[m[0], m[1], m[2], m[3], m[4]]} etiket={'harf adı: ' + m[5]} />)}
        </div>
        <div className="row" style={{ justifyContent: 'center', direction: 'rtl', fontSize: '2rem', fontFamily: 'var(--ar)' }}>
          {[['Tek', h], ['Başta', b ? h : h + '‍'], ['Ortada', b ? '‍' + h : '‍' + h + '‍'], ['Sonda', '‍' + h]].map(([l, f]) =>
            <span key={l} style={{ padding: '0 .7rem', textAlign: 'center' }}>{f}<br /><small style={{ fontSize: '.8rem', fontFamily: 'system-ui' }}>{l}</small></span>)}
        </div>
        {b && <small className="muted">Bu harf kendisinden sonraki harfe bitişmez.</small>}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button disabled={!sec} onClick={() => setSec(sec - 1)}>‹ Önceki</button>
          <button className={ogr.includes(sec) ? 'pri' : ''} onClick={() => setOgr(ogr.includes(sec) ? ogr.filter(x => x !== sec) : [...ogr, sec])}>{ogr.includes(sec) ? '✓ Öğrendim' : 'Öğrendim'}</button>
          <button disabled={sec === 27} onClick={() => setSec(sec + 1)}>Sonraki ›</button>
        </div>
      </div>
      <p className="muted">{ogr.length} / 28 harf öğrenildi</p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(64px,1fr))', direction: 'rtl' }}>
        {HARFLER.map(([x, a], i) => <button key={i} onClick={() => { setSec(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }} style={{ fontFamily: 'var(--ar)', fontSize: '1.8rem', lineHeight: 1.5, background: i === sec ? 'var(--g)' : ogr.includes(i) ? '#e7f3ea' : '#fbf5e6', color: i === sec ? '#fff' : '#222' }}>
          {x}<br /><small style={{ fontSize: '.7rem', fontFamily: 'system-ui' }}>{a}</small></button>)}
      </div>
    </>}
    {tab === 'mahrec' && <>
      <p className="muted">Mahreç, harfin ağızda ve boğazda çıktığı yerdir. Harfi doğru okumak için önce yerini bilmek gerekir. Her harfe dokunarak hafızdan dinleyebilirsiniz.</p>
      {MAHRECLER.map(m => <div key={m.ad} className="card mahrec-kart">
        <div className="row" style={{ marginBottom: '.3rem', justifyContent: 'space-between' }}><b>{m.ad}</b><span className="ar" style={{ fontSize: '1.8rem', lineHeight: 1.4 }} dir="rtl">{m.harfler}</span></div>
        <small className="muted">{m.yer}</small>
        <p style={{ margin: '.3rem 0' }}>{m.nasil}</p>
        <div className="hafiz-satir">{m.harfler.split(' ').filter(x => HARF_ORNEK[x === 'ء' ? 'ا' : x]).map(x => <HafizDugme key={x} o={HARF_ORNEK[x === 'ء' ? 'ا' : x].u || HARF_ORNEK[x === 'ء' ? 'ا' : x].e} etiket={x} />)}</div>
      </div>)}
      <p className="muted">Kalın okunan harfler (isti'lâ harfleri): <span className="ar" dir="rtl">{KALIN_HARFLER}</span>. Diğer harfler ince okunur; Ra ve "Allah" lafzındaki Lam duruma göre kalın veya ince okunur.</p>
    </>}
    {tab === 'hareke' && HAREKE.map(([a, ar, ok, ac]) => <div className="card" key={a}>
      <b>{a}</b> <Ses t={ar} />
      <div className="row" style={{ alignItems: 'center' }}><span className="ar-box" dir="rtl" style={{ fontSize: '2.4rem', margin: 0, padding: '0 1rem' }}>{ar}</span><span style={{ fontSize: '1.3rem' }}>Okunuşu: <b>{ok}</b></span></div>
      <p style={{ margin: 0 }}>{ac}</p>
    </div>)}
    {tab === 'hece' && <>
      <p className="muted">Harf seçin; harfin harekelerle nasıl okunduğunu görün. Önce Arapçayı okumaya çalışın, sonra altındaki okunuşla kontrol edin.</p>
      <div className="row" style={{ direction: 'rtl', gap: '.3rem' }}>{HARFLER.map(([x], i) => <button key={i} onClick={() => setSec(i)} className={i === sec ? 'pri' : ''} style={{ fontFamily: 'var(--ar)', fontSize: '1.3rem', minWidth: 44 }}>{x}</button>)}</div>
      <div className="hafiz-satir"><small className="muted" style={{ width: '100%' }}>{ad} harfini hafızdan dinleyin:</small><HafizDugme o={HARF_ORNEK[h]?.u} etiket="üstün" /><HafizDugme o={HARF_ORNEK[h]?.e} etiket="esre" /><HafizDugme o={HARF_ORNEK[h]?.o} etiket="ötre" /></div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(96px,1fr))' }}>{heceler(h).map(([ar, ok, tur], j) => <div key={j} className="card" style={{ margin: 0, textAlign: 'center', padding: '.5rem' }}>
        <div className="ar-box" dir="rtl" style={{ fontSize: '2.2rem', margin: 0, padding: '.2rem' }}>{ar}</div><b style={{ fontSize: '1.15rem' }}>{ok}</b><small>{tur}</small><Ses t={ar} /></div>)}</div>
    </>}
    {tab === 'kelime' && <>
      <p className="muted">Kelimeyi önce kendiniz okuyun, sonra "Okunuşu göster" ile kontrol edin.</p>
      {KELIMELER.map(([grup, l]) => <div key={grup}><h3>{grup}</h3><div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))' }}>{l.map(([ar, ok, an]) => <Kelime key={ar} ar={ar} ok={ok} an={an} ses={ses.var_ ? ses.soyle : undefined} />)}</div></div>)}
    </>}
    {tab === 'test' && <HarfTesti />}
    {tab === 'sure' && <>
      <p className="muted">Ezberlemeye en kısa surelerden başlayın. Sureye dokununca Kur'an sayfası açılır; oradan ▶ ile hafızın sesinden dinleyebilir ve Hafızlık bölümünde tekrar edebilirsiniz.</p>
      <div className="grid">{KISA.map(([n, a, d]) => <Link key={n} to={`/kuran?s=${n}`} className="card" style={{ margin: 0, textDecoration: 'none', color: 'inherit' }}><b>{n}. {a} Suresi</b><br /><small className="muted">{d}</small></Link>)}</div>
    </>}
  </Page>
}

function Kelime({ ar, ok, an, ses }: { ar: string; ok: string; an: string; ses?: (t: string) => void }) {
  const [acik, setAcik] = useState(false)
  return <div className="card" style={{ margin: 0, textAlign: 'center' }}>
    <div className="ar-box" dir="rtl" style={{ fontSize: '1.9rem', margin: 0, padding: '.3rem' }}>{ar}</div>
    {acik ? <><b style={{ fontSize: '1.1rem' }}>{ok}</b><br /><small>{an}</small></> : <button onClick={() => setAcik(true)} style={{ marginTop: '.4rem' }}>Okunuşu göster</button>}
    {ses && <button className="star" onClick={() => ses(ar)} title="Dinle (cihaz sesi)"><Volume2 size={16} /></button>}
  </div>
}

function HarfTesti() {
  const [tur, setTur] = useState(0)
  const [sonuc, setSonuc] = useLocal<number | null>('elifbaTestEnIyi', null)
  const sorular: Soru[] = useMemo(() => HARFLER.map(([h, ad]) => ({ s: h, ar: true, c: [ad, ...HARFLER.filter(x => x[1] !== ad).sort(() => Math.random() - .5).slice(0, 3).map(x => x[1])], d: 0 })).sort(() => Math.random() - .5).slice(0, 10), [tur])
  return <div key={tur}>
    <p className="muted">Gösterilen harfin adını bulun. 10 soru. {sonuc !== null && <>En iyi sonucunuz: <b>{sonuc}/10</b></>}</p>
    <Quiz sorular={sorular} onEnd={d => { if (sonuc === null || d > sonuc) setSonuc(d) }} />
    <button onClick={() => setTur(tur + 1)}>Yeni test</button>
  </div>
}
