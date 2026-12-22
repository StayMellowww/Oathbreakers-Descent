// The Windows app: one window, the game's own files and nothing from the network.
import { app, BrowserWindow, Menu, ipcMain, protocol, session } from "electron";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SaveFiles } from "./save-file.js";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..");
const HOME = "oath://game/index.html";
const demo = Boolean(JSON.parse(fs.readFileSync(path.join(app.getAppPath(), "package.json"), "utf8")).oathDemo);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".ogg": "audio/ogg", ".json": "application/json" };

protocol.registerSchemesAsPrivileged([{ scheme: "oath", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

async function serve(request) {
  const file = path.resolve(root, `.${decodeURIComponent(new URL(request.url).pathname)}`), type = TYPES[path.extname(file)];
  if (!type || !file.startsWith(root + path.sep)) return new Response(null, { status: 404 });
  try {
    return new Response(await fs.promises.readFile(file), { headers: { "Content-Type": type,
      "Content-Security-Policy": "default-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'" } });
  } catch { return new Response(null, { status: 404 }); }
}

let window = null;
function open() {
  window = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 360, useContentSize: true, show: false, backgroundColor: "#000000",
    title: demo ? "Oathbreaker's Descent · Demo" : "Oathbreaker's Descent",
    webPreferences: { preload: path.join(here, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true,
      spellcheck: false, autoplayPolicy: "no-user-gesture-required", additionalArguments: demo ? ["--oath-demo"] : [] },
  });
  window.on("page-title-updated", event => event.preventDefault());
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event, url) => { if (url !== HOME) event.preventDefault(); });
  window.webContents.on("before-input-event", (event, key) => {
    if (key.type !== "keyDown" || key.isAutoRepeat || !(key.key === "F11" || (key.key === "Enter" && key.alt))) return;
    event.preventDefault();
    window.setFullScreen(!window.isFullScreen());
  });
  window.once("ready-to-show", () => window.show());
  window.on("closed", () => { window = null; });
  window.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (window) { if (window.isMinimized()) window.restore(); window.focus(); } });
  app.whenReady().then(() => {
    const saves = new SaveFiles(path.join(app.getPath("userData"), "saves-v2"));
    ipcMain.on("oath:store", (event, action, key, text) => {
      try {
        if (!["getItem", "setItem", "removeItem"].includes(action)) throw new Error("Unknown request.");
        event.returnValue = { value: saves[action](key, text) ?? null };
      } catch (failure) { event.returnValue = { error: failure.message }; }
    });
    ipcMain.on("oath:screen", () => window?.setFullScreen(!window.isFullScreen()));
    ipcMain.on("oath:quit", () => app.quit());
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
    session.defaultSession.webRequest.onBeforeRequest((details, answer) => answer({ cancel: !/^(oath|data|blob|devtools):/.test(details.url) }));
    protocol.handle("oath", serve);
    open();
  });
  app.on("window-all-closed", () => app.quit());
}
