import { withChrome } from './cdp.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const base = process.env.A11Y_BASE_URL || 'http://127.0.0.1:4333';
const routes = [
  ['/', 'fr-CA'],
  ['/en/', 'en-CA'],
  ['/reperage/', 'fr-CA'],
  ['/en/reperage/', 'en-CA'],
  ['/ressources/', 'fr-CA'],
  ['/en/ressources/', 'en-CA'],
  ['/securite/', 'fr-CA'],
  ['/en/securite/', 'en-CA'],
  ['/outils/', 'fr-CA'],
  ['/en/outils/', 'en-CA'],
  ['/groupe/', 'fr-CA'],
  ['/en/groupe/', 'en-CA'],
  ['/a-propos/', 'fr-CA'],
  ['/en/a-propos/', 'en-CA'],
  ['/sortie/', 'fr-CA'],
  ['/print/cartes/', 'fr-CA'],
  ['/print/grille/', 'fr-CA'],
  ['/print/consentement/', 'fr-CA'],
  ['/print/atelier/', 'fr-CA'],
  ['/404.html', 'fr-CA'],
];

await withChrome(async (page) => {
  await page.send('Page.addScriptToEvaluateOnNewDocument', {
    source: "window.__cspViolations=[];addEventListener('securitypolicyviolation',(e)=>window.__cspViolations.push(e.violatedDirective+' '+e.blockedURI));",
  });
  let failed = 0;
  for (const [route, lang] of routes) {
    await page.goto(`${base}${route}`, { width: 320, height: 800, theme: 'light', mobile: true });
    await sleep(route.includes('outils') || route.includes('securite') || route.includes('a-propos') ? 1200 : 250);
    const report = await page.evaluate(`(()=>{
      const visible = (el) => {
        if (!el) return false;
        if (el.closest('[hidden]')) return false;
        const style = getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
      };
      const controls = [...document.querySelectorAll('a[href], button, input, select, textarea')];
      const unnamed = controls.filter((el) => {
        if (!visible(el)) return false;
        if (el.matches('input[type="radio"], input[type="checkbox"]')) return false;
        const labelledBy = el.getAttribute('aria-labelledby');
        const labelText = labelledBy
          ? labelledBy.split(/\\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim()
          : '';
        return !(el.textContent.trim() || el.getAttribute('aria-label') || labelText || el.value || el.title);
      }).map((el) => el.outerHTML.slice(0, 100));
      const imgs = [...document.images].filter((img) => visible(img) && !img.hasAttribute('alt'));
      const external = [...new Set(performance.getEntriesByType('resource').map((entry) => new URL(entry.name).origin))]
        .filter((origin) => origin !== location.origin);
      return {
        lang: document.documentElement.lang,
        h1: document.querySelectorAll('h1').length,
        main: document.querySelectorAll('main').length,
        unnamed,
        imgs: imgs.length,
        autofocus: Boolean(document.querySelector('[autofocus]')),
        cookie: document.cookie,
        external,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth,
        active: document.activeElement?.tagName,
        csp: window.__cspViolations ?? [],
      };
    })()`);

    const problems = [];
    if (report.lang !== lang) problems.push(`lang=${report.lang}`);
    if (report.h1 !== 1) problems.push(`h1=${report.h1}`);
    if (report.main !== 1) problems.push(`main=${report.main}`);
    if (report.unnamed.length) problems.push(`unnamed=${report.unnamed.length}`);
    if (report.imgs) problems.push(`img-without-alt=${report.imgs}`);
    if (report.autofocus) problems.push('autofocus');
    if (report.cookie) problems.push('cookie');
    if (report.external.length) problems.push(`external=${report.external.join(',')}`);
    if (report.scrollWidth > report.innerWidth + 1) problems.push(`overflow ${report.scrollWidth}>${report.innerWidth}`);
    if (report.csp.length) problems.push(`csp=${report.csp.join(' | ')}`);

    if (problems.length) failed += 1;
    console.log(`${problems.length ? 'FAIL' : 'PASS'} ${route} — ${problems.join('; ') || 'ok'}`);
    if (report.unnamed.length) console.log('  unnamed:', report.unnamed);
  }
  console.log(`\n${routes.length - failed}/${routes.length} routes pass structural and privacy checks.`);
  if (failed) process.exit(1);
});
