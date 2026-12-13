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
- **vite-plugin-pwa 2.0.0, `registerType: 'prompt'`.** A waiting worker is surfaced as a dismissible update notice; nothing auto-reloads a form.
- **`trailingSlash: 'always'`.** Every route is a real directory index, so offline navigation finds a precached document without a SPA fallback.
- **Manual `/en/` route tree instead of Astro's i18n router.** Nine routes and a language toggle are simpler, and allow per-locale `lang` attributes without a runtime.

## JavaScript budget

- **No React on Accueil, Répérage, Ressources, Groupe, Sortie, Cartes.** Survey, filters and calendar use small vanilla modules or CSS only.
- **React islands only where a brief-mandated Base UI primitive is used:** Sécurité (Checkbox + Dialog), Outils (Accordion + Tabs), À propos (Dialog). Measured page weights are in `docs/lighthouse.md`.
- **Filters are native radio inputs styled as pills.** They work with JavaScript disabled and need no library.
- **The 8-question survey is server-rendered and enhanced with a small vanilla module.** Every question exists in HTML, so the page renders without JavaScript; the interactive result is progressive.
- **No smooth-scroll library.** Keyboard and screen-reader navigation stay native.

## Safety and privacy

- **The exit page is a local route, `location.replace('/sortie/')`.** `replace` prevents the back button from returning to the app.
- **`/sortie/` is neutral at the document level.** It sets its own title, favicon, `noindex`, and no links back; `replaceState` normalises the URL to `/sortie/`.
- **No autofocus, notifications, geolocation, camera, microphone, clipboard read, or external request.**
- **Only localStorage, namespaced `reperes.*`, with explicit erase and an optional 7-day purge.**
- **`connect-src 'none'` on every app response.** The only exception is `/sw.js`, which needs same-origin reads to precache; without it the offline requirement is impossible. The exception is scoped in `public/_headers` and never applies to a page.
- **Unknown facts are the literal token `[[À VÉRIFIER]]`.** 911 is the only hardcoded number.
- **Resources with an unknown phone number are not rendered as `tel:` links.** A placeholder must never become a call button.

## Content and print

- **YAML is loaded at build time by `src/lib/content.ts` and validated by hand.** A single-array file and optional `_en` fields are easier for a non-developer than content collections; errors name the file and field.
- **Content is French-first with optional English fields; UI copy is only in `src/i18n/*.json`.**
- **Pocket cards print as two A4 sides, 8 identical cards per side (2 × 4).** Fronts and backs align regardless of duplex edge; this is the only reading of “8 cards on one A4” that stays legible in black and white.
- **The QR is generated at build time from `PUBLIC_SITE_URL`.** Without it, the reserved placeholder `https://reperes.example` is encoded and the visible URL is `[[À VÉRIFIER]]`.
- **The support-group `.ics` is generated in the browser from `groupe.yaml`.** With placeholder dates the button is disabled rather than downloading a fake event.

## Accessibility

- **17px body, 1.6 line-height, 62ch measure, 48px targets, 2px focus ring plus amber halo only on `:focus-visible`.**
- **Base UI panels/checkboxes are progressive extras.** Printable/static fallbacks and `<noscript>` guidance carry the same information when JavaScript is off.
- **Colour never carries meaning alone.** Open-now, urgent, selected and unknown states all include text or shape.
- **Contrast is a build gate.** `scripts/check-contrast.mjs` parses the token file and fails `npm run check` on any violation.

## Open choices to revisit

- Bundle size target (< 60 KB gzipped) is at risk on the three React routes. If measured over budget, the next step is replacing Base UI Checkbox with a native control and keeping Base UI for Accordion/Dialog/Tabs only. Recorded in `docs/lighthouse.md`.
- Lighthouse scores must be produced on the built site; the `docs/lighthouse.md` file contains actual runs, not estimates.
