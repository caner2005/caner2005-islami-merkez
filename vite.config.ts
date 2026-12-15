import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    disable: process.env.CAP_BUILD === '1', // Android uygulamasında service worker gerekmez
    registerType: 'autoUpdate',
    manifest: { name: 'İslami Dijital Merkez', short_name: 'İslami Merkez', lang: 'tr', theme_color: '#0f6b4a', background_color: '#f7f8f5', display: 'standalone', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,woff,woff2,ttf,mjs}', 'ses/vakit-{ney,ney-kisa,zil}.mp3', 'data/quran.json', 'data/hadis/*/index.json', 'data/hadis/nawawi/*.json', 'data/sayfa.json'],
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      // Büyük hadis dosyaları ilk açıldığında önbelleğe alınır, sonra çevrimdışı çalışır
      runtimeCaching: [{ urlPattern: /data\/hadis\/.*\.json$/, handler: 'CacheFirst', options: { cacheName: 'hadis2', expiration: { maxEntries: 900 } } }, { urlPattern: /data\/(meal-.*|sayfa)\.json$/, handler: 'CacheFirst', options: { cacheName: 'meal', expiration: { maxEntries: 10 } } }],
    },
  })],
})
