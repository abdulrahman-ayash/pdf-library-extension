// مكتبة PDF — طبقة عرض فوق Google Drive (v3.3)
// v3.3: تشغيل تلقائي عند دخول Drive (قابل للإيقاف، الإغلاق يبقي Drive العادي في نفس الصفحة).
// الفكرة: ملفات PDF ثروة معرفية تضيع في سطور Drive الرمادية؛ هنا تقف ككتب على رفوف.
// معمارية: content script واحد بلا خادم وبلا جمع بيانات، عرض فقط (لا حذف/نقل/تغيير).
// الثيمات مشاهد SVG أصلية مولّدة بالكود + متغيرات شكل؛ خلفية المستخدم محلية فقط.
// قرارات مفصلة: docs/ARCHITECTURE.md
(() => {
  if (window.__maktabaLoaded) return;
  window.__maktabaLoaded = true;
  const VERSION = (()=>{ try{ return chrome.runtime.getManifest().version; }catch(e){ return '4.0.0'; } })();
  const ICONS = {
    folder: 'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z',
    mosque: 'M12 2a1 1 0 0 1 1 1v1.1A7 7 0 0 1 18 11v2h2v8h-6v-5a2 2 0 1 0-4 0v5H4v-8h2v-2a7 7 0 0 1 5-6.9V3a1 1 0 0 1 1-1z',
    book: 'M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM9 4h2v6l-1-.75L9 10V4z',
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    money: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.72 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.72-4.4z',
    official: 'M12 2 2 7v2h20V7L12 2zm-8 9v7H2v3h20v-3h-2v-7h-3v7h-3v-7h-4v7H7v-7H4z',
    pdf: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    image: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    media: 'M8 5v14l11-7z',
    doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM16 18H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    other: 'M20 6h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z'
  };
  const svg = (p, s = 30) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg>`;
  const CATEGORIES = [
    { id: 'folders', label: 'المجلدات', color: '#e8a100', icon: 'folder' },
    { id: 'religion', label: 'القسم الديني', color: '#1e8a5a', icon: 'mosque' },
    { id: 'books', label: 'كتب ودراسة', color: '#6a4cbf', icon: 'book' },
    { id: 'estate', label: 'عقارات', color: '#012143', icon: 'home' },
    { id: 'money', label: 'مال وبنك وضرائب', color: '#a87400', icon: 'money' },
    { id: 'official', label: 'رسائل وجهات رسمية', color: '#8a3b2e', icon: 'official' },
    { id: 'pdf', label: 'ملفات PDF', color: '#c0392b', icon: 'pdf' },
    { id: 'images', label: 'صور', color: '#00918f', icon: 'image' },
    { id: 'media', label: 'فيديو وصوت', color: '#c2437f', icon: 'media' },
    { id: 'docs', label: 'مستندات', color: '#2e6fb7', icon: 'doc' },
    { id: 'other', label: 'أخرى', color: '#6b7684', icon: 'other' }
  ];
  const RULES = [
    ['religion', /قرآن|قران|حديث|فقه|سيرة|عقيدة|أذكار|اذكار|دعاء|إسلام|اسلام|مسجد|نووية|تفسير|quran|koran|islam|hadith|fiqh|sunnah|dini|09_/i],
    ['estate', /immobil|wohnung|miete|mieter|vermiet|expos|oberstra|grundbuch|kataster|energieausweis|عقار|شقة|إيجار|ايجار|سكن|kettwiger/i],
    ['money', /konto|bank|rechnung|steuer|finanz|gehalt|lohn|iban|zahlung|invoice|بنك|حساب|فاتورة|ضريبة|راتب/i],
    ['official', /bescheid|jobcenter|behörde|antrag|aufenthalt|ausweis|رسالة|حكوم|إقامة|اقامة|جواز|هوية|amt\b|pass\b/i],
    ['books', /buch|كتاب|studie|studium|deutsch|telc|kurs|lernen|محاضرة|دراسة|جامعة|\bb2\b|\bc1\b/i]
  ];
  function classify(name, isFolder) {
    for (const [id, re] of RULES) if (re.test(name)) return id;
    if (isFolder) return 'folders';
    const ext = (name.match(/\.([a-z0-9]{2,5})$/i) || [])[1]?.toLowerCase() || '';
    if (ext === 'pdf') return 'pdf';
    if (/^(jpg|jpeg|png|gif|webp|heic|bmp|svg)$/.test(ext)) return 'images';
    if (/^(mp4|mov|mkv|webm|mp3|wav|m4a|ogg)$/.test(ext)) return 'media';
    if (/^(doc|docx|txt|rtf|odt|xls|xlsx|csv|ppt|pptx|md)$/.test(ext)) return 'docs';
    return 'other';
  }
  const catOf = id => CATEGORIES.find(c => c.id === id);
  function hashHue(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) | 0; return Math.abs(h) % 360; }
  const THEMES = [
    { id:'youth', label:'شبابي نابض', sw:'linear-gradient(135deg,#ff5f9e,#7b5cff 55%,#00c7c6)' },
    { id:'anime', label:'أنمي', sw:'radial-gradient(circle at 78% 22%,#fff0f6 0 16%,transparent 17%),radial-gradient(circle at 18% 18%,#ffb7d5 0 14%,transparent 15%),linear-gradient(160deg,#2a1e52,#7c5cbf 60%,#f472b6)' },
    { id:'cinema', label:'سينمائي', sw:'linear-gradient(135deg,#1a1a2e,#b8860b 60%,#e94560)' },
    { id:'gaming', label:'ألعاب نيون', sw:'repeating-linear-gradient(90deg,rgba(45,212,191,.55) 0 2px,transparent 2px 9px),repeating-linear-gradient(0deg,rgba(232,121,249,.45) 0 2px,transparent 2px 9px),linear-gradient(160deg,#07071a,#0d0b2e)' },
    { id:'girls', label:'بناتي وردي', sw:'linear-gradient(135deg,#ffd6e8,#ff8fb8 55%,#c084fc)' },
    { id:'men', label:'رجالي داكن', sw:'linear-gradient(135deg,#0b1220,#334155 55%,#b45309)' },
    { id:'kids', label:'أطفال مرح', sw:'linear-gradient(135deg,#fde68a,#6ee7b7 50%,#93c5fd)' },
    { id:'rose', label:'زهري', sw:'linear-gradient(135deg,#fff1f2,#fda4af 55%,#e11d48)' },
    { id:'blue', label:'أزرق', sw:'linear-gradient(135deg,#e0f2fe,#38bdf8 55%,#012143)' },
    { id:'classic', label:'كلاسيكي مكتبة', sw:'linear-gradient(135deg,#f3ead8,#a9743f 55%,#012143)' },
    { id:'night', label:'ليلي', sw:'linear-gradient(135deg,#020617,#1e293b 55%,#00c7c6)' }
  ];
  const SHELF_ORDERS = {
    default: null,
    books: ['books','religion','pdf','docs','folders','estate','money','official','images','media','other'],
    work: ['estate','money','official','folders','docs','pdf','books','religion','images','media','other'],
    fun: ['media','images','books','pdf','religion','folders','docs','estate','money','official','other']
  };
  function detectLang() {
    // لغة الجهاز تلقائياً عند أول تشغيل: ar* عربي، de* ألماني، غيرها إنجليزي
    let ui = '';
    try { ui = (typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage?.()) || ''; } catch (e) {}
    const cand = [ui, ...(navigator.languages || []), navigator.language].filter(Boolean);
    for (const c of cand) {
      const l = String(c).toLowerCase();
      if (l.startsWith('ar')) return 'ar';
      if (l.startsWith('de')) return 'de';
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }
  let prefs = { lang: detectLang(), langManual: false, autoOpen:false, autoOpenDecision:'unset', theme:'youth', cardSize:'m', density:'cozy', thumbs:true, shelfOrder:'default', anim:true, bgOpacity:55, bgBlur:0 };

  const STR = MaktabaI18N.STRINGS;

  const L = () => MaktabaI18N.dict(prefs.lang);
  const t = (key, ...args) => MaktabaI18N.t(prefs.lang, key, ...args);
  const catLabel = c => L().cats[c.id] || MaktabaI18N.STRINGS.en.cats[c.id] || c.id;
  function savePrefs(){ try{ const out = { ...prefs }; if (!prefs.langManual) delete out.lang;
    chrome.storage.local.set({ maktabaPrefs: out }); }catch(e){} }
  function applyPrefs(){
    if(!overlay) return;
    overlay.dataset.theme = prefs.theme;
    overlay.dataset.density = prefs.density;
    overlay.dataset.cards = prefs.cardSize;
    overlay.classList.toggle('mk-noanim', !prefs.anim);
    overlay.querySelectorAll('.mk-theme-btn').forEach(b=>{ const on=b.dataset.theme===prefs.theme; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    const ao = overlay.querySelector('.mk-set-autoopen');
    if (ao) ao.checked = prefs.autoOpen !== false;
    applyScene(); applyCustomBg();
  }
  function orderedCategories(){
    const ord = SHELF_ORDERS[prefs.shelfOrder];
    if(!ord) return CATEGORIES;
    return ord.map(id=>catOf(id)).filter(Boolean);
  }

  // ===== خلفيات الثيمات: مشاهد SVG أصلية مولّدة محلياً (لا صور خارجية ولا شخصيات محمية) =====
  // كل الأشكال مرسومة بالكود هنا: قمر وساكورا ومدينة نيون وشبكة منظور وفقاعات وشريط فيلم…
  let customBgData = '';
  const BG_MAX_INPUT = 10 * 1024 * 1024;   // حد حجم الملف المرفوع قبل المعالجة
  const BG_MAX_STORED = 2600000;           // حد طول dataURL المحفوظ محلياً (~2.6MB)
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function bgScene(theme) {
    const r = rng(theme.length * 977 + theme.charCodeAt(0) * 131);
    const stars = (n, col, ymax = 560) => Array.from({ length: n }, () =>
      `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * ymax).toFixed(0)}" r="${(0.9 + r() * 2).toFixed(1)}" fill="${col}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join('');
    const petals = (n, col) => Array.from({ length: n }, (_, i) => {
      const x = (r() * 1440).toFixed(0), y = (r() * 760).toFixed(0), s = (6 + r() * 9).toFixed(0), rot = (r() * 160).toFixed(0);
      return `<ellipse class="mk-petal" style="animation-delay:${(i * 0.7).toFixed(1)}s" cx="${x}" cy="${y}" rx="${s}" ry="${(s * 0.55).toFixed(0)}" fill="${col}" opacity="${(0.35 + r() * 0.45).toFixed(2)}" transform="rotate(${rot} ${x} ${y})"/>`;
    }).join('');
    const skyline = (baseY, fill, winCols, hMax = 260) => {
      let x = -20, out = '';
      while (x < 1460) {
        const w = 56 + r() * 90, h = 70 + r() * hMax;
        out += `<rect x="${x.toFixed(0)}" y="${(baseY - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${fill}"/>`;
        for (let wy = baseY - h + 14; wy < baseY - 16; wy += 30)
          for (let wx = x + 10; wx < x + w - 12; wx += 26)
            if (r() > 0.55) out += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="8" height="11" fill="${winCols[(r() * winCols.length) | 0]}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
        x += w + 6 + r() * 22;
      }
      return out;
    };
    const hex = (cx, cy, rad, col, op) => {
      const pts = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(cx + rad * Math.cos(a)).toFixed(0)},${(cy + rad * Math.sin(a)).toFixed(0)}`; }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="${col}" stroke-width="2.5" opacity="${op}"/>`;
    };
    const heart = (cx, cy, s, col, op) =>
      `<path d="M${cx} ${cy + s * 0.9} C ${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.7} ${cy - s * 1.3} ${cx} ${cy - s * 0.45} C ${cx + s * 0.7} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9} Z" fill="${col}" opacity="${op}"/>`;
    const speed = (col, n = 16) => Array.from({ length: n }, () => {
      const x = 500 + r() * 940, y = r() * 420, len = 90 + r() * 240;
      return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + len).toFixed(0)}" y2="${(y - len * 0.32).toFixed(0)}" stroke="${col}" stroke-width="${(1.5 + r() * 2.5).toFixed(1)}" opacity="${(0.12 + r() * 0.3).toFixed(2)}" stroke-linecap="round"/>`;
    }).join('');
    const mountains = (col, op, y = 900) =>
      `<polygon points="0,${y} 0,${y - 190} 240,${y - 330} 430,${y - 210} 660,${y - 390} 900,${y - 230} 1120,${y - 350} 1440,${y - 200} 1440,${y}" fill="${col}" opacity="${op}"/>`;
    const moon = (cx, cy, rad, col, glow) =>
      `<circle cx="${cx}" cy="${cy}" r="${rad * 1.9}" fill="${glow}" opacity="0.16"/><circle cx="${cx}" cy="${cy}" r="${rad * 1.35}" fill="${glow}" opacity="0.14"/><circle cx="${cx}" cy="${cy}" r="${rad}" fill="${col}"/><circle cx="${cx - rad * 0.32}" cy="${cy - rad * 0.2}" r="${rad * 0.16}" fill="#000" opacity="0.07"/><circle cx="${cx + rad * 0.3}" cy="${cy + rad * 0.34}" r="${rad * 0.12}" fill="#000" opacity="0.07"/>`;
    let s = '';
    if (theme === 'anime') {
      // ليل ساكورا: قمر كبير، غصن أزهار كرز أصلي، بتلات متساقطة، باغودا ومدينة نيون بعيدة، خطوط سرعة
      let blossoms = '';
      const nodes = [[60,40],[170,66],[300,52],[420,96],[540,80],[120,120],[260,130],[390,150],[90,190],[210,205]];
      for (const [x, y] of nodes) for (let i = 0; i < 9; i++)
        blossoms += `<circle cx="${x + (r() * 90 - 45).toFixed(0)}" cy="${y + (r() * 56 - 28).toFixed(0)}" r="${(11 + r() * 17).toFixed(0)}" fill="${['#ffb7d5','#ff8fbf','#ffd6e8','#f9a8c9'][(r() * 4) | 0]}" opacity="${(0.5 + r() * 0.45).toFixed(2)}"/>`;
      let pagoda = '';
      [[150,640,210],[165,560,180],[182,488,146],[198,424,114],[214,368,82]].forEach(([x, y, w], i) => {
        pagoda += `<rect x="${x + w * 0.22}" y="${y}" width="${w * 0.56}" height="52" fill="#1b1140"/><polygon points="${x},${y + 6} ${x + w / 2},${y - 34} ${x + w},${y + 6} ${x + w * 0.86},${y + 14} ${x + w * 0.14},${y + 14}" fill="#2a1a5e" stroke="#f9a8c9" stroke-opacity="0.35"/>`;
        pagoda += `<rect x="${x + w * 0.42}" y="${y + 16}" width="${w * 0.16}" height="20" fill="#ffd166" opacity="0.85"/>`;
      });
      s = stars(80, '#ffffff') + moon(1175, 168, 86, '#fff0f6', '#f9a8c9') +
        `<circle cx="1175" cy="168" r="128" fill="none" stroke="#f9a8c9" stroke-width="2" opacity="0.35"/>` +
        speed('#ffd6e8', 18) + skyline(900, '#160f38', ['#7dd3fc', '#f9a8c9', '#ffd166'], 210) +
        mountains('#120b30', 0.55) + pagoda +
        `<path d="M-30,26 C 180,60 360,44 590,104 M120,44 C 190,110 250,150 340,178 M300,52 C 350,116 420,140 500,150" fill="none" stroke="#3a2140" stroke-width="15" stroke-linecap="round"/>` +
        blossoms + petals(30, '#ffb7d5');
    } else if (theme === 'gaming') {
      // PC Gaming: أرضية شبكة منظور نيون، أفق مدينة، سداسيات، حلقة هدف HUD وزوايا إطار
      let grid = '';
      for (let i = -12; i <= 12; i++) grid += `<line x1="${720 + i * 46}" y1="628" x2="${720 + i * 230}" y2="900" stroke="#2dd4bf" stroke-width="2" opacity="0.4"/>`;
      [636, 656, 684, 722, 772, 838, 900].forEach((y, i) => { grid += `<line x1="0" y1="${y}" x2="1440" y2="${y}" stroke="${i % 2 ? '#e879f9' : '#2dd4bf'}" stroke-width="2" opacity="${0.22 + i * 0.06}"/>`; });
      const brackets = [[36,36,1,1],[1404,36,-1,1],[36,864,1,-1],[1404,864,-1,-1]].map(([x, y, dx, dy]) =>
        `<path d="M${x + 64 * dx},${y} L${x},${y} L${x},${y + 64 * dy}" fill="none" stroke="#2dd4bf" stroke-width="5" opacity="0.75"/>`).join('');
      s = stars(50, '#a5f3fc', 420) +
        `<circle cx="1190" cy="190" r="118" fill="none" stroke="#e879f9" stroke-width="3" opacity="0.55"/><circle cx="1190" cy="190" r="82" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-dasharray="14 10" opacity="0.7"/><circle cx="1190" cy="190" r="10" fill="#e879f9" opacity="0.9"/><line x1="1190" y1="42" x2="1190" y2="120" stroke="#2dd4bf" stroke-width="2" opacity="0.6"/><line x1="1190" y1="260" x2="1190" y2="338" stroke="#2dd4bf" stroke-width="2" opacity="0.6"/>` +
        hex(180, 180, 74, '#2dd4bf', 0.5) + hex(300, 300, 42, '#e879f9', 0.5) + hex(130, 430, 34, '#818cf8', 0.45) + hex(1310, 470, 52, '#2dd4bf', 0.4) +
        `<polygon points="60,560 300,500 210,610" fill="#e879f9" opacity="0.14"/><polygon points="1440,120 1180,300 1440,360" fill="#2dd4bf" opacity="0.12"/>` +
        speed('#67e8f9', 12) + skyline(630, '#0a0824', ['#2dd4bf', '#e879f9', '#facc15', '#67e8f9'], 300) +
        `<rect x="0" y="628" width="1440" height="272" fill="#050514" opacity="0.55"/>` + grid + brackets;
    } else if (theme === 'cinema') {
      let strip = '';
      for (const x of [26, 1362]) { strip += `<rect x="${x}" y="-10" width="52" height="920" fill="#000" opacity="0.55"/>`;
        for (let y = 18; y < 890; y += 58) strip += `<rect x="${x + 11}" y="${y}" width="30" height="36" rx="6" fill="#f5efe0" opacity="0.28"/>`; }
      let marquee = '';
      for (let x = 120; x < 1340; x += 56) marquee += `<circle cx="${x}" cy="42" r="7" fill="#f5c518" opacity="${(0.45 + r() * 0.55).toFixed(2)}"/>`;
      s = stars(36, '#ffe9bd', 380) + marquee +
        `<polygon points="720,120 240,900 1200,900" fill="#f5c518" opacity="0.07"/><polygon points="720,120 420,900 1020,900" fill="#f5c518" opacity="0.06"/>` +
        `<path d="M90,0 C 190,260 150,620 230,900 L90,900 Z" fill="#7f1d1d" opacity="0.5"/><path d="M1350,0 C 1250,260 1290,620 1210,900 L1350,900 Z" fill="#7f1d1d" opacity="0.5"/>` +
        skyline(900, '#14100c', ['#f5c518', '#fde68a'], 150) + strip;
    } else if (theme === 'kids') {
      let balloons = '';
      [[190,220,'#f472b6'],[330,150,'#fbbf24'],[1180,190,'#34d399'],[1310,300,'#60a5fa'],[1050,120,'#f472b6']].forEach(([x, y, c]) => {
        balloons += `<ellipse cx="${x}" cy="${y}" rx="52" ry="64" fill="${c}" opacity="0.75"/><path d="M${x},${y + 64} q 14,44 -4,86" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.6"/>`; });
      const star = (cx, cy, s2, col) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, rad = i % 2 ? s2 * 0.45 : s2; return `${(cx + rad * Math.cos(a)).toFixed(0)},${(cy + rad * Math.sin(a)).toFixed(0)}`; }).join(' ')}" fill="${col}" opacity="0.85"/>`;
      s = `<path d="M120,900 A 640,640 0 0 1 1320,900" fill="none" stroke="#f472b6" stroke-width="34" opacity="0.32"/><path d="M190,900 A 570,570 0 0 1 1250,900" fill="none" stroke="#fbbf24" stroke-width="34" opacity="0.32"/><path d="M260,900 A 500,500 0 0 1 1180,900" fill="none" stroke="#34d399" stroke-width="34" opacity="0.3"/>` +
        stars(40, '#ffffff', 420) + star(520, 150, 30, '#fbbf24') + star(900, 110, 24, '#f472b6') + star(720, 230, 20, '#7dd3fc') + balloons +
        `<g fill="#ffffff" opacity="0.2"><ellipse cx="240" cy="760" rx="150" ry="46"/><ellipse cx="340" cy="730" rx="110" ry="52"/><ellipse cx="1150" cy="790" rx="170" ry="50"/><ellipse cx="1260" cy="758" rx="115" ry="54"/></g>`;
    } else if (theme === 'classic') {
      let arches = '', spines = '';
      for (let i = 0; i < 5; i++) { const x = 90 + i * 270;
        arches += `<path d="M${x},860 L${x},300 A 95,120 0 0 1 ${x + 190},300 L${x + 190},860" fill="none" stroke="#c08a4a" stroke-width="5" opacity="0.32"/><path d="M${x + 24},860 L${x + 24},320 A 71,92 0 0 1 ${x + 166},320 L${x + 166},860" fill="#ffe9bd" opacity="0.05"/>`; }
      let x = 0; const cols = ['#7c2d12','#14532d','#1e3a5f','#713f12','#581c87','#7f1d1d','#134e4a'];
      while (x < 1440) { const w = 30 + r() * 30, h = 96 + r() * 74;
        spines += `<rect x="${x.toFixed(0)}" y="${(900 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="4" fill="${cols[(r() * cols.length) | 0]}" opacity="0.8"/><rect x="${(x + 5).toFixed(0)}" y="${(900 - h + 14).toFixed(0)}" width="${(w - 10).toFixed(0)}" height="5" fill="#e7c98a" opacity="0.75"/><rect x="${(x + 5).toFixed(0)}" y="${(900 - 26).toFixed(0)}" width="${(w - 10).toFixed(0)}" height="5" fill="#e7c98a" opacity="0.6"/>`;
        x += w + 5; }
      s = `<circle cx="720" cy="170" r="230" fill="#ffdf9e" opacity="0.13"/><circle cx="720" cy="170" r="120" fill="#ffdf9e" opacity="0.12"/>` + arches +
        `<rect x="0" y="716" width="1440" height="10" fill="#4a2f14" opacity="0.85"/>` + spines;
    } else if (theme === 'girls' || theme === 'rose') {
      const cols = theme === 'rose' ? ['#fb7185', '#fda4af', '#e11d48'] : ['#f78fb8', '#fbcfe8', '#c084fc'];
      let bubbles = '', hearts = '';
      for (let i = 0; i < 26; i++) bubbles += `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * 840).toFixed(0)}" r="${(12 + r() * 46).toFixed(0)}" fill="none" stroke="${cols[(r() * 3) | 0]}" stroke-width="2.5" opacity="${(0.14 + r() * 0.3).toFixed(2)}"/>`;
      for (let i = 0; i < 14; i++) hearts += heart((r() * 1380 + 30).toFixed(0), (r() * 760 + 60).toFixed(0), (13 + r() * 22).toFixed(0), cols[(r() * 3) | 0], (0.2 + r() * 0.4).toFixed(2));
      s = bubbles + hearts + petals(22, cols[1]) + moon(1240, 150, 56, '#fff1f6', cols[0]);
    } else if (theme === 'men') {
      s = `<polygon points="0,900 560,240 900,900" fill="#38bdf8" opacity="0.07"/><polygon points="520,900 1080,160 1440,900" fill="#d97706" opacity="0.08"/><polygon points="1040,0 1440,0 1440,340" fill="#64748b" opacity="0.16"/>` +
        hex(1230, 210, 96, '#d97706', 0.4) + hex(210, 240, 64, '#38bdf8', 0.35) +
        Array.from({ length: 9 }, (_, i) => `<line x1="${-200 + i * 190}" y1="900" x2="${260 + i * 190}" y2="0" stroke="#94a3b8" stroke-width="2" opacity="0.1"/>`).join('') +
        skyline(900, '#050a14', ['#f59e0b', '#7dd3fc'], 200);
    } else if (theme === 'blue') {
      let bubbles = '';
      for (let i = 0; i < 34; i++) bubbles += `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * 860).toFixed(0)}" r="${(3 + r() * 15).toFixed(0)}" fill="none" stroke="#7dd3fc" stroke-width="2" opacity="${(0.18 + r() * 0.4).toFixed(2)}"/>`;
      s = moon(210, 160, 62, '#e0f2fe', '#38bdf8') + stars(46, '#bae6fd', 420) + bubbles +
        `<path d="M0,690 C 240,610 420,760 720,690 C 1020,620 1200,760 1440,680 L1440,900 L0,900 Z" fill="#0284c7" opacity="0.3"/><path d="M0,770 C 260,700 480,830 780,770 C 1080,710 1240,830 1440,760 L1440,900 L0,900 Z" fill="#0369a1" opacity="0.42"/><path d="M0,845 C 300,790 560,890 900,845 C 1160,812 1300,880 1440,840 L1440,900 L0,900 Z" fill="#075985" opacity="0.55"/>`;
    } else if (theme === 'night') {
      let pines = '';
      for (let i = 0; i < 16; i++) { const x = r() * 1420, h = 70 + r() * 110, y = 900;
        pines += `<polygon points="${x.toFixed(0)},${(y - h).toFixed(0)} ${(x - h * 0.3).toFixed(0)},${y} ${(x + h * 0.3).toFixed(0)},${y}" fill="#04101f" opacity="0.92"/>`; }
      s = stars(130, '#ffffff', 640) + moon(1180, 170, 70, '#f1f5f9', '#38bdf8') +
        `<path d="M0,240 C 360,120 760,300 1440,140 L1440,300 C 900,430 420,270 0,390 Z" fill="#2dd4bf" opacity="0.08"/><path d="M0,330 C 420,220 860,380 1440,250 L1440,360 C 940,480 460,350 0,470 Z" fill="#818cf8" opacity="0.08"/>` +
        mountains('#071426', 0.9) + pines;
    } else { // youth — شبابي: شظايا هندسية وحلقات وخطوط سرعة ونقاط
      let dots = '';
      for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 10; gx++)
        dots += `<circle cx="${90 + gx * 34}" cy="${560 + gy * 34}" r="4" fill="#38bdf8" opacity="${(0.14 + gy * 0.05).toFixed(2)}"/>`;
      s = `<polygon points="0,0 520,0 240,430 0,560" fill="#8b7cf6" opacity="0.16"/><polygon points="1440,900 920,900 1200,470 1440,340" fill="#f472b6" opacity="0.14"/><polygon points="1080,0 1440,0 1440,300 1240,180" fill="#38bdf8" opacity="0.15"/>` +
        `<circle cx="1210" cy="210" r="130" fill="none" stroke="#f472b6" stroke-width="5" opacity="0.5"/><circle cx="1210" cy="210" r="92" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="16 12" opacity="0.6"/><circle cx="190" cy="700" r="86" fill="none" stroke="#8b7cf6" stroke-width="4" opacity="0.45"/>` +
        speed('#c4b5fd', 14) + stars(40, '#ffffff', 460) + dots + skyline(900, '#100c2c', ['#38bdf8', '#f472b6', '#a78bfa'], 170);
    }
    return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  }
  const sceneCache = new Map(); // توليد المشهد مرة واحدة لكل ثيم، ثم إعادة استخدام النص
  function applyScene() {
    const layer = overlay?.querySelector('.mk-bg');
    if (!layer || layer.dataset.scene === prefs.theme) return;
    if (!sceneCache.has(prefs.theme)) sceneCache.set(prefs.theme, bgScene(prefs.theme));
    layer.innerHTML = sceneCache.get(prefs.theme);
    layer.dataset.scene = prefs.theme;
  }
  // ===== «خلفيتي الخاصة»: صورة المستخدم تبقى على جهازه فقط (chrome.storage.local) =====
  // لا تُرفع لأي خادم ولا تُشارك؛ المستخدم مسؤول عن حقوق الصورة التي يختارها.
  function applyCustomBg() {
    if (!overlay) return;
    const layer = overlay.querySelector('.mk-custom-bg');
    if (!layer) return;
    if (customBgData) {
      layer.style.backgroundImage = `url("${customBgData}")`;
      layer.style.opacity = String(Math.max(0, Math.min(100, +prefs.bgOpacity || 0)) / 100);
      layer.style.filter = `blur(${Math.max(0, Math.min(24, +prefs.bgBlur || 0))}px)`;
      layer.hidden = false;
    } else { layer.style.backgroundImage = ''; layer.hidden = true; }
    const rm = overlay.querySelector('.mk-bg-remove');
    if (rm) rm.disabled = !customBgData;
    const st = overlay.querySelector('.mk-bg-status');
    if (st && !st.dataset.msg) st.textContent = customBgData ? L().bgActive : L().bgNone;
  }
  function bgStatus(msg) {
    const st = overlay?.querySelector('.mk-bg-status');
    if (st) { st.dataset.msg = '1'; st.textContent = msg; setTimeout(() => { delete st.dataset.msg; applyCustomBg(); }, 5000); }
  }
  function storeCustomBg(dataUrl) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
          chrome.storage.local.set({ maktabaCustomBg: dataUrl }, () => {
            const err = chrome.runtime?.lastError;
            if (err) reject(new Error(err.message)); else resolve();
          });
        } else { localStorage.setItem('maktabaCustomBg', dataUrl); resolve(); }
      } catch (e) { reject(e); }
    });
  }
  function clearStoredCustomBg() {
    return new Promise(resolve => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) chrome.storage.local.remove('maktabaCustomBg', () => resolve());
        else { localStorage.removeItem('maktabaCustomBg'); resolve(); }
      } catch (e) { resolve(); }
    });
  }
  // تصغير الصورة محلياً قبل الحفظ حتى لا تتجاوز حصة التخزين المحلي
  function shrinkImage(dataUrl) {
    return new Promise(resolve => {
      let done = false; const finish = v => { if (!done) { done = true; resolve(v); } };
      const timer = setTimeout(() => finish(dataUrl), 2500);
      try {
        const img = new Image();
        img.onload = () => {
          clearTimeout(timer);
          try {
            let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            if (!w || !h) return finish(dataUrl);
            for (const [maxDim, q] of [[1920, 0.86], [1600, 0.8], [1280, 0.72], [960, 0.62]]) {
              const scale = Math.min(1, maxDim / Math.max(w, h));
              const c = document.createElement('canvas');
              c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
              const ctx = c.getContext('2d');
              if (!ctx) return finish(dataUrl);
              ctx.fillStyle = '#14102e'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
              const out = c.toDataURL('image/jpeg', q);
              if (out.length <= BG_MAX_STORED) return finish(out);
            }
            finish('');
          } catch (e) { finish(dataUrl); }
        };
        img.onerror = () => { clearTimeout(timer); finish(dataUrl); };
        img.src = dataUrl;
      } catch (e) { clearTimeout(timer); finish(dataUrl); }
    });
  }
  async function handleBgFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { bgStatus(L().bgNotImage); return; }
    if (file.size > BG_MAX_INPUT) { bgStatus(L().bgTooBig); return; }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const rd = new FileReader();
        rd.onload = () => resolve(String(rd.result || ''));
        rd.onerror = () => reject(new Error('read'));
        rd.readAsDataURL(file);
      });
      const shrunk = dataUrl.length <= 700000 ? dataUrl : await shrinkImage(dataUrl);
      if (!shrunk || shrunk.length > BG_MAX_STORED) { bgStatus(L().bgTooBig); return; }
      await storeCustomBg(shrunk);
      customBgData = shrunk;
      applyCustomBg();
      bgStatus(L().bgSaved);
    } catch (e) { bgStatus(L().bgError); }
  }


  const UI_NOISE = [
    /موجود في[^\n]*/g, /تمت مشاركتها معي/g, /مزيد من المعلومات/g,
    /\(Alt\+[^)]*\)/g, /مجلد جارٍ التحميل…?/g, /جارٍ التحميل…?/g,
    /Google Drive/g, /Shared with me/gi, /More info/gi, /Loading folder…?/gi,
    /^(مجلد|ملف|Folder|File)\s*[:：-]\s*/i
  ];
  function cleanName(raw) {
    let n = String(raw || '').replace(/\u200f|\u200e/g, ' ');
    for (const re of UI_NOISE) n = n.replace(re, ' ');
    n = n.split(/\n/)[0].replace(/[,،]\s*(folder|file|ordner|datei|مجلد|ملف)\b.*$/i,'').replace(/\s+/g, ' ').replace(/\s+\.\s+/g, '.').trim();
    n = n.replace(/^(name|owner|الاسم|المالك)$/i, '');
    return n;
  }
  function thumbUrl(item, size) {
    // مصدر واحد موثوق: مصغرة الملف نفسه بمعرّفه. لا صور DOM أبداً (أفاتار المالك).
    if (item.id && !item.isFolder) return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(item.id) + '&sz=w' + size;
    return '';
  }
  // استبعاد صور الحساب/المالك/الأفاتار: روابط googleusercontent الصغيرة المقصوصة دائرياً
  function isAvatarUrl(u) {
    return /=s(16|24|32|40|48|64|72|96|128)-c\b/i.test(u) || /\/a\/(ACg8oc|default-user)/i.test(u)
      || /profile|avatar|owner/i.test(u);
  }
  function isFileThumb(u) {
    if (!u || isAvatarUrl(u)) return false;
    if (/thumbnail\?id=/.test(u)) return true;
    // مصغرات Drive الحقيقية تأتي عادة بعرض >=200 أو بارتفاع؛ الأفاتار صغير ومربع
    const m = u.match(/=w(\d+)(?:-h(\d+))?/i);
    if (m) return +m[1] >= 160;
    return false;
  }
  function nameFromNode(node) {
    if (!node) return '';
    const cands = [node.getAttribute && node.getAttribute('aria-label'),
      node.querySelector && node.querySelector('[aria-label]')?.getAttribute('aria-label'),
      node.querySelector && node.querySelector('[data-tooltip]')?.getAttribute('data-tooltip')].filter(Boolean);
    for (const c of cands) {
      const first = cleanName(c);
      if (first.length > 1 && !/^(name|owner|الاسم|المالك)$/i.test(first)) return first;
    }
    const lines = (node.innerText || '').split('\n').map(s => s.trim()).filter(Boolean);
    const found = lines.map(cleanName).find(l => l.length > 1 && !/^\d{1,2}[./-]\d/.test(l));
    return found || '';
  }
  function thumbFrom(node) {
    if (!node || !node.querySelectorAll) return '';
    // لا نأخذ أول صورة في الصف: غالباً أفاتار المالك. نبحث عن مصغرة ملف مؤكدة فقط
    for (const img of node.querySelectorAll('img')) {
      const u = img.currentSrc || img.src || img.getAttribute('data-src') || '';
      if (isFileThumb(u)) return u;
      // صورة كبيرة داخل بطاقة العنصر نفسه (عرض معروض كبير) وليست أفاتاراً
      const w = img.naturalWidth || img.width || 0;
      if (u && !isAvatarUrl(u) && w >= 160 && /googleusercontent|drive/.test(u)) return u;
    }
    return '';
  }
  const harvestedByPath = new Map(); const harvestedAt = new Map(); const HARVEST_TTL = 90000;
  let pendingNavPath = null, navGuardUntil = 0; const navHistory = []; // أثناء تغيير القسم لا نجرف محتوى القسم السابق
  // ===== طبقة البيانات (v4): مصدر حقيقي واحد =====
  // العنصر الحقيقي = صف/خلية داخل منطقة المحتوى الرئيسية تحمل data-id لملف/مجلد.
  // لا شريط جانبي ولا ترويسة ولا تنقّل ولا سكريبتات: الأشباح مستحيلة بنيوياً.
  // الحد الصريح: دون إذن Drive API الاختياري (docs/DATA_FOUNDATION.md) تُجمع
  // العناصر مما يحمّله Drive في الصفحة، مع تمرير تدريجي تلقائي لجلب الباقي.
  function inMainContent(node){
    if (!node || (overlay && overlay.contains(node))) return false;
    if (node.closest('nav,aside,header,footer,[role="navigation"],[role="banner"],[role="complementary"],script,style')) return false;
    return true;
  }
  function collectItems() {
    if (pendingNavPath && (location.pathname !== pendingNavPath || Date.now() < navGuardUntil)) return [];
    const byKey = new Map();
    if (Date.now() - (harvestedAt.get(location.pathname) || 0) > HARVEST_TTL) harvestedByPath.delete(location.pathname);
    for (const it of (harvestedByPath.get(location.pathname) || []))
      byKey.set(it.id + '|' + (it.isFolder ? 'folder' : 'file'), it);
    const add = item => {
      item.name = cleanName(item.name);
      if (!item.name || item.name.length < 2) return;
      if (!/^[\w-]{10,}$/.test(item.id || '')) return;
      if (/window\.|_global_data|WIZ_|^[{=<>]|function\(|=>/.test(item.name)) return;
      if (/^(name|owner|last modified|file size|الاسم|المالك|آخر تعديل|الحجم|فرز|sort|حساب Google|Google Account)$/i.test(item.name)) return;
      const key = item.id + '|' + (item.isFolder ? 'folder' : 'file');
      if (!byKey.has(key)) byKey.set(key, item); else if (item.el) byKey.get(key).el = item.el; // العنصر المحصود بلا el: اربطه بعنصر DOM الحالي
    };
    document.querySelectorAll('[data-id]').forEach(node => {
      if (!inMainContent(node)) return;
      const id = node.getAttribute('data-id') || '';
      const label = node.getAttribute('aria-label') || '';
      const link = node.querySelector('a[href*="/folders/"],a[href*="/file/d/"]');
      const isFolder = /\/folders\//.test(link?.href || '') || /folder|مجلد|ordner/i.test(label);
      const name = nameFromNode(node);
      if (!name) return;
      add({ name, isFolder: !!isFolder, el: node, id,
        href: link?.href || (isFolder ? location.origin + '/drive/folders/' + id : 'https://drive.google.com/file/d/' + id + '/view'),
        thumb: '', cat: classify(name, !!isFolder) });
    });
    const out = [...byKey.values()];
    harvestedByPath.set(location.pathname, out.map(({el, ...rest}) => rest)); harvestedAt.set(location.pathname, Date.now());
    return out;
  }
  function readStorageText(){
    try{
      const t = document.body?.innerText || document.body?.textContent || '';
      const m = t.match(/([\d.,]+)\s*(GB|MB|TB|غيغابايت)[^\n]{0,40}?(?:of|من|von)\s*([\d.,]+)\s*(GB|MB|TB)/i);
      if (m) {
        const toGB=(v,u)=>{ const n=parseFloat(String(v).replace(',','.')); return /TB/i.test(u)?n*1024:/MB/i.test(u)?n/1024:n; };
        const used=toGB(m[1],m[2]), total=toGB(m[3],m[4]);
        const left=Math.max(0,total-used);
        const fmt=n=>{const v=Math.round(n*10)/10;return Number.isInteger(v)?v:v.toFixed(1);};
        return fmt(used)+' / '+fmt(total)+' GB · '+fmt(left)+' GB '+(L().storageLeft||'left');
      }
      const m2 = t.match(/([\d.,]+\s*(?:GB|MB|TB)\s*(?:used|مستخدم|belegt)[^\n]{0,30})/i);
      return m2 ? m2[1].replace(/\s+/g,' ').trim() : '';
    }catch(e){ return ''; }
  }
  // تحميل تدريجي تلقائي: تمرير حاوية Drive خلف اللوحة وجمع العناصر حتى يستقر العدد
  let harvestToken = 0;
  function driveScroller() {
    let best = null, bestH = 0;
    document.querySelectorAll('div,main,section').forEach(el => {
      if (overlay && overlay.contains(el)) return;
      if (el.scrollHeight > el.clientHeight + 200 && el.clientHeight > 200 && el.scrollHeight > bestH) { best = el; bestH = el.scrollHeight; }
    });
    return best || document.scrollingElement;
  }
  async function harvestAll() {
    const token = ++harvestToken;
    const scroller = driveScroller(); const prog0 = overlay?.querySelector('.mk-progress'); if (!scroller) { const n=collectItems().length; if(prog0){prog0.hidden=false;prog0.textContent=n?L().loadedAll(n):(L().loadedEmpty||L().loadedAll(0));setTimeout(()=>{prog0.hidden=true;},4000);} return; }
    const startTop = scroller.scrollTop;
    const prog = overlay?.querySelector('.mk-progress');
    let lastCount = -1, stable = 0;
    for (let step = 0; step < 60 && token === harvestToken && overlay && !overlay.hidden; step++) {
      const items = collectItems();
      if (prog) { prog.hidden = false; prog.textContent = L().loadingAll(items.length); }
      if (items.length === lastCount) { if (++stable >= 2) break; } else stable = 0;
      lastCount = items.length;
      const before = scroller.scrollTop;
      scroller.scrollTop = Math.min(scroller.scrollHeight, before + Math.max(400, scroller.clientHeight * 0.9));
      await new Promise(r => setTimeout(r, 420));
      if (scroller.scrollTop === before && items.length === lastCount) break;
      if (step % 3 === 2) render(true);
    }
    if (token !== harvestToken) return;
    try { scroller.scrollTop = startTop; } catch(e) {}
    const items = collectItems();
    if (prog) { prog.textContent = items.length ? L().loadedAll(items.length) : (L().loadedEmpty || L().loadedAll(0)); setTimeout(() => { prog.hidden = true; }, 4000); }
    render(true);
  }
  let overlay = null, state = { filter: '', cat: 'all', sort: 'cat', view: 'shelves', selectMode: false };
  const selectedIds = new Set(); let lastVisibleItems = [];
  let lastRenderKey = '', listenersBound = false;
  let refreshTimer = null;
  let navToken = 0, navigatingUntil = 0;
  function driveRootUrl() {
    const m = location.pathname.match(/^\/drive\/u\/(\d+)\//);
    return location.origin + '/drive/' + (m ? 'u/' + m[1] + '/' : '') + 'home';
  }
  function resetForNavigation(url) {
    // تغيير القسم: إلغاء المحمّل الجاري وتصفير العناصر المتراكمة قبل أي جرف جديد،
    // حتى لا تندمج بطاقات القسم السابق (كالمهملات) مع القسم الجديد وتعلق اللوحة.
    harvestToken++;
    harvestedByPath.clear();
    try { pendingNavPath = url ? new URL(url, location.href).pathname : null; } catch(e) { pendingNavPath = null; }
    navGuardUntil = Date.now() + 900;
    const prog = overlay?.querySelector('.mk-progress'); if (prog) prog.hidden = true;
    lastRenderKey = '';
  }
  function spaNavigate(url, el, isBack) {
    if (!isBack && url) { try { const np=new URL(url,location.href).pathname; if (np!==location.pathname) navHistory.push(location.pathname); } catch(e){} }
    resetForNavigation(url);
    // تنقّل داخل Drive دون مغادرة المكتبة: نقر العنصر الأصلي يجعل Drive يبدّل
    // المحتوى SPA، وتبقى اللوحة فوقه وتعيد الرسم تدريجياً مع تحميل العناصر.
    sessionSuppressed = false;
    navigatingUntil = Date.now() + 6000;
    state.filter = ''; state.cat = 'all'; state.view = 'shelves'; syncViewBtn();
    const search = overlay?.querySelector('.mk-search'); if (search) search.value = '';
    lastRenderKey = '';
    const token = ++navToken;
    let clicked = false;
    try {
      const a = el && (el.tagName === 'A' ? el : el.querySelector && el.querySelector('a[href]'));
      if (a) { a.click(); clicked = true; }
    } catch (e) {}
    if (!clicked && url) {
      try {
        const u = new URL(url, location.href);
        if (u.origin === location.origin) {
          history.pushState({}, '', u.pathname + u.search);
          window.dispatchEvent(new PopStateEvent('popstate'));
        } else window.location.href = url;
      } catch (e) { window.location.href = url; }
    }
    // إعادة رسم متدرجة أثناء تحميل Drive للعناصر (لا شاشة فارغة ولا اختفاء)
    [250, 700, 1400, 2600, 4200].forEach(ms => setTimeout(() => {
      if (token === navToken && overlay && !overlay.hidden) render(true);
    }, ms));
    if (overlay && !overlay.hidden) render(true);
    setTimeout(() => { if (token === navToken) harvestAll(); }, 1600);
    setTimeout(() => { if (token === navToken && pendingNavPath && location.pathname !== pendingNavPath) { pendingNavPath = null; lastRenderKey=''; if (overlay && !overlay.hidden) render(true); } }, 6000); // فشل تنقّل: لا تعلق اللوحة فارغة
  }
  function openItem(item) {
    hidePreview();
    if (item.isFolder || item.cat === 'folders' || /\/folders\//.test(item.href || '')) {
      const url = item.href || (item.id ? location.origin + '/drive/folders/' + item.id : '');
      spaNavigate(url, item.el);
      return;
    }
    close();
    if (item.href) { window.location.href = item.href; return; }
    if (item.id) { window.location.href = 'https://drive.google.com/file/d/' + item.id + '/view'; return; }
    item.el.scrollIntoView({ block: 'center' });
    for (const type of ['mousedown', 'mouseup', 'click', 'dblclick'])
      item.el.dispatchEvent(new MouseEvent(type, { bubbles: true, view: window }));
  }
  function driveNewAction(itemRe) {
    // إضافة/رفع عبر واجهة Drive نفسها: نغلق اللوحة مؤقتاً ونضغط زر «جديد» الأصلي
    // ثم عنصر القائمة المطلوب. لا خوادم ولا رفع من عندنا: Drive نفسه يتولى كل شيء.
    const outside = el => !(overlay && overlay.contains(el));
    const newBtn = [...document.querySelectorAll('button,[role="button"]')].filter(outside)
      .find(el => /^(new|جديد|neu)$/i.test((el.textContent||'').trim()) || /^(new|جديد|neu)$/i.test(el.getAttribute('aria-label')||''));
    const prog = overlay?.querySelector('.mk-progress');
    if (!newBtn) { if (prog) { prog.hidden=false; prog.textContent=L().driveNewMissing; setTimeout(()=>{prog.hidden=true;},5000); } return; }
    close(false);
    newBtn.click();
    let tries = 0;
    const iv = setInterval(() => {
      const item = [...document.querySelectorAll('[role="menuitem"],[role="menu"] div,[role="menu"] li')].filter(outside)
        .find(el => itemRe.test((el.textContent||'').trim()));
      if (item) { clearInterval(iv); item.click(); }
      else if (++tries > 20) clearInterval(iv);
    }, 150);
  }
  function syncActionBar() {
    const bar = overlay?.querySelector('.mk-actionbar'); if (!bar) return;
    bar.hidden = !state.selectMode;
    const c = bar.querySelector('.mk-sel-count'); if (c) c.textContent = L().selectedN(selectedIds.size);
    bar.querySelectorAll('.mk-act-move,.mk-act-trash,.mk-act-star,.mk-act-share')
      .forEach(b => { b.disabled = !selectedIds.size; });
  }
  function confirmAction(action) {
    if (!selectedIds.size) return;
    const box = overlay.querySelector('.mk-confirm');
    box.dataset.action = action;
    box.querySelector('.mk-confirm-text').textContent =
      action === 'trash' ? L().confirmTrash(selectedIds.size) : L().confirmMove(selectedIds.size);
    box.hidden = false;
  }
  function driveSelectionAction(action) {
    // إجراءات آمنة عبر واجهة Drive نفسها فقط: نحدّد العناصر في Drive (Ctrl+click)
    // ثم نضغط زر شريط أدوات Drive الأصلي. لا حذف نهائي من الإضافة أبداً:
    // الحذف هنا = نقل إلى مهملات Drive بعد تأكيد، والنقل يفتح منتقي Drive.
    const items = collectItems().filter(i => selectedIds.has(i.id));
    if (!items.length) return;
    const patterns = {
      trash: /move to trash|نقل إلى المهملات|حذف|in den papierkorb|löschen/i,
      move: /^(organize|move|تنظيم|نقل|verschieben|organisieren)$/i,
      star: /add star|star|إضافة نجمة|نجمة|markieren/i,
      share: /^(share|مشاركة|teilen)$/i
    };
    close(false);
    items.forEach(i => { try { i.el?.dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:true,metaKey:true,view:window})); } catch(e){} });
    let tries = 0;
    const iv = setInterval(() => {
      const btn = [...document.querySelectorAll('button,[role="button"],[role="menuitem"]')]
        .filter(el => !(overlay && overlay.contains(el)))
        .find(el => patterns[action].test((el.getAttribute('aria-label')||el.textContent||'').trim()));
      const driveSelIds = new Set([...document.querySelectorAll('[data-id][aria-selected="true"]')].map(el => el.getAttribute('data-id')));
      const exactMatch = driveSelIds.size === items.length && items.every(i => driveSelIds.has(i.id));
      if (btn && exactMatch) { clearInterval(iv); btn.click(); selectedIds.clear(); state.selectMode=false; harvestedByPath.clear(); }
      else if (btn && tries > 8) { clearInterval(iv); open(); const prog=overlay?.querySelector('.mk-progress');
        if (prog) { prog.hidden=false; prog.textContent=L().actionMissing; setTimeout(()=>{prog.hidden=true;},6000); } }
      else if (++tries > 20) { clearInterval(iv); open(); const prog=overlay?.querySelector('.mk-progress');
        if (prog) { prog.hidden=false; prog.textContent=L().actionMissing; setTimeout(()=>{prog.hidden=true;},6000); } }
    }, 200);
  }
  function goBack() {
    const prev = navHistory.pop();
    if (prev) spaNavigate(location.origin + prev, null, true);
    else close(true);
  }
  function goHome() { spaNavigate(driveRootUrl(), null); }
  // ===== أيقونات أنواع الملفات (v3.3) — مرجعها روح VS Code/Material Icon Theme،
  // لكن كل الأشكال SVG أصلية مرسومة هنا بالكود، لا منسوخة من أي حزمة أيقونات.
  // لكل نوع: لون مميز + شكل خاص؛ وشكل الشارة وحلقتها وتوهجها وخطها يتغير مع الثيم
  // (انظر متغيرات --type-* في drive.css)، فيُقرأ نوع الملف من نظرة واحدة.
  const DOC = 'M6 2h8l4 4v16H6z';
  const FILE_TYPES = {
    folder:  { color:'#e8a100', glyph:['M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z','!M2 10h20v2H2z'] },
    pdf:     { color:'#e5484d', glyph:[DOC,'!M9 12.5h6v1.8H9zM9 16h6v1.8H9zM14 2v4h4z'] },
    word:    { color:'#2b579a', glyph:[DOC,'!M8.6 9.5h1.9l1 4.6 1.2-4.6h1.4l1.2 4.6 1-4.6h1.9l-1.9 8h-1.7L12.4 13l-1.2 4.5H9.5zM14 2v4h4z'] },
    sheet:   { color:'#217346', glyph:[DOC,'!M9 10h2.6v2.6H9zM12.6 10H15v2.6h-2.6zM9 13.6h2.6V16H9zM12.6 13.6H15V16h-2.6zM14 2v4h4z'] },
    slides:  { color:'#d24726', glyph:[DOC,'!M10 9.5l6 3.6-6 3.6zM9 18h6v1.6H9zM14 2v4h4z'] },
    image:   { color:'#00918f', glyph:['M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z','!M6.5 6.5h11v11h-11z','M6.5 15.5l3.6-4.4 2.6 3 2-2.2 2.8 3.6z','M15.6 7.6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z'] },
    video:   { color:'#c2437f', glyph:['M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z','!M10 8.8v6.4L15.6 12zM3 8h2.4M3 16h2.4M18.6 8H21M18.6 16H21'] },
    audio:   { color:'#7c5cbf', glyph:['M10 18.6V5.2l9-1.9v12.1h-2.2V6.1L12.2 7.4v11.2z','M7.4 15.4a2.8 2.4 0 1 1 0 4.8 2.8 2.4 0 0 1 0-4.8z','M16.2 12.6a2.8 2.4 0 1 1 0 4.8 2.8 2.4 0 0 1 0-4.8z'] },
    archive: { color:'#b45309', glyph:['M12 3l8 4v10l-8 4-8-4V7z','!M11 3.6h2V7h-2zM11 8.4h2v2.2h-2zM11 12h2v2.2h-2zM11 15.6h2v4.8h-2zM4 7l8 3.4L20 7v2.2l-8 3.4-8-3.4z'] },
    code:    { color:'#0284c7', glyph:['M8.2 5.4L3 12l5.2 6.6 2-1.7L6.6 12l3.6-4.9z','M15.8 5.4L21 12l-5.2 6.6-2-1.7 3.6-4.9-3.6-4.9z','M13.8 3.6h2.2l-6 16.8H7.8z'] },
    form:    { color:'#6a4cbf', glyph:[DOC,'!M8.8 9.4h2.6v2.6H8.8zM8.8 14h2.6v2.6H8.8zM12.8 10h2.4v1.6h-2.4zM12.8 14.6h2.4v1.6h-2.4zM14 2v4h4z'] },
    ebook:   { color:'#a9743f', glyph:['M12 5.5C10 3.9 6.9 3.4 4 4v15.4c2.9-.6 6-.1 8 1.5 2-1.6 5.1-2.1 8-1.5V4c-2.9-.6-6-.1-8 1.5z','!M12 5.5v15.4h-1.6V6.4z'] },
    text:    { color:'#64748b', glyph:[DOC,'!M9 9.5h6v1.7H9zM9 13h6v1.7H9zM9 16.5h4v1.7H9zM14 2v4h4z'] },
    other:   { color:'#6b7684', glyph:[DOC,'!M14 2v4h4zM10.8 11a1.2 1.2 0 1 1 2.4 0 1.2 1.2 0 0 1-2.4 0zM11 14h2v4h-2z'] }
  };
  const EXT_TYPES = [
    ['pdf', /^(pdf)$/], ['word', /^(doc|docx|odt|rtf|pages)$/],
    ['sheet', /^(xls|xlsx|csv|ods|numbers)$/], ['slides', /^(ppt|pptx|odp|key)$/],
    ['image', /^(jpg|jpeg|png|gif|webp|heic|bmp|svg|avif|tif|tiff)$/],
    ['video', /^(mp4|mov|mkv|webm|avi|m4v)$/], ['audio', /^(mp3|wav|m4a|ogg|flac|aac)$/],
    ['archive', /^(zip|rar|7z|tar|gz|bz2|xz)$/],
    ['code', /^(js|mjs|ts|tsx|jsx|py|java|c|h|cpp|cs|php|html|css|json|xml|yml|yaml|sh|sql|rb|go|rs|swift|kt)$/],
    ['ebook', /^(epub|mobi|azw|azw3)$/], ['text', /^(txt|md|log)$/]
  ];
  function fileTypeOf(item) {
    if (item.isFolder) return 'folder';
    if (/(^|[\s_\-])(form|formular|survey)([\s_\-.]|$)|نموذج|استبيان/i.test(item.name)) return 'form';
    const ext = (item.name.match(/\.([a-z0-9]{2,5})$/i) || [])[1]?.toLowerCase() || '';
    for (const [id, re] of EXT_TYPES) if (re.test(ext)) return id;
    return 'other';
  }
  const typeLabel = id => (L().types && L().types[id]) || id;
  function typeIcon(id, size = 21) {
    const t = FILE_TYPES[id] || FILE_TYPES.other;
    const paths = t.glyph.map(d => d.startsWith('!')
      ? `<path class="mk-glyph-cut" d="${d.slice(1)}"/>`
      : `<path d="${d}"/>`).join('');
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${paths}</svg>`;
  }
  // ===== قائمة الإجراءات السريعة (ثلاث نقاط على كل بطاقة) =====
  // بلا أي صلاحية إضافية: فتح/نسخ فقط، والرابط يُبنى من معرّف Drive الحقيقي
  // أو من رابط Drive نفسه بعد التحقق من أصله، فلا تُفتح روابط غريبة.
  let quickMenuEl = null, quickMenuBtn = null;
  function itemUrl(item) {
    // الاحتفاظ برابط Drive الأصلي بمعاملات الوصول إن وُجد وتحقق أصله
    try {
      const u = new URL(item?.href || '', location.href);
      if ((u.origin === location.origin || u.origin === 'https://drive.google.com') &&
          /\/(file\/d|drive\/folders|folders)\//.test(u.pathname)) return u.href;
    } catch (e) {}
    const id = String(item?.id || '');
    const validId = /^[\w-]{10,}$/.test(id);
    if (item?.isFolder || /\/folders\//.test(item?.href || ''))
      return validId ? location.origin + '/drive/folders/' + id : '';
    if (validId) return 'https://drive.google.com/file/d/' + id + '/view';
    return '';
  }
  function quickToast(msg) {
    const prog = overlay?.querySelector('.mk-progress');
    if (!prog) return;
    prog.hidden = false; prog.textContent = msg;
    clearTimeout(quickToast._t);
    quickToast._t = setTimeout(() => { prog.hidden = true; }, 3500);
  }
  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand && document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy');
      }
      quickToast(okMsg);
    } catch (e) { quickToast(L().copyFailed); }
  }
  function closeQuickMenu(restoreFocus) {
    if (!quickMenuEl) return;
    quickMenuEl.remove(); quickMenuEl = null;
    if (quickMenuBtn) quickMenuBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus && quickMenuBtn?.isConnected) quickMenuBtn.focus();
    quickMenuBtn = null;
  }
  function openQuickMenu(item, btn) {
    hidePreview();
    if (quickMenuEl && quickMenuBtn === btn) { closeQuickMenu(true); return; }
    closeQuickMenu(false);
    const url = itemUrl(item);
    const menu = document.createElement('div');
    menu.className = 'mk-quick-menu'; menu.setAttribute('role', 'menu');
    menu.dir = L().dir; menu.lang = prefs.lang;
    menu.setAttribute('aria-label', L().quickActions + ': ' + item.name);
    const head = document.createElement('div');
    head.className = 'mk-quick-head'; head.dir = 'auto'; head.textContent = item.name;
    menu.appendChild(head);
    const actions = [
      ['openNewTab', () => { if (url) window.open(url, '_blank', 'noopener'); }],
      ['copyLink', () => copyText(url, L().linkCopied)],
      ['copyName', () => copyText(item.name, L().nameCopied)],
      ['openOriginalPreview', () => {
        if (!url) return;
        close(false);
        window.location.href = url;
      }]
    ];
    for (const [key, run] of actions) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mk-quick-item mk-quick-' + key;
      b.setAttribute('role', 'menuitem'); b.textContent = L()[key];
      if ((key === 'openNewTab' || key === 'copyLink' || key === 'openOriginalPreview') && !url) b.disabled = true;
      b.addEventListener('click', e => { e.stopPropagation(); closeQuickMenu(false); run(); });
      menu.appendChild(b);
    }
    menu.addEventListener('keydown', e => {
      const items = [...menu.querySelectorAll('.mk-quick-item:not(:disabled)')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next]?.focus();
      } else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    });
    (overlay || document.body).appendChild(menu);
    quickMenuEl = menu; quickMenuBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect();
    const mw = menu.offsetWidth || 260, mh = menu.offsetHeight || 240;
    const rtl = L().dir === 'rtl';
    let left = rtl ? r.right - mw : r.left;
    left = Math.max(12, Math.min(left, window.innerWidth - mw - 12));
    let top = r.bottom + 8;
    if (top + mh > window.innerHeight - 12) top = Math.max(12, r.top - mh - 8);
    menu.style.left = left + 'px'; menu.style.top = top + 'px';
    menu.querySelector('.mk-quick-item:not(:disabled)')?.focus();
  }
  // إغلاق القائمة بالنقر خارجها أو Escape (قبل إغلاق اللوحة/المكتبة)
  document.addEventListener('click', e => {
    if (quickMenuEl && !quickMenuEl.contains(e.target) && e.target !== quickMenuBtn && !quickMenuBtn?.contains(e.target))
      closeQuickMenu(false);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && quickMenuEl) { e.preventDefault(); e.stopPropagation(); closeQuickMenu(true); }
  }, true);
  window.addEventListener('resize', () => closeQuickMenu(false));
  document.addEventListener('scroll', e => {
    if (quickMenuEl && e.target !== quickMenuEl && !quickMenuEl.contains(e.target)) closeQuickMenu(false);
  }, true);

  function bookCard(item) {
    const cat = catOf(item.cat);
    const card = document.createElement('button');
    card.className = 'mk-book' + (item.isFolder ? ' mk-folder' : '') + (state.selectMode && selectedIds.has(item.id) ? ' mk-selected' : ''); card.title = item.name;
    if (state.selectMode) { const cb=document.createElement('span'); cb.className='mk-check-box'; cb.textContent=selectedIds.has(item.id)?'✓':''; card.appendChild(cb); }
    card.style.setProperty('--mk-color', cat.color);
    card.style.setProperty('--mk-hue', hashHue(item.name));
    const cover = document.createElement('span'); cover.className = 'mk-cover';
    const thumb = (prefs.thumbs && /^(pdf|image|video|ebook)$/.test(fileTypeOf(item)) && !(window.__mkDupThumbs||new Set()).has(thumbUrl(item,720))) ? thumbUrl(item, 720) : '';
    if (thumb) {
      const img = document.createElement('img');
      img.src = thumb; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.fetchPriority = 'low'; img.referrerPolicy = 'no-referrer';
      img.onerror = () => { img.remove(); cover.classList.add('mk-nothumb'); };
      img.onload = () => { try { const c=document.createElement('canvas'); c.width=c.height=24; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,0,0,24,24); const d=x.getImageData(0,0,24,24).data; let ink=0; for(let i=0;i<d.length;i+=16){ if(d[i]<235||d[i+1]<235||d[i+2]<235) ink++; } if(ink<3){ img.remove(); cover.classList.add('mk-nothumb'); } } catch(e){} };
      cover.appendChild(img);
    } else cover.classList.add('mk-nothumb');
    const typeId = fileTypeOf(item);
    card.dataset.type = typeId;
    const badge = document.createElement('span');
    badge.className = 'mk-badge mk-type-badge'; badge.dataset.type = typeId;
    badge.style.setProperty('--mk-type-color', (FILE_TYPES[typeId] || FILE_TYPES.other).color);
    const ext = (item.name.match(/\.([a-z0-9]{2,5})$/i) || [])[1];
    badge.innerHTML = typeIcon(typeId) +
      (ext && !item.isFolder ? '<span class="mk-badge-ext"></span>' : '');
    if (ext && !item.isFolder) badge.querySelector('.mk-badge-ext').textContent = ext.toUpperCase();
    badge.title = typeLabel(typeId);
    const spine = document.createElement('span');
    spine.className = 'mk-spine-title';
    spine.dir = 'auto'; spine.textContent = item.name.replace(/\.[a-z0-9]{2,5}$/i, '');
    cover.append(badge, spine);
    const name = document.createElement('span');
    name.className = 'mk-name'; name.dir = 'auto'; name.textContent = item.name;
    const meta = document.createElement('span');
    meta.className = 'mk-meta';
    meta.textContent = typeLabel(typeId) + ' · ' + (item.isFolder ? L().folderOpen : catLabel(cat) + ' — ' + L().open);
    card.append(cover, name, meta);
    card.addEventListener('click', () => { hidePreview(); if (state.selectMode) { selectedIds.has(item.id)?selectedIds.delete(item.id):selectedIds.add(item.id); lastRenderKey=''; render(true); return; } openItem(item); });
    card.addEventListener('mouseenter', () => { previewTimer = setTimeout(() => showPreview(item, card), 350); });
    card.addEventListener('mouseleave', hidePreview);
    card.addEventListener('focus', () => showPreview(item, card));
    card.addEventListener('blur', hidePreview);
    const wrap = document.createElement('div');
    wrap.className = 'mk-book-wrap';
    const dots = document.createElement('button');
    dots.type = 'button'; dots.className = 'mk-quick-btn'; dots.textContent = '⋯';
    dots.title = L().quickActions; dots.setAttribute('aria-label', L().quickActions + ': ' + item.name);
    dots.setAttribute('aria-haspopup', 'menu'); dots.setAttribute('aria-expanded', 'false');
    dots.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openQuickMenu(item, dots); });
    dots.addEventListener('mouseenter', hidePreview);
    dots.addEventListener('focus', hidePreview);
    wrap.append(card, dots);
    return wrap;
  }

  let previewEl = null, previewTimer = null;
  function showPreview(item, anchor) {
    hidePreview();
    const big = /^(pdf|image|video|ebook)$/.test(fileTypeOf(item)) ? thumbUrl(item, 1600) : '';
    previewEl = document.createElement('div');
    previewEl.className = 'mk-preview'; previewEl.dir = L().dir; previewEl.lang = prefs.lang;
    const title = document.createElement('div'); title.className = 'mk-preview-title';
    title.dir='auto'; title.textContent = item.name;
    previewEl.appendChild(title);
    if (big) {
      const img = document.createElement('img');
      img.src = big; img.alt = item.name; img.referrerPolicy = 'no-referrer';
      img.onerror = () => { img.remove(); previewEl.classList.add('mk-preview-none'); };
      previewEl.appendChild(img);
    } else previewEl.classList.add('mk-preview-none');
    const hint = document.createElement('div'); hint.className = 'mk-preview-hint';
    hint.textContent = item.isFolder ? L().folderOpen : L().preview; if(!big) previewEl.dataset.nothumb = L().noThumb;
    previewEl.appendChild(hint);
    document.body.appendChild(previewEl);
    const r = anchor.getBoundingClientRect();
    const w = Math.min(420, window.innerWidth - 24);
    previewEl.style.width = w + 'px';
    previewEl.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12)) + 'px';
    previewEl.style.top = Math.max(12, Math.min(r.bottom + 10, window.innerHeight - 480)) + 'px';
  }
  function hidePreview() { clearTimeout(previewTimer); previewEl?.remove(); previewEl = null; }

  // خريطة المكتبة: مخطط شبكي خفيف مستوحى من Mermaid، مرسوم SVG محلياً
  // دون مكتبة ثقيلة أو خوادم: مركز المكتبة تتصل به الرفوف، وحجم العقدة بعدد ملفاتها.
  function libraryMap(all) {
    // خريطة ديناميكية من البيانات الحقيقية المحمّلة: عقدها هي المجلدات الفعلية
    // الموجودة الآن (لا أقسام ثابتة محفوظة)، ملوّنة بتصنيف كل مجلد، والنقر يدخل المجلد.
    // تحتها ملخص تصنيفات محسوب من العناصر الحالية نفسها للتصفية.
    const wrap = document.createElement('div'); wrap.className = 'mk-map';
    const folders = all.filter(i => i.isFolder)
      .slice().sort((a,b)=>a.name.localeCompare(b.name,prefs.lang));
    const cats = orderedCategories().map(c => [c, all.filter(i => i.cat === c.id).length]).filter(([, n]) => n);
    const shown = folders.slice(0, 18);
    const W = 920, H = 560, cx = W / 2, cy = H / 2;
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
    const svgEl = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mk-map-svg', role: 'img' });
    const nodes = shown.map((f, i) => {
      const a = (i / Math.max(shown.length,1)) * Math.PI * 2 - Math.PI / 2;
      const ring = shown.length > 10 && i % 2 ? 0.68 : 1;
      return { f, x: cx + Math.cos(a) * 320 * ring, y: cy + Math.sin(a) * 195 * ring, r: 34 };
    });
    for (const nd of nodes) svgEl.appendChild(el('line',
      { x1: cx, y1: cy, x2: nd.x, y2: nd.y, class: 'mk-map-link', stroke: catOf(nd.f.cat).color }));
    const center = el('g', { class: 'mk-map-node mk-map-center' });
    center.appendChild(el('circle', { cx, cy, r: 62 }));
    const ct = el('text', { x: cx, y: cy - 4, class: 'mk-map-center-title' }); ct.textContent = L().title;
    const cn = el('text', { x: cx, y: cy + 22, class: 'mk-map-count' }); cn.textContent = all.length;
    center.append(ct, cn); svgEl.appendChild(center);
    for (const nd of nodes) {
      const g = el('g', { class: 'mk-map-node mk-map-folder-node', tabindex: '0', role: 'button',
                          'aria-label': nd.f.name });
      g.appendChild(el('circle', { cx: nd.x, cy: nd.y, r: nd.r, fill: catOf(nd.f.cat).color }));
      const t = el('text', { x: nd.x, y: nd.y + 4, class: 'mk-map-label' });
      t.textContent = nd.f.name.length > 16 ? nd.f.name.slice(0,15) + '…' : nd.f.name;
      g.appendChild(t);
      const pick = () => openItem(nd.f);
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      svgEl.appendChild(g);
    }
    const hint = document.createElement('p'); hint.className = 'mk-map-hint'; hint.textContent = L().mapHint;
    wrap.append(svgEl, hint);
    if (folders.length) {
      const fh = document.createElement('h3'); fh.className = 'mk-map-folders-title';
      fh.textContent = (L().allFolders || L().cats.folders) + ' (' + folders.length + ')';
      const grid = document.createElement('div'); grid.className = 'mk-map-folders';
      for (const f of folders) {
        const b = document.createElement('button'); b.className = 'mk-map-folder'; b.dir = 'auto';
        b.textContent = '📁 ' + f.name + ' · ' + catLabel(catOf(f.cat)); b.title = f.name;
        b.addEventListener('click', () => openItem(f));
        grid.appendChild(b);
      }
      wrap.append(fh, grid);
    }
    if (cats.length) {
      const ch = document.createElement('div'); ch.className = 'mk-map-cats';
      for (const [c, n] of cats) {
        const b = document.createElement('button'); b.className = 'mk-chip';
        b.style.setProperty('--mk-color', c.color);
        b.textContent = catLabel(c) + ' · ' + n;
        b.addEventListener('click', () => { state.cat = c.id; state.view = 'shelves'; syncViewBtn(); render(); });
        ch.appendChild(b);
      }
      wrap.appendChild(ch);
    }
    const note = document.createElement('p'); note.className = 'mk-map-hint';
    note.textContent = L().showing(all.length, all.length);
    wrap.appendChild(note);
    return wrap;
  }
  function syncViewBtn() {
    const b = overlay?.querySelector('.mk-map-btn');
    if (b) { b.textContent = state.view === 'map' ? L().shelves : L().map;
             b.classList.toggle('active', state.view === 'map'); }
  }
  function render(force) {
    if (!overlay || overlay.hidden) return;
    closeQuickMenu(false);
    const all = collectItems();
    // بصمة المحتوى والحالة: تغيّرات DOM غير ذات الصلة لا تعيد بناء الرفوف ولا تحميل المصغرات
    const key = [state.filter, state.cat, state.sort, state.view, prefs.lang, prefs.thumbs, prefs.shelfOrder,
      all.map(i => (i.id || i.href || i.name) + '|' + i.cat + '|' + (i.thumb || '')).join(';')].join('#');
    if (!force && key === lastRenderKey) return;
    lastRenderKey = key;
    let items = all.slice();
    if (state.cat !== 'all') items = items.filter(i => i.cat === state.cat);
    if (state.filter) items = items.filter(i => i.name.toLowerCase().includes(state.filter.toLowerCase()));
    if (state.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, prefs.lang));
    else if (state.sort === 'type') items.sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name, prefs.lang));
    const chips = overlay.querySelector('.mk-chips'); chips.replaceChildren();
    const mkChip = (id, label, color, icon, count) => {
      const b = document.createElement('button');
      b.className = 'mk-chip' + (state.cat === id ? ' active' : '');
      b.style.setProperty('--mk-color', color);
      b.innerHTML = svg(ICONS[icon] || ICONS.other, 18) + `<span>${label}</span><b>${count}</b>`;
      b.addEventListener('click', () => { state.cat = id; render(); });
      chips.appendChild(b);
    };
    mkChip('all', L().all, '#012143', 'book', all.length);
    for (const c of orderedCategories()) { const n = all.filter(i => i.cat === c.id).length; if (n) mkChip(c.id, catLabel(c), c.color, c.icon, n); }
    overlay.querySelector('.mk-total').textContent = all.length ? L().showing(items.length, all.length) : '';
    { const st=overlay.querySelector('.mk-storage'); const txt=readStorageText(); if(st) st.textContent = txt ? ('· '+L().storage+': '+txt) : ''; }
    { const counts=new Map(); for(const i of all){ const u=thumbUrl(i,720); if(u) counts.set(u,(counts.get(u)||0)+1); }
      window.__mkDupThumbs=new Set([...counts].filter(([,n])=>n>3).map(([u])=>u)); }
    lastVisibleItems = items.slice(); syncActionBar();
    const body = overlay.querySelector('.mk-body'); body.replaceChildren();
    if (!all.length) {
      body.innerHTML = Date.now() < navigatingUntil ? '<div class="mk-empty"><h2>'+L().loading+'</h2></div>' : '<div class="mk-empty"><div class="mk-empty-icon">' + svg(ICONS.folder, 64) + '</div><h2>'+L().emptyT+'</h2><p>'+L().emptyB+'</p></div>'; return;
    }
    if (!items.length) {
      body.innerHTML = '<div class="mk-empty"><h2>'+L().noResT+'</h2><p>'+L().noResB+'</p></div>';
      return;
    }
    if (state.view === 'map') { body.appendChild(libraryMap(all)); return; }
    const groups = state.sort === 'cat' && state.cat === 'all'
      ? orderedCategories().map(c => [c, items.filter(i => i.cat === c.id)]).filter(([, g]) => g.length)
      : [[null, items]];
    for (const [cat, group] of groups) {
      const shelf = document.createElement('section'); shelf.className = 'mk-shelf';
      if (cat) {
        const h = document.createElement('h2');
        h.style.setProperty('--mk-color', cat.color);
        h.innerHTML = svg(ICONS[cat.icon], 26) + `<span>${catLabel(cat)}</span><span class="mk-count">${group.length}</span>`;
        shelf.appendChild(h);
      }
      const row = document.createElement('div'); row.className = 'mk-row';
      group.forEach(i => row.appendChild(bookCard(i)));
      const plank = document.createElement('div'); plank.className = 'mk-plank';
      shelf.append(row, plank); body.appendChild(shelf);
    }
  }
  function scheduleRender() { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(() => render(), { timeout: 800 }); else render(); }, 350); }
  function open() {
    if (skinOn) mountButton(); // يحدّث لغة/اتجاه زر «مكتبتي» مع اللغة الحالية
    if (overlay) { overlay.hidden = false; applyPrefs(); render(); return; }
    overlay = document.createElement('div');
    overlay.id = 'maktaba-overlay'; overlay.dir = L().dir; overlay.lang = prefs.lang;
    overlay.innerHTML =
      '<div class="mk-bg" aria-hidden="true"></div><div class="mk-custom-bg" aria-hidden="true" hidden></div>' +
      '<div class="mk-head"><button class="mk-back-btn">← ' + (L().back||'Back') + '</button><h1>' + svg(ICONS.book, 34) + ' ' + L().title + ' <span class="mk-version">v' + VERSION + '</span></h1>' +
      '<input class="mk-search" type="search" dir="auto" placeholder="' + L().search + '">' +
      '<select class="mk-sort"><option value="cat">'+L().sortCat+'</option><option value="name">'+L().sortName+'</option><option value="type">'+L().sortType+'</option></select>' +
      '<button class="mk-home-btn">⌂ ' + L().home + '</button>' +
      '<button class="mk-map-btn">' + L().map + '</button>' +
      '<button class="mk-refresh">' + L().refresh + '</button>' +
      '<button class="mk-themes-btn">' + L().themes + '</button>' +
      '<button class="mk-close">' + L().close + ' ✕</button>' +
      '<div class="mk-panel" hidden><div class="mk-panel-head"><strong>' + L().themes + '</strong>' +
      '<button type="button" class="mk-panel-close">' + (L().panelClose || L().close + ' ✕') + '</button></div><div class="mk-theme-grid">' +
      THEMES.map(t=>'<button class="mk-theme-btn" data-theme="'+t.id+'"><span class="mk-swatch" style="background:'+t.sw+'"></span>'+(L().themeNames[t.id]||t.id)+'</button>').join('') +
      '</div><div class="mk-settings">' +
      '<label>'+L().lang+' <select class="mk-set-lang"><option value="ar">'+L().langAr+'</option><option value="en">'+L().langEn+'</option><option value="de">'+L().langDe+'</option></select></label>' +
      '<label>'+L().cards+' <select class="mk-set-cards"><option value="s">'+L().sizeS+'</option><option value="m">'+L().sizeM+'</option><option value="l">'+L().sizeL+'</option><option value="xl">'+L().sizeXL+'</option></select></label>' +
      '<label>'+L().density+' <select class="mk-set-density"><option value="compact">'+L().densCompact+'</option><option value="cozy">'+L().densCozy+'</option><option value="spacious">'+L().densSpacious+'</option></select></label>' +
      '<label>'+L().order+' <select class="mk-set-order"><option value="default">'+L().ordDefault+'</option><option value="books">'+L().ordBooks+'</option><option value="work">'+L().ordWork+'</option><option value="fun">'+L().ordFun+'</option></select></label>' +
      '<label class="mk-check"><input type="checkbox" class="mk-set-thumbs"> '+L().thumbs+'</label>' +
      '<label class="mk-check"><input type="checkbox" class="mk-set-anim"> '+L().anim+'</label>' +
      '<label class="mk-check"><input type="checkbox" class="mk-set-autoopen"> '+L().autoOpen+'</label>' +
      '<p class="mk-autoopen-hint">'+L().autoOpenHint+'</p>' +
      '</div><div class="mk-bg-box"><h3>'+L().bgTitle+'</h3><p class="mk-bg-note">'+L().bgNote+'</p>' +
      '<div class="mk-bg-actions"><label class="mk-bg-upload">'+L().bgUpload+'<input type="file" class="mk-bg-file" accept="image/*"></label>' +
      '<button type="button" class="mk-bg-remove">'+L().bgRemove+'</button></div>' +
      '<div class="mk-bg-sliders"><label>'+L().bgOpacity+' <input type="range" class="mk-bg-opacity" min="0" max="100" step="1" aria-label="'+L().bgOpacity+'"><span class="mk-bg-val mk-bg-opacity-val"></span></label>' +
      '<label>'+L().bgBlur+' <input type="range" class="mk-bg-blur" min="0" max="24" step="1" aria-label="'+L().bgBlur+'"><span class="mk-bg-val mk-bg-blur-val"></span></label></div>' +
      '<p class="mk-bg-status" role="status"></p></div></div>' +
      '<div class="mk-sub">'+L().sub+' <span class="mk-credit">'+L().credit+'</span> <span class="mk-version-sub">'+L().version+' v'+VERSION+'</span> <span class="mk-storage"></span> <span class="mk-total"></span></div>' +
      '<nav class="mk-sections">' +
      [['secRoot','home'],['secMine','my-drive'],['secShared','shared-with-me'],['secRecent','recent'],['secStarred','starred'],['secTrash','trash']].map(([k,path])=>'<button class="mk-section" data-path="'+path+'">'+L()[k]+'</button>').join('') +
      '<button class="mk-section mk-loadall">'+L().loadAll+'</button>' +
      '<button class="mk-section mk-select-mode">☑ '+L().selectMode+'</button>' +
      '<button class="mk-section mk-add-file">'+L().addFile+'</button>' +
      '<button class="mk-section mk-add-folder">'+L().addFolder+'</button>' +
      '<button class="mk-section mk-upload">'+L().upload+'</button></nav>' +
      '<div class="mk-actionbar" hidden><strong class="mk-sel-count"></strong>' +
      '<button class="mk-sel-all">'+L().selectAll+'</button><button class="mk-sel-clear">'+L().clearSel+'</button>' +
      '<button class="mk-act-move">'+L().move+'</button><button class="mk-act-trash">'+L().trashAction+'</button>' +
      '<button class="mk-act-star">★ '+L().star+'</button><button class="mk-act-share">'+L().share+'</button>' +
      '<button class="mk-sel-exit">'+L().exitSel+'</button></div>' +
      '<div class="mk-confirm" hidden><span class="mk-confirm-text"></span>' +
      '<button class="mk-confirm-yes">'+L().confirmYes+'</button><button class="mk-confirm-no">'+L().confirmNo+'</button></div>' +
      '<div class="mk-progress" role="status" hidden></div>' +
      '<div class="mk-chips"></div></div><div class="mk-body"></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.mk-close').addEventListener('click', () => close(true));
    overlay.querySelector('.mk-refresh').addEventListener('click', () => render(true));
    overlay.querySelector('.mk-home-btn').addEventListener('click', goHome);
    overlay.querySelector('.mk-back-btn').addEventListener('click', goBack);
    overlay.querySelectorAll('.mk-section[data-path]').forEach(b => b.addEventListener('click', () => {
      const m = location.pathname.match(/^\/drive\/u\/(\d+)\//);
      spaNavigate(location.origin + '/drive/' + (m ? 'u/' + m[1] + '/' : '') + b.dataset.path, null);
    }));
    overlay.querySelector('.mk-loadall').addEventListener('click', harvestAll);
    overlay.querySelector('.mk-select-mode').addEventListener('click', () => { state.selectMode=!state.selectMode; if(!state.selectMode) selectedIds.clear(); lastRenderKey=''; render(true); });
    overlay.querySelector('.mk-sel-all').addEventListener('click', () => { lastVisibleItems.forEach(i=>selectedIds.add(i.id)); lastRenderKey=''; render(true); });
    overlay.querySelector('.mk-sel-clear').addEventListener('click', () => { selectedIds.clear(); lastRenderKey=''; render(true); });
    overlay.querySelector('.mk-sel-exit').addEventListener('click', () => { state.selectMode=false; selectedIds.clear(); lastRenderKey=''; render(true); });
    overlay.querySelector('.mk-act-trash').addEventListener('click', () => confirmAction('trash'));
    overlay.querySelector('.mk-act-move').addEventListener('click', () => confirmAction('move'));
    overlay.querySelector('.mk-act-star').addEventListener('click', () => driveSelectionAction('star'));
    overlay.querySelector('.mk-act-share').addEventListener('click', () => driveSelectionAction('share'));
    overlay.querySelector('.mk-confirm-no').addEventListener('click', () => { overlay.querySelector('.mk-confirm').hidden=true; });
    overlay.querySelector('.mk-confirm-yes').addEventListener('click', () => { const a=overlay.querySelector('.mk-confirm').dataset.action; overlay.querySelector('.mk-confirm').hidden=true; driveSelectionAction(a); });
    overlay.querySelector('.mk-add-folder').addEventListener('click', () => driveNewAction(/new folder|مجلد جديد|neuer ordner/i));
    overlay.querySelector('.mk-add-file').addEventListener('click', () => driveNewAction(/file upload|upload file|تحميل ملف|رفع ملف|datei hochladen/i));
    overlay.querySelector('.mk-upload').addEventListener('click', () => driveNewAction(/folder upload|upload folder|تحميل مجلد|رفع مجلد|ordner hochladen|file upload|تحميل ملف|datei hochladen/i));
    overlay.querySelector('.mk-map-btn').addEventListener('click', () => {
      state.view = state.view === 'map' ? 'shelves' : 'map'; syncViewBtn(); render(); });
    let searchTimer=null; overlay.querySelector('.mk-search').addEventListener('input', e => { state.filter = e.target.value; clearTimeout(searchTimer); searchTimer=setTimeout(render, 180); });
    overlay.querySelector('.mk-sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
    const panel = overlay.querySelector('.mk-panel');
    overlay.querySelector('.mk-themes-btn').addEventListener('click', () => { panel.hidden = !panel.hidden; });
    panel.querySelector('.mk-panel-close').addEventListener('click', () => { panel.hidden = true; });
    overlay.addEventListener('click', e => {
      if (!panel.hidden && !panel.contains(e.target) && !e.target.closest('.mk-themes-btn')) { panel.hidden = true; return; }
      // النقر على الظل/الخلفية الفارغة يرجع للوراء أو يغلق، لا ظل ثابت يعيق
      const t = e.target;
      const onBackground = t === overlay || t.classList?.contains('mk-bg') || t.classList?.contains('mk-custom-bg')
        || t.classList?.contains('mk-body') || t.classList?.contains('mk-row') || t.classList?.contains('mk-shelf');
      if (onBackground) { hidePreview(); goBack(); }
    });
    panel.querySelectorAll('.mk-theme-btn').forEach(b => b.addEventListener('click', () => { prefs.theme = b.dataset.theme; savePrefs(); applyPrefs(); }));
    const bindSel = (sel, key, rerender) => { const el = panel.querySelector(sel); el.value = prefs[key]; el.addEventListener('change', () => { prefs[key] = el.value; savePrefs(); applyPrefs(); if (rerender) render(); }); };
    const langSel = panel.querySelector('.mk-set-lang'); langSel.value = prefs.lang; langSel.addEventListener('change', () => { prefs.lang = langSel.value; prefs.langManual = true; savePrefs(); overlay.remove(); overlay = null; open(); });
    bindSel('.mk-set-cards','cardSize'); bindSel('.mk-set-density','density'); bindSel('.mk-set-order','shelfOrder', true);
    const bindChk = (sel, key, rerender) => { const el = panel.querySelector(sel); el.checked = !!prefs[key]; el.addEventListener('change', () => { prefs[key] = el.checked; savePrefs(); applyPrefs(); if (rerender) render(); }); };
    bindChk('.mk-set-thumbs','thumbs', true); bindChk('.mk-set-anim','anim');
    const aoChk = panel.querySelector('.mk-set-autoopen'); aoChk.checked = !!prefs.autoOpen;
    aoChk.addEventListener('change', () => { prefs.autoOpen = aoChk.checked; prefs.autoOpenDecision = aoChk.checked ? 'yes' : 'no'; savePrefs(); applyPrefs(); });
    const bgFile = panel.querySelector('.mk-bg-file');
    bgFile.addEventListener('change', () => { handleBgFile(bgFile.files && bgFile.files[0]); bgFile.value = ''; });
    panel.querySelector('.mk-bg-remove').addEventListener('click', async () => {
      await clearStoredCustomBg(); customBgData = ''; applyCustomBg(); bgStatus(L().bgRemoved); });
    const bindRange = (sel, valSel, key, unit) => { const el = panel.querySelector(sel), val = panel.querySelector(valSel);
      el.value = prefs[key]; val.textContent = prefs[key] + unit;
      el.addEventListener('input', () => { prefs[key] = +el.value; val.textContent = el.value + unit; applyCustomBg(); });
      el.addEventListener('change', savePrefs); };
    bindRange('.mk-bg-opacity', '.mk-bg-opacity-val', 'bgOpacity', '%');
    bindRange('.mk-bg-blur', '.mk-bg-blur-val', 'bgBlur', 'px');
    lastRenderKey = '';
    applyPrefs();
    if (!listenersBound) {
      listenersBound = true;
      document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !overlay || overlay.hidden) return; const pn=overlay.querySelector('.mk-panel'); if (pn && !pn.hidden) { pn.hidden = true; return; } close(true); });
      new MutationObserver(muts => {
        if (overlay && !overlay.hidden && muts.some(m => !overlay.contains(m.target))) scheduleRender();
      }).observe(document.body, { childList: true, subtree: true });
    }
    render();
    setTimeout(render, 1500);
    setTimeout(harvestAll, 900);
  }
  // ===== التشغيل التلقائي عند دخول Drive بعد موافقة مرة واحدة (v3.4) =====
  // تُفتح المكتبة مرة واحدة عند دخول صفحة مجلدات Drive (/drive…) بالثيم/اللغة
  // المحفوظين (أو لغة الجهاز أول مرة)، بعد تحميل التفضيلات حتى لا تومض بلغة خاطئة.
  // الإغلاق اليدوي (✕ أو Escape) يوقف إعادة الفتح في نفس الصفحة/الجلسة حتى
  // يعيد المستخدم الفتح بزر «مكتبتي» أو يعيد تحميل الصفحة. تنقّل SPA داخل
  // Drive لا يفتح نسخاً مكررة: الفتح idempotent والمراقب يتصرف عند تغيّر المسار فقط.
  let skinOn = false, sessionSuppressed = false, lastPath = location.pathname;
  const isLibraryPath = () => /^\/drive(\/|$)/.test(location.pathname);
  function maybeAutoOpen() {
    if (!skinOn || sessionSuppressed) return;
    if (!isLibraryPath() || !document.body) return;
    if (prefs.autoOpenDecision !== 'yes' && prefs.autoOpenDecision !== 'no') { showAutoAsk(); return; }
    if (!prefs.autoOpen) return;
    if (overlay && !overlay.hidden) return;
    open();
  }
  // سؤال مرة واحدة بعد التثبيت: لا تشغيل تلقائي قبل موافقة المستخدم.
  function showAutoAsk() {
    if (!document.body || document.getElementById('maktaba-auto-ask')) return;
    const box = document.createElement('section');
    box.id = 'maktaba-auto-ask'; box.dir = L().dir; box.lang = prefs.lang;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'maktaba-auto-ask-title');
    box.innerHTML = '<h2 id="maktaba-auto-ask-title">' + L().autoAskTitle + '</h2>' +
      '<p>' + L().autoAskBody + '</p>' +
      '<div class="mk-auto-ask-actions">' +
      '<button type="button" class="mk-auto-ask-yes">' + L().autoAskYes + '</button>' +
      '<button type="button" class="mk-auto-ask-no">' + L().autoAskNo + '</button></div>';
    document.body.appendChild(box);
    const decide = yes => {
      prefs.autoOpen = yes; prefs.autoOpenDecision = yes ? 'yes' : 'no';
      savePrefs(); box.remove();
      if (yes) open();
    };
    box.querySelector('.mk-auto-ask-yes').addEventListener('click', () => decide(true));
    box.querySelector('.mk-auto-ask-no').addEventListener('click', () => decide(false));
  }
  function close(userInitiated) {
    hidePreview(); closeQuickMenu(false);
    if (userInitiated) sessionSuppressed = true;
    if (overlay) overlay.hidden = true;
  }
  function launcherLabel() {
    return { ar: 'مكتبتي', en: 'My Library', de: 'Meine Bibliothek' }[prefs.lang] || 'My Library';
  }
  function mountButton() {
    if (!document.body) return;
    let btn = document.getElementById('maktaba-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'maktaba-btn'; btn.type = 'button';
      btn.addEventListener('click', () => { sessionSuppressed = false; open(); });
      document.body.appendChild(btn);
    }
    btn.dir = L().dir; btn.lang = prefs.lang;
    btn.setAttribute('aria-label', launcherLabel());
    btn.title = L().sub;
    btn.innerHTML = svg(ICONS.book, 22) + '<span>' + launcherLabel() + '</span>';
  }
  function applySkin(on) {
    skinOn = !!on;
    document.documentElement.classList.toggle('maktaba-skin', skinOn);
    if (skinOn) { mountButton(); maybeAutoOpen(); }
    else { document.getElementById('maktaba-btn')?.remove(); document.getElementById('maktaba-auto-ask')?.remove(); close(); }
  }
  // مراقب خفيف لتنقّل SPA: عند تغيّر المسار فقط (لا فتحات مكررة)، ويعيد تركيب
  // زر الإطلاق إن أزاله Drive أثناء إعادة الرسم، وينظّف overlay منفصلاً عن DOM.
  setInterval(() => {
    try {
      if (overlay && !overlay.isConnected) { overlay = null; lastRenderKey = ''; }
      if (skinOn && document.body && !document.getElementById('maktaba-btn')) mountButton();
      if (location.pathname !== lastPath) { lastPath = location.pathname; harvestedByPath.clear(); harvestToken++; if (pendingNavPath === location.pathname) { navGuardUntil = Math.max(navGuardUntil, Date.now() + 500); setTimeout(() => { if (pendingNavPath === location.pathname) { pendingNavPath = null; harvestedByPath.clear(); lastRenderKey=''; if (overlay && !overlay.hidden) render(true); } }, 650); } if (overlay && !overlay.hidden) { state.filter=''; state.cat='all'; const si=overlay.querySelector('.mk-search'); if(si) si.value=''; lastRenderKey=''; render(true); } else maybeAutoOpen(); }
    } catch (e) { /* لا نكسر صفحة Drive أبداً */ }
  }, 600);
  chrome.storage.local.get(['driveSkin','maktabaPrefs','maktabaCustomBg']).then(({ driveSkin = true, maktabaPrefs, maktabaCustomBg }) => { if (maktabaPrefs) { prefs = { ...prefs, ...maktabaPrefs }; if (!maktabaPrefs.autoOpenDecision) { prefs.autoOpen = maktabaPrefs.autoOpen !== false; prefs.autoOpenDecision = prefs.autoOpen ? 'yes' : 'no'; } if (maktabaPrefs.lang && maktabaPrefs.langManual === undefined) prefs.langManual = true; } if (maktabaCustomBg) customBgData = maktabaCustomBg; applySkin(driveSkin); }).catch(() => applySkin(true));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && 'driveSkin' in changes) applySkin(changes.driveSkin.newValue !== false);
    if (area === 'local' && 'maktabaPrefs' in changes && changes.maktabaPrefs.newValue) { prefs = { ...prefs, ...changes.maktabaPrefs.newValue }; applyPrefs(); render(); }
    if (area === 'local' && 'maktabaCustomBg' in changes) { customBgData = changes.maktabaCustomBg.newValue || ''; applyCustomBg(); }
  });
})();
