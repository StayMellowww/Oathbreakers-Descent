> V1 notes, kept for reference. V2 is packaged from `v2/desktop/`: `npm install`, then `npm start`, `npm run build:win` or `npm run build:demo`. See [the release review](../v2/docs/reviews/m05-release.md).

# Desktop packaging (Windows)

*Oathbreaker's Descent* is a zero-dependency browser game (HTML5 + vanilla ES modules +
WebGL2 + procedural Web Audio). The same files ship unchanged inside a lightweight
[Electron](https://www.electronjs.org/) wrapper so the game can be compiled into a
standalone Windows `.exe` at any time. There are **no runtime npm dependencies** — Electron
and electron-builder are development-only tools.

## What is in the wrapper

| File | Role |
|---|---|
| `electron-main.js` | Electron main process (ESM). Opens a borderless 1280×720 window, loads `index.html`, and exposes a small save bridge over IPC. |
| `electron-preload.cjs` | Preload script. `contextIsolation` stays on; it only exposes `window.__OATH_DESKTOP__` with `saveGet`/`savePut`. |
| `src/engine/storage.js` | Detects `window.__OATH_DESKTOP__` and, when present, persists the campaign to JSON files under Electron's `userData/saves/` instead of IndexedDB. The browser path is unchanged. |
| `package.json` | `main`, `type: module`, `build:win` script, and the electron-builder `build` config. |

The window starts borderless (no OS frame). Press **F** (or the on-screen fullscreen
control) to toggle true fullscreen — the game already handles this with the standard
Fullscreen API, which Electron honours.

Saves live in Electron's per-app `userData` directory (`%APPDATA%/Oathbreakers Descent/saves`
on Windows), so the desktop build never touches the browser's IndexedDB and vice-versa.

## Prerequisites

- [Node.js 18+](https://nodejs.org/) (Electron 31 needs a recent Node for the tooling).
- A one-time download of the dev tools (about 150 MB, cached by npm afterwards):

```powershell
npm install
```

## Run the desktop app in development

```powershell
npm start
```

This launches Electron against the local `index.html` with the save bridge active.

## Build a standalone Windows .exe

```powershell
npm run build:win
```

electron-builder writes the artifacts to `dist/`:

- `dist/Oathbreakers Descent Setup x.y.z.exe` — NSIS installer.
- `dist/Oathbreakers Descent x.y.z.exe` — portable single-file executable (no install).

Both are offline: cold launch with networking disabled loads the bundled HTML/JS/atlases/
font/audio and saves to `userData`. No external requests are made at runtime.

## Notes

- `dist/`, `node_modules/`, and `*.local` are git-ignored; never commit build output.
- To change the window size, edit `width`/`height` in `electron-main.js` (the game keeps its
  own 480×270 logical camera and integer-scales to fit).
- The browser distribution (`index.html` served from any local origin) remains the primary
  target; Electron is only a packaging shell around the same files.