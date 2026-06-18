const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  edge: 'right',            // 'left' | 'right' | 'top' | 'bottom'
  size: 320,               // width (left/right) or height (top/bottom), in px
  minSize: 200,
  maxSize: 640,
  activePanel: 'apps',     // last opened panel id
  triggers: {
    hover: true,           // open when the mouse hits the docked edge
    handle: true,          // show an always-visible handle at the edge
    hotkey: false
  },
  hotkey: 'Control+Shift+E',
  hoverThreshold: 3,       // px from the screen edge that counts as "at the edge"
  autoCloseDelay: 600,     // ms the cursor must stay away before the panel closes
  opacity: 1,              // whole-window opacity = "배경 투명도" (0.3–1)
  widgetOpacity: 1,        // widget card opacity = "위젯 투명도" (0.3–1)
  handleOffset: 0.5,       // 0..1 position of the handle along its edge
  handleLength: 72,        // handle bar length (px)
  handleThickness: 6,      // handle bar thickness (px)
  theme: 'dark',           // 'dark' | 'light' | 'auto'
  accent: '#6366f1',       // accent color (hex)
  navStyle: 'both',        // page navigation: 'both' | 'dots' | 'arrows'
  pageWidth: 360,          // base page width (px); wider panels show multiple pages side by side
  handleColor: '#2563eb',  // handle bar color
  handleOpacity: 1,        // handle bar opacity (0.2–1)
  handleShape: 'bar',      // 'bar' | 'rounded' | 'pill'
  handleImage: null,       // optional data URL used as the handle background
  alwaysOpen: false,       // keep the panel open (disable auto-close)
  journalHash: '',         // password hash for the gratitude/praise journals
  fontScale: 1,            // UI/text zoom factor (0.8–1.5)
  favorites: []            // header favorite buttons: widget type per slot (up to 3)
};

let cache = null;

function file() {
  return path.join(app.getPath('userData'), 'config.json');
}

function deepMerge(base, extra) {
  for (const k of Object.keys(extra)) {
    const v = extra[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      base[k] = deepMerge(base[k] && typeof base[k] === 'object' ? base[k] : {}, v);
    } else if (v !== undefined) {
      base[k] = v;
    }
  }
  return base;
}

function load() {
  if (cache) return cache;
  try {
    const raw = JSON.parse(fs.readFileSync(file(), 'utf8'));
    cache = deepMerge(structuredClone(DEFAULTS), raw);
  } catch {
    cache = structuredClone(DEFAULTS);
  }
  return cache;
}

// Update the in-memory config only (no disk write) — use for high-frequency changes like live resize.
function update(patch) {
  cache = deepMerge(load(), patch || {});
  return cache;
}

// Update and persist to disk.
function save(patch) {
  update(patch || {});
  try {
    fs.writeFileSync(file(), JSON.stringify(cache, null, 2));
  } catch (e) {
    console.error('[config] save failed:', e);
  }
  return cache;
}

module.exports = { load, update, save, DEFAULTS };
