import { AdimOynatici, type Adim } from './AdimOynatici'
import { kaynakBilgi, useMezhep, type Kaynak } from './mezhep'

type Uzuv = 'eller' | 'agiz' | 'burun' | 'yuz' | 'sagKol' | 'solKol' | 'bas' | 'kulak' | 'sagAyak' | 'solAyak'
/** kez: kaç defa yıkanacağı; mesh: su akıtılmaz, ıslak elle silinir */
type AbdestAdimi = Adim & { uzuv?: Uzuv; kez?: number; mesh?: boolean }

function adimlar(m: Kaynak): AbdestAdimi[] {
  const hanefi = m === 'hanefi' || m === 'diyanet'
  const agizNot = m === 'hanbeli' ? 'Hanbelî mezhebinde ağza ve burna su vermek farzdır.' : undefined
  return [
    { ad: 'Niyet ve besmele', sure: 5, ac: '“Niyet ettim Allah rızası için abdest almaya” diye niyet edilir, “Bismillâhirrahmânirrahîm” denir.', etiket: hanefi ? 'Sünnet' : 'Niyet farz', not: hanefi ? undefined : `${kaynakBilgi(m).ad} mezhebinde niyet abdestin farzlarındandır.` },
    { ad: 'Elleri yıkamak', uzuv: 'eller', kez: 3, sure: 6, ac: 'Eller bileklere kadar yıkanır, parmak araları ovulur. Yüzük varsa oynatılır.' },
    { ad: 'Ağza su vermek', uzuv: 'agiz', kez: 3, sure: 6, ac: 'Sağ elle ağza su alınıp çalkalanır.', etiket: m === 'hanbeli' ? 'Farz' : undefined, not: agizNot },
    { ad: 'Burna su vermek', uzuv: 'burun', kez: 3, sure: 6, ac: 'Sağ elle burna su çekilir, sol elle temizlenir.', etiket: m === 'hanbeli' ? 'Farz' : undefined, not: agizNot },
    { ad: 'Yüzü yıkamak', uzuv: 'yuz', kez: 3, sure: 6, etiket: 'Farz', ac: 'Alnın saç bitiminden çene altına, bir kulak yumuşağından diğerine kadar bütün yüz yıkanır.' },
    { ad: 'Sağ kolu yıkamak', uzuv: 'sagKol', kez: 3, sure: 6, etiket: 'Farz', ac: 'Sağ kol, dirsek dahil yıkanır.' },
    { ad: 'Sol kolu yıkamak', uzuv: 'solKol', kez: 3, sure: 6, etiket: 'Farz', ac: 'Sol kol, dirsek dahil yıkanır.' },
    {
      ad: 'Başı meshetmek', uzuv: 'bas', kez: 1, mesh: true, sure: 5, etiket: 'Farz',
      ac: hanefi ? 'Eller ıslatılıp başın en az dörtte biri meshedilir. Başın tamamını meshetmek sünnettir.' : m === 'safii' ? 'Islak elle başın bir kısmını meshetmek yeterlidir. Başın tamamını meshetmek sünnettir.' : 'Islak ellerle başın tamamı meshedilir.',
      not: m === 'maliki' || m === 'hanbeli' ? `${kaynakBilgi(m).ad} mezhebinde başın tamamını meshetmek farzdır.` : undefined,
    },
    {
      ad: hanefi ? 'Kulakları ve boynu meshetmek' : 'Kulakları meshetmek', uzuv: 'kulak', kez: 1, mesh: true, sure: 5,
      ac: 'Şehadet parmaklarıyla kulakların içi, başparmaklarla arkası meshedilir.' + (hanefi ? ' Ardından ellerin dış yüzüyle boyun meshedilir.' : ''),
    },
    { ad: 'Sağ ayağı yıkamak', uzuv: 'sagAyak', kez: 3, sure: 6, etiket: 'Farz', ac: 'Sağ ayak topuklarla birlikte yıkanır, parmak araları ovulur.' },
    {
      ad: 'Sol ayağı yıkamak', uzuv: 'solAyak', kez: 3, sure: 6, etiket: 'Farz', ac: 'Sol ayak topuklarla birlikte yıkanır, parmak araları ovulur.',
      not: m === 'safii' ? 'Şâfiî mezhebinde uzuvları bu sırayla yıkamak (tertip) da farzdır.' : m === 'hanbeli' ? 'Hanbelî mezhebinde sıraya uymak ve ara vermeden yıkamak da farzdır.' : m === 'maliki' ? 'Mâlikî mezhebinde uzuvları ovmak ve ara vermeden yıkamak da farzdır.' : undefined,
    },
    {
      ad: 'Dua', sure: 6, ac: 'Abdest tamamlanınca kelime-i şehadet getirmek güzeldir (Müslim, Tahâret 17).',
      okunan: [{ ar: 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', ok: 'Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve resûlüh', an: 'Allah\'tan başka ilah olmadığına, Muhammed\'in O\'nun kulu ve elçisi olduğuna şahitlik ederim.' }],
    },
  ]
}

const SU = '#2f9bdc'
// damlaların başladığı yerler; kişi bize dönüktür, sağı resmin solundadır
const DAMLA: Record<Uzuv, [number, number][]> = {
  eller: [[52, 148], [168, 148], [60, 156], [160, 156]], agiz: [[104, 68], [116, 68]], burun: [[106, 58], [114, 58]], yuz: [[94, 56], [110, 72], [126, 56]],
  sagKol: [[66, 112], [58, 130], [60, 140]], solKol: [[154, 112], [162, 130], [160, 140]], bas: [], kulak: [], sagAyak: [[80, 222], [92, 226]], solAyak: [[128, 226], [140, 222]],
}

function AbdestCizim({ a, t }: { a: AbdestAdimi; t: number }) {
  const u = a.uzuv, on = (x: Uzuv) => u === x
  const g = 'var(--g)', ten = '#e8c9a0'
  const say = a.kez ? Math.min(a.kez, Math.floor(t * a.kez) + 1) : 0
  return <svg viewBox="0 0 220 262" role="img" aria-label={a.ad}>
    <text x="30" y="250" fontSize="11" fill="var(--mu)" textAnchor="middle">sağ</text><text x="190" y="250" fontSize="11" fill="var(--mu)" textAnchor="middle">sol</text>
    {/* bacaklar, gövde */}
    <path d="M96 168v40M124 168v40" stroke={g} strokeWidth="21" strokeLinecap="round" />
    <path d="M96 208v20M124 208v20" stroke={ten} strokeWidth="13" strokeLinecap="round" />
    <path d="M78 104q0-14 16-14h32q16 0 16 14v66q0 8-8 8H86q-8 0-8-8z" fill={g} />
    {/* kollar: omuzdan dirseğe kumaş, dirsekten ele ten */}
    <path d="M84 100L66 122M136 100l18 22" stroke={g} strokeWidth="17" strokeLinecap="round" />
    <path d="M64 124L56 146" stroke={on('sagKol') ? SU : ten} strokeWidth="13" strokeLinecap="round" className={on('sagKol') ? 'uzuv-on' : ''} />
    <path d="M156 124l8 22" stroke={on('solKol') ? SU : ten} strokeWidth="13" strokeLinecap="round" className={on('solKol') ? 'uzuv-on' : ''} />
    {/* eller */}
    {([54, 166] as const).map((x, i) => <circle key={x} cx={x} cy="153" r="10" fill={on('eller') || on(i ? 'solKol' : 'sagKol') ? SU : ten} className={on('eller') ? 'uzuv-on' : ''} />)}
    {/* ayaklar */}
    <ellipse cx="91" cy="234" rx="17" ry="9" fill={on('sagAyak') ? SU : ten} className={on('sagAyak') ? 'uzuv-on' : ''} />
    <ellipse cx="129" cy="234" rx="17" ry="9" fill={on('solAyak') ? SU : ten} className={on('solAyak') ? 'uzuv-on' : ''} />
    {/* boyun, kulaklar, baş */}
    <rect x="101" y="76" width="18" height="18" rx="6" fill={on('kulak') && a.ad.includes('boyn') ? SU : ten} />
    <circle cx="81" cy="54" r="7" fill={on('kulak') ? SU : ten} className={on('kulak') ? 'uzuv-on' : ''} /><circle cx="139" cy="54" r="7" fill={on('kulak') ? SU : ten} className={on('kulak') ? 'uzuv-on' : ''} />
    <ellipse cx="110" cy="54" rx="28" ry="32" fill={on('yuz') ? SU : ten} className={on('yuz') ? 'uzuv-on' : ''} />
    <path d="M81 50q0-31 29-31t29 31q-9-15-29-15T81 50z" fill={on('bas') ? SU : '#5b4030'} className={on('bas') ? 'uzuv-on' : ''} />
    {on('agiz') && <ellipse cx="110" cy="70" rx="11" ry="6" fill={SU} className="uzuv-on" />}
    {on('burun') && <ellipse cx="110" cy="58" rx="6" ry="8" fill={SU} className="uzuv-on" />}
    {/* akan su */}
    {u && !a.mesh && DAMLA[u].map(([x, y], i) => <path key={u + i} d={`M${x} ${y}q-5 7 0 10q5-3 0-10z`} fill={SU} className="su-damla" style={{ animationDelay: i * .27 + 's' }} />)}
    {/* sayaç */}
    {a.kez && <g>{Array.from({ length: a.kez }, (_, i) => { const y = 131 + (i - (a.kez! - 1) / 2) * 34, d = i < say; return <g key={i}><circle cx="200" cy={y} r="13" fill={d ? SU : 'var(--card)'} stroke={d ? SU : 'var(--bd)'} strokeWidth="2" /><text x="200" y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={d ? '#fff' : 'var(--mu)'}>{i + 1}</text></g> })}
      <text x="200" y={131 + a.kez * 17 + 14} textAnchor="middle" fontSize="11" fill="var(--mu)">{a.mesh ? 'mesh' : 'kez'}</text></g>}
  </svg>
}

export function AbdestAdimAdim() {
  const [m] = useMezhep()
  return <section>
    <h2 className="bolum-baslik">Adım adım abdest</h2>
    <AdimOynatici key={m} adimlar={adimlar(m)} ciz={(a, _i, t) => <AbdestCizim a={a} t={t} />} />
    <p className="muted"><small><b>{kaynakBilgi(m).ad}</b>{m === 'diyanet' ? ' (Hanefî)' : ''} anlatımıdır. Çizimdeki kişi size dönüktür; onun sağı resmin solundadır.</small></p>
  </section>
}
