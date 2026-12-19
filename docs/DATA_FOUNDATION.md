# Data foundation — honest architecture

## The problem with patching
Earlier versions scraped whatever looked like an item in the Drive page.
That invented ghosts (sidebar labels, scripts, account UI), missed folders,
and put the owner's avatar on book covers. v4.0.0 rebuilds the data layer
on one real source instead of patching symptoms.

## Source without any extra permission (default)
- A real item is a row/gridcell **inside the main content area** carrying a
  Drive `data-id` (file/folder id). Sidebar, header, navigation and scripts
  are structurally excluded — ghosts cannot enter.
- Thumbnails come only from `drive.google.com/thumbnail?id=<file id>`.
  DOM images are never used, so the owner's avatar can never become a cover.
- Sections (Home, My Drive, Shared, Recent, Starred, Trash) navigate Drive
  itself inside the library; storage text is read from Drive's own UI when shown.
- Progressive auto-scroll harvests items Drive virtualises away, with a live count.

**Honest limit:** without Drive API access, the extension can only collect
what Drive itself loads in the page. Extremely large folders load progressively.

## The correct full-power route: optional Drive API permission
Listing *every* folder/file/trash item and exact storage quota requires the
Google Drive API (`files.list`, `about.get`) with OAuth
(`https://www.googleapis.com/auth/drive.metadata.readonly`).
That needs: a Google Cloud project + OAuth client id owned by the publisher,
Chrome Web Store review of the scope, and explicit user consent at enable time.
We deliberately do **not** ship a fake client id or request the scope silently.
When the publisher registers the OAuth client, the data layer swaps its source
from DOM harvest to `files.list` pagination behind the same item model —
shelves, map and themes do not change.

## Privacy
No data collection, no tracking, no remote code. Custom background and
preferences stay in local browser storage. The optional API route, if enabled
by the user, is read-only metadata and stays between the browser and Google.
