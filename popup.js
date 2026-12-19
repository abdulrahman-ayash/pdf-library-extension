try{ document.getElementById('version').textContent = 'v' + chrome.runtime.getManifest().version; }catch(e){}
// اعتراض روابط PDF اختياري تماماً: إذن الوصول الواسع <all_urls> لا يُطلب إلا
// عند تفعيل المستخدم للخيار هنا، ويُزال عند إيقافه (أذونات حد أدنى).
const box = document.getElementById('intercept');
async function refreshInterceptBox() {
  const { intercept = false } = await chrome.storage.local.get('intercept');
  const granted = await chrome.permissions.contains({ origins: ['<all_urls>'] }).catch(() => false);
  box.checked = !!(intercept && granted);
}
refreshInterceptBox();
box.addEventListener('change', async () => {
  if (box.checked) {
    let granted = false;
    try { granted = await chrome.permissions.request({ origins: ['<all_urls>'] }); } catch (e) {}
    if (!granted) { box.checked = false; await chrome.storage.local.set({ intercept: false }); return; }
    await chrome.storage.local.set({ intercept: true });
  } else {
    await chrome.storage.local.set({ intercept: false });
    try { await chrome.permissions.remove({ origins: ['<all_urls>'] }); } catch (e) {}
  }
});

const skin = document.getElementById('driveSkin');
chrome.storage.local.get('driveSkin').then(({ driveSkin = true }) => { skin.checked = driveSkin; });
skin.addEventListener('change', () => chrome.storage.local.set({ driveSkin: skin.checked }));

document.getElementById('openViewer').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('viewer.html') });
});

document.getElementById('openCurrent').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && /^https?:/i.test(tab.url)) {
    // إذن ضيق لنطاق هذه الصفحة فقط حتى يستطيع القارئ جلب ملف PDF منها
    try {
      const u = new URL(tab.url);
      if (/\.pdf$/i.test(u.pathname))
        await chrome.permissions.request({ origins: [u.origin + '/*'] });
    } catch (e) { /* إن رُفض الإذن يفتح القارئ ويشرح البديل (تنزيل ثم فتح محلي) */ }
    chrome.tabs.create({ url: chrome.runtime.getURL('viewer.html') + '?file=' + encodeURIComponent(tab.url) });
  }
});

// اللغة تلقائياً حسب الجهاز (ar/de/en)، واختيار المستخدم اليدوي المحفوظ في المكتبة يتغلب عليها
function detectPopupLang() {
  let ui = '';
  try { ui = chrome.i18n?.getUILanguage?.() || ''; } catch (e) {}
  for (const c of [ui, ...(navigator.languages || []), navigator.language].filter(Boolean)) {
    const l = String(c).toLowerCase();
    if (l.startsWith('ar')) return 'ar';
    if (l.startsWith('de')) return 'de';
    if (l.startsWith('en')) return 'en';
  }
  return 'en';
}
function applyPopupLang(lang) {
  const d = MaktabaI18N.dict(lang); const t = { dir:d.dir, title:d.popupTitle, desc:d.popupDesc, intercept:d.popupIntercept, skin:d.popupSkin, current:d.popupCurrent, viewer:d.popupViewer, credit:d.credit, privacy:d.popupPrivacy };
  document.documentElement.lang = lang;
  document.documentElement.dir = t.dir;
  document.querySelector('h1').textContent = t.title;
  document.getElementById('desc').textContent = t.desc;
  document.getElementById('interceptLabel').textContent = t.intercept;
  document.getElementById('skinLabel').textContent = t.skin;
  document.getElementById('openCurrent').textContent = t.current;
  document.getElementById('openViewer').textContent = t.viewer;
  document.getElementById('credit').firstChild.textContent = t.credit;
  document.getElementById('privacy').textContent = t.privacy;
}
applyPopupLang(detectPopupLang());
chrome.storage.local.get('maktabaPrefs').then(({ maktabaPrefs }) => {
  if (maktabaPrefs?.lang && ['ar','en','de'].includes(maktabaPrefs.lang)) applyPopupLang(maktabaPrefs.lang);
});
