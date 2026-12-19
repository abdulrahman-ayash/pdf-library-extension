// jsdom simulation test — run: cd tests && npm install jsdom && node language.test.js
const fs = require('fs'); const path = require('path');
const { JSDOM } = require('jsdom');
const base = path.join(__dirname, '..');
const driveJs = fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base, 'drive.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (n, c, x='') => { console.log((c?'PASS':'FAIL')+' '+n+(x?' :: '+x:'')); c?pass++:fail++; };

async function boot({ uiLang, navLangs, store }) {
  const dom = new JSDOM(`<!DOCTYPE html><body><div data-id="AAA1234567890ABCDEF" aria-label="Book.pdf"><a href="https://drive.google.com/file/d/AAA/view">Book.pdf</a></div></body>`,
    { url: 'https://drive.google.com/drive/my-drive', runScripts: 'dangerously', pretendToBeVisual: true });
  const { window } = dom;
  Object.defineProperty(window.navigator, 'languages', { value: navLangs, configurable: true });
  Object.defineProperty(window.navigator, 'language', { value: navLangs[0], configurable: true });
  window.chrome = { runtime: {}, i18n: uiLang ? { getUILanguage: () => uiLang } : undefined,
    storage: { local: {
      get: keys => Promise.resolve(Object.fromEntries(keys.filter(k => k in store).map(k => [k, store[k]]))),
      set: (o, cb) => { Object.assign(store, o); cb && cb(); },
      remove: (k, cb) => { delete store[k]; cb && cb(); } },
      onChanged: { addListener: () => {} } } };
  window.eval(driveJs);
  await sleep(40);
  const btn = window.document.getElementById('maktaba-btn');
  btn.click(); await sleep(20);
  return { window, overlay: window.document.getElementById('maktaba-overlay'), btn };
}
(async () => {
  // de device, first run
  let store = {};
  let r = await boot({ uiLang: 'de-DE', navLangs: ['de-DE'], store });
  check('de device -> German UI', r.overlay.lang === 'de' && r.overlay.querySelector('h1').textContent.includes('Meine Bibliothek'), r.overlay.lang);
  check('de launch button label', r.btn.textContent.includes('Meine Bibliothek'));
  check('de bg note present', r.overlay.querySelector('.mk-bg-note').textContent.includes('verantwortlich'));
  // manual switch to Arabic -> saved + wins
  const sel = r.overlay.querySelector('.mk-set-lang');
  sel.value = 'ar'; sel.dispatchEvent(new r.window.Event('change', { bubbles: true }));
  await sleep(30);
  check('manual ar saved with langManual', store.maktabaPrefs.lang === 'ar' && store.maktabaPrefs.langManual === true, JSON.stringify(store.maktabaPrefs));
  check('UI switched to Arabic RTL', r.window.document.getElementById('maktaba-overlay').lang === 'ar' &&
    r.window.document.getElementById('maktaba-overlay').dir === 'rtl');
  // restart on de device with saved manual ar -> ar wins
  r = await boot({ uiLang: 'de-DE', navLangs: ['de-DE'], store });
  check('saved manual ar beats de device on restart', r.overlay.lang === 'ar');
  // ar device
  store = {};
  r = await boot({ uiLang: '', navLangs: ['ar-EG', 'en'], store });
  check('ar-EG device -> Arabic', r.overlay.lang === 'ar' && r.overlay.dir === 'rtl');
  // fr device -> English fallback
  store = {};
  r = await boot({ uiLang: 'fr-FR', navLangs: ['fr-FR'], store });
  check('fr device -> English fallback', r.overlay.lang === 'en' && r.overlay.querySelector('h1').textContent.includes('My Library'));
  check('en bg note present', r.overlay.querySelector('.mk-bg-note').textContent.includes('responsible for the rights'));
  // auto lang NOT persisted when other prefs change (re-detect next start)
  r.overlay.querySelector('.mk-theme-btn[data-theme="anime"]').click(); await sleep(20);
  check('auto lang not persisted in prefs', store.maktabaPrefs && !('lang' in store.maktabaPrefs), JSON.stringify(store.maktabaPrefs));
  // legacy saved lang (no langManual flag) treated as manual
  store = { maktabaPrefs: { lang: 'de', theme: 'youth' } };
  r = await boot({ uiLang: 'ar', navLangs: ['ar'], store });
  check('legacy saved de beats ar device', r.overlay.lang === 'de');
  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
