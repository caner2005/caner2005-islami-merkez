import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, ImagePlus, Share2, X } from 'lucide-react'
import { loadQuran } from '../lib/data'
import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { TEMALAR as ESKI } from '../lib/tasarimTema'
import { YENI_TEMALAR } from '../lib/tasarimYeni'
import { tasarimCiz, type YaziStili } from '../lib/tasarimCiz'
import { dosyaKaydet } from '../lib/dosya'

const BOYUT: Record<string, [number, number]> = { 'Kare (1080×1080)': [1080, 1080], 'Gönderi (1080×1350)': [1080, 1350], 'Hikâye (1080×1920)': [1080, 1920], 'Yatay (1200×675)': [1200, 675] }
// Eski şablonların sırası değişmez: kullanıcının kayıtlı seçimi sıra numarasıyla tutulur
const TEMALAR = [...ESKI, ...YENI_TEMALAR]
const ESKI_GRUP = ['Klasik', 'Klasik', 'Gece', 'Manzara', 'Gece', 'Klasik', 'Sade', 'Klasik', 'Manzara', 'Sade', 'Klasik', 'Klasik', 'Sade', 'Sade']
const GRUPLAR = ['Tümü', 'Yeni', 'Modern', 'Klasik', 'Manzara', 'Gece', 'Sade']
const SIRALI = [...YENI_TEMALAR.map((_, i) => i + ESKI.length), ...ESKI.map((_, i) => i)]
const grupta = (i: number, g: string) => g === 'Tümü' || (g === 'Yeni' ? i >= ESKI.length : g === 'Gece' && i >= ESKI.length ? /Gece|Örtü|Kandil/.test(TEMALAR[i].ad) : (TEMALAR[i].grup || ESKI_GRUP[i]) === g)
const AYET = "Kur'ân-ı Kerîm", HADIS = 'Hadîs-i Şerîf'

export default function Tasarim() {
  const [sp] = useSearchParams()
  const hadis = !!sp.get('h')
  const [ar, setAr] = useState(''), [tr, setTr] = useState(sp.get('h') || 'Şüphesiz zorlukla beraber bir kolaylık vardır.'), [src, setSrc] = useState(sp.get('src') || 'İnşirâh Suresi, 6. ayet')
  const [baslik, setBaslik] = useState(hadis ? HADIS : AYET)
  const [s, setS] = useState(Number(sp.get('s')) || 94), [a, setA] = useState(Number(sp.get('a')) || 6)
  const [bg0, setBg] = useLocal('tsTema2', 0), [boyut0, setBoyut] = useLocal('tsBoyut', Object.keys(BOYUT)[0])
  const bg = Math.min(bg0, TEMALAR.length - 1), boyut = boyut0 in BOYUT ? boyut0 : Object.keys(BOYUT)[0]
  const [fs, setFs] = useLocal('tsFs3', 58), [renk, setRenk] = useLocal('tsRenk2', ''), [hiza, setHiza] = useLocal<CanvasTextAlign>('tsHiza', 'center')
  const [yazi, setYazi] = useLocal<YaziStili>('tsYazi', 'klasik'), [zemin, setZemin] = useLocal('tsZemin', true)
  const [img, setImg] = useState<HTMLImageElement | null>(null), [karart, setKarart] = useState(0.45)
  const [grup, setGrup] = useState('Tümü')
  const [kucuk, setKucuk] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null)
  const [fontOk, setFontOk] = useState(0)
  useEffect(() => {
    Promise.allSettled(['40px Hamdullah', '40px Inter', '600 40px Inter'].map(f => document.fonts.load(f, 'بسم Aa'))).then(() => setFontOk(1))
  }, [])

  const ayetGetir = async (ss = s, aa = a) => {
    const q = await loadQuran(); const v = q[ss - 1]?.v[aa - 1]
    if (!v) return alert('Bu sure/ayet bulunamadı.')
    setAr(v[0]); setTr(v[1]); setSrc(`${q[ss - 1].t} Suresi, ${aa}. ayet`); setBaslik(AYET)
  }
  useEffect(() => { if (sp.get('s') || !hadis) ayetGetir() }, []) // eslint-disable-line

  useEffect(() => {
    const [W, H] = BOYUT[boyut]
    setKucuk(tasarimCiz(cv.current!, TEMALAR[bg], W, H, { ar, tr, src, baslik, fs, renk, hiza, yazi, img, karart, zemin }).kucuk)
  }, [ar, tr, src, baslik, bg, boyut, fs, renk, hiza, yazi, img, karart, zemin, fontOk])

  const dosyaAdi = (t: string) => `${(src || 'ayet-hadis').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase()}.${t}`
  const indir = (t: 'png' | 'jpeg') => cv.current!.toBlob(b => b && dosyaKaydet(dosyaAdi(t === 'png' ? 'png' : 'jpg'), b), 'image/' + t, .93)
  const paylas = () => cv.current!.toBlob(async b => {
    if (!b) return
    const f = new File([b], dosyaAdi('png'), { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: baslik }) } catch { /* vazgeçildi */ } }
    else dosyaKaydet(f.name, b)
  }, 'image/png')
  const resim = (f?: File) => { if (!f) return; const i = new Image(); i.onload = () => setImg(i); i.src = URL.createObjectURL(f) }
  const sablon = (i: number) => { if (TEMALAR[i].hiza) setHiza(TEMALAR[i].hiza!); else if (TEMALAR[bg].hiza) setHiza('center'); setBg(i); setImg(null) }
  const panelliTema = !!TEMALAR[bg].panel || !!img

  return <Page title="Ayet ve Hadis Tasarımcısı" source="Görsele mutlaka ayetin sure/ayet numarasını veya hadisin kaynağını ekleyin. Kaynak alanı otomatik doldurulur.">
    <div className="tasarim-duzen">
      <div className="tasarim-onizleme">
        <canvas ref={cv} className="tasarim-tuval" aria-label="Görsel önizlemesi" />
        {kucuk && <p className="note" style={{ marginTop: '.6rem' }}>Metin uzun olduğu için yazı küçüldü. <b>Hikâye</b> veya <b>Gönderi</b> boyutunu seçin ya da metni kısaltın.</p>}
        <div className="row tasarim-indir"><button className="pri ikonlu" onClick={paylas}><Share2 size={17} /> Paylaş</button><button className="ikonlu" onClick={() => indir('png')}><Download size={17} /> PNG</button><button className="ikonlu" onClick={() => indir('jpeg')}><Download size={17} /> JPG</button></div>
      </div>
      <div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Metin</h2>
          <div className="row"><b>Ayet getir:</b><label>Sure <input type="number" min={1} max={114} value={s} onChange={e => setS(+e.target.value)} style={{ width: 70 }} /></label>
            <label>Ayet <input type="number" min={1} value={a} onChange={e => setA(+e.target.value)} style={{ width: 70 }} /></label><button onClick={() => ayetGetir()}>Getir</button></div>
          <p className="muted">Hadis için Hadis Kütüphanesi'nde hadisin altındaki palet simgesine dokunun veya metni aşağıya yazın.</p>
          <label>Üst başlık<input value={baslik} onChange={e => setBaslik(e.target.value)} placeholder="Boş bırakılırsa başlık konmaz" style={{ width: '100%' }} /></label>
          <label>Arapça metin<textarea dir="rtl" rows={2} value={ar} onChange={e => setAr(e.target.value)} style={{ width: '100%' }} /></label>
          <label>Türkçe metin<textarea rows={4} value={tr} onChange={e => setTr(e.target.value)} style={{ width: '100%' }} /></label>
          <label>Kaynak<input value={src} onChange={e => setSrc(e.target.value)} style={{ width: '100%' }} /></label>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Şablon</h2>
          <div className="kaydir sablon-suz">{GRUPLAR.map(g => <button key={g} type="button" className={'chip' + (grup === g ? ' on' : '')} aria-pressed={grup === g} onClick={() => setGrup(g)}>{g}</button>)}</div>
          <div className="tema-izgara">{SIRALI.filter(i => grupta(i, grup)).map(i => <button key={i} type="button" className={'tema-kutu' + (bg === i && !img ? ' sec' : '')} aria-pressed={bg === i && !img} onClick={() => sablon(i)}><TemaOnizleme i={i} hazir={fontOk} /><span>{TEMALAR[i].ad}</span></button>)}</div>
          <div className="row"><label className="ikonlu dosya-dugme"><ImagePlus size={17} /> Kendi resmini koy<input type="file" accept="image/*" onChange={e => resim(e.target.files?.[0])} /></label>
            {img && <button className="ikonlu" onClick={() => setImg(null)}><X size={17} /> Resmi kaldır</button>}</div>
          {img && <label>Karartma <input type="range" min={0} max={0.85} step={0.05} value={karart} onChange={e => setKarart(+e.target.value)} style={{ width: '100%' }} /></label>}
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Düzen</h2>
          <div className="ayar-iki">
            <label>Boyut<select value={boyut} onChange={e => setBoyut(e.target.value)}>{Object.keys(BOYUT).map(b => <option key={b}>{b}</option>)}</select></label>
            <label>Meal yazı tipi<select value={yazi} onChange={e => setYazi(e.target.value as YaziStili)}><option value="klasik">Klasik (tırnaklı)</option><option value="modern">Modern (düz)</option></select></label>
            <label>Hizalama<select value={hiza} onChange={e => setHiza(e.target.value as CanvasTextAlign)}><option value="center">Ortala</option><option value="left">Sola</option><option value="right">Sağa</option></select></label>
            <label>Yazı rengi<span className="row" style={{ margin: 0 }}><input type="color" value={renk || '#ffffff'} onChange={e => setRenk(e.target.value)} />{renk && <button onClick={() => setRenk('')}>Şablonun rengi</button>}</span></label>
          </div>
          <label>Yazı boyu: {fs} <input type="range" min={30} max={90} value={fs} onChange={e => setFs(+e.target.value)} style={{ width: '100%' }} /></label>
          <p className="muted" style={{ marginTop: 0 }}>Uzun metinlerde yazı, alana sığacak kadar kendiliğinden küçülür.</p>
          {panelliTema && <label className="ayar-satir"><input type="checkbox" checked={zemin} onChange={e => setZemin(e.target.checked)} /> Yazının arkasına zemin koy (desen üstünde okunur olur)</label>}
        </div>
      </div>
    </div>
  </Page>
}

const ORNEK = { ar: 'اِنَّ مَعَ الْعُسْرِ يُسْرًا', tr: 'Zorlukla beraber bir kolaylık vardır.', src: 'İnşirâh, 6', baslik: '', fs: 74, renk: '', yazi: 'klasik' as YaziStili, img: null, karart: 0, zemin: true }
/** Şablonu örnek ayetle, görünür olunca çizer */
function TemaOnizleme({ i, hazir }: { i: number; hazir: number }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = r.current!, g = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { g.disconnect(); tasarimCiz(cv, TEMALAR[i], 320, 400, { ...ORNEK, hiza: TEMALAR[i].hiza || 'center' }) } }, { rootMargin: '200px' })
    g.observe(cv); return () => g.disconnect()
  }, [i, hazir])
  return <canvas ref={r} width={320} height={400} />
}
