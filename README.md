# İslami Dijital Merkez

Ücretsiz, Türkçe, çevrimdışı çalışabilen İslami uygulama (React + TypeScript + Vite).

## Çalıştırma
    npm install
    npm run dev       # geliştirme
    npm run build     # dist/ klasörüne derler (herhangi bir statik sunucuda çalışır)
    npm run preview   # derlenmiş sürümü dener

## Veri kaynakları (hepsi ücretsiz / açık kaynak)
- Kur'an metni ve Diyanet meali: Tanzil.net, `quran-json` paketi (MIT)
- Hadisler (Buhârî, Müslim, Tirmizî, Ebû Dâvûd, Nesâî, İbn Mâce, Muvatta, Nevevî Kırk Hadis – Türkçe, derece bilgisiyle): github.com/fawazahmed0/hadith-api
- Namaz vakitleri ve kıble: `adhan` kütüphanesi (MIT), Diyanet (Türkiye) yöntemi, cihazda hesaplanır
- PDF görüntüleme: `pdfjs-dist` (Apache-2.0); Arapça yazı tipi: Shaikh Hamdullah Mushaf (© Muhammet Abay; Açık Kuran projesinden alınmıştır, ücretsiz dağıtılan bir yazı tipidir). Kur'an metni Tanzil Medine imlasından kurallarla Türk mushafı imlasına dönüştürülür (`scripts/prep.py`).
- Kıraat sesleri: everyayah.com (ücretsiz ayet ayet ses arşivi; dinlenen ayetler cihazda önbelleğe alınır)
- Dua, tecvid, tarih, terim, kelime ve yarışma içerikleri `src/content/` altındadır; her biri kaynak belirtir.

`public/data/` dosyaları `scripts/prep.py` ile üretilmiştir.
Kullanıcı verileri (favoriler, son okunan, ezber, ayarlar) tarayıcıda localStorage'da; PDF'ler IndexedDB'de saklanır.
