#!/usr/bin/env node
/**
 * Generates the printable PDFs from the built print routes.
 * Requires a server: npm run preview -- --port 4322
 */
import fs from 'node:fs';
import path from 'node:path';
import { withChrome } from './cdp.mjs';

const base = process.env.PRINT_BASE_URL || 'http://127.0.0.1:4322';
const outDir = path.join(process.cwd(), 'public', 'pdf');
fs.mkdirSync(outDir, { recursive: true });

const files = [
  ['/print/cartes/', 'cartes-poche.pdf'],
  ['/print/grille/', 'grille-referencement.pdf'],
  ['/print/consentement/', 'modeles-consentement.pdf'],
  ['/print/atelier/', 'deroulement-atelier.pdf'],
];

await withChrome(async (page) => {
  for (const [route, name] of files) {
    await page.goto(`${base}${route}`, { width: 900, height: 1200, theme: 'light', mobile: false });
    const result = await page.send('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
    });
    const buffer = Buffer.from(result.data, 'base64');
    const target = path.join(outDir, name);
    fs.writeFileSync(target, buffer);
    const pages = (buffer.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
    console.log(`${name}: ${(buffer.length / 1024).toFixed(0)} KiB, ~${pages} page(s)`);
  }
});
