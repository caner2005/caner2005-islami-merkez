// Namaz duruşlarının sade, yüzsüz çizimleri (yandan görünüş, kıble sağda)
type P = [number, number]
type Poz = { bas: P; govde: [P, P]; kol: P[]; bacak: P[]; ayak?: [P, P]; not?: string }
const ayakta = (kol: P[]): Poz => ({ bas: [105, 38], govde: [[105, 62], [105, 122]], kol, bacak: [[105, 122], [106, 160], [106, 192]], ayak: [[104, 195], [126, 196]] })
const oturus: Poz = { bas: [88, 82], govde: [[85, 104], [78, 166]], kol: [[85, 110], [100, 142], [124, 168]], bacak: [[78, 168], [128, 190], [86, 194]], ayak: [[62, 197], [96, 197]] }
export const POZLAR: Record<string, Poz> = {
  ayakta: ayakta([[105, 70], [106, 98], [108, 124]]),
  tekbir: ayakta([[105, 70], [86, 76], [94, 42]]),
  kiyam: ayakta([[105, 70], [97, 100], [118, 110]]),
  ruku: { bas: [160, 114], govde: [[140, 116], [82, 118]], kol: [[136, 122], [114, 140], [94, 154]], bacak: [[82, 118], [84, 158], [84, 192]], ayak: [[82, 195], [102, 196]] },
  secde: { bas: [146, 183], govde: [[126, 170], [70, 152]], kol: [[124, 174], [140, 190], [158, 197]], bacak: [[70, 152], [82, 194], [44, 186]], ayak: [[44, 186], [36, 197]] },
  celse: oturus,
  kade: oturus,
  selam: { ...oturus, not: 'selam' },
}

export function NamazSekil({ poz, boy = 150 }: { poz: keyof typeof POZLAR; boy?: number }) {
  const p = POZLAR[poz]
  const cizgi = (pts: P[], w: number, renk = 'var(--g)') => <polyline points={pts.map(x => x.join(',')).join(' ')} fill="none" stroke={renk} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  return <svg viewBox="0 0 220 215" width={boy} height={boy * 215 / 220} role="img" aria-label={poz} className="namaz-sekil">
    <rect x="18" y="199" width="184" height="9" rx="3" fill="#c9a646" opacity=".75" />
    <text x="200" y="20" textAnchor="end" fontSize="12" fill="var(--mu)">Kıble →</text>
    {cizgi(p.bacak, 15)}
    {p.ayak && cizgi(p.ayak, 10)}
    {cizgi(p.govde, 24)}
    <circle cx={p.bas[0]} cy={p.bas[1]} r="15" fill="var(--g)" />
    {cizgi(p.kol, 15, 'var(--card)')}
    {cizgi(p.kol, 10, '#3aa877')}
    {p.not === 'selam' && <g fill="none" stroke="#c9a646" strokeWidth="3" strokeLinecap="round"><path d="M70 56 q18 -16 36 0" /><path d="M100 50 l7 6 -9 3" /><text x="88" y="40" textAnchor="middle" fontSize="11" fill="var(--mu)" stroke="none">sağa, sonra sola</text></g>}
  </svg>
}
