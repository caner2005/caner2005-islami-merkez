import { useState } from 'react'
import { DUALAR } from '../content/dualar'
import { AdimOynatici, type Adim, type Okunan } from './AdimOynatici'
import { kaynakBilgi, useMezhep, type Kaynak } from './mezhep'
import { NamazCizim, pozAra, POZLAR, type PozAd } from './NamazSekil'

type NamazAdimi = Adim & { poz: PozAd[]; selam?: 'sag' | 'sol' }

const TEKBIR: Okunan = { ar: 'اَللّٰهُ أَكْبَرُ', ok: 'Allâhu ekber', an: 'Allah en büyüktür.' }
const dua = (ad: string): Okunan[] => { const d = DUALAR.namazda.find(x => x.ad.startsWith(ad)); return d ? [{ ad: d.ad, ar: d.ar, ok: d.ok, an: d.an }] : [] }

/** İki rekâtlı bir namazın, seçili mezhebe göre adımları (tek başına kılan kişi için) */
function adimlar(m: Kaynak, kadin: boolean): NamazAdimi[] {
  const hanefi = m === 'hanefi' || m === 'diyanet'
  // Şâfiî ve Hanbelîlerde rükûya giderken ve kalkarken de eller kaldırılır
  const elKaldir = m === 'safii' || m === 'hanbeli'
  const omuz = kadin || !hanefi
  const tekbir: PozAd = omuz ? 'tekbirOmuz' : 'tekbir'
  const kiyam: PozAd = m === 'maliki' ? 'ayakta' : m === 'safii' ? 'kiyamOrta' : hanefi && kadin ? 'kiyamGogus' : 'kiyam'
  const elYeri = m === 'maliki' ? 'Mâlikî mezhebinin meşhur görüşüne göre farz namazlarda eller bağlanmaz, yanlara salınır.'
    : m === 'safii' ? 'Sağ el sol elin üzerine konur; göğsün altında, göbeğin üstünde bağlanır.'
      : hanefi && kadin ? 'Sağ el sol elin üzerine konur ve göğüs üzerinde bağlanır.' : 'Sağ el sol elin üzerine konur ve göbeğin altında bağlanır.'
  const topla = kadin ? 'Kadınlar kollarını ve bedenlerini toplu tutar; çizim erkeklerin duruşunu gösterir.' : undefined

  const rekat = (r: 1 | 2): NamazAdimi[] => [
    {
      ad: 'Kıyam ve kıraat', etiket: r + '. rekât', sure: 9, poz: r === 1 ? [kiyam] : ['diz', kiyam],
      ac: r === 1 ? elYeri + (m === 'maliki' ? ' Başlangıç duası ve besmele okunmadan doğrudan Fâtiha\'ya geçilir, ardından bir sure okunur.' : m === 'safii' ? ' Başlangıç duasından sonra eûzü-besmele çekilir; besmele Fâtiha\'nın bir ayeti sayılır. Fâtiha ve bir sure okunur.' : ' Sübhâneke\'den sonra eûzü-besmele çekilir, Fâtiha ve bir sure okunur.')
        : m === 'maliki' ? 'Tekbirle ayağa kalkılır. Fâtiha ve bir sure okunur.' : 'Tekbirle ayağa kalkılır. Besmele, Fâtiha ve bir sure okunur; Sübhâneke okunmaz.',
      okunan: r === 1 && (hanefi || m === 'hanbeli') ? dua('Sübhâneke') : undefined,
      not: r === 1 && m === 'safii' ? 'Şâfiî mezhebinde başlangıç duası olarak “Veccehtü vechiye…” duası tercih edilir.' : undefined,
    },
    {
      ad: 'Rükû', etiket: r + '. rekât', sure: 6, poz: elKaldir ? [tekbir, 'ruku'] : ['ruku'],
      ac: (elKaldir ? 'Eller tekrar kaldırılarak' : 'Eller kaldırılmadan') + ' “Allâhu ekber” denir ve eğilinir. Eller dizleri kavrar, sırt düz tutulur.',
      okunan: [{ ar: 'سُبْحَانَ رَبِّيَ الْعَظ۪يمِ', ok: 'Sübhâne rabbiye\'l-azîm', an: 'Yüce Rabbimi her türlü eksiklikten uzak tutarım.', kez: '3 defa' }],
      not: topla,
    },
    {
      ad: 'Kavme (doğrulma)', etiket: r + '. rekât', sure: 5, poz: elKaldir ? [tekbir, 'ayakta'] : ['ayakta'],
      ac: 'Rükûdan doğrulup dimdik durulur; beden sakinleşene kadar beklenir.' + (elKaldir ? ' Doğrulurken eller yine kaldırılır.' : ''),
      okunan: [{ ar: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۞ رَبَّنَا لَكَ الْحَمْدُ', ok: 'Semi\'allâhu limen hamideh · Rabbenâ leke\'l-hamd', an: 'Allah kendisine hamd edeni işitir. Rabbimiz, hamd sanadır.' }],
    },
    {
      ad: 'Birinci secde', etiket: r + '. rekât', sure: 7, poz: ['diz', 'secde'],
      ac: '“Allâhu ekber” diyerek secdeye gidilir. Alın, burun, iki el, iki diz ve ayak parmakları yere değer.',
      okunan: [{ ar: 'سُبْحَانَ رَبِّيَ الْأَعْلٰى', ok: 'Sübhâne rabbiye\'l-a\'lâ', an: 'En yüce olan Rabbimi her türlü eksiklikten uzak tutarım.', kez: '3 defa' }],
      not: m === 'maliki' ? 'Mâlikî mezhebinde secdeye inerken önce eller, sonra dizler yere konur.' : topla,
    },
    { ad: 'Celse (iki secde arası)', etiket: r + '. rekât', sure: 5, poz: ['celse'], ac: '“Allâhu ekber” diyerek oturulur, eller uylukların üzerine konur ve kısa bir süre durulur.', okunan: [TEKBIR] },
    { ad: 'İkinci secde', etiket: r + '. rekât', sure: 6, poz: ['secde'], ac: r === 1 ? 'Tekbirle ikinci kez secdeye gidilir ve aynı tesbih okunur. Böylece birinci rekât tamamlanır.' : 'Tekbirle ikinci kez secdeye gidilir ve aynı tesbih okunur.', okunan: [{ ar: 'سُبْحَانَ رَبِّيَ الْأَعْلٰى', ok: 'Sübhâne rabbiye\'l-a\'lâ', kez: '3 defa' }] },
  ]
  const selam: Okunan = { ar: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ', ok: 'Esselâmü aleyküm ve rahmetullâh', an: 'Allah\'ın selâmı ve rahmeti üzerinize olsun.' }
  return [
    { ad: 'Hazırlık ve niyet', sure: 6, poz: ['ayakta'], ac: 'Abdestli olarak, temiz bir yerde, avret yerleri örtülü şekilde kıbleye dönülür. Hangi namazın kılınacağına kalben niyet edilir.' },
    { ad: 'İftitah tekbiri', sure: 5, poz: [tekbir], ac: `Eller ${omuz ? 'omuz' : 'kulak'} hizasına kaldırılıp tekbir alınır. Namaz bu tekbirle başlar.`, okunan: [TEKBIR] },
    ...rekat(1), ...rekat(2),
    {
      ad: 'Son oturuş', etiket: '2. rekât', sure: 12, poz: ['kade'], ac: 'Oturulur. Ettehiyyâtü, ardından Allâhümme Salli, Bârik ve Rabbenâ duaları okunur.', okunan: dua('Ettehiyyâtü'),
      not: m === 'safii' ? 'Şâfiî mezhebinde son oturuşta teverrük yapılır: sol ayak sağ taraftan çıkarılıp yere oturulur. Ettehiyyâtü\'nün Şâfiîlerde tercih edilen metni burada yazılandan biraz farklıdır.'
        : m === 'maliki' ? 'Mâlikî mezhebinde bütün oturuşlarda teverrük yapılır: sol ayak sağ taraftan çıkarılıp yere oturulur. Ettehiyyâtü\'nün Mâlikîlerde tercih edilen metni burada yazılandan biraz farklıdır.'
          : hanefi && kadin ? 'Kadınlar ayaklarını sağ tarafa çıkarıp yere oturur; çizim erkeklerin oturuşunu gösterir.' : undefined,
    },
    ...(m === 'maliki'
      ? [{ ad: 'Selam', sure: 5, poz: ['selam'] as PozAd[], selam: 'sag' as const, ac: 'Sağa doğru bir kez selam verilir ve namaz tamamlanır.', okunan: [{ ar: 'اَلسَّلَامُ عَلَيْكُمْ', ok: 'Esselâmü aleyküm', an: 'Allah\'ın selâmı üzerinize olsun.' }], not: 'Mâlikî mezhebinde tek başına kılan kişiye bir selam yeterlidir ve farzdır.' }]
      : [
        { ad: 'Sağa selam', sure: 4, poz: ['selam'] as PozAd[], selam: 'sag' as const, ac: 'Baş önce sağa çevrilir ve selam verilir.', okunan: [selam] },
        { ad: 'Sola selam', sure: 5, poz: ['selam'] as PozAd[], selam: 'sol' as const, ac: 'Baş sola çevrilir ve aynı şekilde selam verilir. Namaz tamamlanır.', okunan: [selam], not: hanefi ? 'Hanefî mezhebinde iki selam da vaciptir.' : m === 'safii' ? 'Şâfiî mezhebinde birinci selam farz, ikincisi sünnettir.' : 'Hanbelî mezhebinin meşhur görüşüne göre iki selam da farzdır.' },
      ]),
  ]
}

const yumusak = (x: number) => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2
/** Önceki adımın duruşundan bu adımın duruşlarına sırayla geçer */
function anlikPoz(l: NamazAdimi[], i: number, t: number) {
  const kareler = [l[i - 1]?.poz.at(-1) ?? l[i].poz[0], ...l[i].poz], sn = t * l[i].sure / .75
  const k = Math.min(kareler.length - 2, Math.floor(sn))
  return pozAra(POZLAR[kareler[k]], POZLAR[kareler[k + 1]], yumusak(Math.min(1, sn - k)))
}

export function NamazAdimAdim() {
  const [m] = useMezhep()
  const [kadin, setKadin] = useState(false)
  const l = adimlar(m, kadin)
  return <section>
    <div className="bolum-ust"><h2 className="bolum-baslik">Adım adım namaz</h2>
      <div className="cinsiyet" role="group" aria-label="Anlatım">{([[false, 'Erkek'], [true, 'Kadın']] as const).map(([v, ad]) => <button key={ad} type="button" aria-pressed={kadin === v} className={kadin === v ? 'on' : ''} onClick={() => setKadin(v)}>{ad}</button>)}</div></div>
    <AdimOynatici key={m} adimlar={l} ciz={(a, i, t) => <NamazCizim p={anlikPoz(l, i, t)} selam={a.selam} etiket={a.ad} />} />
    <p className="muted"><small>İki rekâtlı bir namazı tek başına kılan kişi için <b>{kaynakBilgi(m).ad}</b>{m === 'diyanet' ? ' (Hanefî)' : ''} anlatımıdır. Mezhebinizi Mezhebim bölümünden değiştirebilirsiniz. Çizimler duruşu ana hatlarıyla gösterir.</small></p>
  </section>
}
