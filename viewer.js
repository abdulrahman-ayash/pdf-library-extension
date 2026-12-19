import * as pdfjsLib from './lib/pdf.min.mjs';
import { classifyFetched, hasPdfSignature, isDriveUrl, driveDownloadUrl } from './pdf-source.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('lib/pdf.worker.min.mjs');

const $ = id => document.getElementById(id);
const els = {
  title: $('docTitle'), book: $('book'), stage: $('stage'), drop: $('dropHint'),
  status: $('status'), pageInput: $('pageInput'), pageTotal: $('pageTotal'),
  progress: $('progressBar'), foot: $('footInfo'), sidebar: $('sidebar'),
  thumbs: $('thumbs'), outline: $('outline'), cover: $('coverCanvas'),
  coverTitle: $('coverTitle'), coverMeta: $('coverMeta'),
  searchInput: $('searchInput'), searchInfo: $('searchInfo'),
  searchResults: $('searchResults'), searchHead: $('searchHead'),
  zoomLabel: $('zoomLabel'), picker: $('filePicker')
};

let pdf = null, docKey = '', docName = '';
let LANG = window.MaktabaI18N ? MaktabaI18N.detect() : 'en';
const t = (k, ...a) => window.MaktabaI18N ? MaktabaI18N.t(LANG, k, ...a) : k;
chrome.storage.local.get('maktabaPrefs').then(({maktabaPrefs}) => {
  if (maktabaPrefs?.langManual && maktabaPrefs.lang) LANG = maktabaPrefs.lang;
  document.documentElement.lang = LANG;
  document.documentElement.dir = MaktabaI18N.dict(LANG).dir;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('.credit').forEach(el => { el.textContent = t('credit'); });
}).catch(()=>{});
let page = 1, spread = false, zoom = 0; // zoom 0 = fit
let textCache = new Map(), renderToken = 0, lastSearch = '';

const store = {
  get: k => chrome.storage.local.get(k).then(o => o[k]),
  set: (k, v) => chrome.storage.local.set({ [k]: v })
};

function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'doc' + (h >>> 0).toString(36); }
function showStatus(html) { els.status.innerHTML = html; els.status.hidden = false; els.drop.hidden = true; els.book.hidden = true; }
function hideStatus() { els.status.hidden = true; }

function showError(detail, originalUrl) {
  els.status.replaceChildren();
  const box = document.createElement('div');
  const head = document.createElement('p');
  head.textContent = '⚠️ ' + t('viewerError');
  const small = document.createElement('small');
  small.textContent = detail || '';
  box.append(head, small, document.createElement('br'));
  if (originalUrl) {
    const open = document.createElement('button');
    open.textContent = isDriveUrl(originalUrl) ? t('viewerOpenDrive') : t('viewerOpenOriginal');
    open.addEventListener('click', async () => {
      // Ask the service worker for a one-time bypass so PDF-link
      // interception does not bounce this navigation back to the viewer.
      try { await chrome.runtime.sendMessage({ type: 'bypassOnce', url: originalUrl }); } catch (e) {}
      location.href = originalUrl;
    });
    box.appendChild(open);
  }
  const local = document.createElement('button');
  local.textContent = '📂 ' + t('viewerOpenLocal');
  local.addEventListener('click', () => els.picker.click());
  box.appendChild(local);
  els.status.appendChild(box);
  els.status.hidden = false; els.drop.hidden = true; els.book.hidden = true;
}

async function fetchPdfBytes(url) {
  // Drive viewer links are HTML pages; try the direct-download endpoint,
  // but verify the bytes — a login/confirm page must never reach PDF.js.
  const target = driveDownloadUrl(url) || url;
  const res = await fetch(target, { credentials: 'include' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = await res.arrayBuffer();
  const kind = classifyFetched(res.headers.get('content-type'), new Uint8Array(buf));
  if (kind !== 'pdf') {
    throw new Error(kind === 'html'
      ? t('viewerHtmlPage')
      : t('viewerInvalid'));
  }
  return buf;
}

async function loadDocument(source, name, key, originalUrl) {
  showStatus('⏳ ' + t('viewerOpening'));
  let data;
  try {
    if (source instanceof ArrayBuffer) {
      if (!hasPdfSignature(new Uint8Array(source))) {
        showError(t('viewerInvalid'), originalUrl);
        return;
      }
      data = source;
    } else {
      data = await fetchPdfBytes(source);
    }
  } catch (e) {
    showError(String(e && e.message || e), originalUrl || (typeof source === 'string' ? source : null));
    return;
  }
  try {
    pdf = await pdfjsLib.getDocument({
      data,
      cMapUrl: chrome.runtime.getURL('lib/cmaps/'), cMapPacked: true,
      standardFontDataUrl: chrome.runtime.getURL('lib/standard_fonts/')
    }).promise;
  } catch (e) {
    showError(String(e && e.message || e), originalUrl || (typeof source === 'string' ? source : null));
    return;
  }
  docName = name; docKey = key; textCache = new Map();
  const meta = await pdf.getMetadata().catch(() => null);
  const info = (meta && meta.info) || {};
  const title = (info.Title || '').trim() || name;
  els.title.textContent = title;
  document.title = title + ' — ' + t('viewerTitle');
  els.coverTitle.textContent = title;
  els.coverMeta.innerHTML = [
    info.Author ? t('viewerAuthor') + ': ' + escapeHtml(info.Author) : '',
    t('viewerPages') + ': ' + pdf.numPages,
    info.CreationDate ? t('viewerCreated') + ': ' + escapeHtml(fmtPdfDate(info.CreationDate)) : ''
  ].filter(Boolean).join('<br>');
  els.pageTotal.textContent = pdf.numPages;
  els.pageInput.max = pdf.numPages;
  const saved = await store.get('pos:' + docKey);
  page = Math.min(Math.max(1, saved || 1), pdf.numPages);
  hideStatus(); els.drop.hidden = true; els.book.hidden = false;
  await renderCover(); buildOutline(); buildThumbs(); render();
  if (saved && saved > 1) els.foot.textContent = '📖 ' + t('viewerResume', page);
}

function fmtPdfDate(d) {
  const m = String(d).match(/D:(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : d;
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

async function renderCover() {
  const p = await pdf.getPage(1);
  const vp = p.getViewport({ scale: 0.6 });
  els.cover.width = vp.width; els.cover.height = vp.height;
  await p.render({ canvasContext: els.cover.getContext('2d'), viewport: vp }).promise;
}

async function buildOutline() {
  const outline = await pdf.getOutline().catch(() => null);
  if (!outline || !outline.length) {
    els.outline.innerHTML = '<p class="muted">' + t('viewerNoOutline') + '</p>';
    return;
  }
  const ul = document.createElement('ul');
  const add = (items, parent) => {
    for (const it of items) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = it.title || t('viewerUntitled');
      a.addEventListener('click', async () => {
        const dest = typeof it.dest === 'string' ? await pdf.getDestination(it.dest) : it.dest;
        if (dest && dest[0]) {
          const idx = await pdf.getPageIndex(dest[0]).catch(() => null);
          if (idx !== null) goTo(idx + 1);
        }
      });
      li.appendChild(a);
      if (it.items && it.items.length) { const sub = document.createElement('ul'); add(it.items, sub); li.appendChild(sub); }
      parent.appendChild(li);
    }
  };
  add(outline, ul);
  els.outline.replaceChildren(ul);
}

const thumbObserver = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    thumbObserver.unobserve(e.target);
    const i = +e.target.dataset.page, c = e.target.querySelector('canvas');
    if (!pdf || !c || c.dataset.rendered) continue;
    c.dataset.rendered = '1';
    pdf.getPage(i).then(async p => {
      const vp = p.getViewport({ scale: 0.22 });
      c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    }).catch(() => {});
  }
}, { rootMargin: '400px' });
async function buildThumbs() {
  els.thumbs.replaceChildren();
  const total = Math.min(pdf.numPages, 300); // حد عملي للصور المصغرة
  for (let i = 1; i <= total; i++) {
    const div = document.createElement('div');
    div.className = 'thumb'; div.dataset.page = i;
    const c = document.createElement('canvas'); c.width = 0; c.height = 0;
    const s = document.createElement('span'); s.textContent = i;
    div.append(c, s);
    div.addEventListener('click', () => goTo(i));
    els.thumbs.appendChild(div);
    // مصغرات كسولة: لا تُرسم إلا عند اقترابها من الشاشة (لا 300 صفحة دفعة واحدة)
    thumbObserver.observe(div);
  }
  if (pdf.numPages > total) {
    const note = document.createElement('p');
    note.className = 'muted'; note.textContent = t('viewerThumbsNote', total);
    els.thumbs.appendChild(note);
  }
}

function displayPages() {
  if (!spread) return [page];
  if (page === 1) return [1]; // الغلاف وحده كالكتاب
  const left = page % 2 === 0 ? page : page - 1;
  return left + 1 <= pdf.numPages ? [left, left + 1] : [left];
}

async function render() {
  if (!pdf) return;
  const token = ++renderToken;
  const pages = displayPages();
  els.book.classList.toggle('spread', spread && pages.length > 1);
  els.book.replaceChildren();
  const stageW = els.stage.clientWidth - 60;
  for (const n of pages) {
    const p = await pdf.getPage(n);
    if (token !== renderToken) return;
    const base = p.getViewport({ scale: 1 });
    const fitScale = (stageW / pages.length) / base.width;
    const scale = zoom === 0 ? fitScale : zoom;
    const vp = p.getViewport({ scale });
    const wrap = document.createElement('div');
    wrap.className = 'pageWrap';
    wrap.style.width = vp.width + 'px'; wrap.style.height = vp.height + 'px';
    const canvas = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = vp.width * dpr; canvas.height = vp.height * dpr;
    canvas.style.width = vp.width + 'px'; canvas.style.height = vp.height + 'px';
    wrap.appendChild(canvas);
    els.book.appendChild(wrap);
    await p.render({
      canvasContext: canvas.getContext('2d'), viewport: vp,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
    }).promise;
    if (token !== renderToken) return;
    // طبقة نص قابلة للتحديد + تظليل البحث
    try {
      const tl = document.createElement('div');
      tl.className = 'textLayer';
      tl.style.setProperty('--scale-factor', scale);
      wrap.appendChild(tl);
      const textContent = await p.getTextContent();
      const layer = new pdfjsLib.TextLayer({ textContentSource: textContent, container: tl, viewport: vp });
      await layer.render();
      if (lastSearch) highlight(tl, lastSearch);
    } catch (e) { /* ملف ممسوح ضوئياً بلا نص */ }
  }
  els.pageInput.value = page;
  const pct = Math.round(page / pdf.numPages * 100);
  els.progress.style.width = pct + '%';
  els.foot.textContent = t('viewerPageOf', page, pdf.numPages, pct);
  els.zoomLabel.textContent = zoom === 0 ? t('viewerFit') : Math.round(zoom * 100) + '%';
  document.querySelectorAll('.thumb').forEach(t =>
    t.classList.toggle('current', pages.includes(+t.dataset.page)));
  store.set('pos:' + docKey, page);
}

function highlight(layer, term) {
  const t = term.toLowerCase();
  layer.querySelectorAll('span').forEach(sp => {
    if (sp.textContent.toLowerCase().includes(t)) sp.classList.add('hl');
  });
}

function goTo(n) {
  if (!pdf) return;
  page = Math.min(Math.max(1, n), pdf.numPages);
  render(); els.stage.scrollTop = 0;
}
function step(dir) {
  if (!pdf) return;
  const pages = displayPages();
  goTo(dir > 0 ? pages[pages.length - 1] + 1 : pages[0] - (spread && pages[0] > 2 ? 2 : 1));
}

$('btnNext').addEventListener('click', () => step(1));
$('btnPrev').addEventListener('click', () => step(-1));
els.pageInput.addEventListener('change', () => goTo(+els.pageInput.value || 1));
$('btnZoomIn').addEventListener('click', () => { zoom = zoom === 0 ? 1.25 : Math.min(4, zoom * 1.2); render(); });
$('btnZoomOut').addEventListener('click', () => { zoom = zoom === 0 ? 0.8 : Math.max(0.3, zoom / 1.2); if (zoom <= 0.81 && zoom >= 0.79) zoom = 0; render(); });
$('btnSpread').addEventListener('click', e => {
  spread = !spread; e.currentTarget.classList.toggle('active', spread);
  store.set('spread', spread); render();
});
const themes = ['paper', 'light', 'dark'];
$('btnTheme').addEventListener('click', () => {
  const cur = document.body.dataset.theme;
  const next = themes[(themes.indexOf(cur) + 1) % themes.length];
  document.body.dataset.theme = next; store.set('theme', next);
});
$('btnOutline').addEventListener('click', () => { els.sidebar.hidden = !els.sidebar.hidden; render(); });
$('btnThumbs').addEventListener('click', () => { els.thumbs.hidden = !els.thumbs.hidden; render(); });

document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); step(1); }
  else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
  else if (e.key === 'Home') goTo(1);
  else if (e.key === 'End' && pdf) goTo(pdf.numPages);
});
let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 250); });

// البحث داخل النص
async function pageText(n) {
  if (textCache.has(n)) return textCache.get(n);
  const p = await pdf.getPage(n);
  const tc = await p.getTextContent();
  const text = tc.items.map(i => i.str).join(' ');
  textCache.set(n, text);
  return text;
}
async function search() {
  const term = els.searchInput.value.trim();
  if (!pdf || !term) return;
  lastSearch = term;
  els.searchInfo.textContent = t('viewerSearching');
  els.searchResults.replaceChildren(); els.searchHead.hidden = false;
  els.sidebar.hidden = false;
  const needle = term.toLowerCase(); let found = 0;
  for (let n = 1; n <= pdf.numPages; n++) {
    const text = await pageText(n).catch(() => '');
    const idx = text.toLowerCase().indexOf(needle);
    if (idx === -1) continue;
    found++;
    const a = document.createElement('a');
    const from = Math.max(0, idx - 45);
    a.innerHTML = t('viewerPage') + ' ' + n + ': …' + escapeHtml(text.slice(from, idx)) +
      '<b>' + escapeHtml(text.slice(idx, idx + term.length)) + '</b>' +
      escapeHtml(text.slice(idx + term.length, idx + term.length + 45)) + '…';
    a.addEventListener('click', () => goTo(n));
    els.searchResults.appendChild(a);
    if (found >= 100) break;
  }
  els.searchInfo.textContent = found ? t('viewerResults', found) : t('viewerNoResults');
  render();
}
$('btnSearch').addEventListener('click', search);
els.searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') search(); });

// فتح ملف محلي / سحب وإفلات
function openFile(file) {
  if (!file) return;
  file.arrayBuffer().then(buf => loadDocument(buf, file.name, hash(file.name + ':' + file.size)));
}
$('btnOpen').addEventListener('click', () => els.picker.click());
$('btnOpen2').addEventListener('click', () => els.picker.click());
els.picker.addEventListener('change', () => openFile(els.picker.files[0]));
['dragover', 'dragleave', 'drop'].forEach(ev =>
  document.addEventListener(ev, e => { e.preventDefault(); }));
document.addEventListener('drop', e => openFile(e.dataTransfer.files[0]));

// الإقلاع
(async () => {
  const theme = await store.get('theme');
  if (theme) document.body.dataset.theme = theme;
  spread = !!(await store.get('spread'));
  $('btnSpread').classList.toggle('active', spread);
  const file = new URLSearchParams(location.search).get('file');
  if (file) {
    let name = t('viewerFile');
    try { name = decodeURIComponent(new URL(file).pathname.split('/').pop()) || name; } catch (e) {}
    loadDocument(file, name, hash(file), file);
  }
})();
