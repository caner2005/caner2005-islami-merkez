export type Grup = 'Kur\'an' | 'İbadet' | 'İlim ve Eğitim' | 'Araçlar'
/** kisa: kare kartlarda kullanılan ad */
export type Modul = { path: string; ic: string; ad: string; ac: string; kisa: string; grup: Grup }
export const GRUPLAR: Grup[] = ['İbadet', 'Kur\'an', 'İlim ve Eğitim', 'Araçlar']
export const MODULES: Modul[] = [
  { path: '/mezhep', ic: '⚖️', ad: 'Mezhebim', ac: 'Mezhebini seç, hükümler ona göre gelsin', kisa: 'Mezhebim', grup: 'İbadet' },
  { path: '/kuran', ic: '📖', ad: 'Kur\'an-ı Kerim', ac: '114 sure, Arapça metin, Türkçe meal', kisa: 'Kur\'an', grup: 'Kur\'an' },
  { path: '/meal-dinle', ic: '🎧', ad: 'Sesli Meal', ac: '26 farklı sesten Türkçe meal, sure sure ve cüz cüz', kisa: 'Sesli Meal', grup: 'Kur\'an' },
  { path: '/mushaf', ic: '📗', ad: 'Mushaf (Sayfa Sayfa)', ac: '604 sayfa, cüz cüz okuma', kisa: 'Mushaf', grup: 'Kur\'an' },
  { path: '/hatim', ic: '✅', ad: 'Hatim Takibi', ac: 'Günlük hedef, ilerleme, Ramazan planı', kisa: 'Hatim Takibi', grup: 'İbadet' },
  { path: '/hadis', ic: '📜', ad: 'Hadis Kütüphanesi', ac: 'Kütüb-i Sitte ve Muvatta, 30.000+ hadis', kisa: 'Hadis', grup: 'İlim ve Eğitim' },
  { path: '/dua', ic: '🤲', ad: 'Dua ve Zikir', ac: '80+ dua, Esmâ-ül Hüsnâ, tesbih', kisa: 'Dua ve Zikir', grup: 'İbadet' },
  { path: '/namaz', ic: '🕌', ad: 'Namaz Rehberi', ac: 'Vakitler, kıble, abdest, kılınış', kisa: 'Namaz', grup: 'İbadet' },
  { path: '/hafizlik', ic: '🧠', ad: 'Hafızlık Merkezi', ac: 'Ezber, tekrar ve ilerleme', kisa: 'Hafızlık', grup: 'Kur\'an' },
  { path: '/ezgi', ic: '🎵', ad: 'Kıraat Ezgisi', ac: 'Sesin yükselip alçaldığı yerleri gör, kendi okuyuşunu karşılaştır', kisa: 'Kıraat Ezgisi', grup: 'Kur\'an' },
  { path: '/tecvid', ic: '🔤', ad: 'Tecvid Eğitimi', ac: '41 kural, sesli örnekler, test', kisa: 'Tecvid', grup: 'Kur\'an' },
  { path: '/kissalar', ic: '🌿', ad: 'Peygamber Kıssaları', ac: 'Kur\'an\'daki 25 peygamber, ayetleriyle; çocuklar için kısa anlatım', kisa: 'Kıssalar', grup: 'İlim ve Eğitim' },
  { path: '/tarih', ic: '🏛️', ad: 'İslam Tarihi', ac: '95 sahâbî, 102 âlim, siyer ve zaman çizgisi', kisa: 'İslam Tarihi', grup: 'İlim ve Eğitim' },
  { path: '/yarisma', ic: '🏆', ad: 'Bilgi Yarışması', ac: '130 soru, 3 seviye, puan', kisa: 'Yarışma', grup: 'İlim ve Eğitim' },
  { path: '/tasarim', ic: '🎨', ad: 'Ayet, Hadis ve Dua Tasarımcısı', ac: '46 tam ekran şablon, yazı stilleri, kare ve dik biçim', kisa: 'Tasarımcı', grup: 'Araçlar' },
  { path: '/kutuphane', ic: '📚', ad: 'Dijital Kütüphane', ac: 'PDF kitaplar', kisa: 'Kütüphane', grup: 'Araçlar' },
  { path: '/kelime', ic: '🔍', ad: 'Kur\'an Kelime Sözlüğü', ac: '751 kelime ve geçtiği ayetler', kisa: 'Kelimeler', grup: 'Kur\'an' },
  { path: '/fetva', ic: '❓', ad: 'Dinî Sorular (Fetva)', ac: 'Merak edilen sorular ve cevapları', kisa: 'Dinî Sorular', grup: 'İlim ve Eğitim' },
  { path: '/terimler', ic: '📘', ad: 'İslami Terimler', ac: 'Yaklaşık 650 kavram, alfabetik', kisa: 'Terimler', grup: 'İlim ve Eğitim' },
  { path: '/hac', ic: '🕋', ad: 'Hac ve Umre Rehberi', ac: 'Tavaf, sa\'y ve Arafat yolu adım adım', kisa: 'Hac ve Umre', grup: 'İbadet' },
  { path: '/takvim', ic: '📅', ad: 'Dini Günler', ac: 'Kandiller, bayramlar, Ramazan', kisa: 'Dinî Günler', grup: 'İbadet' },
  { path: '/elifba', ic: '👶', ad: 'Elif-Ba (Çocuk)', ac: 'Harfler, hece, kelime okuma, test', kisa: 'Elif-Ba', grup: 'Kur\'an' },
  { path: '/zekat', ic: '💰', ad: 'Zekât ve Fitre', ac: 'Nisap ve zekât hesaplayıcı', kisa: 'Zekât', grup: 'İbadet' },
  { path: '/notlar', ic: '📝', ad: 'Notlarım', ac: 'Ayet, hadis ve dua notları', kisa: 'Notlarım', grup: 'Araçlar' },
]
