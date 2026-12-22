// All the page may ask of the app: its save store, the screen and the way out.
const { contextBridge, ipcRenderer } = require("electron");
const store = (action, key, text) => {
  const answer = ipcRenderer.sendSync("oath:store", action, key, text);
  if (answer.error) throw new Error(answer.error);
  return answer.value;
};
contextBridge.exposeInMainWorld("__OATH_DEMO__", process.argv.includes("--oath-demo"));
contextBridge.exposeInMainWorld("__OATH_DESKTOP__", {
  getItem: key => store("getItem", key),
  setItem: (key, text) => { store("setItem", key, text); },
  removeItem: key => { store("removeItem", key); },
  toggleScreen: () => ipcRenderer.send("oath:screen"),
  quit: () => ipcRenderer.send("oath:quit"),
});
