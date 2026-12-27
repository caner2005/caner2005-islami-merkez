import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, Download, ImagePlus, Share2, Shuffle, X } from 'lucide-react'
import { loadQuran } from '../lib/data'
import { getLS, normTr, setLS, useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { GRUPLAR, SABLONLAR, YENI_SAYI } from '../lib/tasarimSablon'
import { LOGO_RENK, LOGO_YER, logoHazirla, logoOku, type LogoRenk, type LogoYer } from '../lib/tasarimLogo'
import { tasarimCiz } from '../lib/tasarimCiz'
import { AR_YAZI, TR_YAZI, arTip, trTip, yaziYukle, type ArYazi, type TrYazi } from '../lib/yaziTipleri'
import { AYET, HADIS, baskasi, bugunun, icerikler, type Icerik, type Tur } from '../lib/paylasim'
import { dosyaKaydet } from '../lib/dosya'

type Bicim = 'kare' | 'dik' | 'hikaye' | 'yatay'
const BICIM: Record<Bicim, { ad: string; ac: string; boy: [number, number] }> = { kare: { ad: 'Kare', ac: '1:1', boy: [1080, 1080] }, dik: { ad: 'Dik', ac: '4:5', boy: [1080, 1350] }, hikaye: { ad: 'Hikâye', ac: '9:16', boy: [1080, 1920] }, yatay: { ad: 'Yatay', ac: '16:9', boy: [1200, 675] } }
const TURLER: [Tur, string][] = [['ayet', 'Ayet'], ['hadis', 'Hadis'], ['dua', 'Dua']]
const ILK_GOSTER = 12, LISTE_ADIM = 20
const grupta = (i: number, g: string) => g === 'Tümü' || (g === 'Yeni' ? i < YENI_SAYI : SABLONLAR[i].grup === g)

export default function Tasarim() {
  const [sp] = useSearchParams()
  const [tur0, setTur] = useLocal<Tur>('tsTur', 'ayet')
  const [turGecici, setTurGecici] = useState<Tur | null>(sp.get('h') ? 'hadis' : sp.get('d') ? 'dua' : sp.get('s') ? 'ayet' : null), tur = turGecici || tur0
  const [ar, setAr] = useState(''), [tr, setTr] = useState(sp.get('h') || ''), [src, setSrc] = useState(sp.get('src') || ''), [baslik, setBaslik] = useState(sp.get('h') ? HADIS : AYET)
  const [s, setS] = useState(Number(sp.get('s')) || 94), [a, setA] = useState(Number(sp.get('a')) || 6)
  const [liste, setListe] = useState<Record<Tur, Icerik[]> | null>(null), [secili, setSecili] = useState(''), [hata, setHata] = useState('')
  const [ara, setAra] = useState(''), [konu, setKonu] = useState(''), [adet, setAdet] = useState(LISTE_ADIM)
  const [temaAd, setTemaAd] = useLocal('tsTema3', SABLONLAR[0].ad), [bicim0, setBicim] = useLocal<Bicim>('tsBicim', 'dik')
  const bg = Math.max(0, SABLONLAR.findIndex(t => t.ad === temaAd)), bicim: Bicim = bicim0 in BICIM ? bicim0 : 'dik'
  const [fs, setFs] = useLocal('tsFs4', 70), [renk, setRenk] = useLocal('tsRenk2', ''), [hiza, setHiza] = useLocal<CanvasTextAlign>('tsHiza', 'center')
  const [yazi, setYazi] = useLocal<TrYazi>('tsYazi', 'klasik'), [arYazi, setArYazi] = useLocal<ArYazi>('tsArYazi', 'hamdullah'), [kalin, setKalin] = useLocal('tsKalin', false), [zemin, setZemin] = useLocal('tsZemin', true)
  const [img, setImg] = useState<HTMLImageElement | null>(null), [karart, setKarart] = useState(0.45)
  const [grup, setGrup] = useState('Tümü'), [hepsi, setHepsi] = useState(false)
  const [logoAcik, setLogoAcik] = useLocal('tsLogoAc', false), [logoYer, setLogoYer] = useLocal<LogoYer>('tsLogoYer', 'alt-orta'), [logoBoy, setLogoBoy] = useLocal('tsLogoBoy2', 9), [logoRenk, setLogoRenk] = useLocal<LogoRenk>('tsLogoRenk', 'asil'), [logoYazi, setLogoYazi] = useLocal('tsLogoYazi', ''), [logoSil, setLogoSil] = useLocal('tsLogoSil', true)
  const [logoUrl, setLogoUrl] = useState(() => getLS('tsLogo', '')), [logoImg, setLogoImg] = useState<{ img: HTMLCanvasElement; dolu: boolean } | null>(null), [logoHata, setLogoHata] = useState('')
  useEffect(() => {
    let iptal = false
    if (!logoUrl) { setLogoImg(null); return }
    logoHazirla(logoUrl, logoSil).then(x => { if (!iptal) setLogoImg(x) }, () => { if (!iptal) setLogoImg(null) })
    return () => { iptal = true }
  }, [logoUrl, logoSil])
  const logoKaydet = (u: string) => { setLogoUrl(u); try { setLS('tsLogo', u) } catch { setLogoHata('Logo bu görselde kullanılabilir, ama cihazda yer kalmadığı için saklanamadı.') } }
  const logoSec = async (f?: File) => { if (!f) return; setLogoHata(''); try { logoKaydet(await logoOku(f)); setLogoAcik(true) } catch (e) { setLogoHata((e as Error).message) } }
  const [kucuk, setKucuk] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null)
  const [onHazir, setOnHazir] = useState(0), [fontOk, setFontOk] = useState(0)
  useEffect(() => { yaziYukle([TR_YAZI.klasik, TR_YAZI.modern, AR_YAZI.hamdullah]).then(() => setOnHazir(1)) }, [])
  useEffect(() => {
    let iptal = false
    Promise.all([yaziYukle([trTip(yazi), arTip(arYazi), TR_YAZI.modern], kalin), yaziYukle([TR_YAZI.modern, TR_YAZI.sik], true)]).then(() => { if (!iptal) setFontOk(n => n + 1) })
    return () => { iptal = true }
  }, [yazi, arYazi, kalin])

  const koy = (x: Icerik) => { setAr(x.ar); setTr(x.tr); setSrc(x.src); setBaslik(x.baslik); setSecili(x.id); setHata('') }
  const ayetGetir = async (ss = s, aa = a) => {
    const q = await loadQuran(), v = q[ss - 1]?.v[aa - 1]
    if (!v) { setHata(`${ss}. surede ${aa}. ayet bulunamadı.`); return }
    koy({ id: `a${ss}:${aa}`, ad: '', konu: '', ar: v[0], tr: v[1], src: `${q[ss - 1].t} Suresi, ${aa}. ayet`, baslik: AYET })
  }
  useEffect(() => {
    icerikler().then(l => {
      setListe(l)
      if (sp.get('h')) return
      if (sp.get('s')) { ayetGetir(); return }
      koy(l.dua.find(x => x.id === sp.get('d')) || bugunun(l[tur]))
    }, () => setHata('Liste yüklenemedi. Metni aşağıdan kendiniz yazabilirsiniz.'))
  }, []) // eslint-disable-line
  const turSec = (t: Tur) => { setTur(t); setTurGecici(null); setAra(''); setKonu(''); setAdet(LISTE_ADIM); if (liste) koy(bugunun(liste[t])) }

  /** taslak: logo seçilmemişse yeri kesik çizgiyle gösterilir */
  const ciz = (tuval: HTMLCanvasElement, taslak: boolean) => { const [W, H] = BICIM[bicim].boy; return tasarimCiz(tuval, SABLONLAR[bg], W, H, { ar, tr, src, baslik, fs, renk, hiza, yazi, arYazi, kalin, img, karart, zemin, logo: logoAcik ? { img: logoImg?.img || null, yazi: logoYazi, yer: logoYer, boy: logoBoy / 100, renk: logoRenk, taslak: taslak || (!logoImg && !logoYazi.trim()), bos: !taslak } : undefined }) }
  /** İndirilecek ve paylaşılacak görsel: önizlemedeki kesik çizgili logo kutusu çizilmez */
  const cikti = () => { const c = cv.current!, t = document.createElement('canvas'); ciz(c, false); t.width = c.width; t.height = c.height; t.getContext('2d')!.drawImage(c, 0, 0); ciz(c, true); return t }
  useEffect(() => {
    setKucuk(ciz(cv.current!, true).kucuk)
  }, [ar, tr, src, baslik, bg, bicim, fs, renk, hiza, yazi, arYazi, kalin, img, karart, zemin, fontOk, logoAcik, logoImg, logoYazi, logoYer, logoBoy, logoRenk]) // eslint-disable-line

  const dosyaAdi = (t: string) => `${(src || baslik || 'gorsel').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase()}.${t}`
  const indir = (t: 'png' | 'jpeg') => cikti().toBlob(b => b && dosyaKaydet(dosyaAdi(t === 'png' ? 'png' : 'jpg'), b), 'image/' + t, .93)
  const paylas = () => cikti().toBlob(async b => {
    if (!b) return
    const f = new File([b], dosyaAdi('png'), { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: baslik }) } catch { /* vazgeçildi */ } }
    else dosyaKaydet(f.name, b)
  }, 'image/png')
  const resim = (f?: File) => { if (!f) return; const i = new Image(); i.onload = () => setImg(i); i.src = URL.createObjectURL(f) }
  const sablon = (i: number) => { if (SABLONLAR[i].hiza) setHiza(SABLONLAR[i].hiza!); else if (SABLONLAR[bg].hiza) setHiza('center'); setTemaAd(SABLONLAR[i].ad); setImg(null) }
  const gruptakiler = SABLONLAR.map((_, i) => i).filter(i => grupta(i, grup)), gorunen = hepsi ? gruptakiler : gruptakiler.slice(0, ILK_GOSTER)
  const turAd = tur === 'ayet' ? 'ayeti' : tur === 'hadis' ? 'hadisi' : 'duası'
  const tam = liste?.[tur] || [], konular = [...new Set(tam.map(x => x.konu))], n = normTr(ara.trim())
  const bulunan = tam.filter(x => (!konu || x.konu === konu) && (!n || normTr(`${x.ad} ${x.konu} ${x.tr} ${x.src}`).includes(n)))

  return <Page title="Ayet, Hadis ve Dua Tasarımcısı" source="Ayet mealleri Diyanet mealidir. Hadislerin Arapçası ve numarası uygulamadaki hadis kütüphanesinden alınmıştır; Türkçe anlamlar sadeleştirilmiştir. “Serbest” dualar ayet veya hadis değildir.">
    <div className="tasarim-duzen">
      <div className="tasarim-onizleme">
        <div className="bicim-sec" role="group" aria-label="Görselin biçimi">{(Object.keys(BICIM) as Bicim[]).map(b => <button key={b} type="button" className={bicim === b ? 'on' : ''} aria-pressed={bicim === b} onClick={() => setBicim(b)}><i style={{ aspectRatio: BICIM[b].boy.join('/') }} /><span>{BICIM[b].ad}</span><small>{BICIM[b].ac}</small></button>)}</div>
        <canvas ref={cv} className="tasarim-tuval" aria-label="Görsel önizlemesi" />
        {kucuk && <p className="note" style={{ marginTop: '.6rem' }}>Metin uzun olduğu için yazı küçüldü. <b>Dik</b> veya <b>Hikâye</b> biçimini seçin ya da metni kısaltın.</p>}
        <div className="row tasarim-indir"><button className="pri ikonlu" onClick={paylas}><Share2 size={17} /> Paylaş</button><button className="ikonlu" onClick={() => indir('png')}><Download size={17} /> PNG</button><button className="ikonlu" onClick={() => indir('jpeg')}><Download size={17} /> JPG</button></div>
      </div>
      <div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Ne paylaşacaksın?</h2>
          <div className="tur-sec" role="group" aria-label="İçerik türü">{TURLER.map(([t, ad]) => <button key={t} type="button" className={tur === t ? 'on' : ''} aria-pressed={tur === t} onClick={() => turSec(t)}>{ad}{liste && <small>{liste[t].length}</small>}</button>)}</div>
          <div className="ayar-iki"><button type="button" className="ikonlu" disabled={!liste} onClick={() => koy(bugunun(tam))}><CalendarDays size={17} /> Bugünün {turAd}</button><button type="button" className="ikonlu" disabled={!liste} onClick={() => koy(baskasi(konu ? tam.filter(x => x.konu === konu) : tam, secili) || tam[0])}><Shuffle size={17} /> Başka getir</button></div>
          {hata && <p className="note" role="alert">{hata}</p>}
          {tur === 'ayet' && <div className="row"><b>Ayet numarasıyla:</b><label>Sure <input type="number" min={1} max={114} value={s} onChange={e => setS(+e.target.value)} style={{ width: 70 }} /></label>
            <label>Ayet <input type="number" min={1} value={a} onChange={e => setA(+e.target.value)} style={{ width: 70 }} /></label><button onClick={() => ayetGetir()}>Getir</button></div>}
          <details className="icerik-ac"><summary>Listeden seç ({tam.length})</summary>
            <div className="icerik-ara"><input value={ara} onChange={e => { setAra(e.target.value); setAdet(LISTE_ADIM) }} placeholder="Kelime ara…" aria-label="Listede ara" /><select value={konu} onChange={e => { setKonu(e.target.value); setAdet(LISTE_ADIM) }} aria-label="Konu"><option value="">Tüm konular</option>{konular.map(k => <option key={k}>{k}</option>)}</select></div>
            <div className="icerik-liste">{bulunan.slice(0, adet).map(x => <button key={x.id} type="button" className={secili === x.id ? 'on' : ''} aria-pressed={secili === x.id} onClick={() => koy(x)}><b>{x.ad}</b>{x.ar !== '' && tur !== 'hadis' && <span>{x.tr}</span>}<small>{x.src || x.konu}</small></button>)}
              {!bulunan.length && <p className="muted">Bu aramada sonuç yok.</p>}
              {bulunan.length > adet && <button type="button" className="icerik-daha" onClick={() => setAdet(adet + LISTE_ADIM)}>Daha fazla göster ({bulunan.length - adet})</button>}</div>
          </details>
          <details className="icerik-ac"><summary>Metni düzenle veya kendin yaz</summary>
            <label>Üst başlık<input value={baslik} onChange={e => setBaslik(e.target.value)} placeholder="Boş bırakılırsa başlık konmaz" style={{ width: '100%' }} /></label>
            <label>Arapça metin<textarea dir="rtl" rows={2} value={ar} onChange={e => setAr(e.target.value)} style={{ width: '100%' }} /></label>
            <label>Türkçe metin<textarea rows={4} value={tr} onChange={e => setTr(e.target.value)} style={{ width: '100%' }} /></label>
            <label>Kaynak<input value={src} onChange={e => setSrc(e.target.value)} style={{ width: '100%' }} /></label>
          </details>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Şablon</h2>
          <div className="kaydir sablon-suz">{GRUPLAR.map(g => <button key={g} type="button" className={'chip' + (grup === g ? ' on' : '')} aria-pressed={grup === g} onClick={() => { setGrup(g); setHepsi(false) }}>{g}</button>)}</div>
          <div className="tema-izgara">{gorunen.map(i => <button key={SABLONLAR[i].ad} type="button" className={'tema-kutu' + (bg === i && !img ? ' sec' : '')} aria-pressed={bg === i && !img} onClick={() => sablon(i)}><TemaOnizleme i={i} hazir={onHazir} bicim={bicim} /><span>{SABLONLAR[i].ad}</span></button>)}</div>
          {!hepsi && gorunen.length < gruptakiler.length && <button type="button" className="tema-hepsi" onClick={() => setHepsi(true)}>Tüm şablonları göster ({gruptakiler.length})</button>}
          <div className="row"><label className="ikonlu dosya-dugme"><ImagePlus size={17} /> Kendi resmini koy<input type="file" accept="image/*" onChange={e => resim(e.target.files?.[0])} /></label>
            {img && <button className="ikonlu" onClick={() => setImg(null)}><X size={17} /> Resmi kaldır</button>}</div>
          {img && <label>Karartma <input type="range" min={0} max={0.85} step={0.05} value={karart} onChange={e => setKarart(+e.target.value)} style={{ width: '100%' }} /></label>}
          {img && <label className="ayar-satir"><input type="checkbox" checked={zemin} onChange={e => setZemin(e.target.checked)} /> Yazının arkasına yarı saydam zemin koy</label>}
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Yazı stili</h2>
          <b className="yazi-baslik">Türkçe yazı</b>
          <div className="yazi-izgara" role="group" aria-label="Türkçe yazı stili">{(Object.keys(TR_YAZI) as TrYazi[]).map(y => { const t = trTip(y); return <button key={y} type="button" className={yazi === y ? 'on' : ''} aria-pressed={yazi === y} onClick={() => setYazi(y)}><span style={{ fontFamily: `'${t.aile}'`, fontWeight: t.ince, fontSize: `${1.3 * t.olcek}rem` }}>{t.buyuk ? 'RABBİM' : 'Rabbim'}</span><small>{t.ad}</small></button> })}</div>
          <b className="yazi-baslik">Arapça yazı</b>
          <div className="yazi-izgara ar-yazi" role="group" aria-label="Arapça yazı stili">{(Object.keys(AR_YAZI) as ArYazi[]).map(y => { const t = arTip(y); return <button key={y} type="button" className={arYazi === y ? 'on' : ''} aria-pressed={arYazi === y} onClick={() => setArYazi(y)}><span lang="ar" dir="rtl" style={{ fontFamily: `'${t.aile}'`, fontSize: `${1.5 * t.olcek}rem` }}>بِسْمِ اللّٰهِ</span><small>{t.ad}</small></button> })}</div>
          <label className="ayar-satir"><input type="checkbox" checked={kalin} onChange={e => setKalin(e.target.checked)} /> Kalın yaz</label>
          <label>Yazı boyu: {fs} <input type="range" min={30} max={130} value={fs} onChange={e => setFs(+e.target.value)} style={{ width: '100%' }} /></label>
          <p className="muted" style={{ marginTop: 0 }}>Uzun metinlerde yazı, alana sığacak kadar kendiliğinden küçülür.</p>
          <div className="ayar-iki">
            <label>Hizalama<select value={hiza} onChange={e => setHiza(e.target.value as CanvasTextAlign)}><option value="center">Ortala</option><option value="left">Sola</option><option value="right">Sağa</option></select></label>
            <label>Yazı rengi<span className="row" style={{ margin: 0 }}><input type="color" value={renk || '#ffffff'} onChange={e => setRenk(e.target.value)} />{renk && <button onClick={() => setRenk('')}>Şablonun rengi</button>}</span></label>
          </div>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Logo</h2>
          <label className="ayar-satir"><input type="checkbox" checked={logoAcik} onChange={e => setLogoAcik(e.target.checked)} /> Görselde logo alanı bırak</label>
          {logoAcik && <>
            <div className="logo-sec">
              {logoImg && <LogoKucuk img={logoImg.img} />}
              <label className="ikonlu dosya-dugme"><ImagePlus size={17} /> {logoUrl ? 'Logoyu değiştir' : 'Logo seç'}<input type="file" accept="image/*" onChange={e => { logoSec(e.target.files?.[0]); e.target.value = '' }} /></label>
              {logoUrl && <button className="ikonlu" onClick={() => { setLogoHata(''); logoKaydet('') }}><X size={17} /> Kaldır</button>}
            </div>
            {logoHata && <p className="note" role="alert">{logoHata}</p>}
            <p className="muted">{logoUrl ? 'Logo bu cihazda saklanır, her seferinde yeniden seçmeniz gerekmez.' : 'Logo seçmezseniz alan indirilen görselde boş kalır; logonuzu sonra başka bir uygulamada ekleyebilirsiniz.'}</p>
            <label>Kurum adı veya hesap (isteğe bağlı)<input value={logoYazi} maxLength={40} onChange={e => setLogoYazi(e.target.value)} style={{ width: '100%' }} /></label>
            <div className="logo-yer" role="group" aria-label="Logonun yeri">{(Object.keys(LOGO_YER) as LogoYer[]).map(y => <button key={y} type="button" className={'chip' + (logoYer === y ? ' on' : '')} aria-pressed={logoYer === y} onClick={() => setLogoYer(y)}>{LOGO_YER[y]}</button>)}</div>
            <label>Logo boyu: {logoBoy} <input type="range" min={5} max={22} value={logoBoy} onChange={e => setLogoBoy(+e.target.value)} style={{ width: '100%' }} /></label>
            {(logoImg || logoYazi) && <div className="ayar-iki"><label>Logo rengi<select value={logoRenk} onChange={e => setLogoRenk(e.target.value as LogoRenk)}>{(Object.keys(LOGO_RENK) as LogoRenk[]).map(r => <option key={r} value={r}>{LOGO_RENK[r]}</option>)}</select></label></div>}
            {logoImg?.dolu && <label className="ayar-satir"><input type="checkbox" checked={logoSil} onChange={e => setLogoSil(e.target.checked)} /> Logonun beyaz arka planını sil</label>}
          </>}
        </div>
      </div>
    </div>
  </Page>
}

function LogoKucuk({ img }: { img: HTMLCanvasElement }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const c = r.current!; c.width = img.width; c.height = img.height; c.getContext('2d')!.drawImage(img, 0, 0) }, [img])
  return <canvas ref={r} className="logo-kucuk" aria-label="Seçili logo" />
}
const ORNEK = { ar: 'اِنَّ مَعَ الْعُسْرِ يُسْرًا', tr: 'Zorlukla beraber bir kolaylık vardır.', src: 'İnşirâh, 6', baslik: '', fs: 80, renk: '', yazi: 'klasik' as TrYazi, arYazi: 'hamdullah' as ArYazi, kalin: false, img: null, karart: 0, zemin: true }
const KUCUK_BOY: Record<Bicim, [number, number]> = { kare: [320, 320], dik: [320, 400], hikaye: [288, 512], yatay: [400, 225] }
/** Şablonu örnek ayetle ve seçili biçimde, görünür olunca çizer */
function TemaOnizleme({ i, hazir, bicim }: { i: number; hazir: number; bicim: Bicim }) {
  const r = useRef<HTMLCanvasElement>(null), [W, H] = KUCUK_BOY[bicim]
  useEffect(() => {
    const cv = r.current!, g = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { g.disconnect(); tasarimCiz(cv, SABLONLAR[i], W, H, { ...ORNEK, hiza: SABLONLAR[i].hiza || 'center' }) } }, { rootMargin: '200px' })
    g.observe(cv); return () => g.disconnect()
  }, [i, hazir, W, H])
  return <canvas ref={r} style={{ aspectRatio: `${W}/${H}` }} />
}
