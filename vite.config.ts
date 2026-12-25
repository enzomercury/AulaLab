/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icono.svg'],
    manifest: {
      name: 'AulaLab · Laboratorio y aula de ciencias', short_name: 'AulaLab', lang: 'es-UY', start_url: '/', display: 'standalone',
      description: 'Laboratorio virtual, aulas y biblioteca de Física y Química para la educación secundaria uruguaya.',
      theme_color: '#0a5fa3', background_color: '#f3f6f7',
      icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    // El motor de base de datos del modo demo (~16 MB) no se precarga.
    workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'], globIgnores: ['**/pglite*', '**/demo-*', '**/mundo-*'], navigateFallback: '/index.html', maximumFileSizeToCacheInBytes: 3_000_000 },
  })],
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.{ts,tsx}'], testTimeout: 30000 },
});
