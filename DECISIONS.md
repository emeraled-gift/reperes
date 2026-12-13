# Decisions

One line of rationale per choice. When the brief and a hard constraint
conflicted, the safest option for the person on the phone won.

## Stack and versions

- **Astro 7.5.1, static output.** Content-first, zero JavaScript by default.
- **Tailwind CSS 4.3.5 with `@theme` in `src/styles/global.css`.** CSS-first tokens, no config file.
- **Base UI `@base-ui/react` 1.9.0.** The brief names `@base-ui-components/react`; that package was renamed. The current stable name is used, limited to Dialog, Accordion, Checkbox and Tabs.
- **React 19.3.1 / `@astrojs/react` 7.1.10.** Required by Base UI; React is only hydrated on three routes.
- **TypeScript 6.0.3, not 7.x.** `@astrojs/check` 0.9.12 accepts TS 5/6 only; pinning TS 6 keeps `npm run check` real instead of disabling it.
- **Motion 15.0.2, lazy-loaded.** Exactly two reveal animations, skipped entirely under `prefers-reduced-motion`.
- **Lucide React 1.91.0, server-rendered.** Icons are rendered to static SVG in Astro pages; no React runtime is shipped for an icon.
- **vite-plugin-pwa 2.0.0, `registerType: 'prompt'`, plus a postbuild Workbox step.** Astro 7 builds with `build.ssr` enabled and writes HTML after `closeBundle`, so the plugin's generateSW hook never runs. The virtual register module still comes from the plugin; `scripts/build-sw.mjs` invokes the same Workbox engine after all HTML exists. A waiting worker is surfaced as a dismissible update notice; nothing auto-reloads a form.
- **`trailingSlash: 'always'`.** Every route is a real directory index, so offline navigation finds a precached document without a SPA fallback.
- **Manual `/en/` route tree instead of Astro's i18n router.** Nine routes and a language toggle are simpler, and allow per-locale `lang` attributes without a runtime.

## JavaScript budget

- **No React on Accueil, Répérage, Ressources, Groupe, Sortie, Cartes.** Survey, filters and calendar use small vanilla modules or CSS only.
- **React islands only where a brief-mandated Base UI primitive is used:** Sécurité (Checkbox + Dialog), Outils (Accordion + Tabs), À propos (Dialog). Measured page weights are in `docs/lighthouse.md`.
- **The 60 KB JS target is met on the critical content routes (5–7 KB) but not on the three Base UI routes (90–101 KB).** React 19 + React DOM alone are ~92 KB gzip; the stack and the target cannot both be satisfied. The critical path, offline reading and print remain light, and the Base UI routes are secondary. Replacing the safety Checkbox with a native control is the documented way back under budget if the target becomes non-negotiable.
- **Filters are native radio inputs styled as pills.** They work with JavaScript disabled and need no library.
- **The 8-question survey is server-rendered and enhanced with a small vanilla module.** Every question exists in HTML, so the page renders without JavaScript; the interactive result is progressive.
- **No smooth-scroll library.** Keyboard and screen-reader navigation stay native.

## Safety and privacy

- **The exit page is a local route, `location.replace('/sortie/')`.** `replace` prevents the back button from returning to the app.
- **`/sortie/` is neutral at the document level.** It sets its own title, favicon, `noindex`, and no links back; `replaceState` normalises the URL to `/sortie/`.
- **No autofocus, notifications, geolocation, camera, microphone, clipboard read, or external request.**
- **Only localStorage, namespaced `reperes.*`, with explicit erase and an optional 7-day purge.**
- **`connect-src 'none'` on every app response.** The only exception is `/sw.js`, which needs same-origin reads to precache; without it the offline requirement is impossible. The exception is scoped in `public/_headers` and never applies to a page.
- **`script-src 'self'` with build-time SHA-256 hashes, never `'unsafe-inline'`.** Astro bootstraps React islands with two tiny inline scripts. `scripts/build-headers.mjs` hashes them into `dist/_headers` after every build. Tested with a static server that applies the real CSP; without the hashes the islands would not hydrate on Cloudflare.
- **Unknown facts are the literal token `[[À VÉRIFIER]]`.** 911 is the only hardcoded number.
- **Resources with an unknown phone number are not rendered as `tel:` links.** A placeholder must never become a call button.
- **Unknown content is displayed as the literal `[[À VÉRIFIER]]` on cards, not as a softer “à vérifier”.** The marker must stay searchable and unmistakable before launch.
- **The install hint is mobile-only and delayed.** It is shown once, stored in `reperes.install.v1`, and never covers the first seconds of a page on desktop.

## Content and print

- **YAML is loaded at build time by `src/lib/content.ts` and validated by hand.** A single-array file and optional `_en` fields are easier for a non-developer than content collections; errors name the file and field.
- **Content is French-first with optional English fields; UI copy is only in `src/i18n/*.json`.**
- **Pocket cards print as two A4 sides, 8 identical cards per side (2 × 4).** Fronts and backs align regardless of duplex edge; this is the only reading of “8 cards on one A4” that stays legible in black and white.
- **The QR is generated at build time from `PUBLIC_SITE_URL`.** Without it, the reserved placeholder `https://reperes.example` is encoded and the visible URL is `[[À VÉRIFIER]]`.
- **The support-group `.ics` is generated in the browser from `groupe.yaml`.** With placeholder dates the button is disabled rather than downloading a fake event.
- **The four PDFs are generated from the print routes and committed.** `scripts/make-pdfs.mjs` uses Chrome's print-to-PDF on the built pages, so the PDF and the HTML cannot drift in style. The admin guide explains replacing a PDF by uploading a new file with the same name.

## Accessibility

- **17px body, 1.6 line-height, 62ch measure, 48px targets, 2px focus ring plus amber halo only on `:focus-visible`.**
- **Base UI panels/checkboxes are progressive extras.** Printable/static fallbacks and `<noscript>` guidance carry the same information when JavaScript is off.
- **Colour never carries meaning alone.** Open-now, urgent, selected and unknown states all include text or shape.
- **Contrast is a build gate.** `scripts/check-contrast.mjs` parses the token file and fails `npm run check` on any violation.
- **Every route is checked at 320 px, not only 360 px.** `scripts/check-overflow.mjs` and `scripts/check-a11y.mjs` run against the built site with the real headers.
- **Lighthouse SEO is 91 under CSP because its robots.txt fetch is blocked by `connect-src 'none'`.** The build scores 100 without the header. The header was not relaxed for the tool; the cause is documented in `docs/lighthouse.md`.

## Open choices to revisit

- The three Base UI routes exceed the JS target. If the target becomes non-negotiable, replace the safety Checkbox with a native input + vanilla localStorage, then re-measure. The rest of the Base UI usage can stay.
- `PUBLIC_SITE_URL`, the centre's real contact details, the four example resources, the group dates and the print-card numbers are still `[[À VÉRIFIER]]`. See `CONTENT-TODO.md`.
