const { app, BrowserWindow, shell, Menu } = require('electron');
const URL_APP = process.env.ZGRAM_URL || 'https://telegraph-final-production.up.railway.app/';
let win;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
function create() {
  win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 380, minHeight: 560, backgroundColor: '#17212B', title: 'Zgram',
    icon: require('path').join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true }
  });
  Menu.setApplicationMenu(null);
  win.loadURL(URL_APP);
  win.webContents.setWindowOpenHandler(({ url }) => { if (!url.startsWith(URL_APP)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(URL_APP)) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', () => { setTimeout(() => win && win.loadURL(URL_APP), 4000); });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
