#!/usr/bin/env node
/**
 * Serves dist/ with the headers from dist/_headers, for testing the real CSP
 * and service-worker exception locally. This is a test server, not a deploy
 * target: deploy dist/ to Cloudflare Pages (or any static host that honours
 * _headers).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const port = Number(process.env.PORT || 4333);

function parseHeaderFile(text) {
  const blocks = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      current = { pattern: raw.trim(), headers: [] };
      blocks.push(current);
    } else if (current) {
      const colon = raw.indexOf(':');
      if (colon !== -1) {
        current.headers.push([
          raw.slice(0, colon).trim(),
          raw.slice(colon + 1).trim(),
        ]);
      }
    }
  }
  return blocks;
}

const loadBlocks = () =>
  parseHeaderFile(fs.readFileSync(path.join(dist, '_headers'), 'utf8'));

function matches(pattern, pathname) {
  const source =
    '^' +
    pattern
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*') +
    '$';
  return new RegExp(source).test(pathname);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

const server = http.createServer((request, response) => {
  let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (pathname === '/sw.js') {
    // no-op; the path is served like any file and receives its own headers
  }

  let file = path.join(dist, pathname);
  if (pathname.endsWith('/')) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(dist, '404.html');
    response.statusCode = 404;
  }

  const headers = new Map();
  for (const block of loadBlocks()) {
    if (!matches(block.pattern, pathname)) continue;
    for (const [name, value] of block.headers) {
      if (name.startsWith('!')) headers.delete(name.slice(1).trim());
      else headers.set(name, value);
    }
  }

  if (process.env.NO_CSP === '1') headers.delete('Content-Security-Policy');
  headers.set('Content-Type', mime[path.extname(file)] ?? 'application/octet-stream');
  if (pathname === '/sw.js') headers.set('Service-Worker-Allowed', '/');
  if (file.endsWith('.html')) headers.set('Cache-Control', 'no-store');

  response.writeHead(response.statusCode || 200, Object.fromEntries(headers));
  fs.createReadStream(file).pipe(response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`CSP test server: http://127.0.0.1:${port}/`);
});
