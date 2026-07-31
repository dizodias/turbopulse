import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('turboPulse', {
  getState: () => ipcRenderer.invoke('app:getState'),
  savePrefs: (patch) => ipcRenderer.invoke('prefs:save', patch),
  getMetrics: (profileId) => ipcRenderer.invoke('metrics:get', profileId),
  getSystemInfo: () => ipcRenderer.invoke('system:getInfo'),
  listProcesses: (profileId) => ipcRenderer.invoke('processes:list', profileId),
  analyze: (profileId) => ipcRenderer.invoke('analyze:run', profileId),
  startFocus: (options) => ipcRenderer.invoke('focus:start', options),
  stopFocus: (reason) => ipcRenderer.invoke('focus:stop', reason),
  focusStatus: () => ipcRenderer.invoke('focus:status'),
  sessionLog: () => ipcRenderer.invoke('session:log'),
  getLiveLog: () => ipcRenderer.invoke('liveLog:get'),
  openLogWindow: () => ipcRenderer.invoke('log:openWindow'),
  onLiveLog: (cb) => {
    const handler = (_e, entry) => cb(entry);
    ipcRenderer.on('liveLog:entry', handler);
    return () => ipcRenderer.removeListener('liveLog:entry', handler);
  },
  resolveRecovery: (action) => ipcRenderer.invoke('recovery:resolve', action),
  getProfile: (id) => ipcRenderer.invoke('profile:get', id),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowMaximize: () => ipcRenderer.invoke('window:maximize'),
  windowClose: () => ipcRenderer.invoke('window:close'),
  windowIsMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  onMaximizedChange: (cb) => {
    const handler = (_e, value) => cb(value);
    ipcRenderer.on('window:maximized', handler);
    return () => ipcRenderer.removeListener('window:maximized', handler);
  },
});
