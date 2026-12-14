import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Tabs } from '../lib/ui'
import { useLocal } from '../lib/store'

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
const HAREKE: [string, string, string, string][] = [
  ['Üstün (fetha)', 'بَ', 'be', 'Harfin üstüne konan eğik çizgi; "e" veya kalın harflerde "a" sesi verir.'],
  ['Esre (kesra)', 'بِ', 'bi', 'Harfin altına konan eğik çizgi; "i" veya kalın harflerde "ı" sesi verir.'],
  ['Ötre (damme)', 'بُ', 'bu', 'Harfin üstüne konan küçük vav; "u" veya "ü" sesi verir.'],
  ['Cezm (sükûn)', 'اَبْ', 'eb', 'Harfi harekesiz kılar; önceki harfle birleşerek okunur.'],
  ['Şedde', 'اَبَّ', 'ebbe', 'Harfi iki kere okutur: ilki cezimli, ikincisi harekeli.'],
  ['İki üstün (tenvin)', 'بً', 'ben', 'Sonuna "n" sesi eklenerek okunur.'],
  ['İki esre (tenvin)', 'بٍ', 'bin', 'Sonuna "n" sesi eklenerek okunur.'],
  ['İki ötre (tenvin)', 'بٌ', 'bün', 'Sonuna "n" sesi eklenerek okunur.'],
  ['Med (uzatma)', 'بَا بِي بُو', 'bâ bî bû', 'Harekeli harften sonra gelen elif, ye, vav sesi bir elif miktarı uzatır.'],
  ['Medde', 'جَٓاءَ', 'câ-e', 'Dalgalı çizgi; sesi normalden daha fazla uzatır (2-5 elif).'],
]
const KISA: [number, string, string][] = [
  [1, 'Fâtiha', 'Her rekâtta okunan sure'], [112, 'İhlâs', 'Allah\'ın birliği'], [113, 'Felak', 'Sığınma duası'], [114, 'Nâs', 'Sığınma duası'],
  [108, 'Kevser', 'En kısa sure'], [103, 'Asr', 'Zamana yemin'], [105, 'Fîl', 'Fil olayı'], [106, 'Kureyş', 'Kureyş kabilesi'],
  [107, 'Mâûn', 'Yardımlaşma'], [109, 'Kâfirûn', 'Din özgürlüğü'], [110, 'Nasr', 'Yardım ve fetih'], [111, 'Tebbet', 'Ebû Leheb'],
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
  const Ses = ({ t }: { t: string }) => ses.var_ ? <button className="star" title="Dinle (cihaz sesi)" onClick={() => ses.soyle(t)}>🔊</button> : null
  return <Page title="Elif-Ba (Çocuklar ve Yeni Başlayanlar)" source="Harf okunuşları Türkiye'deki geleneksel Elif-Ba öğretimine göredir. 🔊 düğmesi yalnızca cihazınızda Arapça ses varsa görünür ve cihazın yapay sesini kullanır; doğru telaffuz için bir hocadan öğrenmek ve hafızların kıraatini dinlemek en iyisidir.">
    <Tabs value={tab} onChange={setTab} tabs={[['harf', 'Harfler'], ['hareke', 'Harekeler'], ['sure', 'Kısa Sureler']]} />
    {tab === 'harf' && <>
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="ar-box" style={{ fontSize: '5rem', lineHeight: 1.6, margin: 0 }} dir="rtl">{h}</div>
        <h2 style={{ margin: '.3rem 0' }}>{ad} <Ses t={h} /></h2>
        <p style={{ margin: 0 }}>{ip}</p>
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
        {HARFLER.map(([x, a], i) => <button key={i} onClick={() => setSec(i)} style={{ fontFamily: 'var(--ar)', fontSize: '1.8rem', lineHeight: 1.5, background: i === sec ? 'var(--g)' : ogr.includes(i) ? '#e7f3ea' : '#fbf5e6', color: i === sec ? '#fff' : '#222' }}>
          {x}<br /><small style={{ fontSize: '.7rem', fontFamily: 'system-ui' }}>{a}</small></button>)}
      </div>
    </>}
    {tab === 'hareke' && HAREKE.map(([a, ar, ok, ac]) => <div className="card" key={a}>
      <b>{a}</b> <Ses t={ar} />
      <div className="row" style={{ alignItems: 'center' }}><span className="ar-box" dir="rtl" style={{ fontSize: '2.4rem', margin: 0, padding: '0 1rem' }}>{ar}</span><span style={{ fontSize: '1.3rem' }}>Okunuşu: <b>{ok}</b></span></div>
      <p style={{ margin: 0 }}>{ac}</p>
    </div>)}
    {tab === 'sure' && <>
      <p className="muted">Ezberlemeye en kısa surelerden başlayın. Sureye dokununca Kur'an sayfası açılır; oradan ▶ ile hafızın sesinden dinleyebilir ve Hafızlık bölümünde tekrar edebilirsiniz.</p>
      <div className="grid">{KISA.map(([n, a, d]) => <Link key={n} to={`/kuran?s=${n}`} className="card" style={{ margin: 0, textDecoration: 'none', color: 'inherit' }}><b>{n}. {a} Suresi</b><br /><small className="muted">{d}</small></Link>)}</div>
    </>}
  </Page>
}
