# Oathbreaker's Descent V2 port audit

Source snapshot: `32caf69`. The root game is the V1 reference. V2 runs from its own entry point under `v2/` and carries its own modules, asset manifest and save namespace.

| V1 source | V2 treatment and integration risk |
| --- | --- |
| `src/game/{lore,narrative,npcs}.js` | Preserve the original text, character identities, stage ordering, Confession IDs and presentation rules. NPCs select reactions from the actual Relic offered and count unique Keeper deaths separately. The seventh death replaces Vespera's hub dialogue with her warning. |
| `src/game/{armory,weapons,sacrifice,endings}.js` | Keep item IDs, damage, timings, forge choices, caps, and both verdicts. Scale weapon geometry and effect travel, including shadow thrust, directional strikes, projectiles and downstrokes. Replace `Penance.draw` and remove its camera-X and floor assumptions while retaining its 72-tick state. Split verdict rules from panel rendering as needed. |
| `src/game/bosses/` | Port all seven Keepers and Vespera, including `rites.js` and `choreography.js`. Choreography joints drive live weapon-pogo collision. Expose phase, pose, tells, hit geometry and hazards to a new rig and FX renderer. Keep the encounter order: player movement and melee, immediate victory check, then surviving boss forces and hits. |
| `src/game/player.js` | Port the live controller and actions. Review literal half-width and feet offsets, pogo grace, knockback, attack origins, miracle radius and dynamic solids. Currently the player replaces `room.map.solids` with the current gate/fracture geometry each tick. Give authored solids and moving encounter obstacles distinct inputs. |
| `src/engine/{physics,input,storage,audio}.js` | Keep fixed-step and shape math, input actions and pad/menu mappings, campaign validation and procedural cues. The legacy save validator imports room access from `hub.js` and passage IDs from `regions.js`. Move stable IDs and access rules to pure content data shared by storage, sacrifice, UI and room loading. Keep storage as the sole persistence boundary. |
| `src/game/levels/arenas.js` | Port chamber names, physical gates and fragile gallery behavior. Carry gallery coordinates as encounter templates and prove each resulting room. X offsets and widths are already relative to arena width divided by 384. Vertical rises, shelf thickness and portcullis dimensions need explicit conversion. Keep the stress and restore thresholds at 48 and 150 ticks. |
| `src/game/ui/` and `assets/title_bg.png` | Preserve title New/Continue, reset confirmation, keyboard/gamepad/pointer actions, audio unlock and reduced motion. Copy the title image at the V2-relative asset path. Preserve DOM dialogue choices, inventory/equip restrictions, forge confirmation and Remembrance claim. Inject the V2 portrait instead of importing old Vessel art. Drive numerical ability copy from the V2 constants. |
| `src/art/`, `src/engine/{webgl,lighting}.js`, `src/game/{hub,world}.js`, `src/game/levels/{layout,regions}.js`, `src/main.js` | Replace V1 drawing, room construction, and boot orchestration. Extract stable metadata and gameplay contracts from the hub, region and main modules. New layout data comes from V2 room grids. `training.js` has no caller in the V1 runtime and stays out of the V2 port. |
| `electron-main.js`, `electron-preload.cjs`, `package.json` | Review the desktop bridge and packaging near release. Explicitly include the V2 entry, runtime and offline assets. Use a V2 save location and verify cold start without a network. |

## Coordinate and timing contract

The V1 camera uses 480×270 logical units even though `CONFIG.width/height` describe a 960×540 framebuffer. The V2 camera and scene targets both use 640×360. Use 4/3 for dimensional gameplay values, preserve fractional simulation positions and snap at rasterization. Pointer mapping uses the integer presentation rectangle in device pixels.

| Quantity | V1 | V2 starting value |
| --- | --- | --- |
| Run | 1.5 px/tick | 2 px/tick with immediate start, stop and full air control |
| Uncut single jump | 48 px | 64 px |
| Wings jump / environmental pogo | 36 / 44 px | 48 / 58⅔ px |
| Base jump gravity / launch speed magnitude | 0.375 px/tick² / 6 px/tick | 0.5 px/tick² / 8 px/tick |
| Actor body | 10×20 px | 13⅓×26⅔ px |
| Dash velocity | 11.5 px/tick | 15⅓ px/tick |
| Lantern relic light radius | 80 px | 106⅔ px nominal, plus an explicitly designed faint hero light at zero Relics |

Keep 60 Hz, 100 ms coyote, 120 ms jump buffer, 0.5 release cut, dash duration and cooldown of 10 and 39 ticks, hurt immunity of 66 ticks and boss crowd disengagement on tick 73. Review 45/85 ms hit-stop and 2,500 ms Remembrance claim on their respective clocks. Preserve ticks, probabilities, angles, state IDs, HP, Soul and damage.

Boss helpers already map arena-local values with `sx = arena width / 384` and `sy = arena height / 128`. Scale the source arena dimensions and map local motion through those helpers once. Review raw world offsets and mixed-space cases individually, including Aurelia's spear rise, Obediah's ring/bell geometry and Syrinx borrowing the already-scaled player weapon. Compare normalized trajectories and tell/hit frames on fixed inputs before tuning.

## Progression and persistence

- Preserve fixed Keeper/wing indices 0–6 and the gate-to-Remembrance pairing. A gate accepts any remaining Relic. Each paid gate can remain undefeated while the player pays others. Seven unique victories open the Abyss. Demo mode permits the Narthex and Wrath only.
- Keep Mask caps `[8,7,7,6,5,4,4,3]`, Soul cap `100 − 10 × loss + 2 × Embers`, and power `20 − 2 × loss`. A forge choice spends one Remembrance on its paired weapon or an Ember once.
- Commit payment, order, caps and equipment together before the ritual. Commit a victory's reward, destination and any simultaneous-lethal refill before its banner. A resumed Sin victory lands at the Ring, while the final victory resumes at the Verdict Dais. Preserve evidence collection on repeat visits and the separate optional Roland signature. The fifth presented Confession unlocks Read the names.
- Use named V2 room/checkpoint IDs. If an explicit V1 import is later approved, map `wing` and `atThreshold` to semantic destinations and preserve progression, legacy health fraction and missing-total markers. Keep demo/full and V1/V2 storage keys separate. Verify IndexedDB revision checks and backup/update atomicity. The V1 desktop bridge splits reads and writes across calls and directly overwrites JSON. Give V2 a serialized revision check and atomic replacement strategy before claiming desktop parity.

## Audit evidence

Fresh Node smoke checks on the V1 snapshot measured a 48 px jump with return to floor y216, a 10×20 body, and 60 ticks across one simulated second at both 60 Hz and 144 Hz. All eight boss factories instantiated. The documented `tools/verify-bosses.mjs` and `tools/verify-processions.mjs` are absent and both commands returned `MODULE_NOT_FOUND`. Historical clear and transfer reports in [V1 status](../../docs/STATUS.md) are useful acceptance targets. Fresh encounter clears, zero-Relic traversal, browser rendering and real-device play remain open.
