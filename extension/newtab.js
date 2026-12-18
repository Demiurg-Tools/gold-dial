const KEY = 'dial_v2';
const DEFAULT_UI = { logo: 36, circle: 52, gapX: 4, gapY: 6, blockGap: 10, font: 'verdana', fontWeight: 700, labelSize: 12, width: 1200, fullWidth: false, cols: 2,
                     showCircle: true, lightCircle: false, labels: true, groupTitles: true, showClock: true, showWorld: true,
                     theme: 'dark', colors: { dark: {}, light: {} } };
const DEFAULTS = {
  engine: 'Google',
  engines: [
    { name: 'Google',     url: 'https://www.google.com/search?q=%s' },
    { name: 'Google AI',  url: 'https://www.google.com/search?udm=50&q=%s' },
    { name: 'Perplexity', url: 'https://www.perplexity.ai/search?q=%s' },
    { name: 'YouTube',    url: 'https://www.youtube.com/results?search_query=%s' },
    { name: 'Claude',     url: 'https://claude.ai/new' },
    { name: 'ChatGPT',    url: 'https://chatgpt.com/' },
    { name: 'Gemini',     url: 'https://gemini.google.com/app' }
  ],
  aiAutoSend: true,
  world: [
    { label: 'Los Angeles', tz: 'America/Los_Angeles' },
    { label: 'New York',    tz: 'America/New_York' },
    { label: 'London',      tz: 'Europe/London' },
    { label: 'Kyiv',        tz: 'Europe/Kyiv' },
    { label: 'Dubai',       tz: 'Asia/Dubai' }
  ],
  ui: DEFAULT_UI,
  topSitesAsked: false,
  groups: [
    { id: 'g1', title: 'Favorites', links: [
      { id: 'l0', title: 'Tacteros',  url: 'https://tacteros.com' },
      { id: 'l1', title: 'Google',    url: 'https://www.google.com' },
      { id: 'l2', title: 'YouTube',   url: 'https://www.youtube.com' },
      { id: 'l3', title: 'Gmail',     url: 'https://mail.google.com' },
      { id: 'l4', title: 'Maps',      url: 'https://maps.google.com' },
      { id: 'l5', title: 'Wikipedia', url: 'https://www.wikipedia.org' }
    ]},
    { id: 'g2', title: 'Dev', links: [
      { id: 'l6', title: 'GitHub',         url: 'https://github.com' },
      { id: 'l7', title: 'Stack Overflow', url: 'https://stackoverflow.com' },
      { id: 'l8', title: 'MDN',            url: 'https://developer.mozilla.org' }
    ]},
    { id: 'g3', title: 'AI', links: [
      { id: 'l9',  title: 'ChatGPT',    url: 'https://chatgpt.com' },
      { id: 'l10', title: 'Claude',     url: 'https://claude.ai' },
      { id: 'l11', title: 'Gemini',     url: 'https://gemini.google.com' },
      { id: 'l12', title: 'Perplexity', url: 'https://www.perplexity.ai' }
    ]}
  ]
};

const FONTS = {
  verdana:      { label: 'Verdana',          css: "Verdana,Geneva,'DejaVu Sans',sans-serif" },
  tahoma:       { label: 'Tahoma',           css: "Tahoma,Verdana,sans-serif" },
  trebuchet:    { label: 'Trebuchet MS',     css: "'Trebuchet MS',Helvetica,sans-serif" },
  georgia:      { label: 'Georgia',          css: "Georgia,'Times New Roman',serif" },
  system:       { label: 'System UI',        css: "system-ui,-apple-system,'Segoe UI',sans-serif" },
  mono:         { label: 'Monospace',        css: "ui-monospace,Menlo,Consolas,monospace" },
  manrope:      { label: 'Manrope',          css: "'Manrope',sans-serif", bundled: true },
  inter:        { label: 'Inter',            css: "'Inter',sans-serif", bundled: true },
  montserrat:   { label: 'Montserrat',       css: "'Montserrat',sans-serif", bundled: true },
  spacegrotesk: { label: 'Space Grotesk',    css: "'Space Grotesk',sans-serif", bundled: true },
  outfit:       { label: 'Outfit',           css: "'Outfit',sans-serif", bundled: true },
  jetbrains:    { label: 'JetBrains Mono',   css: "'JetBrains Mono',ui-monospace,monospace", bundled: true },
  playfair:     { label: 'Playfair Display', css: "'Playfair Display',Georgia,serif", bundled: true },
  cinzel:       { label: 'Cinzel',           css: "'Cinzel',Georgia,serif", bundled: true }
};
const WEIGHTS = [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold'], [800, 'Extra bold']];

const $ = (s, e = document) => e.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
let data, editing = false, drag = null, pendingImage = null;
const AI_HOSTS = ['claude.ai', 'chatgpt.com', 'gemini.google.com'];

async function load() {
  const r = await chrome.storage.local.get(KEY);
  data = r[KEY] || structuredClone(DEFAULTS);
  data.ui = data.uiV2 ? { ...DEFAULT_UI, ...(data.ui || {}) } : { ...DEFAULT_UI };
  data.uiV2 = true;
  const legacy = { 'verdana-bold': ['verdana', 700], manrope: ['manrope', 700] };       // ids used by earlier builds
  if (data.ui.font === 'verdana' && data.ui.fontWeight === undefined) data.ui.fontWeight = 400;
  if (legacy[data.ui.font]) [data.ui.font, data.ui.fontWeight] = legacy[data.ui.font];
  if (!FONTS[data.ui.font]) data.ui.font = DEFAULT_UI.font;
  if (!data.ui.fontWeight) data.ui.fontWeight = DEFAULT_UI.fontWeight;
  data.ui = normalizeUi(data.ui);
  const full = { LA: 'Los Angeles', NY: 'New York' };                         // 1.1.0 abbreviations
  if (Array.isArray(data.world)) data.world.forEach(w => { if (full[w.label]) w.label = full[w.label]; });
  if (!Array.isArray(data.world)) data.world = structuredClone(DEFAULTS.world);
  data.engines = data.engines.filter(e => !/github\.com\/search/.test(e.url));
  for (const e of DEFAULTS.engines) if (isAI(e) && !data.engines.some(x => x.name === e.name)) data.engines.push(e);
  if (data.aiAutoSend === undefined) data.aiAutoSend = true;
  if (!data.engines.some(e => e.name === data.engine)) data.engine = data.engines[0].name;
  if (data.topSitesImported) data.topSitesAsked = true;   // older saved data
  delete data.topSitesImported;
  save();
}
const save = () => chrome.storage.local.set({ [KEY]: data });

const $$ = (s, e = document) => [...e.querySelectorAll(s)];
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (v !== false && v != null) el.setAttribute(k, v === true ? 'true' : v);
  }
  kids.flat().forEach(c => el.append(c));
  return el;
}
// High-res first (Google's favicon service, up to 128px, includes touch icons), then Chrome's own cache.
const gfavicon = url => { try { url = new URL(url).origin; } catch {}
  return `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}&size=128`; };
const favicon = url => `${chrome.runtime.getURL('/_favicon/')}?pageUrl=${encodeURIComponent(url)}&size=64`;
const iconFail = (url) => e => { const i = e.target; if (i.dataset.f) i.remove(); else { i.dataset.f = 1; i.src = favicon(url); } };
const normUrl = u => /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u;
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const isAI = e => AI_HOSTS.includes(host(e.url));
const curEngine = () => data.engines.find(e => e.name === data.engine) || data.engines[0];

/* ---------- appearance ---------- */
/* ---- theme: Night / Day / follow system, plus user colors ---- */
const PALETTES = {
  dark:  { bg: '#181b22', panel: '#20242d', text: '#efebe0', accent: '#f0c04f' },
  light: { bg: '#e3e4e8', panel: '#f2f3f5', text: '#181b22', accent: '#181b22' }   // graphite on light grey, no gold
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = c => { const [r, g, b] = hex(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
function themeVars(mode, custom = {}) {
  const p = { ...PALETTES[mode], ...custom }, lt = lum(p.bg) > .4;           // light backgrounds need stronger borders
  return { '--bg': p.bg, '--bg2': mix(p.bg, p.panel, .5), '--panel': p.panel, '--panel2': mix(p.panel, p.text, lt ? .06 : .05), '--line': mix(p.panel, p.text, lt ? .17 : .1),
           '--warm': mix(p.panel, p.accent, .08), '--text': p.text, '--dim': mix(p.text, p.bg, lt ? .35 : .45), '--gold': p.accent, '--gold2': p.accent,
           '--on-gold': lum(p.accent) > .45 ? '#16181d' : '#ffffff' };
}
function normalizeUi(u) {
  if (!['dark', 'light', 'system'].includes(u.theme)) u.theme = 'dark';
  const ok = c => /^#[0-9a-f]{6}$/i.test(c);
  const clean = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => k in PALETTES.dark && ok(v)));
  u.colors = { dark: clean(u.colors?.dark), light: clean(u.colors?.light) };
  return u;
}
const darkQuery = matchMedia('(prefers-color-scheme: light)');
const effectiveMode = () => data.ui.theme === 'system' ? (darkQuery.matches ? 'light' : 'dark') : data.ui.theme;
darkQuery.addEventListener('change', () => { if (data && data.ui.theme === 'system') { applyUI(); syncColorInputs(); } });
function applyTheme() {
  const mode = effectiveMode(), root = document.documentElement;
  root.dataset.theme = mode;
  const vars = Object.fromEntries(['dark', 'light'].map(m => [m, Object.keys(data.ui.colors[m]).length ? themeVars(m, data.ui.colors[m]) : {}]));
  for (const k of Object.keys(themeVars('dark'))) root.style.removeProperty(k);
  for (const [k, v] of Object.entries(vars[mode])) root.style.setProperty(k, v);
  try { localStorage.setItem('gd_theme', JSON.stringify({ theme: data.ui.theme, vars })); } catch {}
}

function applyUI() {
  applyTheme();
  const u = data.ui, s = document.documentElement.style;
  s.setProperty('--logo', u.logo + 'px');
  s.setProperty('--circle', u.circle + 'px');
  s.setProperty('--gx', u.gapX + 'px');
  s.setProperty('--gy', u.gapY + 'px');
  s.setProperty('--bgap', u.blockGap + 'px');
  const f = FONTS[u.font] || FONTS[DEFAULT_UI.font];
  s.setProperty('--ff', f.css); s.setProperty('--fw', u.fontWeight || 700);
  s.setProperty('--label', u.labelSize + 'px');
  s.setProperty('--width', u.fullWidth ? 'none' : u.width + 'px');
  s.setProperty('--cols', u.cols);
  const base = u.showCircle ? u.circle : u.logo;
  s.setProperty('--tw', Math.max(base + 20, u.labels ? 72 : 0) + 'px');
  document.body.classList.toggle('no-circle', !u.showCircle);
  document.body.classList.toggle('no-labels', !u.labels);
  document.body.classList.toggle('no-titles', !u.groupTitles);
  document.body.classList.toggle('light-circle', !!u.lightCircle);
  document.body.classList.toggle('no-clock', !u.showClock);
  document.body.classList.toggle('no-world', !u.showWorld);
}

/* ---------- search ---------- */
function renderEngines() {
  const box = $('#engines'); box.innerHTML = '';
  data.engines.forEach((e, i) => { if (i && isAI(e) && !isAI(data.engines[i - 1])) box.append(h('span', { class: 'sep' }));
    box.append(h('button', {
    type: 'button', class: e.name === data.engine ? 'active' : '',
    onclick: () => { data.engine = e.name; save(); renderEngines(); updateHint(); $('#q').focus(); }
  }, e.name)); });
}
function cycleEngine(dir) {
  const i = data.engines.findIndex(e => e.name === data.engine);
  data.engine = data.engines[(i + dir + data.engines.length) % data.engines.length].name;
  save(); renderEngines(); updateHint();
}
function updateHint() {
  $('#hint').textContent = isAI(curEngine())
    ? (pendingImage ? 'Image attached — it will be pasted into the chat.' : 'Your prompt will be typed into the chat (you must be logged in).')
    : '';
}
function setImage(file) {
  const r = new FileReader();
  r.onload = () => {
    pendingImage = r.result;
    $('#imgThumb').src = pendingImage; $('#imgChip').classList.add('on');
    if (!isAI(curEngine())) { const ai = data.engines.find(isAI); if (ai) { data.engine = ai.name; save(); renderEngines(); } }
    updateHint(); $('#q').focus();
  };
  r.readAsDataURL(file);
}
function clearImage() { pendingImage = null; $('#imgChip').classList.remove('on'); updateHint(); }
$('#imgClear').onclick = clearImage;
const imgOf = dt => [...(dt?.files || [])].find(f => f.type.startsWith('image/'));
document.addEventListener('paste', ev => { const f = imgOf(ev.clipboardData); if (f) { ev.preventDefault(); setImage(f); } });
const box = $('.box');
box.addEventListener('dragover', ev => { if (imgOf(ev.dataTransfer) || [...(ev.dataTransfer?.items || [])].some(i => i.type.startsWith('image/'))) ev.preventDefault(); });
box.addEventListener('drop', ev => { const f = imgOf(ev.dataTransfer); if (f) { ev.preventDefault(); setImage(f); } });

$('#searchForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const q = $('#q').value.trim(), e = curEngine();
  if (isAI(e)) {
    if (q || pendingImage)
      await chrome.storage.local.set({ pending: { text: q, image: pendingImage, host: host(e.url),
        ts: Date.now(), autoSend: data.aiAutoSend !== false } });
    location.href = e.url;
  } else {
    if (!q) return;
    if (pendingImage) { $('#hint').textContent = 'Images can only be sent to AI chats (Claude, ChatGPT, Gemini).'; return; }
    location.href = e.url.replace('%s', encodeURIComponent(q));
  }
});
$('#q').addEventListener('keydown', ev => {
  if (ev.key === 'Tab') { ev.preventDefault(); cycleEngine(ev.shiftKey ? -1 : 1); }
});

/* ---------- data helpers ---------- */
const findGroup = id => data.groups.find(g => g.id === id);

function moveLink(linkId, toGroupId, beforeId) {
  if (linkId === beforeId) return;
  let link;
  for (const g of data.groups) {
    const i = g.links.findIndex(l => l.id === linkId);
    if (i >= 0) { link = g.links.splice(i, 1)[0]; break; }
  }
  if (!link) return;
  const t = findGroup(toGroupId).links;
  const j = beforeId ? t.findIndex(l => l.id === beforeId) : -1;
  j >= 0 ? t.splice(j, 0, link) : t.push(link);
  save(); render();
}
function moveGroup(id, beforeId) {
  if (id === beforeId) return;
  const i = data.groups.findIndex(g => g.id === id);
  const [g] = data.groups.splice(i, 1);
  const j = beforeId ? data.groups.findIndex(x => x.id === beforeId) : -1;
  j >= 0 ? data.groups.splice(j, 0, g) : data.groups.push(g);
  save(); render();
}

// Reads the Most Visited list of the Chrome profile this extension runs in (only when the user clicks Import).
async function importTopSites() {
  if (!chrome.topSites) return 0;
  const sites = await chrome.topSites.get();
  const known = new Set(data.groups.flatMap(g => g.links.map(l => host(l.url))));
  const fresh = sites.filter(s => !known.has(host(s.url))).map(s => ({
    id: uid(), url: s.url,
    title: (s.title || host(s.url)).replace(/^\(\d+\)\s*/, '').split(/ [-|–—·] /)[0].slice(0, 22)
  }));
  if (fresh.length) {
    let g = data.groups.find(g => g.title === 'Imported');
    if (!g) data.groups.push(g = { id: uid(), title: 'Imported', links: [] });
    g.links.push(...fresh);
  }
  save(); render();
  return fresh.length;
}
const reportImport = n => alert(n ? `Imported ${n} site(s) into the "Imported" group.` : 'Nothing new to import.');

/* ---------- rendering ---------- */
function iconEl(l) {
  const letter = h('span', {}, (l.title[0] || '?').toUpperCase());
  const img = h('img', { alt: '', draggable: false });
  const srcs = [l.icon, gfavicon(l.url), favicon(l.url)].filter(Boolean);
  let i = 0;
  const next = () => { if (i >= srcs.length) { img.remove(); return; } img.src = srcs[i++]; };
  img.addEventListener('load', () => {
    // Google answers with a blurry 16px globe when it has nothing: skip it and try Chrome's own cache
    if (srcs[i - 1]?.startsWith('https://t1.gstatic.com') && img.naturalWidth <= 16 && i < srcs.length) return next();
    letter.remove();
  });
  img.addEventListener('error', next);
  next();
  return h('div', { class: 'icon' }, letter, img);
}

function tile(g, l) {
  const a = h('a', { class: 'tile', href: l.url, draggable: true, 'data-id': l.id },
    iconEl(l),
    h('span', { class: 'name', title: l.url }, l.title),
    h('button', { class: 'tbtn edit', type: 'button', title: 'Edit',
      onclick: e => { e.preventDefault(); e.stopPropagation(); openLinkDlg(g.id, l.id); } }, '✎'),
    h('button', { class: 'tbtn del', type: 'button', title: 'Delete',
      onclick: e => { e.preventDefault(); e.stopPropagation(); g.links = g.links.filter(x => x.id !== l.id); save(); render(); } }, '×'));
  a.addEventListener('click', e => { if (editing && !e.target.closest('.tbtn')) e.preventDefault(); });
  a.addEventListener('dragstart', e => {
    drag = { type: 'link', id: l.id };
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l.url);
    setTimeout(() => a.classList.add('dragging'));
  });
  a.addEventListener('dragend', () => { drag = null; render(); });
  a.addEventListener('dragover', e => {
    if (drag?.type !== 'link') return;
    e.preventDefault(); e.stopPropagation(); a.classList.add('over');
  });
  a.addEventListener('dragleave', () => a.classList.remove('over'));
  a.addEventListener('drop', e => {
    if (drag?.type !== 'link') return;
    e.preventDefault(); e.stopPropagation(); moveLink(drag.id, g.id, l.id);
  });
  return a;
}

function groupEl(g) {
  const grid = h('div', { class: 'grid' }, g.links.map(l => tile(g, l)),
    h('a', { class: 'tile add', href: '#', onclick: e => { e.preventDefault(); openLinkDlg(g.id); } },
      h('div', { class: 'icon' }, '+'), h('span', { class: 'name' }, 'Add')));

  const handle = h('span', { class: 'handle', draggable: true, title: 'Drag to reorder groups' }, '⠿');
  const cols = data.ui.cols, span = Math.min(g.span || 1, cols);
  const sec = h('section', { class: 'group', 'data-id': g.id, style: `grid-column:span ${span}` },
    h('h2', {}, handle, h('span', { class: 'title' }, g.title), h('span', { class: 'count' }, String(g.links.length)), h('span', { class: 'sp' }),
      h('button', { class: 'gbtn ghost', type: 'button', title: 'Group width: click to cycle',
        onclick: () => { g.span = span >= cols ? 1 : span + 1; save(); render(); } }, span >= cols ? 'full width' : `width ${span}/${cols}`),
      h('button', { class: 'gbtn ghost', type: 'button', onclick: () => {
        const t = prompt('Group name', g.title); if (t?.trim()) { g.title = t.trim(); save(); render(); } } }, 'rename'),
      h('button', { class: 'gbtn ghost', type: 'button', onclick: () => {
        if (!g.links.length || confirm(`Delete group "${g.title}" and its ${g.links.length} link(s)?`)) {
          data.groups = data.groups.filter(x => x !== g); save(); render(); } } }, 'delete')),
    grid);

  // dragging a link over a group (also empty ones) -> append to the end
  sec.addEventListener('dragover', e => {
    if (drag?.type === 'link') { e.preventDefault(); sec.classList.add('linkover'); }
    else if (drag?.type === 'group' && drag.id !== g.id) { e.preventDefault(); sec.classList.add('gover'); }
  });
  sec.addEventListener('dragleave', e => {
    if (!sec.contains(e.relatedTarget)) sec.classList.remove('linkover', 'gover');
  });
  sec.addEventListener('drop', e => {
    if (drag?.type === 'link') { e.preventDefault(); moveLink(drag.id, g.id, null); }
    else if (drag?.type === 'group') { e.preventDefault(); moveGroup(drag.id, g.id); }
  });
  handle.addEventListener('dragstart', e => {
    drag = { type: 'group', id: g.id };
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', g.title);
    e.dataTransfer.setDragImage(sec, 20, 10);
  });
  handle.addEventListener('dragend', () => { drag = null; render(); });
  return sec;
}

function render() {
  document.body.classList.toggle('editing', editing);
  $('#editBtn').textContent = editing ? '✓ Done' : '✎ Edit';
  $('#addGroup').hidden = !editing;
  const root = $('#groups'); root.innerHTML = '';
  data.groups.forEach(g => root.append(groupEl(g)));
}
$('#endZone').addEventListener('dragover', e => { if (drag?.type === 'group') e.preventDefault(); });
$('#endZone').addEventListener('drop', e => { if (drag?.type === 'group') { e.preventDefault(); moveGroup(drag.id, null); } });

/* ---------- dialogs ---------- */
let dlgCtx = null, dlgIcon = null;
function showIconPrev() { const p = $('#lIconPrev'); p.classList.toggle('on', !!dlgIcon); if (dlgIcon) p.src = dlgIcon; }
function openLinkDlg(groupId, linkId) {
  const l = linkId ? findGroup(groupId).links.find(x => x.id === linkId) : null;
  dlgCtx = { groupId, linkId };
  $('#linkDlgTitle').textContent = l ? 'Edit link' : 'New link';
  $('#lTitle').value = l?.title || ''; $('#lUrl').value = l?.url || '';
  dlgIcon = l?.icon || null; $('#lIcon').value = ''; showIconPrev();
  $('#linkDlg').showModal(); $('#lUrl').focus();
}
$('#linkForm').addEventListener('submit', e => {
  if (e.submitter && e.submitter.value !== 'ok') return;
  const g = findGroup(dlgCtx.groupId);
  const title = $('#lTitle').value.trim(), url = normUrl($('#lUrl').value.trim());
  if (dlgCtx.linkId) { const l = g.links.find(x => x.id === dlgCtx.linkId); Object.assign(l, { title, url }); if (dlgIcon) l.icon = dlgIcon; else delete l.icon; }
  else g.links.push({ id: uid(), title, url, ...(dlgIcon ? { icon: dlgIcon } : {}) });
  save(); render();
});

$('#lIcon').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const k = Math.min(128 / img.width, 128 / img.height), w = img.width * k, hh = img.height * k;
    c.getContext('2d').drawImage(img, (128 - w) / 2, (128 - hh) / 2, w, hh);
    dlgIcon = c.toDataURL('image/png'); showIconPrev();
  };
  img.src = URL.createObjectURL(f);
});
$('#lIconClear').onclick = () => { dlgIcon = null; $('#lIcon').value = ''; showIconPrev(); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close('cancel'));
$('#addGroup').onclick = () => {
  const t = prompt('New group name'); if (!t?.trim()) return;
  data.groups.push({ id: uid(), title: t.trim(), links: [] }); save(); render();
};
$('#editBtn').onclick = () => { editing = !editing; render(); };

/* settings */
const SLIDERS = { logo: 'px', circle: 'px', gapX: 'px', gapY: 'px', blockGap: 'px', labelSize: 'px', width: 'px', cols: '' };
const CHECKS = { fullWidth: 'c_fullWidth', showCircle: 'c_showCircle', lightCircle: 'c_lightCircle', showClock: 'c_showClock', showWorld: 'c_showWorld', labels: 'c_labels', groupTitles: 'c_groupTitles' };
let uiSnapshot;
function syncSettingsControls() {
  for (const k of Object.keys(SLIDERS)) { $('#s_' + k).value = data.ui[k]; $('#o_' + k).textContent = data.ui[k] + SLIDERS[k]; }
  for (const [k, id] of Object.entries(CHECKS)) $('#' + id).checked = data.ui[k];
  $('#c_autoSend').checked = data.aiAutoSend !== false;
  $('#s_font').value = data.ui.font; $('#s_fontWeight').value = data.ui.fontWeight;
  $('#s_theme').value = data.ui.theme; syncColorInputs();
}
const COLOR_KEYS = ['accent', 'bg', 'panel', 'text'];
function syncColorInputs() {
  const mode = effectiveMode(), p = { ...PALETTES[mode], ...data.ui.colors[mode] };
  for (const k of COLOR_KEYS) $('#k_' + k).value = p[k];
  $('#colorsHead').textContent = `Colors — ${mode === 'dark' ? 'Night' : 'Day'} theme`;
}
for (const k of COLOR_KEYS) $('#k_' + k).addEventListener('input', e => {
  const m = effectiveMode(), c = data.ui.colors;
  data.ui.colors = { ...c, [m]: { ...c[m], [k]: e.target.value } }; applyUI();
});
$('#s_theme').addEventListener('change', e => { data.ui.theme = e.target.value; applyUI(); syncColorInputs(); });
$('#resetColors').onclick = () => { data.ui.colors = { dark: {}, light: {} }; applyUI(); syncColorInputs(); };
for (const k of Object.keys(SLIDERS)) $('#s_' + k).addEventListener('input', e => {
  data.ui[k] = +e.target.value; $('#o_' + k).textContent = e.target.value + SLIDERS[k]; applyUI();
});
for (const [k, id] of Object.entries(CHECKS)) $('#' + id).addEventListener('change', e => {
  data.ui[k] = e.target.checked; applyUI();
});
const fontOpt = id => h('option', { value: id, style: `font-family:${FONTS[id].css}` }, FONTS[id].label);
$('#s_font').append(
  h('optgroup', { label: 'Bundled' }, Object.keys(FONTS).filter(id => FONTS[id].bundled).map(fontOpt)),
  h('optgroup', { label: 'System (if installed)' }, Object.keys(FONTS).filter(id => !FONTS[id].bundled).map(fontOpt)));
$('#s_fontWeight').append(...WEIGHTS.map(([v, n]) => h('option', { value: v }, `${n} (${v})`)));
$('#s_font').addEventListener('change', e => { data.ui.font = e.target.value; applyUI(); });
$('#s_fontWeight').addEventListener('change', e => { data.ui.fontWeight = +e.target.value; applyUI(); });
$('#c_autoSend').addEventListener('change', e => { data.aiAutoSend = e.target.checked; });
$('#resetUi').onclick = () => { data.ui = { ...DEFAULT_UI, theme: data.ui.theme, colors: data.ui.colors }; syncSettingsControls(); applyUI(); };

function showTab(t) {
  $$('#settingsTabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  $$('.spanel').forEach(p => p.hidden = p.dataset.panel !== t);
}
$$('#settingsTabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
$('#editCities').onclick = () => $('#worldEdit').click();
$('#settingsBtn').onclick = () => {
  uiSnapshot = structuredClone(data.ui);
  showTab('look');
  $('#settingsDlg').returnValue = '';
  syncSettingsControls();
  $('#enginesText').value = data.engines.map(e => `${e.name} | ${e.url}`).join('\n');
  $('#settingsDlg').showModal();
};
$('#settingsForm').addEventListener('submit', e => {
  if (e.submitter && e.submitter.value !== 'ok') return;
  const list = $('#enginesText').value.split('\n').map(s => s.split('|').map(x => x.trim()))
    .filter(p => p.length >= 2 && p[0] && (p[1].includes('%s') || AI_HOSTS.includes(host(p[1])))).map(([name, ...u]) => ({ name, url: u.join('|') }));
  if (list.length) { data.engines = list; if (!list.some(x => x.name === data.engine)) data.engine = list[0].name; }
  save(); renderEngines();
});
$('#settingsDlg').addEventListener('close', () => { if ($('#settingsDlg').returnValue !== 'ok') { data.ui = uiSnapshot; applyUI(); syncSettingsControls(); } });
$('#topSitesBtn').onclick = () => importTopSites().then(reportImport);
$('#exportBtn').onclick = () => {
  h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: 'gold-dial-backup.json' }).click();
};
$('#importBtn').onclick = () => $('#importFile').click();

/* ---- import from a file: own backup (replace) or any bookmarks / speed dial export (merge) ---- */
function extractFromJson(root) {
  const out = [];
  (function walk(node, group) {
    if (Array.isArray(node)) return node.forEach(n => walk(n, group));
    if (!node || typeof node !== 'object') return;
    const url = [node.url, node.href, node.uri].find(v => typeof v === 'string');
    const title = [node.title, node.name, node.label].find(v => typeof v === 'string');
    if (url && /^https?:\/\//i.test(url) && !url.includes('%s')) out.push({ group, title: title || host(url), url });
    const g = !url && title ? title : group;
    for (const v of Object.values(node)) if (v && typeof v === 'object') walk(v, g);
  })(root, 'Imported');
  return out;
}
function extractFromHtml(text) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return [...doc.querySelectorAll('a[href]')].filter(a => /^https?:\/\//i.test(a.getAttribute('href'))).map(a => {
    const dl = a.closest('dl'), h3 = dl?.previousElementSibling;
    const group = h3?.tagName === 'H3' ? h3.textContent.trim() : 'Imported';
    return { group: group || 'Imported', title: a.textContent.trim() || host(a.href), url: a.getAttribute('href') };
  });
}
function mergeImported(items) {
  const norm = u => u.replace(/#.*$/, '').replace(/\/$/, '').toLowerCase();
  const seen = new Set(data.groups.flatMap(g => g.links.map(l => norm(l.url))));
  let n = 0;
  for (const it of items) {
    if (seen.has(norm(it.url))) continue;
    seen.add(norm(it.url));
    let g = data.groups.find(x => x.title.toLowerCase() === it.group.toLowerCase());
    if (!g) data.groups.push(g = { id: uid(), title: it.group.slice(0, 40), links: [] });
    g.links.push({ id: uid(), title: it.title.replace(/^\(\d+\)\s*/, '').slice(0, 40), url: it.url });
    n++;
  }
  save(); render();
  return n;
}
$('#importFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const text = await f.text();
    const isHtml = /\.html?$/i.test(f.name) || /^\s*</.test(text);
    if (!isHtml) {
      const d = JSON.parse(text);
      if (Array.isArray(d.groups) && Array.isArray(d.engines) && d.groups.every(g => Array.isArray(g.links))) {
        if (!confirm('This is a Gold Dial backup. Replace everything with it?')) return;
        data = d; data.ui = normalizeUi({ ...DEFAULT_UI, ...(d.ui || {}) }); data.topSitesAsked = true;
        await save(); applyUI(); renderEngines(); render(); $('#importBar').hidden = true; $('#settingsDlg').close('ok');
        return;
      }
      var n = mergeImported(extractFromJson(d));
    } else n = mergeImported(extractFromHtml(text));
    data.topSitesAsked = true; save(); $('#importBar').hidden = true; $('#settingsDlg').close('ok');
    alert(n ? `Imported ${n} link(s).` : 'No new links found in that file.');
  } catch { alert('Could not read that file.'); }
};

const hm = (d, tz) => {
  for (const zone of tz === 'Europe/Kyiv' ? ['Europe/Kyiv', 'Europe/Kiev'] : [tz]) {   // older Chrome only knows the old spelling
    try { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, ...(zone ? { timeZone: zone } : {}) }); } catch {}
  }
  return '--:--';
};
function tick() {
  if (!data) return;
  const d = new Date();
  $('#time').textContent = hm(d);
  $('#date').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const w = $('#worldList'); w.innerHTML = '';
  for (const c of data.world) w.append(h('div', { class: 'wr' }, h('span', { class: 'l' }, c.label), h('span', { class: 't' }, hm(d, c.tz))));
}
setInterval(tick, 10000);

/* ---- world clock editor ---- */
const CITIES = [['Honolulu','Pacific/Honolulu'],['Anchorage','America/Anchorage'],['Los Angeles','America/Los_Angeles'],['San Francisco','America/Los_Angeles'],['Denver','America/Denver'],
  ['Chicago','America/Chicago'],['New York','America/New_York'],['Toronto','America/Toronto'],['Mexico City','America/Mexico_City'],['Sao Paulo','America/Sao_Paulo'],
  ['Reykjavik','Atlantic/Reykjavik'],['London','Europe/London'],['Dublin','Europe/Dublin'],['Lisbon','Europe/Lisbon'],['Madrid','Europe/Madrid'],['Paris','Europe/Paris'],
  ['Berlin','Europe/Berlin'],['Rome','Europe/Rome'],['Ljubljana','Europe/Ljubljana'],['Warsaw','Europe/Warsaw'],['Athens','Europe/Athens'],['Kyiv','Europe/Kyiv'],
  ['Istanbul','Europe/Istanbul'],['Moscow','Europe/Moscow'],['Tel Aviv','Asia/Jerusalem'],['Cairo','Africa/Cairo'],['Nairobi','Africa/Nairobi'],['Lagos','Africa/Lagos'],
  ['Johannesburg','Africa/Johannesburg'],['Dubai','Asia/Dubai'],['Tehran','Asia/Tehran'],['Karachi','Asia/Karachi'],['Mumbai','Asia/Kolkata'],['Dhaka','Asia/Dhaka'],
  ['Bangkok','Asia/Bangkok'],['Singapore','Asia/Singapore'],['Hong Kong','Asia/Hong_Kong'],['Shanghai','Asia/Shanghai'],['Seoul','Asia/Seoul'],['Tokyo','Asia/Tokyo'],
  ['Sydney','Australia/Sydney'],['Auckland','Pacific/Auckland']];
const MAX_CITIES = 6;
const validTz = tz => { try { new Intl.DateTimeFormat('en-GB', { timeZone: tz }); return true; } catch { return false; } };
function wRow(label = '', tz = '') {
  const l = h('input', { class: 'wl', placeholder: 'City', value: label });
  const z = h('input', { class: 'wz', placeholder: 'Time zone, e.g. Asia/Tokyo', list: 'tzList', value: tz });
  z.addEventListener('change', () => {                       // fill the city name from the zone when it is empty
    if (!l.value.trim() && z.value.includes('/')) l.value = z.value.split('/').pop().replace(/_/g, ' ');
  });
  return h('div', { class: 'wrow' }, l, z, h('button', { type: 'button', title: 'Remove', onclick: e => { e.currentTarget.parentElement.remove(); syncPreset(); } }, '×'));
}
function syncPreset() {
  const full = $$('#wRows .wrow').length >= MAX_CITIES;
  $('#wPreset').disabled = full;
  $('#wPreset').options[0].textContent = full ? `Maximum ${MAX_CITIES} cities` : 'Add a city…';
}
$('#worldEdit').onclick = () => {
  const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : CITIES.map(c => c[1]);
  $('#tzList').replaceChildren(...zones.map(z => h('option', { value: z })));
  $('#wRows').replaceChildren(...data.world.map(w => wRow(w.label, w.tz)));
  $('#wPreset').replaceChildren(h('option', { value: '' }, 'Add a city…'), h('option', { value: '*' }, 'Custom (enter a time zone)'),
    ...CITIES.map((c, i) => h('option', { value: String(i) }, c[0])));
  syncPreset();
  $('#worldDlg').showModal();
};
$('#wPreset').onchange = e => {
  const v = e.target.value; e.target.value = '';
  if (!v || $$('#wRows .wrow').length >= MAX_CITIES) return;
  const row = v === '*' ? wRow() : wRow(...CITIES[+v]);
  $('#wRows').append(row); syncPreset(); row.querySelector('input').focus();
};
$('#wReset').onclick = () => { $('#wRows').replaceChildren(...DEFAULTS.world.map(w => wRow(w.label, w.tz))); syncPreset(); };
$('#worldDlg').addEventListener('close', () => {
  if ($('#worldDlg').returnValue !== 'ok') return;
  data.world = $$('#wRows .wrow').map(r => [r.querySelector('.wl').value.trim(), r.querySelector('.wz').value.trim()])
    .filter(([label, tz]) => tz && validTz(tz)).map(([label, tz]) => ({ label: label || tz.split('/').pop().replace(/_/g, ' '), tz })).slice(0, MAX_CITIES);
  save(); tick();
});

function setupImportBar() {
  const bar = $('#importBar');
  if (data.topSitesAsked) return;
  bar.hidden = false;
  const done = () => { data.topSitesAsked = true; save(); bar.hidden = true; };
  $('#ibYes').onclick = async () => { const n = await importTopSites(); done(); reportImport(n); };
  $('#ibFile').onclick = () => $('#importFile').click();
  $('#ibNo').onclick = done;
}
load().then(() => { applyUI(); renderEngines(); render(); updateHint(); setupImportBar(); tick(); });
