// jsdom simulation test — file-type icon system × themes (v3.3)
// run: cd tests && npm install jsdom && node file-types.test.js
const fs = require('fs'); const path = require('path');
const { JSDOM } = require('jsdom');
const base = path.join(__dirname, '..');
const driveJs = fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base, 'drive.js'), 'utf8');
const driveCss = fs.readFileSync(path.join(base, 'drive.css'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (n, c, x = '') => { console.log((c ? 'PASS' : 'FAIL') + ' ' + n + (x ? ' :: ' + x : '')); c ? pass++ : fail++; };

const files = [
  ['مجلد الكتب', 'folder', 'https://drive.google.com/drive/folders/F1'],
  ['رواية.pdf', 'pdf'], ['عقد.docx', 'word'], ['ميزانية.xlsx', 'sheet'],
  ['عرض.pptx', 'slides'], ['صورة.png', 'image'], ['درس.mp4', 'video'],
  ['محاضرة.mp3', 'audio'], ['نسخة.zip', 'archive'], ['app.js', 'code'],
  ['نموذج طلب.pdf', 'form'], ['كتاب.epub', 'ebook'], ['ملاحظات.txt', 'text'],
  ['Platform.pdf', 'pdf'], ['غامض.xyz', 'other']
];
const links = files.map(([name, , href], i) =>
  `<div data-id="ITEM${i}1234567890ABCDEF" aria-label="${name}"><a href="${href || 'https://drive.google.com/file/d/ID' + i + '/view'}">${name}</a></div>`).join('\n');
const store = { maktabaPrefs: { autoOpen: true, autoOpenDecision: 'yes' } };
const dom = new JSDOM(`<!DOCTYPE html><html><head><style>${driveCss}</style></head><body>${links}</body></html>`,
  { url: 'https://drive.google.com/drive/my-drive', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
Object.defineProperty(window.navigator, 'languages', { value: ['ar-EG'], configurable: true });
window.chrome = { runtime: {}, i18n: { getUILanguage: () => 'ar' },
  storage: { local: {
    get: keys => Promise.resolve(Object.fromEntries(keys.filter(k => k in store).map(k => [k, store[k]]))),
    set: (o, cb) => { Object.assign(store, o); cb && cb(); },
    remove: (k, cb) => { delete store[k]; cb && cb(); } },
    onChanged: { addListener: () => {} } } };

(async () => {
  window.eval(driveJs);
  await sleep(80); // auto-open
  const doc = window.document;
  const overlay = doc.getElementById('maktaba-overlay');
  check('auto-opened for type test', !!overlay && !overlay.hidden);
  const byName = {};
  overlay.querySelectorAll('.mk-book').forEach(c => { byName[c.title] = c; });
  for (const [name, type] of files) {
    const card = byName[name];
    check(`type ${name} -> ${type}`, !!card && card.dataset.type === type &&
      card.querySelector('.mk-type-badge')?.dataset.type === type,
      card ? card.dataset.type : 'missing');
  }
  const pdf = byName['رواية.pdf'];
  check('pdf badge shows glyph svg + PDF ext label',
    !!pdf.querySelector('.mk-type-badge svg') &&
    pdf.querySelector('.mk-badge-ext').textContent === 'PDF');
  check('pdf meta has clear type label (ar)', pdf.querySelector('.mk-meta').textContent.startsWith('PDF ·'));
  check('word meta label (ar)', byName['عقد.docx'].querySelector('.mk-meta').textContent.includes('مستند Word'));
  check('folder badge has no ext label', !byName['مجلد الكتب'].querySelector('.mk-badge-ext'));
  const colors = new Set([...overlay.querySelectorAll('.mk-type-badge')]
    .map(b => b.style.getPropertyValue('--mk-type-color')));
  check('distinct type colors (>=10)', colors.size >= 10, 'distinct=' + colors.size);
  // theme families reshape the type badge
  const vars = {};
  for (const t of ['anime', 'gaming', 'classic', 'kids', 'cinema']) {
    overlay.querySelector(`.mk-theme-btn[data-theme="${t}"]`).click();
    await sleep(15);
    const cs = window.getComputedStyle(overlay);
    vars[t] = [cs.getPropertyValue('--type-ring').trim(),
               cs.getPropertyValue('--type-font').trim(),
               cs.getPropertyValue('--badge-r').trim()].join('|');
    check(`theme ${t} type-badge vars`, vars[t].length > 3, vars[t]);
  }
  check('type badge shape/ring/font differ across themes',
    new Set(Object.values(vars)).size >= 4, JSON.stringify(vars));
  check('gaming monospace type font', vars.gaming.includes('Consolas'));
  check('no copied icon-font/CDN references in drive.js',
    !/material|vscode|fontawesome|cdn\./i.test(driveJs.split('FILE_TYPES')[1].split('bookCard')[0]));
  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
