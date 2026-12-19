import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, type Sure } from '../lib/data'
import { useLocal } from '../lib/store'
import { Loading, Page, Tabs } from '../lib/ui'
import { boyutYaz, CUZ_BASI, KAYNAK_MEAL, MealCalar, mealDizini, type MealDizin, type MealParca } from '../lib/MealSes'

export default function SesliMeal() {
  const [d, setD] = useState<MealDizin | null>(null)
  const [q, setQ] = useState<Sure[] | null>(null)
  const [hata, setHata] = useState('')
  useEffect(() => { mealDizini().then(setD).catch(e => setHata(e.message)); loadQuran().then(setQ).catch(() => {}) }, [])
  const [tur, setTur] = useLocal<'sure' | 'cuz'>('mealTur', 'sure')
  const [oid, setOid] = useLocal('mealOkuyucu', 'mazlum-kiper')
  const [parca, setParca] = useLocal<MealParca | null>('mealParca', null)
  const [devam, setDevam] = useLocal('mealDevam', true)
  const [basla, setBasla] = useState(false)
  if (hata) return <Page title="Sesli Meal"><p style={{ color: '#c64b4b' }}>{hata}</p></Page>
  if (!d) return <Loading />
  const liste = d.okuyucular.filter(o => Object.keys(o[tur]).length)
  const ok = liste.find(o => o.id === oid) ?? liste[0]
  const nolar = Object.keys(ok[tur]).map(Number)
  const ad = (p: MealParca) => p.tur === 'sure' ? `${p.no}. ${q?.[p.no - 1]?.t ?? ''} Suresi` : `${p.no}. Cüz`
  const sec = (p: MealParca) => { setParca(p); setBasla(true) }
  const etkin = parca && parca.tur === tur && ok[tur][String(parca.no)] ? parca : null
  const i = etkin ? nolar.indexOf(etkin.no) : -1
  const sonraki = i >= 0 && i < nolar.length - 1 ? () => sec({ tur, no: nolar[i + 1] }) : undefined
  const onceki = i > 0 ? () => sec({ tur, no: nolar[i - 1] }) : undefined
  const toplamMb = Object.values(ok[tur]).reduce((a, k) => a + k[1], 0)
  return <Page title="Sesli Meal" source={KAYNAK_MEAL}>
    <p className="muted" style={{ marginTop: 0 }}>Kur'an-ı Kerim'in Türkçe mealini {d.okuyucular.length} farklı sesten dinleyin. Sure sure ya da cüz cüz seçebilir, kaldığınız yerden devam edebilirsiniz.</p>
    <div className="card">
      <Tabs tabs={[['sure', 'Sure sure'], ['cuz', 'Cüz cüz']]} value={tur} onChange={t => { setTur(t); setBasla(false) }} />
      <div className="row" style={{ marginTop: '.5rem' }}>
        <label>Okuyan <select value={ok.id} onChange={e => { setOid(e.target.value); setBasla(false) }}>{liste.map(o => <option key={o.id} value={o.id}>{o.ad}{tur === 'sure' && Object.keys(o.sure).length < 114 ? ` (${Object.keys(o.sure).length} sure)` : ''}</option>)}</select></label>
        <label><input type="checkbox" checked={devam} onChange={e => setDevam(e.target.checked)} /> Bitince sonrakine geç</label>
      </div>
      {tur === 'sure' && nolar.length < 114 && <p className="muted" style={{ margin: '.4rem 0 0', fontSize: '.9rem' }}>Bu okuyucunun kaydı olmayan sureler listede görünmez; o sureleri "Cüz cüz" sekmesinden ya da başka bir okuyucudan dinleyebilirsiniz.</p>}
    </div>
    {etkin && <div className="meal-yapiskan"><MealCalar okuyucu={ok} parca={etkin} baslik={ad(etkin)} on={d.on} sonraki={devam ? sonraki : undefined} onceki={onceki} otomatikBasla={basla} />
      {devam ? null : sonraki && <button style={{ marginTop: '.3rem' }} onClick={sonraki}>Sonraki: {ad({ tur, no: nolar[i + 1] })} ›</button>}
    </div>}
    <p className="note">📶 Kayıtlar yüksek kalitededir ve internetten dinlenir (bu okuyucunun tamamı yaklaşık {Math.round(toplamMb / 100) / 10} GB). Dakikası yaklaşık 2,4 MB tutar; uzun surelerde Wi-Fi kullanmanızı öneririz. Her kaydın boyutu yanında yazar.</p>
    <ul className="list meal-liste">{nolar.map(n => {
      const p: MealParca = { tur, no: n }, k = ok[tur][String(n)], aktif = etkin?.no === n
      const alt = tur === 'cuz' ? (() => { const [s, a] = CUZ_BASI[n - 1]; return `${q?.[s - 1]?.t ?? s + '.'} ${s}:${a}'den başlar` })() : `${q?.[n - 1]?.v.length ?? ''} ayet`
      return <li key={n} className={aktif ? 'on' : ''}>
        <button className="meal-satir" onClick={() => sec(p)}>
          <span className="meal-no">{aktif ? '🔊' : n}</span>
          <span className="meal-ad"><b>{tur === 'sure' ? q?.[n - 1]?.t ?? n + '. sure' : n + '. Cüz'}</b><small className="muted">{alt}</small></span>
          <small className="muted">{boyutYaz(k[1])}</small>
        </button>
        {tur === 'sure' && <Link className="meal-git" to={`/kuran?s=${n}`} title="Surenin metnini aç">📖</Link>}
      </li>
    })}</ul>
  </Page>
}
