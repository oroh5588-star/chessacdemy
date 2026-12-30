import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const preview = process.env.VITE_PREVIEW === '1'

export default defineConfig({
  base: preview ? './' : '/',
  build: { chunkSizeWarningLimit: 1200, ...(preview && { assetsInlineLimit: f => f.endsWith('.webp') }) },
  plugins: [
    react(),
    VitePWA({
      disable: preview,
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.svg', 'icon-512.svg'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2,webp}'], globIgnores: ['**/*{latin-ext,cyrillic,arabic,vietnamese}*'] },
      manifest: {
        name: 'בית הספר לשחמט', short_name: 'שחמט', lang: 'he', dir: 'rtl', start_url: '/', scope: '/', display: 'standalone',
        description: 'לימוד שחמט בעברית, לילדים, לנוער ולמבוגרים', background_color: '#b9dfe0', theme_color: '#b9dfe0',
        icons: [{ src: 'icon-192.svg', sizes: '192x192', type: 'image/svg+xml' }, { src: 'icon-512.svg', sizes: '512x512', type: 'image/svg+xml' }]
      }
    })
  ]
})
