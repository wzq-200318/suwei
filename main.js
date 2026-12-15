// 苏味 · 江苏本土点菜菜谱 —— Electron 桌面端入口
// 桌面版直接加载同目录下的 H5（index.html），功能与移动端完全一致。
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 480,
    height: 920,
    minWidth: 380,
    minHeight: 640,
    title: '苏味 · 江苏本土点菜菜谱',
    autoHideMenuBar: true,
    backgroundColor: '#f6f0e6',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  // 外部链接一律交给系统浏览器，不在应用内打开
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
