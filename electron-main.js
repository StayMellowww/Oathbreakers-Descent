import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const saveFile = (key) => path.join(app.getPath("userData"), "saves", key + ".json");

function ensureDir() {
  fs.mkdirSync(path.join(app.getPath("userData"), "saves"), { recursive: true });
}

ipcMain.handle("oath:save-get", (_event, key) => {
  try {
    ensureDir();
    return JSON.parse(fs.readFileSync(saveFile(key), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
});

ipcMain.handle("oath:save-put", (_event, key, value) => {
  ensureDir();
  fs.writeFileSync(saveFile(key), JSON.stringify(value));
  return true;
});

let window = null;

function createWindow() {
  window = new BrowserWindow({
    width: 1280,
    height: 720,
    frame: false,
    backgroundColor: "#000000",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "electron-preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
    },
  });

  window.loadFile(path.join(__dirname, "index.html"));
  window.once("ready-to-show", () => window.show());
  window.on("closed", () => {
    window = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});