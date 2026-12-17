import { useEffect, useRef, useState } from 'react'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { Loading, Page, Tabs } from '../lib/ui'
import { KARILER, KELIME_KARI, zamanlar } from '../lib/audio'
import { ADIM, benzerlik, hafizEzgisi, midi, mikrofonBaslat, type Ezgi as EzgiT } from '../lib/perde'
import { EzgiCizim, type SenNokta } from '../lib/EzgiCizim'

const KAYNAK = <>Kıraat sesleri: <a href="https://everyayah.com" target="_blank">EveryAyah.com</a>. Kelime zamanlaması: <a href="https://github.com/cpfair/quran-align" target="_blank">quran-align</a> (CC BY 4.0). Ezgi çizgisi ve işaretler (yükselt, alçalt, uzat, dalgalandır, nefes), hafızın sesinin perdesinden (YIN yöntemiyle) cihazınızda otomatik hesaplanır; yaklaşık bir rehberdir. Tecvid ve mahreç doğruluğunu ölçmez; okuyuşunuzu bir hocaya dinletiniz. Mikrofon sesiniz kaydedilmez, hiçbir yere gönderilmez.</>

type Mod = 'dinle' | 'birlikte' | 'sessiz'

export default function Ezgi() {
  const [q, setQ] = useState<Sure[] | null>(null)
  useEffect(() => { loadQuran().then(setQ).catch(() => {}) }, [])
  const [s, setS] = useLocal('ezgiSure', 1)
  const [a, setA] = useLocal('ezgiAyet', 1)
  const [kari, setKari] = useLocal('ezgiKari', 'Husary_128kbps')
  const [hiz, setHiz] = useLocal('ezgiHiz', 1)
  const [mod, setMod] = useLocal<Mod>('ezgiMod', 'dinle')
  const [ayetTekrar, setAyetTekrar] = useState(false)
  const [ezgi, setEzgi] = useState<EzgiT | null>(null)
  const [suraZaman, setSureZaman] = useState<number[][] | null>(null)
  const [hata, setHata] = useState('')
  const [calis, setCalis] = useState(false)
  const [geriBildirim, setGeriBildirim] = useState('')
  const [puanlar, setPuanlar] = useState<Record<number, number>>({})
  const [mikHata, setMikHata] = useState('')
  const ses = useRef<HTMLAudioElement | null>(null)
  const sen = useRef<SenNokta[]>([])
  const mikDur = useRef<(() => void) | null>(null)
  const kayma = useRef<{ sen: number[]; kay: number; ham: number[] }>({ sen: [], kay: 0, ham: [] })
  const st = useRef({ a, calis, ayetTekrar, mod, ezgi: null as EzgiT | null, s, kari })
  st.current = { a, calis, ayetTekrar, mod, ezgi, s, kari }

  const su = q?.[s - 1]
  const toplam = su?.v.length ?? 0
  const kelimeler = su?.v[a - 1]?.[0].split(' ') ?? []
  const zamanA = suraZaman?.[a - 1]
  const zaman = zamanA && zamanA.length / 2 === kelimeler.length ? zamanA : null

  // ezgiyi yükle (ve bir sonrakini önceden hazırla)
  useEffect(() => {
    if (!su) return
    let iptal = false
    setEzgi(null); setHata('')
    hafizEzgisi(kari, s, a).then(e => { if (iptal) return; setEzgi(e); if (a < toplam) hafizEzgisi(kari, s, a + 1).catch(() => {}) })
      .catch(e => { if (!iptal) { setHata((e as Error).message === 'CORS' ? 'Hafız sesi alınamadı. İnternet bağlantınızı kontrol edin.' : (e as Error).message); setCalis(false) } })
    return () => { iptal = true }
  }, [kari, s, a, su]) // eslint-disable-line
  useEffect(() => { setSureZaman(null); if (KELIME_KARI.includes(kari)) zamanlar(kari, s).then(setSureZaman) }, [kari, s])

  // ayet hazır olunca ve çalma açıksa başlat
  useEffect(() => {
    if (!ezgi || !calis) return
    const x = ses.current ?? (ses.current = new Audio())
    if (x.src !== ezgi.url) { x.src = ezgi.url; sen.current = [] }
    x.playbackRate = hiz; (x as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true
    x.muted = mod === 'sessiz'
    x.onended = () => {
      const c = st.current
      if (c.mod !== 'dinle' && c.ezgi) ayetPuanla(c.a, c.ezgi)
      if (c.ayetTekrar) { sen.current = []; x.currentTime = 0; x.play().catch(() => {}); return }
      if (c.a < toplam) setA(c.a + 1)
      else { setCalis(false); mikKapat() }
    }
    x.play().catch(() => { setCalis(false); setHata('Ses başlatılamadı; ▶ düğmesine tekrar dokunun.') })
  }, [ezgi, calis]) // eslint-disable-line
  useEffect(() => { if (ses.current) ses.current.playbackRate = hiz }, [hiz])
  useEffect(() => { if (ses.current) ses.current.muted = mod === 'sessiz' }, [mod])
  useEffect(() => () => { ses.current?.pause(); mikDur.current?.() }, [])
  useEffect(() => { ses.current?.pause(); setCalis(false); mikKapat() }, [kari, s]) // eslint-disable-line

  const ayetPuanla = (ayet: number, e: EzgiT) => {
    const dizi = Array<number>(e.st.length).fill(NaN)
    for (const p of sen.current) { const i = Math.round(p.t / ADIM); if (i >= 0 && i < dizi.length) dizi[i] = p.m }
    if (dizi.filter(v => !isNaN(v)).length < 20) return
    setPuanlar(p => ({ ...p, [ayet]: benzerlik(e.st, dizi) }))
  }

  const mikKapat = () => { mikDur.current?.(); mikDur.current = null; setGeriBildirim('') }
  const mikAc = async () => {
    if (mikDur.current) return true
    setMikHata('')
    try {
      mikDur.current = await mikrofonBaslat(hz => {
        const x = ses.current, e = st.current.ezgi
        if (!x || x.paused || !e) return
        // son 5 ölçümün ortancası: tek tük hatalı sıçramaları bastırır
        const son = kayma.current.ham; son.push(midi(hz)); if (son.length > 5) son.shift()
        const gecerli = son.filter(v => !isNaN(v)).sort((p, q) => p - q)
        const m = gecerli.length >= 3 ? gecerli[gecerli.length >> 1] : NaN, t = x.currentTime
        const k = kayma.current
        if (!isNaN(m)) {
          // kullanıcının ses yüksekliğini hafızınkine taşı (kadın/erkek/çocuk farkı)
          k.sen.push(m); if (k.sen.length > 600) k.sen.shift()
          if (k.sen.length % 25 === 0) {
            const ort = (v: number[]) => { const y = v.filter(z => !isNaN(z)).sort((p, q) => p - q); return y[y.length >> 1] }
            k.kay = ort(e.st) - ort(k.sen)
          }
        }
        sen.current.push({ t, m: m + k.kay })
      })
      return true
    } catch (er) {
      setMikHata((er as Error).name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Telefon ayarlarından bu uygulamaya mikrofon izni verip tekrar deneyin.' : 'Mikrofon açılamadı: ' + (er as Error).message)
      return false
    }
  }

  // canlı geri bildirim
  useEffect(() => {
    if (!calis || mod === 'dinle') return
    const id = setInterval(() => {
      const x = ses.current, e = st.current.ezgi
      if (!x || !e) return
      const t = x.currentTime, hm = e.st[Math.round(t / ADIM)]
      const son = sen.current.filter(p => p.t > t - 0.25 && !isNaN(p.m))
      if (isNaN(hm)) { setGeriBildirim(''); return }
      if (!son.length) { setGeriBildirim('🎤 Sizi duyamıyorum'); return }
      const fark = son.reduce((s2, p) => s2 + p.m, 0) / son.length - hm
      setGeriBildirim(fark > 1.2 ? '▼ Biraz alçaltın' : fark < -1.2 ? '▲ Biraz yükseltin' : '✓ Ezgi uyuyor')
    }, 200)
    return () => clearInterval(id)
  }, [calis, mod])

  const oynat = async () => {
    if (calis) { ses.current?.pause(); setCalis(false); mikKapat(); return }
    if (mod !== 'dinle' && !(await mikAc())) return
    setHata(''); sen.current = []; setCalis(true)
    if (ses.current && ezgi && ses.current.src === ezgi.url && ses.current.currentTime > 0 && !ses.current.ended) ses.current.play().catch(() => {})
  }
  const git = (y: number) => { ses.current?.pause(); if (ses.current) ses.current.currentTime = 0; sen.current = []; setA(Math.max(1, Math.min(toplam, y))) }

  if (!q || !su) return <Loading />
  const puanListe = Object.entries(puanlar)
  return <Page title="Kıraat Ezgisi" source={KAYNAK}>
    <p className="muted" style={{ marginTop: 0 }}>Hafızın sesinin frekansını (perdesini) nota çizgileri üzerinde dalga olarak görün: nerede yükseldiğini, alçaldığını, uzattığını ve dalgalandırdığını takip edin; sonra kendi sesinizle aynı ezgiyi tutturmaya çalışın.</p>
    <div className="card">
      <div className="row">
        <select value={s} onChange={e => { setS(+e.target.value); setA(1); setPuanlar({}) }}>{q.map(x => <option key={x.i} value={x.i}>{x.i}. {x.t}</option>)}</select>
        <label>Ayet <select value={a} onChange={e => git(+e.target.value)}>{su.v.map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
        <label>Hafız <select value={kari} onChange={e => setKari(e.target.value)}>{KARILER.map(([k, ad]) => <option key={k} value={k}>{ad}{KELIME_KARI.includes(k) ? '' : ' (kelimesiz)'}</option>)}</select></label>
        <label>Hız <select value={hiz} onChange={e => setHiz(+e.target.value)}>{[0.5, 0.75, 1].map(h => <option key={h} value={h}>{h === 1 ? 'Normal' : '×' + h}</option>)}</select></label>
      </div>
      <Tabs tabs={[['dinle', '🎧 Dinle ve izle'], ['birlikte', '🎤 Hafızla birlikte oku'], ['sessiz', '🎤 Hafız sessiz, siz okuyun']]} value={mod} onChange={m => { setMod(m); if (m === 'dinle') mikKapat() }} />
      {mod === 'birlikte' && <p className="muted" style={{ margin: '.3rem 0 0' }}>Hafızın sesi mikrofona karışmasın diye <b>kulaklık takın</b>. Hafızla aynı anda okuyun; turuncu çizgi sizin sesiniz.</p>}
      {mod === 'sessiz' && <p className="muted" style={{ margin: '.3rem 0 0' }}>Hafızın sesi kapalı, çizgi ve kelimeler hafızın temposunda akar. Çizgiyi takip ederek siz okuyun.</p>}
    </div>

    <div className="ezgi-panel">
      <div className="ezgi-ust">
        <b>{su.t} {s}:{a}</b>
        {geriBildirim && <span className={'ezgi-gb' + (geriBildirim.startsWith('✓') ? ' iyi' : '')}>{geriBildirim}</span>}
      </div>
      <EzgiCizim ezgi={ezgi} kelimeler={zaman ? kelimeler : []} zaman={zaman} simdi={() => ses.current?.currentTime ?? 0} canli={calis} sen={mod === 'dinle' ? undefined : sen} />
      <div className="ezgi-dugmeler">
        <button onClick={() => git(a - 1)} disabled={a <= 1} title="Önceki ayet">⏮</button>
        <button className="pri ezgi-oynat" onClick={oynat}>{calis ? '⏸ Durdur' : mod === 'dinle' ? '▶ Sureyi dinle' : '▶ Başla'}</button>
        <button onClick={() => git(a + 1)} disabled={a >= toplam} title="Sonraki ayet">⏭</button>
        <label className="ezgi-tekrar"><input type="checkbox" checked={ayetTekrar} onChange={e => setAyetTekrar(e.target.checked)} /> Bu ayeti tekrarla</label>
      </div>
      {!calis && ezgi && <p className="ezgi-ipucu">Durdurulmuşken çizgiyi parmağınızla kaydırarak ayetin tamamına bakabilirsiniz.</p>}
    </div>
    {hata && <p style={{ color: '#c64b4b' }}>{hata}</p>}
    {mikHata && <p style={{ color: '#c64b4b' }}>{mikHata}</p>}
    {!zaman && ezgi && <p className="muted" style={{ fontSize: '.85em' }}>Bu hafız veya ayet için kelime zamanlaması yok; çizgi kelimesiz gösteriliyor.</p>}

    {puanListe.length > 0 && <div className="card">
      <b>Ezgi benzerliğiniz</b>
      <div className="ezgi-puanlar">{puanListe.map(([ay, p]) => <span key={ay} className={'ezgi-puan-rozet' + (p >= 70 ? ' iyi' : p >= 45 ? ' orta' : '')}>{ay}. ayet: %{p}</span>)}</div>
      <small className="muted">Puan, sesinizin yükselip alçalma şeklinin hafızınkine benzerliğidir; tecvid ve mahreç doğruluğunu ölçmez.</small>
    </div>}

    <div className="ar ar-box">{su.v[a - 1][0]} <span style={{ color: 'var(--gold)', fontSize: '.8em' }}>﴿{a}﴾</span></div>

    <div className="card ezgi-lejant2">
      <b>Çizgideki işaretler</b>
      <div><span style={{ color: '#d08a10' }}>↑ yükselt</span> sesi inceltin (perdeyi çıkarın) · <span style={{ color: '#1d8fb3' }}>↓ alçalt</span> sesi kalınlaştırın · <span style={{ color: '#3c9a36' }}>━ uzat</span> sesi aynı perdede tutarak uzatın · <span style={{ color: '#8a4fc8' }}>〰 dalgalandır</span> sesi inip çıkararak titretin · <span>⏸ nefes</span> hafız burada durup nefes alıyor · <span style={{ color: '#b88a00' }}>▲ en yüksek</span> ayetin en tiz noktası</div>
      <small className="muted">Soldaki yazılar nota adı ve frekansıdır (Hz). Çizgi sağdan sola akar; sarı dikey çizgi şu an okunan yerdir, solunda sıradaki kısım görünür. Kesik soluk çizgiler, hafızın sesinin kısa süre kesildiği yerleri birleştirir.</small>
    </div>
    <details className="card"><summary><b>Nasıl kullanılır?</b></summary>
      <ol>
        <li><b>Dinle ve izle:</b> Sureyi seçip “Sureyi dinle”ye basın; ayetler sırayla çalar, çizgi ve kelimeler akar. Zor yerlerde hızı düşürün, “Bu ayeti tekrarla”yı açın.</li>
        <li><b>Hafızla birlikte oku:</b> Kulaklık takıp hafızla aynı anda okuyun. Turuncu çizginiz hafızın çizgisinin üstünde olmalı; üstteki yazı “biraz yükseltin/alçaltın” diye yol gösterir.</li>
        <li><b>Hafız sessiz:</b> Hafızın sesi kapanır, çizgi yine akar; ezberinizden ve çizgiden takip ederek okuyun.</li>
        <li>Herkesin ses yüksekliği farklı olduğu için çizginiz otomatik olarak hafızın ses aralığına taşınır; önemli olan inişlerin ve çıkışların şeklidir.</li>
      </ol>
    </details>
  </Page>
}
