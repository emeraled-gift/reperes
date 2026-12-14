#!/usr/bin/env node
/**
 * Adds SHA-256 hashes for the inline script that must run before paint:
 * the exit guard in <head>. The site keeps script-src 'self' with no
 * 'unsafe-inline'. Hashes are recomputed from the emitted HTML.
 *
 * Runs after astro build, before build-sw.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.join(process.cwd(), 'dist');
const headersFile = path.join(dist, '_headers');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const hashes = new Set();
let inlineExecutable = 0;
for (const file of walk(dist)) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = match[1];
    const body = match[2];
    if (/type=["']application\/(ld\+)?json["']/i.test(attrs)) continue;
    inlineExecutable += 1;
    hashes.add(crypto.createHash('sha256').update(body, 'utf8').digest('base64'));
  }
}

const hashList = [...hashes].map((hash) => `'sha256-${hash}'`).join(' ');
const source = fs.readFileSync(headersFile, 'utf8');
const lines = source.split(/\r?\n/);
const draft = process.env.PUBLIC_DRAFT === 'true';
let replaced = 0;

for (let index = 0; index < lines.length; index += 1) {
  if (!lines[index].includes('Content-Security-Policy:')) continue;
  lines[index] = lines[index].replace(
    /script-src\s+'self'(?:\s+'sha256-[^']+')*/,
    `script-src 'self'${hashList ? ` ${hashList}` : ''}`,
  );
  // Draft builds are never indexable, on any response.
  if (draft) {
    lines.splice(index + 1, 0, '  X-Robots-Tag: noindex, nofollow');
  }
  replaced += 1;
  break;
}

if (!replaced) {
  console.error('build-headers: global Content-Security-Policy line not found.');
  process.exit(1);
}

fs.writeFileSync(headersFile, lines.join('\n'));

if (draft) {
  fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  console.log('build-headers: draft build — X-Robots-Tag and robots.txt set to noindex.');
}

console.log(
  `build-headers: ${inlineExecutable} inline script instance(s), ${hashes.size} hash(es) added to CSP.`,
);
