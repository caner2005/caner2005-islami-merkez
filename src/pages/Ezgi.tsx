import { useEffect, useMemo, useRef, useState } from 'react'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { Loading, Page } from '../lib/ui'
import { KARILER, KELIME_KARI, sesUrl, zamanlar } from '../lib/audio'
import { yerelSes } from '../lib/indir'
import { ADIM, benzerlik, hafizEzgisi, mikrofonBaslat, ortala, semiton, temizle, type Ezgi as EzgiT } from '../lib/perde'

const KAYNAK = <>Kıraat sesleri: <a href="https://everyayah.com" target="_blank">EveryAyah.com</a>. Kelime zamanlaması: <a href="https://github.com/cpfair/quran-align" target="_blank">quran-align</a> (CC BY 4.0). Ezgi çizgisi, sesin perdesinden (YIN yöntemiyle) cihazınızda otomatik hesaplanır; yaklaşık bir gösterimdir. Bu araç yalnızca sesin yükselip alçalmasını gösterir; tecvid ve mahreç doğruluğunu ölçmez, bunun için bir hocaya okuyunuz. Mikrofon sesiniz kaydedilmez, hiçbir yere gönderilmez.</>

const RENK_HAFIZ = '#0f6b4a', RENK_SEN = '#c0562a'

type Cizim = { ezgi: EzgiT; kelimeler: string[]; zaman: number[] | null; an: number; sen: number[] | null; senCanli: boolean }

function ciz(cv: HTMLCanvasElement, c: Cizim) {
  const dpr = window.devicePixelRatio || 1
  const H = 230, pad = 18
  const pps = Math.max(40, Math.min(140, 28000 / (c.ezgi.sure * dpr)))  // saniye başına piksel
  const W = Math.max(cv.parentElement!.clientWidth, Math.ceil(c.ezgi.sure * pps + 2 * pad))
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.style.width = W + 'px' }
  cv.height = H * dpr; cv.style.height = H + 'px'
  const g = cv.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  // Arapça okuma yönü: zaman sağdan sola akar
  const x = (t: number) => W - pad - t * pps
  const ust = 46, alt = H - 16, orta = (ust + alt) / 2
  const hepsi = c.ezgi.st.filter(v => !isNaN(v)).concat((c.sen || []).filter(v => !isNaN(v)))
  const aralik = Math.max(6, ...hepsi.map(v => Math.abs(v))) + 1
  const y = (st: number) => orta - st / aralik * (alt - ust) / 2
  // yatay kılavuz
  g.strokeStyle = '#e4ebe7'; g.lineWidth = 1
  for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(0, orta + k * (alt - ust) / 4); g.lineTo(W, orta + k * (alt - ust) / 4); g.stroke() }
  // kelime sınırları ve kelimeler
  if (c.zaman) {
    g.font = '22px Hamdullah, "Traditional Arabic", serif'; g.textAlign = 'center'; g.textBaseline = 'top'
    for (let j = 0; j < c.kelimeler.length; j++) {
      const b = c.zaman[2 * j], e = c.zaman[2 * j + 1] || c.zaman[2 * j + 2] || b + 400
      if (b == null) continue
      const okunan = c.an * 1000 >= b && c.an * 1000 < e
      g.fillStyle = okunan ? '#f6ecd2' : j % 2 ? '#f7faf8' : '#ffffff'
      g.fillRect(x(e / 1000), ust - 4, x(b / 1000) - x(e / 1000), alt - ust + 8)
      g.fillStyle = okunan ? '#9a6b12' : '#1d2a24'
      g.fillText(c.kelimeler[j], (x(b / 1000) + x(e / 1000)) / 2, 6)
    }
  }
  const cizgi = (st: number[], renk: string, kalin: number, kesik = false) => {
    g.strokeStyle = renk; g.lineWidth = kalin; g.lineJoin = 'round'; g.setLineDash(kesik ? [5, 4] : [])
    g.beginPath(); let acik = false
    st.forEach((v, i) => {
      if (isNaN(v)) { acik = false; return }
      const px = x(i * ADIM), py = y(v)
      if (acik) g.lineTo(px, py); else { g.moveTo(px, py); acik = true }
    })
    g.stroke(); g.setLineDash([])
  }
  cizgi(c.ezgi.st, RENK_HAFIZ, 3)
  if (c.sen) cizgi(c.sen, RENK_SEN, 2.5, c.senCanli)
  // oynatma işareti
  if (c.an > 0) {
    g.strokeStyle = '#b8892d'; g.lineWidth = 2
    g.beginPath(); g.moveTo(x(c.an), ust - 6); g.lineTo(x(c.an), alt + 6); g.stroke()
  }
  return x(c.an)
}

/** Her kelimenin ezgisi: bir önceki kelimeye göre yükseliyor mu, alçalıyor mu? */
function kelimeYonleri(st: number[], zaman: number[], n: number) {
  const ort = (b: number, e: number) => {
    const v = st.slice(Math.floor(b / 1000 / ADIM), Math.ceil(e / 1000 / ADIM)).filter(t => !isNaN(t))
    return v.length ? v.reduce((s, t) => s + t, 0) / v.length : NaN
  }
  const r: { ort: number; ic: number }[] = []
  for (let j = 0; j < n; j++) {
    const b = zaman[2 * j], e = zaman[2 * j + 1] || zaman[2 * j + 2] || b + 400
    const v = st.slice(Math.floor(b / 1000 / ADIM), Math.ceil(e / 1000 / ADIM)).filter(t => !isNaN(t))
    const yarim = v.length >> 1
    const ic = v.length > 3 ? (v.slice(yarim).reduce((s, t) => s + t, 0) / (v.length - yarim)) - (v.slice(0, yarim).reduce((s, t) => s + t, 0) / yarim) : 0
    r.push({ ort: ort(b, e), ic })
  }
  return r
}
const yonIsareti = (d: number) => isNaN(d) ? '·' : d > 1.2 ? '↗' : d < -1.2 ? '↘' : '→'

export default function Ezgi() {
  const [q, setQ] = useState<Sure[] | null>(null)
  useEffect(() => { loadQuran().then(setQ).catch(() => {}) }, [])
  const [s, setS] = useLocal('ezgiSure', 1)
  const [a, setA] = useLocal('ezgiAyet', 2)
  const [kari, setKari] = useLocal('ezgiKari', 'Husary_128kbps')
  const [hiz, setHiz] = useLocal('ezgiHiz', 1)
  const [dongu, setDongu] = useState(false)
  const [ezgi, setEzgi] = useState<EzgiT | null>(null)
  const [zaman, setZaman] = useState<number[] | null>(null)
  const [hata, setHata] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [calis, setCalis] = useState(false)
  const [an, setAn] = useState(0)
  const [sen, setSen] = useState<number[] | null>(null)
  const [senCanli, setSenCanli] = useState(false)
  const [puan, setPuan] = useState<number | null>(null)
  const [mikHata, setMikHata] = useState('')
  const cv = useRef<HTMLCanvasElement>(null)
  const kutu = useRef<HTMLDivElement>(null)
  const ses = useRef<HTMLAudioElement | null>(null)
  const mikDur = useRef<(() => void) | null>(null)

  const su = q?.[s - 1]
  const kelimeler = useMemo(() => su?.v[a - 1]?.[0].split(' ') ?? [], [su, a])

  // ezgiyi ve kelime zamanlarını yükle
  useEffect(() => {
    if (!su) return
    let iptal = false
    setEzgi(null); setZaman(null); setHata(''); setSen(null); setPuan(null); setAn(0); setYukleniyor(true)
    hafizEzgisi(kari, s, a).then(e => { if (!iptal) setEzgi(e) })
      .catch(e => { if (!iptal) setHata((e as Error).message === 'CORS' ? 'Hafız sesi incelenemedi. İnternet bağlantınızı kontrol edin; sorun sürerse ses kaynağı bu incelemeye izin vermiyor olabilir.' : (e as Error).message) })
      .finally(() => { if (!iptal) setYukleniyor(false) })
    if (KELIME_KARI.includes(kari)) zamanlar(kari, s).then(z => { const t = z?.[a - 1]; if (!iptal) setZaman(t && t.length / 2 === kelimeler.length ? t : null) })
    return () => { iptal = true }
  }, [kari, s, a, su]) // eslint-disable-line

  // çizim
  useEffect(() => {
    if (!ezgi || !cv.current) return
    const px = ciz(cv.current, { ezgi, kelimeler, zaman, an, sen, senCanli })
    const k = kutu.current
    if (k && (calis || senCanli) && an > 0) {
      const sol = k.scrollLeft, gen = k.clientWidth
      if (px < sol + 40 || px > sol + gen - 40) k.scrollLeft = px - gen / 2
    }
  }, [ezgi, kelimeler, zaman, an, sen, senCanli, calis])
  useEffect(() => { if (ezgi && kutu.current) kutu.current.scrollLeft = kutu.current.scrollWidth }, [ezgi])

  // oynatma
  const durdur = () => { ses.current?.pause(); setCalis(false) }
  useEffect(() => () => { ses.current?.pause(); mikDur.current?.() }, [])
  useEffect(() => { durdur(); setAn(0) }, [kari, s, a]) // eslint-disable-line
  const dinle = async () => {
    if (calis) return durdur()
    mikDur.current?.(); mikDur.current = null; setSenCanli(false)
    const url = sesUrl(kari, s, a)
    const x = ses.current ?? (ses.current = new Audio())
    x.src = (await yerelSes(url)) || url
    x.playbackRate = hiz; (x as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true
    x.onended = () => { if (dongu) { x.currentTime = 0; x.play().catch(() => {}) } else { setCalis(false); setAn(0) } }
    x.play().then(() => {
      setCalis(true)
      const adim = () => { if (!x.paused) { setAn(x.currentTime); requestAnimationFrame(adim) } }
      requestAnimationFrame(adim)
    }).catch(() => setHata('Ses çalınamadı. İnternet bağlantınızı kontrol edin.'))
  }
  useEffect(() => { if (ses.current) ses.current.playbackRate = hiz }, [hiz])

  // kendin oku (mikrofon)
  const senOku = async () => {
    if (mikDur.current) { bitir(); return }
    durdur(); setMikHata(''); setPuan(null)
    const hz: number[] = []
    const t0 = performance.now()
    try {
      mikDur.current = await mikrofonBaslat(h => {
        hz.push(h)
        const t = (performance.now() - t0) / 1000
        setAn(t)
        if (hz.length % 3 === 0) setSen(ortala(temizle(semiton(hz))))
        if (ezgi && t > ezgi.sure * 1.6 + 3) bitir()
      })
      setSenCanli(true); setSen([])
      sonHz.current = hz
    } catch (e) {
      setMikHata((e as Error).name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Telefon ayarlarından bu uygulamaya mikrofon izni verip tekrar deneyin.' : 'Mikrofon açılamadı: ' + (e as Error).message)
    }
  }
  const sonHz = useRef<number[]>([])
  const bitir = () => {
    mikDur.current?.(); mikDur.current = null
    setSenCanli(false); setAn(0)
    if (!ezgi) return
    const st = ortala(temizle(semiton(sonHz.current)))
    // sesli kısmı hafızın sesli kısmına göre zaman olarak eşle (çizimde üst üste gelsin)
    const ilk = (v: number[]) => v.findIndex(t => !isNaN(t))
    const son = (v: number[]) => v.length - 1 - [...v].reverse().findIndex(t => !isNaN(t))
    const a0 = ilk(st), a1 = son(st), h0 = ilk(ezgi.st), h1 = son(ezgi.st)
    if (a0 < 0 || a1 - a0 < 10) { setSen(null); setMikHata('Ses algılanamadı. Telefonu ağzınıza yaklaştırıp sesli okuyun.'); return }
    const p = st.slice(a0, a1 + 1), n = h1 - h0 + 1
    const es = Array<number>(ezgi.st.length).fill(NaN)
    for (let i = 0; i < n; i++) es[h0 + i] = p[Math.min(p.length - 1, Math.round(i * (p.length - 1) / Math.max(1, n - 1)))]
    setSen(es)
    setPuan(benzerlik(ezgi.st, st))
  }

  if (!q || !su) return <Loading />
  const yonler = ezgi && zaman ? kelimeYonleri(ezgi.st, zaman, kelimeler.length) : null
  return <Page title="Kıraat Ezgisi" source={KAYNAK}>
    <p className="muted" style={{ marginTop: 0 }}>Hafızın sesinin nerede yükselip nerede alçaldığını çizgi olarak görün, dinlerken takip edin, sonra kendiniz okuyup ezginizi hafızınkiyle karşılaştırın.</p>
    <div className="card">
      <div className="row">
        <select value={s} onChange={e => { setS(+e.target.value); setA(1) }}>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t}</option>)}</select>
        <label>Ayet <select value={a} onChange={e => setA(+e.target.value)}>{su.v.map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
        <button onClick={() => setA(Math.max(1, a - 1))} disabled={a <= 1}>‹</button>
        <button onClick={() => setA(Math.min(su.v.length, a + 1))} disabled={a >= su.v.length}>›</button>
      </div>
      <div className="row">
        <label>Hafız <select value={kari} onChange={e => setKari(e.target.value)}>{KARILER.map(([k, ad]) => <option key={k} value={k}>{ad}{KELIME_KARI.includes(k) ? '' : ' (kelimeler gösterilmez)'}</option>)}</select></label>
        <label>Hız <select value={hiz} onChange={e => setHiz(+e.target.value)}>{[0.5, 0.75, 1].map(h => <option key={h} value={h}>{h === 1 ? 'Normal' : '×' + h}</option>)}</select></label>
        <label><input type="checkbox" checked={dongu} onChange={e => setDongu(e.target.checked)} /> Tekrar tekrar çal</label>
      </div>
    </div>

    <div className="card ezgi-kart">
      {yukleniyor && <p className="muted">Hafızın sesi inceleniyor…</p>}
      {hata && <p style={{ color: '#c64b4b' }}>{hata}</p>}
      {ezgi && <>
        <div className="ezgi-lejant"><span style={{ background: RENK_HAFIZ }} /> Hafız {sen && <><span style={{ background: RENK_SEN }} /> Siz</>}<small className="muted"> · Çizgi yukarı çıktıkça ses incelir (yükselir), aşağı indikçe kalınlaşır (alçalır).</small></div>
        <div className="ezgi-kutu" ref={kutu}><canvas ref={cv} /></div>
        {!zaman && <p className="muted" style={{ fontSize: '.85em' }}>Bu hafız veya ayet için kelime zamanlaması yok; çizgi kelimesiz gösteriliyor.</p>}
        <div className="row" style={{ marginTop: '.6rem' }}>
          <button className="pri" onClick={dinle} disabled={senCanli}>{calis ? '⏸ Durdur' : '▶ Hafızı dinle'}</button>
          <button onClick={senOku} className={senCanli ? 'pri' : ''}>{senCanli ? '⏹ Bitir' : '🎤 Siz okuyun'}</button>
          {sen && !senCanli && <button onClick={() => { setSen(null); setPuan(null) }}>Çizginizi temizle</button>}
        </div>
        {senCanli && <p className="muted">Okumaya başlayın. Bitince “Bitir”e dokunun. Sesiniz kaydedilmez; yalnızca anlık perdesi ölçülür.</p>}
        {mikHata && <p style={{ color: '#c64b4b' }}>{mikHata}</p>}
        {puan != null && <div className="ezgi-puan">
          <b>Ezgi benzerliği: %{puan}</b>
          <small className="muted"> — {puan >= 75 ? 'Ezginiz hafızınkine çok yakın.' : puan >= 50 ? 'Genel inişler ve çıkışlar benziyor; kelime kelime karşılaştırıp tekrar deneyin.' : 'İnişler ve çıkışlar farklı. Önce birkaç kez dinleyip sonra tekrar deneyin.'} Bu puan yalnızca sesin yükselip alçalma şeklini karşılaştırır; tecvid ve mahreç doğruluğunu ölçmez.</small>
        </div>}
      </>}
      <div className="ar ar-box" style={{ marginTop: '.6rem' }}>{su.v[a - 1][0]}</div>
      {yonler && <div className="ezgi-kelimeler" dir="rtl">{kelimeler.map((w, j) => {
        const fark = j ? yonler[j].ort - yonler[j - 1].ort : NaN
        return <span key={j} className="ezgi-kelime"><span className="ar-k">{w}</span><small title="Önceki kelimeye göre">{yonIsareti(fark)}</small></span>
      })}</div>}
      {yonler && <p className="muted" style={{ fontSize: '.85em' }}>Kelimelerin altındaki oklar, sesin bir önceki kelimeye göre yükseldiğini (↗), alçaldığını (↘) veya aynı kaldığını (→) gösterir.</p>}
    </div>

    <details className="card"><summary><b>Nasıl kullanılır?</b></summary>
      <ol>
        <li>Sure ve ayet seçin. Çizgi, Arapça okuma yönüne uygun olarak <b>sağdan sola</b> ilerler.</li>
        <li>“Hafızı dinle” ile dinlerken çizgideki işareti ve okunan kelimeyi takip edin. Zor yerlerde hızı düşürüp “Tekrar tekrar çal”ı açın.</li>
        <li>“Siz okuyun” ile aynı ayeti okuyun; turuncu çizgi sizin ezginizdir. Herkesin ses yüksekliği farklı olduğu için çizgiler kendi ortalamasına göre hizalanır; önemli olan inişlerin ve çıkışların şeklidir.</li>
        <li>Kulaklık kullanmanız ve sessiz bir ortamda okumanız ölçümü iyileştirir.</li>
      </ol>
    </details>
  </Page>
}
