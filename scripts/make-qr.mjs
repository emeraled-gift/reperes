#!/usr/bin/env node
/**
 * Builds the QR code printed on the pocket cards.
 *
 * Set PUBLIC_SITE_URL to the real deployed origin before building. Without it
 * the QR carries the reserved placeholder https://reperes.example and the print
 * sheet shows [[À VÉRIFIER]] next to it. This keeps the repo buildable without
 * inventing a live URL.
 */
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const raw = process.env.PUBLIC_SITE_URL || 'https://reperes.example';
const url = raw.replace(/\/+$/, '') + '/';
const out = path.join(process.cwd(), 'public', 'qr.svg');

const svg = await QRCode.toString(url, {
  type: 'svg',
  margin: 1,
  width: 512,
  errorCorrectionLevel: 'M',
  color: {
    dark: '#1F1F1F',
    light: '#FFF9F0',
  },
});

fs.writeFileSync(out, svg);
console.log(`QR code written to public/qr.svg for ${url}`);
if (!process.env.PUBLIC_SITE_URL) {
  console.warn('PUBLIC_SITE_URL is not set — using the reserved placeholder reperes.example.');
}
