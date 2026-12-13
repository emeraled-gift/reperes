#!/usr/bin/env node
/**
 * Astro should emit no inline executable scripts after the React islands are
 * removed. This guard fails the build if one reappears, because the production
 * policy is script-src 'self' with no 'unsafe-inline' and no hashes.
 *
 * Runs after astro build, before build-sw.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

let inlineExecutable = 0;
for (const file of walk(dist)) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = match[1];
    if (/type=["']application\/(ld\+)?json["']/i.test(attrs)) continue;
    inlineExecutable += 1;
    console.error(`build-headers: unexpected inline script in ${path.relative(dist, file)}`);
  }
}

if (inlineExecutable > 0) {
  console.error(
    "build-headers: inline executable scripts would be blocked by script-src 'self'. Remove them.",
  );
  process.exit(1);
}

console.log("build-headers: no inline executable scripts; script-src stays 'self'.");
