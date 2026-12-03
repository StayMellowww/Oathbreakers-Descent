const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("__OATH_DESKTOP__", {
  isDesktop: true,
  saveGet: (key) => ipcRenderer.invoke("oath:save-get", key),
  savePut: (key, value) => ipcRenderer.invoke("oath:save-put", key, value),
});