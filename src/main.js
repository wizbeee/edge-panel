const { app, BrowserWindow, Tray, Menu, ipcMain, screen, globalShortcut, nativeImage, shell, dialog, nativeTheme, clipboard, Notification } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const os = require('os');
const QRCode = require('qrcode');
const crypto = require('crypto');
const config = require('./config');
const store = require('./store');
const { autoUpdater } = require('electron-updater');

let panel = null;     // the sliding panel window
let handle = null;    // the always-visible edge handle window
let tray = null;
let panelOpen = false;
let panelReady = false;   // renderer finished loading index.html
let lastInside = 0;       // last time the cursor was over the open panel
let suppressHoverUntil = 0;
let pollTimer = null;
let hideTimer = null;
let slideTimer = null;
let handleDragging = false;
let reassertCount = 0;
let pickMode = false; // true while the screen color picker (EyeDropper) is active

function clampOpacity(v) { return Math.min(1, Math.max(0.3, Number(v) || 1)); }

function themeBg(t) {
  const dark = t === 'dark' || (t === 'auto' && nativeTheme.shouldUseDarkColors);
  return dark ? '#15171c' : '#f5f6f8';
}

const RENDERER = path.join(__dirname, '..', 'renderer');
const PRELOAD = path.join(__dirname, 'preload.js');

function log(m) { console.log('[edge] ' + m); }
function primary() { return screen.getPrimaryDisplay(); }

function clampSize(edge, size) {
  const cfg = config.load();
  const wa = primary().workArea;
  const limit = (edge === 'left' || edge === 'right') ? wa.width : wa.height;
  const max = Math.min(cfg.maxSize, Math.round(limit * 0.92));
  return Math.max(cfg.minSize, Math.min(Math.round(size), max));
}

// Final docked rectangle (panel fully on screen, flush to the edge).
function dockBounds(edge, size) {
  const wa = primary().workArea;
  switch (edge) {
    case 'left':   return { x: wa.x, y: wa.y, width: size, height: wa.height };
    case 'right':  return { x: wa.x + wa.width - size, y: wa.y, width: size, height: wa.height };
    case 'top':    return { x: wa.x, y: wa.y, width: wa.width, height: size };
    case 'bottom': return { x: wa.x, y: wa.y + wa.height - size, width: wa.width, height: size };
    default:       return { x: wa.x + wa.width - size, y: wa.y, width: size, height: wa.height };
  }
}

// Off-screen rectangle (panel parked just outside the edge) — the slide start/end.
function offBounds(edge, size) {
  const wa = primary().workArea;
  switch (edge) {
    case 'left':   return { x: wa.x - size, y: wa.y, width: size, height: wa.height };
    case 'right':  return { x: wa.x + wa.width, y: wa.y, width: size, height: wa.height };
    case 'top':    return { x: wa.x, y: wa.y - size, width: wa.width, height: size };
    case 'bottom': return { x: wa.x, y: wa.y + wa.height, width: wa.width, height: size };
    default:       return { x: wa.x + wa.width, y: wa.y, width: size, height: wa.height };
  }
}

function applyDock() {
  if (!panel) return;
  const cfg = config.load();
  panel.setBounds(dockBounds(cfg.edge, clampSize(cfg.edge, cfg.size)));
}

// Animate a window's bounds from its current position to `to` over `duration` ms.
function animateBounds(win, to, duration, onDone) {
  if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
  if (!win || win.isDestroyed()) return;
  const from = win.getBounds();
  const start = Date.now();
  slideTimer = setInterval(() => {
    if (!win || win.isDestroyed()) { clearInterval(slideTimer); slideTimer = null; return; }
    const t = Math.min(1, (Date.now() - start) / duration);
    const e = 1 - Math.pow(1 - t, 3); // easeOutCubic
    win.setBounds({
      x: Math.round(from.x + (to.x - from.x) * e),
      y: Math.round(from.y + (to.y - from.y) * e),
      width: Math.round(from.width + (to.width - from.width) * e),
      height: Math.round(from.height + (to.height - from.height) * e)
    });
    if (t >= 1) { clearInterval(slideTimer); slideTimer = null; if (onDone) onDone(); }
  }, 16);
}

function sendState() {
  if (!panel || panel.isDestroyed()) return;
  const cfg = config.load();
  panel.webContents.send('panel:state', {
    open: panelOpen,
    edge: cfg.edge,
    size: clampSize(cfg.edge, cfg.size),
    activePanel: cfg.activePanel
  });
}

function openPanel() {
  if (!panel || !panelReady) return; // never "open" before the UI can draw
  if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  const cfg = config.load();
  const size = clampSize(cfg.edge, cfg.size);
  panelOpen = true;
  if (!panel.isVisible()) panel.setBounds(offBounds(cfg.edge, size)); // start off-screen
  panel.setIgnoreMouseEvents(false);
  if (!panel.isVisible()) panel.showInactive();
  panel.setAlwaysOnTop(true, 'screen-saver');
  sendState();
  updateHandleVisibility();
  rebuildTrayMenu();
  log('open ' + cfg.edge + ' ' + size);
  animateBounds(panel, dockBounds(cfg.edge, size), 200);
  lastInside = Date.now();
}

function closePanel() {
  if (!panel || !panelOpen) return;
  panelOpen = false;
  panel.setIgnoreMouseEvents(true);
  suppressHoverUntil = Date.now() + 700;
  sendState();
  updateHandleVisibility();
  rebuildTrayMenu();
  log('close');
  const cfg = config.load();
  const size = clampSize(cfg.edge, cfg.size);
  animateBounds(panel, offBounds(cfg.edge, size), 170, () => {
    if (!panelOpen && panel && panel.isVisible()) panel.hide();
  });
  // Safety net: ensure it ends up hidden even if the animation is interrupted.
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (!panelOpen && panel && panel.isVisible()) panel.hide();
  }, 600);
}

function togglePanel() {
  panelOpen ? closePanel() : openPanel();
}

function createPanel() {
  const cfg = config.load();
  const b = offBounds(cfg.edge, clampSize(cfg.edge, cfg.size)); // start parked off-screen
  panel = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height,
    frame: false,
    transparent: true,          // translucent panel background; opaque widgets render on top
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    hasShadow: false,
    fullscreenable: false,
    maximizable: false,
    minimizable: false,
    webPreferences: { preload: PRELOAD, contextIsolation: true, nodeIntegration: false }
  });
  panel.setAlwaysOnTop(true, 'screen-saver');
  panel.setIgnoreMouseEvents(true);
  panel.webContents.on('did-finish-load', () => {
    panelReady = true;
    log('panel did-finish-load');
    sendState();
  });
  panel.webContents.on('console-message', (_e, _l, message) => log('renderer: ' + message));
  panel.webContents.on('preload-error', (_e, _p, err) => log('preload-error: ' + (err && err.message)));
  panel.webContents.on('render-process-gone', (_e, d) => log('panel render gone: ' + (d && d.reason)));
  panel.loadFile(path.join(RENDERER, 'index.html'));
}

function createHandle() {
  handle = new BrowserWindow({
    width: 6, height: 72,
    frame: false,
    transparent: false,
    backgroundColor: '#2563eb',
    resizable: false,
    minWidth: 1,
    minHeight: 1,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: false,       // false avoids the OS min-window-size clamp (keeps the handle thin)
    show: false,
    hasShadow: false,
    webPreferences: { preload: PRELOAD, contextIsolation: true }
  });
  handle.setAlwaysOnTop(true, 'screen-saver');
  handle.webContents.on('did-finish-load', () => { positionHandle(); applyHandleStyle(); });
  handle.loadFile(path.join(RENDERER, 'handle.html'));
}

// Approximate a rounded/pill bar as a list of rectangles for setShape.
function roundedRegion(x, y, w, h, longAxis, shape) {
  if (!shape || shape === 'bar') return [{ x, y, width: w, height: h }];
  const short = longAxis === 'y' ? w : h;
  const long = longAxis === 'y' ? h : w;
  let r = shape === 'pill' ? Math.floor(short / 2) : Math.min(8, Math.floor(short / 2), Math.floor(long / 2));
  if (r < 1) return [{ x, y, width: w, height: h }];
  const rects = [];
  for (let i = 0; i < r; i++) {
    const d = r - i - 0.5;
    const inset = Math.round(r - Math.sqrt(Math.max(0, r * r - d * d)));
    if (longAxis === 'y') {
      rects.push({ x: x + inset, y: y + i, width: Math.max(1, w - 2 * inset), height: 1 });
      rects.push({ x: x + inset, y: y + h - 1 - i, width: Math.max(1, w - 2 * inset), height: 1 });
    } else {
      rects.push({ x: x + i, y: y + inset, width: 1, height: Math.max(1, h - 2 * inset) });
      rects.push({ x: x + w - 1 - i, y: y + inset, width: 1, height: Math.max(1, h - 2 * inset) });
    }
  }
  if (longAxis === 'y') rects.push({ x, y: y + r, width: w, height: Math.max(0, h - 2 * r) });
  else rects.push({ x: x + r, y, width: Math.max(0, w - 2 * r), height: h });
  return rects;
}

function applyHandleStyle() {
  if (!handle || handle.isDestroyed()) return;
  const cfg = config.load();
  handle.setOpacity(Math.min(1, Math.max(0.2, Number(cfg.handleOpacity) || 1)));
  handle.webContents.send('handle:style', { color: cfg.handleColor || '#2563eb', image: cfg.handleImage || null });
}

function positionHandle() {
  if (!handle || handle.isDestroyed()) return;
  const cfg = config.load();
  const wa = primary().workArea;
  const len = Math.max(24, Math.min(240, cfg.handleLength));
  const thick = Math.max(3, Math.min(20, cfg.handleThickness));
  const off = Math.min(1, Math.max(0, cfg.handleOffset));
  // The window spans the whole edge (well above the OS min-window-size). Only the
  // shaped rectangle is visible/clickable, so the bar can be as thin as we like.
  const PAD = 48;
  let winB, shape;
  if (cfg.edge === 'left' || cfg.edge === 'right') {
    const y0 = Math.round(off * (wa.height - len));
    winB = { x: cfg.edge === 'left' ? wa.x : wa.x + wa.width - PAD, y: wa.y, width: PAD, height: wa.height };
    const bx = cfg.edge === 'left' ? 0 : PAD - thick;
    shape = roundedRegion(bx, y0, thick, len, 'y', cfg.handleShape);
  } else {
    const x0 = Math.round(off * (wa.width - len));
    winB = { x: wa.x, y: cfg.edge === 'top' ? wa.y : wa.y + wa.height - PAD, width: wa.width, height: PAD };
    const by = cfg.edge === 'top' ? 0 : PAD - thick;
    shape = roundedRegion(x0, by, len, thick, 'x', cfg.handleShape);
  }
  handle.setBounds(winB);
  try { handle.setShape(shape); } catch (e) { log('setShape failed: ' + (e && e.message)); }
}

function updateHandleVisibility() {
  if (!handle || handle.isDestroyed()) return;
  const cfg = config.load();
  if (cfg.triggers.handle && !panelOpen && !cfg.alwaysOpen) {
    positionHandle();
    if (!handle.isVisible()) handle.showInactive();
    handle.setAlwaysOnTop(true, 'screen-saver'); // keep above every other window
    handle.moveTop();
  } else if (handle.isVisible()) {
    handle.hide();
  }
}

function createTray() {
  const iconPath = path.join(__dirname, '..', 'assets', 'tray.png');
  let img = nativeImage.createFromPath(iconPath);
  if (img.isEmpty()) img = nativeImage.createEmpty();
  tray = new Tray(img);
  tray.setToolTip('Edge Panel');
  rebuildTrayMenu();
  tray.on('click', () => togglePanel());
}

function rebuildTrayMenu() {
  if (!tray || tray.isDestroyed()) return;
  const cfg = config.load();
  const edges = [['left', '왼쪽'], ['right', '오른쪽'], ['top', '위'], ['bottom', '아래']];
  const menu = Menu.buildFromTemplate([
    { label: panelOpen ? '패널 닫기' : '패널 열기', click: () => togglePanel() },
    { type: 'separator' },
    {
      label: '붙일 위치',
      submenu: edges.map(([e, l]) => ({
        label: l, type: 'radio', checked: cfg.edge === e, click: () => setEdge(e)
      }))
    },
    {
      label: '호출 방식',
      submenu: [
        { label: '가장자리에 마우스 갖다대기', type: 'checkbox', checked: cfg.triggers.hover, click: (mi) => setTrigger('hover', mi.checked) },
        { label: '항상 보이는 손잡이', type: 'checkbox', checked: cfg.triggers.handle, click: (mi) => setTrigger('handle', mi.checked) }
      ]
    },
    { label: '항상 열어두기', type: 'checkbox', checked: cfg.alwaysOpen, click: (mi) => { config.save({ alwaysOpen: mi.checked }); if (mi.checked) openPanel(); updateHandleVisibility(); rebuildTrayMenu(); } },
    { type: 'separator' },
    { label: '업데이트 확인', click: () => checkUpdatesManual() },
    { label: '종료', click: () => app.quit() }
  ]);
  tray.setContextMenu(menu);
}

function setEdge(edge) {
  config.save({ edge });
  positionHandle();
  if (panelOpen) { applyDock(); sendState(); }
  updateHandleVisibility();
  rebuildTrayMenu();
}

function setTrigger(key, value) {
  const cfg = config.load();
  const triggers = Object.assign({}, cfg.triggers, { [key]: value });
  config.save({ triggers });
  if (key === 'hotkey') registerHotkey();
  updateHandleVisibility();
  rebuildTrayMenu();
}

function registerHotkey() {
  globalShortcut.unregisterAll();
  const cfg = config.load();
  if (cfg.triggers.hotkey && cfg.hotkey) {
    try { globalShortcut.register(cfg.hotkey, () => togglePanel()); } catch (e) { /* bad accelerator */ }
  }
}

function setupUpdates() {
  if (!app.isPackaged) { log('updater disabled (dev mode)'); return; } // only works in installed builds
  try {
    autoUpdater.autoDownload = true;
    autoUpdater.on('update-available', (i) => log('update available: ' + (i && i.version)));
    autoUpdater.on('update-downloaded', (i) => {
      const r = dialog.showMessageBoxSync({
        type: 'info', buttons: ['지금 재시작', '나중에'], defaultId: 0, cancelId: 1,
        message: '새 버전 ' + (i && i.version) + ' 준비 완료', detail: '재시작하면 업데이트가 적용됩니다.'
      });
      if (r === 0) autoUpdater.quitAndInstall();
    });
    autoUpdater.on('error', (e) => log('update error: ' + (e && e.message)));
    autoUpdater.checkForUpdates();
  } catch (e) { log('updater setup failed: ' + (e && e.message)); }
}

function checkUpdatesManual() {
  if (app.isPackaged) autoUpdater.checkForUpdates();
  else dialog.showMessageBox({ message: '개발 모드에서는 업데이트 확인이 비활성화됩니다.', detail: '설치형 빌드에서 동작합니다.' });
}

function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(tick, 100);
}

function tick() {
  if (!panel) return;
  if (pickMode) return; // don't auto-close while picking a color anywhere on screen
  // periodically re-assert the handle as topmost (other apps can steal z-order)
  reassertCount++;
  if (reassertCount % 20 === 0 && handle && !handle.isDestroyed() && handle.isVisible()) {
    handle.setAlwaysOnTop(true, 'screen-saver');
  }
  const cfg = config.load();
  if (cfg.alwaysOpen) { if (!panelOpen && panelReady) openPanel(); return; } // stay open, no auto-close
  const pt = screen.getCursorScreenPoint();
  const disp = primary();
  const b = disp.bounds, wa = disp.workArea;
  const t = Math.max(1, cfg.hoverThreshold);

  let atEdge = false;
  if (cfg.edge === 'right')       atEdge = pt.x >= b.x + b.width - t && pt.y >= wa.y && pt.y <= wa.y + wa.height;
  else if (cfg.edge === 'left')   atEdge = pt.x <= b.x + t && pt.y >= wa.y && pt.y <= wa.y + wa.height;
  else if (cfg.edge === 'top')    atEdge = pt.y <= b.y + t && pt.x >= wa.x && pt.x <= wa.x + wa.width;
  else if (cfg.edge === 'bottom') atEdge = pt.y >= b.y + b.height - t && pt.x >= wa.x && pt.x <= wa.x + wa.width;

  if (!panelOpen) {
    if (cfg.triggers.hover && atEdge && Date.now() > suppressHoverUntil) openPanel();
    return;
  }

  const pb = panel.getBounds();
  const m = 12;
  const inside = pt.x >= pb.x - m && pt.x <= pb.x + pb.width + m && pt.y >= pb.y - m && pt.y <= pb.y + pb.height + m;
  if (inside || panel.isFocused()) lastInside = Date.now();
  else if (Date.now() - lastInside > cfg.autoCloseDelay) closePanel();
}

// ---- IPC ----
ipcMain.on('panel:set-size', (_e, size) => {
  const cfg = config.load();
  config.update({ size: clampSize(cfg.edge, size) });
  if (panelOpen) applyDock();
});
ipcMain.on('panel:persist', () => { const cfg = config.load(); config.save({ size: cfg.size }); });
ipcMain.on('panel:set-edge', (_e, edge) => setEdge(edge));
ipcMain.on('panel:set-trigger', (_e, { key, value }) => setTrigger(key, value));
ipcMain.on('panel:close', () => closePanel());
ipcMain.on('panel:toggle', () => togglePanel());
ipcMain.on('panel:switch', (_e, id) => config.save({ activePanel: id }));
ipcMain.on('panel:set-opacity', (_e, v) => {
  config.save({ opacity: clampOpacity(v) }); // applied as the panel-background alpha in the renderer
});
ipcMain.on('panel:set-handle-size', (_e, { len, thick }) => {
  config.save({
    handleLength: Math.max(24, Math.min(240, Math.round(len))),
    handleThickness: Math.max(3, Math.min(20, Math.round(thick)))
  });
  positionHandle();
});
ipcMain.on('panel:set-handle-offset', (_e, off) => {
  config.save({ handleOffset: Math.min(1, Math.max(0, Number(off) || 0)) });
  positionHandle();
});
ipcMain.on('handle:drag-start', () => { handleDragging = true; });
ipcMain.on('handle:drag-move', (_e, { x, y }) => {
  if (!handleDragging) return;
  const disp = primary();
  const b = disp.bounds, wa = disp.workArea;
  // snap to whichever screen edge the cursor is closest to (move across edges)
  const dLeft = x - b.x, dRight = (b.x + b.width) - x, dTop = y - b.y, dBottom = (b.y + b.height) - y;
  const m = Math.min(dLeft, dRight, dTop, dBottom);
  let edge = 'right';
  if (m === dLeft) edge = 'left'; else if (m === dRight) edge = 'right';
  else if (m === dTop) edge = 'top'; else edge = 'bottom';
  const len = Math.max(24, Math.min(240, config.load().handleLength));
  let off;
  if (edge === 'left' || edge === 'right') off = (y - wa.y - len / 2) / Math.max(1, wa.height - len);
  else off = (x - wa.x - len / 2) / Math.max(1, wa.width - len);
  config.update({ edge, handleOffset: Math.min(1, Math.max(0, off)) });
  positionHandle();
});
ipcMain.on('handle:drag-end', () => {
  handleDragging = false;
  const cfg = config.load();
  config.save({ edge: cfg.edge, handleOffset: cfg.handleOffset });
  positionHandle();
  rebuildTrayMenu();
  sendState(); // keep the panel's docked edge in sync with the handle
});
ipcMain.on('handle:set-style', (_e, patch) => {
  config.save(patch || {});
  positionHandle();
  applyHandleStyle();
});
ipcMain.handle('panel:get-state', () => {
  const cfg = config.load();
  return {
    open: panelOpen, edge: cfg.edge, size: clampSize(cfg.edge, cfg.size),
    activePanel: cfg.activePanel, triggers: cfg.triggers, opacity: cfg.opacity, widgetOpacity: cfg.widgetOpacity,
    handleOffset: cfg.handleOffset, handleLength: cfg.handleLength, handleThickness: cfg.handleThickness,
    theme: cfg.theme, accent: cfg.accent, navStyle: cfg.navStyle, pageWidth: cfg.pageWidth,
    handleColor: cfg.handleColor, handleOpacity: cfg.handleOpacity, handleShape: cfg.handleShape, handleImage: cfg.handleImage,
    alwaysOpen: cfg.alwaysOpen, journalHash: cfg.journalHash,
    fontScale: cfg.fontScale, favorites: cfg.favorites
  };
});

// ---- preferences (theme / accent / nav) ----
ipcMain.on('prefs:set', (_e, patch) => {
  config.save(patch || {}); // theme/colors are applied in the renderer via CSS variables
  if (patch && patch.alwaysOpen !== undefined) {
    if (patch.alwaysOpen) openPanel();
    updateHandleVisibility();
    rebuildTrayMenu();
  }
});

// ---- page / widget layout ----
function defaultLayout() {
  return {
    pages: [
      { id: 'p1', widgets: [{ id: 'w1', type: 'clock' }, { id: 'w2', type: 'launcher' }, { id: 'w3', type: 'notes' }] },
      { id: 'p2', widgets: [{ id: 'w4', type: 'calculator' }, { id: 'w5', type: 'stopwatch' }] }
    ]
  };
}
ipcMain.handle('layout:get', () => store.read('layout', defaultLayout()));
ipcMain.on('layout:set', (_e, l) => { if (l && Array.isArray(l.pages)) store.write('layout', l); });

// ---- app launcher ----
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

async function iconFor(p) {
  try { const img = await app.getFileIcon(p, { size: 'normal' }); return img.isEmpty() ? null : img.toDataURL(); }
  catch { return null; }
}

async function addPaths(paths) {
  const items = store.read('launcher', []);
  for (const p of (paths || [])) {
    if (!p) continue;
    items.push({ id: uid(), type: 'path', target: p, name: path.basename(p) || p, icon: await iconFor(p) });
  }
  store.write('launcher', items);
  return items;
}

ipcMain.handle('launcher:list', () => store.read('launcher', []));
ipcMain.handle('launcher:add-dialog', async () => {
  const res = await dialog.showOpenDialog({ title: '앱·파일 추가', properties: ['openFile', 'multiSelections'] });
  return res.canceled ? store.read('launcher', []) : addPaths(res.filePaths);
});
ipcMain.handle('launcher:add-paths', (_e, paths) => addPaths(paths));
ipcMain.handle('launcher:add-url', (_e, url) => {
  const u = (url || '').trim();
  if (!u) return store.read('launcher', []);
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) {
    const items = store.read('launcher', []);
    let name = u; try { name = new URL(u).hostname || u; } catch (_) {}
    items.push({ id: uid(), type: 'url', target: u, name, icon: null });
    store.write('launcher', items);
    return items;
  }
  return addPaths([u]);
});
ipcMain.on('launcher:launch', (_e, id) => {
  const it = store.read('launcher', []).find((x) => x.id === id);
  if (!it) return;
  if (it.type === 'url') shell.openExternal(it.target);
  else shell.openPath(it.target).then((err) => { if (err) log('launch error: ' + err); });
});
ipcMain.handle('launcher:remove', (_e, id) => {
  const items = store.read('launcher', []).filter((x) => x.id !== id);
  store.write('launcher', items);
  return items;
});

// ---- mini tools ----
ipcMain.on('tools:screenshot', () => { shell.openExternal('ms-screenclip:').catch(() => {}); });

// ---- clipboard history ----
let clipHistory = store.read('clipboard', []);
let clipLast = '';
let clipSelfSet = false;
let clipTimer = null;
function pushClip() { if (panel && !panel.isDestroyed()) panel.webContents.send('clip:update', clipHistory); }
function startClipboard() {
  clipLast = clipboard.readText() || '';
  clipTimer = setInterval(() => {
    let t = '';
    try { t = clipboard.readText(); } catch (_) { return; }
    if (!t || t === clipLast) return;
    clipLast = t;
    if (clipSelfSet) { clipSelfSet = false; return; }
    clipHistory = clipHistory.filter((x) => x.text !== t);
    clipHistory.unshift({ id: uid(), text: t, pinned: false });
    while (clipHistory.length > 40) {
      let idx = -1;
      for (let i = clipHistory.length - 1; i >= 0; i--) { if (!clipHistory[i].pinned) { idx = i; break; } }
      if (idx === -1) break;
      clipHistory.splice(idx, 1);
    }
    store.write('clipboard', clipHistory);
    pushClip();
  }, 1000);
}
ipcMain.handle('clip:list', () => clipHistory);
ipcMain.on('clip:copy', (_e, id) => {
  const it = clipHistory.find((x) => x.id === id);
  if (!it) return;
  clipSelfSet = true; clipLast = it.text;
  clipboard.writeText(it.text);
});
ipcMain.on('clip:remove', (_e, id) => { clipHistory = clipHistory.filter((x) => x.id !== id); store.write('clipboard', clipHistory); pushClip(); });
ipcMain.on('clip:clear', () => { clipHistory = clipHistory.filter((x) => x.pinned); store.write('clipboard', clipHistory); pushClip(); });
ipcMain.on('clip:pin', (_e, id) => { const it = clipHistory.find((x) => x.id === id); if (it) it.pinned = !it.pinned; store.write('clipboard', clipHistory); pushClip(); });
ipcMain.on('clip:write-text', (_e, t) => { if (typeof t === 'string' && t) { clipSelfSet = true; clipLast = t; clipboard.writeText(t); } });

// ---- system control (no admin / no install) ----
function psRun(inner) { exec('powershell -NoProfile -WindowStyle Hidden -Command "' + inner + '"', () => {}); }
ipcMain.on('sys:media', (_e, action) => {
  const codes = { mute: 173, voldown: 174, volup: 175, next: 176, prev: 177, playpause: 179 };
  const c = codes[action];
  if (c != null) psRun('(New-Object -ComObject WScript.Shell).SendKeys([char]' + c + ')');
});
ipcMain.on('sys:lock', () => exec('rundll32.exe user32.dll,LockWorkStation', () => {}));
ipcMain.on('sys:brightness', (_e, level) => {
  const v = Math.max(0, Math.min(100, Math.round(level)));
  psRun('(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1,' + v + ')');
});
ipcMain.handle('sys:get-brightness', () => new Promise((resolve) => {
  exec('powershell -NoProfile -Command "(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightness).CurrentBrightness"', (err, stdout) => {
    const n = parseInt(String(stdout || '').trim(), 10);
    resolve(err || !Number.isFinite(n) ? null : n);
  });
}));

// ---- open external url (search etc.) ----
ipcMain.on('open:url', (_e, url) => { if (url) shell.openExternal(url).catch(() => {}); });
ipcMain.on('pick:start', () => { pickMode = true; });
ipcMain.on('pick:end', () => { pickMode = false; lastInside = Date.now(); });

// ---- macro (launch several programs/files/URLs at once) ----
async function itemsForPaths(paths) {
  const out = [];
  for (const p of (paths || [])) {
    if (!p) continue;
    out.push({ type: 'path', target: p, name: path.basename(p) || p, icon: await iconFor(p) });
  }
  return out;
}
ipcMain.handle('macro:pick', async () => {
  const res = await dialog.showOpenDialog({ title: '프로그램·파일 추가', properties: ['openFile', 'multiSelections'] });
  return res.canceled ? [] : itemsForPaths(res.filePaths);
});
ipcMain.handle('macro:pick-paths', (_e, paths) => itemsForPaths(paths));
ipcMain.on('macro:run', (_e, targets) => {
  (targets || []).forEach((t) => {
    if (!t || !t.target) return;
    if (t.type === 'url') shell.openExternal(t.target).catch(() => {});
    else shell.openPath(t.target).then((err) => { if (err) log('macro launch: ' + err); });
  });
});

// ---- weather (open-meteo, no API key) ----
ipcMain.handle('weather:get', async (_e, city) => {
  try {
    const q = encodeURIComponent((city || 'Seoul').trim());
    const g = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + q + '&count=1&language=ko&format=json');
    const gj = await g.json();
    if (!gj.results || !gj.results.length) return null;
    const r = gj.results[0];
    const wr = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + r.latitude + '&longitude=' + r.longitude + '&current=temperature_2m,weather_code');
    const wj = await wr.json();
    const cur = wj.current || {};
    return { name: r.name, temp: cur.temperature_2m, code: cur.weather_code };
  } catch (e) { log('weather error: ' + (e && e.message)); return null; }
});

// ---- air quality (open-meteo air-quality, no API key) ----
async function geocode(city) {
  const q = encodeURIComponent((city || 'Seoul').trim());
  const g = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + q + '&count=1&language=ko&format=json');
  const gj = await g.json();
  if (!gj.results || !gj.results.length) return null;
  const r = gj.results[0];
  return { name: r.name, lat: r.latitude, lon: r.longitude };
}
ipcMain.handle('air:get', async (_e, city) => {
  try {
    const loc = await geocode(city);
    if (!loc) return null;
    const a = await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + loc.lat + '&longitude=' + loc.lon + '&current=pm10,pm2_5&timezone=auto');
    const aj = await a.json();
    const cur = aj.current || {};
    return { name: loc.name, pm10: cur.pm10, pm25: cur.pm2_5 };
  } catch (e) { log('air error: ' + (e && e.message)); return null; }
});

// ---- exchange rates (open.er-api.com, no API key) ----
ipcMain.handle('fx:get', async (_e, base) => {
  try {
    const b = encodeURIComponent((base || 'USD').toUpperCase());
    const r = await fetch('https://open.er-api.com/v6/latest/' + b);
    const j = await r.json();
    if (j.result !== 'success' || !j.rates) return null;
    return { base: j.base_code, rates: j.rates, updated: j.time_last_update_utc };
  } catch (e) { log('fx error: ' + (e && e.message)); return null; }
});

// ---- stock / index quotes (Yahoo Finance chart API, no API key) ----
ipcMain.handle('stock:get', async (_e, symbols) => {
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
  const list = (Array.isArray(symbols) ? symbols : [symbols]).map((s) => String(s || '').trim()).filter(Boolean);
  async function one(sym) {
    try {
      const r = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(sym) + '?interval=1d&range=1d', { headers: { 'User-Agent': UA } });
      const j = await r.json();
      const m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
      if (!m || m.regularMarketPrice == null) return { symbol: sym, price: null };
      return { symbol: sym, name: m.shortName || m.symbol || sym, price: m.regularMarketPrice, prevClose: m.chartPreviousClose != null ? m.chartPreviousClose : m.previousClose, currency: m.currency };
    } catch (e) { return { symbol: sym, price: null }; }
  }
  try { return await Promise.all(list.map(one)); }
  catch (e) { log('stock error: ' + (e && e.message)); return []; }
});

// ---- school meals (NEIS open API; works for low volume without a key) ----
ipcMain.handle('meal:schools', async (_e, name) => {
  try {
    const q = (name || '').trim();
    if (!q) return [];
    const r = await fetch('https://open.neis.go.kr/hub/schoolInfo?Type=json&pSize=20&SCHUL_NM=' + encodeURIComponent(q));
    const j = await r.json();
    const rows = j.schoolInfo && j.schoolInfo[1] && j.schoolInfo[1].row;
    if (!Array.isArray(rows)) return [];
    return rows.map((x) => ({ atpt: x.ATPT_OFCDC_SC_CODE, code: x.SD_SCHUL_CODE, name: x.SCHUL_NM, addr: x.ORG_RDNMA }));
  } catch (e) { log('meal schools error: ' + (e && e.message)); return []; }
});
ipcMain.handle('meal:get', async (_e, q) => {
  try {
    const { atpt, code, ymd } = q || {};
    if (!atpt || !code || !ymd) return { meals: [] };
    const url = 'https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=' + encodeURIComponent(atpt) + '&SD_SCHUL_CODE=' + encodeURIComponent(code) + '&MLSV_YMD=' + encodeURIComponent(ymd);
    const r = await fetch(url);
    const j = await r.json();
    const rows = j.mealServiceDietInfo && j.mealServiceDietInfo[1] && j.mealServiceDietInfo[1].row;
    if (!Array.isArray(rows)) return { meals: [] };
    const meals = rows.map((x) => ({
      type: x.MMEAL_SC_NM,
      dishes: String(x.DDISH_NM || '').replace(/<br\s*\/?>/gi, '\n').replace(/\s*\([0-9.]+\)/g, '').split('\n').map((s) => s.trim()).filter(Boolean),
      cal: x.CAL_INFO
    }));
    return { meals };
  } catch (e) { log('meal get error: ' + (e && e.message)); return { meals: [] }; }
});

// ---- system stats: CPU / RAM (os module) ----
function cpuSnapshot() {
  const c = os.cpus(); let idle = 0, total = 0;
  for (const cpu of c) { for (const k in cpu.times) total += cpu.times[k]; idle += cpu.times.idle; }
  return { idle, total };
}
ipcMain.handle('sys:stats', async () => {
  const a = cpuSnapshot();
  await new Promise((r) => setTimeout(r, 250));
  const b = cpuSnapshot();
  const idleD = b.idle - a.idle, totalD = b.total - a.total;
  const cpu = totalD > 0 ? Math.max(0, Math.min(100, Math.round((1 - idleD / totalD) * 100))) : 0;
  return { cpu, memUsed: os.totalmem() - os.freemem(), memTotal: os.totalmem() };
});

// ---- disk / network (PowerShell, base64-encoded to avoid quoting issues) ----
function psRun(script) {
  return new Promise((resolve) => {
    const enc = Buffer.from(script, 'utf16le').toString('base64');
    exec('powershell -NoProfile -NonInteractive -EncodedCommand ' + enc, { timeout: 8000, windowsHide: true, maxBuffer: 1024 * 1024 }, (err, stdout) => resolve(err ? null : stdout));
  });
}
ipcMain.handle('disk:get', async () => {
  const out = await psRun('Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Used -ne $null -and ($_.Used + $_.Free) -gt 0 } | ForEach-Object { [pscustomobject]@{ name=$_.Name; used=[int64]$_.Used; total=[int64]($_.Used + $_.Free) } } | ConvertTo-Json -Compress');
  if (!out) return [];
  try { const j = JSON.parse(out); return (Array.isArray(j) ? j : [j]).map((d) => ({ name: d.name, used: Number(d.used), total: Number(d.total) })); }
  catch (e) { return []; }
});
let netPrev = null;
const NET_PS = "$ErrorActionPreference='SilentlyContinue';$n=Get-NetAdapterStatistics|Where-Object{$_.ReceivedBytes -gt 0};$rx=[int64](($n|Measure-Object ReceivedBytes -Sum).Sum);$tx=[int64](($n|Measure-Object SentBytes -Sum).Sum);$name=(Get-NetConnectionProfile|Select-Object -First 1).Name;$w=(netsh wlan show interfaces) -join [char]10;$m=[regex]::Match($w,'(\\d+)%');$sig=if($m.Success){$m.Groups[1].Value}else{''};[pscustomobject]@{rx=$rx;tx=$tx;name=$name;signal=$sig}|ConvertTo-Json -Compress";
ipcMain.handle('net:stats', async () => {
  const out = await psRun(NET_PS);
  if (!out) return null;
  let j; try { j = JSON.parse(out); } catch (e) { return null; }
  const now = Date.now(), rx = Number(j.rx) || 0, tx = Number(j.tx) || 0;
  let down = 0, up = 0;
  if (netPrev && now > netPrev.t) { const dt = (now - netPrev.t) / 1000; down = Math.max(0, (rx - netPrev.rx) / dt); up = Math.max(0, (tx - netPrev.tx) / dt); }
  netPrev = { rx, tx, t: now };
  return { down, up, name: j.name || '', signal: (j.signal !== '' && j.signal != null) ? Number(j.signal) : null };
});

// ---- QR code ----
ipcMain.handle('qr:make', async (_e, text) => {
  try { if (!text) return null; return await QRCode.toDataURL(String(text), { margin: 1, width: 240 }); }
  catch (e) { log('qr error: ' + (e && e.message)); return null; }
});

// ---- pinned widgets (each pinned widget = its own floating desktop window) ----
const pinWindows = new Map();
function savePinBounds(id, win) {
  if (!win || win.isDestroyed()) return;
  const pins = store.read('pins', []);
  const p = pins.find((x) => x.id === id);
  if (p) { p.bounds = win.getBounds(); store.write('pins', pins); }
}
function createPinWindow(pin) {
  const b = pin.bounds || {};
  const win = new BrowserWindow({
    x: b.x, y: b.y, width: b.width || 240, height: b.height || 180,
    frame: false, transparent: false, backgroundColor: '#15171c',
    resizable: true, skipTaskbar: true, alwaysOnTop: true,
    minimizable: false, maximizable: false, minWidth: 150, minHeight: 90,
    webPreferences: { preload: PRELOAD, contextIsolation: true }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.loadFile(path.join(RENDERER, 'index.html'), { query: { pin: pin.id } });
  win.on('moved', () => savePinBounds(pin.id, win));
  win.on('resize', () => savePinBounds(pin.id, win));
  win.on('closed', () => pinWindows.delete(pin.id));
  pinWindows.set(pin.id, win);
}
ipcMain.on('pin:add', (_e, data) => {
  const w = (data && data.w) || {};
  const pins = store.read('pins', []);
  const entry = { id: 'pin' + uid(), w: Object.assign({}, w, { id: w.id || uid() }), bounds: { width: 240, height: 180 } };
  pins.push(entry); store.write('pins', pins);
  createPinWindow(entry);
});
ipcMain.handle('pin:get', (_e, id) => store.read('pins', []).find((x) => x.id === id) || null);
ipcMain.on('pin:save', (_e, { id, w }) => {
  const pins = store.read('pins', []);
  const p = pins.find((x) => x.id === id);
  if (p) { p.w = w; store.write('pins', pins); }
});
ipcMain.on('pin:remove', (_e, id) => {
  store.write('pins', store.read('pins', []).filter((x) => x.id !== id));
  const win = pinWindows.get(id);
  if (win && !win.isDestroyed()) win.close();
  pinWindows.delete(id);
});

// ---- private journals (gratitude / self-praise) with AES-256-GCM password lock ----
function journalKey(kind) { return 'journal-' + (kind === 'praise' ? 'praise' : 'gratitude'); }
function journalEnc(password, entries) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(String(password), salt, 32);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(JSON.stringify(entries), 'utf8'), c.final()]);
  return { enc: true, salt: salt.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') };
}
function journalDec(password, blob) {
  const key = crypto.scryptSync(String(password), Buffer.from(blob.salt, 'base64'), 32);
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(blob.iv, 'base64'));
  d.setAuthTag(Buffer.from(blob.tag, 'base64'));
  const out = Buffer.concat([d.update(Buffer.from(blob.data, 'base64')), d.final()]);
  return JSON.parse(out.toString('utf8'));
}
ipcMain.handle('journal:state', (_e, kind) => {
  const blob = store.read(journalKey(kind), null);
  return { hasPassword: !!(blob && blob.enc) };
});
ipcMain.handle('journal:read', (_e, { kind, password }) => {
  const blob = store.read(journalKey(kind), null);
  if (!blob) return { entries: [], encrypted: false };
  if (!blob.enc) return { entries: blob.entries || [], encrypted: false };
  if (!password) return { error: 'locked' };
  try { return { entries: journalDec(password, blob), encrypted: true }; }
  catch (e) { return { error: 'wrong' }; }
});
ipcMain.on('journal:write', (_e, { kind, password, entries }) => {
  if (password) store.write(journalKey(kind), journalEnc(password, entries || []));
  else store.write(journalKey(kind), { enc: false, entries: entries || [] });
});
ipcMain.handle('journal:set-password', (_e, { kind, oldPassword, newPassword }) => {
  const blob = store.read(journalKey(kind), null);
  let entries = [];
  if (blob) {
    if (blob.enc) { try { entries = journalDec(oldPassword, blob); } catch (e) { return { ok: false }; } }
    else entries = blob.entries || [];
  }
  store.write(journalKey(kind), newPassword ? journalEnc(newPassword, entries) : { enc: false, entries });
  return { ok: true };
});

// ---- reminders (daily time notifications) ----
let reminders = store.read('reminders', []);
let reminderTimer = null;
function startReminders() {
  reminderTimer = setInterval(() => {
    const now = new Date();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    let changed = false;
    reminders.forEach((r) => {
      if (r.time === hm && r.lastFired !== today) {
        r.lastFired = today; changed = true;
        try { new Notification({ title: '리마인더', body: r.text || '알림' }).show(); } catch (e) {}
      }
    });
    if (changed) store.write('reminders', reminders);
  }, 20000);
}
ipcMain.handle('reminder:list', () => reminders);
ipcMain.on('reminder:add', (_e, r) => { if (r && r.time) { reminders.push({ id: uid(), time: r.time, text: (r.text || '').slice(0, 200) }); store.write('reminders', reminders); } });
ipcMain.on('reminder:remove', (_e, id) => { reminders = reminders.filter((x) => x.id !== id); store.write('reminders', reminders); });

// ---- D-Day dates (for the mini calendar to mark) ----
ipcMain.handle('dday:list', () => {
  const out = [];
  const lay = store.read('layout', { pages: [] });
  (lay.pages || []).forEach((pg) => (pg.widgets || []).forEach((w) => {
    if (w && w.type === 'dday' && w.date) out.push({ date: w.date, label: w.label || '' });
  }));
  store.read('pins', []).forEach((p) => {
    if (p.w && p.w.type === 'dday' && p.w.date) out.push({ date: p.w.date, label: p.w.label || '' });
  });
  return out;
});

// ---- lifecycle ----
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('com.edgepanel.app');
    log('ready');
    createPanel();
    createHandle();
    createTray();
    registerHotkey();
    suppressHoverUntil = Date.now() + 1500; // don't auto-open while things load
    startPolling();
    updateHandleVisibility();
    setupUpdates();
    startClipboard();
    startReminders();
    store.read('pins', []).forEach(createPinWindow); // restore pinned widget windows
  });
}

app.on('window-all-closed', (e) => { e.preventDefault(); });
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (pollTimer) clearInterval(pollTimer);
  if (slideTimer) clearInterval(slideTimer);
  if (clipTimer) clearInterval(clipTimer);
  if (reminderTimer) clearInterval(reminderTimer);
});
