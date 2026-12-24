import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AdimOynatici, type Adim, type Okunan } from '../lib/AdimOynatici'
import { kaynakBilgi, useMezhep, type Kaynak } from '../lib/mezhep'
import { Page, Tabs } from '../lib/ui'

type Yer = 'mikat' | 'mekke' | 'mina' | 'muzdelife' | 'arafat'
/** Sahne: haritada yolculuk, tavaf, sa'y, şeytan taşlama ya da saç kesimi */
type Sahne = { t: 'yol'; yol: Yer[] } | { t: 'tavaf' } | { t: 'say' } | { t: 'tas'; cemre: 1 | 3 } | { t: 'makam' }
type HacAdimi = Adim & { sahne: Sahne }

const TELBIYE: Okunan = {
  ad: 'Telbiye', ar: 'لَبَّيْكَ اللّٰهُمَّ لَبَّيْكَ لَبَّيْكَ لَا شَر۪يكَ لَكَ لَبَّيْكَ إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ لَا شَر۪يكَ لَكَ',
  ok: 'Lebbeyk Allâhümme lebbeyk, lebbeyke lâ şerîke leke lebbeyk, inne\'l-hamde ve\'n-ni\'mete leke ve\'l-mülk, lâ şerîke lek',
  an: 'Buyur Allah\'ım, buyur! Buyur, senin ortağın yoktur, buyur! Şüphesiz hamd, nimet ve mülk senindir; senin ortağın yoktur.',
}
const RABBENA: Okunan = {
  ad: 'Rüknülyemânî ile Hacerülesved arasında', ar: 'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  ok: 'Rabbenâ âtinâ fi\'d-dünyâ haseneten ve fi\'l-âhireti haseneten ve kınâ azâbe\'n-nâr', an: 'Rabbimiz! Bize dünyada da iyilik ver, âhirette de iyilik ver ve bizi ateş azabından koru. (Bakara 2/201)',
}
const TEKBIR: Okunan = { ar: 'بِسْمِ اللّٰهِ اَللّٰهُ أَكْبَرُ', ok: 'Bismillâhi Allâhu ekber', an: 'Allah\'ın adıyla. Allah en büyüktür.' }

const tavafNot = (m: Kaynak) => m === 'hanefi' || m === 'diyanet' ? 'Hanefî mezhebinde tavafta abdestli olmak vaciptir; abdestsiz tavaf ceza gerektirir.' : `${kaynakBilgi(m).ad} mezhebinde abdest tavafın şartıdır; abdestsiz tavaf geçerli olmaz.`
const sacNot: Record<Kaynak, string> = {
  hanefi: 'Hanefî mezhebinde başın en az dörtte birindeki saçı kesmek gerekir.', diyanet: 'Başın en az dörtte birindeki saçı kesmek gerekir.',
  safii: 'Şâfiî mezhebinde en az üç tel saç kesmek yeterlidir.', maliki: 'Mâlikî mezhebinde saçın tamamından veya çoğundan kesilir.', hanbeli: 'Hanbelî mezhebinde saçın tamamından kesilir.',
}
const sayHukum = (m: Kaynak) => m === 'hanefi' || m === 'diyanet' ? 'Vacip' : 'Farz (rükün)'
const veda = (m: Kaynak): [string, string] => m === 'maliki' ? ['Sünnet', 'Mâlikî mezhebinde veda tavafı sünnettir; terk edene ceza gerekmez.'] : ['Vacip', 'Mazeretsiz terk eden kişiye ceza kurbanı (dem) gerekir. Âdetli kadından bu tavaf düşer.']

const TAVAF = 'Hacerülesved\'in hizasından başlanır. Kâbe sola alınarak çevresinde yedi kez dönülür; her dönüşe şavt denir. Her şavtın başında Hacerülesved uzaktan el kaldırılarak selamlanır.'

function umre(m: Kaynak): HacAdimi[] {
  return [
    { ad: 'İhrama girmek', etiket: 'Farz', sure: 8, sahne: { t: 'yol', yol: ['mikat'] }, ac: 'Mîkat sınırını geçmeden gusül veya abdest alınır, erkekler iki parça dikişsiz ihram örtüsünü sarınır. İki rekât namaz kılınıp umreye niyet edilir ve telbiye getirilir.', okunan: [TELBIYE], not: 'Kadınlar tesettüre uygun normal elbiselerini giyer. Türkiye\'den uçakla gidenler ihrama uçakta mîkat hizasından önce girer.' },
    { ad: 'Mekke\'ye varış', sure: 7, sahne: { t: 'yol', yol: ['mikat', 'mekke'] }, ac: 'Yol boyunca telbiye getirilir. Mekke\'ye varılıp eşyalar yerleştirildikten sonra abdestli olarak Mescid-i Harâm\'a gidilir.' },
    { ad: 'Umre tavafı', etiket: 'Farz', sure: 16, sahne: { t: 'tavaf' }, ac: TAVAF + ' Telbiye, tavafa başlarken kesilir.', okunan: [TEKBIR, RABBENA], not: tavafNot(m) },
    { ad: 'Tavaf namazı ve zemzem', etiket: m === 'hanefi' || m === 'diyanet' ? 'Vacip' : undefined, sure: 6, sahne: { t: 'makam' }, ac: 'Tavaftan sonra iki rekât tavaf namazı kılınır; mümkünse Makâm-ı İbrâhim\'in arkasında, değilse Mescid-i Harâm\'ın uygun bir yerinde. Ardından zemzem içilir.' },
    { ad: 'Sa\'y', etiket: sayHukum(m), sure: 15, sahne: { t: 'say' }, ac: 'Safâ tepesinden başlanır, Merve\'ye gidilir ve dönülür. Safâ\'dan Merve\'ye bir gidiş bir şavttır; yedi şavt Merve\'de tamamlanır. Erkekler iki yeşil ışık arasında hızlıca yürür.' },
    { ad: 'Tıraş olup ihramdan çıkmak', etiket: m === 'safii' ? 'Farz (rükün)' : 'Vacip', sure: 6, sahne: { t: 'yol', yol: ['mekke'] }, ac: 'Erkekler saçlarını tıraş eder veya kısaltır, kadınlar saçlarının ucundan parmak boğumu kadar keser. Böylece ihramdan çıkılır ve umre tamamlanır.', not: sacNot[m] },
  ]
}

function hac(m: Kaynak): HacAdimi[] {
  const hanefi = m === 'hanefi' || m === 'diyanet', [vh, vn] = veda(m)
  return [
    { ad: 'Önce umre', etiket: 'Hac ayları', sure: 7, sahne: { t: 'yol', yol: ['mikat', 'mekke'] }, ac: 'Temettu haccında önce umre yapılır ve ihramdan çıkılır. Hac günlerine kadar Mekke\'de ihramsız beklenir. Türkiye\'den gidenler genellikle bu haccı yapar.' },
    { ad: 'Hac için ihram ve Mina', etiket: '8 Zilhicce · İhram farz', sure: 9, sahne: { t: 'yol', yol: ['mekke', 'mina'] }, ac: 'Mekke\'de hac niyetiyle yeniden ihrama girilir, telbiye getirilir. Geceyi Mina\'da geçirmek sünnettir.', okunan: [TELBIYE], not: 'Kalabalık sebebiyle birçok kafile Mina\'da kalmadan doğrudan Arafat\'a götürülür; bu hacca zarar vermez.' },
    { ad: 'Arafat vakfesi', etiket: '9 Zilhicce · Farz', sure: 9, sahne: { t: 'yol', yol: ['mina', 'arafat'] }, ac: 'Arefe günü öğle vaktinden itibaren Arafat\'ta durulur; dua, tövbe ve zikirle vakit geçirilir. Bu vakfe haccın en temel rüknüdür, kaçıran o yıl hacca yetişememiş olur. Güneş batana kadar Arafat\'tan ayrılmamak gerekir.', not: m === 'hanbeli' ? 'Hanbelî mezhebinde vakfenin vakti Arefe günü imsakla başlar.' : m === 'maliki' ? 'Mâlikî mezhebinde rükün olan vakfe, güneş battıktan sonra gecenin bir anında Arafat\'ta bulunmaktır.' : undefined },
    { ad: 'Müzdelife vakfesi', etiket: 'Bayram gecesi · Vacip', sure: 8, sahne: { t: 'yol', yol: ['arafat', 'muzdelife'] }, ac: 'Güneş battıktan sonra Müzdelife\'ye geçilir. Akşam ile yatsı, yatsı vaktinde birlikte kılınır. Şeytan taşlamada atılacak küçük taşlar toplanabilir.', not: hanefi ? 'Hanefî mezhebinde vacip olan vakfenin vakti, bayram sabahı imsak ile güneşin doğuşu arasıdır.' : m === 'maliki' ? 'Mâlikî mezhebinde vacip olan, yükleri indirecek kadar bir süre konaklamaktır.' : `${kaynakBilgi(m).ad} mezhebinde vacip olan, gece yarısından sonra Müzdelife\'de bulunmaktır.` },
    { ad: 'Büyük şeytanı taşlamak', etiket: 'Bayramın 1. günü · Vacip', sure: 10, sahne: { t: 'tas', cemre: 1 }, ac: 'Mina\'da büyük şeytana (Akabe Cemresi) yedi taş, teker teker atılır. Telbiye ilk taşla birlikte kesilir.', okunan: [TEKBIR] },
    { ad: 'Kurban ve tıraş', etiket: 'Bayramın 1. günü · Vacip', sure: 7, sahne: { t: 'yol', yol: ['mina'] }, ac: 'Şükür kurbanı kesilir, ardından tıraş olunur veya saç kısaltılır. Bundan sonra cinsel ilişki dışındaki ihram yasakları kalkar.', not: sacNot[m] + (hanefi ? ' Taşlama, kurban ve tıraşı bu sırayla yapmak Hanefî mezhebinde vaciptir.' : '') },
    { ad: 'Ziyaret tavafı', etiket: 'Farz', sure: 16, sahne: { t: 'tavaf' }, ac: 'Mekke\'ye inilip haccın farz olan tavafı yapılır. Kâbe sola alınarak yedi şavt dönülür. Bu tavafla ihram yasaklarının tamamı kalkar.', okunan: [TEKBIR, RABBENA], not: tavafNot(m) },
    { ad: 'Haccın sa\'yi', etiket: sayHukum(m), sure: 15, sahne: { t: 'say' }, ac: 'Safâ\'dan başlanıp Merve\'de biten yedi şavtlık sa\'y yapılır.' },
    { ad: 'Üç şeytanı taşlamak', etiket: 'Bayramın 2. ve 3. günü · Vacip', sure: 14, sahne: { t: 'tas', cemre: 3 }, ac: 'Her gün öğleden sonra sırasıyla küçük, orta ve büyük şeytana yedişer taş atılır; bir günde 21 taş eder. Küçük ve orta şeytandan sonra kenara çekilip dua edilir.', not: 'Bayramın 4. gününe kadar Mina\'da kalanlar o gün de taşlar. Hasta, yaşlı veya kalabalıkta zarar görecek kişi vekil tayin edebilir.' },
    { ad: 'Veda tavafı', etiket: vh, sure: 14, sahne: { t: 'tavaf' }, ac: 'Mekke\'den ayrılmadan önce son olarak Kâbe tavaf edilir ve hac tamamlanır.', not: vn },
  ]
}

/* ---------- Çizimler ---------- */
const YERLER: Record<Yer, { x: number; y: number; ad: string }> = {
  mikat: { x: 42, y: 196, ad: 'Mîkat' }, mekke: { x: 98, y: 92, ad: 'Mekke' }, mina: { x: 176, y: 104, ad: 'Mina' }, muzdelife: { x: 246, y: 142, ad: 'Müzdelife' }, arafat: { x: 312, y: 192, ad: 'Arafat' },
}
const SIRA: Yer[] = ['mikat', 'mekke', 'mina', 'muzdelife', 'arafat']
const Yazi = ({ x, y, children, b = 13, renk = 'var(--tx)', kalin }: { x: number; y: number; children: ReactNode; b?: number; renk?: string; kalin?: boolean }) => <text x={x} y={y} textAnchor="middle" fontSize={b} fontWeight={kalin ? 700 : 500} fill={renk}>{children}</text>
/** Tamamlanan sayıyı gösteren noktalar */
const Sayac = ({ n, toplam, x, y }: { n: number; toplam: number; x: number; y: number }) => <g>{Array.from({ length: toplam }, (_, i) => <circle key={i} cx={x + (i - (toplam - 1) / 2) * 17} cy={y} r="5.500" fill={i < n ? 'var(--gold)' : 'var(--bd)'} />)}</g>

function Harita({ yol, t }: { yol: Yer[]; t: number }) {
  // ara duraklardan geçerek ilerle
  const [a, b] = [SIRA.indexOf(yol[0]), SIRA.indexOf(yol[yol.length - 1])]
  const dur = a <= b ? SIRA.slice(a, b + 1) : SIRA.slice(b, a + 1).reverse()
  const o = Math.min(1, t / .7), y = o < .5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2
  const s = y * (dur.length - 1), k = Math.max(0, Math.min(dur.length - 2, Math.floor(s))), p = YERLER[dur[k]], q = YERLER[dur[k + 1] ?? dur[k]]
  const x = p.x + (q.x - p.x) * (s - k), yy = p.y + (q.y - p.y) * (s - k)
  const varis = yol[yol.length - 1]
  const gecilen = dur.slice(0, k + 1).map(d => `${YERLER[d].x},${YERLER[d].y}`).join(' ') + ` ${x},${yy}`
  return <>
    <path d="M0 58l34-26 30 20 40-34 36 32 34-20 42 28 40-32 38 30 34-18 32 22v200H0z" fill="var(--gold)" opacity=".12" />
    <path d="M0 246q90-26 180-8t180-10v32H0z" fill="var(--gold)" opacity=".14" />
    <polyline points={SIRA.map(d => `${YERLER[d].x},${YERLER[d].y}`).join(' ')} fill="none" stroke="var(--mu)" strokeWidth="2.500" strokeDasharray="2 8" strokeLinecap="round" opacity=".7" />
    {dur.length > 1 && <polyline points={gecilen} fill="none" stroke="var(--gold)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
    {SIRA.map(d => { const c = YERLER[d], on = d === varis; return <g key={d}>
      {on && <circle cx={c.x} cy={c.y} r="24" fill="var(--gold)" opacity=".25" className="uzuv-on" />}
      <circle cx={c.x} cy={c.y} r="16" fill={on ? 'var(--g)' : 'var(--card)'} stroke={on ? 'var(--gold)' : 'var(--bd)'} strokeWidth="2" />
      <YerIkon yer={d} x={c.x} y={c.y} renk={on ? '#e2c071' : 'var(--mu)'} />
      <Yazi x={c.x} y={c.y + 34} kalin={on}>{c.ad}</Yazi>
    </g> })}
    <g transform={`translate(${x} ${yy - 24})`}><path d="M0 12C-7 3-9 0-9-5a9 9 0 0 1 18 0c0 5-2 8-9 17z" fill="#c0432f" stroke="var(--card)" strokeWidth="1.500" /><circle cy="-5" r="3.200" fill="#fff" /></g>
    <Yazi x={300} y={250} b={10} renk="var(--mu)">ölçeksiz şema</Yazi>
  </>
}
function YerIkon({ yer, x, y, renk }: { yer: Yer; x: number; y: number; renk: string }) {
  const d: Record<Yer, string> = {
    mikat: 'M-7 7V-4a7 7 0 0 1 14 0V7', mekke: 'M-7-6h14V7H-7zM-7-1.500h14', mina: 'M-9 6l5-10 5 10zM1 6l4-8 4 8z',
    muzdelife: 'M3-7a7.500 7.500 0 1 0 4 11 6.500 6.500 0 0 1-4-11z', arafat: 'M-10 7L-2-7l4 6 2-3 6 11z',
  }
  return <path d={d[yer]} transform={`translate(${x} ${y})`} fill="none" stroke={renk} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
}

/** Kâbe'nin kuşbakışı şeması: Hacerülesved sağ altta; tavaf yönünde sağ kenar Makâm-ı İbrâhim, üst kenar Hatîm tarafıdır */
function TavafAlani() {
  return <>
    <circle cx="180" cy="126" r="112" fill="var(--card)" stroke="var(--bd)" />
    {[60, 78, 96].map(r => <circle key={r} cx="180" cy="126" r={r} fill="none" stroke="var(--bd)" strokeWidth="1.500" />)}
    <path d="M156 92v-3a24 24 0 0 1 48 0v3" fill="none" stroke="var(--mu)" strokeWidth="4" strokeLinecap="round" />
    <rect x="152" y="98" width="56" height="56" rx="3" fill="#17181c" /><rect x="156" y="102" width="48" height="48" fill="none" stroke="#e2c071" strokeWidth="3" />
    <circle cx="207" cy="153" r="6" fill="#0b0b0d" stroke="#d9dce2" strokeWidth="2.500" />
  </>
}
function Tavaf({ t }: { t: number }) {
  const sav = t * 7, n = Math.min(7, Math.floor(sav + 1e-6))
  // başlangıç: Hacerülesved hizası (sağ alt köşe); Kâbe solda kalacak şekilde saat yönünün tersine
  const aci = (45 - sav * 360) * Math.PI / 180, r = 78
  const nokta = (geri: number) => { const a = aci + geri; return [180 + r * Math.cos(a), 126 + r * Math.sin(a)] }
  return <>
    <TavafAlani />
    <path d="M211 157l66 66" stroke="#2e9e6b" strokeWidth="2.500" strokeDasharray="5 5" />
    <Yazi x={296} y={238} b={11} renk="#2e9e6b">başlangıç</Yazi>
    {[.62, .48, .34, .2].map((g, i) => { const [x, y] = nokta(Math.min(g, sav * 2 * Math.PI)); return <circle key={g} cx={x} cy={y} r={3 + i} fill="var(--gold)" opacity={.2 + i * .15} /> })}
    <circle cx={nokta(0)[0]} cy={nokta(0)[1]} r="9.500" fill="var(--g)" stroke="var(--gold)" strokeWidth="3" />
    <Yazi x={42} y={36} b={12} renk="var(--mu)">şavt</Yazi><Yazi x={42} y={68} b={34} renk="var(--g)" kalin>{n}</Yazi><Yazi x={42} y={86} b={12} renk="var(--mu)">/ 7</Yazi>
    <Yazi x={318} y={30} b={11} renk="var(--mu)">Hacerülesved</Yazi><path d="M318 36Q306 110 218 150" fill="none" stroke="var(--mu)" strokeWidth="1.200" strokeDasharray="3 3" />
    <Yazi x={98} y={26} b={11} renk="var(--mu)">Hatîm</Yazi><path d="M112 32L158 72" stroke="var(--mu)" strokeWidth="1.200" strokeDasharray="3 3" />
  </>
}
function Makam({ t }: { t: number }) {
  const [x, y] = [180 + 78 * Math.cos(Math.PI / 4) + (252 - 180 - 78 * Math.cos(Math.PI / 4)) * Math.min(1, t * 2.500), 126 + 78 * Math.sin(Math.PI / 4) * (1 - Math.min(1, t * 2.500))]
  return <><TavafAlani />
    <circle cx="228" cy="126" r="8" fill="#e2c071" stroke="#8f6a1c" strokeWidth="2" /><path d="M228 116V54" stroke="var(--mu)" strokeWidth="1.200" strokeDasharray="3 3" /><Yazi x={250} y={46} b={12}>Makâm-ı İbrâhim</Yazi>
    <circle cx={x} cy={y} r="9.500" fill="var(--g)" stroke="var(--gold)" strokeWidth="3" />
    {t > .4 && <Yazi x={302} y={130} b={12} renk="var(--g)" kalin>2 rekât</Yazi>}
  </>
}
function Say({ t }: { t: number }) {
  const s = t * 7, n = Math.min(7, Math.floor(s + 1e-6)), k = s - Math.floor(s), giden = Math.floor(s) % 2 === 0
  const o = t >= 1 ? 1 : giden ? k : 1 - k, x = 62 + o * 236
  return <>
    <path d="M14 160q14-58 48-58t48 58z" fill="var(--gold)" opacity=".5" /><path d="M250 160q14-58 48-58t48 58z" fill="var(--gold)" opacity=".5" />
    <rect x="14" y="158" width="332" height="22" rx="6" fill="var(--card)" stroke="var(--bd)" />
    <rect x="140" y="158" width="66" height="22" fill="#2e9e6b" opacity=".25" /><path d="M140 118v40M206 118v40" stroke="#2e9e6b" strokeWidth="3" strokeLinecap="round" /><circle cx="140" cy="114" r="5" fill="#2e9e6b" /><circle cx="206" cy="114" r="5" fill="#2e9e6b" />
    <Yazi x={173} y={102} b={11} renk="#2e9e6b">yeşil ışıklar</Yazi>
    <Yazi x={62} y={92} kalin>Safâ</Yazi><Yazi x={298} y={92} kalin>Merve</Yazi>
    <g transform={`translate(${x} 156)`}><path d="M0-4v-16" stroke="var(--g)" strokeWidth="13" strokeLinecap="round" /><circle cy="-34" r="7.500" fill="var(--g)" /></g>
    <Yazi x={180} y={40} b={30} renk="var(--g)" kalin>{n}<tspan fontSize="14" fill="var(--mu)"> / 7 şavt</tspan></Yazi>
    <Sayac n={n} toplam={7} x={180} y={212} />
    <Yazi x={180} y={238} b={11} renk="var(--mu)">{t >= 1 ? 'Merve\'de tamamlandı' : giden ? 'Safâ → Merve' : 'Merve → Safâ'}</Yazi>
  </>
}
function Taslama({ cemre, t }: { cemre: 1 | 3; t: number }) {
  const s = t * cemre, c = Math.min(cemre - 1, Math.floor(s)), ic = t >= 1 ? 1 : s - c, tas = ic * 7, n = Math.min(7, Math.floor(tas + .25)), k = Math.min(1, (tas - Math.floor(tas)) / .75)
  const yer = cemre === 3 ? [92, 194, 296] : [230], ad = cemre === 3 ? ['Küçük', 'Orta', 'Büyük'] : ['Büyük şeytan']
  const hx = yer[c], kx = hx - (cemre === 3 ? 62 : 130)
  return <>
    <path d="M0 200h360" stroke="var(--gold)" strokeWidth="3" opacity=".6" />
    {yer.map((x, i) => { const g = cemre === 3 ? 30 : 74, on = i === c; return <g key={x}><path d={`M${x - g / 2} 196q${g / 2}-14 ${g} 0z`} fill="var(--gold)" opacity=".4" /><rect x={x - g / 2 + 5} y="92" width={g - 10} height="100" rx="5" fill={on ? '#8d8578' : '#b9b2a5'} /><Yazi x={x} y={80} b={12} kalin={on}>{ad[i]}</Yazi></g> })}
    <g transform={`translate(${kx} 198)`}><path d="M0-6v-34" stroke="var(--g)" strokeWidth="15" strokeLinecap="round" /><circle cy="-58" r="9" fill="var(--g)" /><path d="M4-38l12-16" stroke="#3aa877" strokeWidth="6" strokeLinecap="round" /></g>
    {ic < 1 && k < 1 && <circle cx={kx + 16 + (hx - kx - 30) * k} cy={144 - Math.sin(k * Math.PI) * 22 + k * 6} r="4" fill="#5a4a33" />}
    <Yazi x={180} y={38} b={28} renk="var(--g)" kalin>{n}<tspan fontSize="14" fill="var(--mu)"> / 7 taş</tspan></Yazi>
    <Sayac n={n} toplam={7} x={180} y={228} />
  </>
}

function Cizim({ a, t }: { a: HacAdimi; t: number }) {
  const s = a.sahne
  return <svg viewBox="0 0 360 260" role="img" aria-label={a.ad}>
    {s.t === 'yol' ? <Harita yol={s.yol} t={t} /> : s.t === 'tavaf' ? <Tavaf t={t} /> : s.t === 'say' ? <Say t={t} /> : s.t === 'makam' ? <Makam t={t} /> : <Taslama cemre={s.cemre} t={t} />}
  </svg>
}

export default function Hac() {
  const [m] = useMezhep()
  const [tur, setTur] = useState<'umre' | 'hac'>('umre')
  return <Page title="Hac ve Umre Rehberi" source={<>Adımlar Diyanet İşleri Başkanlığı'nın hac ve umre anlatımı esas alınarak özetlenmiştir; mezhep farkları tercih edilen görüşlere göredir. Çizimler ölçeksiz şemadır. Yolculukta kafilenizdeki din görevlisinin yönlendirmesini esas alınız.</>}>
    <Tabs tabs={[['umre', 'Umre'], ['hac', 'Hac (Temettu)']]} value={tur} onChange={setTur} />
    <AdimOynatici key={tur + m} adimlar={tur === 'umre' ? umre(m) : hac(m)} ciz={(a, _i, t) => <Cizim a={a} t={t} />} />
    <p className="muted"><small>Hükümler <b>{kaynakBilgi(m).ad}</b>{m === 'diyanet' ? ' (Hanefî)' : ''} mezhebine göredir. <Link to="/mezhep">Mezhebimi değiştir →</Link></small></p>
    <div className="card"><h2 style={{ marginTop: 0 }}>İhramlıyken yasak olanlar</h2>
      <ul className="hac-liste"><li>Saç, sakal ve tırnak kesmek</li><li>Koku sürünmek, kokulu ürün kullanmak</li><li>Cinsel ilişki ve ona götüren davranışlar</li><li>Kara hayvanı avlamak</li><li>Kavga etmek, kötü söz söylemek</li><li>Erkeklerin dikişli elbise giymesi ve başını örtmesi</li><li>Kadınların yüzünü örtmesi</li></ul></div>
    <div className="row"><Link className="btn" to="/mezhep?k=Hac%20ve%20Umre">Mezheplere göre hac hükümleri</Link><Link className="btn" to="/fetva?k=Hac%20ve%20Umre">Hac ve umre soruları</Link></div>
  </Page>
}
