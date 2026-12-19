// Quick actions: three-dot menu on every card, copy/open, outside+Escape close, i18n
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const base = path.join(__dirname, '..');
const driveJs = fs.readFileSync(path.join(base, 'i18n.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(base, 'drive.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (n, c, x = '') => { console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x ? ' :: ' + x : '')); c ? pass++ : fail++; };

async function boot(lang) {
  const store = { maktabaPrefs: { lang, langManual: true, autoOpen: true, autoOpenDecision: 'yes' } };
  const dom = new JSDOM(`<!DOCTYPE html><body><main>
    <div data-id="FILE1234567890ABCDEF" aria-label="Mietvertrag.pdf"><a href="https://drive.google.com/file/d/FILE1234567890ABCDEF/view">Mietvertrag.pdf</a></div>
    <div data-id="FOLDER1234567890ABCD" aria-label="Contracts folder"><a href="https://drive.google.com/drive/folders/FOLDER1234567890ABCD">Contracts</a></div>
  </main></body>`, { url: 'https://drive.google.com/drive/u/0/my-drive', runScripts: 'dangerously', pretendToBeVisual: true });
  const { window } = dom;
  window.chrome = { runtime: { getManifest: () => ({ version: '4.1.1' }) }, i18n: { getUILanguage: () => lang },
    storage: { local: { get: k => Promise.resolve(Object.fromEntries((Array.isArray(k) ? k : [k]).filter(x => x in store).map(x => [x, store[x]]))),
      set: (o, cb) => { Object.assign(store, o); cb && cb(); }, remove: (k, cb) => { delete store[k]; cb && cb(); } },
      onChanged: { addListener: () => {} } } };
  const copied = [], opened = [];
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async t => { copied.push(t); } } });
  window.open = (url, target, features) => { opened.push([url, target, features]); return null; };
  window.eval(driveJs); await sleep(150);
  return { window, doc: window.document, copied, opened };
}

(async () => {
  const { window, doc, copied, opened } = await boot('en');
  const ov = doc.getElementById('maktaba-overlay');
  const dots = [...ov.querySelectorAll('.mk-quick-btn')];
  check('three-dot button on every card', dots.length === 2 && dots.every(d => d.textContent === '⋯'), String(dots.length));
  check('dots are not nested inside card button', dots.every(d => !d.closest('.mk-book')));
  const fileDots = dots.find(d => d.getAttribute('aria-label').includes('Mietvertrag.pdf'));
  fileDots.click(); await sleep(20);
  let menu = ov.querySelector('.mk-quick-menu');
  check('menu opens with 4 actions', !!menu && menu.querySelectorAll('.mk-quick-item').length === 4,
    menu ? [...menu.querySelectorAll('.mk-quick-item')].map(b => b.textContent).join('|') : 'no menu');
  check('menu labels in English', menu.textContent.includes('Open in new tab') && menu.textContent.includes('Copy file link') &&
    menu.textContent.includes('Copy file name') && menu.textContent.includes('Open original preview'));
  check('aria-expanded true while open', fileDots.getAttribute('aria-expanded') === 'true');
  menu.querySelector('.mk-quick-copyLink').click(); await sleep(20);
  check('copy link copies Drive file URL', copied[0] === 'https://drive.google.com/file/d/FILE1234567890ABCDEF/view', copied[0]);
  check('menu closes after action', !ov.querySelector('.mk-quick-menu'));
  check('copied toast shown', ov.querySelector('.mk-progress').textContent.includes('File link copied'));
  fileDots.click(); await sleep(20);
  ov.querySelector('.mk-quick-copyName').click(); await sleep(20);
  check('copy name copies exact name', copied[1] === 'Mietvertrag.pdf', copied[1]);
  fileDots.click(); await sleep(20);
  ov.querySelector('.mk-quick-openNewTab').click(); await sleep(20);
  check('open in new tab with noopener', opened.length === 1 && opened[0][1] === '_blank' && /noopener/.test(opened[0][2]), JSON.stringify(opened));
  fileDots.click(); await sleep(20);
  doc.body.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); await sleep(20);
  check('outside click closes menu', !ov.querySelector('.mk-quick-menu'));
  fileDots.click(); await sleep(20);
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(20);
  check('Escape closes menu only, library stays open', !ov.querySelector('.mk-quick-menu') && !ov.hidden);
  fileDots.click(); await sleep(20);
  fileDots.click(); await sleep(20);
  check('dots toggle menu closed', !ov.querySelector('.mk-quick-menu'));

  const de = await boot('de');
  const dov = de.doc.getElementById('maktaba-overlay');
  dov.querySelector('.mk-quick-btn').click(); await sleep(20);
  const dmenu = dov.querySelector('.mk-quick-menu');
  check('menu labels in German, no Arabic', dmenu.textContent.includes('In neuem Tab öffnen') &&
    dmenu.textContent.includes('Dateilink kopieren') && !/[\u0600-\u06FF]/.test(dmenu.textContent), dmenu.textContent);

  const ar = await boot('ar');
  const aov = ar.doc.getElementById('maktaba-overlay');
  aov.querySelector('.mk-quick-btn').click(); await sleep(20);
  const amenu = aov.querySelector('.mk-quick-menu');
  check('menu labels in Arabic', amenu.textContent.includes('فتح في تبويب جديد') &&
    amenu.textContent.includes('نسخ رابط الملف') && amenu.dir === 'rtl', amenu.textContent);

  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json'), 'utf8'));
  check('no extra permissions for quick actions',
    JSON.stringify(manifest.permissions) === JSON.stringify(['storage', 'activeTab', 'declarativeNetRequestWithHostAccess']) &&
    JSON.stringify(manifest.host_permissions) === JSON.stringify(['https://drive.google.com/*']));
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
