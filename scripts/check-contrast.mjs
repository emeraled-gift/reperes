#!/usr/bin/env node
/**
 * check-contrast.mjs — parses src/styles/tokens.css and fails when a text pair
 * is below 4.5:1 or a functional UI boundary is below 3:1 (WCAG 2.2 AA).
 *
 * Decoration-only tokens are reported but not treated as text candidates.
 * Run with: npm run check:contrast
 */
import fs from 'node:fs';
import path from 'node:path';

const tokenFile = path.join(process.cwd(), 'src', 'styles', 'tokens.css');
const css = fs.readFileSync(tokenFile, 'utf8');

function blockAt(text, from) {
  const open = text.indexOf('{', from);
  if (open === -1) throw new Error('Token block not found');
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, i);
    }
  }
  throw new Error('Unbalanced token block');
}

function parseTokens(body) {
  const tokens = {};
  const re = /--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  let match;
  while ((match = re.exec(body)) !== null) {
    let hex = match[2].toLowerCase();
    if (hex.length === 4) {
      hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
    }
    if (hex.length === 7) tokens[match[1]] = hex;
  }
  return tokens;
}

const lightMarker = css.indexOf('/* @tokens light */');
const darkMarker = css.indexOf('/* @tokens dark */');
if (lightMarker === -1 || darkMarker === -1) {
  console.error('Could not find @tokens markers in tokens.css');
  process.exit(1);
}
const light = parseTokens(blockAt(css, lightMarker));
const darkOuter = blockAt(css, darkMarker);
const dark = parseTokens(blockAt(darkOuter, darkOuter.indexOf(':root')));

function luminance(hex) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function ratio(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const checks = [
  // Light text pairs
  ['light', 'ink', 'bg', 4.5, 'body text'],
  ['light', 'ink', 'surface', 4.5, 'body text on card'],
  ['light', 'ink', 'surface-raised', 4.5, 'body text on raised surface'],
  ['light', 'ink-soft', 'bg', 4.5, 'secondary text'],
  ['light', 'ink-soft', 'surface', 4.5, 'secondary text on card'],
  ['light', 'prune', 'bg', 4.5, 'primary text / link'],
  ['light', 'prune', 'surface', 4.5, 'primary text on card'],
  ['light', 'prune-deep', 'bg', 4.5, 'hover text'],
  ['light', 'braise', 'bg', 4.5, 'urgent text'],
  ['light', 'braise', 'surface', 4.5, 'urgent text on card'],
  ['light', 'sauge', 'bg', 4.5, 'open-now text'],
  ['light', 'sauge', 'surface', 4.5, 'open-now text on card'],
  ['light', 'on-prune', 'prune', 4.5, 'primary button label'],
  ['light', 'on-braise', 'braise', 4.5, 'urgent button label'],
  ['light', 'on-braise', 'braise-deep', 4.5, 'urgent button hover label'],
  // Light functional boundaries
  ['light', 'line-strong', 'bg', 3, 'input border'],
  ['light', 'line-strong', 'surface', 3, 'card border'],
  ['light', 'line-strong', 'surface-raised', 3, 'raised boundary'],
  ['light', 'focus', 'bg', 3, 'focus ring'],
  ['light', 'focus', 'surface', 3, 'focus ring on card'],
  // Dark text pairs
  ['dark', 'ink', 'bg', 4.5, 'body text'],
  ['dark', 'ink', 'surface', 4.5, 'body text on card'],
  ['dark', 'ink', 'surface-raised', 4.5, 'body text on raised surface'],
  ['dark', 'ink-soft', 'bg', 4.5, 'secondary text'],
  ['dark', 'ink-soft', 'surface', 4.5, 'secondary text on card'],
  ['dark', 'prune', 'bg', 4.5, 'primary text / link'],
  ['dark', 'prune', 'surface', 4.5, 'primary text on card'],
  ['dark', 'prune-deep', 'bg', 4.5, 'hover text'],
  ['dark', 'sauge', 'bg', 4.5, 'open-now text'],
  ['dark', 'sauge', 'surface', 4.5, 'open-now text on card'],
  ['dark', 'ambre', 'bg', 4.5, 'amber text allowed in dark'],
  ['dark', 'on-prune', 'prune', 4.5, 'primary button label'],
  ['dark', 'on-accent', 'accent', 4.5, 'accent button label'],
  ['dark', 'on-braise', 'braise', 4.5, 'urgent button label'],
  // Dark functional boundaries
  ['dark', 'line-strong', 'bg', 3, 'input border'],
  ['dark', 'line-strong', 'surface', 3, 'card border'],
  ['dark', 'line-strong', 'surface-raised', 3, 'raised boundary'],
  ['dark', 'focus', 'bg', 3, 'focus ring'],
  ['dark', 'focus', 'surface', 3, 'focus ring on card'],
];

const sets = { light, dark };
const role = {
  bg: 'page background',
  surface: 'card surface',
  'surface-raised': 'raised surface',
  ink: 'body text',
  'ink-soft': 'secondary text',
  prune: 'primary / link',
  'prune-deep': 'primary hover',
  'on-prune': 'label on primary',
  braise: 'urgent actions',
  'braise-deep': 'urgent hover',
  'on-braise': 'label on urgent',
  'braise-raw': 'decoration only',
  sauge: 'open now',
  ambre: 'amber',
  line: 'decorative hairline',
  'line-strong': 'functional boundary',
  focus: 'focus ring',
  accent: 'accent',
  'on-accent': 'label on accent',
};

console.log('\nRepères — design tokens\n');
for (const theme of ['light', 'dark']) {
  console.log(`${theme.toUpperCase()} THEME`);
  console.log('token            value     role');
  console.log('---------------  --------  --------------------------');
  for (const [name, value] of Object.entries(sets[theme])) {
    console.log(`${name.padEnd(15)}  ${value.padEnd(8)}  ${role[name] ?? ''}`);
  }
  console.log('');
}

let failed = 0;
console.log('CONTRAST CHECKS (WCAG 2.2 AA)');
console.log('theme  foreground      background      ratio   min  result  purpose');
console.log('-----  --------------  --------------  ------  ----  ------  -----------------------------');

for (const [theme, fgName, bgName, minimum, purpose] of checks) {
  const tokens = sets[theme];
  if (!tokens[fgName] || !tokens[bgName]) {
    console.error(`MISSING token ${theme}: ${fgName} or ${bgName}`);
    failed += 1;
    continue;
  }
  const value = ratio(tokens[fgName], tokens[bgName]);
  const pass = value >= minimum;
  if (!pass) failed += 1;
  console.log(
    `${theme.padEnd(5)}  ${fgName.padEnd(14)}  ${bgName.padEnd(14)}  ${value
      .toFixed(2)
      .padStart(6)}  ${String(minimum).padStart(4)}  ${pass ? 'PASS  ' : 'FAIL  '}  ${purpose}`,
  );
}

console.log('');
console.log('Decoration-only tokens (must not carry text meaning):');
for (const [name, value] of Object.entries(light)) {
  if (['braise-raw', 'ambre', 'line'].includes(name)) {
    console.log(`  --${name} ${value} on --bg = ${ratio(value, light.bg).toFixed(2)}:1`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} contrast check(s) failed. Fix the tokens, not the test.`);
  process.exit(1);
}
console.log('\nAll contrast checks pass.');
