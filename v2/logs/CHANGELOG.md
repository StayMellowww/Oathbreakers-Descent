# Oathbreaker's Descent V2 change log

## 2026-12-03 · Milestone 0

- Audited the V1 source at `32caf69` on `v2/metroidvania`. Recorded port choices, measurements and blockers in [PORTING](../docs/PORTING.md) and sequencing and acceptance in [PLAN](../docs/PLAN.md).
- Planned the region routes, vertical rooms, safe returns and ending access in [WORLD](../docs/design/WORLD.md). Opened and fingerprinted the cathedral original and verified FAL readiness. No generation or runtime work in this milestone.
- Logged [independent audit findings and smoke checks](../docs/reviews/m00-audit.md). The next milestone awaits approval.
- Revised [PORTING](../docs/PORTING.md) and [PLAN](../docs/PLAN.md) with the 8×8 grid, frame-time budget, 2a/2b approval split, UI and audio schedule, and per-boss V1 replay gate. FAL returned ready and confirmed three candidate endpoint rates. No media jobs or game code changes.
- Corrected the corner-correction port after testing the V1 sweep. Added the 2a Flash Edit versus Nano Banana pilot with verified model rates, and a 2b approval pause for the single-screen Reliquary Ring crossing. Recorded the selected regular-enemy scope, placements, reference work and respawn rules in [WORLD](../docs/design/WORLD.md#regular-enemies). Milestone 1 remains paused.

## 2026-12-03 · Milestone 1

- Added the V2 practice entry, 60 Hz hit-stop-aware clock, scaled movement and weapon port, integer WebGL2 presentation, camera, practice target and procedural cues. Authored the chamber and shaft on 8×8 grids.
- Added a local server, Chrome capture and comparison tools, and a room verifier that replays the production controller. Verified the full stripped route, pogo, movement and timing fixtures, and browser input and presentation.
- Completed two builder and reviewer rounds and a final marker refinement. Improved route guidance, Vessel contrast, and the wind-up, active and impact cues. [Review, tuning and evidence](../docs/reviews/m01-feel.md)
- Stopped at the Milestone 2a approval gate.

## 2026-12-03 · Pre-2a corrections

- Rewrote the root `AGENTS.md` for V2: 640×360, `v2/` paths and tools, FAL allowed for references with cost estimates first, stacked rooms and the fixed camera row. The V1 rules it replaced (480×270, `docs/STATUS.md`, no paid asset APIs) no longer describe active work; V1 history stays in git. Added `CLAUDE.md` pointing to it and `v2/STATUS.md`.
- Camera: removed vertical follow. Rooms are capped at 45 rows; the 73-row Descent Shaft became the stacked Shaft Head and Shaft Floor with edge transitions that carry velocity and the fall apex.
- Tuning: landing shake start raised from 40 px to 96 px, ramp from 1 px per 24 px to 1 px per 32 px, cap unchanged at 7 px. Reason: ordinary shelf drops and jump landings were rattling the camera. The largest drop (344 px) still reaches the cap.
- Verifier, captures, PLAN and WORLD updated to match. [Review](../docs/reviews/m01-feel.md#pre-2a-corrections--2026-12-03)

## 2026-12-03 · Milestone 2a reference stills

- Ran the matched pilot (FLUX.2 Flash Edit vs Nano Banana Edit, two prompts, the same anchor input). An independent critic confirmed Nano Banana for the Vessel and Flash Edit for environments.
- Generated a 12-image shortlist and an 8-image correction round from the picked stills. Proposed locks: the round-2 Vessel turnaround and the round-2 Ring crossing. The stripped sheet and poses have documented defects. 24 images in total, ≈ $0.74.
- Added `tools/image-metrics.mjs` for palette, darkness and framing comparisons against the anchor. [Review](../docs/reviews/m02a-references.md)
- Owner route: the owner supplied chibi and standard Vessel concept sheets and chose chibi in game. Ran two Nano Banana rounds from the chibi sheet, 12 images, $0.48. The independent critic recommends locking round-2 `poses-a` as the sprite base and round-2 `stripped-b` with notes. It rejected the equipped turnarounds because the fittings drift between views. Fittings and the fall pose will be authored in code instead of a third stills round. This supersedes the porcelain-mask turnaround. 2a total ≈ $1.22. [Review](../docs/reviews/m02a-references.md#3--owner-design-route)

## 2026-12-03 · Milestone 2b motion references

- The owner approved the 2a locks. Copied the owner Vessel sheets, the owner-route r2 pose and stripped sheets and the r2 Ring crossing into `refs/locked/` with lock notes: fitting set, halo and rim accent, lore, and pose caveats.
- Generated five Kling 2.5 Turbo Standard clips (idle, run, jump-fall, attack, stripped idle) from single-figure crops of the locked sheets, for $1.05. An independent critic marked all of them use-parts and none needing regeneration. Run start and stop, the jump arc, attack recovery, the slash trail, breathing and the stripped halo are authored in code.
- Extracted 29 named keyframes and five contact sheets for the rig. [Review](../docs/reviews/m02b-motion.md)

## 2026-12-03 · Milestone 2b Vessel rig

- Replaced the grey-box rectangle Vessel with a code-drawn rig in `src/game/vessel-rig.js`. It has 14 poses, a four-pose run driven by stride, and an Oathblade swing timed to the weapon's frames, with a crescent. Wings, buckler and lantern glow are separate layers that vanish when their Relic is sacrificed. The halo is grey and broken when stripped. Outlines and rim light are generated automatically, and composed poses are cached.
- Tuning by round:
  - Round 1 → 2: removed the Hollow Knight-like face (white eyes in a round void, twin thorns) in favour of a brimmed hood with dim eyes. The run went from two distinct poses to four. The rim was limited to cloth.
  - Round 2 → 3: lifted the halo clear of the hood with seven radial thorns, toned it to lavender, and added a wider cape, a clearer cowl and a front buckler.
- Fixes caught by the new verifier checks: the sprite sat 1 px into the floor, resting blades cut through the floor, and the halo arc filter dropped pixels.
- Added `tools/rig-sheet.mjs` (a pose sheet without a browser), rig checks in the verifier, and five rig capture stages. [Review](../docs/reviews/m02b-motion.md#vessel-rig-code)

## 2026-12-03 · 2b Vessel rework (Emberwick feedback)

- Reworked the Vessel as an ink silhouette with no drawn outline. Light stays on the eyes, halo, blade, fittings and a thin top light on the hood.
- Added a procedural cape ribbon, hood tip and skirt driven by velocity and a wave phase, a 6-pose run and a wind-up pose.
- Made the halo smaller and an ash-dark broken ring when stripped. Folded the wings and made the lantern the only warm light.
- Lifted the greybox backdrop to mid-value mist.
- The critic took two rounds and cleared round 5 for owner review.
- Round 6, from owner direction: removed skin and the hand, so the arm is ink. The hood is a void with glowing eyes and blinks. Added an idle look-around through side, front and back hood views, driven by a cosmetic `player.stillSince`. The verifier checks the look order. [Review](../docs/reviews/m02b-motion.md#owner-feedback-emberwick-style-rework-rounds-45)

## 2026-12-04 · 2b Reliquary Ring crossing

- Rebuilt the renderer as G-buffer, lighting, bloom and present passes:
  - up to 32 point lights with occluder shadows on background layers
  - depth fog, haze in-scatter, enveloped light shafts, bottom mist and ordered dither
  - half-resolution bloom limited to near layers
  - debug views, cycled with `G`, and per-pass GPU timing
  - unlit grey-box rooms render byte-identical to before
- Added material modules (stone, iron, banner cloth, wax, pale flora, arch and spire helpers) and the single-screen Ring crossing at `?room=ring`.
  - The crossing has west and east routes with 56 px rises and sealed doors to Vespera's perch and Roland's muster.
  - The Ring has seven sockets that glow with sacrificed Relics, plus a veil.
  - Lanterns sway and the Vessel carries a personal Lantern light.
- Added Ring capture stages, a `--profile-scene ring` option and Ring checks in the verifier.
- The critic took two rounds and cleared round 2 for owner review. [Review](../docs/reviews/m02b-ring.md)

## 2026-12-04 · 2b simplified Vessel (owner concept)

- Stored the owner's simplified concept at `refs/owner-concepts/vessel-simplified.png` and made it the in-game sprite authority (lock note added).
- Redrew `vessel-rig.js` by hand at about 21 px plus the halo:
  - a grey-violet hood over a black void with one glowing eye, and a solid floating halo with five spikes
  - hand-drawn capes and stick legs with a 1 px outline
  - no sword or fittings drawn
  - a faint emissive floor on the hood and cape for lit rooms
- Added `drawVesselEffects`: the crescent slash (with up and down variants), cast sparkles, dash streaks and the focus aura. Wired them into the game.
- Rebuilt `tools/rig-sheet.mjs` with the concept-frame row and a `--bg mist` option. The verifier now checks the halo swap and the slash and dash effects.
- The critic took two rounds and cleared round 8. [Review](../docs/reviews/m02b-motion.md#owner-concept-simplified-vessel-rounds-78)

## 2026-12-04 · 2b Emberwick base (round 9)

- Played the public Emberwick demo through its debug handle, tick by tick. Covered idle, run, turn, both jumps, the attacks, dash, flare and heal, a tour of all 15 rooms and clips of 37 enemies. Wrote the study to [docs/reference/emberwick.md](../docs/reference/emberwick.md): numbers, animation method, enemies, landscape and features. Observations only; nothing copied.
- Movement now follows the measured profile (`MOVE` in `src/engine/physics.js`):
  - an 8×16 body
  - acceleration and deceleration, with a turn brake and an air multiplier
  - half gravity at the apex while jump is held
  - a 43 px full jump and an 18 px tap
  - the dash's three-tick freeze and 56 px drive
  - a 240 px/s pogo and second jump
  - 100 ms coyote and buffer, 4 px corner correction, a 4 px ledge pop
  
  Combat geometry stays at V1 × 4/3. AGENTS.md was updated to match. The movement tables in PORTING and PLAN are superseded.
- Re-cut the Shaft Floor stair and east steps and the chamber's pogo shelf, and added five Ring step shelves. Route rises are at most 32 px; one 40 px climb is marked in the grid.
- Rebuilt `vessel-rig.js` as a live rig to the owner's design:
  - pose targets driving springs
  - hood point and cape hem lagging in world space
  - two-bone legs and a planted run
  - a sculpt and outline raster every frame
  - rescaled effects
  
  Added `tools/rig-motion.mjs`. The verifier checks the run, jump and dash profile, the new route (24 checkpoints), the pogo ledge, the 32 px Ring rises, run phases and spring lag. [Review](../docs/reviews/m02b-motion.md#emberwick-base-body-movement-and-live-rig-round-9-2026-12-04)

## 2026-12-04 · 2b Vessel critic rounds 10–13

- Applied four critic rounds to the live rig:
  - new rise, fall, wind-up, dash and run poses (run lean ~13°, the cape a drooping wedge)
  - a 1 px hem lag clamp
  - a thin 19 px crescent and a lifted up-slash
  - the focus aura behind the body
  - the halo rebuilt to the owner concept: a half-ring with seven rays and a gap over the hood, after the owner noted that only one point showed
- Fixed half-pixel effect coordinates and a knee that could dip below the floor. The fall capture is now taken mid-air in the chamber, and the verifier checks the run's hood-point lag in y.
- Round 13 is cleared by the critic and approved by the owner (2026-12-04). [Review](../docs/reviews/m02b-motion.md#critic-rounds-913)
