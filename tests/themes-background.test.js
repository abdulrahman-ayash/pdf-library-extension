// jsdom simulation test — run: cd tests && npm install jsdom && node themes-background.test.js
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const base = path.join(__dirname, '..');
const driveJs = fs.readFileSync(path.join(base,'i18n.js'),'utf8')+'\n'+fs.readFileSync(path.join(base, 'drive.js'), 'utf8');
const driveCss = fs.readFileSync(path.join(base, 'drive.css'), 'utf8');
const html = `<!DOCTYPE html><html><head><style>${driveCss}</style></head><body>
<div data-id="FOLDER1231234567890A" aria-label="مجلد الكتب"><a href="https://drive.google.com/drive/folders/FOLDER123">مجلد الكتب</a></div>
<div data-id="FILE4561234567890ABC" aria-label="رواية النجوم.pdf"><a href="https://drive.google.com/file/d/FILE456/view">رواية النجوم.pdf</a></div>
<div data-id="FILE7891234567890ABC" aria-label="Rechnung 2026.pdf"><a href="https://drive.google.com/file/d/FILE789/view">Rechnung 2026.pdf</a></div>
</body></html>`;
const store = {};
const dom = new JSDOM(html, { url: 'https://drive.google.com/drive/my-drive', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
Object.defineProperty(window.navigator, 'languages', { value: ['ar-EG'], configurable: true });
window.chrome = {
  runtime: {},
  storage: {
    local: {
      get: (keys) => Promise.resolve(Object.fromEntries(keys.filter(k => k in store).map(k => [k, store[k]]))),
      set: (obj, cb) => { Object.assign(store, obj); if (cb) cb(); },
      remove: (key, cb) => { delete store[key]; if (cb) cb(); },
    },
    onChanged: { addListener: () => {} },
  },
};
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (extra ? ' :: ' + extra : '')); cond ? pass++ : fail++; };
(async () => {
  window.eval(driveJs);
  await sleep(50);
  const doc = window.document;
  check('launch button mounted', !!doc.getElementById('maktaba-btn'));
  doc.getElementById('maktaba-btn').click();
  await sleep(30);
  const overlay = doc.getElementById('maktaba-overlay');
  check('overlay opens', !!overlay && !overlay.hidden);
  check('bg scene layer exists with svg', !!overlay.querySelector('.mk-bg svg'));
  check('custom bg layer exists hidden', !!overlay.querySelector('.mk-custom-bg') && overlay.querySelector('.mk-custom-bg').hidden);
  check('folder card has mk-folder class', !!overlay.querySelector('.mk-book.mk-folder'));
  check('books rendered', overlay.querySelectorAll('.mk-book').length >= 3, String(overlay.querySelectorAll('.mk-book').length));
  const themes = ['youth','anime','cinema','gaming','girls','men','kids','rose','blue','classic','night'];
  const shapes = {};
  for (const t of themes) {
    const btn = overlay.querySelector(`.mk-theme-btn[data-theme="${t}"]`);
    check(`theme btn ${t}`, !!btn);
    btn.click();
    await sleep(10);
    const cs = window.getComputedStyle(overlay);
    const scene = overlay.querySelector('.mk-bg');
    shapes[t] = {
      rOuter: cs.getPropertyValue('--r-outer').trim(),
      spineW: cs.getPropertyValue('--spine-w').trim(),
      badgeR: cs.getPropertyValue('--badge-r').trim(),
      plankH: cs.getPropertyValue('--plank-h').trim(),
      sceneNodes: scene.querySelectorAll('svg *').length,
    };
    check(`theme ${t} applied+scene`, overlay.dataset.theme === t && scene.dataset.scene === t && shapes[t].sceneNodes > 25,
      JSON.stringify(shapes[t]));
  }
  const distinct = new Set(Object.values(shapes).map(s => [s.rOuter, s.spineW, s.badgeR, s.plankH].join('|')));
  check('shape variables differ across themes (>=8 distinct)', distinct.size >= 8, 'distinct=' + distinct.size);
  check('anime soft round vs gaming sharp', shapes.anime.rOuter === '30px' && shapes.gaming.rOuter === '0px');
  check('classic thick spine vs gaming thin', shapes.classic.spineW === '16px' && shapes.gaming.spineW === '6px');
  check('kids bubble radius', shapes.kids.rOuter === '36px');
  overlay.querySelector('.mk-theme-btn[data-theme="anime"]').click(); await sleep(10);
  check('anime scene has petals', overlay.querySelectorAll('.mk-bg .mk-petal').length >= 20);
  overlay.querySelector('.mk-theme-btn[data-theme="gaming"]').click(); await sleep(10);
  const gamingSvg = overlay.querySelector('.mk-bg').innerHTML;
  check('gaming scene grid+polygons', (gamingSvg.match(/<line/g) || []).length > 30 && gamingSvg.includes('<polygon'));
  check('prefs saved theme', store.maktabaPrefs && store.maktabaPrefs.theme === 'gaming');
  const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
  const bytes = Buffer.from(pngB64, 'base64');
  const file = new window.File([bytes], 'my-anime.png', { type: 'image/png' });
  const input = overlay.querySelector('.mk-bg-file');
  check('bg input + copyright note in UI', !!input && overlay.querySelector('.mk-bg-note').textContent.includes('المسؤول عن حقوق') &&
    overlay.querySelector('.mk-bg-note').textContent.includes('لا تُرفع لأي خادم'));
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(400);
  const layer = overlay.querySelector('.mk-custom-bg');
  check('custom bg saved local', typeof store.maktabaCustomBg === 'string' && store.maktabaCustomBg.startsWith('data:image/png'));
  check('custom bg layer visible', !layer.hidden && layer.style.backgroundImage.includes('data:image/png'));
  check('default opacity 55%', layer.style.opacity === '0.55', layer.style.opacity);
  check('remove btn enabled', !overlay.querySelector('.mk-bg-remove').disabled);
  const op = overlay.querySelector('.mk-bg-opacity');
  op.value = '80'; op.dispatchEvent(new window.Event('input', { bubbles: true }));
  check('opacity slider applies', layer.style.opacity === '0.8', layer.style.opacity);
  op.dispatchEvent(new window.Event('change', { bubbles: true }));
  check('opacity persisted', store.maktabaPrefs.bgOpacity === 80);
  const blur = overlay.querySelector('.mk-bg-blur');
  blur.value = '9'; blur.dispatchEvent(new window.Event('input', { bubbles: true }));
  check('blur slider applies', layer.style.filter === 'blur(9px)', layer.style.filter);
  blur.dispatchEvent(new window.Event('change', { bubbles: true }));
  check('blur persisted', store.maktabaPrefs.bgBlur === 9);
  const txt = new window.File(['hello'], 'x.txt', { type: 'text/plain' });
  Object.defineProperty(input, 'files', { value: [txt], configurable: true });
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(80);
  check('non-image rejected, bg kept', typeof store.maktabaCustomBg === 'string' &&
    overlay.querySelector('.mk-bg-status').textContent.includes('صورة'));
  const big = new window.File([bytes], 'big.png', { type: 'image/png' });
  Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 });
  Object.defineProperty(input, 'files', { value: [big], configurable: true });
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(80);
  check('oversize rejected', overlay.querySelector('.mk-bg-status').textContent.includes('كبيرة'));
  overlay.querySelector('.mk-bg-remove').click();
  await sleep(80);
  check('custom bg removed from storage', !('maktabaCustomBg' in store));
  check('layer hidden after remove', layer.hidden && !layer.style.backgroundImage);
  check('remove btn disabled after remove', overlay.querySelector('.mk-bg-remove').disabled);
  check('en/de bg strings + warnings', driveJs.includes('My own background') && driveJs.includes('Mein eigenes Hintergrundbild') &&
    driveJs.includes('never uploaded to any server') && driveJs.includes('nie auf einen Server hochgeladen') &&
    driveJs.includes('you are responsible for the rights') && driveJs.includes('Du bist für die Rechte'));
  const sceneCode = driveJs.split('function bgScene')[1].split('function applyScene')[0];
  check('no external URLs in scene code', !/https?:\/\//.test(sceneCode));
  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
