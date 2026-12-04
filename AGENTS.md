# PROJECT: OATHBREAKER'S DESCENT — Persistent Agent Rules
- **Title & Concept:** *Oathbreaker's Descent* — A 2D Gothic Pixel-Art Metroidvania + Reverse-Progression Boss Rush (*Hollow Knight* precision combat meets *Sinner: Sacrifice for Redemption*'s level-down mechanic).
- **Tech Stack:** Pure browser-based HTML5 + Vanilla JS (ES Modules) + Custom WebGL2 2D Renderer + Procedural WebAudio API. Zero external libraries, zero paid asset APIs.
- **Native Resolution:** Render a 480×270 logical camera into a 960×540 pixel framebuffer. Present at integer scale with letterboxing (2× at 1920×1080). Keep physics, light radii, and pointer coordinates in logical units.
- **Anti-Softlock Golden Rule:** Every region, hub return path, and boss gate MUST be 100% traversable even when ALL 7 Relics are sacrificed (no double-jump, no air-dash, no light radius, base stats). High-mobility abilities unlock faster shortcuts; base traversal relies on standard jump height, downward sword-pogoing off spikes/lanterns, and environmental switches.
- **Context Persistence:** Always read `docs/STATUS.md` before writing code, and update `docs/STATUS.md` before ending any turn. Never delete working systems without logging a rollback reason.
- **Desktop & Demo Dual-Target Ready:** Keep 100% of assets, fonts, and audio offline-bundled (zero external CDNs/fonts) so the project compiles cleanly into a standalone desktop app via **Tauri** or **Electron**.
- **Modular Storage & Demo Flag:** Isolate all save-data reads/writes inside `src/engine/storage.js` and include a `CONFIG.IS_DEMO` toggle in `src/config.js` to cleanly gate full-game wings for the browser demo.
# Oathbreaker's Descent — Visual & Gameplay Polish Loop

## 1. Visual Source of Truth (`docs/refs/`)
- Store all style anchors, boss silhouettes, biome lighting plates, and combat FX sheets in `docs/refs/`.
- When `docs/refs/` is missing a sheet for the active biome, boss, or VFX pass, use the `fal` MCP server to generate it first using fast, low-cost image models (e.g., `flux-2/flash` or `flux/schnell`) before modifying rendering code.
- Enforce palette and contrast discipline: deep obsidian/navy/charcoal stone, cold cyan/ice-blue player & Soul accents, molten amber/crimson hazards, and crisp high-contrast silhouettes against layered parallax backdrops.
## 2. Builder -> Critic Subagent Loop
For every visual or gameplay feel task, execute at least 2–3 iterative rounds:
1. **Research & Plan:** Inspect `ARCHITECTURE.md`, `COMBAT_REWORK.md`, and `docs/refs/` before editing code.
2. **Builder Pass:** Implement WebGL2 shader/atlas improvements, hit-stop, camera recoil, or telegraph animations with zero external runtime libraries. For V2, use the 60 fps [frame-time budget and hardware floor](v2/docs/PLAN.md#performance-budget). Report draw counts and pass timings.
3. **Headless Chrome Capture:** Run the existing verification scripts (`node tools/verify-bosses.mjs`, `node tools/verify-processions.mjs`) and capture 960x540 (2x DPR) PNG screenshots of active combat, wind-ups, and darkened-lantern rooms.
4. **Specialist Critic Pass:** Inspect the captured PNGs side-by-side against `docs/refs/` across four strict metrics:
   - **Silhouette Readability:** Is the Vessel clearly separated from background layers even at 0 Relics / Lantern off?
   - **Telegraph Clarity:** Are boss wind-ups, floor fissures, and projectile lanes unmistakably distinct before active frames?
   - **Combat Juice:** Do crescent slashes, afterimages, hit-stop (45ms/85ms), and camera recoil sell impact?
   - **Regression Check:** Zero console/WebGL errors and all existing physics/gallery tests pass.
5. **Revert or Commit:** If a change degrades visual clarity, silhouette contrast, or frame budget, revert it immediately and try a different approach.

## 3. State Tracking
- Log every completed loop, generated reference file, and visual critic finding in your status checklist so context survives session compactions.
