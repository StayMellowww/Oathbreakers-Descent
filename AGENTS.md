# Oathbreaker's Descent V2 — agent rules

V2 is a from-scratch rebuild on branch `v2/metroidvania`. All new work goes in `v2/`. The root game (`src/`, `tools/`, `docs/`, `index.html`) is V1 and is read-only source material.

## Read first, every session and after every context reset

1. [`v2/STATUS.md`](v2/STATUS.md) — current milestone, open items, the next step. Update it before ending any turn.
2. [`v2/docs/PLAN.md`](v2/docs/PLAN.md) — milestones, engine contracts, performance budget, reference workflow.
3. [`v2/docs/PORTING.md`](v2/docs/PORTING.md) — what ports from V1 and how it scales.
4. [`v2/docs/design/WORLD.md`](v2/docs/design/WORLD.md) — story, regions, room map.
5. [`v2/logs/CHANGELOG.md`](v2/logs/CHANGELOG.md) and the latest file in [`v2/docs/reviews/`](v2/docs/reviews/).

Stop after each milestone, show the result and wait for owner approval. Never start the next milestone without it. Once the owner approves a step or milestone, record the approval, commit it and push `v2/metroidvania` to `origin` (owner, 2026-12-15).

## Concept

A gothic pixel-art metroidvania in the genre of Hollow Knight, benchmarked against Emberwick for rendering, lighting, depth, animation and feel. Since 2026-12-04 the owner has made Emberwick the base for body size, movement and animation method: match the numbers and techniques measured in [`v2/docs/reference/emberwick.md`](v2/docs/reference/emberwick.md), never its code, art, characters, names or levels. The twist is reverse progression: the Vessel sacrifices one of seven Relics to open each Keeper's trial. Keep the V1 story, characters, seven Keepers, Vespera, relic sacrifice, forge and weapons, and both endings.

## Engine and resolution

- WebGL2 renderer, vanilla JavaScript ES modules, WebAudio (procedural voices plus the recorded effects, beds and music in [`v2/assets/audio/`](v2/assets/audio/README.md), each effect with a procedural fallback). No external libraries or CDNs in the game. Everything ships offline so it can be packaged with Electron or Tauri.
- Internal resolution **640×360**, integer upscaled with letterboxing (3× at 1920×1080). Physics, light radii and pointer coordinates stay in logical pixels. Draw assets at 1:1.
- Fixed 60 Hz simulation. The hero body (8×16) and its movement (acceleration, gravity, jump, dash, pogo, coyote and buffer) use the measured Emberwick profile in `MOVE` ([`v2/src/engine/physics.js`](v2/src/engine/physics.js)). Ported V1 combat geometry, enemy and boss sizes and positions, and other distances are multiplied by 4/3. Timings in ticks or milliseconds stay unchanged.
- Rooms are text grids of 8×8 tiles, with collision kept separate from art. **A room is at most 45 rows (360 px) tall,** except the finale's vertically scrolling rooms. Wider rooms scroll horizontally.
- **The camera moves vertically only in the finale's climbing rooms** (allowed by the owner, 2026-12-22). Everywhere else it never does. One-screen rooms hold the camera still; wider rooms centre the player horizontally with smoothing and clamps. Vertical travel uses stacked rooms joined by edge transitions that carry the body, velocity and fall apex across. Boss arenas may frame the fight.
- Landing shake applies to any fall deeper than a standing full jump (`JUMP_RISE`), grows with the depth and caps at 7 px (owner, 2026-12-05). It moves the presented frame, never the art, so the frame's edge repeats instead of uncovering what lies beyond the room.
- Keep save reads and writes inside the V2 storage module and gate full-game wings with `CONFIG.IS_DEMO` in [`v2/src/config.js`](v2/src/config.js).

## Anti-softlock rule

Every required route, hub return and boss gate must be traversable with all seven Relics sacrificed, zero starting Soul and the Oathblade: base jump (43 px; jump-only rises are at most 32 px, 40 px only where a room says so), the wall jump (a base move, never a Relic: any solid face can be climbed, about 45 px per kick), sword-pogo off anchors and hazards (32 px bounce), and switches. Since 2026-12-04 the owner wants big tier gaps from the anchor kept and crossed by wall jumps rather than filled with step shelves; name each required wall climb in the room's sidecar comment. A moving deck (a cart, hoist or the like) may be on a required route only if it runs by itself or answers the Vessel's weight or blade, always comes back, and missing it costs at most one Ward (owner, 2026-12-23). Every required drop has a way back up. Prove it with the room verifier, which drives the real controller.

## Look

Layers: sky, three background depths, play, foreground, near foreground. G-buffer of colour, depth, normal and occluder. Engine lighting: point lights, cast shadows, bounce, light shafts, fog, bloom, with a debug key per pass. Separate drawing code per material (stone, iron, banner cloth, wax, pale flora). A faint light always surrounds the hero and shows on the wall behind it, but only against dark backdrops (it fades where other light reaches or the surface is pale); the Lantern relic makes it larger and warmer. Every ability (dash, air dash, wall jump) is available from the start; progression only takes power away. Palette: cool indigo stone, warm lanterns, red banners, pale flora, pale hazy distance against dark foreground framing.

## References and FAL

- [`main-ref/`](main-ref/) holds the one source-of-truth image. If it is missing, stop and ask.
- FAL image and video generation is allowed for references only. Generated media never ships; the exceptions are the title background, the prologue panels, and the sound effects, ambience beds and music in `v2/assets/audio/` (owner, 2026-12-05; music 2026-12-06).
- **State an itemized cost estimate (model, count, settings, subtotal) before any generation batch**, and wait for approval on large batches. Recheck rates first. Generate references only for the milestone in hand.
- Generate several candidates per subject, copy the chosen original to [`v2/refs/locked/`](v2/refs/locked/) with its source and settings, and derive later images from locked ones.

## Tools

Run from the repository root:

- `node v2/tools/serve.mjs` — local server; play at `http://127.0.0.1:4173/v2/`.
- `node v2/tools/verify-rooms.mjs [--out file] [--serial] [--times]` — room and controller verifier. Replays routes with the production controller and checks room heights, the fixed camera row, landing shake, pogo, V1/V2 parity, coyote and buffer, corner correction, clock and gamepad. Its sections run in worker threads; `--serial` runs them in order.
- `node v2/tools/capture.mjs [--scene id] [--out dir] [--frames n] [--profile-scene shaft|ring|hub] [--software]` — headless Chrome captures at 640×360, 1280×720 and 960×540 (DPR 2), viewport checks, console/WebGL/network logs and a frame-time profile with per-pass GPU timings. `--software` runs SwiftShader as a worst-case stand-in, not a hardware sample.
- Lit rooms: open `v2/?room=ring` to start in the Reliquary Ring. `G` cycles the renderer debug views (final, albedo, normal, depth, occluder, light, bloom).
- Hub rooms: open `v2/?room=west-walk` (also `east-walk`, `choir-gallery`, `undercroft`). Walk doors open by walking through; enter doors open with Up.
- `node v2/tools/hub-grids.mjs v2/src/game/hub-grids.js` — rebuilds the hub text grids from their rectangle source. Edit the source there, not the generated grids.
- `node v2/tools/rig-sheet.mjs [--out file] [--scale n]` — renders every Vessel pose, full and stripped, plus the swing, to a PNG without a browser.
- `v2/tools/compare.html` — side-by-side comparison against locked references.

Fix tools that mislead before trusting them.

## How to work

- Give each builder its own files (light, palette, controller, rig, creatures, rooms). Critics review work they did not build: style against locked references, motion against clips, performance at 60 fps on the [hardware floor](v2/docs/PLAN.md#performance-budget), play in every room.
- Run two or three builder and critic rounds per visual or feel task. Revert changes that make things worse and log the reason. Never delete a working system without logging a rollback reason.
- Log every tuning change in `v2/logs/CHANGELOG.md` and review findings in `v2/docs/reviews/`.
- Commit `v2/docs/`, `v2/refs/locked/`, `v2/tools/`, `AGENTS.md` and `CLAUDE.md`.
