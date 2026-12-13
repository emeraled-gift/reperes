// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * The public origin is only needed for canonical URLs and the QR code.
 * It is intentionally optional: the repository must build without inventing
 * a live domain. Set PUBLIC_SITE_URL at build time once the site is deployed.
 */
const site = process.env.PUBLIC_SITE_URL || undefined;

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [react()],
  vite: {
    plugins: [
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: null,
        manifest: false,
        strategies: 'generateSW',
        // Astro writes route HTML after Vite's bundle; run last so Workbox sees
        // the complete dist tree.
        integration: { closeBundleOrder: 'post' },
        includeAssets: [
          'favicon.svg',
          'favicon-neutral.svg',
          'icons/*.png',
          'fonts/*.woff2',
          'qr.svg',
          'pdf/*.pdf',
        ],
        workbox: {
          globPatterns: ['**/*.{html,js,css,woff2,svg,png,ico,webmanifest,pdf}'],
          directoryIndex: 'index.html',
          cleanupOutdatedCaches: true,
          skipWaiting: false,
          clientsClaim: false,
          runtimeCaching: [],
          navigateFallback: undefined,
        },
        devOptions: { enabled: false },
      }),
    ],
    build: {
      // Keep every route a real document so the site works with JavaScript
      // disabled and so offline navigation finds a precached HTML response.
      assetsInlineLimit: 0,
    },
  },
});
