import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: { name: 'İslami Dijital Merkez', short_name: 'İslami Merkez', lang: 'tr', theme_color: '#0f6b4a', background_color: '#f7f8f5', display: 'standalone', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,woff,woff2,ttf,mjs}', 'data/quran.json', 'data/hadis-nawawi.json', 'data/sayfa.json'],
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      // Büyük hadis dosyaları ilk açıldığında önbelleğe alınır, sonra çevrimdışı çalışır
      runtimeCaching: [{ urlPattern: /^https:\/\/everyayah\.com\/data\/.*\.mp3$/, handler: 'CacheFirst', options: { cacheName: 'kiraat', expiration: { maxEntries: 600 }, cacheableResponse: { statuses: [0, 200] }, rangeRequests: true } }, { urlPattern: /data\/hadis-.*\.json$/, handler: 'CacheFirst', options: { cacheName: 'hadis', expiration: { maxEntries: 20 } } }, { urlPattern: /data\/(meal-.*|sayfa)\.json$/, handler: 'CacheFirst', options: { cacheName: 'meal', expiration: { maxEntries: 10 } } }],
    },
  })],
})
