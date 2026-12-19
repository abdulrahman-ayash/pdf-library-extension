// مكتبة PDF — service worker
// مهمته الوحيدة: تحويل فتح روابط PDF (http/https المنتهية بـ .pdf)
// إلى صفحة العرض الخاصة بالإضافة، عند تفعيل الخيار اختيارياً من المستخدم.
// الخصوصية/الأذونات: الوصول الواسع <all_urls> إذن اختياري (optional_host_permissions)
// لا يُطلب إلا عندما يفعّل المستخدم الاعتراض من النافذة المنبثقة، ويُزال عند إيقافه.
// بلا هذا الإذن لا توجد أي قاعدة تحويل. لا جمع بيانات، لا خوادم خارجية، لا كود بعيد.

const RULE_ID = 1;

async function syncRule() {
  const { intercept = false } = await chrome.storage.local.get('intercept');
  const granted = await chrome.permissions.contains({ origins: ['<all_urls>'] })
    .catch(() => false);
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map(r => r.id);
  const addRules = (intercept && granted) ? [{
    id: RULE_ID,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: {
        regexSubstitution: chrome.runtime.getURL('viewer.html') + '?file=\\1'
      }
    },
    condition: {
      regexFilter: '^(https?://[^?#]*\\.[pP][dD][fF](?:[?#].*)?)$',
      resourceTypes: ['main_frame'],
      // Drive/Docs links are HTML viewers, not PDF bytes: never hijack them.
      excludedRequestDomains: ['drive.google.com', 'docs.google.com']
    }
  }] : [];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

chrome.runtime.onInstalled.addListener(syncRule);
chrome.runtime.onStartup.addListener(syncRule);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'intercept' in changes) syncRule();
});
chrome.permissions.onAdded.addListener(syncRule);
chrome.permissions.onRemoved.addListener(syncRule);
syncRule();

// One-time bypass: when the viewer cannot open a link as a real PDF, the
// user can return to the original URL without interception looping back.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'bypassOnce' || typeof msg.url !== 'string') return;
  const escaped = msg.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [9001],
    addRules: [{
      id: 9001, priority: 2,
      action: { type: 'allow' },
      condition: { regexFilter: '^' + escaped + '$', resourceTypes: ['main_frame'] }
    }]
  }).then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
  return true;
});
