import { useMemo } from 'react'
import { Page } from '../lib/ui'

const AYLAR = ['Muharrem', 'Safer', 'Rebîülevvel', 'Rebîülâhir', 'Cemâziyelevvel', 'Cemâziyelâhir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce']
const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' })
const hicri = (d: Date) => { const p = fmt.formatToParts(d); const g = (t: string) => +(p.find(x => x.type === t)?.value || 0); return { d: g('day'), m: g('month'), y: +(p.find(x => (x.type as string) === 'year')?.value || '').replace(/\D/g, '') } }
type Gun = { tarih: Date; ad: string; ac: string; gece?: boolean }

export function diniGunler(gunSayisi = 400): Gun[] {
  const r: Gun[] = [], bas = new Date(); bas.setHours(12, 0, 0, 0)
  let regaibYil = 0
  for (let i = -1; i < gunSayisi; i++) {
    const t = new Date(bas); t.setDate(t.getDate() + i)
    const h = hicri(t), ertesi = new Date(t); ertesi.setDate(t.getDate() + 1); const he = hicri(ertesi)
    const ekle = (ad: string, ac: string, gece = false) => r.push({ tarih: t, ad, ac, gece })
    if (h.m === 1 && h.d === 1) ekle(`Hicrî Yılbaşı (${h.y})`, 'Hicrî yeni yılın ilk günü.')
    if (h.m === 1 && h.d === 10) ekle('Âşûrâ Günü', 'Muharrem\'in 10. günü; oruç tutmak sünnettir (Müslim, Sıyâm 196).')
    if (h.m === 3 && h.d === 11) ekle('Mevlid Kandili', 'Hz. Peygamber\'in doğumunun anıldığı gece (yaygın kabule göre 12 Rebîülevvel gecesi; kaynaklarda farklı tarihler de geçer).', true)
    if (h.m === 7 && h.d === 1) ekle('Üç Ayların Başlangıcı', 'Recep, Şaban ve Ramazan aylarının başlangıcı.')
    if (he.m === 7 && he.d <= 7 && ertesi.getDay() === 5 && regaibYil !== he.y) { regaibYil = he.y; ekle('Regâib Kandili', 'Recep ayının ilk cuma gecesi.', true) }
    if (h.m === 7 && h.d === 26) ekle('Mi\'rac Kandili', '27 Recep gecesi; İsrâ ve Mi\'rac\'ın anıldığı gece (yaygın kabul; kaynaklarda farklı tarihler de geçer).', true)
    if (h.m === 8 && h.d === 14) ekle('Berât Kandili', '15 Şaban gecesi.', true)
    if (h.m === 9 && h.d === 1) ekle('Ramazan Başlangıcı', 'Ramazan orucunun ilk günü. İlk sahur önceki gece yapılır.')
    if (h.m === 9 && h.d === 26) ekle('Kadir Gecesi', '27 Ramazan gecesi. Kadir Gecesi\'nin (Kadr suresi) kesin tarihi bilinmemekle birlikte yaygın kanaate göre bu gecede ihya edilir.', true)
    if (h.m === 9 && he.m === 10) ekle('Ramazan Bayramı Arefesi', 'Ramazan\'ın son günü.')
    if (h.m === 10 && h.d >= 1 && h.d <= 3) ekle(`Ramazan Bayramı ${h.d}. Gün`, 'Bayram namazı sabah kılınır. Fitrenin bayram namazından önce verilmesi faziletlidir.')
    if (h.m === 12 && h.d === 9) ekle('Kurban Bayramı Arefesi', 'Arefe günü; sabah namazından itibaren teşrik tekbirleri başlar.')
    if (h.m === 12 && h.d >= 10 && h.d <= 13) ekle(`Kurban Bayramı ${h.d - 9}. Gün`, 'Kurban kesimi ilk üç gündür (Hanefî).')
  }
  return r.filter(g => g.tarih >= new Date(new Date().setHours(0, 0, 0, 0)))
}

export default function Takvim() {
  const list = useMemo(() => diniGunler(), [])
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0)
  const h = hicri(new Date())
  return <Page title="Dini Günler ve Geceler" source="Tarihler cihazınızda Ümmü'l-Kurâ hicrî takvimine göre hesaplanır. Diyanet İşleri Başkanlığı takvimiyle bir gün fark olabilir; kesin tarihler için Diyanet'in yayımladığı takvime bakınız.">
    <div className="hero"><h2>Bugün</h2><div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{h.d} {AYLAR[h.m - 1]} {h.y}</div><p style={{ margin: 0 }}>{new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
    <ul className="list">{list.map((g, i) => {
      const kalan = Math.round((+new Date(g.tarih).setHours(0, 0, 0, 0) - +bugun) / 86400000)
      return <li key={i} className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ flex: 1, minWidth: 220 }}><b>{g.ad}</b><br /><small className="muted">{g.ac}</small></span>
        <span style={{ textAlign: 'right' }}><b>{g.tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' })}</b>{g.gece && <><br /><small>(o günün akşamı)</small></>}<br /><span className="badge">{kalan === 0 ? 'Bugün' : kalan === 1 ? 'Yarın' : kalan + ' gün kaldı'}</span></span>
      </li>
    })}</ul>
  </Page>
}
