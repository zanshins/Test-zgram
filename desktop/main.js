const { app, BrowserWindow, shell, Menu, screen, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const URL_APP = process.env.ZGRAM_URL || 'https://telegraph-final-production.up.railway.app/';
// honour an env proxy (Chromium on Linux does not always pick it up)
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
if (proxy && /^https?:\/\//.test(proxy)) app.commandLine.appendSwitch('proxy-server', proxy);

let win;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

const stateFile = () => path.join(app.getPath('userData'), 'window.json');
function loadState() {
  const wa = screen.getPrimaryDisplay().workArea;
  const d = { width: Math.min(1180, wa.width - 40), height: Math.min(780, wa.height - 40) };
  try { Object.assign(d, JSON.parse(fs.readFileSync(stateFile(), 'utf8'))); } catch (_) {}
  d.width = Math.min(d.width, wa.width); d.height = Math.min(d.height, wa.height);
  return d;
}
function saveState() {
  if (!win || win.isMinimized() || win.isFullScreen()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch (_) {}
}

function create() {
  const st = loadState();
  win = new BrowserWindow({
    ...st, minWidth: 380, minHeight: 560, backgroundColor: '#17212B', title: 'Zgram', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true }
  });
  if (st.max) win.maximize();
  Menu.setApplicationMenu(null);
  win.loadURL(URL_APP);
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => { if (!url.startsWith(URL_APP)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => { if (!url.startsWith(URL_APP)) { e.preventDefault(); shell.openExternal(url); } });
  wc.on('did-fail-load', (_e, _c, _d, _u, isMain) => { if (isMain) setTimeout(() => win && win.loadURL(URL_APP), 4000); });
  // zoom + reload shortcuts (the menu bar is hidden)
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown' || !(i.control || i.meta)) return;
    const z = wc.getZoomLevel();
    if (i.key === '+' || i.key === '=') { wc.setZoomLevel(Math.min(z + 0.5, 3)); e.preventDefault(); }
    else if (i.key === '-') { wc.setZoomLevel(Math.max(z - 0.5, -3)); e.preventDefault(); }
    else if (i.key === '0') { wc.setZoomLevel(0); e.preventDefault(); }
    else if (i.key.toLowerCase() === 'r') { wc.reload(); e.preventDefault(); }
  });
  // right-click: copy / paste / spelling suggestions
  wc.on('context-menu', (_e, p) => {
    const items = [];
    (p.dictionarySuggestions || []).slice(0, 4).forEach(s => items.push({ label: s, click: () => wc.replaceMisspelling(s) }));
    if (items.length) items.push({ type: 'separator' });
    if (p.isEditable) items.push({ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
    else if (p.selectionText) items.push({ role: 'copy' });
    else if (p.linkURL) items.push({ label: 'Copy link', click: () => clipboard.writeText(p.linkURL) });
    if (items.length) Menu.buildFromTemplate(items).popup();
  });
  ['resize', 'move', 'close'].forEach(ev => win.on(ev, saveState));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
// 6.5
