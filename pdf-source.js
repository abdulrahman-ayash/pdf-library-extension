// Pure helpers for deciding whether a fetched resource is really a PDF.
// Kept dependency-free so the same logic is unit-tested in Node and used
// by viewer.js in the browser. No data leaves the device.

export function hasPdfSignature(bytes) {
  if (!bytes) return false;
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  // The PDF header may be preceded by a small amount of junk in some files;
  // the spec tolerates it within the first 1024 bytes.
  const limit = Math.min(view.length - 4, 1024);
  for (let i = 0; i < limit; i++) {
    if (view[i] === 0x25 && view[i + 1] === 0x50 && view[i + 2] === 0x44 &&
        view[i + 3] === 0x46 && view[i + 4] === 0x2d) return true; // %PDF-
  }
  return false;
}

export function classifyFetched(contentType, bytes) {
  const type = String(contentType || '').toLowerCase();
  if (hasPdfSignature(bytes)) return 'pdf';
  if (type.includes('text/html') || type.includes('application/xhtml')) return 'html';
  if (type.includes('application/pdf')) return 'not-pdf'; // claimed PDF, bad bytes
  return 'not-pdf';
}

export function isDriveUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname === 'drive.google.com' || u.hostname === 'docs.google.com';
  } catch { return false; }
}

export function driveFileId(url) {
  try {
    const u = new URL(url);
    if (!isDriveUrl(url)) return null;
    const m = u.pathname.match(/\/(?:file|document|spreadsheets|presentation)\/d\/([^/]+)/);
    return m ? m[1] : (u.searchParams.get('id') || null);
  } catch { return null; }
}

export function driveDownloadUrl(url) {
  const id = driveFileId(url);
  return id ? 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id) : null;
}

// Interception must never hijack Drive/Docs pages: they are HTML viewers,
// not PDF bytes, and redirecting them produced "Invalid PDF structure".
export function shouldInterceptUrl(url) {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return false;
    if (isDriveUrl(url)) return false;
    return /\.pdf$/i.test(u.pathname);
  } catch { return false; }
}
