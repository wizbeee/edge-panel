let cfg = {};
let layout = { pages: [] };
let page = 0;
let cols = 1;
let curSize = 320;
let timers = [];

const NOTE_COLORS = ['amber', 'blue', 'green', 'pink'];

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
function uid() { return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function registerTimer(id) { timers.push(id); }
function clearTimers() { timers.forEach((t) => clearInterval(t)); timers = []; }

/* ---------- icons ---------- */
const ICONS = {
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 3l2.5 5.2 5.5.8-4 3.9 1 5.6L12 16l-5 2.5 1-5.6-4-3.9 5.5-.8z"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><polygon points="18 5 9 12 18 19" fill="currentColor"/><line x1="6" y1="5" x2="6" y2="19"/></svg>',
  play: '<svg viewBox="0 0 24 24"><polygon points="7 4 19 12 7 20" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24"><polygon points="6 5 15 12 6 19" fill="currentColor"/><line x1="18" y1="5" x2="18" y2="19"/></svg>',
  macro: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><polyline points="20 4 20 11 13 11"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>',
  timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 13V9M9 2h6"/></svg>',
  hourglass: '<svg viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M7 10l-3 3 3 3M4 13h12M17 14l3-3-3-3M20 11H8"/></svg>',
  quote: '<svg viewBox="0 0 24 24"><path d="M7 6H4v6h3l-1 5 3-5V6zm9 0h-3v6h3l-1 5 3-5V6z" fill="currentColor" stroke="none"/></svg>',
  dropper: '<svg viewBox="0 0 24 24"><path d="M19 3a2.8 2.8 0 0 0-4 0l-1.5 1.5-1-1-2 2 1 1L4 14v3h3l7-7.5 1 1 2-2-1-1L20.5 7A2.8 2.8 0 0 0 19 3z"/></svg>',
  battery: '<svg viewBox="0 0 24 24"><rect x="2" y="8" width="18" height="9" rx="2"/><line x1="22" y1="11" x2="22" y2="14"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20l-1.4-1.3C5.4 14 3 11.6 3 8.6 3 6.1 4.9 4.2 7.4 4.2c1.5 0 2.9.7 3.6 1.9.7-1.2 2.1-1.9 3.6-1.9C17.1 4.2 19 6.1 19 8.6c0 3-2.4 5.4-7.6 10.1z" fill="currentColor" stroke="none"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24"><path d="M12 3l1.7 4.8L18.5 9l-4.8 1.2L12 15l-1.7-4.8L5.5 9l4.8-1.2z" fill="currentColor" stroke="none"/></svg>',
  checklist: '<svg viewBox="0 0 24 24"><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/></svg>',
  habit: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 17h.01M12 17h.01"/></svg>',
  kanban: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="14" rx="1"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.3-9C1.3 9 2.8 5.5 6.2 5.5c2 0 3.1 1.2 3.8 2.2.7-1 1.8-2.2 3.8-2.2 3.4 0 4.9 3.5 3.5 6.5C19 16.4 12 21 12 21z"/></svg>',
  thumbsup: '<svg viewBox="0 0 24 24"><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM7 11l4.2-8.4A1.5 1.5 0 0 1 14 3.3L13 9h5.6a2 2 0 0 1 2 2.4l-1.4 6a2 2 0 0 1-2 1.6H7"/></svg>',
  checklist: '<svg viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/></svg>',
  habit: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18"/><path d="M8 15l2.2 2.2L15 12.5"/></svg>',
  kanban: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M4 4h16v11l-5 5H4z"/><path d="M20 15h-5v5"/></svg>',
  calc: '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="8" y2="12"/><line x1="12" y1="12" x2="12" y2="12"/><line x1="16" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="8" y2="16"/></svg>',
  timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 13V9M9 2h6"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.2" rx="1"/></svg>',
  sliders: '<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2.3"/><line x1="4" y1="13" x2="20" y2="13"/><circle cx="15" cy="13" r="2.3"/><line x1="4" y1="19" x2="20" y2="19"/><circle cx="8" cy="19" r="2.3"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4h13l-2 4 2 4H5"/></svg>',
  period: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v16"/><rect x="10" y="12" width="8" height="3" rx="0.5" fill="currentColor" stroke="none" opacity="0.55"/></svg>',
  bellring: '<svg viewBox="0 0 24 24"><path d="M17 8a5 5 0 0 0-10 0c0 6-2.5 8-2.5 8h15S17 14 17 8"/><path d="M10.4 20a2 2 0 0 0 3.2 0"/><path d="M19.5 5a6 6 0 0 1 1.6 3.2M4.5 5A6 6 0 0 0 2.9 8.2"/></svg>',
  air: '<svg viewBox="0 0 24 24"><path d="M3 8h10a2.5 2.5 0 1 0-2.5-2.5M3 12h13a2.5 2.5 0 1 1-2.5 2.5M3 16h7a2 2 0 1 1-2 2"/></svg>',
  fx: '<svg viewBox="0 0 24 24"><polyline points="17 4 20 7 17 10"/><path d="M4 7h16"/><polyline points="7 20 4 17 7 14"/><path d="M20 17H4"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="16 7 21 7 21 12"/></svg>',
  meal: '<svg viewBox="0 0 24 24"><path d="M7 2v20M4.5 2v5a2.5 2.5 0 0 0 5 0V2"/><path d="M16 22V12c-1.6 0-2.7-2-2.7-5S14.4 2 16 2"/></svg>',
  cpu: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.5" fill="currentColor" stroke="none"/><path d="M10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3"/></svg>',
  wifi: '<svg viewBox="0 0 24 24"><path d="M2 8.5a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 15.5a6 6 0 0 1 8 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/></svg>',
  disk: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><path d="M16.8 16.8l2 2"/></svg>',
  qr: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><path d="M14 14h3v3M20 14v.01M14 20h.01M17 20h.01M20 17v4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18"/></svg>',
  file: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',
  back: '<svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>'
};

/* ---------- init ---------- */
let PIN = null; // set when this window is a single pinned-widget desktop window
document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('pin');
  if (id) initPin(id); else init();
});

async function init() {
  try { cfg = await window.edgeAPI.getState(); }
  catch (e) { cfg = { edge: 'right', size: 320, opacity: 1, theme: 'dark', accent: '#6366f1', navStyle: 'both', triggers: { hover: true, handle: true }, handleOffset: 0.5, handleLength: 72, handleThickness: 6 }; }
  try { layout = await window.edgeAPI.getLayout(); } catch (e) { layout = { pages: [{ id: 'p1', widgets: [] }] }; }
  if (!layout || !Array.isArray(layout.pages) || !layout.pages.length) layout = { pages: [{ id: 'p1', widgets: [] }] };

  curSize = cfg.size;
  document.body.dataset.edge = cfg.edge;
  document.body.dataset.nav = cfg.navStyle || 'both';
  applyTheme(cfg.theme, cfg.accent);
  applyWidgetOpacity(cfg.widgetOpacity);
  applyPanelOpacity(cfg.opacity);
  applyFontScale();

  document.getElementById('add-widget').onclick = () => buildPalette();
  document.getElementById('open-settings').onclick = buildSettings;
  document.getElementById('prev').onclick = () => gotoPage(page - 1, true);
  document.getElementById('next').onclick = () => gotoPage(page + 1, true);

  buildPages();
  renderFavorites();
  setupGrip();
  window.addEventListener('resize', relayout);
  window.edgeAPI.onState(onState);
}

async function initPin(id) {
  try { cfg = await window.edgeAPI.getState(); } catch (e) { cfg = { theme: 'dark', accent: '#6366f1' }; }
  applyTheme(cfg.theme, cfg.accent);
  applyWidgetOpacity(cfg.widgetOpacity);
  applyFontScale();
  document.documentElement.style.setProperty('--panel-alpha', '100%');
  const pin = await window.edgeAPI.pinGet(id);
  if (!pin || !pin.w) { document.body.innerHTML = '<p class="w-stub" style="padding:14px">위젯을 찾을 수 없습니다.</p>'; return; }
  PIN = { id: id, w: pin.w };
  const def = WIDGETS[pin.w.type] || WIDGETS.unknown;
  document.body.classList.add('pin-mode');
  document.body.innerHTML =
    '<div id="pin-bar"><span id="pin-title">' + def.name + '</span><button id="pin-close" title="고정 해제">×</button></div>' +
    '<div id="pin-body"></div>';
  const container = document.getElementById('pin-body');
  try { def.render(container, pin.w); } catch (e) { container.textContent = '오류'; }
  document.getElementById('pin-close').onclick = () => window.edgeAPI.pinRemove(id);
}

function onState(s) {
  document.body.dataset.edge = s.edge;
  curSize = s.size;
  relayout();
}

const THEMES = {
  dark:     { base: 'dark',  vars: { bg: '#15171c', surface: '#1e2128', surface2: '#262a32', text: '#e8eaed', muted: '#9aa0aa', border: 'rgba(255,255,255,0.09)', hover: 'rgba(255,255,255,0.06)', accent: '#6366f1' } },
  light:    { base: 'light', vars: { bg: '#f3f4f6', surface: '#ffffff', surface2: '#eceef1', text: '#1f2329', muted: '#6b7280', border: 'rgba(0,0,0,0.10)', hover: 'rgba(0,0,0,0.04)', accent: '#6366f1' } },
  rose:     { base: 'light', vars: { bg: '#fff1f2', surface: '#ffffff', surface2: '#ffe4e6', text: '#1f2937', muted: '#a8838b', border: '#fecdd3', hover: 'rgba(0,0,0,0.04)', accent: '#f43f5e' } },
  aurora:   { base: 'dark',  vars: { bg: '#0f0b1e', surface: '#1b1330', surface2: '#251a42', text: '#e2e8f0', muted: '#9a8cc4', border: 'rgba(139,92,246,0.24)', hover: 'rgba(255,255,255,0.06)', accent: '#8b5cf6' } },
  flatmono: { base: 'light', vars: { bg: '#fafafa', surface: '#ffffff', surface2: '#f0f0f0', text: '#18181b', muted: '#71717a', border: '#d4d4d8', hover: 'rgba(0,0,0,0.04)', accent: '#3f3f46' } },
  ocean:    { base: 'light', vars: { bg: '#f0f9ff', surface: '#ffffff', surface2: '#e0f2fe', text: '#1f2937', muted: '#6b8a9c', border: '#bae6fd', hover: 'rgba(0,0,0,0.04)', accent: '#0284c7' } },
  forest:   { base: 'light', vars: { bg: '#f0fdf4', surface: '#ffffff', surface2: '#dcfce7', text: '#14532d', muted: '#5f8b6f', border: '#bbf7d0', hover: 'rgba(0,0,0,0.04)', accent: '#16a34a' } },
  amber:    { base: 'light', vars: { bg: '#fffbeb', surface: '#ffffff', surface2: '#fef3c7', text: '#1f2937', muted: '#a08a5f', border: '#fde68a', hover: 'rgba(0,0,0,0.04)', accent: '#d97706' } },
  midnight: { base: 'dark',  vars: { bg: '#020617', surface: '#0f172a', surface2: '#1e293b', text: '#e2e8f0', muted: '#94a3b8', border: '#1e293b', hover: 'rgba(255,255,255,0.06)', accent: '#38bdf8' } },
  cyber:    { base: 'dark',  vars: { bg: '#0a0a0a', surface: '#141414', surface2: '#1c1c1c', text: '#e4e4e7', muted: '#8a8a8a', border: 'rgba(34,211,238,0.20)', hover: 'rgba(255,255,255,0.05)', accent: '#22d3ee' } },
  sunset:   { base: 'dark',  vars: { bg: '#1e1316', surface: '#2b1c20', surface2: '#38242a', text: '#f5e6e6', muted: '#c2a0a0', border: 'rgba(255,255,255,0.09)', hover: 'rgba(255,255,255,0.06)', accent: '#fb7185' } },
  graphite: { base: 'dark',  vars: { bg: '#161616', surface: '#202020', surface2: '#2a2a2a', text: '#ededed', muted: '#9a9a9a', border: 'rgba(255,255,255,0.10)', hover: 'rgba(255,255,255,0.06)', accent: '#a3a3a3' } },
  paper:    { base: 'light', vars: { bg: '#f5f1e8', surface: '#fffdf8', surface2: '#efe9da', text: '#3a3531', muted: '#8a8276', border: 'rgba(0,0,0,0.10)', hover: 'rgba(0,0,0,0.04)', accent: '#c2683f' } }
};

const THEME_RADIUS = { dark: 14, light: 12, rose: 10, aurora: 16, flatmono: 4, ocean: 14, forest: 20, amber: 12, midnight: 8, cyber: 2, sunset: 14, graphite: 8, paper: 12 };

function applyTheme(theme, accent) {
  let name = theme || 'dark';
  if (name === 'auto') name = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const p = THEMES[name] || THEMES.dark;
  document.body.dataset.theme = p.base;
  const s = document.body.style, v = p.vars;
  s.setProperty('--bg', v.bg); s.setProperty('--surface', v.surface); s.setProperty('--surface-2', v.surface2);
  s.setProperty('--text', v.text); s.setProperty('--muted', v.muted);
  s.setProperty('--border', v.border); s.setProperty('--hover', v.hover);
  s.setProperty('--wradius', (THEME_RADIUS[name] || 14) + 'px');
  document.documentElement.style.setProperty('--accent', accent || v.accent);
}

function applyWidgetOpacity(v) {
  const pct = Math.round((v != null ? v : 1) * 100);
  document.documentElement.style.setProperty('--card-alpha', pct + '%');
}

function applyPanelOpacity(v) {
  const pct = Math.round((v != null ? v : 1) * 100);
  document.documentElement.style.setProperty('--panel-alpha', pct + '%');
}

/* ---------- pages ---------- */
function saveLayout() {
  if (PIN) { window.edgeAPI.pinSave(PIN.id, PIN.w); return; } // pinned single-widget window
  window.edgeAPI.setLayout(layout);
}

function buildPages() {
  clearTimers();
  const track = document.getElementById('track');
  track.innerHTML = '';
  layout.pages.forEach((pg) => {
    const pageEl = el('div', 'page');
    pg.widgets.forEach((w) => pageEl.appendChild(renderWidget(w, pg)));
    if (!pg.widgets.length) {
      const empty = el('div', 'page-empty');
      const hint = el('p', 'w-stub');
      hint.innerHTML = '빈 페이지예요.<br>상단 위젯 버튼(⊞)으로 추가하세요.';
      empty.appendChild(hint);
      if (layout.pages.length > 1) {
        const delBtn = el('button', 'mini-btn');
        delBtn.textContent = '이 페이지 삭제';
        delBtn.onclick = () => deletePageById(pg.id);
        empty.appendChild(delBtn);
      }
      pageEl.appendChild(empty);
    }
    track.appendChild(pageEl);
  });
  buildDots();
  relayout();
}

function buildDots() {
  const dots = document.getElementById('dots');
  dots.innerHTML = '';
  layout.pages.forEach((_, i) => {
    const d = el('span', 'pdot' + (i === page ? ' on' : ''));
    d.onclick = () => gotoPage(i, true);
    dots.appendChild(d);
  });
  const add = el('button', 'pdot-add');
  add.textContent = '+';
  add.title = '페이지 추가';
  add.onclick = () => { layout.pages.push({ id: uid(), widgets: [] }); saveLayout(); buildPages(); gotoPage(layout.pages.length - 1, true); };
  dots.appendChild(add);
}

function computeCols() {
  // one page fills the panel; widgets inside flow into a responsive grid (see .page CSS),
  // so wide top/bottom panels show several widgets per row instead of one stretched column.
  cols = 1;
  const base = (cfg.pageWidth && cfg.pageWidth > 0) ? cfg.pageWidth : 360;
  document.documentElement.style.setProperty('--page-base', base + 'px');
}

function maxScroll() { return Math.max(0, layout.pages.length - cols); }

function applyTransform(animate) {
  const track = document.getElementById('track');
  if (!animate) track.style.transition = 'none';
  track.style.transform = 'translateX(-' + (page * (100 / cols)) + '%)';
  if (!animate) requestAnimationFrame(() => { track.style.transition = ''; });
}

function gotoPage(i, animate) {
  page = Math.max(0, Math.min(i, maxScroll()));
  applyTransform(animate);
  updateDots();
}

function updateDots() {
  document.querySelectorAll('#dots .pdot').forEach((d, i) => d.classList.toggle('on', i >= page && i < page + cols));
}

function updatePagerVisibility() {
  document.getElementById('pager').style.display = 'flex'; // always shown so the ＋ page button is reachable
  const need = maxScroll() > 0;
  document.getElementById('prev').style.visibility = need ? 'visible' : 'hidden';
  document.getElementById('next').style.visibility = need ? 'visible' : 'hidden';
}

function relayout() {
  computeCols();
  if (page > maxScroll()) page = maxScroll();
  if (page < 0) page = 0;
  applyTransform(false);
  updateDots();
  updatePagerVisibility();
}

function renderWidget(w, pg) {
  const def = WIDGETS[w.type] || WIDGETS.unknown;
  const card = el('div', 'wcard');
  card.dataset.wid = w.id;
  const head = el('div', 'wcard-head');
  const grip = el('button', 'wcard-grip');
  grip.innerHTML = ICONS.grip;
  grip.title = '드래그하여 위치 이동';
  grip.style.cursor = 'grab';
  const title = el('span', 'wcard-title');
  title.textContent = def.name;
  const pinBtn = el('button', 'wcard-pin');
  pinBtn.innerHTML = ICONS.pin;
  pinBtn.title = '데스크톱에 고정';
  pinBtn.onclick = () => window.edgeAPI.pinAdd({ type: w.type, w: w });
  const rm = el('button', 'wcard-rm');
  rm.textContent = '×';
  rm.title = '위젯 제거';
  rm.onclick = () => removeWidget(pg.id, w.id);
  head.append(grip, title, pinBtn, rm);
  // drag from anywhere on the header (except the pin / remove buttons) to reorder
  head.addEventListener('pointerdown', (e) => { if (e.target.closest('.wcard-pin, .wcard-rm')) return; startWidgetDrag(e, card, pg); });
  const body = el('div', 'wcard-body');
  try { def.render(body, w); } catch (e) { body.textContent = '오류'; }
  card.append(head, body);
  return card;
}

// Drag a widget by its header to reorder it within the page. Works in single- or
// multi-column grids: insertion point is the nearest card center in 2D, not just clientY.
function startWidgetDrag(e, card, pg) {
  if (e.button != null && e.button !== 0) return; // left button only
  const list = card.parentElement;
  if (!list) return;
  e.preventDefault();
  let moved = false;
  const cards = () => Array.prototype.filter.call(list.children, (c) => c.classList.contains('wcard'));
  const onMove = (ev) => {
    if (!moved) { moved = true; card.classList.add('dragging'); }
    const sibs = cards().filter((c) => c !== card);
    if (!sibs.length) return;
    let best = null, bestD = Infinity, after = false;
    for (const c of sibs) {
      const r = c.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const d = Math.hypot(ev.clientX - cx, ev.clientY - cy);
      if (d < bestD) {
        bestD = d; best = c;
        const inRow = ev.clientY >= r.top && ev.clientY <= r.bottom;
        after = inRow ? ev.clientX > cx : ev.clientY > cy;
      }
    }
    const ref = after ? best.nextSibling : best;
    if (ref !== card) list.insertBefore(card, ref);
  };
  const onUp = () => {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    if (!moved) return; // a plain click on the header, no reorder
    card.classList.remove('dragging');
    const order = cards().map((c) => c.dataset.wid);
    pg.widgets.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    saveLayout();
  };
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', onUp);
}

function addWidget(type) {
  const idx = Math.min(Math.max(0, page), layout.pages.length - 1);
  const pg = layout.pages[idx];
  if (!pg) return;
  const wid = uid();
  pg.widgets.push({ id: wid, type });
  saveLayout();
  buildPages();
  gotoPage(idx, false);
  closeOverlay();
  // if the page is now too full to fit, spill the new widget onto a fresh next page
  requestAnimationFrame(() => {
    const pageEl = document.querySelectorAll('#track .page')[idx];
    if (pageEl && pg.widgets.length > 1 && pageEl.scrollHeight > pageEl.clientHeight + 4) {
      pg.widgets = pg.widgets.filter((x) => x.id !== wid);
      layout.pages.splice(idx + 1, 0, { id: uid(), widgets: [{ id: wid, type }] });
      saveLayout();
      buildPages();
      gotoPage(idx + 1, true);
    }
  });
}

function removeWidget(pageId, wid) {
  const pg = layout.pages.find((p) => p.id === pageId);
  if (!pg) return;
  pg.widgets = pg.widgets.filter((x) => x.id !== wid);
  saveLayout();
  const keep = page;
  buildPages();
  gotoPage(keep, false);
}

function deletePageById(id) {
  if (layout.pages.length <= 1) return; // keep at least one page
  const idx = layout.pages.findIndex((p) => p.id === id);
  if (idx === -1) return;
  layout.pages.splice(idx, 1);
  if (page >= layout.pages.length) page = layout.pages.length - 1;
  saveLayout();
  buildPages();
}

/* ---------- overlay (settings / palette) ---------- */
function openOverlay() { document.getElementById('overlay').classList.remove('hidden'); }
function closeOverlay() { document.getElementById('overlay').classList.add('hidden'); }

function buildPalette(onPick) {
  const card = document.getElementById('overlay-card');
  const pick = typeof onPick === 'function' ? onPick : null;
  const items = Object.keys(WIDGETS).filter((k) => k !== 'unknown').map((k) => {
    const w = WIDGETS[k];
    return '<button class="palette-item" data-t="' + k + '">' + (ICONS[w.icon] || '') +
      '<span>' + w.name + '</span>' + (w.soon ? '<span class="soon">곧 추가</span>' : '') + '</button>';
  }).join('');
  card.innerHTML = '<div class="overlay-head"><button class="iconbtn" id="pal-back" aria-label="뒤로">' + ICONS.back +
    '</button><h2>' + (pick ? '즐겨찾기 지정' : '위젯 추가') + '</h2></div><div class="overlay-body"><div class="palette-grid">' + items + '</div></div>';
  document.getElementById('pal-back').onclick = closeOverlay;
  card.querySelectorAll('.palette-item').forEach((b) => { b.onclick = () => { if (pick) pick(b.dataset.t); else addWidget(b.dataset.t); }; });
  openOverlay();
}

function applyFontScale() { try { window.edgeAPI.setZoom(cfg.fontScale != null ? cfg.fontScale : 1); } catch (_) {} }

// 헤더 즐겨찾기 버튼(1·2·3): 지정된 위젯을 클릭 한 번에 추가, 빈 슬롯은 클릭 시 위젯 선택.
function renderFavorites() {
  const bar = document.getElementById('fav-bar');
  if (!bar) return;
  const favs = Array.isArray(cfg.favorites) ? cfg.favorites : [];
  bar.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const type = favs[i];
    const def = (type && type !== 'unknown' && WIDGETS[type]) ? WIDGETS[type] : null;
    const b = el('button', 'iconbtn fav-btn' + (def ? '' : ' empty'));
    b.title = def ? ('즐겨찾기: ' + def.name + ' 추가') : ('즐겨찾기 ' + (i + 1) + ' — 클릭해서 위젯 지정');
    b.innerHTML = def ? (ICONS[def.icon] || ICONS.plus) : ('<span class="fav-num">' + (i + 1) + '</span>');
    b.onclick = () => {
      if (def) { addWidget(type); b.classList.add('added'); setTimeout(() => b.classList.remove('added'), 400); }
      else buildPalette((t) => assignFavorite(i, t));
    };
    bar.appendChild(b);
  }
}
function setFavorite(i, type) {
  if (!Array.isArray(cfg.favorites)) cfg.favorites = [];
  while (cfg.favorites.length < 3) cfg.favorites.push(null);
  cfg.favorites[i] = type || null;
  window.edgeAPI.setPrefs({ favorites: cfg.favorites });
  renderFavorites();
}
function assignFavorite(i, type) { setFavorite(i, type); closeOverlay(); }
function favOptions(cur) {
  return '<option value=""' + (!cur ? ' selected' : '') + '>— 없음 —</option>' +
    Object.keys(WIDGETS).filter((k) => k !== 'unknown').map((k) =>
      '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + WIDGETS[k].name + '</option>').join('');
}

function seg(opts, cur) {
  return opts.map(([v, l]) => '<button data-v="' + v + '"' + (v === cur ? ' class="on"' : '') + '>' + l + '</button>').join('');
}

function themeTiles(cur) {
  const list = [['dark', '다크'], ['light', '라이트'], ['rose', '로즈'], ['aurora', '오로라'], ['flatmono', '플랫모노'], ['ocean', '오션'], ['forest', '포레스트'], ['amber', '웜앰버'], ['midnight', '미드나잇'], ['cyber', '네온'], ['sunset', '선셋'], ['graphite', '그래파이트'], ['paper', '페이퍼'], ['auto', '자동']];
  return list.map(([v, l]) => {
    const t = THEMES[v];
    const prev = v === 'auto' ? 'background:linear-gradient(135deg,#15171c 50%,#f3f4f6 50%)' : 'background:' + (t ? t.vars.bg : '#15171c');
    const dot = t ? t.vars.accent : '#6366f1';
    return '<button class="theme-tile' + (v === cur ? ' on' : '') + '" data-v="' + v + '">' +
      '<span class="theme-prev" style="' + prev + '"><span class="theme-dot" style="background:' + dot + '"></span></span>' +
      '<span class="theme-name">' + l + '</span></button>';
  }).join('');
}

function buildSettings() {
  const card = document.getElementById('overlay-card');
  const themeOpts = [['dark', '다크'], ['light', '라이트'], ['auto', '자동']];
  const navOpts = [['both', '점+화살표'], ['dots', '점'], ['arrows', '화살표']];
  const edgeOpts = [['left', '왼쪽'], ['top', '위'], ['bottom', '아래'], ['right', '오른쪽']];
  const accents = ['#6366f1', '#3b82f6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];
  const hcolors = ['#2563eb', '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#0ea5e9', '#64748b'];
  const shapeOpts = [['bar', '바'], ['rounded', '둥근'], ['pill', '알약']];
  card.innerHTML =
    '<div class="overlay-head"><button class="iconbtn" id="set-back" aria-label="뒤로">' + ICONS.back + '</button><h2>설정</h2></div>' +
    '<div class="overlay-body">' +
    '<div class="set-row"><label class="set-label">테마</label><div class="theme-grid" id="st-theme">' + themeTiles(cfg.theme) + '</div></div>' +
    '<div class="set-row"><label class="set-label">강조색</label><div class="swatches" id="st-accent">' +
      accents.map((c) => '<span class="swatch' + (c === cfg.accent ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '"></span>').join('') + '</div></div>' +
    '<div class="set-row"><label class="set-label">글자 크기 <span id="o-fs"></span></label><input type="range" id="st-fs" min="80" max="150" step="5"></div>' +
    '<div class="set-row"><label class="set-label">즐겨찾기 버튼 (헤더 ★)</label><div class="fav-config" id="st-fav">' +
      [0, 1, 2].map((i) => '<label class="fav-cfg-item"><span>' + (i + 1) + '</span><select class="fav-sel" data-i="' + i + '">' + favOptions((cfg.favorites || [])[i]) + '</select></label>').join('') +
    '</div></div>' +
    '<div class="set-row"><label class="set-label">페이지 넘김 표시</label><div class="seg" id="st-nav">' + seg(navOpts, cfg.navStyle) + '</div></div>' +
    '<div class="set-row"><label class="set-label">붙일 위치</label><div class="seg" id="st-edge">' + seg(edgeOpts, cfg.edge) + '</div></div>' +
    '<div class="set-row"><label class="set-label">크기 <span id="o-size"></span></label><input type="range" id="st-size" min="200" max="640" step="2"></div>' +
    '<div class="set-row"><label class="set-label">위젯 칸 너비 <span id="o-pw"></span></label><input type="range" id="st-pw" min="220" max="560" step="10"></div>' +
    '<div class="set-row"><label class="set-label">배경 투명도 <span id="o-op"></span></label><input type="range" id="st-op" min="30" max="100" step="1"></div>' +
    '<div class="set-row"><label class="set-label">위젯 투명도 <span id="o-wop"></span></label><input type="range" id="st-wop" min="30" max="100" step="1"></div>' +
    '<div class="set-row"><label class="set-label">손잡이 위치 <span id="o-hoff"></span></label><input type="range" id="st-hoff" min="0" max="100" step="1"></div>' +
    '<div class="set-row"><label class="set-label">손잡이 길이 <span id="o-hlen"></span></label><input type="range" id="st-hlen" min="24" max="240" step="2"></div>' +
    '<div class="set-row"><label class="set-label">손잡이 두께 <span id="o-hth"></span></label><input type="range" id="st-hth" min="3" max="20" step="1"></div>' +
    '<div class="set-row"><label class="set-label">손잡이 색상</label><div class="swatches" id="st-hcolor">' +
      hcolors.map((c) => '<span class="swatch' + (c === cfg.handleColor ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '"></span>').join('') + '</div></div>' +
    '<div class="set-row"><label class="set-label">손잡이 투명도 <span id="o-hop"></span></label><input type="range" id="st-hop" min="20" max="100" step="1"></div>' +
    '<div class="set-row"><label class="set-label">손잡이 모양</label><div class="seg" id="st-hshape">' + seg(shapeOpts, cfg.handleShape || 'bar') + '</div></div>' +
    '<div class="set-row"><label class="set-label">손잡이 이미지</label><div class="row-btns"><button class="mini-btn" id="st-himg-btn">이미지 업로드</button><button class="mini-btn" id="st-himg-clear">제거</button></div><input type="file" id="st-himg" accept="image/*" style="display:none"></div>' +
    '<div class="set-row"><label class="set-check"><input type="checkbox" id="st-hover"> 가장자리에 마우스 갖다대기</label>' +
      '<label class="set-check"><input type="checkbox" id="st-handle"> 항상 보이는 손잡이</label></div>' +
    '<div class="set-row"><label class="set-check"><input type="checkbox" id="st-always"> 패널 항상 열어두기</label></div>' +
    '<div class="set-row"><label class="set-label">페이지</label><div class="row-btns"><button class="mini-btn" id="st-addpage">＋ 페이지 추가</button>' +
      '<button class="mini-btn" id="st-delpage">현재 페이지 삭제</button></div></div>' +
    '<p class="copyright">Edge Panel · © 충남삼성고 홍권능</p>' +
    '</div>';
  wireSettings();
  openOverlay();
}

function segWire(id, cb) {
  const c = document.getElementById(id);
  c.querySelectorAll('button').forEach((b) => {
    b.onclick = () => { c.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); cb(b.dataset.v); };
  });
}

function rangeWire(id, outId, val, unit, oninput, onchange) {
  const r = document.getElementById(id), o = document.getElementById(outId);
  r.value = val; if (o) o.textContent = val + unit;
  r.oninput = () => { if (o) o.textContent = r.value + unit; oninput(+r.value); };
  if (onchange) r.onchange = () => onchange();
}

function wireSettings() {
  document.getElementById('set-back').onclick = closeOverlay;
  document.querySelectorAll('#st-theme .theme-tile').forEach((t) => {
    t.onclick = () => {
      const v = t.dataset.v;
      const acc = (THEMES[v] && THEMES[v].vars.accent) || cfg.accent || '#6366f1';
      cfg.theme = v; cfg.accent = acc;
      window.edgeAPI.setPrefs({ theme: v, accent: acc });
      applyTheme(v, acc);
      document.querySelectorAll('#st-theme .theme-tile').forEach((x) => x.classList.toggle('on', x === t));
      document.querySelectorAll('#st-accent .swatch').forEach((x) => x.classList.toggle('on', x.dataset.c === acc));
    };
  });
  segWire('st-nav', (v) => { cfg.navStyle = v; window.edgeAPI.setPrefs({ navStyle: v }); document.body.dataset.nav = v; });
  segWire('st-edge', (v) => { cfg.edge = v; window.edgeAPI.setEdge(v); document.body.dataset.edge = v; });

  document.querySelectorAll('#st-accent .swatch').forEach((s) => {
    s.onclick = () => {
      const c = s.dataset.c; cfg.accent = c;
      window.edgeAPI.setPrefs({ accent: c });
      document.documentElement.style.setProperty('--accent', c);
      document.querySelectorAll('#st-accent .swatch').forEach((x) => x.classList.toggle('on', x === s));
    };
  });

  rangeWire('st-fs', 'o-fs', Math.round((cfg.fontScale != null ? cfg.fontScale : 1) * 100), '%', (v) => { cfg.fontScale = v / 100; applyFontScale(); window.edgeAPI.setPrefs({ fontScale: v / 100 }); });
  document.querySelectorAll('#st-fav .fav-sel').forEach((sel) => { sel.onchange = () => setFavorite(+sel.dataset.i, sel.value); });

  // size: apply on release only (live-resizing the panel that contains the slider
  // creates a feedback loop that snaps the value to the minimum)
  const sz = document.getElementById('st-size'), szo = document.getElementById('o-size');
  sz.value = cfg.size; szo.textContent = cfg.size + 'px';
  sz.oninput = () => { szo.textContent = sz.value + 'px'; };
  sz.onchange = () => { curSize = +sz.value; window.edgeAPI.setSize(curSize); window.edgeAPI.persistSize(); };
  rangeWire('st-pw', 'o-pw', (cfg.pageWidth != null ? cfg.pageWidth : 360), 'px', (v) => { cfg.pageWidth = v; window.edgeAPI.setPrefs({ pageWidth: v }); relayout(); });
  rangeWire('st-op', 'o-op', Math.round((cfg.opacity != null ? cfg.opacity : 1) * 100), '%', (v) => { cfg.opacity = v / 100; applyPanelOpacity(v / 100); window.edgeAPI.setPrefs({ opacity: v / 100 }); });
  rangeWire('st-wop', 'o-wop', Math.round((cfg.widgetOpacity != null ? cfg.widgetOpacity : 1) * 100), '%', (v) => { applyWidgetOpacity(v / 100); window.edgeAPI.setPrefs({ widgetOpacity: v / 100 }); });
  rangeWire('st-hoff', 'o-hoff', Math.round((cfg.handleOffset != null ? cfg.handleOffset : 0.5) * 100), '%', (v) => window.edgeAPI.setHandleOffset(v / 100));

  const hlen = document.getElementById('st-hlen'), hth = document.getElementById('st-hth');
  hlen.value = cfg.handleLength != null ? cfg.handleLength : 72;
  hth.value = cfg.handleThickness != null ? cfg.handleThickness : 6;
  const setHS = () => {
    document.getElementById('o-hlen').textContent = hlen.value + 'px';
    document.getElementById('o-hth').textContent = hth.value + 'px';
    window.edgeAPI.setHandleSize(+hlen.value, +hth.value);
  };
  setHS(); hlen.oninput = setHS; hth.oninput = setHS;

  document.querySelectorAll('#st-hcolor .swatch').forEach((s) => {
    s.onclick = () => {
      cfg.handleColor = s.dataset.c;
      window.edgeAPI.setHandleStyle({ handleColor: s.dataset.c });
      document.querySelectorAll('#st-hcolor .swatch').forEach((x) => x.classList.toggle('on', x === s));
    };
  });
  rangeWire('st-hop', 'o-hop', Math.round((cfg.handleOpacity != null ? cfg.handleOpacity : 1) * 100), '%', (v) => { cfg.handleOpacity = v / 100; window.edgeAPI.setHandleStyle({ handleOpacity: v / 100 }); });
  segWire('st-hshape', (v) => { cfg.handleShape = v; window.edgeAPI.setHandleStyle({ handleShape: v }); });
  const himg = document.getElementById('st-himg');
  document.getElementById('st-himg-btn').onclick = () => himg.click();
  himg.onchange = () => {
    const f = himg.files && himg.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { cfg.handleImage = rd.result; window.edgeAPI.setHandleStyle({ handleImage: rd.result }); };
    rd.readAsDataURL(f);
  };
  document.getElementById('st-himg-clear').onclick = () => { cfg.handleImage = null; window.edgeAPI.setHandleStyle({ handleImage: null }); };

  const hov = document.getElementById('st-hover'), han = document.getElementById('st-handle');
  hov.checked = !!(cfg.triggers && cfg.triggers.hover);
  han.checked = !!(cfg.triggers && cfg.triggers.handle);
  hov.onchange = () => window.edgeAPI.setTrigger('hover', hov.checked);
  han.onchange = () => window.edgeAPI.setTrigger('handle', han.checked);
  const always = document.getElementById('st-always');
  always.checked = !!cfg.alwaysOpen;
  always.onchange = () => { cfg.alwaysOpen = always.checked; window.edgeAPI.setPrefs({ alwaysOpen: always.checked }); };

  document.getElementById('st-addpage').onclick = () => {
    layout.pages.push({ id: uid(), widgets: [] });
    saveLayout(); buildPages(); gotoPage(layout.pages.length - 1, false); closeOverlay();
  };
  document.getElementById('st-delpage').onclick = () => {
    if (layout.pages.length <= 1) return;
    layout.pages.splice(page, 1);
    if (page >= layout.pages.length) page = layout.pages.length - 1;
    saveLayout(); buildPages(); closeOverlay();
  };
}

/* ---------- widgets ---------- */
function stub(msg) { return (body) => { const p = el('p', 'w-stub'); p.textContent = msg + ' (곧 추가)'; body.appendChild(p); }; }

function renderClock(body) {
  body.innerHTML = '<div class="w-clock-time">--:--</div><div class="w-clock-date"></div>';
  const t = body.querySelector('.w-clock-time'), d = body.querySelector('.w-clock-date');
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const upd = () => {
    const n = new Date();
    t.textContent = n.getHours() + ':' + String(n.getMinutes()).padStart(2, '0');
    d.textContent = (n.getMonth() + 1) + '월 ' + n.getDate() + '일 ' + days[n.getDay()] + '요일';
  };
  upd();
  registerTimer(setInterval(upd, 15000));
}

function renderLauncherWidget(body) {
  const grid = el('div', 'apps-grid');
  const urlRow = el('div', 'url-add');
  const input = document.createElement('input'); input.type = 'text'; input.placeholder = 'https:// 또는 경로';
  const urlBtn = el('button', 'mini-btn'); urlBtn.textContent = '＋';
  urlRow.append(input, urlBtn);
  body.append(grid, urlRow);

  function paint(items) {
    grid.innerHTML = '';
    (items || []).forEach((it) => {
      const tile = el('button', 'app-tile'); tile.title = it.target;
      const ico = el('div', 'app-ico');
      if (it.icon) { const img = document.createElement('img'); img.src = it.icon; ico.appendChild(img); }
      else ico.innerHTML = it.type === 'url' ? ICONS.globe : ICONS.file;
      const nm = el('span', 'app-name'); nm.textContent = it.name;
      tile.append(ico, nm);
      tile.onclick = () => window.edgeAPI.launcherLaunch(it.id);
      tile.oncontextmenu = async (e) => { e.preventDefault(); paint(await window.edgeAPI.launcherRemove(it.id)); };
      grid.appendChild(tile);
    });
    const add = el('button', 'app-tile'); add.style.borderStyle = 'dashed';
    add.innerHTML = '<div class="app-ico" style="color:var(--accent)">' + ICONS.plus + '</div><span class="app-name">추가</span>';
    add.onclick = async () => paint(await window.edgeAPI.launcherAddDialog());
    grid.appendChild(add);
  }

  const addUrl = async () => { if (!input.value.trim()) return; paint(await window.edgeAPI.launcherAddUrl(input.value)); input.value = ''; };
  urlBtn.onclick = addUrl;
  input.onkeydown = (e) => { if (e.key === 'Enter') addUrl(); };

  body.addEventListener('dragover', (e) => { e.preventDefault(); body.classList.add('drop-on'); });
  body.addEventListener('dragleave', () => body.classList.remove('drop-on'));
  body.addEventListener('drop', async (e) => {
    e.preventDefault(); body.classList.remove('drop-on');
    const ps = [];
    for (const f of e.dataTransfer.files) { try { ps.push(window.edgeAPI.pathForFile(f)); } catch (_) {} }
    if (ps.length) paint(await window.edgeAPI.launcherAddPaths(ps));
  });

  window.edgeAPI.launcherList().then(paint).catch(() => paint([]));
}

function firstLine(text) { const t = (text || '').trim(); if (!t) return '빈 메모'; const i = t.indexOf('\n'); return i === -1 ? t : t.slice(0, i); }
function autoGrow(ta) { ta.style.height = 'auto'; ta.style.height = Math.max(44, ta.scrollHeight) + 'px'; }
function loadNoteData(id) { try { return JSON.parse(localStorage.getItem('edge.note.' + id) || '{}'); } catch { return {}; } }
function saveNoteData(id, d) { localStorage.setItem('edge.note.' + id, JSON.stringify(d)); }

// One sticky note per widget instance (managed like the D-Day widget). Add more
// notes by adding more "스티커 메모" widgets from the palette.
function renderNotesWidget(body, w) {
  function draw() {
    const d = loadNoteData(w.id);
    const color = d.color || 'amber';
    body.innerHTML = '';
    const note = el('div', 'note ' + color + (d.collapsed ? ' collapsed' : ''));

    const head = el('div', 'note-head');
    const chev = el('button', 'note-chevron'); chev.innerHTML = ICONS.chev;
    chev.title = d.collapsed ? '펼치기' : '접기';
    chev.onclick = () => { const x = loadNoteData(w.id); x.collapsed = !x.collapsed; saveNoteData(w.id, x); draw(); };
    const prev = el('span', 'note-preview'); prev.textContent = firstLine(d.text);
    prev.onclick = () => { const x = loadNoteData(w.id); x.collapsed = false; saveNoteData(w.id, x); draw(); };
    const colorBtn = el('button', 'note-color'); colorBtn.title = '색상 변경';
    colorBtn.onclick = () => {
      const x = loadNoteData(w.id);
      x.color = NOTE_COLORS[(NOTE_COLORS.indexOf(x.color || 'amber') + 1) % NOTE_COLORS.length];
      saveNoteData(w.id, x); draw();
    };
    head.append(chev, prev, colorBtn);

    const nb = el('div', 'note-body');
    const ta = document.createElement('textarea'); ta.value = d.text || ''; ta.placeholder = '메모를 입력하세요...';
    autoGrow(ta);
    ta.addEventListener('input', () => { autoGrow(ta); const x = loadNoteData(w.id); x.text = ta.value; saveNoteData(w.id, x); });
    nb.appendChild(ta);

    note.append(head, nb);
    body.appendChild(note);
  }
  draw();
}

function renderCalcWidget(body) {
  body.innerHTML = '<input class="calc-display" readonly value="0" /><div class="calc-grid"></div>';
  body.classList.add('calc-widget');
  body.tabIndex = 0;
  const display = body.querySelector('.calc-display'), grid = body.querySelector('.calc-grid');
  const keys = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
  let cur = '0', prev = null, op = null, fresh = true;
  const show = () => { display.value = cur; };
  function compute() {
    const a = parseFloat(prev), b = parseFloat(cur);
    let r = b;
    if (op === '+') r = a + b; else if (op === '−') r = a - b;
    else if (op === '×') r = a * b; else if (op === '÷') r = b === 0 ? NaN : a / b;
    return Number.isFinite(r) ? String(Math.round(r * 1e10) / 1e10) : '오류';
  }
  function press(k) {
    if (/[0-9]/.test(k)) { if (fresh) { cur = k; fresh = false; } else cur = cur === '0' ? k : cur + k; }
    else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
    else if (k === 'C') { cur = '0'; prev = null; op = null; fresh = true; }
    else if (k === 'back') { cur = cur.length > 1 ? cur.slice(0, -1) : '0'; if (cur === '-' || cur === '') cur = '0'; }
    else if (k === '±') cur = String(parseFloat(cur) * -1);
    else if (k === '%') cur = String(parseFloat(cur) / 100);
    else if (k === '=') { if (op != null && prev != null) { cur = compute(); op = null; prev = null; fresh = true; } }
    else { if (op != null && !fresh) cur = compute(); prev = cur; op = k; fresh = true; }
    show();
  }
  keys.forEach((k) => {
    const b = el('button', 'calc-key');
    if ('÷×−+='.includes(k)) b.classList.add('op');
    if (k === 'C') b.classList.add('fn');
    if (k === '0') b.style.gridColumn = 'span 2';
    b.textContent = k;
    b.tabIndex = -1;
    b.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus on the widget for keyboard
    b.onclick = () => { press(k); body.focus(); };
    grid.appendChild(b);
  });
  const keymap = { '+': '+', '-': '−', '*': '×', '/': '÷', '=': '=', 'Enter': '=', '%': '%', '.': '.', 'Backspace': 'back', 'Escape': 'C', 'c': 'C', 'C': 'C' };
  body.addEventListener('pointerdown', () => body.focus());
  body.addEventListener('keydown', (e) => {
    let k = /^[0-9]$/.test(e.key) ? e.key : keymap[e.key];
    if (k == null) return;
    e.preventDefault();
    press(k);
  });
  display.addEventListener('mousedown', (e) => e.preventDefault());
  show();
}

function renderStopwatchWidget(body) {
  body.innerHTML = '<div class="sw-row"><span class="sw-time">00:00.0</span><span class="sw-btns"><button class="sys-btn sw-start" title="시작/정지">' + ICONS.play + '</button><button class="sys-btn sw-reset" title="초기화">' + ICONS.refresh + '</button></span></div>';
  const out = body.querySelector('.sw-time'), startBtn = body.querySelector('.sw-start'), resetBtn = body.querySelector('.sw-reset');
  let running = false, base = 0, elapsed = 0, timer = null;
  const fmt = (ms) => String(Math.floor(ms / 60000)).padStart(2, '0') + ':' + String(Math.floor((ms % 60000) / 1000)).padStart(2, '0') + '.' + Math.floor((ms % 1000) / 100);
  const paint = () => { out.textContent = fmt(elapsed + (running ? Date.now() - base : 0)); };
  startBtn.onclick = () => {
    if (running) { running = false; elapsed += Date.now() - base; clearInterval(timer); startBtn.innerHTML = ICONS.play; }
    else { running = true; base = Date.now(); timer = setInterval(paint, 100); registerTimer(timer); startBtn.innerHTML = ICONS.pause; }
    paint();
  };
  resetBtn.onclick = () => { running = false; elapsed = 0; clearInterval(timer); startBtn.innerHTML = ICONS.play; paint(); };
  paint();
}

function loadTodos() { try { return JSON.parse(localStorage.getItem('edge.todos') || '[]'); } catch { return []; } }
function saveTodos(t) { localStorage.setItem('edge.todos', JSON.stringify(t)); }

function renderTodoWidget(body) {
  const row = el('div', 'todo-add');
  const input = document.createElement('input'); input.type = 'text'; input.placeholder = '할 일 추가...';
  const add = el('button', 'mini-btn'); add.textContent = '＋';
  row.append(input, add);
  const list = el('div', 'todo-list');
  body.append(row, list);

  function paint() {
    const items = loadTodos();
    list.innerHTML = '';
    if (!items.length) { const p = el('p', 'w-stub'); p.textContent = '할 일이 없습니다.'; list.appendChild(p); return; }
    items.forEach((it) => {
      const r = el('div', 'todo-item' + (it.done ? ' done' : ''));
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = it.done;
      cb.onchange = () => { const a = loadTodos(); const f = a.find((x) => x.id === it.id); if (f) { f.done = cb.checked; saveTodos(a); paint(); } };
      const sp = el('span', 'todo-text'); sp.textContent = it.text;
      const del = el('button', 'todo-del'); del.textContent = '×';
      del.onclick = () => { saveTodos(loadTodos().filter((x) => x.id !== it.id)); paint(); };
      r.append(cb, sp, del);
      list.appendChild(r);
    });
  }
  const addItem = () => { const v = input.value.trim(); if (!v) return; const a = loadTodos(); a.push({ id: uid(), text: v, done: false }); saveTodos(a); input.value = ''; paint(); };
  add.onclick = addItem;
  input.onkeydown = (e) => { if (e.key === 'Enter') addItem(); };
  paint();
}

function renderDdayWidget(body, w) {
  function draw() {
    body.innerHTML = '';
    if (!w.date) {
      const form = el('div', 'dday-form');
      const lab = document.createElement('input'); lab.type = 'text'; lab.placeholder = '이름 (예: 기말고사)'; lab.className = 'dday-input';
      const dt = document.createElement('input'); dt.type = 'date'; dt.className = 'dday-input';
      const save = el('button', 'mini-btn'); save.textContent = '저장';
      save.onclick = () => { if (!dt.value) return; w.label = lab.value.trim() || 'D-Day'; w.date = dt.value; saveLayout(); draw(); };
      form.append(lab, dt, save);
      body.appendChild(form);
    } else {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const target = new Date(w.date + 'T00:00:00');
      const diff = Math.round((target - today) / 86400000);
      const big = el('div', 'dday-big'); big.textContent = diff === 0 ? 'D-DAY' : (diff > 0 ? 'D-' + diff : 'D+' + Math.abs(diff));
      const lab = el('div', 'dday-label'); lab.textContent = (w.label || 'D-Day') + ' · ' + w.date;
      const edit = el('button', 'dday-edit'); edit.textContent = '날짜 수정';
      edit.onclick = () => { w.date = null; saveLayout(); draw(); };
      body.append(big, lab, edit);
    }
  }
  draw();
}

function renderCalendarWidget(body) {
  const view = new Date(); view.setDate(1); view.setHours(0, 0, 0, 0);
  let marks = {}; // 'YYYY-MM-DD' -> [labels] from every D-Day widget
  const pad = (n) => String(n).padStart(2, '0');
  function draw() {
    body.innerHTML = '';
    const head = el('div', 'cal-head');
    const prev = el('button', 'cal-nav'); prev.textContent = '‹'; prev.onclick = () => { view.setMonth(view.getMonth() - 1); draw(); };
    const next = el('button', 'cal-nav'); next.textContent = '›'; next.onclick = () => { view.setMonth(view.getMonth() + 1); draw(); };
    const title = el('span', 'cal-title'); title.textContent = view.getFullYear() + '년 ' + (view.getMonth() + 1) + '월';
    head.append(prev, title, next);
    body.appendChild(head);

    const grid = el('div', 'cal-grid');
    ['일', '월', '화', '수', '목', '금', '토'].forEach((d) => { const c = el('span', 'cal-dow'); c.textContent = d; grid.appendChild(c); });
    const startDow = view.getDay();
    const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const today = new Date();
    for (let i = 0; i < startDow; i++) grid.appendChild(el('span', 'cal-day empty'));
    for (let d = 1; d <= daysInMonth; d++) {
      const c = el('span', 'cal-day'); c.textContent = d;
      if (d === today.getDate() && view.getMonth() === today.getMonth() && view.getFullYear() === today.getFullYear()) c.classList.add('today');
      const key = view.getFullYear() + '-' + pad(view.getMonth() + 1) + '-' + pad(d);
      if (marks[key]) { c.classList.add('cal-dday'); c.title = marks[key].join(', '); }
      grid.appendChild(c);
    }
    body.appendChild(grid);
  }
  draw();
  window.edgeAPI.ddayList().then((list) => {
    marks = {};
    (list || []).forEach((x) => { if (x && x.date) (marks[x.date] = marks[x.date] || []).push(x.label || 'D-Day'); });
    draw();
  }).catch(() => {});
}

function renderClipboardWidget(body) {
  body.innerHTML = '<div class="clip-head"><input class="clip-search" placeholder="검색..."><button class="mini-btn clip-clear">비우기</button></div><div class="clip-list"></div>';
  const search = body.querySelector('.clip-search'), list = body.querySelector('.clip-list');
  let items = [];
  function paint() {
    if (!document.contains(list)) return;
    const q = search.value.trim().toLowerCase();
    const filtered = items.filter((it) => !q || (it.text || '').toLowerCase().includes(q));
    list.innerHTML = '';
    if (!filtered.length) { const p = el('p', 'w-stub'); p.textContent = '복사한 항목이 없습니다.'; list.appendChild(p); return; }
    filtered.forEach((it) => {
      const row = el('div', 'clip-item' + (it.pinned ? ' pinned' : ''));
      const txt = el('span', 'clip-text'); txt.textContent = it.text; txt.title = '클릭하여 복사';
      txt.onclick = () => { window.edgeAPI.clipCopy(it.id); txt.classList.add('copied'); setTimeout(() => txt.classList.remove('copied'), 600); };
      const pin = el('button', 'clip-btn' + (it.pinned ? ' on' : '')); pin.innerHTML = ICONS.pin; pin.title = it.pinned ? '고정 해제' : '고정';
      pin.onclick = () => window.edgeAPI.clipPin(it.id);
      const del = el('button', 'clip-btn'); del.textContent = '×'; del.title = '삭제';
      del.onclick = () => window.edgeAPI.clipRemove(it.id);
      row.append(txt, pin, del);
      list.appendChild(row);
    });
  }
  window.edgeAPI.clipList().then((l) => { items = l || []; paint(); });
  window.edgeAPI.onClipUpdate((l) => { items = l || []; paint(); });
  search.oninput = paint;
  body.querySelector('.clip-clear').onclick = () => window.edgeAPI.clipClear();
}

function renderSystemWidget(body) {
  body.innerHTML =
    '<div class="sys-row"><span class="sys-label">볼륨</span><div class="sys-btns">' +
      '<button class="sys-btn" data-a="voldown" title="작게">−</button><button class="sys-btn" data-a="mute" title="음소거">' + ICONS.mute + '</button><button class="sys-btn" data-a="volup" title="크게">+</button></div></div>' +
    '<div class="sys-row"><span class="sys-label">미디어</span><div class="sys-btns">' +
      '<button class="sys-btn" data-a="prev" title="이전">' + ICONS.prev + '</button><button class="sys-btn" data-a="playpause" title="재생/일시정지">' + ICONS.play + '</button><button class="sys-btn" data-a="next" title="다음">' + ICONS.next + '</button></div></div>' +
    '<div class="sys-row sys-bright"><span class="sys-label">밝기 <span class="sys-bval"></span></span><input type="range" class="sys-brange" min="0" max="100" step="5"></div>' +
    '<div class="sys-row"><button class="mini-btn sys-lock">화면 잠금</button></div>';
  body.querySelectorAll('.sys-btn').forEach((b) => { b.onclick = () => window.edgeAPI.sysMedia(b.dataset.a); });
  body.querySelector('.sys-lock').onclick = () => window.edgeAPI.sysLock();
  const br = body.querySelector('.sys-brange'), bv = body.querySelector('.sys-bval'), brow = body.querySelector('.sys-bright');
  window.edgeAPI.sysGetBrightness().then((lvl) => {
    if (lvl == null) { brow.style.display = 'none'; return; } // desktop / unsupported
    br.value = lvl; bv.textContent = lvl + '%';
  });
  br.oninput = () => { bv.textContent = br.value + '%'; };
  br.onchange = () => window.edgeAPI.sysBrightness(+br.value);
}

function renderSearchWidget(body) {
  body.innerHTML = '<input class="search-input" placeholder="검색어 입력 후 Enter..."><div class="search-btns"><button class="mini-btn" data-s="google">웹 검색</button><button class="mini-btn" data-s="file">파일 검색</button></div>';
  const input = body.querySelector('.search-input');
  const go = (kind) => {
    const q = input.value.trim(); if (!q) return;
    if (kind === 'file') window.edgeAPI.openUrl('search-ms:query=' + encodeURIComponent(q));
    else window.edgeAPI.openUrl('https://www.google.com/search?q=' + encodeURIComponent(q));
  };
  body.querySelectorAll('.search-btns button').forEach((b) => { b.onclick = () => go(b.dataset.s); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go('google'); });
}

function renderMacroWidget(body, w) {
  if (!Array.isArray(w.targets)) w.targets = [];
  function draw() {
    body.innerHTML = '';
    const name = document.createElement('input');
    name.className = 'macro-name'; name.value = w.name || ''; name.placeholder = '매크로 이름 (예: 업무 시작)';
    name.onchange = () => { w.name = name.value.trim(); saveLayout(); };
    body.appendChild(name);

    const run = el('button', 'mini-btn macro-run');
    run.innerHTML = ICONS.play + '<span>모두 실행 (' + w.targets.length + ')</span>';
    run.onclick = () => { if (w.targets.length) window.edgeAPI.macroRun(w.targets); };
    body.appendChild(run);

    const list = el('div', 'macro-list');
    w.targets.forEach((t, i) => {
      const row = el('div', 'macro-item');
      const ico = el('span', 'app-ico');
      if (t.icon) { const img = document.createElement('img'); img.src = t.icon; ico.appendChild(img); }
      else ico.innerHTML = t.type === 'url' ? ICONS.globe : ICONS.file;
      const nm = el('span', 'macro-tname'); nm.textContent = t.name; nm.title = t.target;
      const del = el('button', 'macro-del'); del.textContent = '×'; del.title = '제거';
      del.onclick = () => { w.targets.splice(i, 1); saveLayout(); draw(); };
      row.append(ico, nm, del);
      list.appendChild(row);
    });
    body.appendChild(list);

    const add = el('div', 'macro-add');
    const addBtn = el('button', 'mini-btn'); addBtn.textContent = '＋ 프로그램';
    addBtn.onclick = async () => { const items = await window.edgeAPI.macroPick(); if (items && items.length) { w.targets.push.apply(w.targets, items); saveLayout(); draw(); } };
    const urlIn = document.createElement('input'); urlIn.className = 'macro-url'; urlIn.placeholder = 'URL 추가';
    const urlBtn = el('button', 'mini-btn'); urlBtn.textContent = '＋';
    const addUrl = () => {
      let u = urlIn.value.trim(); if (!u) return;
      if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = 'https://' + u;
      let nm = u; try { nm = new URL(u).hostname || u; } catch (_) {}
      w.targets.push({ type: 'url', target: u, name: nm }); saveLayout(); urlIn.value = ''; draw();
    };
    urlBtn.onclick = addUrl; urlIn.onkeydown = (e) => { if (e.key === 'Enter') addUrl(); };
    add.append(addBtn, urlIn, urlBtn);
    body.appendChild(add);
  }
  body.addEventListener('dragover', (e) => { e.preventDefault(); body.classList.add('drop-on'); });
  body.addEventListener('dragleave', () => body.classList.remove('drop-on'));
  body.addEventListener('drop', async (e) => {
    e.preventDefault(); body.classList.remove('drop-on');
    const ps = [];
    for (const f of e.dataTransfer.files) { try { ps.push(window.edgeAPI.pathForFile(f)); } catch (_) {} }
    if (ps.length) { const items = await window.edgeAPI.macroPickPaths(ps); w.targets.push.apply(w.targets, items); saveLayout(); draw(); }
  });
  draw();
}

const WMO = { 0: '맑음', 1: '대체로 맑음', 2: '부분 흐림', 3: '흐림', 45: '안개', 48: '짙은 안개', 51: '약한 이슬비', 53: '이슬비', 55: '강한 이슬비', 61: '약한 비', 63: '비', 65: '강한 비', 66: '어는 비', 67: '강한 어는 비', 71: '약한 눈', 73: '눈', 75: '강한 눈', 77: '싸락눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 85: '소낙눈', 86: '강한 소낙눈', 95: '뇌우', 96: '우박 뇌우', 99: '강한 우박 뇌우' };

function renderWeatherWidget(body, w) {
  function setCity() {
    body.innerHTML = '';
    const form = el('div', 'wx-form');
    const inp = document.createElement('input'); inp.className = 'wx-input'; inp.placeholder = '도시 (예: 서울, Busan)';
    const btn = el('button', 'mini-btn'); btn.textContent = '설정';
    const save = () => { const c = inp.value.trim(); if (!c) return; w.city = c; saveLayout(); load(); };
    btn.onclick = save; inp.onkeydown = (e) => { if (e.key === 'Enter') save(); };
    form.append(inp, btn); body.appendChild(form);
  }
  function load() {
    body.innerHTML = '<p class="w-stub">날씨 불러오는 중…</p>';
    window.edgeAPI.weatherGet(w.city).then((d) => {
      body.innerHTML = '';
      if (!d) {
        const p = el('p', 'w-stub'); p.textContent = '날씨를 불러올 수 없어요.';
        const e2 = el('button', 'wx-edit'); e2.textContent = '도시 변경'; e2.onclick = setCity;
        body.append(p, e2); return;
      }
      const top = el('div', 'wx-top');
      const t = el('div', 'wx-temp'); t.textContent = (d.temp != null ? Math.round(d.temp) : '–') + '°';
      const meta = el('div', 'wx-meta');
      const cond = el('div', 'wx-cond'); cond.textContent = WMO[d.code] != null ? WMO[d.code] : '–';
      const city = el('div', 'wx-city'); city.textContent = d.name || w.city;
      meta.append(cond, city);
      top.append(t, meta);
      const edit = el('button', 'wx-edit'); edit.textContent = '도시 변경'; edit.onclick = setCity;
      body.append(top, edit);
    });
  }
  if (w.city) load(); else setCity();
}

function renderScreenshotWidget(body) {
  const btn = el('button', 'mini-btn shot-btn');
  btn.innerHTML = ICONS.camera + '<span>영역 캡처</span>';
  btn.onclick = () => window.edgeAPI.screenSnip();
  const hint = el('p', 'w-stub'); hint.textContent = 'Windows 캡처로 영역·창·전체를 캡처합니다.';
  body.append(btn, hint);
}

function beep(freq) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; const a = new Ctx();
    const o = a.createOscillator(), g = a.createGain();
    o.connect(g); g.connect(a.destination); o.frequency.value = freq || 880;
    o.start(); g.gain.setValueAtTime(0.2, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.6);
    o.stop(a.currentTime + 0.65);
  } catch (_) {}
}
function notify(title, bodyText) { try { new Notification(title, { body: bodyText }); } catch (_) {} }
const mmss = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function renderCountdownWidget(body) {
  body.innerHTML = '<div class="big-time cd-time">10:00</div><div class="cd-row"><input class="cd-min" type="number" min="1" max="180" value="10"><span>분</span></div><div class="row-btns2"><button class="mini-btn cd-start">시작</button><button class="mini-btn cd-reset">초기화</button></div>';
  const out = body.querySelector('.cd-time'), minIn = body.querySelector('.cd-min'), startBtn = body.querySelector('.cd-start');
  let left = 600, running = false, timer = null;
  const show = () => { out.textContent = mmss(Math.max(0, left)); };
  const stop = () => { running = false; clearInterval(timer); startBtn.textContent = '시작'; };
  function tick2() { left -= 1; if (left <= 0) { left = 0; stop(); beep(880); notify('타이머', '시간이 끝났어요.'); } show(); }
  startBtn.onclick = () => {
    if (running) { stop(); return; }
    if (left <= 0) left = (+minIn.value || 10) * 60;
    running = true; startBtn.textContent = '정지'; timer = setInterval(tick2, 1000); registerTimer(timer);
  };
  body.querySelector('.cd-reset').onclick = () => { stop(); left = (+minIn.value || 10) * 60; show(); };
  minIn.onchange = () => { if (!running) { left = (+minIn.value || 10) * 60; show(); } };
  show();
}

function renderPomodoroWidget(body) {
  body.innerHTML = '<div class="pomo-phase">집중</div><div class="big-time pomo-time">25:00</div><div class="row-btns2"><button class="mini-btn pomo-start">시작</button><button class="mini-btn pomo-reset">초기화</button></div><div class="pomo-count w-stub"></div>';
  const phaseEl = body.querySelector('.pomo-phase'), out = body.querySelector('.pomo-time'), startBtn = body.querySelector('.pomo-start'), countEl = body.querySelector('.pomo-count');
  const WORK = 25 * 60, BREAK = 5 * 60;
  let phase = 'work', left = WORK, running = false, timer = null, done = 0;
  const show = () => { out.textContent = mmss(Math.max(0, left)); phaseEl.textContent = phase === 'work' ? '집중' : '휴식'; countEl.textContent = '완료 ' + done + '회'; };
  function tickP() {
    left -= 1;
    if (left <= 0) {
      beep(660);
      if (phase === 'work') { done++; phase = 'break'; left = BREAK; notify('포모도로', '휴식 시간이에요!'); }
      else { phase = 'work'; left = WORK; notify('포모도로', '다시 집중!'); }
    }
    show();
  }
  startBtn.onclick = () => { if (running) { running = false; clearInterval(timer); startBtn.textContent = '시작'; } else { running = true; startBtn.textContent = '정지'; timer = setInterval(tickP, 1000); registerTimer(timer); } };
  body.querySelector('.pomo-reset').onclick = () => { running = false; clearInterval(timer); phase = 'work'; left = WORK; startBtn.textContent = '시작'; show(); };
  show();
}

const CONV = {
  '길이': { units: { 'm': 1, 'km': 1000, 'cm': 0.01, 'mm': 0.001, 'inch': 0.0254, 'ft': 0.3048, 'mile': 1609.344 } },
  '무게': { units: { 'kg': 1, 'g': 0.001, 'mg': 0.000001, 'lb': 0.45359237, 'oz': 0.0283495, 't': 1000 } },
  '넓이': { units: { 'm²': 1, 'km²': 1000000, 'cm²': 0.0001, '평': 3.305785, 'ha': 10000, 'acre': 4046.856 } },
  '부피': { units: { 'L': 1, 'mL': 0.001, 'm³': 1000, 'gal': 3.785412, 'cup': 0.24 } },
  '온도': { temp: true }
};
function renderConverterWidget(body) {
  body.innerHTML = '<select class="cv-cat"></select><div class="cv-row"><input class="cv-in" type="number" value="1"><select class="cv-from"></select></div><div class="cv-eq">↓</div><div class="cv-row"><input class="cv-out" readonly><select class="cv-to"></select></div>';
  const cat = body.querySelector('.cv-cat'), inp = body.querySelector('.cv-in'), outp = body.querySelector('.cv-out'), fromS = body.querySelector('.cv-from'), toS = body.querySelector('.cv-to');
  Object.keys(CONV).forEach((k) => { const o = document.createElement('option'); o.value = k; o.textContent = k; cat.appendChild(o); });
  const toBase = (v, u, c) => c.temp ? (u === '°C' ? v : u === '°F' ? (v - 32) * 5 / 9 : v - 273.15) : v * c.units[u];
  const fromBase = (b, u, c) => c.temp ? (u === '°C' ? b : u === '°F' ? b * 9 / 5 + 32 : b + 273.15) : b / c.units[u];
  function calc() { const c = CONV[cat.value], v = parseFloat(inp.value); if (!isFinite(v)) { outp.value = ''; return; } outp.value = Math.round(fromBase(toBase(v, fromS.value, c), toS.value, c) * 1e6) / 1e6; }
  function fillUnits() {
    fromS.innerHTML = ''; toS.innerHTML = '';
    const c = CONV[cat.value], units = c.temp ? ['°C', '°F', 'K'] : Object.keys(c.units);
    units.forEach((u) => { [fromS, toS].forEach((s) => { const o = document.createElement('option'); o.value = u; o.textContent = u; s.appendChild(o); }); });
    toS.selectedIndex = Math.min(1, units.length - 1);
    calc();
  }
  cat.onchange = fillUnits; inp.oninput = calc; fromS.onchange = calc; toS.onchange = calc;
  fillUnits();
}

const QUOTES = [
  { t: '배움은 결코 마음을 지치게 하지 않는다.', a: '레오나르도 다 빈치' },
  { t: '가르치는 것은 두 번 배우는 것이다.', a: '조제프 주베르' },
  { t: '시작이 반이다.', a: '아리스토텔레스' },
  { t: '교육의 뿌리는 쓰지만 그 열매는 달다.', a: '아리스토텔레스' },
  { t: '천 리 길도 한 걸음부터.', a: '노자' },
  { t: '느리더라도 멈추지 않으면 된다.', a: '공자' },
  { t: '성공은 작은 노력들이 매일 반복되는 것이다.', a: '로버트 콜리어' },
  { t: '할 수 있다고 믿는 순간 절반은 이룬 것이다.', a: '시어도어 루스벨트' },
  { t: '지식에 대한 투자가 최고의 이자를 낳는다.', a: '벤저민 프랭클린' },
  { t: '위대한 일은 작은 일들이 모여 이루어진다.', a: '빈센트 반 고흐' },
  { t: '오늘 할 수 있는 일에 전력을 다하라.', a: '아이작 뉴턴' },
  { t: '실패는 성공의 어머니다.', a: '토머스 에디슨' }
];
function renderQuoteWidget(body) {
  const dayIdx = () => { const d = new Date(); return (d.getFullYear() * 366 + Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000)) % QUOTES.length; };
  function draw(rand) {
    const q = QUOTES[rand ? Math.floor(Math.random() * QUOTES.length) : dayIdx()];
    body.innerHTML = '';
    const t = el('div', 'quote-t'); t.textContent = '“' + q.t + '”';
    const a = el('div', 'quote-a'); a.textContent = '— ' + q.a;
    const r = el('button', 'quote-refresh'); r.innerHTML = ICONS.refresh; r.title = '다른 명언';
    r.onclick = () => draw(true);
    body.append(t, a, r);
  }
  draw(false);
}

function renderColorPickerWidget(body) {
  body.innerHTML = '<button class="mini-btn cp-pick">스포이드로 색 추출</button><div class="cp-hist"></div>';
  const hist = body.querySelector('.cp-hist');
  let colors = []; try { colors = JSON.parse(localStorage.getItem('edge.colors') || '[]'); } catch (_) {}
  function paint() {
    hist.innerHTML = '';
    colors.slice(0, 12).forEach((c) => {
      const row = el('div', 'cp-row');
      const sw = el('span', 'cp-sw'); sw.style.background = c;
      const lab = el('span', 'cp-lab'); lab.textContent = c;
      row.title = '클릭하여 복사'; row.onclick = () => { window.edgeAPI.copyText(c); lab.textContent = '복사됨'; setTimeout(() => { lab.textContent = c; }, 700); };
      row.append(sw, lab); hist.appendChild(row);
    });
  }
  body.querySelector('.cp-pick').onclick = async () => {
    if (!window.EyeDropper) { const p = el('p', 'w-stub'); p.textContent = '이 환경에서는 스포이드를 지원하지 않습니다.'; hist.prepend(p); return; }
    window.edgeAPI.pickStart(); // keep the panel open while picking anywhere on screen
    try { const r = await new window.EyeDropper().open(); colors.unshift(r.sRGBHex); colors = colors.slice(0, 20); localStorage.setItem('edge.colors', JSON.stringify(colors)); paint(); }
    catch (_) {}
    finally { window.edgeAPI.pickEnd(); }
  };
  paint();
}

function renderBatteryWidget(body) {
  body.innerHTML = '<div class="bat-main"><div class="bat-icon"><div class="bat-fill"></div></div><div class="bat-pct">–</div></div><div class="bat-state w-stub">…</div>';
  const fill = body.querySelector('.bat-fill'), pct = body.querySelector('.bat-pct'), st = body.querySelector('.bat-state');
  function update(b) {
    const p = Math.round(b.level * 100);
    pct.textContent = p + '%'; fill.style.width = p + '%';
    fill.style.background = p <= 20 ? '#ef4444' : (b.charging ? '#22c55e' : 'var(--accent)');
    st.textContent = b.charging ? '충전 중' : '배터리 사용 중';
  }
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => { update(b); ['levelchange', 'chargingchange'].forEach((ev) => b.addEventListener(ev, () => update(b))); }).catch(() => { st.textContent = '배터리 정보 없음'; });
  } else { st.textContent = '배터리 정보를 가져올 수 없어요.'; }
}

function dKey(off) { const d = new Date(); d.setDate(d.getDate() - (off || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

function renderChecklistWidget(body) {
  const items = () => { try { return JSON.parse(localStorage.getItem('edge.checklist.items') || '[]'); } catch { return []; } };
  const saveItems = (v) => localStorage.setItem('edge.checklist.items', JSON.stringify(v));
  function done() { let d; try { d = JSON.parse(localStorage.getItem('edge.checklist.done') || 'null'); } catch { d = null; } if (!d || d.date !== dKey(0)) { d = { date: dKey(0), ids: [] }; localStorage.setItem('edge.checklist.done', JSON.stringify(d)); } return d; }
  const saveDone = (d) => localStorage.setItem('edge.checklist.done', JSON.stringify(d));
  function paint() {
    body.innerHTML = '';
    const its = items(), d = done();
    const head = el('div', 'jr-stat'); head.innerHTML = '오늘 <b>' + its.filter((i) => d.ids.includes(i.id)).length + '</b>/' + its.length + ' 완료';
    body.appendChild(head);
    const list = el('div', 'ck-list');
    its.forEach((it) => {
      const row = el('label', 'ck-item' + (d.ids.includes(it.id) ? ' on' : ''));
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = d.ids.includes(it.id);
      cb.onchange = () => { const dd = done(); if (cb.checked) { if (!dd.ids.includes(it.id)) dd.ids.push(it.id); } else dd.ids = dd.ids.filter((x) => x !== it.id); saveDone(dd); paint(); };
      const tx = el('span', 'ck-text'); tx.textContent = it.text;
      const del = el('button', 'ck-del'); del.textContent = '×'; del.onclick = (e) => { e.preventDefault(); saveItems(items().filter((x) => x.id !== it.id)); paint(); };
      row.append(cb, tx, del); list.appendChild(row);
    });
    body.appendChild(list);
    const add = el('div', 'todo-add'); const inp = document.createElement('input'); inp.placeholder = '항목 추가 (매일 반복)'; const b = el('button', 'mini-btn'); b.textContent = '＋';
    const go = () => { const v = inp.value.trim(); if (!v) return; const a = items(); a.push({ id: uid(), text: v }); saveItems(a); inp.value = ''; paint(); };
    b.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    add.append(inp, b); body.appendChild(add);
  }
  paint();
}

function renderHabitWidget(body) {
  const load = () => { try { return JSON.parse(localStorage.getItem('edge.habits') || '[]'); } catch { return []; } };
  const save = (v) => localStorage.setItem('edge.habits', JSON.stringify(v));
  const streak = (dates) => { let s = 0; for (let i = 0; ; i++) { if ((dates || []).includes(dKey(i))) s++; else break; } return s; };
  function paint() {
    body.innerHTML = '';
    const hs = load();
    if (!hs.length) { const p = el('p', 'w-stub'); p.textContent = '습관을 추가해 매일 체크하세요.'; body.appendChild(p); }
    hs.forEach((h) => {
      h.dates = h.dates || [];
      const today = dKey(0), doneToday = h.dates.includes(today);
      const row = el('div', 'hb-row');
      const top = el('div', 'hb-top');
      const nm = el('span', 'hb-name'); nm.textContent = h.name;
      const stk = el('span', 'hb-streak'); stk.textContent = '연속 ' + streak(h.dates) + '일';
      const del = el('button', 'hb-del'); del.textContent = '×'; del.onclick = () => { save(load().filter((x) => x.id !== h.id)); paint(); };
      top.append(nm, stk, del);
      const dots = el('div', 'hb-dots');
      for (let i = 6; i >= 0; i--) { const k = dKey(i); const dot = el('span', 'hb-dot' + (h.dates.includes(k) ? ' on' : '')); dot.title = k; dots.appendChild(dot); }
      const tog = el('button', 'mini-btn hb-toggle' + (doneToday ? ' on' : '')); tog.textContent = doneToday ? '오늘 완료됨' : '오늘 체크';
      tog.onclick = () => { const a = load(); const hh = a.find((x) => x.id === h.id); if (!hh) return; hh.dates = hh.dates || []; const i = hh.dates.indexOf(today); if (i >= 0) hh.dates.splice(i, 1); else hh.dates.push(today); save(a); paint(); };
      row.append(top, dots, tog); body.appendChild(row);
    });
    const add = el('div', 'todo-add'); const inp = document.createElement('input'); inp.placeholder = '습관 추가 (예: 물 마시기)'; const b = el('button', 'mini-btn'); b.textContent = '＋';
    const go = () => { const v = inp.value.trim(); if (!v) return; const a = load(); a.push({ id: uid(), name: v, dates: [] }); save(a); inp.value = ''; paint(); };
    b.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    add.append(inp, b); body.appendChild(add);
  }
  paint();
}

function renderKanbanWidget(body) {
  const cols = [['todo', '할 일'], ['doing', '진행'], ['done', '완료']];
  const load = () => { let d; try { d = JSON.parse(localStorage.getItem('edge.kanban') || '{}'); } catch { d = {}; } cols.forEach(([k]) => { if (!Array.isArray(d[k])) d[k] = []; }); return d; };
  const save = (v) => localStorage.setItem('edge.kanban', JSON.stringify(v));
  function move(id, from, to) { const d = load(); const i = d[from].findIndex((x) => x.id === id); if (i < 0) return; const card = d[from].splice(i, 1)[0]; d[to].push(card); save(d); paint(); }
  function paint() {
    body.innerHTML = '';
    const data = load();
    cols.forEach(([key, label], ci) => {
      const col = el('div', 'kb-col');
      const h = el('div', 'kb-h'); h.textContent = label + ' (' + data[key].length + ')'; col.appendChild(h);
      data[key].forEach((card) => {
        const c = el('div', 'kb-card');
        const tx = el('span', 'kb-tx'); tx.textContent = card.text;
        const btns = el('span', 'kb-btns');
        if (ci > 0) { const l = el('button', 'kb-mv'); l.textContent = '‹'; l.onclick = () => move(card.id, key, cols[ci - 1][0]); btns.appendChild(l); }
        if (ci < 2) { const r = el('button', 'kb-mv'); r.textContent = '›'; r.onclick = () => move(card.id, key, cols[ci + 1][0]); btns.appendChild(r); }
        const del = el('button', 'kb-mv'); del.textContent = '×'; del.onclick = () => { const d = load(); d[key] = d[key].filter((x) => x.id !== card.id); save(d); paint(); }; btns.appendChild(del);
        c.append(tx, btns); col.appendChild(c);
      });
      if (ci === 0) {
        const add = el('div', 'kb-add'); const inp = document.createElement('input'); inp.placeholder = '카드 추가'; const b = el('button', 'mini-btn'); b.textContent = '＋';
        const go = () => { const v = inp.value.trim(); if (!v) return; const d = load(); d.todo.push({ id: uid(), text: v }); save(d); inp.value = ''; paint(); };
        b.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
        add.append(inp, b); col.appendChild(add);
      }
      body.appendChild(col);
    });
  }
  paint();
}

function renderReminderWidget(body) {
  async function paint() {
    body.innerHTML = '';
    const row = el('div', 'rm-add');
    const time = document.createElement('input'); time.type = 'time'; time.className = 'rm-time';
    const text = document.createElement('input'); text.placeholder = '알림 내용'; text.className = 'rm-text';
    const b = el('button', 'mini-btn'); b.textContent = '＋';
    const go = () => { if (!time.value) return; window.edgeAPI.reminderAdd({ time: time.value, text: text.value.trim() }); time.value = ''; text.value = ''; setTimeout(paint, 120); };
    b.onclick = go;
    row.append(time, text, b); body.appendChild(row);
    const list = el('div', 'rm-list');
    let items = [];
    try { items = await window.edgeAPI.reminderList(); } catch (_) {}
    (items || []).slice().sort((a, b2) => a.time.localeCompare(b2.time)).forEach((r) => {
      const it = el('div', 'rm-item');
      const t = el('span', 'rm-t'); t.textContent = r.time;
      const tx = el('span', 'rm-x'); tx.textContent = r.text || '알림';
      const del = el('button', 'jr-del'); del.textContent = '×'; del.onclick = () => { window.edgeAPI.reminderRemove(r.id); setTimeout(paint, 120); };
      it.append(t, tx, del); list.appendChild(it);
    });
    if (!(items || []).length) { const p = el('p', 'w-stub'); p.textContent = '매일 정해진 시간에 알림을 받습니다.'; list.appendChild(p); }
    body.appendChild(list);
  }
  paint();
}

const journalPw = {}; // in-memory unlocked passwords (per kind, this session only)

function renderJournalWidget(body, w) {
  const kind = w.type === 'praise' ? 'praise' : 'gratitude';
  const ph = kind === 'gratitude' ? '오늘 감사한 일은…' : '오늘 내가 잘한 일·칭찬은…';
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const withinWeek = (ds) => (Date.now() - new Date(ds + 'T00:00:00').getTime()) / 86400000 < 7;
  const sameMonth = (ds) => { const d = new Date(ds + 'T00:00:00'), n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); };
  const encourage = (m) => m <= 0 ? '오늘 첫 기록을 남겨볼까요?' : m < 5 ? '좋은 시작이에요! 꾸준함이 힘이 됩니다.' : m < 15 ? ('잘 하고 있어요! 이번 달 ' + m + '번째예요.') : ('대단해요 — 습관이 되고 있어요! (' + m + '번)');

  async function draw() {
    const st = await window.edgeAPI.journalState(kind);
    if (st.hasPassword && !journalPw[kind]) return lock();
    const res = await window.edgeAPI.journalRead(kind, journalPw[kind] || '');
    if (res.error === 'locked') return lock();
    if (res.error === 'wrong') { journalPw[kind] = ''; return lock('비밀번호가 틀렸어요.'); }
    show(res.entries || [], st.hasPassword);
  }

  function lock(err) {
    body.innerHTML = '';
    const ic = el('div', 'jr-lock'); ic.innerHTML = ICONS.lock;
    const inp = document.createElement('input'); inp.type = 'password'; inp.className = 'jr-pw'; inp.placeholder = '비밀번호';
    const btn = el('button', 'mini-btn'); btn.textContent = '열기';
    const go = () => { journalPw[kind] = inp.value; draw(); };
    btn.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    const row = el('div', 'jr-lockrow'); row.append(inp, btn);
    body.append(ic, row);
    if (err) { const e2 = el('p', 'jr-err'); e2.textContent = err; body.appendChild(e2); }
  }

  function show(entries, hasPw) {
    body.innerHTML = '';
    const stat = el('div', 'jr-stat'); stat.innerHTML = '이번 주 <b>' + entries.filter((e) => withinWeek(e.date)).length + '</b> · 이번 달 <b>' + entries.filter((e) => sameMonth(e.date)).length + '</b>';
    const enc = el('div', 'jr-enc'); enc.textContent = encourage(entries.filter((e) => sameMonth(e.date)).length);
    const ta = document.createElement('textarea'); ta.className = 'jr-input'; ta.placeholder = ph; ta.rows = 2;
    const addBtn = el('button', 'mini-btn jr-add'); addBtn.textContent = '오늘 기록';
    addBtn.onclick = () => {
      const v = ta.value.trim(); if (!v) return;
      entries.unshift({ date: todayStr(), text: v });
      window.edgeAPI.journalWrite(kind, journalPw[kind] || '', entries);
      ta.value = ''; show(entries, hasPw);
    };
    const list = el('div', 'jr-list');
    entries.slice(0, 40).forEach((e) => {
      const item = el('div', 'jr-item');
      const dt = el('span', 'jr-date'); dt.textContent = e.date.slice(5);
      const tx = el('span', 'jr-text'); tx.textContent = e.text;
      const del = el('button', 'jr-del'); del.textContent = '×';
      del.onclick = () => { const i = entries.indexOf(e); if (i >= 0) entries.splice(i, 1); window.edgeAPI.journalWrite(kind, journalPw[kind] || '', entries); show(entries, hasPw); };
      item.append(dt, tx, del); list.appendChild(item);
    });
    const setPw = el('button', 'jr-set'); setPw.innerHTML = ICONS.lock + '<span>' + (hasPw ? '비밀번호 변경/해제' : '비밀번호 설정 (잠그기)') + '</span>';
    setPw.onclick = () => passwordDialog(hasPw);
    body.append(stat, enc, ta, addBtn, list, setPw);
  }

  function passwordDialog(hasPw) {
    body.innerHTML = '';
    const t = el('div', 'jr-enc'); t.textContent = hasPw ? '비밀번호 변경 (새 칸을 비우면 잠금 해제)' : '비밀번호 설정 — 다른 사람이 못 보게 잠급니다';
    body.appendChild(t);
    let oldI = null;
    if (hasPw) { oldI = document.createElement('input'); oldI.type = 'password'; oldI.className = 'jr-pw'; oldI.placeholder = '현재 비밀번호'; body.appendChild(oldI); }
    const newI = document.createElement('input'); newI.type = 'password'; newI.className = 'jr-pw'; newI.placeholder = hasPw ? '새 비밀번호 (비우면 해제)' : '새 비밀번호'; body.appendChild(newI);
    const row = el('div', 'jr-lockrow');
    const save = el('button', 'mini-btn'); save.textContent = '저장';
    const cancel = el('button', 'mini-btn'); cancel.textContent = '취소';
    save.onclick = async () => {
      const r = await window.edgeAPI.journalSetPassword(kind, oldI ? oldI.value : '', newI.value);
      if (!r.ok) { const e2 = el('p', 'jr-err'); e2.textContent = '현재 비밀번호가 틀려요.'; body.appendChild(e2); return; }
      journalPw[kind] = newI.value; draw();
    };
    cancel.onclick = draw;
    row.append(save, cancel); body.appendChild(row);
  }

  draw();
}

/* ---------- 수업 시간표 공용 (현재 교시 / 수업 종 타이머) ---------- */
// 시간표는 localStorage 'edge.schedule'에 공유 저장 → 두 위젯과 핀 창이 함께 읽고 1초마다 동기화.
function loadSchedule() {
  try { const s = JSON.parse(localStorage.getItem('edge.schedule') || 'null'); if (s && s.start) return s; } catch (_) {}
  return null;
}
function saveSchedule(s) { localStorage.setItem('edge.schedule', JSON.stringify(s)); }
function hmToMin(hm) { const m = /^(\d{1,2}):(\d{2})$/.exec(hm || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
function minToHm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; }
// 남은 시간(분, 소수) → "MM:SS", 1시간 이상이면 "H:MM:SS".
function durLabel(min) {
  const tot = Math.max(0, Math.round(min * 60));
  const h = Math.floor(tot / 3600), m = Math.floor((tot % 3600) / 60), s = tot % 60;
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
  return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
}
// 시간표 → 순서대로 슬롯 배열. period={type,n,start,end}, break={type,after,start,end}; start/end=자정 기준 분.
function scheduleSlots(s) {
  const start = hmToMin(s.start); if (start == null) return [];
  const period = Math.max(1, Math.min(180, +s.period || 50));
  const brk = Math.max(0, Math.min(120, s.brk == null ? 10 : +s.brk));
  const count = Math.max(1, Math.min(20, +s.count || 7));
  const slots = []; let t = start;
  for (let i = 1; i <= count; i++) {
    slots.push({ type: 'period', n: i, start: t, end: t + period }); t += period;
    if (i < count && brk > 0) { slots.push({ type: 'break', after: i, start: t, end: t + brk }); t += brk; }
  }
  return slots;
}

// 위젯 10 — 현재 교시: 지금이 몇 교시/쉬는 시간인지 + 남은 시간 + 진행 막대.
function renderPeriodWidget(body, w) {
  let timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function showForm() {
    stopTimer();
    const s = loadSchedule() || {};
    body.innerHTML =
      '<div class="sched-form">' +
        '<label class="sched-lab">1교시 시작<input type="time" class="dday-input sf-start" value="' + (s.start || '08:50') + '"></label>' +
        '<label class="sched-lab">교시 길이(분)<input type="number" class="dday-input sf-period" min="1" max="180" value="' + (s.period || 50) + '"></label>' +
        '<label class="sched-lab">쉬는 시간(분)<input type="number" class="dday-input sf-brk" min="0" max="120" value="' + (s.brk == null ? 10 : s.brk) + '"></label>' +
        '<label class="sched-lab">교시 수<input type="number" class="dday-input sf-count" min="1" max="20" value="' + (s.count || 7) + '"></label>' +
        '<button class="mini-btn sf-save">저장</button>' +
      '</div>';
    body.querySelector('.sf-save').onclick = () => {
      saveSchedule({
        start: body.querySelector('.sf-start').value || '08:50',
        period: +body.querySelector('.sf-period').value || 50,
        brk: Math.max(0, +body.querySelector('.sf-brk').value || 0),
        count: +body.querySelector('.sf-count').value || 7
      });
      showStatus();
    };
  }
  function showStatus() {
    stopTimer();
    if (!loadSchedule()) { showForm(); return; }
    body.innerHTML =
      '<div class="sched-tag"></div><div class="sched-big"></div>' +
      '<div class="sched-sub w-stub"></div><div class="sched-bar"><i></i></div>' +
      '<button class="dday-edit sched-edit">시간표 수정</button>';
    body.querySelector('.sched-edit').onclick = showForm;
    const tagEl = body.querySelector('.sched-tag'), bigEl = body.querySelector('.sched-big'),
          subEl = body.querySelector('.sched-sub'), bar = body.querySelector('.sched-bar i');
    function paint() {
      const sched = loadSchedule(); if (!sched) { showForm(); return; }
      const slots = scheduleSlots(sched); if (!slots.length) return;
      const cur = nowMin(), first = slots[0], last = slots[slots.length - 1];
      let tag, big, sub, pct;
      if (cur < first.start) { tag = '수업 전'; big = '1교시 대기'; sub = '시작까지 ' + durLabel(first.start - cur); pct = 0; }
      else if (cur >= last.end) { tag = '일과 종료'; big = '수고하셨어요'; sub = '오늘 일과가 끝났어요'; pct = 1; }
      else {
        const sl = slots.find((x) => cur >= x.start && cur < x.end) || last;
        const remain = sl.end - cur, dur = sl.end - sl.start;
        pct = Math.min(1, Math.max(0, 1 - remain / dur));
        if (sl.type === 'period') { tag = '수업 중'; big = sl.n + '교시'; sub = '끝까지 ' + durLabel(remain); }
        else { tag = '쉬는 시간'; big = '쉬는 시간'; sub = (sl.after + 1) + '교시까지 ' + durLabel(remain); }
      }
      tagEl.textContent = tag; bigEl.textContent = big; subEl.textContent = sub;
      bar.style.width = Math.round(pct * 100) + '%';
    }
    paint(); timer = setInterval(paint, 1000); registerTimer(timer);
  }
  showStatus();
}

// 위젯 11 — 수업 종 타이머: 다음 경계(교시 끝 / 다음 교시 시작)까지 카운트다운 + 경계 도달 시 종소리.
function renderBellWidget(body, w) {
  let timer = null, pending = null;
  body.innerHTML =
    '<div class="sched-tag bell-target"></div>' +
    '<div class="big-time bell-time">--:--</div>' +
    '<div class="sched-sub w-stub bell-next"></div>';
  const tgtEl = body.querySelector('.bell-target'), timeEl = body.querySelector('.bell-time'), nextEl = body.querySelector('.bell-next');
  function nextBoundary(slots, cur) {
    if (!slots.length) return null;
    if (cur < slots[0].start) return { at: slots[0].start, label: slots[0].n + '교시 시작', kind: 'start' };
    for (const sl of slots) {
      if (cur < sl.end) return sl.type === 'period'
        ? { at: sl.end, label: sl.n + '교시 끝', kind: 'end' }
        : { at: sl.end, label: (sl.after + 1) + '교시 시작', kind: 'start' };
    }
    return null;
  }
  function ring(b) {
    if (b.kind === 'end') { beep(740); setTimeout(() => beep(560), 220); notify('수업 종', b.label + ' — 쉬는 시간이에요.'); }
    else { beep(560); setTimeout(() => beep(740), 220); notify('수업 종', b.label + ' — 수업을 시작하세요.'); }
  }
  function paint() {
    const sched = loadSchedule();
    if (!sched) { tgtEl.textContent = '시간표 없음'; timeEl.textContent = '--:--'; nextEl.textContent = '‘현재 교시’ 위젯에서 설정하세요'; pending = null; return; }
    const slots = scheduleSlots(sched), cur = nowMin();
    if (pending && cur >= pending.at) { ring(pending); pending = null; }
    const nb = nextBoundary(slots, cur);
    if (!nb) { tgtEl.textContent = '일과 종료'; timeEl.textContent = '00:00'; nextEl.textContent = '오늘 수업이 모두 끝났어요'; pending = null; return; }
    pending = nb;
    tgtEl.textContent = nb.label + '까지';
    timeEl.textContent = durLabel(nb.at - cur);
    nextEl.textContent = minToHm(nb.at) + ' 예정';
  }
  paint(); timer = setInterval(paint, 1000); registerTimer(timer);
}

/* ---------- API 위젯 (메인 fetch → IPC) ---------- */
function fmtNum(n, d) { if (n == null || !isFinite(n)) return '–'; return Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d == null ? 2 : d }); }

// 위젯 30 — 미세먼지 (open-meteo air-quality, 한국 환경부 등급 기준)
const PM_LABEL = ['–', '좋음', '보통', '나쁨', '매우 나쁨'];
const PM_CLS = ['', 'aq-good', 'aq-normal', 'aq-bad', 'aq-vbad'];
function pmGrade(pm25, pm10) {
  const g25 = pm25 == null ? 0 : pm25 <= 15 ? 1 : pm25 <= 35 ? 2 : pm25 <= 75 ? 3 : 4;
  const g10 = pm10 == null ? 0 : pm10 <= 30 ? 1 : pm10 <= 80 ? 2 : pm10 <= 150 ? 3 : 4;
  return Math.max(g25, g10);
}
function renderAirWidget(body, w) {
  function setCity() {
    body.innerHTML = '';
    const form = el('div', 'wx-form');
    const inp = el('input', 'wx-input'); inp.placeholder = '도시 (예: 서울, 천안)'; if (w.city) inp.value = w.city;
    const btn = el('button', 'mini-btn'); btn.textContent = '설정';
    const save = () => { const c = inp.value.trim(); if (!c) return; w.city = c; saveLayout(); load(); };
    btn.onclick = save; inp.onkeydown = (e) => { if (e.key === 'Enter') save(); };
    form.append(inp, btn); body.appendChild(form);
  }
  function load() {
    body.innerHTML = '<p class="w-stub">미세먼지 불러오는 중…</p>';
    window.edgeAPI.airGet(w.city).then((d) => {
      body.innerHTML = '';
      if (!d) { const p = el('p', 'w-stub'); p.textContent = '정보를 불러올 수 없어요.'; const e2 = el('button', 'wx-edit'); e2.textContent = '도시 변경'; e2.onclick = setCity; body.append(p, e2); return; }
      const g = pmGrade(d.pm25, d.pm10);
      const badge = el('div', 'aq-badge ' + PM_CLS[g]); badge.textContent = PM_LABEL[g];
      const grid = el('div', 'aq-grid');
      grid.innerHTML =
        '<div class="aq-cell"><span class="aq-k">초미세 PM2.5</span><span class="aq-v">' + fmtNum(d.pm25, 0) + ' <i>㎍/㎥</i></span></div>' +
        '<div class="aq-cell"><span class="aq-k">미세 PM10</span><span class="aq-v">' + fmtNum(d.pm10, 0) + ' <i>㎍/㎥</i></span></div>';
      const foot = el('div', 'aq-foot');
      const city = el('span', 'aq-city'); city.textContent = d.name || w.city;
      const refresh = el('button', 'wx-edit'); refresh.textContent = '새로고침'; refresh.onclick = load;
      const edit = el('button', 'wx-edit'); edit.textContent = '도시 변경'; edit.onclick = setCity;
      foot.append(city, refresh, edit);
      body.append(badge, grid, foot);
    });
  }
  if (w.city) load(); else setCity();
}

// 위젯 33 — 환율 (open.er-api.com)
const FX_LIST = ['KRW', 'USD', 'EUR', 'JPY', 'CNY', 'GBP', 'AUD', 'CAD', 'HKD', 'CHF', 'SGD', 'THB', 'VND'];
function renderFxWidget(body, w) {
  if (!w.base) w.base = 'USD';
  if (!w.target) w.target = 'KRW';
  if (w.amount == null) w.amount = 1;
  let rates = null;
  body.innerHTML =
    '<div class="fx-row"><input class="fx-amt dday-input" type="number" min="0" step="any"><select class="fx-from dday-input"></select></div>' +
    '<div class="fx-eq">↓</div>' +
    '<div class="fx-row"><input class="fx-out dday-input" readonly><select class="fx-to dday-input"></select></div>' +
    '<div class="fx-foot"><span class="fx-rate w-stub">환율 불러오는 중…</span><button class="wx-edit fx-refresh">새로고침</button></div>';
  const amt = body.querySelector('.fx-amt'), fromS = body.querySelector('.fx-from'), toS = body.querySelector('.fx-to'), out = body.querySelector('.fx-out'), rateEl = body.querySelector('.fx-rate');
  FX_LIST.forEach((c) => { [fromS, toS].forEach((s) => { const o = document.createElement('option'); o.value = c; o.textContent = c; s.appendChild(o); }); });
  amt.value = w.amount; fromS.value = w.base; toS.value = w.target;
  function calc() {
    if (!rates) { out.value = ''; return; }
    const r = rates[toS.value];
    if (r == null) { out.value = '–'; rateEl.textContent = '지원하지 않는 통화'; return; }
    const v = parseFloat(amt.value);
    out.value = isFinite(v) ? fmtNum(v * r, 2) : '';
    rateEl.textContent = '1 ' + fromS.value + ' = ' + fmtNum(r, 2) + ' ' + toS.value;
  }
  function load() {
    rateEl.textContent = '환율 불러오는 중…';
    window.edgeAPI.fxGet(fromS.value).then((d) => {
      if (!d || !d.rates) { rateEl.textContent = '환율을 불러올 수 없어요.'; rates = null; return; }
      rates = d.rates; calc();
    });
  }
  amt.oninput = () => { w.amount = parseFloat(amt.value) || 0; saveLayout(); calc(); };
  fromS.onchange = () => { w.base = fromS.value; saveLayout(); load(); };
  toS.onchange = () => { w.target = toS.value; saveLayout(); calc(); };
  body.querySelector('.fx-refresh').onclick = load;
  load();
}

// 위젯 32 — 주식·지수 (Yahoo Finance; 등락은 전일 종가 대비)
const STOCK_PRESET = [
  { s: '^ks11', n: '코스피' }, { s: '^kq11', n: '코스닥' }, { s: '^gspc', n: 'S&P 500' },
  { s: '^ixic', n: '나스닥' }, { s: '^dji', n: '다우' }, { s: '005930.ks', n: '삼성전자' },
  { s: 'aapl', n: 'Apple' }, { s: 'tsla', n: 'Tesla' }, { s: 'nvda', n: 'NVIDIA' }
];
function renderStockWidget(body, w) {
  if (!Array.isArray(w.symbols) || !w.symbols.length) w.symbols = ['^KS11', '^GSPC', 'AAPL'];
  let data = [];
  function nameOf(sym, d) {
    const p = STOCK_PRESET.find((x) => x.s === sym.toLowerCase());
    return p ? p.n : (d && d.name) ? d.name : sym.toUpperCase();
  }
  function draw() {
    body.innerHTML = '';
    const list = el('div', 'stk-list');
    if (!w.symbols.length) { const p = el('p', 'w-stub'); p.textContent = '심볼을 추가하세요.'; list.appendChild(p); }
    w.symbols.forEach((sym) => {
      const d = data.find((x) => x && x.symbol === sym);
      const row = el('div', 'stk-row');
      const name = el('span', 'stk-sym'); name.textContent = nameOf(sym, d);
      const price = el('span', 'stk-price'); price.textContent = (d && d.price != null) ? fmtNum(d.price, 2) : '–';
      const chg = el('span', 'stk-chg');
      if (d && d.price != null && d.prevClose != null && d.prevClose !== 0) {
        const diff = d.price - d.prevClose, pct = diff / d.prevClose * 100;
        chg.textContent = (diff >= 0 ? '▲ ' : '▼ ') + fmtNum(Math.abs(pct), 2) + '%';
        chg.className = 'stk-chg ' + (diff >= 0 ? 'up' : 'down');
        chg.title = (diff >= 0 ? '+' : '−') + fmtNum(Math.abs(diff), 2) + ' (전일 대비)';
      }
      const del = el('button', 'stk-del'); del.textContent = '×'; del.title = '제거';
      del.onclick = () => { w.symbols = w.symbols.filter((x) => x !== sym); saveLayout(); draw(); };
      row.append(name, price, chg, del);
      list.appendChild(row);
    });
    body.appendChild(list);
    const add = el('div', 'stk-add');
    const inp = el('input', 'dday-input stk-input'); inp.placeholder = '심볼 (^KS11, AAPL, 005930.KS)';
    const btn = el('button', 'mini-btn'); btn.textContent = '추가';
    const addSym = () => { const s = inp.value.trim(); inp.value = ''; if (!s || w.symbols.includes(s)) return; w.symbols.push(s); saveLayout(); load(); };
    btn.onclick = addSym; inp.onkeydown = (e) => { if (e.key === 'Enter') addSym(); };
    add.append(inp, btn);
    const refresh = el('button', 'wx-edit stk-refresh'); refresh.textContent = '새로고침'; refresh.onclick = load;
    body.append(add, refresh);
  }
  function load() {
    if (!w.symbols.length) { data = []; draw(); return; }
    window.edgeAPI.stockGet(w.symbols).then((d) => { data = d || []; draw(); });
  }
  load();
}

// 위젯 12 — 급식 (NEIS)
function ymdOf(d) { return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
function renderMealWidget(body, w) {
  let offset = 0;
  function setSchool() {
    body.innerHTML = '';
    const form = el('div', 'meal-search');
    const inp = el('input', 'dday-input'); inp.placeholder = '학교 이름 (예: 충남삼성고)'; if (w.school) inp.value = w.school;
    const btn = el('button', 'mini-btn'); btn.textContent = '검색';
    const results = el('div', 'meal-results');
    const doSearch = () => {
      const n = inp.value.trim(); if (!n) return;
      results.innerHTML = '<p class="w-stub">검색 중…</p>';
      window.edgeAPI.mealSchools(n).then((listv) => {
        results.innerHTML = '';
        if (!listv || !listv.length) { results.innerHTML = '<p class="w-stub">학교를 찾을 수 없어요.</p>'; return; }
        listv.forEach((s) => {
          const r = el('button', 'meal-school');
          const b = el('b'); b.textContent = s.name; const ad = el('span'); ad.textContent = s.addr || '';
          r.append(b, ad);
          r.onclick = () => { w.atpt = s.atpt; w.code = s.code; w.school = s.name; saveLayout(); offset = 0; load(); };
          results.appendChild(r);
        });
      });
    };
    btn.onclick = doSearch; inp.onkeydown = (e) => { if (e.key === 'Enter') doSearch(); };
    form.append(inp, btn); body.append(form, results);
  }
  function load() {
    body.innerHTML = '<p class="w-stub">급식 불러오는 중…</p>';
    const date = new Date(); date.setDate(date.getDate() + offset);
    window.edgeAPI.mealGet({ atpt: w.atpt, code: w.code, ymd: ymdOf(date) }).then((d) => {
      body.innerHTML = '';
      const head = el('div', 'meal-head');
      const prev = el('button', 'cal-nav'); prev.textContent = '‹'; prev.onclick = () => { offset--; load(); };
      const next = el('button', 'cal-nav'); next.textContent = '›'; next.onclick = () => { offset++; load(); };
      const dd = ['일', '월', '화', '수', '목', '금', '토'][date.getDay()];
      const title = el('span', 'meal-date'); title.textContent = (date.getMonth() + 1) + '/' + date.getDate() + ' (' + dd + ')' + (offset === 0 ? ' · 오늘' : '');
      head.append(prev, title, next); body.appendChild(head);
      const meals = (d && d.meals) || [];
      if (!meals.length) { const p = el('p', 'w-stub'); p.textContent = '급식 정보가 없어요.'; body.appendChild(p); }
      else meals.forEach((m) => {
        const sec = el('div', 'meal-sec');
        const h = el('div', 'meal-type'); h.textContent = m.type + (m.cal ? ' · ' + m.cal : '');
        const dish = el('div', 'meal-dishes'); dish.textContent = m.dishes.join(', ');
        sec.append(h, dish); body.appendChild(sec);
      });
      const foot = el('div', 'meal-foot');
      const school = el('span', 'meal-name'); school.textContent = w.school || '';
      const change = el('button', 'wx-edit'); change.textContent = '학교 변경'; change.onclick = setSchool;
      foot.append(school, change); body.appendChild(foot);
    });
  }
  if (w.atpt && w.code) load(); else setSchool();
}

/* ---------- 시스템 위젯 (os / PowerShell / qrcode) ---------- */
function fmtBytes(n, d) {
  if (n == null || !isFinite(n)) return '–';
  const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; n = Math.max(0, n);
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return n.toFixed(i === 0 ? 0 : (d == null ? 1 : d)) + ' ' + u[i];
}

// 위젯 46 — CPU·RAM (메인 os 모듈, 2초 폴링)
function renderSysStatWidget(body, w) {
  body.innerHTML =
    '<div class="stat-row"><span class="stat-k">CPU</span><div class="stat-bar"><i class="stat-cpu"></i></div><span class="stat-v stat-cpuv">–</span></div>' +
    '<div class="stat-row"><span class="stat-k">RAM</span><div class="stat-bar"><i class="stat-ram"></i></div><span class="stat-v stat-ramv">–</span></div>' +
    '<div class="stat-sub w-stub stat-mem"></div>';
  const cpuBar = body.querySelector('.stat-cpu'), cpuV = body.querySelector('.stat-cpuv'),
        ramBar = body.querySelector('.stat-ram'), ramV = body.querySelector('.stat-ramv'), mem = body.querySelector('.stat-mem');
  function tick() {
    window.edgeAPI.sysStats().then((d) => {
      if (!d || !document.contains(cpuBar)) return;
      cpuBar.style.width = d.cpu + '%'; cpuV.textContent = d.cpu + '%'; cpuBar.classList.toggle('hot', d.cpu >= 85);
      const ramPct = d.memTotal ? Math.round(d.memUsed / d.memTotal * 100) : 0;
      ramBar.style.width = ramPct + '%'; ramV.textContent = ramPct + '%'; ramBar.classList.toggle('hot', ramPct >= 85);
      mem.textContent = fmtBytes(d.memUsed, 1) + ' / ' + fmtBytes(d.memTotal, 1) + ' 사용';
    });
  }
  tick(); registerTimer(setInterval(tick, 2000));
}

// 위젯 48 — 네트워크 / Wi-Fi (메인 PowerShell, 2초 폴링 델타 속도)
function renderNetWidget(body, w) {
  body.innerHTML =
    '<div class="net-head"><span class="net-name">…</span><span class="net-sig"></span></div>' +
    '<div class="net-row"><span class="net-ico">▼</span><span class="net-down">–</span></div>' +
    '<div class="net-row"><span class="net-ico up">▲</span><span class="net-up">–</span></div>';
  const nameEl = body.querySelector('.net-name'), sigEl = body.querySelector('.net-sig'),
        downEl = body.querySelector('.net-down'), upEl = body.querySelector('.net-up');
  function tick() {
    window.edgeAPI.netStats().then((d) => {
      if (!document.contains(nameEl)) return;
      if (!d) { nameEl.textContent = '연결 없음'; return; }
      nameEl.textContent = d.name || '네트워크';
      sigEl.textContent = d.signal != null ? '신호 ' + d.signal + '%' : '';
      downEl.textContent = fmtBytes(d.down, 1) + '/s';
      upEl.textContent = fmtBytes(d.up, 1) + '/s';
    });
  }
  tick(); registerTimer(setInterval(tick, 2000));
}

// 위젯 49 — 디스크 (메인 PowerShell, 10초 폴링)
function renderDiskWidget(body, w) {
  function tick() {
    window.edgeAPI.diskGet().then((list) => {
      if (!document.contains(body)) return;
      body.innerHTML = '';
      if (!list || !list.length) { const p = el('p', 'w-stub'); p.textContent = '디스크 정보를 불러올 수 없어요.'; body.appendChild(p); return; }
      list.forEach((dk) => {
        const pct = dk.total ? Math.round(dk.used / dk.total * 100) : 0;
        const row = el('div', 'disk-row');
        row.innerHTML =
          '<div class="disk-head"><span class="disk-name">' + dk.name + ':</span><span class="disk-v">' + fmtBytes(dk.used, 0) + ' / ' + fmtBytes(dk.total, 0) + '</span></div>' +
          '<div class="stat-bar"><i class="disk-fill' + (pct >= 90 ? ' hot' : '') + '" style="width:' + pct + '%"></i></div>';
        body.appendChild(row);
      });
    });
  }
  tick(); registerTimer(setInterval(tick, 10000));
}

// 위젯 40 — QR 코드 (메인 qrcode)
function renderQrWidget(body, w) {
  body.innerHTML =
    '<div class="qr-form"><input class="dday-input qr-input" placeholder="URL·텍스트 입력"><button class="mini-btn qr-go">생성</button></div>' +
    '<div class="qr-out"></div>';
  const inp = body.querySelector('.qr-input'), out = body.querySelector('.qr-out');
  inp.value = w.text || '';
  function make() {
    const t = inp.value.trim(); w.text = t; saveLayout();
    if (!t) { out.innerHTML = '<p class="w-stub">내용을 입력하세요.</p>'; return; }
    out.innerHTML = '<p class="w-stub">생성 중…</p>';
    window.edgeAPI.qrMake(t).then((url) => {
      if (!document.contains(out)) return;
      if (!url) { out.innerHTML = '<p class="w-stub">생성 실패</p>'; return; }
      out.innerHTML = ''; const img = el('img', 'qr-img'); img.src = url; img.alt = 'QR'; out.appendChild(img);
    });
  }
  body.querySelector('.qr-go').onclick = make; inp.onkeydown = (e) => { if (e.key === 'Enter') make(); };
  if (w.text) make();
}

const WIDGETS = {
  clock: { name: '시계', icon: 'clock', render: renderClock },
  launcher: { name: '앱 런처', icon: 'grid', render: renderLauncherWidget },
  macro: { name: '매크로', icon: 'macro', render: renderMacroWidget },
  notes: { name: '스티커 메모', icon: 'note', render: renderNotesWidget },
  calculator: { name: '계산기', icon: 'calc', render: renderCalcWidget },
  stopwatch: { name: '스톱워치', icon: 'timer', render: renderStopwatchWidget },
  screenshot: { name: '스크린샷', icon: 'camera', render: renderScreenshotWidget },
  countdown: { name: '카운트다운', icon: 'hourglass', render: renderCountdownWidget },
  pomodoro: { name: '포모도로', icon: 'timer', render: renderPomodoroWidget },
  converter: { name: '단위 변환', icon: 'swap', render: renderConverterWidget },
  quote: { name: '오늘의 명언', icon: 'quote', render: renderQuoteWidget },
  colorpick: { name: '색 추출', icon: 'dropper', render: renderColorPickerWidget },
  battery: { name: '배터리', icon: 'battery', render: renderBatteryWidget },
  gratitude: { name: '감사 일기', icon: 'heart', render: renderJournalWidget },
  praise: { name: '칭찬 일기', icon: 'sparkle', render: renderJournalWidget },
  checklist: { name: '반복 체크리스트', icon: 'checklist', render: renderChecklistWidget },
  habit: { name: '습관 트래커', icon: 'habit', render: renderHabitWidget },
  kanban: { name: '칸반 보드', icon: 'kanban', render: renderKanbanWidget },
  reminder: { name: '리마인더', icon: 'bell', render: renderReminderWidget },
  clipboard: { name: '클립보드', icon: 'clipboard', render: renderClipboardWidget },
  system: { name: '시스템 제어', icon: 'sliders', render: renderSystemWidget },
  weather: { name: '날씨', icon: 'sun', render: renderWeatherWidget },
  search: { name: '빠른 검색', icon: 'search', render: renderSearchWidget },
  calendar: { name: '미니 달력', icon: 'calendar', render: renderCalendarWidget },
  dday: { name: '디데이', icon: 'flag', render: renderDdayWidget },
  period: { name: '현재 교시', icon: 'period', render: renderPeriodWidget },
  classbell: { name: '수업 종 타이머', icon: 'bellring', render: renderBellWidget },
  air: { name: '미세먼지', icon: 'air', render: renderAirWidget },
  fx: { name: '환율', icon: 'fx', render: renderFxWidget },
  stock: { name: '주식·지수', icon: 'chart', render: renderStockWidget },
  meal: { name: '급식', icon: 'meal', render: renderMealWidget },
  cpu: { name: 'CPU·RAM', icon: 'cpu', render: renderSysStatWidget },
  network: { name: '네트워크', icon: 'wifi', render: renderNetWidget },
  disk: { name: '디스크', icon: 'disk', render: renderDiskWidget },
  qr: { name: 'QR 코드', icon: 'qr', render: renderQrWidget },
  todo: { name: '오늘 할 일', icon: 'check', render: renderTodoWidget },
  unknown: { name: '알 수 없음', icon: 'file', render: stub('알 수 없는 위젯.') }
};

/* ---------- resize grip ---------- */
function setupGrip() {
  const grip = document.getElementById('grip');
  let resizing = false, startScreen = 0, startSize = 0;
  grip.addEventListener('pointerdown', (e) => {
    resizing = true;
    try { grip.setPointerCapture(e.pointerId); } catch (_) {}
    const horiz = (document.body.dataset.edge === 'left' || document.body.dataset.edge === 'right');
    startScreen = horiz ? e.screenX : e.screenY;
    startSize = curSize;
    e.preventDefault();
  });
  grip.addEventListener('pointermove', (e) => {
    if (!resizing) return;
    const edge = document.body.dataset.edge;
    const horiz = (edge === 'left' || edge === 'right');
    let delta = (horiz ? e.screenX : e.screenY) - startScreen;
    if (edge === 'right' || edge === 'bottom') delta = -delta;
    curSize = startSize + delta;
    window.edgeAPI.setSize(curSize);
  });
  const end = (e) => { if (!resizing) return; resizing = false; try { grip.releasePointerCapture(e.pointerId); } catch (_) {} window.edgeAPI.persistSize(); };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
}
