import { defineConfig } from 'vite';
import solidPlugin from '@solidjs/vite-plugin';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/knitin/',
  plugins: [
    solidPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'knitin',
        short_name: 'knitin',
        description:
          'Offline-first knitting and crochet row, repeat, and colorwork chart tracker.',
        start_url: '/knitin/',
        scope: '/knitin/',
        display: 'standalone',
        background_color: '#0d0f12',
        theme_color: '#0d0f12',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        // Include .mjs/.wasm so the pdf.js worker asset is precached for offline iOS boot.
        globPatterns: ['**/*.{js,mjs,css,html,svg,wasm}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  worker: {
    format: 'es',
  },
});
