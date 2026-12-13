import { withChrome } from './cdp.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const routes = [
  '/',
  '/en/',
  '/reperage/',
  '/en/reperage/',
  '/ressources/',
  '/en/ressources/',
  '/securite/',
  '/en/securite/',
  '/outils/',
  '/en/outils/',
  '/groupe/',
  '/en/groupe/',
  '/a-propos/',
  '/en/a-propos/',
  '/sortie/',
  '/print/cartes/',
  '/print/grille/',
  '/print/consentement/',
  '/print/atelier/',
  '/404.html',
];

await withChrome(async (page) => {
  let failed = 0;
  for (const route of routes) {
    await page.goto(`${process.env.OVERFLOW_BASE_URL || 'http://127.0.0.1:4333'}${route}`, { width: 320, height: 800, theme: 'light', mobile: true });
    await sleep(route.startsWith('/outils') || route.startsWith('/securite') ? 1400 : 350);
    const size = await page.evaluate(
      '({ sw: document.documentElement.scrollWidth, iw: innerWidth, bw: document.body.scrollWidth })',
    );
    const ok = size.sw <= size.iw + 1;
    if (!ok) failed += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${route} — scrollWidth=${size.sw} innerWidth=${size.iw} body=${size.bw}`);
  }
  console.log(`${routes.length - failed}/${routes.length} routes have no horizontal overflow.`);
  if (failed) process.exitCode = 1;
});
