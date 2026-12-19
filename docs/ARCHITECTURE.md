# Architecture & engineering decisions — PDF Library v3.4

This document exists so any programmer can inspect *how* and *why* the extension
is built the way it is. No marketing claims — only verifiable decisions.

## The idea

Abdul Rahman Ayash keeps a large personal wealth of PDF files (books, letters,
contracts, study material) in Google Drive. In Drive's web UI that wealth
looks like grey spreadsheet rows, so files effectively get lost even though
they exist. PDF Library is his answer: a visual layer that stands the same
files on shelves as books with covers, so they can be found by eye. It does
not move, rename, delete or share anything — it only changes how the folder
you already opened is displayed.

## Shape of the system

- **Manifest V3, vanilla JS/CSS, no build step, no framework.** The whole
  library layer is one content script (`drive.js` + `drive.css`) injected
  into `drive.google.com`; the book reader (`viewer.html/js/css`) bundles
  PDF.js locally (`lib/`, Apache-2.0). `popup.html/js` only toggles settings.
- **No server, no account, no analytics, no network calls of its own.**
  Thumbnails come from Google Drive's own thumbnail URLs for files already
  visible in the page. Everything else is generated or stored locally.
- **View-only by construction.** The content script reads names/links already
  rendered by Drive, classifies them by name, and renders shelves. Clicking a
  book navigates to the same Drive file/folder. There is no Drive API write
  path in the code at all.

## Auto-open on entering Drive (v3.4)

- After preferences load from `chrome.storage.local` (so the first paint
  already has the saved theme/language, or device language on first run),
  `maybeAutoOpen()` opens the overlay once — only on Drive folder pages
  (`/drive…`, not single-file previews), only if `prefs.autoOpen !== false`
  (default on, toggle in *Themes & customize*, persisted in `maktabaPrefs`)
  and the Drive skin is enabled.
- **Close means stay in normal Drive:** the ✕ button and Escape set an
  in-memory `sessionSuppressed` flag; nothing reopens on that page —
  including SPA navigation — until the user clicks the **📖 My Library /
  مكتبتي** launcher or reloads. Opening a book/folder uses an internal
  close that does *not* suppress, so SPA folder navigation reopens the
  library on the new folder while file previews stay closed.
- **No duplicates:** `open()` is idempotent (one overlay element), and a
  600ms watcher acts only when `location.pathname` changes; it also
  re-mounts the launcher if Drive's re-render removed it and drops a
  detached overlay reference. All watcher work is try/caught — the
  extension must never break Drive itself.
- Late-loading Drive items are picked up by the existing debounced
  `MutationObserver` plus two timed re-renders after first open; the
  render-signature dedupe makes these no-ops when nothing changed.

## File-type icons × themes (v3.4)

In the spirit of VS Code / Material Icon Theme — read the file type at a
glance — but every glyph is original SVG drawn in `drive.js`
(`FILE_TYPES`), not copied from any icon pack. 14 types (folder, PDF,
Word, sheet, slides, image, video, audio, archive, code, form, e-book,
text, other) are detected from extension, with a word-boundary name hint
for forms (`نموذج`, `form`, `Formular`… — `Platform.pdf` stays PDF). Each
card badge shows glyph + extension label + a clear localized type name in
the meta line. Per-type colour is inline (`--mk-type-color`); badge shape,
ring, glow and label font come from per-theme `--type-*` variables in
`drive.css` (gaming hexagon + Consolas, anime pink ring, classic double
gold frame, kids thick white ring…).

## Permissions & privacy engineering (Chrome Web Store / GDPR)

Least privilege by construction; full user-facing policy in `PRIVACY.md`.

| Permission | Justification |
| --- | --- |
| `storage` | Preferences, custom background, reading positions — local only. |
| host `https://drive.google.com/*` | The library layer; only site accessed by default. |
| `activeTab` | "Open current page as a book" reads the current tab URL on click. |
| `declarativeNetRequestWithHostAccess` | Redirect rule for opt-in PDF interception. |
| optional `<all_urls>` | Requested **only** when the user enables PDF-link interception in the popup (a PDF link can be on any site); removed when disabled. "Open current page" instead requests only that origin. Fresh installs have interception off until granted. |
| `web_accessible_resources: viewer.html` | Required as the declarativeNetRequest redirect target. `lib/*` is loaded only by extension pages and is **not** web-accessible. |

No remote code (all JS bundled, PDF.js Apache-2.0), no analytics/tracking/
cookies, no server. Network activity is only Drive's own thumbnails for
visible files and PDFs the user opens by link. File names are processed
locally in the tab and never stored or transmitted.

## Themes: scenes + shape variables (not color swaps)

Each of the 11 themes is two independent layers:

1. **A generated scene** (`bgScene()` in `drive.js`): original SVG drawn in
   code at runtime — anime sakura night (moon, falling petals, pagoda, neon
   city, speed lines), PC Gaming (perspective neon grid, skyline, HUD ring,
   hexagons, scanlines), cinema film strips/curtains, kids rainbow/balloons,
   classic arched windows/book spines, night aurora/pines, etc. Scenes are
   seeded-deterministic, cached per theme after first generation, and contain
   **no external images and no copyrighted characters, logos or artwork**.
2. **Shape variables** (`drive.css`): every theme sets `--r-outer`, `--r-spine`,
   `--spine-w`, `--badge-r`, `--plank-h/r`, `--chip-r`, `--btn-r`, title
   letter-spacing/case/font. Card corners, spine width, folder tab, category
   icon shape, shelf plank, chips and buttons therefore change *shape*, not
   just color — e.g. anime soft-round pink spine, gaming cut corners +
   hexagon icons + clip-path panels, classic thick leather spine + serif,
   kids tilted bubble cards, cinema film-strip plank. Logical CSS radii
   (`border-start-start-radius`…) keep the spine on the correct side in RTL
   and LTR.

## "My own background" — local-only by design

- The user may upload their own photo / favourite anime picture. It is read
  with `FileReader`, downscaled on a local `<canvas>` when large
  (1920→960px steps, JPEG), and stored as a data URL in
  `chrome.storage.local` under `maktabaCustomBg`. **It is never uploaded to
  any server** — there is no upload code path.
- Limits, stated in the UI in all three languages: input file ≤ 10MB;
  stored data URL ≤ ~2.6MB (inside the default `chrome.storage.local`
  quota); small images (≤ ~700KB data URL) skip re-encoding. Quota/read
  errors surface as a localized status message, not a silent failure.
- Opacity (0–100%) and blur (0–24px) are CSS on a fixed layer above the
  theme scene and below the content; values persist in `maktabaPrefs`.
- Copyright responsibility is stated in the UI and all READMEs: built-in
  scenes are original; a user-supplied image is the user's responsibility
  and stays on their device.

## Language: automatic, manual choice wins

First run detects the device/browser language
(`chrome.i18n.getUILanguage()` → `navigator.languages` → `navigator.language`):
`ar*` → Arabic (RTL), `de*` → German, anything else → English. The detected
language is **not persisted**, so it re-detects next start; once the user
picks a language manually, `langManual: true` is saved and that choice wins
over detection forever (legacy saved languages are treated as manual). The
popup follows the same rule. File names use `dir="auto"` /
`unicode-bidi: plaintext`, so mixed Arabic/German/English names render
correctly in either UI direction.

## Performance & robustness choices

- **Render signature:** Drive's DOM mutates constantly. A debounced
  `MutationObserver` (600ms, ignoring mutations inside the overlay) triggers
  `render()`, which first fingerprints items + filter/sort/view/prefs and
  skips rebuilding shelves — and reloading thumbnails — when nothing
  relevant changed. Refresh forces a render.
- **Lazy thumbnails:** cover images use `loading="lazy"` and
  `referrerPolicy="no-referrer"`, with a generated cover fallback on error;
  the larger hover preview loads only after a 350ms hover/focus intent.
- **Listeners bound once:** the Escape handler and observer are registered a
  single time even though switching language recreates the overlay DOM.
- **Scene cache:** each theme's SVG string is generated once per session.
- **Failure isolation:** storage-init rejection falls back to defaults;
  background save/remove/read errors are caught and reported in the UI;
  the overlay never blocks Drive itself (close button / Escape / toggle).
- **XSS hygiene:** file/folder names (untrusted page data) are only ever
  inserted via `textContent`; `innerHTML` is used solely with static,
  in-code strings (icons, localized labels).
- **Motion respect:** petal animation and transitions are disabled by the
  in-app animation toggle and by `prefers-reduced-motion`.

## Storage keys (all `chrome.storage.local`, on-device only)

| Key | Contents |
| --- | --- |
| `maktabaPrefs` | theme, card size, density, shelf order, thumbnails/animations, auto-open, background opacity/blur, manual language |
| `maktabaCustomBg` | user's background image data URL (≤ ~2.6MB) |
| `driveSkin`, `intercept` | popup toggles (intercept default off until site access is granted) |
| `pos:<hash>`, `theme`, `spread` | reader last page per document (hash key), reader mode/spread |

## Tests

Simulation tests (jsdom, mocked `chrome.storage`) live in `tests/` and cover:
all 11 theme switches with distinct shape variables and scene node counts,
anime petals / gaming grid markers, custom-background upload → local save →
opacity/blur → rejection of non-image and >10MB files → removal, language
detection (de/ar/fr devices, manual choice persistence and precedence,
legacy saved language), auto-open (entry, saved theme/language, close
suppression across SPA navigation, launcher reopen, toggle persistence,
file-preview exclusion), file-type detection/icons across themes, and
manifest permission compliance (least privilege, optional broad access,
no remote code/tracking strings).

```bash
cd tests && npm install && npm test
```

Known limits are listed honestly in the READMEs (visible-items-only,
name-based classification, thumbnail availability, no OCR, background size
cap). Nothing in this extension phones home; verify by reading `drive.js` —
there is no `fetch`/XHR to any endpoint.
