#!/usr/bin/env node
/**
 * End-to-end behaviour checks for the safety-critical paths.
 * Run against the dev server (http://127.0.0.1:4321) for interaction checks.
 */
import { withChrome } from './cdp.mjs';

const base = process.env.BASE_URL || 'http://127.0.0.1:4333';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
async function waitFor(page, expression, timeout = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await page.evaluate(expression)) return true;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}
function check(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

await withChrome(async (page, port, openPage) => {
  // --- Survey -------------------------------------------------------------
  await page.goto(`${base}/reperage/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(150);
  const stepCount = await page.evaluate(
    "document.querySelectorAll('[data-step]:not([hidden])').length",
  );
  check('survey shows one question at a time', stepCount === 1, `visible=${stepCount}`);

  const answers = [
    ['0', 'friends'],
    ['1', 'unsafe'],
    ['2', 'some'],
    ['3', 'lost'],
    ['4', 'none'],
    ['5', 'no'],
    ['6', 'meds'],
    ['7', 'language'],
  ];
  for (const [step, value] of answers) {
    await page.evaluate(
      `(()=>{const step=document.querySelector('[data-step="${step}"]'); step.querySelector('input[value="${value}"]').click(); step.querySelector('[data-next]').click(); return true})()`,
    );
    await sleep(120);
  }
  await sleep(900);
  const survey = await page.evaluate(`(()=>{
    const result=document.querySelector('[data-result]');
    const cards=document.querySelectorAll('[data-result-cards] [data-resource-card]');
    const emergency=document.querySelector('[data-result-emergency]');
    const intro=document.querySelector('[data-result-intro]');
    return {
      resultVisible: !result.hidden,
      cards: cards.length,
      emergency: !emergency.hidden,
      intro: intro.textContent.trim().slice(0, 80),
      storedBeforeKeep: localStorage.getItem('reperes.resources.v1'),
      bodyHidden: document.querySelector('[data-survey-body]').hidden
    }
  })()`);
  check('survey reaches a result', survey.resultVisible, JSON.stringify(survey));
  check('survey shows up to 3 cards', survey.cards > 0 && survey.cards <= 3, `cards=${survey.cards}`);
  check('danger path shows emergency', survey.emergency === true);
  check('survey writes nothing before keep', survey.storedBeforeKeep === null);
  check('question body is hidden after result', survey.bodyHidden === true);


  await page.evaluate("document.querySelector('[data-keep]').click(); true");
  await sleep(300);
  const kept = await page.evaluate(`(()=>{
    const raw=localStorage.getItem('reperes.resources.v1');
    if(!raw) return null;
    const parsed=JSON.parse(raw);
    return { keys:Object.keys(parsed).sort(), ids:parsed.ids.length, answerInStorage:raw.includes('unsafe') || raw.includes('friends') };
  })()`);
  check('keep stores ids only, not answers', Boolean(kept) && kept.answerInStorage === false, JSON.stringify(kept));

  // --- Resources filters ---------------------------------------------------
  await page.goto(`${base}/ressources/`);
  await sleep(600);
  const before = await page.evaluate(
    "Array.from(document.querySelectorAll('[data-resource-list] [data-resource-card]')).filter(c=>getComputedStyle(c).display!=='none').length",
  );
  const totalCards = await page.evaluate(
    "document.querySelectorAll('[data-resource-list] [data-resource-card]').length",
  );
  await page.evaluate(
    "(()=>{const input=document.querySelector('input[name=\"categorie\"][value=\"hebergement\"]'); input.click(); return true})()",
  );
  await sleep(200);
  const after = await page.evaluate(
    "Array.from(document.querySelectorAll('[data-resource-list] [data-resource-card]')).filter(c=>getComputedStyle(c).display!=='none').map(c=>c.dataset.category)",
  );
  check(
    'resource filter defaults to all',
    before === totalCards && totalCards > 0,
    `visible=${before}/${totalCards}`,
  );
  check('resource filter narrows to one category', after.length === 1 && after[0] === 'hebergement', JSON.stringify(after));
  const emptyCategory = await page.evaluate(`(()=>{
    const values=[...document.querySelectorAll('input[name="categorie"]')]
      .map(input=>input.value)
      .filter(value=>value!=='all');
    const used=new Set([...document.querySelectorAll('[data-resource-card]')].map(card=>card.dataset.category));
    return values.find(value=>!used.has(value)) || null;
  })()`);
  if (emptyCategory) {
    await page.evaluate(
      `(()=>{const input=document.querySelector('input[name="categorie"][value="${emptyCategory}"]'); input.click(); return true})()`,
    );
    await sleep(200);
    const emptyState = await page.evaluate(`(()=>{
      const cards=[...document.querySelectorAll('[data-resource-list] [data-resource-card]')].filter(c=>getComputedStyle(c).display!=='none');
      const empty=[...document.querySelectorAll('.empty-state')].filter(e=>getComputedStyle(e).display!=='none');
      return { cards: cards.length, empty: empty.length };
    })()`);
    check('empty category shows the empty message', emptyState.cards === 0 && emptyState.empty === 1, JSON.stringify(emptyState));
  } else {
    check('empty category shows the empty message', true, 'all categories populated');
  }
  await page.evaluate(
    "(()=>{const input=document.querySelector('input[name=\"categorie\"][value=\"all\"]'); input.click(); return true})()",
  );
  await sleep(150);

  // --- Safety plan ---------------------------------------------------------
  await page.goto(`${base}/securite/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(350);
  await page.evaluate("document.querySelector('.check-row .check-box').click(); true");
  await sleep(700);
  const safety = await page.evaluate(`(()=>{
    const box=document.querySelector('.check-row .check-box');
    const raw=localStorage.getItem('reperes.safety.v1');
    return { checked: box.checked === true, stored: raw ? JSON.parse(raw) : null };
  })()`);
  check('safety checkbox persists locally', safety.checked && Boolean(safety.stored), JSON.stringify(safety));

  const dialogOpened = await page.evaluate(`(()=>{
    const button=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Effacer maintenant'));
    if(!button) return false;
    button.click();
    return true;
  })()`);
  await sleep(350);
  const dialogState = await page.evaluate(`(()=>{
    const popup=document.querySelector('[data-safety-dialog]');
    return { visible: Boolean(popup && popup.open), focusInside: Boolean(popup && popup.contains(document.activeElement)) };
  })()`);
  check('erase confirmation opens a dialog', dialogOpened && dialogState.visible);
  check('dialog keeps focus inside', dialogState.focusInside === true, JSON.stringify(dialogState));
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await sleep(250);
  const escapeState = await page.evaluate(`(()=>{
    const dialog=document.querySelector('[data-safety-dialog]');
    return { open: dialog.open, focus: document.activeElement?.hasAttribute('data-safety-erase-open') };
  })()`);
  check('native dialog closes on Escape and restores focus', escapeState.open === false && escapeState.focus === true, JSON.stringify(escapeState));
  await page.evaluate("document.querySelector('[data-safety-erase-open]').click(); true");
  await sleep(250);
  await page.evaluate(`(()=>{
    const button=[...document.querySelectorAll('.dialog-popup button')].find(b=>b.textContent.includes('Oui, effacer'));
    if(button) button.click();
    return true;
  })()`);
  await sleep(300);
  const erased = await page.evaluate(
    "localStorage.getItem('reperes.safety.v1') === null",
  );
  check('erase removes the safety plan', erased === true);

  // Expired plans are purged on the next visit.
  await page.evaluate(`localStorage.setItem('reperes.safety.v1', JSON.stringify({
    checked: ['doc-copy'], expiry: true, savedAt: '2020-01-01T00:00:00.000Z',
    expiresAt: '2020-01-08T00:00:00.000Z'
  })); true`);
  await page.goto(`${base}/securite/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(500);
  const purged = await page.evaluate(
    "localStorage.getItem('reperes.safety.v1') === null",
  );
  check('expired safety plan is purged', purged === true);

  // Erase-all keeps unrelated keys.
  await page.goto(`${base}/a-propos/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await page.evaluate(`(()=>{
    localStorage.setItem('reperes.safety.v1', 'x');
    localStorage.setItem('reperes.resources.v1', 'y');
    localStorage.setItem('qa.unrelated', 'keep');
    const button=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Effacer mes données'));
    if(button) button.click();
    return true;
  })()`);
  await sleep(350);
  await page.evaluate(`(()=>{
    const button=[...document.querySelectorAll('.dialog-popup button')].find(b=>b.textContent.includes('Oui, tout effacer'));
    if(button) button.click();
    return true;
  })()`);
  await sleep(350);
  const eraseAll = await page.evaluate(`(()=>({
    safety: localStorage.getItem('reperes.safety.v1'),
    resources: localStorage.getItem('reperes.resources.v1'),
    unrelated: localStorage.getItem('qa.unrelated'),
    status: document.querySelector('.erase-status')?.textContent
  }))()`);
  check(
    'erase all clears only reperes keys',
    eraseAll.safety === null && eraseAll.resources === null && eraseAll.unrelated === 'keep',
    JSON.stringify(eraseAll),
  );

  // --- Quick exit and history guard ----------------------------------------
  await page.evaluate("sessionStorage.removeItem('reperes.exited'); true");
  await page.goto(`${base}/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await page.goto(`${base}/ressources/`);
  await sleep(300);
  await page.goto(`${base}/securite/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await page.evaluate("document.querySelector('[data-exit]').click(); true");
  await sleep(900);
  const exit = await page.evaluate(`(()=>({
    path: location.pathname,
    title: document.title,
    hasAppName: document.body.innerText.includes('Repères'),
    favicon: document.querySelector('link[rel~="icon"]')?.getAttribute('href'),
    marker: sessionStorage.getItem('reperes.exited')
  }))()`);
  check('quick exit replaces the route with the neutral page', exit.path === '/sortie/', JSON.stringify(exit));
  check('quick exit writes a session marker', Boolean(exit.marker), exit.marker);
  check('neutral page title has no app trace', exit.title === 'Météo — Montréal', exit.title);
  check('neutral page body has no app name', exit.hasAppName === false);
  check('neutral page uses the neutral favicon', exit.favicon === '/favicon-neutral.svg', exit.favicon);

  // Accueil → Ressources → Sécurité → exit → Back must land on /sortie/.
  await page.evaluate('setTimeout(()=>history.back(),0); true');
  await sleep(1200);
  const backPath = await page.evaluate('location.pathname');
  check('back after exit lands on the neutral page', backPath === '/sortie/', backPath);

  // Direct reopen in the *same* tab is still neutralised.
  await page.goto(`${base}/`);
  await sleep(600);
  const reopenPath = await page.evaluate('location.pathname');
  check('direct reopen with the marker redirects to the neutral page', reopenPath === '/sortie/', reopenPath);

  // A fresh tab has no session marker: the app URL works normally.
  const page2 = await openPage();
  await page2.goto(`${base}/`, { width: 360, height: 800, theme: 'light', mobile: true });
  await waitFor(page2, "document.documentElement.dataset.enhanced === 'true'");
  const freshTab = await page2.evaluate(`(()=>({
    path: location.pathname,
    title: document.querySelector('h1')?.textContent,
    marker: sessionStorage.getItem('reperes.exited')
  }))()`);
  check('fresh tab opens the app normally', freshTab.path === '/' && freshTab.marker === null, JSON.stringify(freshTab));

  // The marker is cleared only through the deliberate link on /a-propos.
  await page2.goto(`${base}/a-propos/`, { width: 360, height: 800, theme: 'light', mobile: true });
  await waitFor(page2, "document.documentElement.dataset.enhanced === 'true'");
  await page2.evaluate(`(()=>{
    sessionStorage.setItem('reperes.exited', new Date().toISOString());
    document.querySelector('[data-clear-exited]').click();
    return true;
  })()`);
  await sleep(800);
  const cleared = await page2.evaluate(`(()=>({
    path: location.pathname,
    marker: sessionStorage.getItem('reperes.exited')
  }))()`);
  check('clear link removes the marker and returns home', cleared.path === '/' && cleared.marker === null, JSON.stringify(cleared));

  // bfcache/pageshow path: a second tab restores an app page with the marker.
  const page3 = await openPage();
  await page3.goto(`${base}/securite/`, { width: 360, height: 800, theme: 'light', mobile: true });
  await waitFor(page3, "document.documentElement.dataset.enhanced === 'true'");
  await page3.evaluate(`setTimeout(()=>{
    sessionStorage.setItem('reperes.exited', new Date().toISOString());
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  }, 0); true`);
  await sleep(1000);
  const restoredPath = await page3.evaluate('location.pathname');
  check('bfcache/pageshow restore redirects to the neutral page', restoredPath === '/sortie/', restoredPath);

  // Double Escape is a second quick-exit trigger (clean marker first).
  await page.evaluate("sessionStorage.removeItem('reperes.exited'); true");
  await page.goto(`${base}/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await page.evaluate(`setTimeout(()=>{
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  }, 0); true`);
  await sleep(1100);
  const escaped = await page.evaluate('location.pathname');
  check('double Escape reaches the neutral page', escaped === '/sortie/', escaped);
  await page.evaluate("sessionStorage.removeItem('reperes.exited'); true");

  // --- Toolkit -------------------------------------------------------------
  await page.goto(`${base}/groupe/`);
  await sleep(700);
  const calendar = await page.evaluate(`(()=>{
    const button=document.querySelector('[data-calendar]');
    const disabled=document.querySelector('.calendar-block button[disabled]');
    return { hasDataCalendar: Boolean(button), disabledWithPlaceholder: Boolean(disabled) };
  })()`);
  check('calendar stays disabled while dates are unverified', calendar.disabledWithPlaceholder === true, JSON.stringify(calendar));

  await page.goto(`${base}/outils/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(250);
  const toolkit = await page.evaluate(`(()=>{
    const triggers=[...document.querySelectorAll('.tool-trigger')];
    const first=document.querySelector('.tool-item');
    return {
      triggers: triggers.length,
      firstOpen: Boolean(first && first.open)
    };
  })()`);
  check('toolkit has five sections', toolkit.triggers === 5, JSON.stringify(toolkit));
  check('toolkit sections start closed', toolkit.firstOpen === false, JSON.stringify(toolkit));
  await page.evaluate(`(()=>{
    const trigger=[...document.querySelectorAll('.tool-trigger')].find((item)=>item.textContent.includes('Animer un atelier'));
    if(trigger) trigger.click();
    return true;
  })()`);
  await sleep(300);
  const opened = await page.evaluate(`(()=>{
    const item=document.querySelector('.tool-item');
    return { open: Boolean(item && item.open), panel: Boolean(document.querySelector('.tool-panel')) };
  })()`);
  check('accordion opens on activation', opened.open === true && opened.panel === true, JSON.stringify(opened));
  await page.evaluate(`(()=>{
    const trigger=[...document.querySelectorAll('.tool-trigger')].find((item)=>item.textContent.includes('Fiches'));
    if(trigger) trigger.click();
    return true;
  })()`);
  await sleep(250);
  const tabs = await page.evaluate("document.querySelectorAll('.tool-tab').length");
  check('toolkit exposes three printable tabs', tabs === 3, `tabs=${tabs}`);
  await page.evaluate(`(()=>{
    const label=[...document.querySelectorAll('.tool-tab')].find((item)=>item.textContent.includes('Grille'));
    label?.querySelector('input')?.click();
    return true;
  })()`);
  await sleep(200);
  const tabState = await page.evaluate(`(()=>{
    const panels=[...document.querySelectorAll('.tool-tab-panel')].filter((panel)=>getComputedStyle(panel).display!=='none');
    return { visible: panels.map((panel)=>panel.dataset.tabPanel), hash: location.hash };
  })()`);
  check('printable tab switches with CSS', tabState.visible.length === 1 && tabState.visible[0] === 'grille', JSON.stringify(tabState));
  check('printable tab writes a deep link', tabState.hash === '#fiches-grille', tabState.hash);

  await page.goto(`${base}/outils/?deep=1#fiches-consent`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(250);
  const deepLink = await page.evaluate(`(()=>{
    const details=document.querySelector('#outil-fiches');
    const checked=document.querySelector('input[name="fiches"][value="consent"]');
    const panels=[...document.querySelectorAll('.tool-tab-panel')].filter((panel)=>getComputedStyle(panel).display!=='none');
    return { open: Boolean(details && details.open), checked: Boolean(checked && checked.checked), visible: panels.map((panel)=>panel.dataset.tabPanel) };
  })()`);
  check('deep link opens the right printable tab', deepLink.open && deepLink.checked && deepLink.visible[0] === 'consent', JSON.stringify(deepLink));

  // The old install preference is purged, and no install prompt is rendered.
  await page.goto(`${base}/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await page.evaluate("localStorage.setItem('reperes.install.v1', 'shown'); true");
  await page.goto(`${base}/`);
  await waitFor(page, "document.documentElement.dataset.enhanced === 'true'");
  await sleep(500);
  const installState = await page.evaluate(`(()=>({
    legacyKey: localStorage.getItem('reperes.install.v1'),
    hint: Boolean(document.querySelector('[data-install-hint]')),
    manifest: Boolean(document.querySelector('link[rel="manifest"]'))
  }))()`);
  check(
    'install prompt is gone, legacy key purged, manifest kept',
    installState.legacyKey === null && installState.hint === false && installState.manifest === true,
    JSON.stringify(installState),
  );
  const draftBanner = await page.evaluate(
    "Boolean(document.querySelector('[data-draft-banner]'))",
  );
  check('draft banner is absent from production', draftBanner === false);

  const errors = page.console.filter(
    (entry) => entry.type === 'error' || entry.type === 'exception',
  );
  check('no console errors during checks', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
});

const failed = results.filter((result) => !result.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.error('Failures:', failed.map((item) => item.name).join(', '));
  process.exit(1);
}
