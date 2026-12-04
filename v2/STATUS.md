# V2 status

Read this first after any context reset, then [AGENTS.md](../AGENTS.md), [PLAN](docs/PLAN.md), the [change log](logs/CHANGELOG.md) and the latest review ([2b motion](docs/reviews/m02b-motion.md)).

**Branch:** `v2/metroidvania` · **Current gate:** 2b in progress, awaiting owner review of the Ring crossing. The owner approved the Emberwick-base movement and the round 13 Vessel (2026-12-04).

## Milestones

- [x] 0 · Audit — [PORTING](docs/PORTING.md), [PLAN](docs/PLAN.md), [WORLD](docs/design/WORLD.md), [audit review](docs/reviews/m00-audit.md).
- [x] 1 · Feel — 60 Hz loop, scaled controller, WebGL2 presentation, camera, practice chamber and shaft, verifier and capture tools. [Review](docs/reviews/m01-feel.md)
- [x] Pre-2a corrections (2026-12-03)
  - [x] `AGENTS.md` rewritten for V2; `CLAUDE.md` and this file added.
  - [x] Camera never moves vertically; rooms are at most 45 rows. The shaft is now the stacked Shaft Head (80×45) and Shaft Floor (120×45) with edge transitions.
  - [x] Landing shake starts above 96 px; the 344 px drop still shakes at the 7 px cap.
  - [x] Verifier passes 20 checkpoints; Chrome capture has 24 frames with zero errors.
- [x] 2a · Reference stills (2026-12-03) — [review](docs/reviews/m02a-references.md)
  - [x] Pilot: Nano Banana Edit chosen for the Vessel, FLUX.2 Flash Edit for environments (independent critic agreed).
  - [x] Shortlist round 1 and critic round 2 corrections. 24 images, ≈ $0.74 total.
  - [x] Added `tools/image-metrics.mjs` (PNG palette and framing metrics, no dependencies).
  - [x] Owner supplied Vessel concept sheets (`refs/owner-concepts/`). The owner chose chibi in game and standard for portraits.
  - [x] Owner route: two rounds from the chibi sheet (12 images, $0.48). The critic locks r2 `poses-a` (sprite base) and r2 `stripped-b` with notes, rejects the equipped sheets, and advises no third round. 2a total ≈ $1.22.
  - [x] Owner approved (2026-12-03): the locks, the sprite fitting set (wings, buckler and one glow; chalice, band and veil in portraits only), the accent and lore defaults, and the $1.05 motion budget.
- [ ] 2b · Motion and hub — [motion review](docs/reviews/m02b-motion.md)
  - [x] Locked the owner sheets, the pose sheet, the stripped sheet and the Ring crossing in `refs/locked/` with lock notes.
  - [x] Five Kling clips ($1.05): an independent critic marked all of them use-parts, none needing regeneration. 29 keyframes extracted.
  - [x] Vessel rig in code (`src/game/vessel-rig.js`): 14 poses, fitting layers, thorned halo, rim light and slash crescent. Three critic rounds; the last cleared it for owner review. Verifier and capture stages added.
  - [x] Emberwick-style rework after owner feedback: an ink silhouette with no outline, a procedural cape, hood tip and skirt, a 6-pose run, a wind-up pose, quieter accents and a misty greybox backdrop. The critic cleared round 5 for owner review.
  - [x] Round 6 from owner direction: no skin or hand, a hood void with glowing eyes, blinks, and an idle look-around (side, front and back hood views). The critic cleared it.
  - [x] Owner approved the round 6 rig (2026-12-03).
  - [x] Built and lit the Reliquary Ring crossing: a G-buffer renderer with lighting, shadows, fog, shafts and bloom, plus debug views; material modules; the room at `?room=ring`. The critic took two rounds and cleared round 2 for owner review. [Ring review](docs/reviews/m02b-ring.md)
  - [ ] Owner review of the Ring crossing (`docs/reviews/m02b/ring/captures-r3/`).
  - [x] Owner supplied a simplified Vessel concept (2026-12-04, `refs/owner-concepts/vessel-simplified.png`). The rig was redrawn to match: a grey-violet hood, a black void with one glowing eye, a floating spiked halo, hand-drawn capes, stick legs, an outline, and effects for the crescent slash, cast sparkles, dash streaks and focus aura. The critic cleared round 8.
  - [x] ~~Owner review of the simplified Vessel (round 8).~~ Superseded: the owner still found it off and asked to match the Emberwick demo.
  - [x] Emberwick base (2026-12-04). Played and measured the demo; the study is in [docs/reference/emberwick.md](docs/reference/emberwick.md). Movement now follows the measured profile (8×16 body, `MOVE` in `physics.js`). Rooms were re-cut to 32 px rises. The Vessel is a live spring rig with planted legs and a lagging cape. Critic rounds 9–13: round 13 is cleared.
  - [x] Owner approved the Emberwick-base movement and the round 13 Vessel (2026-12-04) (`docs/reviews/m02b/rig/rig-sheet-r13.png`, `rig-motion-r13.png`, `captures-r13/`; play at `/v2/`).
  - [ ] Rest of the Narthex, NPC dialogue, inventory shell, ambience and UI cues, and the Malakor V1 baseline (after that review).
- [ ] 3 · One boss
- [ ] 4 · Regions
- [ ] 5 · Finish

## Open items

- The Ring climb into the shaft head pit is the one 40 px rise; it is marked in the grid. Every other route rise is 32 px or less.
- No render interpolation yet. The camera steps per tick, so the camera and the hero must be interpolated together.
- The practice target is still V1 × 4/3, about twice the hero's height. Resize it when combat is tuned.
- A shelf within one body height of a stacked-room seam can be skipped, because a jump that crosses the seam falls straight back.
- Vessel polish from critic round 13 (not blocking): small "]" hooks at the halo ends, two ragged notches in the run cape, and the halo should not grow.

- Iris Xe hardware-floor performance run, physical controller play and audible output check are still pending from Milestone 1.
- The vertical transition has no visual fade yet; it cuts on the tick the body leaves the edge.
- Greybox foreground pillars are nearly as dark as the hero. The lit art pass needs value separation or rim light on them. (The Ring uses lit masonry and lantern pools; the grey-box rooms are unchanged.)
- The Ring assumes sacrificed Relics glow in its sockets. The owner needs to confirm this.
- Ring performance has only been measured on an RTX 4070 Ti and on SwiftShader; it still needs an Iris Xe run.

## Verify

```
node v2/tools/verify-rooms.mjs --out v2/docs/reviews/m01/tick-traces.json
node v2/tools/capture.mjs
node v2/tools/capture.mjs --out v2/docs/reviews/m02b/ring/captures-r3 --profile-scene ring
```
