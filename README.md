<div align="center">

# 📚 PDF Library — مكتبة PDF

### Your Google Drive is a grey spreadsheet. It should be a bookshelf.

**PDF Library asks once — then opens automatically when you enter Drive, only if you say yes** — your files standing
as books on shelves, covers showing what's inside, in your language, in a
theme that feels like yours. Free, private, no account, no tracking.

[العربية](README.ar.md) · [Deutsch](README.de.md) · **English** ·
[Privacy](PRIVACY.md) · [📸 Illustrated guide](docs/INSTALL_GUIDE.md) · [Architecture](docs/ARCHITECTURE.md)

![PDF Library — classified shelves, safe selection, storage and three languages](docs/images/theme-youth.png)

| Anime sakura night | PC Gaming neon | Classic library |
| --- | --- | --- |
| ![Anime night — bring your own hero as a local-only background](docs/images/theme-anime.png) | ![PC Gaming — themes that reshape cards, spines and shelves](docs/images/theme-gaming.png) | ![Classic library — PDF reader that opens like a book](docs/images/theme-classic.png) |

</div>

## The PDF crisis is real

You know this feeling: hundreds of PDFs — books, contracts, invoices,
official letters, study material — buried in Drive's grey rows. The files
exist. Finding one feels like a government transaction: scroll, squint,
open the wrong `scan_final_v2.pdf`, repeat.

This extension started as Abdul Rahman Ayash's own idea, from his own
problem: a personal wealth of PDF files that was effectively getting lost
inside Google Drive. PDF Library stands that same wealth on shelves as
visible books — **without moving, renaming or deleting a single file.**
You find things with your eyes, not by opening ten PDFs.

## What you get

- **☑️ Safe selection mode** — select items or select all, then move, star, share, or send to Drive Trash through Drive's own interface, always with confirmation first. Never permanent deletion.
- **↩️ Everything interactive** — back button, click the background to go back or close, settings panel closes on outside click or Escape, add-file / new-folder / upload buttons via Drive's own New menu, storage remaining at a glance.
- **🌍 One central i18n system** — every UI string in Arabic, English and Deutsch lives in `i18n.js`; a test fails if any key is missing a translation or a word leaks across languages.

- **⚡ Opens by itself** — enter Google Drive and your library is already
  there, with your saved theme and language. Prefer normal Drive? Press
  **✕** and it stays out of your way on that page; reopen any time with the
  **📖 My Library** button. Auto-open can be switched off in
  *Themes & customize*.
- **🗂️ Shelves by category** — folders, religion, books & study, real
  estate, money & bank, official letters, PDFs, images, media, documents —
  classified from file names, with counts, instant search, filters, sorting,
  and a clickable **library map** of your shelves.
- **🖼️ Covers from inside the file** — every book shows a thumbnail from its
  own content (first page / image), with a larger hover preview. No
  thumbnail? An elegant generated cover takes its place.
- **🏷️ File-type icons you can read at a glance** — PDF, Word, Excel,
  PowerPoint, image, video, audio, archive, code, form, e-book… each type
  has its own original icon, colour and extension label on the card, and the
  badge reshapes with every theme (neon hexagon in Gaming, soft pink ring
  in Anime, double gold frame in Classic). Inspired by the spirit of
  VS Code / Material icon themes; every glyph is original SVG drawn in code.
- **🎨 11 themes with real identity — not a colour swap.** Each theme redraws
  the whole scene and reshapes the furniture: anime sakura night with moon,
  falling petals, pagoda and neon city; PC Gaming perspective grid, skyline
  and HUD ring; cinema film strips and curtains; kids rainbow and balloons;
  classic arched windows and book spines; night aurora and pines… Card
  corners, spines, folder tabs, icon shapes, shelf planks, buttons and
  titles all change per theme.
- **🖼️ Your own background** — your photo or a favourite anime picture as
  the library background, with opacity/blur sliders and one-click removal.
  It is shrunk locally and stored **only on your device**; it is never
  uploaded to any server. (You are responsible for the rights to your image.)

  ![Your own background — photo, hero or artwork, stored only on your device](docs/images/theme-custom-bg.png)
- **🌍 Three languages, automatic by device** — العربية (RTL), English,
  Deutsch. First run detects your browser/device language (`ar*` → Arabic,
  `de*` → German, anything else → English); your manual choice always wins
  afterwards and is saved. Mixed Arabic/German/English file names render
  with correct direction.
- **🎛️ Make it yours** — card size, density, shelf order (books first /
  work first / fun first), thumbnails, animations, auto-open on/off.
- **📖 A PDF reader that opens like a book** — cover page, clickable table
  of contents from PDF bookmarks, two-page spread, in-text search,
  paper/light/night modes, reading progress, remembers your last page.
  Optionally, PDF links anywhere on the web can open in this reader — that
  is **opt-in**: it asks for site access only when you enable it in the
  popup, and turning it off removes the permission.
- **🔒 Private by design (GDPR-friendly)** — no accounts, no servers, no
  analytics, no tracking, no cookies, no remote code, no data collection.
  Least-privilege permissions: by default the extension can only access
  `drive.google.com`. Everything runs locally in your browser; file actions run only on your selection and confirmation, through Drive’s own interface.
  Full details in [PRIVACY.md](PRIVACY.md).

## Install in one minute (free, developer mode)

**📸 [Illustrated step-by-step guide with red circles and arrows](docs/INSTALL_GUIDE.md)** (English / العربية / Deutsch) — or the short version:

1. Download this repository as ZIP and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder (the one
   containing `manifest.json`).
5. Open Google Drive — a one-time prompt asks: **always open automatically?**
   Say yes and it opens on every Drive visit; say no and it stays manual via
   📖 **My Library**. Change your mind any time in Themes & customize.

> Keep the folder where it is — Chrome loads the extension from that location.

## How it works

```mermaid
flowchart LR
    A["You open Google Drive"] --> Q{"First time?<br/>Always open automatically?"} --> B["Yes: opens automatically<br/>No: manual via My Library button"]
    B --> C["Classify by name + file type<br/>religion · books · estate · money · official…"]
    C --> D["Shelves of book covers<br/>content thumbnails + type icons"]
    C --> E["Library map<br/>network diagram of shelves"]
    D --> F["Click a book"]
    F --> G["Drive file / folder"]
    F --> H["PDF book reader<br/>PDF.js, bundled locally"]
    B -.-> I["11 themes · 3 languages<br/>saved locally only"]
    style A fill:#1d1845,stroke:#8b7cf6,color:#fff
    style B fill:#241b4d,stroke:#38bdf8,color:#fff
    style D fill:#2a1e52,stroke:#f472b6,color:#fff
    style E fill:#0d0b2e,stroke:#2dd4bf,color:#fff
    style H fill:#1c1917,stroke:#d4a017,color:#fff
```

## Honest limits

- The library shows items currently loaded in the Drive page; scroll in
  Drive to load more, then press Refresh.
- Categories and file types are guessed from file names/extensions, so a
  file can occasionally land on the wrong shelf or get a generic icon.
- Thumbnails depend on what Google Drive generated for the file.
- Auto-open applies to Drive folder pages (`/drive…`), not to a single
  file's preview page. Closing the library keeps normal Drive until you
  reopen it or reload the page.
- Scanned PDFs without embedded text can be viewed but not text-searched
  (no OCR).
- Custom background images are limited to 10MB per file and are auto-shrunk
  before local saving; very large images may still be rejected if browser
  storage is full.
- PDF-link interception is off until you enable it and grant site access;
  some login-protected PDFs still need to be downloaded and opened locally.

## Privacy & permissions (short version)

No data is collected, sent, synced or sold — there is no server to send it
to. Preferences, your background image and reading positions live only in
your browser's local storage. By default the extension accesses only
`drive.google.com`; broad site access is an optional permission requested
solely for the opt-in PDF-link interception. Read the full, plain-language
policy in [PRIVACY.md](PRIVACY.md) (English / العربية / Deutsch).

## Copyright note (backgrounds & icons)

The built-in theme scenes and file-type icons are **original artwork
generated in code** (SVG/CSS drawn locally) — they contain no copyrighted
characters, logos or images from any anime, game, film or icon pack. If you
set **your own background image**, you are responsible for the rights to
that image: only use pictures you own or have the right to use. Your image
stays in your browser's local storage on your device, is never uploaded to
a server, and is not shared or published by the extension.

## Contributing

Issues and pull requests are welcome — especially: better name
classification for your language, new original theme scenes, and Drive
layout changes that break item detection. Architecture, permission
justifications, storage limits and test instructions are in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); jsdom simulation tests live
in `tests/` (`cd tests && npm install && npm test`). Vanilla JS/CSS, no
build step — read the code, it is meant to be inspectable.

## Tech

Manifest V3 · Vanilla JS/CSS (no build step) · [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla (Apache-2.0, bundled locally)

## Credits

By **Abdul Rahman Ayash** (عبدالرحمن عياش), made in collaboration with **Muse**.

If this library saves you from grey Drive lines, a ⭐ star helps other
people with the same PDF crisis find it. No pressure — using it and telling
one friend who drowns in PDFs helps just as much.

## License & disclaimer

[CC BY-NC 4.0](LICENSE) — free for learning, hobby and personal use, with attribution to Abdul Rahman Ayash (made with Muse). **Commercial use, selling and for-profit republishing are prohibited.** Provided "as is", without
warranty of any kind; use at your own responsibility. The author is not
liable for any damage or data loss. This extension only changes how files
are displayed; it does not delete, move or modify your files. Not
affiliated with Google.
- **3.4.2:** the reader now verifies the `%PDF` signature and content type before opening; Drive/Docs links are never intercepted, and if a link returns a login/HTML page you get a clear “Open in Drive / original link” button instead of an “Invalid PDF structure” dead end.
- **4.0.0:** Data foundation rebuilt: one real source (main-content items with Drive `data-id` only; sidebar/header/scripts structurally excluded, no ghosts), thumbnails only by file id (owner avatar can never be a cover), version shown in panel and popup, storage read from Drive UI, veiled centred custom background. Full-power route documented honestly in [docs/DATA_FOUNDATION.md](docs/DATA_FOUNDATION.md): optional Drive API metadata permission with publisher OAuth client, vs the no-permission harvest default.
- **3.5.0:** Home button back to the Drive root, detailed library map with every visible folder, sharper w720 covers (near-blank first pages fall back to a generated cover), English as the base language with device-language detection, centred custom background no longer hidden behind the header, folder navigation stays inside the library (SPA) with progressive rendering, Drive sections (My Drive, Shared with me, Recent, Starred, Trash) inside the library, and automatic progressive loading that scrolls Drive behind the panel and collects every item it can reach with a live count. Honest limit: without Drive API/OAuth permissions (deliberately not requested, for privacy and Chrome policy), items are collected from what Drive itself loads in the page; extremely large folders load progressively and the counter shows the real collected total.
