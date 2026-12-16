// Harflerin çıkış yerleri (mahreç) ve sıfatları — geleneksel tecvid öğretimine göre özet (Diyanet Kur'an-ı Kerim Okuma ve Tecvid ders kitapları esas alınmıştır)
export type Mahrec = { ad: string; yer: string; harfler: string; nasil: string }
export const MAHRECLER: Mahrec[] = [
  { ad: 'Cevf (ağız ve boğaz boşluğu)', yer: 'Ağız ve boğazın iç boşluğu', harfler: 'ا و ي', nasil: 'Med (uzatma) harfleri: üstünden sonraki elif, ötreden sonraki sakin vav, esreden sonraki sakin ye. Ses bir yere dayanmadan, boşlukta uzatılarak çıkar.' },
  { ad: 'Boğazın en dibi', yer: 'Göğse yakın, boğazın en alt kısmı', harfler: 'ء ه', nasil: 'Hemze sesi kısa ve kesik bir patlamayla, He ise göğüsten gelen yumuşak bir nefesle çıkar.' },
  { ad: 'Boğazın ortası', yer: 'Gırtlağın orta kısmı', harfler: 'ع ح', nasil: 'Ayn boğaz sıkıştırılarak, Ha ise boğazdan hırıltısız, temiz bir nefesle çıkar.' },
  { ad: 'Boğazın üstü', yer: 'Ağza en yakın boğaz kısmı', harfler: 'غ خ', nasil: 'Ğayn gargara yapar gibi, Hı ise hırıltılı bir sesle çıkar; ikisi de kalın okunur.' },
  { ad: 'Dilin kökü (en geride)', yer: 'Dilin dibi ile yumuşak damak', harfler: 'ق', nasil: 'Kaf, dilin en dibi yumuşak damağa değerek kalın bir sesle çıkar.' },
  { ad: 'Dilin kökü (biraz önde)', yer: 'Kaf\'ın biraz önü ile damak', harfler: 'ك', nasil: 'Kef, Kaf\'ın çıktığı yerin biraz önünden ince bir sesle çıkar.' },
  { ad: 'Dilin ortası', yer: 'Dilin ortası ile üst damağın ortası', harfler: 'ج ش ي', nasil: 'Cim, Şın ve (sesli) Ye dilin ortası damağa yaklaşarak çıkar.' },
  { ad: 'Dilin yan kenarı', yer: 'Dilin bir veya iki yan kenarı ile üst azı dişleri', harfler: 'ض', nasil: 'Dad, dilin kenarı üst azı dişlerine dayanarak kalın bir sesle çıkar; Arapçaya özgü bir harftir.' },
  { ad: 'Dilin kenarının ucu', yer: 'Dil kenarının ön kısmı ile ön dişlerin dibi', harfler: 'ل', nasil: 'Lam, dilin ucu ve kenarları üst ön dişlerin dibine yakın damağa değerek çıkar.' },
  { ad: 'Dilin ucu (nun)', yer: 'Dilin ucu ile üst ön dişlerin dibi', harfler: 'ن', nasil: 'Nun, Lam\'ın biraz altından çıkar; sesinin bir kısmı genizden gelir.' },
  { ad: 'Dilin ucu ve sırtı (ra)', yer: 'Nun\'un biraz içerisi, dilin sırtı', harfler: 'ر', nasil: 'Ra, dilin ucu ve sırtı damağa değerek çıkar; titretilmeden okunur. Duruma göre kalın veya ince okunur.' },
  { ad: 'Dilin ucu ve üst ön dişlerin dibi', yer: 'Dil ucu ile üst ön dişlerin diş eti', harfler: 'ط د ت', nasil: 'Tı kalın, Dal ve Te ince okunur; dil ucu üst ön dişlerin dibine değer.' },
  { ad: 'Dilin ucu ve alt ön dişler (ıslıklı harfler)', yer: 'Dil ucu ile alt ön dişlerin iç yüzü', harfler: 'ص ز س', nasil: 'Islık sesi taşıyan harflerdir: Sad kalın, Ze ve Sin ince okunur.' },
  { ad: 'Dilin ucu ve üst ön dişlerin ucu (peltek harfler)', yer: 'Dil ucu ile üst ön dişlerin uçları', harfler: 'ظ ذ ث', nasil: 'Dil ucu dişlerin arasına hafifçe çıkarak peltek okunur: Zı kalın, Zel ve Se ince.' },
  { ad: 'Alt dudak ve üst ön dişler', yer: 'Alt dudağın içi ile üst ön dişlerin uçları', harfler: 'ف', nasil: 'Fe, alt dudak üst ön dişlere hafifçe değerek çıkar.' },
  { ad: 'İki dudak', yer: 'İki dudak', harfler: 'ب م و', nasil: 'Be ve Mim iki dudak kapanarak, Vav ise dudaklar yuvarlanıp tam kapanmadan çıkar.' },
  { ad: 'Genizden (hayşum)', yer: 'Burun boşluğu', harfler: 'ن م', nasil: 'Gunne (genizden gelen ses), özellikle şeddeli Nun ve Mim ile ihfâ ve idğamlarda genizden çıkar.' },
]
/** Her harfin mahreç adı */
export const HARF_MAHREC: Record<string, string> = {}
MAHRECLER.forEach(m => m.harfler.split(' ').forEach(h => { if (!HARF_MAHREC[h]) HARF_MAHREC[h] = m.ad }))
HARF_MAHREC['ا'] = 'Boğazın en dibi (harekeli elif/hemze); uzatma elifi cevften'
HARF_MAHREC['و'] = 'İki dudak (harekeli vav); uzatma vavı cevften'
HARF_MAHREC['ي'] = 'Dilin ortası (harekeli ye); uzatma ye\'si cevften'
/** Kalın okunan harfler (isti'lâ) */
export const KALIN_HARFLER = 'خ ص ض غ ط ق ظ'
