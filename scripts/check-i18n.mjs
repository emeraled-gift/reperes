#!/usr/bin/env node
/**
 * check-i18n.mjs — French is the source of truth. Every key must exist in
 * English with the same interpolation placeholders and no empty strings.
 * Run with: npm run check:i18n
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'i18n', name), 'utf8'));

const fr = read('fr.json');
const en = read('en.json');

function flatten(value, prefix = '', out = new Map()) {
  if (typeof value === 'string') {
    out.set(prefix, value);
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

const frFlat = flatten(fr);
const enFlat = flatten(en);
let failed = 0;

const missing = [...frFlat.keys()].filter((key) => !enFlat.has(key));
const extra = [...enFlat.keys()].filter((key) => !frFlat.has(key));

for (const key of missing) {
  console.error(`Missing in en.json: ${key}`);
  failed += 1;
}
for (const key of extra) {
  console.error(`Not present in fr.json: ${key}`);
  failed += 1;
}

const placeholders = (text) =>
  [...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((match) => match[1]).sort().join(',');

for (const [key, value] of frFlat) {
  if (!value.trim()) {
    console.error(`Empty French value: ${key}`);
    failed += 1;
  }
  if (enFlat.has(key)) {
    if (!enFlat.get(key).trim()) {
      console.error(`Empty English value: ${key}`);
      failed += 1;
    }
    if (placeholders(value) !== placeholders(enFlat.get(key))) {
      console.error(
        'Placeholder mismatch at ' +
          key +
          ': fr={' +
          placeholders(value) +
          '} en={' +
          placeholders(enFlat.get(key)) +
          '}',
      );
      failed += 1;
    }
  }
}

console.log(`i18n: ${frFlat.size} French strings, ${enFlat.size} English strings.`);
if (failed > 0) {
  console.error(`${failed} i18n problem(s).`);
  process.exit(1);
}
console.log('i18n keys and placeholders match.');
