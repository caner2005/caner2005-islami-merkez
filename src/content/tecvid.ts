export type Kural = { ad: string; grup: string; ac: string; ornek: string[] }
// Kaynak: Diyanet İşleri Başkanlığı, "Kur'an-ı Kerim'i Güzel Okuma Rehberi" ve klasik Hafs rivayeti tecvid kitapları
export const KURALLAR: Kural[] = [
  { grup: 'Tenvin ve Sakin Nun', ad: 'İzhar', ac: 'Tenvin veya sakin nundan sonra boğaz (halk) harflerinden biri (ء ه ع ح غ خ) gelirse nun sesi açıkça, ğunnesiz okunur.', ornek: ['مِنْ خَوْفٍ', 'عَذَابٌ اَل۪يمٌ'] },
  { grup: 'Tenvin ve Sakin Nun', ad: 'İdğâm-ı me\'al-ğunne', ac: 'Tenvin veya sakin nundan sonra ي ن م و (yenmû) harflerinden biri gelirse nun bu harfe katılır ve ğunneli (genizden) okunur. Tek kelimede olursa uygulanmaz.', ornek: ['مَنْ يَقُولُ', 'خَيْرًا يَرَهُ'] },
  { grup: 'Tenvin ve Sakin Nun', ad: 'İdğâm-ı bilâ-ğunne', ac: 'Tenvin veya sakin nundan sonra ل veya ر gelirse nun bu harflere katılır, ğunnesiz okunur.', ornek: ['مِنْ رَبِّهِمْ', 'غَفُورٌ رَح۪يمٌ'] },
  { grup: 'Tenvin ve Sakin Nun', ad: 'İklâb', ac: 'Tenvin veya sakin nundan sonra ب gelirse nun sesi mim\'e çevrilir ve ğunneli okunur.', ornek: ['مِنْ بَعْدِ', 'سَم۪يعٌ بَص۪يرٌ'] },
  { grup: 'Tenvin ve Sakin Nun', ad: 'İhfâ', ac: 'Tenvin veya sakin nundan sonra 15 ihfâ harfinden biri (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك) gelirse nun, izhar ile idğam arası gizlice ve ğunneli okunur.', ornek: ['مِنْ قَبْلِ', 'اَنْتُمْ'] },
  { grup: 'Sakin Mim', ad: 'İhfâ-i şefevî', ac: 'Sakin mimden sonra ب gelirse mim dudaklar hafifçe kapatılarak ğunneli okunur.', ornek: ['تَرْم۪يهِمْ بِحِجَارَةٍ', 'وَهُمْ بِالْاٰخِرَةِ'] },
  { grup: 'Sakin Mim', ad: 'İdğâm-ı misleyn (mim)', ac: 'Sakin mimden sonra harekeli mim gelirse iki mim birleştirilip ğunneli okunur.', ornek: ['لَهُمْ مَا', 'كُنْتُمْ مُؤْمِن۪ينَ'] },
  { grup: 'Sakin Mim', ad: 'İzhâr-ı şefevî', ac: 'Sakin mimden sonra ب ve م dışındaki harflerden biri gelirse mim açıkça okunur.', ornek: ['اَلَمْ تَرَ', 'لَهُمْ ف۪يهَا'] },
  { grup: 'Diğer', ad: 'Kalkale', ac: 'ق ط ب ج د (kutbu cedin) harfleri sakin olduğunda kuvvetlice, sarsılarak okunur.', ornek: ['يَقْطَعُونَ', 'اَحَدٌ (vakıfta)'] },
  { grup: 'Diğer', ad: 'Ğunne', ac: 'Şeddeli nun ve şeddeli mim, genizden bir elif miktarı uzatılarak okunur.', ornek: ['اِنَّ', 'ثُمَّ'] },
  { grup: 'Diğer', ad: 'Lafzatullah', ac: 'Allah lafzından önceki harf üstün veya ötreli ise lafzatullah kalın; esreli ise ince okunur.', ornek: ['قَالَ اللّٰهُ (kalın)', 'بِسْمِ اللّٰهِ (ince)'] },
  { grup: 'Diğer', ad: 'Râ harfinin okunuşu', ac: 'Üstün veya ötreli râ kalın, esreli râ ince okunur. Sakin râ, kendinden önceki harfin harekesine göre okunur.', ornek: ['رَبِّ (kalın)', 'رِجَالٌ (ince)'] },
  { grup: 'Medler', ad: 'Med-i tabîî', ac: 'Med harflerinden (ا و ي) sonra med sebebi (hemze veya sükûn) bulunmazsa bir elif miktarı uzatılır.', ornek: ['قَالَ', 'يَقُولُ'] },
  { grup: 'Medler', ad: 'Med-i muttasıl', ac: 'Med harfinden sonra aynı kelimede hemze gelirse uzatılır. Hafs rivayetinde yaygın uygulamada 4 elif miktarıdır.', ornek: ['جَٓاءَ', 'اَلسَّمَٓاءِ'] },
  { grup: 'Medler', ad: 'Med-i munfasıl', ac: 'Med harfi bir kelimenin sonunda, hemze sonraki kelimenin başında olursa uzatılır. Okuyuşa göre 1, 2,5 veya 4 elif miktarı uzatılabilir.', ornek: ['اِنَّٓا اَعْطَيْنَاكَ', 'ف۪ٓي اَنْفُسِكُمْ'] },
  { grup: 'Medler', ad: 'Med-i lâzım', ac: 'Med harfinden sonra aslî bir sükûn veya şedde gelirse uzun okunur (kaynaklarda 3-4 elif miktarı belirtilir).', ornek: ['وَلَا الضَّٓالّ۪ينَ', 'اَلْحَٓاقَّةُ'] },
  { grup: 'Medler', ad: 'Med-i ârız', ac: 'Med harfinden sonra gelen harf vakıf sebebiyle sakin olursa 1, 2 veya 3 elif miktarı uzatılabilir.', ornek: ['الرَّح۪يمِ (vakıfta)', 'الْعَالَم۪ينَ (vakıfta)'] },
]
