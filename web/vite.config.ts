import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Round 1: static frontend only. The PWA plugin caches the built files so the
// mockup opens offline and can be "installed" on Android (Add to Home screen).
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'Rokkha Rx · Antibiotic guard for medicine shops',
        short_name: 'Rokkha Rx',
        description: 'Counter assistant for Bangladesh medicine shops: billing, stock, expiry and an antibiotic safety check.',
        theme_color: '#0b2e26',
        background_color: '#fbfaf7',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ]
})
