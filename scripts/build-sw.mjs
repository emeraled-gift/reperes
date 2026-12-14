#!/usr/bin/env node
/**
 * Generates the production service worker after Astro has written every route.
 *
 * Astro 7 runs Vite's client build with `build.ssr` enabled and writes static
 * route HTML after `closeBundle`, so vite-plugin-pwa 2.0 skips its generateSW
 * hook. Workbox (the engine behind vite-plugin-pwa) is therefore invoked here,
 * against the finished dist tree. The plugin still provides the virtual
 * register module used by src/scripts/pwa.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { generateSW } from 'workbox-build';

const dist = path.join(process.cwd(), 'dist');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('build-sw: dist/index.html is missing; run astro build first.');
  process.exit(1);
}

const { count, size, warnings } = await generateSW({
  globDirectory: dist,
  globPatterns: ['**/*.{html,js,css,woff2,svg,png,ico,webmanifest,pdf,txt}'],
  globIgnores: ['sw.js', 'workbox-*.js'],
  swDest: path.join(dist, 'sw.js'),
  directoryIndex: 'index.html',
  cleanupOutdatedCaches: true,
  skipWaiting: false,
  clientsClaim: false,
  offlineGoogleAnalytics: false,
  mode: 'production',
  // The generated map embeds absolute tool paths (including the OS user name).
  // The repo and any preview must not publish that, so no map is emitted.
  sourcemap: false,
  maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
});

const staleMap = path.join(dist, 'sw.js.map');
if (fs.existsSync(staleMap)) fs.rmSync(staleMap);

for (const warning of warnings) {
  console.warn(`build-sw warning: ${warning}`);
}

console.log(
  `build-sw: ${count} files precached (${(size / 1024).toFixed(1)} KiB), generated dist/sw.js`,
);
