import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A new version waits until the game is closed, so it never interrupts a battle.
      registerType: 'prompt',
      injectRegister: false,
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,svg}', 'icons/*.png'],
      },
      manifest: {
        name: 'Battleship AI',
        short_name: 'Battleship',
        description: 'Battleship against two AIs you can watch think.',
        id: '/',
        start_url: '/',
        display: 'standalone',
        background_color: '#07161c',
        theme_color: '#07161c',
        categories: ['games'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: { include: ['test/**/*.test.ts'] },
});
