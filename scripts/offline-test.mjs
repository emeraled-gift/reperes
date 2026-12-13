import { withChrome } from './cdp.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const base = process.env.OFFLINE_BASE_URL || 'http://127.0.0.1:4333';
const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

await withChrome(async (page) => {
  await page.goto(`${base}/`);
  await sleep(1000);
  const ready = await page.evaluate(
    "navigator.serviceWorker.ready.then(r=>({active:Boolean(r.active), scope:r.scope}))",
  );
  check('service worker becomes active', ready.active === true, JSON.stringify(ready));

  await page.goto(`${base}/`);
  await sleep(1200);
  const controlled = await page.evaluate('Boolean(navigator.serviceWorker.controller)');
  check('page is controlled by the service worker', controlled === true);

  const cacheInfo = await page.evaluate(`(async()=>{
    const names=await caches.keys();
    const out={};
    for(const name of names){
      const cache=await caches.open(name);
      const keys=await cache.keys();
      out[name]=keys.map(k=>new URL(k.url).pathname);
    }
    return out;
  })()`);
  const all = Object.values(cacheInfo).flat();
  check(
    'precache contains app routes and fonts',
    all.includes('/securite/') || all.includes('/securite/index.html'),
    `${all.length} cached URLs`,
  );
  check(
    'precache contains the offline survey',
    all.some((path) => path.includes('/reperage/')),
  );
  check(
    'precache contains self-hosted fonts',
    all.some((path) => path.endsWith('.woff2')),
  );

  await page.send('Network.enable');
  await page.send('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  });

  await page.goto(`${base}/securite/`);
  await sleep(800);
  const offlineSafety = await page.evaluate(`(()=>({
    title: document.title,
    h1: document.querySelector('h1')?.textContent,
    checkboxes: document.querySelectorAll('.check-box').length,
    online: navigator.onLine
  }))()`);
  check(
    'safety plan opens offline',
    offlineSafety.h1?.includes('Des idées') && offlineSafety.checkboxes > 0,
    JSON.stringify(offlineSafety),
  );

  await page.goto(`${base}/`);
  await sleep(500);
  const offlineHome = await page.evaluate("document.querySelector('h1')?.textContent");
  check('home opens offline', offlineHome?.includes('pointe visible'), offlineHome);

  await page.goto(`${base}/print/cartes/`);
  await sleep(500);
  const offlineCards = await page.evaluate(
    "document.querySelectorAll('.pocket-card').length",
  );
  check('pocket cards open offline', offlineCards === 16, `cards=${offlineCards}`);

  await page.screenshot('docs/screens/offline-home.png');

  const errors = page.console.filter(
    (entry) => entry.type === 'error' || entry.type === 'exception',
  );
  check('no console errors while offline', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
});

const failed = results.filter((item) => !item.pass);
console.log(`\n${results.length - failed.length}/${results.length} offline checks passed.`);
if (failed.length) process.exit(1);
