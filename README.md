# İslami Dijital Merkez

Ücretsiz, Türkçe, çevrimdışı çalışabilen İslami uygulama (React + TypeScript + Vite).

## Çalıştırma
    npm install
    npm run dev       # geliştirme
    npm run build     # dist/ klasörüne derler (herhangi bir statik sunucuda çalışır)
    npm run preview   # derlenmiş sürümü dener

## Veri kaynakları (hepsi ücretsiz / açık kaynak)
- Kur'an metni ve Diyanet meali: Tanzil.net, `quran-json` paketi (MIT)
- Hadisler (Buhârî, Müslim, Nevevî Kırk Hadis – Türkçe): github.com/fawazahmed0/hadith-api
- Namaz vakitleri ve kıble: `adhan` kütüphanesi (MIT), Diyanet (Türkiye) yöntemi, cihazda hesaplanır
- PDF görüntüleme: `pdfjs-dist` (Apache-2.0); Arapça yazı tipi: Amiri (OFL)
- Dua, tecvid, tarih, terim, kelime ve yarışma içerikleri `src/content/` altındadır; her biri kaynak belirtir.

`public/data/` dosyaları `scripts/prep.py` ile üretilmiştir.
Kullanıcı verileri (favoriler, son okunan, ezber, ayarlar) tarayıcıda localStorage'da; PDF'ler IndexedDB'de saklanır.
