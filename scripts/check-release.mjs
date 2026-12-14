#!/usr/bin/env node
/**
 * Release gate. Run only with `npm run check:release`; it is deliberately not
 * part of `npm run check`, so content can still be edited during development.
 *
 * Fails when:
 * - any [[À VÉRIFIER]] remains in src/content data files, src/i18n JSON, or
 *   the print-card numbers in src/pages/print/cartes.astro;
 * - PUBLIC_SITE_URL is unset or is still the reserved example domain.
 *
 * Documentation files under src/content (README.md), YAML comments and
 * src/content/exemples/ are intentionally excluded: they show the marker as
 * an instruction or as a sample, not as a live value.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MARKER = '[[À VÉRIFIER]]';
const CONTENT_EXTENSIONS = new Set(['.yaml', '.yml', '.json']);
const EXTRA_FILES = ['src/pages/print/cartes.astro'];
const EXCLUDED_DIRS = new Set([path.join(ROOT, 'src', 'content', 'exemples')]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return EXCLUDED_DIRS.has(full) ? [] : walk(full);
    }
    return CONTENT_EXTENSIONS.has(path.extname(entry.name)) ? [full] : [];
  });
}

function fieldFor(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) return '(comment)';
  if (/value\s*:/.test(trimmed)) return 'value';
  const yaml = trimmed.match(/^-?\s*([^:#]+):/);
  if (yaml) return yaml[1].trim();
  const json = trimmed.match(/^"([^"]+)"\s*:/);
  if (json) return json[1];
  if (trimmed.startsWith('-')) return trimmed.slice(1).trim() || '(list item)';
  return '(value)';
}

const offenders = [];
const files = [
  ...walk(path.join(ROOT, 'src', 'content')),
  ...walk(path.join(ROOT, 'src', 'i18n')),
  ...EXTRA_FILES.map((file) => path.join(ROOT, file)).filter((file) => fs.existsSync(file)),
];

for (const file of files) {
  const relative = path.relative(ROOT, file).split(path.sep).join('/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    if (!line.includes(MARKER) || line.trim().startsWith('#')) return;
    offenders.push({
      file: relative,
      line: index + 1,
      field: fieldFor(line),
    });
  });
}

const site = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
const siteProblem = !site
  ? 'PUBLIC_SITE_URL is not set'
  : site === 'https://reperes.example'
    ? 'PUBLIC_SITE_URL is still the reserved example domain'
    : null;

if (offenders.length === 0 && !siteProblem) {
  console.log('check-release: PASS — no [[À VÉRIFIER]] markers and PUBLIC_SITE_URL is set.');
  process.exit(0);
}

console.error('check-release: FAIL — the release gate is closed.\n');
for (const offender of offenders) {
  console.error(`${offender.file}:${offender.line}  field=${offender.field}`);
}
if (siteProblem) console.error(`\n${siteProblem}`);
console.error(
  `\n${offenders.length} marker(s) remain${siteProblem ? ' and the site URL is not final' : ''}.`,
);
console.error('Complete RELEASE.md, then run: PUBLIC_SITE_URL="https://…" npm run check:release');
process.exit(1);
