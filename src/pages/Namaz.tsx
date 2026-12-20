import { useEffect, useMemo, useState } from 'react'
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan'
import { SEHIRLER } from '../content/sehirler'
import { ABDEST, NAMAZ_ADIMLAR, REKATLAR } from '../content/namaz'
import { useLocal } from '../lib/store'
import { NamazSekil, POZLAR } from '../lib/NamazSekil'
import { KiblePusula } from '../lib/Kible'
import { KonumSec, type Konum } from '../lib/KonumSec'
import { yerelIzin, yerelMi } from '../lib/yerel'
import { APK_URL } from '../lib/uygulama'
import { denemeUyari, sesCal, sesDur, SESLER, vakitSesi, vakteUygun, varsayilanAyar, VAKIT_ADLARI, type BildirimAyar } from '../lib/bildirim'
import { kaynakBilgi, useMezhep } from '../lib/mezhep'
import { Link } from 'react-router-dom'
import { Page, Tabs } from '../lib/ui'

let TZ: string | undefined
const fmt = (d: Date) => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: TZ })

export default function Namaz() {
  const [mezhep] = useMezhep()
  const [t, setT] = useLocal<'vakit' | 'kible' | 'abdest' | 'namaz'>('namazTab', 'vakit')
  const [k, setK] = useLocal<Konum>('konum', { ad: 'İstanbul', lat: 41.01, lng: 28.98 })
  return <Page title="Namaz Rehberi" source={<>Vakitler cihazınızda, açık kaynak <a href="https://github.com/batoulapps/adhan-js" target="_blank">adhan-js</a> kütüphanesiyle Diyanet (Türkiye) hesaplama yöntemine göre hesaplanır; resmi takvimle 1-3 dakika fark olabilir. Kesin vakit için <a href="https://namazvakitleri.diyanet.gov.tr" target="_blank">Diyanet</a> takvimine bakınız. Abdest ve namaz bilgileri Hanefî mezhebine göredir (Diyanet İlmihali esas alınmıştır).<br />Makamlı ezanlar: Sabah ezanı (Saba) — müezzin Fatih Koca; öğle (Uşşak), ikindi (Rast), akşam (Segâh) ve yatsı (Hicaz) ezanları — müezzin Nurettin Okumuş. Bu kayıtlar izinle kullanılmaktadır; ses seviyesi eşitlenmiş, mono olarak sıkıştırılmıştır.<br />Diğer ezan kayıtları (Wikimedia Commons): Ezan 1 — <a href="https://commons.wikimedia.org/wiki/File:Azan.ogg" target="_blank">Andrewler, CC BY-SA 4.0</a> (sonundaki ezan duası çıkarıldı, ses seviyesi eşitlendi; düzenlenmiş hâli de aynı lisanslıdır); Ezan 2 ve ezan girişi — <a href="https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg" target="_blank">Adam-synagda, CC0</a>; Ezan 3 — <a href="https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3" target="_blank">Aaqib Azeez, CC0</a>.</>}>
    <Tabs tabs={[['vakit', 'Namaz Vakitleri'], ['kible', 'Kıble Yönü'], ['abdest', 'Abdest'], ['namaz', 'Namazın Kılınışı']]} value={t} onChange={setT} />
    {(t === 'vakit' || t === 'kible') && <KonumSec k={k} setK={setK} />}
    {t === 'vakit' && SEHIRLER.some(s => s[0] === k.ad) && <p className="muted">Saatler Türkiye saatine (UTC+3) göredir. Şehir merkezi koordinatı esas alınır; ilçelerde birkaç dakika fark olabilir.</p>}
    {t === 'vakit' && <Vakitler k={k} />}
    {t === 'vakit' && <Bildirim />}
    {t === 'kible' && <Kible k={k} />}
    {(t === 'abdest' || t === 'namaz') && mezhep !== 'diyanet' && mezhep !== 'hanefi' && <div className="note">Aşağıdaki anlatım <b>Hanefî</b> mezhebine göredir. <Link to={'/mezhep?k=' + (t === 'abdest' ? 'Temizlik' : 'Namaz')}>{kaynakBilgi(mezhep).ad} mezhebinin hükümleri →</Link></div>}
    {t === 'abdest' && <Adimlar list={ABDEST} />}
    {t === 'namaz' && <>
      <h2>Beş vakit namazın rekâtları</h2>
      <div style={{ overflowX: 'auto' }}><table><thead><tr><th>Vakit</th><th>İlk sünnet</th><th>Farz</th><th>Son sünnet</th><th>Diğer</th></tr></thead>
        <tbody>{REKATLAR.map(r => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
      <h2>İki rekâtlı bir namazın kılınışı (örnek: sabah namazının sünneti)</h2>
      <Ozet />
      <Adimlar list={NAMAZ_ADIMLAR} pozlar={NAMAZ_POZ} />
      <p className="muted"><small>Çizimler erkeklerin namazdaki temel duruşlarını sade biçimde gösterir. Kadınlarda ellerin bağlanışı, secde ve oturuş şekli farklıdır; ayrıntılar metinde açıklanmıştır.</small></p></>}
  </Page>
}


function Vakitler({ k }: { k: Konum }) {
  TZ = SEHIRLER.some(s => s[0] === k.ad) ? 'Europe/Istanbul' : undefined
  const [now, setNow] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(i) }, [])
  const day = now.toDateString()
  const pt = useMemo(() => {
    const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi // Diyanet ikindi vaktini asr-ı evvel ile verir
    return new PrayerTimes(new Coordinates(k.lat, k.lng), new Date(day), p)
  }, [k, day])
  const list: [string, Date][] = [['İmsak', pt.fajr], ['Güneş', pt.sunrise], ['Öğle', pt.dhuhr], ['İkindi', pt.asr], ['Akşam', pt.maghrib], ['Yatsı', pt.isha]]
  const next = list.find(v => v[1] > now)
  let kalan = ''
  if (next) { const s = Math.floor((+next[1] - +now) / 1000); kalan = `${Math.floor(s / 3600)} sa ${Math.floor(s / 60) % 60} dk ${s % 60} sn` }
  const hafta = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(day); d.setDate(d.getDate() + i); const p = CalculationMethod.Turkey(); p.madhab = Madhab.Shafi; return [d, new PrayerTimes(new Coordinates(k.lat, k.lng), d, p)] as const }), [k, day])
  return <>
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="muted">{now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {new Intl.DateTimeFormat('tr-TR-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(now)}</div>
      {next ? <><h2>{next[0]} vaktine kalan</h2><div className="big">{kalan}</div></> : <h2>Bugünün vakitleri tamamlandı. İmsak yarın.</h2>}
    </div>
    <div className="grid">{list.map(([ad, d]) => <div key={ad} className="card" style={next?.[0] === ad ? { borderColor: 'var(--gold)', borderWidth: 2 } : {}}><small>{ad}</small><b style={{ fontSize: '1.6rem' }}>{fmt(d)}</b></div>)}</div>
    <h2>7 Günlük Vakitler</h2>
    <div style={{ overflowX: 'auto' }}><table><thead><tr><th>Tarih</th><th>İmsak</th><th>Güneş</th><th>Öğle</th><th>İkindi</th><th>Akşam</th><th>Yatsı</th></tr></thead>
      <tbody>{hafta.map(([d, p]) => <tr key={+d}><td>{d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' })}</td>{[p.fajr, p.sunrise, p.dhuhr, p.asr, p.maghrib, p.isha].map((x, i) => <td key={i}>{fmt(x)}</td>)}</tr>)}</tbody></table></div>
  </>
}

function Kible({ k }: { k: Konum }) {
  return <KiblePusula lat={k.lat} lng={k.lng} ad={k.ad} />
}

function Adimlar({ list, pozlar }: { list: [string, string][]; pozlar?: (keyof typeof POZLAR | null)[] }) {
  return <ol className="list">{list.map(([b, a], i) => <li key={i} className={pozlar?.[i] ? 'adim-sekilli' : ''}>
    {pozlar?.[i] && <NamazSekil poz={pozlar[i]!} boy={120} />}<div><b>{i + 1}. {b}</b><br />{a}</div></li>)}</ol>
}
const NAMAZ_POZ: (keyof typeof POZLAR | null)[] = ['ayakta', 'ayakta', 'tekbir', 'kiyam', 'ruku', 'ayakta', 'secde', 'celse', 'kiyam', 'kade', 'selam', null]
function Ozet() {
  const l: [keyof typeof POZLAR, string][] = [['tekbir', 'Tekbir'], ['kiyam', 'Kıyam'], ['ruku', 'Rükû'], ['ayakta', 'Kavme'], ['secde', 'Secde'], ['celse', 'Celse'], ['kade', 'Ka\'de'], ['selam', 'Selam']]
  return <div className="poz-seridi">{l.map(([p, ad]) => <figure key={ad}><NamazSekil poz={p} boy={96} /><figcaption>{ad}</figcaption></figure>)}</div>
}

function Bildirim() {
  const [a0, setA] = useLocal<BildirimAyar>('bildirim', varsayilanAyar)
  const a = { ...varsayilanAyar, ...a0 }
  const destek = 'Notification' in window
  const [izin, setIzin] = useState(destek ? Notification.permission : 'denied')
  const yerel = yerelMi()
  const ac = async (v: boolean) => {
    if (v && yerel) await yerelIzin()
    else if (v && destek && Notification.permission === 'default') setIzin(await Notification.requestPermission())
    setA({ ...a, acik: v })
  }
  return <div className="card bildirim-kart">
    <h3 style={{ marginTop: 0 }}>🔔 Vakit uyarısı (sesli)</h3>
    <label className="row" style={{ margin: 0, fontWeight: 600 }}><input type="checkbox" checked={a.acik} onChange={e => ac(e.target.checked)} /> Namaz vakitleri girince sesli uyar</label>
    {!yerel && a.acik && destek && izin !== 'granted' && <p className="muted"><small>Bildirim izni verilmedi; uyarı yalnızca uygulama ekrandayken ses ve ekran uyarısıyla gelir. İzin için telefon ayarlarından bu uygulamaya bildirim izni verin.</small></p>}
    <div className="row">
      <label>Uyarı sesi: <select value={a.ses} onChange={e => setA({ ...a, ses: e.target.value })}>{SESLER.map(([v, ad]) => <option key={v} value={v}>{ad}</option>)}</select></label>
      {a.ses && <button onClick={() => sesCal(a.ses)}>▶ Dinle</button>}<button onClick={sesDur}>⏹</button>
    </div>
    <div className="row"><label>Ayrıca önceden hatırlat: <select value={a.dk} onChange={e => setA({ ...a, dk: +e.target.value })}>{[0, 5, 10, 15, 20, 30, 45].map(d => <option key={d} value={d}>{d ? d + ' dk önce' : 'Hatırlatma yok'}</option>)}</select></label></div>
    <div className="row">{VAKIT_ADLARI.map(v => <label key={v}><input type="checkbox" checked={a.vakitler.includes(v)} onChange={e => setA({ ...a, vakitler: e.target.checked ? [...a.vakitler, v] : a.vakitler.filter(x => x !== v) })} /> {v}</label>)}</div>
    <details className="vakit-sesleri" open={!!a.ozel && Object.keys(a.ozel).length > 0}>
      <summary>Her vakit için ayrı ses seç</summary>
      {VAKIT_ADLARI.filter(v => a.vakitler.includes(v)).map(v => {
        const secili = a.ozel?.[v] ?? '*'
        return <div className="row vs-satir" key={v}><b>{v}</b>
          <select value={secili} onChange={e => { const o = { ...(a.ozel || {}) }; if (e.target.value === '*') delete o[v]; else o[v] = e.target.value; setA({ ...a, ozel: o }) }}>
            <option value="*">Genel ses ({(SESLER.find(x => x[0] === vakitSesi({ ...a, ozel: {} }, v)) || ['', ''])[1].split(' (')[0]})</option>
            {SESLER.filter(([s]) => vakteUygun(v, s)).map(([s, ad]) => <option key={s} value={s}>{ad}</option>)}
          </select>
          {vakitSesi(a, v) && <button onClick={() => sesCal(vakitSesi(a, v))} aria-label={v + ' sesini dinle'}>▶</button>}
        </div>
      })}
      <p className="muted" style={{ margin: 0 }}><small>Güneş namaz vakti olmadığı için ezan seçilemez. Sabah ezanı (<i>es-salâtü hayrun mine'n-nevm</i> cümlesini içerdiği için) yalnız İmsak'ta, diğer tam ezanlar ise İmsak dışındaki vakitlerde seçilebilir.</small></p>
    </details>
    <button onClick={() => denemeUyari(a.ses)}>Deneme uyarısı</button>
    <p className="muted" style={{ marginBottom: 0 }}><small>“Makamlı ezan” seçiliyse her vakit kendi makamıyla okunur: sabah Saba, öğle Uşşak, ikindi Rast, akşam Segâh, yatsı Hicaz. Okuyucular ve kaynaklar sayfa altında; ney ve zil sesleri bu uygulamaya özel hazırlanmıştır. Bildirimi kaydırıp kapatınca ezan susar. {yerel
      ? 'Android uygulamasında uyarılar, uygulama kapalıyken de seçtiğiniz sesle gelir (önümüzdeki 7 gün planlanır; uygulamayı haftada bir açmanız yeterli). Telefon “pil tasarrufu” ayarı uygulamayı kısıtlıyorsa uyarı gecikebilir.'
      : <>Web sürümünde uyarı yalnızca uygulama açıkken sesli gelir. <b>Kapalıyken de sesli uyarı için <a href={APK_URL}>Android uygulamasını indirin</a>.</b></>} Vakit için tek dayanak olarak kullanmayınız.</small></p>
  </div>
}
