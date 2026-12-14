import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadQuran } from '../lib/data'
import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'

const BG: [string, string, string][] = [['Zümrüt', '#0f6b4a', '#08402c'], ['Gece', '#13223a', '#060b14'], ['Altın', '#c9a44c', '#7a5b18'], ['Krem', '#f7f1e1', '#e8dcc0'], ['Beyaz', '#ffffff', '#eef2ef'], ['Mor', '#4b2a6b', '#1d0f2b']]
const BOYUT: Record<string, [number, number]> = { 'Kare (1080×1080)': [1080, 1080], 'Hikâye (1080×1920)': [1080, 1920], 'Yatay (1200×675)': [1200, 675] }

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w } else line = t }
    lines.push(line)
  }
  return lines
}

export default function Tasarim() {
  const [sp] = useSearchParams()
  const [ar, setAr] = useState(''), [tr, setTr] = useState(sp.get('h') || 'Şüphesiz zorlukla beraber bir kolaylık vardır.'), [src, setSrc] = useState(sp.get('src') || 'İnşirâh Suresi, 94:6')
  const [s, setS] = useState(Number(sp.get('s')) || 94), [a, setA] = useState(Number(sp.get('a')) || 6)
  const [bg, setBg] = useLocal('tsBg', 0), [boyut, setBoyut] = useLocal('tsBoyut', Object.keys(BOYUT)[0])
  const [fs, setFs] = useLocal('tsFs', 48), [renk, setRenk] = useLocal('tsRenk', '#ffffff'), [hiza, setHiza] = useLocal<CanvasTextAlign>('tsHiza', 'center')
  const [img, setImg] = useState<HTMLImageElement | null>(null), [karart, setKarart] = useState(0.4)
  const cv = useRef<HTMLCanvasElement>(null)
  const [fontOk, setFontOk] = useState(0)
  useEffect(() => { document.fonts.load('40px Amiri', 'بسم').then(() => setFontOk(1)) }, [])

  const ayetGetir = async (ss = s, aa = a) => {
    const q = await loadQuran(); const v = q[ss - 1]?.v[aa - 1]
    if (!v) return alert('Bu sure/ayet bulunamadı.')
    setAr(v[0]); setTr(v[1]); setSrc(`${q[ss - 1].t} Suresi, ${ss}:${aa}`)
  }
  useEffect(() => { if (sp.get('s')) ayetGetir() }, []) // eslint-disable-line

  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!, [W, H] = BOYUT[boyut] || [1080, 1080]
    c.width = W; c.height = H
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, BG[bg][1]); g.addColorStop(1, BG[bg][2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    if (img) { const r = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); ctx.fillStyle = `rgba(0,0,0,${karart})`; ctx.fillRect(0, 0, W, H) }
    ctx.strokeStyle = '#c9a44c'; ctx.lineWidth = 4; ctx.strokeRect(30, 30, W - 60, H - 60)
    const pad = 90, mw = W - pad * 2, x = hiza === 'center' ? W / 2 : hiza === 'left' ? pad : W - pad
    ctx.fillStyle = renk; ctx.textAlign = hiza
    const arFont = `${Math.round(fs * 1.25)}px Amiri, 'Traditional Arabic', 'Noto Naskh Arabic', serif`, trFont = `${fs}px Georgia, serif`, srcFont = `italic ${Math.round(fs * .6)}px Georgia, serif`
    ctx.font = arFont; const arL = ar ? wrap(ctx, ar, mw) : []
    ctx.font = trFont; const trL = tr ? wrap(ctx, tr, mw) : []
    const lhA = fs * 2.1, lhT = fs * 1.4, total = arL.length * lhA + (ar && tr ? fs : 0) + trL.length * lhT + fs * 1.6
    let y = (H - total) / 2 + fs
    ctx.textBaseline = 'middle'
    ctx.font = arFont; ctx.direction = 'rtl'; arL.forEach(l => { ctx.fillText(l, x, y); y += lhA }); ctx.direction = 'ltr'
    if (ar && tr) y += fs * .4
    ctx.font = trFont; trL.forEach(l => { ctx.fillText(l, x, y); y += lhT })
    ctx.font = srcFont; ctx.fillStyle = '#e3c06f'; if (src) ctx.fillText('— ' + src, x, y + fs * .5)
  }, [ar, tr, src, bg, boyut, fs, renk, hiza, img, karart, fontOk])

  const indir = (t: 'png' | 'jpeg') => { const l = document.createElement('a'); l.download = `ayet-hadis-${Date.now()}.${t === 'png' ? 'png' : 'jpg'}`; l.href = cv.current!.toDataURL('image/' + t, .92); l.click() }
  const resim = (f?: File) => { if (!f) return; const i = new Image(); i.onload = () => setImg(i); i.src = URL.createObjectURL(f) }

  return <Page title="Ayet ve Hadis Tasarımcısı" source="Görsele mutlaka ayetin sure/ayet numarasını veya hadisin kaynağını ekleyin. Kaynak alanı otomatik doldurulur.">
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
      <div className="card">
        <div className="row"><b>Ayet getir:</b><label>Sure <input type="number" min={1} max={114} value={s} onChange={e => setS(+e.target.value)} style={{ width: 70 }} /></label>
          <label>Ayet <input type="number" min={1} value={a} onChange={e => setA(+e.target.value)} style={{ width: 70 }} /></label><button onClick={() => ayetGetir()}>Getir</button></div>
        <p className="muted">Hadis için Hadis Kütüphanesi'nde 🎨 simgesine dokunun veya metni aşağıya yazın.</p>
        <label>Arapça metin<textarea dir="rtl" rows={2} value={ar} onChange={e => setAr(e.target.value)} style={{ width: '100%' }} /></label>
        <label>Türkçe metin<textarea rows={4} value={tr} onChange={e => setTr(e.target.value)} style={{ width: '100%' }} /></label>
        <label>Kaynak<input value={src} onChange={e => setSrc(e.target.value)} style={{ width: '100%' }} /></label>
        <h2>Görünüm</h2>
        <div className="row">{BG.map((b, i) => <button key={b[0]} onClick={() => { setBg(i); setImg(null); setRenk(i >= 3 && i <= 4 ? '#1d2a24' : '#ffffff') }} style={{ background: `linear-gradient(135deg,${b[1]},${b[2]})`, color: i >= 3 && i <= 4 ? '#000' : '#fff', outline: bg === i && !img ? '3px solid var(--gold)' : '' }}>{b[0]}</button>)}</div>
        <div className="row"><label>Arka plan resmi <input type="file" accept="image/*" onChange={e => resim(e.target.files?.[0])} /></label>
          {img && <><label>Karartma <input type="range" min={0} max={0.8} step={0.05} value={karart} onChange={e => setKarart(+e.target.value)} /></label><button onClick={() => setImg(null)}>Resmi kaldır</button></>}</div>
        <div className="row"><select value={boyut} onChange={e => setBoyut(e.target.value)}>{Object.keys(BOYUT).map(b => <option key={b}>{b}</option>)}</select>
          <select value={hiza} onChange={e => setHiza(e.target.value as CanvasTextAlign)}><option value="center">Ortala</option><option value="left">Sola</option><option value="right">Sağa</option></select>
          <label>Renk <input type="color" value={renk} onChange={e => setRenk(e.target.value)} /></label></div>
        <label>Yazı boyutu: {fs}px <input type="range" min={24} max={90} value={fs} onChange={e => setFs(+e.target.value)} style={{ width: '100%' }} /></label>
        <div className="row" style={{ marginTop: '.8rem' }}><button className="pri" onClick={() => indir('png')}>⬇ PNG kaydet</button><button className="pri" onClick={() => indir('jpeg')}>⬇ JPG kaydet</button></div>
      </div>
      <div><canvas ref={cv} /></div>
    </div>
  </Page>
}
