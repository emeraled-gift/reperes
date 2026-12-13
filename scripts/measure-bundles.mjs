import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { withChrome } from './cdp.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const base = 'http://127.0.0.1:4333';
const routes = [
  '/',
  '/en/',
  '/reperage/',
  '/ressources/',
  '/securite/',
  '/outils/',
  '/groupe/',
  '/a-propos/',
  '/sortie/',
];

await withChrome(async (page) => {
  for (const route of routes) {
    await page.goto(`${base}${route}`, { width: 360, height: 800, theme: 'light', mobile: true });
    await sleep(route === '/securite/' || route === '/outils/' || route === '/a-propos/' ? 2200 : 1000);
    const urls = await page.evaluate(
      `[...new Set(performance.getEntriesByType('resource').map(e=>e.name).filter(n=>new URL(n).pathname.endsWith('.js')))]`,
    );
    let raw = 0;
    let gz = 0;
    const chunks = [];
    for (const url of urls) {
      const pathname = new URL(url).pathname;
      const file = path.join('dist', pathname);
      if (!fs.existsSync(file)) continue;
      const buffer = fs.readFileSync(file);
      raw += buffer.length;
      gz += zlib.gzipSync(buffer).length;
      chunks.push(path.basename(file));
    }
    console.log(
      `${route.padEnd(14)} ${String(chunks.length).padStart(2)} chunks  ${(raw / 1024).toFixed(1).padStart(6)} KB raw  ${(gz / 1024).toFixed(1).padStart(5)} KB gz`,
    );
    console.log(`  ${chunks.join(', ')}`);
  }
});
