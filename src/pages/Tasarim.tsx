import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadQuran } from '../lib/data'
import { useLocal } from '../lib/store'
import { Page } from '../lib/ui'
import { TEMALAR } from '../lib/tasarimTema'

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
  const [bg0, setBg] = useLocal('tsTema', 0), [boyut, setBoyut] = useLocal('tsBoyut', Object.keys(BOYUT)[0])
  const bg = Math.min(bg0, TEMALAR.length - 1)
  const [fs, setFs] = useLocal('tsFs', 48), [renk, setRenk] = useLocal('tsRenk2', ''), [hiza, setHiza] = useLocal<CanvasTextAlign>('tsHiza', 'center')
  const [img, setImg] = useState<HTMLImageElement | null>(null), [karart, setKarart] = useState(0.4)
  const cv = useRef<HTMLCanvasElement>(null)
  const [fontOk, setFontOk] = useState(0)
  useEffect(() => { document.fonts.load('40px Hamdullah', 'بسم').then(() => setFontOk(1)) }, [])

  const ayetGetir = async (ss = s, aa = a) => {
    const q = await loadQuran(); const v = q[ss - 1]?.v[aa - 1]
    if (!v) return alert('Bu sure/ayet bulunamadı.')
    setAr(v[0]); setTr(v[1]); setSrc(`${q[ss - 1].t} Suresi, ${ss}:${aa}`)
  }
  useEffect(() => { if (sp.get('s')) ayetGetir() }, []) // eslint-disable-line

  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!, [W, H] = BOYUT[boyut] || [1080, 1080]
    c.width = W; c.height = H
    const T = TEMALAR[bg]
    if (img) { const r = Math.max(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r); ctx.fillStyle = `rgba(0,0,0,${karart})`; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#c9a44c'; ctx.lineWidth = 4; ctx.strokeRect(30, 30, W - 60, H - 60) }
    else T.ciz(ctx, W, H)
    const [ust, alt] = img ? [.06, .94] : T.alan || [.08, .92]
    const acik = img || ['#ffffff', '#fff7dc', '#fff3d6'].includes(T.ar)
    const cAr = renk || (img ? '#ffffff' : T.ar), cTr = renk || (img ? '#ffffff' : T.tr), cSrc = img ? '#e3c06f' : T.kaynak
    const pad = W * .15, mw = W - pad * 2, x = hiza === 'center' ? W / 2 : hiza === 'left' ? pad : W - pad
    ctx.textAlign = hiza
    // Metin alana sığmazsa yazı otomatik küçültülür
    let f = fs * W / 1080, arFont = '', trFont = '', srcFont = '', arL: string[] = [], trL: string[] = [], lhA = 0, lhT = 0, total = 0
    for (let i = 0; i < 40; i++) {
      arFont = `${Math.round(f * 1.25)}px Hamdullah, 'Traditional Arabic', serif`; trFont = `${Math.round(f)}px Georgia, serif`; srcFont = `italic ${Math.round(f * .6)}px Georgia, serif`
      ctx.font = arFont; arL = ar ? wrap(ctx, ar, mw) : []
      ctx.font = trFont; trL = tr ? wrap(ctx, tr, mw) : []
      lhA = f * 2.1; lhT = f * 1.45; total = arL.length * lhA + (ar && tr ? f * .4 : 0) + trL.length * lhT + f * 1.6
      if (total <= H * (alt - ust) || f < 14) break
      f *= .94
    }
    let y = H * ust + (H * (alt - ust) - total) / 2 + f
    ctx.textBaseline = 'middle'
    if (acik) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = f * .35; ctx.shadowOffsetY = f * .05 }
    ctx.fillStyle = cAr; ctx.font = arFont; ctx.direction = 'rtl'; arL.forEach(l => { ctx.fillText(l, x, y); y += lhA }); ctx.direction = 'ltr'
    if (ar && tr) { y += f * .1; ctx.save(); ctx.shadowBlur = 0; ctx.strokeStyle = cSrc; ctx.globalAlpha = .7; ctx.lineWidth = Math.max(2, f / 20); const lx = hiza === 'center' ? W / 2 : x; ctx.beginPath(); ctx.moveTo(lx - f * 2, y - f * .25); ctx.lineTo(lx + f * 2, y - f * .25); ctx.stroke(); ctx.fillStyle = cSrc; ctx.beginPath(); ctx.arc(lx, y - f * .25, f * .12, 0, Math.PI * 2); ctx.fill(); ctx.restore(); y += f * .3 }
    ctx.fillStyle = cTr; ctx.font = trFont; trL.forEach(l => { ctx.fillText(l, x, y); y += lhT })
    ctx.font = srcFont; ctx.fillStyle = cSrc; if (src) ctx.fillText('— ' + src + ' —', x, y + f * .5)
    ctx.shadowColor = 'transparent'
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
        <div className="tema-izgara">{TEMALAR.map((t, i) => <button key={t.ad} className={'tema-kutu' + (bg === i && !img ? ' sec' : '')} onClick={() => { setBg(i); setImg(null) }}><TemaOnizleme i={i} /><span>{t.ad}</span></button>)}</div>
        <div className="row"><label>Arka plan resmi <input type="file" accept="image/*" onChange={e => resim(e.target.files?.[0])} /></label>
          {img && <><label>Karartma <input type="range" min={0} max={0.8} step={0.05} value={karart} onChange={e => setKarart(+e.target.value)} /></label><button onClick={() => setImg(null)}>Resmi kaldır</button></>}</div>
        <div className="row"><select value={boyut} onChange={e => setBoyut(e.target.value)}>{Object.keys(BOYUT).map(b => <option key={b}>{b}</option>)}</select>
          <select value={hiza} onChange={e => setHiza(e.target.value as CanvasTextAlign)}><option value="center">Ortala</option><option value="left">Sola</option><option value="right">Sağa</option></select>
          <label>Yazı rengi <input type="color" value={renk || '#ffffff'} onChange={e => setRenk(e.target.value)} /></label>{renk && <button onClick={() => setRenk('')}>Tema rengi</button>}</div>
        <label>Yazı boyutu: {fs}px <input type="range" min={24} max={90} value={fs} onChange={e => setFs(+e.target.value)} style={{ width: '100%' }} /></label>
        <div className="row" style={{ marginTop: '.8rem' }}><button className="pri" onClick={() => indir('png')}>⬇ PNG kaydet</button><button className="pri" onClick={() => indir('jpeg')}>⬇ JPG kaydet</button></div>
      </div>
      <div><canvas ref={cv} className="tasarim-tuval" /></div>
    </div>
  </Page>
}

function TemaOnizleme({ i }: { i: number }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const c = r.current!; c.width = c.height = 180; TEMALAR[i].ciz(c.getContext('2d')!, 180, 180) }, [i])
  return <canvas ref={r} />
}
