// jsdom simulation test — one-time auto-open consent (v3.4) + permission compliance
// run: cd tests && npm install jsdom && node auto-open.test.js
const fs = require('fs'); const path = require('path');
const { JSDOM } = require('jsdom');
const base = path.join(__dirname, '..');
const driveJs = fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base, 'drive.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (n, c, x = '') => { console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x ? ' :: ' + x : '')); c ? pass++ : fail++; };

async function boot({ store, url = 'https://drive.google.com/drive/my-drive', navLangs = ['ar-EG'] }) {
  const dom = new JSDOM(`<!DOCTYPE html><body>
    <div data-id="F11234567890ABCDEF" aria-label="مجلد الكتب"><a href="https://drive.google.com/drive/folders/F1">مجلد الكتب</a></div>
    <div data-id="AAA1234567890ABCDEF" aria-label="Book.pdf"><a href="https://drive.google.com/file/d/AAA/view">Book.pdf</a></div></body>`,
    { url, runScripts: 'dangerously', pretendToBeVisual: true });
  const { window } = dom;
  Object.defineProperty(window.navigator, 'languages', { value: navLangs, configurable: true });
  Object.defineProperty(window.navigator, 'language', { value: navLangs[0], configurable: true });
  window.chrome = { runtime: {}, i18n: { getUILanguage: () => navLangs[0] },
    storage: { local: {
      get: keys => Promise.resolve(Object.fromEntries(
        (Array.isArray(keys) ? keys : [keys]).filter(k => k in store).map(k => [k, store[k]]))),
      set: (o, cb) => { Object.assign(store, o); cb && cb(); },
      remove: (k, cb) => { delete store[k]; cb && cb(); } },
      onChanged: { addListener: () => {} } } };
  window.eval(driveJs);
  await sleep(60);
  return { window, doc: window.document,
           overlay: () => window.document.getElementById('maktaba-overlay'),
           btn: () => window.document.getElementById('maktaba-btn') };
}

(async () => {
  // 1) auto-open on entering Drive, saved theme + manual language, no click
  let store = { maktabaPrefs: { theme: 'anime', lang: 'de', langManual: true } };
  let r = await boot({ store });
  check('auto-opens on Drive entry without click', !!r.overlay() && !r.overlay().hidden);
  check('saved theme applied on auto-open', r.overlay().dataset.theme === 'anime');
  check('saved language applied on auto-open', r.overlay().lang === 'de' &&
    r.overlay().querySelector('h1').textContent.includes('Meine Bibliothek'));
  check('launcher button present with icon + label', !!r.btn() &&
    !!r.btn().querySelector('svg') && r.btn().textContent.includes('Meine Bibliothek'));
  check('auto-open toggle present, translated (de), checked',
    r.overlay().querySelector('.mk-set-autoopen')?.checked === true &&
    r.overlay().textContent.includes('automatisch starten'));
  check('single overlay element', r.doc.querySelectorAll('#maktaba-overlay').length === 1);

  // 2) close keeps normal Drive, SPA navigation does not reopen, button reopens
  r.overlay().querySelector('.mk-close').click(); await sleep(30);
  check('close button hides library (normal Drive)', r.overlay().hidden === true);
  r.window.history.pushState({}, '', '/drive/folders/F1');
  const extra = r.doc.createElement('a');
  extra.href = 'https://drive.google.com/file/d/BBB/view';
  extra.setAttribute('aria-label', 'New.pdf'); extra.textContent = 'New.pdf';
  r.doc.body.appendChild(extra);
  await sleep(800); // > SPA watcher interval (600ms)
  check('SPA navigation after close does not reopen', r.overlay().hidden === true);
  check('still single overlay after SPA nav', r.doc.querySelectorAll('#maktaba-overlay').length === 1);
  r.btn().click(); await sleep(30);
  check('launcher button reopens after close', r.overlay().hidden === false);
  // Escape also suppresses for this page
  r.doc.dispatchEvent(new r.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await sleep(20);
  r.window.history.pushState({}, '', '/drive/my-drive');
  await sleep(800);
  check('Escape close + SPA nav does not reopen', r.overlay().hidden === true);

  // 3) SPA navigation while open: no duplicate, new items render
  r.btn().click(); await sleep(30);
  r.window.history.pushState({}, '', '/drive/folders/F2');
  await sleep(800);
  check('SPA nav while open: still open, no duplicate',
    r.overlay().hidden === false && r.doc.querySelectorAll('#maktaba-overlay').length === 1);

  // 4) turning auto-open off in customization persists; restart does not auto-open
  const ao = r.overlay().querySelector('.mk-set-autoopen');
  ao.checked = false; ao.dispatchEvent(new r.window.Event('change', { bubbles: true }));
  await sleep(20);
  check('auto-open off persisted', store.maktabaPrefs.autoOpen === false, JSON.stringify(store.maktabaPrefs));
  check('theme/lang still saved alongside', store.maktabaPrefs.theme === 'anime' && store.maktabaPrefs.lang === 'de');
  r = await boot({ store });
  check('restart with auto-open off: no auto-open, button present', !r.overlay() && !!r.btn());
  r.btn().click(); await sleep(30);
  check('manual open still works when auto-open off', !!r.overlay() && !r.overlay().hidden);
  const ao2 = r.overlay().querySelector('.mk-set-autoopen');
  check('toggle reflects saved off state', ao2.checked === false);
  ao2.checked = true; ao2.dispatchEvent(new r.window.Event('change', { bubbles: true }));
  await sleep(20);
  check('auto-open back on persisted', store.maktabaPrefs.autoOpen === true);
  r = await boot({ store });
  check('restart with auto-open on: auto-opens again', !!r.overlay() && !r.overlay().hidden);

  // 5) first run after install: no auto-open; one-time ask in device language (de)
  store = {};
  r = await boot({ store, navLangs: ['de-DE'] });
  const ask = r.doc.getElementById('maktaba-auto-ask');
  check('first run does NOT auto-open', !r.overlay());
  check('one-time ask shown in device language (de)', !!ask && ask.lang === 'de' &&
    ask.textContent.includes('automatisch öffnen'));
  check('launcher button present before decision', !!r.btn());
  ask.querySelector('.mk-auto-ask-yes').click(); await sleep(30);
  check('accept: decision persisted yes + autoOpen true',
    store.maktabaPrefs.autoOpen === true && store.maktabaPrefs.autoOpenDecision === 'yes');
  check('accept: library opens now, ask removed',
    !!r.overlay() && !r.overlay().hidden && !r.doc.getElementById('maktaba-auto-ask'));
  r = await boot({ store, navLangs: ['de-DE'] });
  check('restart after accept: auto-opens, no ask again',
    !!r.overlay() && !r.overlay().hidden && !r.doc.getElementById('maktaba-auto-ask'));

  // 6) theme change persists across restart and auto-open uses it
  r.overlay().querySelector('.mk-theme-btn[data-theme="gaming"]').click(); await sleep(20);
  check('theme change saved', store.maktabaPrefs.theme === 'gaming');
  r = await boot({ store, navLangs: ['de-DE'] });
  check('restart auto-opens with saved gaming theme',
    !r.overlay().hidden && r.overlay().dataset.theme === 'gaming');

  // 7) decline: stays manual, ask never returns, customization can reverse it
  store = {};
  r = await boot({ store, navLangs: ['ar-EG'] });
  const askAr = r.doc.getElementById('maktaba-auto-ask');
  check('ask shown in Arabic on ar device', !!askAr && askAr.lang === 'ar' &&
    askAr.textContent.includes('هل تريد تطبيقها دائماً'));
  askAr.querySelector('.mk-auto-ask-no').click(); await sleep(30);
  check('decline: decision persisted no + autoOpen false, no open',
    store.maktabaPrefs.autoOpen === false && store.maktabaPrefs.autoOpenDecision === 'no' && !r.overlay());
  r = await boot({ store, navLangs: ['ar-EG'] });
  check('restart after decline: no auto-open, no ask, button present',
    !r.overlay() && !r.doc.getElementById('maktaba-auto-ask') && !!r.btn());
  r.btn().click(); await sleep(30);
  check('manual open via My Library after decline', !!r.overlay() && !r.overlay().hidden);
  const ao3 = r.overlay().querySelector('.mk-set-autoopen');
  ao3.checked = true; ao3.dispatchEvent(new r.window.Event('change', { bubbles: true }));
  await sleep(20);
  check('customization reverses decline to yes',
    store.maktabaPrefs.autoOpen === true && store.maktabaPrefs.autoOpenDecision === 'yes');
  r = await boot({ store, navLangs: ['ar-EG'] });
  check('restart after customization yes: auto-opens', !!r.overlay() && !r.overlay().hidden);

  // 8) file-preview path first run: no ask there; SPA into Drive shows ask once
  store = {};
  r = await boot({ store, url: 'https://drive.google.com/file/d/AAA/view' });
  check('no ask/auto-open on file preview path, button present',
    !r.overlay() && !r.doc.getElementById('maktaba-auto-ask') && !!r.btn());
  r.window.history.pushState({}, '', '/drive/my-drive');
  await sleep(800);
  check('SPA move into Drive shows one-time ask, still not auto-opened',
    !!r.doc.getElementById('maktaba-auto-ask') && !r.overlay());

  // 9) compliance: least-privilege manifest, no remote code in own sources
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json'), 'utf8'));
  check('manifest version bumped', manifest.version === '4.1.1', manifest.version);
  check('host_permissions narrowed to Drive only',
    JSON.stringify(manifest.host_permissions) === JSON.stringify(['https://drive.google.com/*']));
  check('<all_urls> is optional only (opt-in PDF interception)',
    (manifest.optional_host_permissions || []).includes('<all_urls>'));
  check('permissions are minimal set',
    JSON.stringify([...manifest.permissions].sort()) ===
    JSON.stringify(['activeTab', 'declarativeNetRequestWithHostAccess', 'storage']));
  check('web_accessible_resources exposes viewer.html only (no lib/*)',
    manifest.web_accessible_resources.every(w => w.resources.every(x => x === 'viewer.html')));
  const ownCode = ['drive.js', 'popup.js', 'background.js', 'viewer.js']
    .map(f => fs.readFileSync(path.join(base, f), 'utf8')).join('\n');
  check('no eval / remote script loading in own code',
    !/\beval\s*\(/.test(ownCode) && !/import\s*\(\s*['"]https?:/.test(ownCode) &&
    !/src\s*=\s*['"]https?:/.test(ownCode));
  check('no analytics/tracking endpoints in own code',
    !/google-analytics|gtag|mixpanel|segment|amplitude|sendBeacon/i.test(ownCode));
  check('PRIVACY.md exists', fs.existsSync(path.join(base, 'PRIVACY.md')));

  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
