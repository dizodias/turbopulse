import { app, BrowserWindow, ipcMain, shell, Menu } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listProfiles,
  getProfile,
  getProfileTheme,
  collectMetrics,
  getSystemInfo,
  runAnalyze,
  startFocus,
  stopFocus,
  getCrashRecovery,
  readSessionLog,
  loadPrefs,
  savePrefs,
  APP_VERSION,
  getLiveLog,
  subscribeLiveLog,
  defaultTurboOptions,
  TURBO_OPTION_DEFS,
} from '../core/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.argv.includes('--dev');
const ICON = path.join(__dirname, '../public/turbo_pulse_icon.png');

/** @type {BrowserWindow|null} */
let mainWindow = null;
/** @type {BrowserWindow|null} */
let logWindow = null;
let focusActive = false;
let quitting = false;
let unsubscribeLiveLog = null;

function userDataPath() {
  return app.getPath('userData');
}

async function attachIcons(processes) {
  const cache = new Map();
  const out = [];
  for (const p of processes) {
    let iconDataUrl = null;
    if (p.path && !cache.has(p.path)) {
      try {
        const img = await app.getFileIcon(p.path, { size: 'small' });
        iconDataUrl = img.isEmpty() ? null : img.toDataURL();
      } catch {
        iconDataUrl = null;
      }
      cache.set(p.path, iconDataUrl);
    } else if (p.path) {
      iconDataUrl = cache.get(p.path);
    }
    out.push({ ...p, iconDataUrl });
  }
  return out;
}

function emitMaximized() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('window:maximized', mainWindow.isMaximized());
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 960,
    minHeight: 640,
    show: false,
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: '#e8eef6',
    title: `TurboPulse v${APP_VERSION}`,
    icon: ICON,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setMenu(null);
  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, '../public/index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('maximize', emitMaximized);
  mainWindow.on('unmaximize', emitMaximized);

  mainWindow.on('close', async (e) => {
    if (quitting) return;
    if (!focusActive) {
      if (logWindow && !logWindow.isDestroyed()) logWindow.close();
      return;
    }
    e.preventDefault();
    try {
      await stopFocus({ userDataPath: userDataPath(), reason: 'app_quit' });
      focusActive = false;
    } catch (err) {
      console.error('Restore on close failed:', err);
    }
    quitting = true;
    if (logWindow && !logWindow.isDestroyed()) logWindow.close();
    mainWindow?.close();
  });

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

function openLogWindow() {
  if (logWindow && !logWindow.isDestroyed()) {
    logWindow.focus();
    return;
  }

  logWindow = new BrowserWindow({
    width: 720,
    height: 520,
    minWidth: 480,
    minHeight: 360,
    title: `TurboPulse Registro v${APP_VERSION}`,
    backgroundColor: '#e8eef6',
    icon: ICON,
    autoHideMenuBar: true,
    frame: true,
    parent: mainWindow || undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  logWindow.setMenu(null);
  logWindow.setMenuBarVisibility(false);
  logWindow.loadFile(path.join(__dirname, '../public/log.html'));
  logWindow.on('closed', () => {
    logWindow = null;
  });
}

function registerIpc() {
  unsubscribeLiveLog = subscribeLiveLog((entry) => {
    for (const win of [mainWindow, logWindow]) {
      if (win && !win.isDestroyed()) {
        win.webContents.send('liveLog:entry', entry);
      }
    }
  });

  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize();
  });

  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
  });

  ipcMain.handle('window:close', () => {
    mainWindow?.close();
  });

  ipcMain.handle('window:isMaximized', () =>
    Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isMaximized())
  );

  ipcMain.handle('app:getState', async () => {
    const prefs = await loadPrefs(userDataPath());
    const recovery = await getCrashRecovery(userDataPath());
    const profileId = prefs.profileId || 'common';
    const metrics = await collectMetrics(profileId);
    const usageMode = prefs.usageMode === 'advanced' ? 'advanced' : 'normal';
    const turboOptions = prefs.turboOptions || defaultTurboOptions(usageMode);
    return {
      prefs: { ...prefs, usageMode, turboOptions },
      profiles: listProfiles().map((p) => ({
        id: p.id,
        focusKey: p.focusKey,
        riskDefault: p.riskDefault,
        dockerAsk: !!p.dockerAsk,
        color: p.color,
        colorSoft: p.colorSoft,
        fpsFocus: !!p.fpsFocus,
        iconKey: p.iconKey || p.id,
      })),
      turboOptionDefs: Object.entries(TURBO_OPTION_DEFS).map(([id, def]) => ({
        id,
        labelKey: def.labelKey,
        modes: def.modes,
      })),
      recovery,
      focusActive,
      metrics: {
        ram: metrics.ram,
        processCount: metrics.processCount,
      },
      platform: process.platform,
      version: APP_VERSION,
      theme: getProfileTheme(profileId),
    };
  });

  ipcMain.handle('prefs:save', async (_e, patch) => {
    return savePrefs(userDataPath(), patch);
  });

  ipcMain.handle('system:getInfo', async () => getSystemInfo());

  ipcMain.handle('metrics:get', async (_e, profileId) => {
    const prefs = await loadPrefs(userDataPath());
    const id = profileId || prefs.profileId || 'common';
    const m = await collectMetrics(id);
    const top = await attachIcons(m.topByRam);
    return {
      ram: m.ram,
      processCount: m.processCount,
      topByRam: top,
      cpuCount: m.cpuCount,
    };
  });

  ipcMain.handle('processes:list', async (_e, profileId) => {
    const prefs = await loadPrefs(userDataPath());
    const id = profileId || prefs.profileId || 'common';
    const m = await collectMetrics(id);
    return attachIcons(m.topByRam);
  });

  ipcMain.handle('analyze:run', async (_e, profileId) => {
    const prefs = await loadPrefs(userDataPath());
    const id = profileId || prefs.profileId || 'common';
    const result = await runAnalyze(id);
    result.processes = await attachIcons(result.processes || result.metrics.topByRam || []);
    return result;
  });

  ipcMain.handle('focus:start', async (_e, options = {}) => {
    const prefs = await loadPrefs(userDataPath());
    const profileId = options.profileId || prefs.profileId || 'common';
    const usageMode = options.usageMode || prefs.usageMode || 'normal';
    const turboOptions =
      options.turboOptions || prefs.turboOptions || defaultTurboOptions(usageMode);
    const result = await startFocus({
      userDataPath: userDataPath(),
      profileId,
      options: {
        usageMode,
        turboOptions,
        pauseDocker: options.pauseDocker ?? prefs.pauseDocker ?? turboOptions.docker,
      },
    });
    focusActive = true;
    return result;
  });

  ipcMain.handle('focus:stop', async (_e, reason = 'user') => {
    const result = await stopFocus({ userDataPath: userDataPath(), reason });
    focusActive = false;
    return result;
  });

  ipcMain.handle('focus:status', async () => ({ active: focusActive }));

  ipcMain.handle('session:log', async () => readSessionLog(userDataPath()));

  ipcMain.handle('liveLog:get', async () => getLiveLog());

  ipcMain.handle('log:openWindow', async () => {
    openLogWindow();
    return { ok: true };
  });

  ipcMain.handle('recovery:resolve', async (_e, action) => {
    if (action === 'restore') {
      const result = await stopFocus({
        userDataPath: userDataPath(),
        reason: 'crash_recovery',
      });
      focusActive = false;
      return result;
    }
    const { clearSnapshot } = await import('../core/focus/snapshot.js');
    await clearSnapshot(userDataPath());
    focusActive = false;
    return { restored: false, reason: 'discarded' };
  });

  ipcMain.handle('profile:get', async (_e, id) => {
    const p = getProfile(id);
    return {
      id: p.id,
      focusKey: p.focusKey,
      riskDefault: p.riskDefault,
      dockerAsk: !!p.dockerAsk,
      color: p.color,
      colorSoft: p.colorSoft,
      fpsFocus: !!p.fpsFocus,
      iconKey: p.iconKey || p.id,
    };
  });

  ipcMain.handle('shell:openExternal', async (_e, url) => {
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
      await shell.openExternal(url);
    }
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  registerIpc();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', async (e) => {
  if (!focusActive || quitting) return;
  e.preventDefault();
  try {
    await stopFocus({ userDataPath: userDataPath(), reason: 'app_quit' });
  } catch (err) {
    console.error(err);
  }
  focusActive = false;
  quitting = true;
  app.quit();
});

app.on('window-all-closed', () => {
  if (unsubscribeLiveLog) unsubscribeLiveLog();
  if (process.platform !== 'darwin') app.quit();
});
