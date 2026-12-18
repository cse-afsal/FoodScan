import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['favicon.svg'],
    manifest: {
      name: 'FoodScan', short_name: 'FoodScan', description: 'Understand what is inside your food.',
      theme_color: '#f8faf6', background_color: '#f8faf6', display: 'standalone',
      orientation: 'portrait', start_url: '/',
      icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    },
    workbox: { navigateFallback: '/index.html' },
  })],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', css: true },
})
