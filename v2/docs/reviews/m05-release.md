# 5.13 · Offline release

Started 2026-12-22 (owner). **Not finished:** nothing has been packaged or opened as a Windows app yet, because Electron is not installed here.

## Built

- **Saves on disk** (`desktop/save-file.js`). Each save is written beside the old one, forced to the disk and renamed over it. They live in the app's own folder, under `saves-v2`; the demo has a separate one.
- **The app** (`desktop/main.js`, `preload.cjs`). One window, F11 or Alt+Enter for full screen, sound from the start, the practice page and its debug keys hidden. Every request that is not for the game's own files is refused.
- **The demo.** The Narthex and Wrath only: six altars say they are sealed, and the title names it. `?demo` tries it in a browser. The packaged demo still contains the whole game's files, so a determined player could unlock it.
- **Health display** (`hud.js`). V2 had none in the picture: Wards were text under the practice page, and Soul was shown nowhere. One shield a Ward, and a Soul bar notched at each Focus.
- **Pause menu** (`pause.js`). Esc, or Menu on a controller: resume, sound, full screen, leave to the title, quit, and the controls. View alone now opens the inventory; Menu used to open it too.
- **Movement smoothing** (`smooth.js`). On above about 75 Hz only. Figures, thrown things and the camera are blended; poses and effects still change 60 times a second.

## Checked

`tools/release-routes.mjs`, part of the full verifier (exit 0, 41 lines): saving killed at 12 moments, whole each time; every room a demo player can reach (12, none past Wrath); smoothing changes no rule over 900 ticks in each of five rooms. In the browser: the display, the menu, leaving to the title and the demo's title, with no console errors.

## Not checked

The app itself, packaged and with no network. Smoothing on a real 120 or 144 Hz screen. A physical controller. The minimum-spec laptop.

## Needs a download

`electron` 45.8.2 and `electron-builder` 26.18.0 from npm, for building only. Versions checked on npm on 2026-12-22; `package.json` asked for 31 and 24 before.
