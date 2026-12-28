import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, Download, ImagePlus, RotateCcw, Share2, Shuffle, X } from 'lucide-react'
import { loadQuran } from '../lib/data'
import { getLS, normTr, setLS, useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { GRUPLAR, SABLONLAR, YENI_SAYI } from '../lib/tasarimSablon'
import { LOGO_RENK, LOGO_YER, logoHazirla, logoOku, type LogoRenk, type LogoYer } from '../lib/tasarimLogo'
import { tasarimCiz, type Sonuc } from '../lib/tasarimCiz'
import { TAKIM, renkCoz, type Boya } from '../lib/tasarimRenk'
import { TasarimKatman, type Parca } from '../lib/TasarimKatman'
import { AR_YAZI, TR_YAZI, arTip, trTip, yaziYukle, type ArYazi, type TrYazi } from '../lib/yaziTipleri'
import { AYET, HADIS, baskasi, bugunun, icerikler, type Icerik, type Tur } from '../lib/paylasim'
import { dosyaKaydet } from '../lib/dosya'

type Bicim = 'kare' | 'dik' | 'hikaye' | 'yatay'
const BICIM: Record<Bicim, { ad: string; ac: string; boy: [number, number] }> = { kare: { ad: 'Kare', ac: '1:1', boy: [1080, 1080] }, dik: { ad: 'Dik', ac: '4:5', boy: [1080, 1350] }, hikaye: { ad: 'Hikâye', ac: '9:16', boy: [1080, 1920] }, yatay: { ad: 'Yatay', ac: '16:9', boy: [1200, 675] } }
const TURLER: [Tur, string][] = [['ayet', 'Ayet'], ['hadis', 'Hadis'], ['dua', 'Dua']]
const ILK_GOSTER = 12, LISTE_ADIM = 20
const LOGO_BOY = [5, 40], YAZI_BOY = [20, 130], sinir = (v: number, a: number, b: number) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))
type Nokta = { x: number; y: number }
/** Sürükleme sürerken geçerli olan değerler; bırakınca kaydedilir */
type Canli = { p: Parca; xy: Nokta | null; boy: number; kx: boolean; ky: boolean }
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
  const [logoXY, setLogoXY] = useLocal<Nokta | null>('tsLogoXY', null), [yaziXY, setYaziXY] = useState<Nokta | null>(null), [boyalar, setBoyalar] = useLocal<Record<string, Boya>>('tsBoya', {})
  const [canli, setCanli] = useState<Canli | null>(null), [parca, setParca] = useState<Parca | null>(null), [sonuc, setSonuc] = useState<Sonuc | null>(null), canliRef = useRef<Canli | null>(null), bas = useRef<{ xy: Nokta; boy: number; ilk: Nokta | null; sonuc: Sonuc } | null>(null)
  const kucuk = !!sonuc?.kucuk, T = SABLONLAR[bg], boya: Boya = boyalar[T.ad] || {}, boyaSec = (b: Boya) => setBoyalar({ ...boyalar, [T.ad]: { ...boya, ...b } }), coz = renkCoz(T, boya)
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
  const [W, H] = BICIM[bicim].boy, cl = canli?.p === 'logo' ? canli : null, cy = canli?.p === 'yazi' ? canli : null
  const ciz = (tuval: HTMLCanvasElement, taslak: boolean) => tasarimCiz(tuval, T, W, H, { ar, tr, src, baslik, fs: cy ? cy.boy : fs, renk, hiza, yazi, arYazi, kalin, img, karart, zemin, boya, kay: cy ? cy.xy : yaziXY, logo: logoAcik ? { img: logoImg?.img || null, yazi: logoYazi, yer: logoYer, boy: (cl ? cl.boy : logoBoy) / 100, xy: cl ? cl.xy : logoXY, bekle: cl ? { boy: logoBoy / 100, xy: logoXY } : undefined, renk: logoRenk, taslak: taslak || (!logoImg && !logoYazi.trim()), bos: !taslak } : undefined })
  const basla = (p: Parca) => { const s = sonuc!, a = p === 'logo' ? s.logo! : s.yazi; bas.current = p === 'logo' ? { xy: { x: (a.x + a.w / 2) / W, y: (a.y + a.h / 2) / H }, boy: logoBoy, ilk: logoXY, sonuc: s } : { xy: yaziXY || { x: 0, y: 0 }, boy: sinir(s.fs, YAZI_BOY[0], YAZI_BOY[1]), ilk: yaziXY, sonuc: s } }
  /** Sürüklenen parça görselin dışına çıkmaz; ortaya yaklaşınca ortaya oturur ve kılavuz çizgisi görünür */
  const guncelle = (c: Canli) => { canliRef.current = c; setCanli(c) }
  const tasi = (p: Parca, dx: number, dy: number) => {
    const b = bas.current!, s = sonuc || b.sonuc, a = p === 'logo' ? s.logo! : s.yazi, w = a.w / W, h = a.h / H, o = cy ? cy.xy : yaziXY
    // yazıda xy kaydırma miktarıdır; kaydırılmamış yazının ortası (mx, my)
    const mx = p === 'yazi' ? (a.x + a.w / 2) / W - (o?.x || 0) : 0, my = p === 'yazi' ? (a.y + a.h / 2) / H - (o?.y || 0) : 0
    let x = sinir(b.xy.x + dx + mx, w / 2, 1 - w / 2), y = sinir(b.xy.y + dy + my, h / 2, 1 - h / 2); const kx = Math.abs(x - .5) < .014, ky = Math.abs(y - .5) < .014
    if (kx) x = .5; if (ky) y = .5
    guncelle({ p, xy: { x: x - mx, y: y - my }, boy: p === 'logo' ? b.boy : fs, kx, ky })
  }
  const boyla = (p: Parca, oran: number) => { const b = bas.current!, [a, u] = p === 'logo' ? LOGO_BOY : YAZI_BOY; guncelle({ p, xy: b.ilk, boy: Math.round(sinir(b.boy * oran, a, u) * 2) / 2, kx: false, ky: false }) }
  const bitir = () => { const c = canliRef.current; canliRef.current = null; setCanli(null); if (!c) return; if (c.p === 'logo') { setLogoXY(c.xy); setLogoBoy(c.boy) } else { setYaziXY(c.xy); setFs(Math.round(c.boy)) } }
  const tasindi = !!logoXY && logoAcik || !!yaziXY
  /** İndirilecek ve paylaşılacak görsel: önizlemedeki kesik çizgili logo kutusu çizilmez */
  const cikti = () => { const c = cv.current!, t = document.createElement('canvas'); ciz(c, false); t.width = c.width; t.height = c.height; t.getContext('2d')!.drawImage(c, 0, 0); ciz(c, true); return t }
  useEffect(() => {
    setSonuc(ciz(cv.current!, true))
  }, [ar, tr, src, baslik, bg, bicim, fs, renk, hiza, yazi, arYazi, kalin, img, karart, zemin, fontOk, logoAcik, logoImg, logoYazi, logoYer, logoBoy, logoRenk, logoXY, yaziXY, canli, boyalar]) // eslint-disable-line

  const dosyaAdi = (t: string) => `${(src || baslik || 'gorsel').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase()}.${t}`
  const indir = (t: 'png' | 'jpeg') => cikti().toBlob(b => b && dosyaKaydet(dosyaAdi(t === 'png' ? 'png' : 'jpg'), b), 'image/' + t, .93)
  const paylas = () => cikti().toBlob(async b => {
    if (!b) return
    const f = new File([b], dosyaAdi('png'), { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: baslik }) } catch { /* vazgeçildi */ } }
    else dosyaKaydet(f.name, b)
  }, 'image/png')
  const resim = (f?: File) => { if (!f) return; const i = new Image(); i.onload = () => setImg(i); i.src = URL.createObjectURL(f) }
  const sablon = (i: number) => { if (SABLONLAR[i].hiza) setHiza(SABLONLAR[i].hiza!); else if (SABLONLAR[bg].hiza) setHiza('center'); setTemaAd(SABLONLAR[i].ad); setImg(null); setYaziXY(null) }
  const gruptakiler = SABLONLAR.map((_, i) => i).filter(i => grupta(i, grup)), gorunen = hepsi ? gruptakiler : gruptakiler.slice(0, ILK_GOSTER)
  const turAd = tur === 'ayet' ? 'ayeti' : tur === 'hadis' ? 'hadisi' : 'duası'
  const tam = liste?.[tur] || [], konular = [...new Set(tam.map(x => x.konu))], n = normTr(ara.trim())
  const bulunan = tam.filter(x => (!konu || x.konu === konu) && (!n || normTr(`${x.ad} ${x.konu} ${x.tr} ${x.src}`).includes(n)))

  return <Page title="Ayet, Hadis ve Dua Tasarımcısı" source="Ayet mealleri Diyanet mealidir. Hadislerin Arapçası ve numarası uygulamadaki hadis kütüphanesinden alınmıştır; Türkçe anlamlar sadeleştirilmiştir. “Serbest” dualar ayet veya hadis değildir.">
    <div className="tasarim-duzen">
      <div className="tasarim-onizleme">
        <div className="bicim-sec" role="group" aria-label="Görselin biçimi">{(Object.keys(BICIM) as Bicim[]).map(b => <button key={b} type="button" className={bicim === b ? 'on' : ''} aria-pressed={bicim === b} onClick={() => { setBicim(b); setYaziXY(null) }}><i style={{ aspectRatio: BICIM[b].boy.join('/') }} /><span>{BICIM[b].ad}</span><small>{BICIM[b].ac}</small></button>)}</div>
        <div className="tuval-kap" style={{ '--oran': W / H } as CSSProperties}><canvas ref={cv} className="tasarim-tuval" aria-label="Görsel önizlemesi" />
          {sonuc && <TasarimKatman alanlar={{ logo: sonuc.logo, yazi: sonuc.yazi }} W={W} H={H} kilavuz={{ x: !!canli?.kx, y: !!canli?.ky }} secili={parca} sec={setParca} basla={basla} tasi={tasi} boyla={boyla} bitir={bitir} />}</div>
        <div className="tuval-alt"><span>{logoAcik ? 'Logoya veya yazıya dokun, sürükle; köşedeki yuvarlaktan büyüt.' : 'Yazıya dokun, sürükle; köşedeki yuvarlaktan büyüt.'}</span>{tasindi && <button type="button" className="ikonlu" onClick={() => { setLogoXY(null); setYaziXY(null); setParca(null) }}><RotateCcw size={16} /> Yerine al</button>}</div>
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
          <h2 style={{ marginTop: 0 }}>Renkler</h2>
          {!img && !T.tonsuz && <><b className="yazi-baslik">{T.renkler ? 'Hazır renk takımları' : 'Resmin renk tonu'}</b>
            <div className="takimlar" role="group" aria-label={T.renkler ? 'Hazır renk takımları' : 'Resmin renk tonu'}>{TAKIM.map(x => { const on = T.renkler ? boya.z === x.z && boya.d === x.d : boya.t === x.ton; return <button key={x.ad} type="button" title={x.ad} aria-label={x.ad} aria-pressed={on} className={on ? 'on' : ''} style={{ background: T.renkler ? `linear-gradient(135deg, ${x.z} 0 50%, ${x.d} 50% 100%)` : x.ton }} onClick={() => boyaSec(T.renkler ? { z: x.z, d: x.d, v: undefined } : { t: x.ton })} /> })}</div></>}
          <div className="renk-izgara">
            {!img && T.renkler && <><label><input type="color" value={boya.z || T.renkler[0]} onChange={e => boyaSec({ z: e.target.value })} />Zemin</label><label><input type="color" value={boya.d || T.renkler[1]} onChange={e => boyaSec({ d: e.target.value })} />Desen</label></>}
            {!img && !T.renkler && !T.tonsuz && <label><input type="color" value={boya.t || '#1f8a5f'} onChange={e => boyaSec({ t: e.target.value })} />Resmin tonu</label>}
            <label><input type="color" value={renk || (img ? '#ffffff' : coz.tr)} onChange={e => setRenk(e.target.value)} />Yazı</label>
            <label><input type="color" value={boya.v || (img ? '#e3c06f' : coz.vurgu)} onChange={e => boyaSec({ v: e.target.value })} />Başlık ve kaynak</label>
          </div>
          {!img && T.renkler && !T.iki && <label>Desen belirginliği<input type="range" min={0} max={2.5} step={.1} value={boya.g ?? 1} onChange={e => boyaSec({ g: +e.target.value })} style={{ width: '100%' }} /></label>}
          {!img && <p className="muted" style={{ margin: '.2rem 0 0' }}>{T.renkler ? 'Zemini değiştirince yazı rengi okunacak şekilde kendiliğinden ayarlanır.' : T.tonsuz ? 'Bu resmin rengi değiştirilmez; yazı renklerini seçebilirsin.' : 'Bu şablon bir resimdir; bütün resmin tonu değişir. Zemini ve deseni ayrı ayrı boyamak için “Dergi” grubundan seç.'}</p>}
          {(renk || Object.values(boya).some(x => x !== undefined)) && <button type="button" className="ikonlu" style={{ marginTop: '.6rem' }} onClick={() => { setRenk(''); setBoyalar(Object.fromEntries(Object.entries(boyalar).filter(([k]) => k !== T.ad))) }}><RotateCcw size={16} /> Şablonun kendi renkleri</button>}
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Yazı stili</h2>
          <b className="yazi-baslik">Türkçe yazı</b>
          <div className="yazi-izgara" role="group" aria-label="Türkçe yazı stili">{(Object.keys(TR_YAZI) as TrYazi[]).map(y => { const t = trTip(y); return <button key={y} type="button" className={yazi === y ? 'on' : ''} aria-pressed={yazi === y} onClick={() => setYazi(y)}><span style={{ fontFamily: `'${t.aile}'`, fontWeight: t.ince, fontSize: `${1.3 * t.olcek}rem` }}>{t.buyuk ? 'RABBİM' : 'Rabbim'}</span><small>{t.ad}</small></button> })}</div>
          <b className="yazi-baslik">Arapça yazı</b>
          <div className="yazi-izgara ar-yazi" role="group" aria-label="Arapça yazı stili">{(Object.keys(AR_YAZI) as ArYazi[]).map(y => { const t = arTip(y); return <button key={y} type="button" className={arYazi === y ? 'on' : ''} aria-pressed={arYazi === y} onClick={() => setArYazi(y)}><span lang="ar" dir="rtl" style={{ fontFamily: `'${t.aile}'`, fontSize: `${1.5 * t.olcek}rem` }}>بِسْمِ اللّٰهِ</span><small>{t.ad}</small></button> })}</div>
          <label className="ayar-satir"><input type="checkbox" checked={kalin} onChange={e => setKalin(e.target.checked)} /> Kalın yaz</label>
          <label>Yazı boyu: {cy ? Math.round(cy.boy) : fs} <input type="range" min={YAZI_BOY[0]} max={YAZI_BOY[1]} value={cy ? Math.round(cy.boy) : fs} onChange={e => setFs(+e.target.value)} style={{ width: '100%' }} /></label>
          <p className="muted" style={{ marginTop: 0 }}>Uzun metinlerde yazı, alana sığacak kadar kendiliğinden küçülür.</p>
          <div className="ayar-iki">
            <label>Hizalama<select value={hiza} onChange={e => setHiza(e.target.value as CanvasTextAlign)}><option value="center">Ortala</option><option value="left">Sola</option><option value="right">Sağa</option></select></label>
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
            <p className="muted" style={{ margin: '.6rem 0 0' }}>Hazır yerlerden birini seç veya logoyu görselin üstünde istediğin yere sürükle.</p>
            <div className="logo-yer" role="group" aria-label="Logonun yeri">{(Object.keys(LOGO_YER) as LogoYer[]).map(y => <button key={y} type="button" className={'chip' + (logoYer === y && !logoXY ? ' on' : '')} aria-pressed={logoYer === y && !logoXY} onClick={() => { setLogoYer(y); setLogoXY(null) }}>{LOGO_YER[y]}</button>)}</div>
            <label>Logo boyu: {Math.round(cl ? cl.boy : logoBoy)} <input type="range" min={LOGO_BOY[0]} max={LOGO_BOY[1]} value={cl ? cl.boy : logoBoy} onChange={e => setLogoBoy(+e.target.value)} style={{ width: '100%' }} /></label>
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
