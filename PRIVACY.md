# Privacy Policy — PDF Library (مكتبة PDF)

*Last updated: 19 December 2026 · Version 4.1.1 · By Abdul Rahman Ayash, made with Muse*

**Short version: this extension collects no data. Nothing is sent to the
developer or to any server. Everything runs locally in your browser.**

---

## English

### What data is collected?

**None.** PDF Library has no accounts, no servers, no analytics, no tracking,
no advertising and no remote code. All JavaScript is bundled locally in the
extension (including the PDF.js reader, Apache-2.0); nothing is downloaded
or executed from the internet.

### What is stored, and where?

Only on your own device, in your browser's local extension storage
(`chrome.storage.local`):

- your preferences: theme, language choice, card size, density, shelf order,
  thumbnail/animation toggles, auto-open on/off, background opacity/blur;
- your optional custom background image (shrunk locally, max ~2.6 MB stored);
- two popup toggles (Drive shelves on/off, optional PDF interception on/off);
- the PDF reader's settings and your last-read page per document
  (stored under a hash of the file name/URL, not the file itself).

This data never leaves your device. It is not synced, shared or sold.
Removing the extension deletes it; you can also clear it via your browser's
extension/site-data settings.

### What does the extension read?

On `drive.google.com` pages it reads the file/folder names and links that
Google Drive has already rendered in your page, locally, to draw them as
books on shelves. File names can be personal data — they are processed only
in your browser tab, are never transmitted anywhere, and are not stored
(only your preferences above are stored). The extension changes the view by default; file actions (move, share, star, trash) run only when you select items and confirm, through Google Drive’s own interface. It
never deletes, moves, renames or shares your files, and it uses no Drive API.

### Network requests

The extension makes no requests to the developer or third parties. The only
network activity is the one you already cause by using Drive and the web:

- cover thumbnails are loaded from Google Drive's own thumbnail URLs for
  files already visible in your Drive page (same Google service you are
  signed in to, under Google's own privacy policy);
- if you open a PDF by link, the reader downloads that PDF from the site
  hosting it, exactly as your browser would;
- clicking a book navigates to that file/folder in Drive.

### Permissions, and why each is needed

| Permission | Why |
| --- | --- |
| `storage` | Save your preferences, custom background and reading position locally. |
| `https://drive.google.com/*` (host) | Draw the library shelves over your Drive pages. This is the only site accessed by default. |
| `activeTab` | Only when you click the extension button: lets "Open current page as a book" see the current tab's URL. No browsing history access. |
| `declarativeNetRequestWithHostAccess` | Only for the **optional** PDF-link interception: redirects top-level `.pdf` navigations to the built-in reader. |
| `<all_urls>` (**optional**, not granted at install) | Requested only if you switch on PDF-link interception in the popup, because a PDF link can be on any site. Switching it off removes the permission again. "Open current page as a book" instead asks only for that one site's origin. |

No permission is used for advertising, profiling or data collection.

### GDPR / European users

Because no personal data is collected, transmitted or stored by the
developer, there is no developer-side processing to consent to, and no data
held by the developer that could be accessed, exported or erased. Your
locally stored preferences are under your sole control on your device
(see above for deletion). Google Drive itself processes your files under
Google's terms and privacy policy; this extension does not change that.
The extension sets no cookies and uses no tracking technologies
(ePrivacy/TTDSG). It is not affiliated with Google.

*This document describes the extension's actual behaviour as built; it is
not legal advice.*

### Your background image & copyright

Built-in theme scenes are original artwork generated in code — no
copyrighted characters, logos or images. If you set your own background
image, you are responsible for the rights to it. It stays in local storage
on your device and is never uploaded or shared by the extension.

### Contact

Questions: open an issue in the project repository.

---

## العربية

### ما البيانات التي تُجمع؟

**لا شيء.** مكتبة PDF بلا حسابات وبلا خوادم وبلا تحليلات وبلا تتبع وبلا
إعلانات وبلا كود بعيد. كل JavaScript مدمج محلياً داخل الإضافة (بما فيه
قارئ PDF.js برخصة Apache-2.0)، ولا يُنزَّل أو يُنفَّذ شيء من الإنترنت.

### ما الذي يُحفظ وأين؟

على جهازك فقط، في التخزين المحلي للمتصفح (`chrome.storage.local`):
تفضيلاتك (الثيم، اللغة، حجم البطاقات، الكثافة، ترتيب الرفوف، المصغرات،
الحركات، التشغيل التلقائي، شفافية/ضبابية الخلفية)، وصورة خلفيتك الخاصة
الاختيارية (تُصغَّر محلياً، بحد ~2.6MB)، ومفتاحا النافذة المنبثقة،
وإعدادات القارئ وآخر صفحة قرأتها لكل مستند (تحت بصمة hash لاسم/رابط
الملف، لا الملف نفسه). لا تغادر هذه البيانات جهازك أبداً، ولا تُزامَن ولا
تُشارك ولا تُباع. حذف الإضافة يحذفها، ويمكنك مسحها من إعدادات المتصفح.

### ما الذي تقرأه الإضافة؟

في صفحات `drive.google.com` تقرأ أسماء وروابط الملفات والمجلدات التي
عرضها Drive أصلاً في صفحتك، محلياً، لترسمها ككتب على رفوف. أسماء الملفات
قد تكون بيانات شخصية — تُعالج فقط داخل تبويب متصفحك، ولا تُرسل لأي مكان،
ولا تُحفظ. الإضافة تغيّر العرض افتراضياً؛ وإجراءات الملفات (نقل، مشاركة، نجمة، مهملات) لا تعمل إلا بتحديدك وتأكيدك، عبر واجهة Google Drive نفسها، ولا تحذف نهائياً ولا تعيد تسمية ولا تشارك من تلقاء نفسها
ملفاتك، ولا تستخدم أي Drive API.

### طلبات الشبكة

لا طلبات للمطوّر أو لأطراف ثالثة. النشاط الشبكي الوحيد هو ما تسببه أنت
أصلاً باستخدام Drive والويب: المصغرات تُحمَّل من روابط مصغرات Google Drive
نفسها لملفات ظاهرة في صفحتك (خدمة Google التي سجلت دخولك فيها، بسياسة
خصوصية Google)، وفتح PDF برابط ينزّله القارئ من الموقع المستضيف كما
يفعل متصفحك، والضغط على كتاب ينقلك لملفه/مجلده في Drive.

### الأذونات ولماذا

- `storage`: حفظ تفضيلاتك وخلفيتك وموضع قراءتك محلياً.
- `https://drive.google.com/*`: رسم رفوف المكتبة فوق صفحات Drive — الموقع
  الوحيد الذي يُصل إليه افتراضياً.
- `activeTab`: فقط عند ضغط زر الإضافة، ليعرف «افتح الصفحة الحالية ككتاب»
  رابط التبويب الحالي. بلا وصول لسجل التصفح.
- `declarativeNetRequestWithHostAccess`: فقط لاعتراض روابط PDF
  **الاختياري** — تحويل تنقّل `.pdf` إلى القارئ المدمج.
- `<all_urls>` (**اختياري**، لا يُمنح عند التثبيت): يُطلب فقط إن فعّلت
  اعتراض روابط PDF من النافذة المنبثقة، لأن رابط PDF قد يكون على أي موقع.
  إيقافه يزيل الإذن. و«افتح الصفحة الحالية ككتاب» يطلب إذن نطاق ذلك
  الموقع وحده.

لا يُستخدم أي إذن للإعلانات أو التنميط أو جمع البيانات.

### GDPR / المستخدمون في أوروبا

لأنه لا تُجمع أو تُرسل أو تُحفظ أي بيانات شخصية لدى المطوّر، فلا معالجة
لدى المطوّر تحتاج موافقة، ولا بيانات عنده يمكن الوصول إليها أو تصديرها
أو محوها. تفضيلاتك المحلية تحت سيطرتك وحدك على جهازك. Google Drive نفسه
يعالج ملفاتك بشروط وسياسة خصوصية Google، والإضافة لا تغيّر ذلك. لا
كوكيز ولا تقنيات تتبع (ePrivacy/TTDSG). الإضافة غير تابعة لـGoogle.

*هذا المستند يصف سلوك الإضافة الفعلي كما بُنيت، وليس استشارة قانونية.*

### صورتك وحقوق النشر

مشاهد الثيمات المدمجة أعمال أصلية مولّدة بالكود — بلا شخصيات أو شعارات
أو صور محمية. إن وضعت صورة خلفية من عندك فأنت المسؤول عن حقوقها؛ تبقى في
التخزين المحلي على جهازك ولا تُرفع ولا تُشارك أبداً.

### التواصل

للأسئلة: افتح Issue في مستودع المشروع.

---

## Deutsch

### Welche Daten werden gesammelt?

**Keine.** Die PDF-Bibliothek hat keine Konten, keine Server, keine
Analyse, kein Tracking, keine Werbung und keinen Remote-Code. Das gesamte
JavaScript ist lokal in der Erweiterung gebündelt (inklusive PDF.js-Reader,
Apache-2.0); nichts wird aus dem Internet geladen oder ausgeführt.

### Was wird gespeichert, und wo?

Nur auf deinem Gerät, im lokalen Erweiterungs-Speicher des Browsers
(`chrome.storage.local`): deine Einstellungen (Theme, Sprache,
Kartengröße, Dichte, Regalreihenfolge, Miniaturen/Animationen,
Auto-Start an/aus, Deckkraft/Unschärfe des Hintergrunds), dein optionales
eigenes Hintergrundbild (lokal verkleinert, max. ~2,6 MB gespeichert), zwei
Popup-Schalter sowie Reader-Einstellungen und deine zuletzt gelesene Seite
pro Dokument (unter einem Hash des Dateinamens/der URL, nicht die Datei
selbst). Diese Daten verlassen dein Gerät nie, werden nicht synchronisiert,
geteilt oder verkauft. Das Entfernen der Erweiterung löscht sie; du kannst
sie auch über die Browser-Einstellungen löschen.

### Was liest die Erweiterung?

Auf `drive.google.com`-Seiten liest sie lokal die Datei-/Ordnernamen und
Links, die Google Drive bereits in deiner Seite darstellt, um sie als
Bücher in Regale zu zeichnen. Dateinamen können personenbezogene Daten
sein — sie werden nur in deinem Browser-Tab verarbeitet, nirgends
übertragen und nicht gespeichert. Die Erweiterung ist reine Ansicht: Sie
löscht, verschiebt, benennt oder teilt deine Dateien nie und nutzt keine
Drive-API.

### Netzwerkzugriffe

Keine Anfragen an den Entwickler oder Dritte. Die einzige
Netzwerkaktivität ist die, die du durch Drive und das Web ohnehin
auslöst: Cover-Miniaturen kommen von Googles eigenen
Drive-Thumbnail-URLs für Dateien, die in deiner Drive-Seite sichtbar sind
(der Google-Dienst, in dem du angemeldet bist, unter Googles
Datenschutzerklärung); ein per Link geöffnetes PDF lädt der Reader von der
hostenden Website, wie dein Browser es täte; ein Klick auf ein Buch führt
zu dieser Datei/diesem Ordner in Drive.

### Berechtigungen und ihre Gründe

- `storage`: Einstellungen, eigenes Hintergrundbild und Leseposition lokal
  speichern.
- `https://drive.google.com/*`: Bibliotheksregale über deinen
  Drive-Seiten zeichnen — die einzige standardmäßig zugängliche Website.
- `activeTab`: Nur beim Klick auf den Erweiterungs-Button, damit „Aktuelle
  Seite als Buch öffnen“ die URL des aktuellen Tabs kennt. Kein Zugriff
  auf den Browserverlauf.
- `declarativeNetRequestWithHostAccess`: Nur für das **optionale**
  Abfangen von PDF-Links — leitet `.pdf`-Navigationen an den eingebauten
  Reader um.
- `<all_urls>` (**optional**, nicht bei Installation erteilt): Wird nur
  angefragt, wenn du das Abfangen von PDF-Links im Popup einschaltest,
  weil ein PDF-Link auf jeder Website stehen kann. Ausschalten entfernt
  die Berechtigung wieder. „Aktuelle Seite als Buch öffnen“ fragt
  stattdessen nur die Origin dieser einen Website an.

Keine Berechtigung dient Werbung, Profiling oder Datensammlung.

### DSGVO / europäische Nutzer

Da der Entwickler keine personenbezogenen Daten sammelt, überträgt oder
speichert, gibt es keine entwicklerseitige Verarbeitung, in die
eingewilligt werden müsste, und keine beim Entwickler gehaltenen Daten,
die eingesehen, exportiert oder gelöscht werden könnten. Deine lokal
gespeicherten Einstellungen stehen allein unter deiner Kontrolle auf
deinem Gerät. Google Drive selbst verarbeitet deine Dateien nach Googles
Bedingungen und Datenschutzerklärung; diese Erweiterung ändert daran
nichts. Sie setzt keine Cookies und nutzt keine Tracking-Technologien
(ePrivacy/TTDSG). Sie ist nicht mit Google verbunden.

*Dieses Dokument beschreibt das tatsächliche Verhalten der Erweiterung,
wie sie gebaut ist; es ist keine Rechtsberatung.*

### Dein Hintergrundbild & Urheberrecht

Die eingebauten Theme-Szenen sind originale, per Code generierte Grafiken
— keine geschützten Figuren, Logos oder Bilder. Wenn du ein eigenes
Hintergrundbild setzt, bist du für dessen Rechte verantwortlich. Es bleibt
im lokalen Speicher auf deinem Gerät und wird nie hochgeladen oder geteilt.

### Kontakt

Fragen: ein Issue im Projekt-Repository eröffnen.

## Selection actions (move / trash / star / share)
Selection mode only marks items inside the library view. Actions run through
Google Drive's own interface: the extension selects the items in Drive and
presses Drive's original toolbar button. Move opens Drive's own destination
picker. "Delete" here only moves items to Drive Trash after an explicit
confirmation — the extension never permanently deletes anything, and trashed
items can be restored from Drive Trash. No file contents or metadata leave
the browser; no servers, no tracking.
