# Decisions

One line of rationale per choice. When the brief and a hard constraint
conflicted, the safest option for the person on the phone won.

## Stack and versions

- **Astro 7.5.1, static output.** Content-first, zero JavaScript by default.
- **Tailwind CSS 4.3.5 with `@theme` in `src/styles/global.css`.** CSS-first tokens, no config file.
- **Native interactive primitives, no UI framework.** Checkbox is `<input type=checkbox>`, dialog is `<dialog>` + `showModal()`, accordion is `<details>/<summary>`, tabs are radio inputs plus CSS. All state and focus code lives in small vanilla modules.
- **TypeScript 6.0.3, not 7.x.** `@astrojs/check` 0.9.12 accepts TS 5/6 only; pinning TS 6 keeps `npm run check` real instead of disabling it.
- **CSS-only reveal and local Lucide icons.** The survey result uses two keyframes; no animation library. `src/lib/icon-paths.ts` holds the inner SVG paths from Lucide (ISC), rendered by `Icon.astro` at build time.
- **vite-plugin-pwa 2.0.0, `registerType: 'prompt'`, plus a postbuild Workbox step.** Astro 7 builds with `build.ssr` enabled and writes HTML after `closeBundle`, so the plugin's generateSW hook never runs. The virtual register module still comes from the plugin; `scripts/build-sw.mjs` invokes the same Workbox engine after all HTML exists. A waiting worker is surfaced as a dismissible update notice; nothing auto-reloads a form.
- **`trailingSlash: 'always'`.** Every route is a real directory index, so offline navigation finds a precached document without a SPA fallback.
- **Manual `/en/` route tree instead of Astro's i18n router.** Nine routes and a language toggle are simpler, and allow per-locale `lang` attributes without a runtime.

## JavaScript budget

- **No React anywhere.** React, React DOM, Base UI, Motion and Lucide React were removed from the dependency tree and the build. Every route ships 0.1–6.2 KB gzip of JavaScript (plus a 129-byte inline exit guard except on /sortie), under the 12 KB target.
- **Every interactive primitive is server-rendered HTML.** Native checkboxes, `<details>`, `<dialog>` and radio tabs keep the page usable offline and without JavaScript; only persistence and deep links use tiny modules.
- **Filters are native radio inputs styled as pills.** They work with JavaScript disabled and need no library.
- **The 8-question survey is server-rendered and enhanced with a small vanilla module.** Every question exists in HTML, so the page renders without JavaScript; the interactive result is progressive.
- **No smooth-scroll library.** Keyboard and screen-reader navigation stay native.

## Safety and privacy

- **The exit writes a session marker, then uses `location.replace('/sortie/')`.** A 129-byte inline guard in `<head>` checks `sessionStorage` on load, `pageshow` (including bfcache) and `popstate`; if the marker exists it immediately returns to `/sortie/`. The marker is cleared only by the deliberate « Revenir à l'accueil » link on /a-propos.
- **`/sortie/` is neutral at the document level.** It sets its own title, favicon, `noindex`, and no links back; `replaceState` normalises the URL to `/sortie/`. The guard is deliberately absent there.
- **Residual limit: the guard hides rendered history, it cannot erase browser history.** Entries already logged by the browser, or another tab's history, remain; PRIVACY.md says so. No automatic clearing is allowed.
- **No autofocus, notifications, geolocation, camera, microphone, clipboard read, or external request.**
- **Only localStorage, namespaced `reperes.*`, with explicit erase and an optional 7-day purge.**
- **`connect-src 'none'` on every app response.** The only exception is `/sw.js`, which needs same-origin reads to precache; without it the offline requirement is impossible. The exception is scoped in `public/_headers` and never applies to a page.
- **`script-src 'self'` with one hashed inline guard, never `'unsafe-inline'`.** The exit guard must run before first paint, so it is inline and CSP-hashed at build. `scripts/build-headers.mjs` recomputes the hash into `dist/_headers`. The CSP is tested with a static server that applies the real headers to every route; zero blocked requests and zero console errors.
- **Unknown facts are the literal token `[[À VÉRIFIER]]`.** 911 is the only hardcoded number; the five resource numbers live in `ressources.yaml` with their source.
- **`verifie_par` separates a real call from a website check, so a label never implies a call that did not happen.** `appel` renders « Vérifié par appel le {date} », `source-officielle` renders « Numéro officiel — source consultée le {date} »; `source` is required for the latter and must be https.
- **Resources with an unknown phone number are not rendered as `tel:` links.** A placeholder must never become a call button.
- **Unknown content is displayed as the literal `[[À VÉRIFIER]]` on cards, not as a softer “à vérifier”.** The marker must stay searchable and unmistakable before launch.
- **No install prompt is shown, ever.** A home-screen icon is visible to anyone who picks up the phone, so promotion is a privacy risk. The manifest stays installable for workers who add it manually. The old `reperes.install.v1` key is purged on load; /a-propos explains the choice in one plain line.

## Content and print

- **YAML is loaded at build time by `src/lib/content.ts` and validated by hand.** A single-array file and optional `_en` fields are easier for a non-developer than content collections; errors name the file and field.
- **Content is French-first with optional English fields; UI copy is only in `src/i18n/*.json`.**
- **Pocket cards print as two A4 sides, 8 identical cards per side (2 × 4).** Fronts and backs align regardless of duplex edge; this is the only reading of “8 cards on one A4” that stays legible in black and white.
- **`horaires: { h24: true }` means always open.** It avoids inventing a midnight-spanning `de`/`a` pair and makes the open-now sorter return true without reading the device clock.
- **`lien` may be omitted entirely.** A national line with no useful website needs no fake placeholder; the card simply renders no website link.
- **The four example resources moved to `src/content/exemples/`.** The live list now contains only sourced resources; the folder is documentation, never loaded by `content.ts`, and explicitly skipped by the release gate.
- **The five numbers were sourced on 2026-12-14 from official pages, without a phone call.** All five use `verifie_par: source-officielle`; 911's operator languages are not published, so the field is omitted and the card shows no language line.
- **`langues` is optional, and 911 omits it.** No one may call 911 for information, so a marker whose only resolution is an emergency call is a defective checklist item; an absent field is honest and the card omits the line.
- **A cost is never asserted without a source.** `source_cout` is added only when an official page states the cost; 911 and 988 omit `cout` entirely because their official pages do not state it, and the card omits the cost row.
- **The filter list is derived at render time from the categories present in `ressources.yaml`.** Every label stays in i18n; a category with no resource is not rendered, so no filter is a dead end.
- **The QR is generated at build time from `PUBLIC_SITE_URL`.** Without it, the reserved placeholder `https://reperes.example` is encoded and the visible URL is `[[À VÉRIFIER]]`.
- **The support-group `.ics` is generated in the browser from `groupe.yaml`.** With placeholder dates the button is disabled rather than downloading a fake event.
- **The four PDFs are generated from the print routes and committed.** `scripts/make-pdfs.mjs` uses Chrome's print-to-PDF on the built pages, so the PDF and the HTML cannot drift in style. The admin guide explains replacing a PDF by uploading a new file with the same name.

## Accessibility

- **17px body, 1.6 line-height, 62ch measure, 48px targets, 2px focus ring plus amber halo only on `:focus-visible`.**
- **Native controls are the product, not a fallback.** Checkboxes, details, dialogs and tabs work without JavaScript; the tiny modules only add persistence, focus restoration and hash deep links.
- **Colour never carries meaning alone.** Open-now, urgent, selected and unknown states all include text or shape.
- **Contrast is a build gate.** `scripts/check-contrast.mjs` parses the token file and fails `npm run check` on any violation.
- **Every route is checked at 320 px, not only 360 px.** `scripts/check-overflow.mjs` and `scripts/check-a11y.mjs` run against the built site with the real headers.
- **Lighthouse SEO is 91 under CSP because its robots.txt fetch is blocked by `connect-src 'none'`.** The build scores 100 without the header. The header was not relaxed for the tool; the cause is documented in `docs/lighthouse.md`.

## Release gate and draft

- **`npm run check:release` is the only release gate and is not part of `npm run check`.** Development stays possible while content is being verified; the release command exits non-zero for every marker and for a missing/example `PUBLIC_SITE_URL`.
- **The gate scans data files, i18n JSON and the print-card numbers, not `src/content/README.md`, YAML comments or `src/content/exemples/`.** Those show the marker as an instruction or a sample, not as a content value; comments are skipped so the admin guide remains readable.
- **The « Brouillon » banner is build-time only (`PUBLIC_DRAFT=true`).** It is one line, dismissible with a native checkbox/CSS, and absent from a production build; it is never shown on `/sortie/`.
- **A draft build also closes indexing and dates itself.** `scripts/build-headers.mjs` adds `X-Robots-Tag: noindex, nofollow` to the `/*` block, rewrites `dist/robots.txt` to `Disallow: /`, and `SiteFooter` prints « Aperçu interne — ne pas diffuser — {date} ». All of it is absent without `PUBLIC_DRAFT=true`.
- **No draft preview was deployed.** `npx wrangler whoami` is not authenticated, so no neutral Cloudflare identity could be verified; using the operator's personal account is forbidden. The exact commands for a neutral account are in `DEPLOY-DRAFT.md`.
- **A fresh tab has no session marker, but the release gate deliberately fails today.** No content was invented; `[[À VÉRIFIER]]` remains. The gate must stay red until the centre verifies the content.

## Template and identity

- **The eight commits already use `Repères contributors <reperes@users.noreply.github.com>` for author and committer, so history was not rewritten.** A `filter-repo` pass would have changed nothing; the original messages are preserved. No identity bundle was needed and no remote exists.
- **The local branch was renamed `master` → `main`.** It matches GitHub's default and the `git push -u origin main` command in `PUSH.md`; nothing was pushed.
- **Raw Lighthouse reports and `.vscode/` were removed.** The JSON reports embed the audited URL and local paths; `docs/lighthouse.md` keeps the scores and now describes the command without a machine path.
- **`package.json` carries `"author": "Repères contributors"` and the local git identity is set with `--local` only.** No `git config --global` was run.
- **The service worker emits no source map.** Workbox wrote `dist/sw.js.map` containing an absolute OS user path and the project path; `sourcemap: false` plus a stale-map removal keeps the OS user name out of the repo, the dist tree and any preview.

## Open choices to revisit

- `PUBLIC_SITE_URL`, the centre's real contact details, the group dates, the remaining UI copy and the 911 language field are still `[[À VÉRIFIER]]`. See `CONTENT-TODO.md`.
