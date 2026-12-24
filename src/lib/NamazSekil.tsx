// Namaz duruşlarının sade, yüzsüz çizimleri (yandan görünüş, kıble sağda)
type P = [number, number]
export type Poz = { bas: P; govde: [P, P]; kol: [P, P, P]; bacak: [P, P, P]; ayak: [P, P] }
const ayakta = (kol: [P, P, P]): Poz => ({ bas: [105, 38], govde: [[105, 64], [105, 122]], kol, bacak: [[105, 122], [106, 160], [106, 192]], ayak: [[104, 195], [126, 196]] })
const oturus: Poz = { bas: [88, 80], govde: [[85, 105], [78, 166]], kol: [[85, 112], [98, 143], [122, 168]], bacak: [[78, 170], [128, 190], [86, 194]], ayak: [[62, 197], [96, 197]] }
export const POZLAR = {
  ayakta: ayakta([[105, 72], [106, 99], [109, 125]]),
  /** eller kulak hizasında */
  tekbir: ayakta([[105, 72], [120, 84], [119, 44]]),
  /** eller omuz hizasında */
  tekbirOmuz: ayakta([[105, 72], [119, 92], [122, 62]]),
  /** eller göbek altında */
  kiyam: ayakta([[105, 72], [96, 100], [121, 113]]),
  /** eller göğüs altında, göbek üstünde */
  kiyamOrta: ayakta([[105, 72], [96, 98], [121, 97]]),
  /** eller göğüs üzerinde */
  kiyamGogus: ayakta([[105, 72], [96, 95], [121, 82]]),
  ruku: { bas: [162, 114], govde: [[138, 116], [82, 118]], kol: [[134, 121], [116, 140], [92, 156]], bacak: [[82, 118], [84, 158], [84, 192]], ayak: [[82, 195], [102, 196]] },
  /** secdeye giderken ve kalkarken dizler üzerinde ara duruş */
  diz: { bas: [92, 80], govde: [[89, 105], [82, 150]], kol: [[89, 112], [96, 136], [104, 158]], bacak: [[82, 152], [88, 192], [46, 188]], ayak: [[46, 188], [38, 197]] },
  secde: { bas: [148, 182], govde: [[126, 168], [72, 152]], kol: [[120, 166], [138, 174], [157, 196]], bacak: [[70, 154], [84, 193], [44, 187]], ayak: [[44, 187], [36, 197]] },
  celse: oturus,
  kade: oturus,
  selam: oturus,
} satisfies Record<string, Poz>
export type PozAd = keyof typeof POZLAR

const ara = (a: P, b: P, o: number): P => [a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o]
/** İki duruş arasındaki ara duruş (o: 0–1) */
export const pozAra = (a: Poz, b: Poz, o: number): Poz => ({
  bas: ara(a.bas, b.bas, o), govde: [ara(a.govde[0], b.govde[0], o), ara(a.govde[1], b.govde[1], o)],
  kol: [ara(a.kol[0], b.kol[0], o), ara(a.kol[1], b.kol[1], o), ara(a.kol[2], b.kol[2], o)],
  bacak: [ara(a.bacak[0], b.bacak[0], o), ara(a.bacak[1], b.bacak[1], o), ara(a.bacak[2], b.bacak[2], o)],
  ayak: [ara(a.ayak[0], b.ayak[0], o), ara(a.ayak[1], b.ayak[1], o)],
})

/** selam: 'iki' eski özet çiziminde, 'sag'/'sol' adım adım anlatımda */
export function NamazCizim({ p, selam, boy, etiket }: { p: Poz; selam?: 'iki' | 'sag' | 'sol'; boy?: number; etiket: string }) {
  const cizgi = (pts: P[], w: number, renk = 'var(--g)') => <polyline points={pts.map(x => x.map(y => y.toFixed(1)).join(',')).join(' ')} fill="none" stroke={renk} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  // takke, başın gövdeye göre üst tarafında durur
  const aci = Math.atan2(p.bas[1] - p.govde[0][1], p.bas[0] - p.govde[0][0]) * 180 / Math.PI + 90
  return <svg viewBox="0 0 220 215" width={boy} height={boy && boy * 215 / 220} role="img" aria-label={etiket} className="namaz-sekil">
    <rect x="18" y="199" width="184" height="9" rx="3" fill="#c9a646" opacity=".85" />
    <path d="M18 201v5M14 201v5M10 201v5M202 201v5M206 201v5M210 201v5" stroke="#c9a646" strokeWidth="1.600" opacity=".7" />
    <text x="204" y="18" textAnchor="end" fontSize="11" fill="var(--mu)">Kıble →</text>
    {cizgi(p.bacak, 17)}
    {cizgi(p.ayak, 10)}
    {cizgi(p.govde, 27)}
    <circle cx={p.bas[0]} cy={p.bas[1]} r="15.500" fill="var(--g)" />
    <path d="M-15.500-3a15.500 15.500 0 0 1 31 0z" transform={`translate(${p.bas[0].toFixed(1)} ${p.bas[1].toFixed(1)}) rotate(${aci.toFixed(1)})`} fill="#e2c071" />
    {cizgi(p.kol, 15, 'var(--card)')}
    {cizgi(p.kol, 10.5, '#3aa877')}
    <circle cx={p.kol[2][0]} cy={p.kol[2][1]} r="6" fill="#e2c071" />
    {selam && <g fill="none" stroke="#c9a646" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {selam === 'sol' ? <path d="M106 56q-18-16-36 0m-1-8l1 8 8-1" /> : <path d="M70 56q18-16 36 0m1-8l-1 8-8-1" />}
      <text x="88" y="36" textAnchor="middle" fontSize="11" fill="var(--mu)" stroke="none">{selam === 'iki' ? 'sağa, sonra sola' : selam === 'sag' ? 'sağa selam' : 'sola selam'}</text></g>}
  </svg>
}

export const NamazSekil = ({ poz, boy = 150 }: { poz: PozAd; boy?: number }) => <NamazCizim p={POZLAR[poz]} boy={boy} etiket={poz} selam={poz === 'selam' ? 'iki' : undefined} />
