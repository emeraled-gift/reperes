#!/usr/bin/env node
/**
 * Generates the PWA icons and the small favicon from the "Veilleuse" motif.
 * Pure JS (pngjs), no image service, no external asset.
 */
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const OUT = path.join(process.cwd(), 'public', 'icons');
const ROOT = path.join(process.cwd(), 'public');
fs.mkdirSync(OUT, { recursive: true });

const PRUNE_TOP = [107, 23, 136]; // #6B1788
const PRUNE_BOTTOM = [74, 8, 97]; // #4A0861
const CREAM = [255, 249, 240];
const AMBER = [250, 175, 65];

function roundedRect(x, y, x0, y0, x1, y1, r) {
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function makeIcon(size, { maskable = false } = {}) {
  const ss = 3;
  const S = size * ss;
  const png = new PNG({ width: S, height: S });
  const data = png.data;

  const blend = (x, y, [r, g, b], alpha) => {
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = (y * S + x) * 4;
    const sa = Math.max(0, Math.min(1, alpha));
    const da = data[i + 3] / 255;
    const oa = sa + da * (1 - sa);
    if (oa === 0) return;
    data[i] = Math.round((r * sa + data[i] * da * (1 - sa)) / oa);
    data[i + 1] = Math.round((g * sa + data[i + 1] * da * (1 - sa)) / oa);
    data[i + 2] = Math.round((b * sa + data[i + 2] * da * (1 - sa)) / oa);
    data[i + 3] = Math.round(oa * 255);
  };

  const radius = maskable ? 0 : S * 0.22;

  for (let y = 0; y < S; y += 1) {
    const t = y / (S - 1);
    const base = [
      Math.round(PRUNE_TOP[0] + (PRUNE_BOTTOM[0] - PRUNE_TOP[0]) * t),
      Math.round(PRUNE_TOP[1] + (PRUNE_BOTTOM[1] - PRUNE_TOP[1]) * t),
      Math.round(PRUNE_TOP[2] + (PRUNE_BOTTOM[2] - PRUNE_TOP[2]) * t),
    ];
    for (let x = 0; x < S; x += 1) {
      if (radius > 0 && !roundedRect(x, y, 0, 0, S - 1, S - 1, radius)) continue;
      blend(x, y, base, 1);
    }
  }

  const cols = 3;
  const rows = 3;
  const ww = S * (maskable ? 0.132 : 0.155);
  const wh = S * (maskable ? 0.15 : 0.185);
  const gapX = S * (maskable ? 0.044 : 0.053);
  const gapY = gapX;
  const totalW = cols * ww + (cols - 1) * gapX;
  const totalH = rows * wh + (rows - 1) * gapY;
  const startX = (S - totalW) / 2;
  const startY = (S - totalH) / 2;
  const lit = new Set([1, 6]);
  const winR = ww * 0.2;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const index = row * cols + col;
      const x0 = startX + col * (ww + gapX);
      const y0 = startY + row * (wh + gapY);
      const x1 = x0 + ww;
      const y1 = y0 + wh;
      const isLit = lit.has(index);

      if (isLit) {
        const cx = x0 + ww / 2;
        const cy = y0 + wh / 2;
        const glow = ww * 1.25;
        for (let y = Math.floor(cy - glow); y <= Math.ceil(cy + glow); y += 1) {
          for (let x = Math.floor(cx - glow); x <= Math.ceil(cx + glow); x += 1) {
            const d = Math.hypot(x - cx, y - cy);
            if (d <= glow) blend(x, y, AMBER, 0.14 * (1 - d / glow));
          }
        }
      }

      const frameAlpha = isLit ? 0.98 : 0.42;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y += 1) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x += 1) {
          if (roundedRect(x, y, x0, y0, x1, y1, winR)) {
            blend(x, y, CREAM, frameAlpha);
          }
        }
      }

      const inset = S * 0.009;
      const ix0 = x0 + inset;
      const iy0 = y0 + inset;
      const ix1 = x1 - inset;
      const iy1 = y1 - inset;
      const innerR = Math.max(0, winR - inset);
      for (let y = Math.floor(iy0); y <= Math.ceil(iy1); y += 1) {
        for (let x = Math.floor(ix0); x <= Math.ceil(ix1); x += 1) {
          if (roundedRect(x, y, ix0, iy0, ix1, iy1, innerR)) {
            if (isLit) blend(x, y, AMBER, 1);
            else blend(x, y, [43, 12, 57], 0.9);
          }
        }
      }
    }
  }

  const out = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const i = ((y * ss + sy) * S + (x * ss + sx)) * 4;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          a += data[i + 3];
        }
      }
      const n = ss * ss;
      const i = (y * size + x) * 4;
      out.data[i] = Math.round(r / n);
      out.data[i + 1] = Math.round(g / n);
      out.data[i + 2] = Math.round(b / n);
      out.data[i + 3] = Math.round(a / n);
    }
  }
  return PNG.sync.write(out);
}

const files = [
  [path.join(OUT, 'icon-192.png'), makeIcon(192)],
  [path.join(OUT, 'icon-512.png'), makeIcon(512)],
  [path.join(OUT, 'maskable-512.png'), makeIcon(512, { maskable: true })],
  [path.join(ROOT, 'favicon-32.png'), makeIcon(32)],
];

for (const [file, buffer] of files) {
  fs.writeFileSync(file, buffer);
  console.log(`wrote ${path.relative(process.cwd(), file)} (${buffer.length} bytes)`);
}
