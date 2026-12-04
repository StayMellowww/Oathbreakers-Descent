# V2 status

Read this first after any context reset, then [AGENTS.md](../AGENTS.md), [PLAN](docs/PLAN.md), the [change log](logs/CHANGELOG.md) and the latest [review](docs/reviews/m01-feel.md).

**Branch:** `v2/metroidvania` · **Current gate:** Milestone 2a owner-route stills are ready. Locking, the sprite fitting set and the 2b motion budget wait for owner approval.

## Milestones

- [x] 0 · Audit — [PORTING](docs/PORTING.md), [PLAN](docs/PLAN.md), [WORLD](docs/design/WORLD.md), [audit review](docs/reviews/m00-audit.md).
- [x] 1 · Feel — 60 Hz loop, scaled controller, WebGL2 presentation, camera, practice chamber and shaft, verifier and capture tools. [Review](docs/reviews/m01-feel.md)
- [x] Pre-2a corrections (2026-12-03)
  - [x] `AGENTS.md` rewritten for V2; `CLAUDE.md` and this file added.
  - [x] Camera never moves vertically; rooms are at most 45 rows. The shaft is now the stacked Shaft Head (80×45) and Shaft Floor (120×45) with edge transitions.
  - [x] Landing shake starts above 96 px; the 344 px drop still shakes at the 7 px cap.
  - [x] Verifier passes 20 checkpoints; Chrome capture has 24 frames with zero errors.
- [ ] 2a · Reference stills (2026-12-03) — [review](docs/reviews/m02a-references.md)
  - [x] Pilot: Nano Banana Edit chosen for the Vessel, FLUX.2 Flash Edit for environments (independent critic agreed).
  - [x] Shortlist round 1 and critic round 2 corrections. 24 images, ≈ $0.74 total.
  - [x] Added `tools/image-metrics.mjs` (PNG palette and framing metrics, no dependencies).
  - [x] Owner supplied Vessel concept sheets (`refs/owner-concepts/`). The owner chose chibi in game and standard for portraits.
  - [x] Owner route: two rounds from the chibi sheet (12 images, $0.48). The critic locks r2 `poses-a` (sprite base) and r2 `stripped-b` with notes, rejects the equipped sheets, and advises no third round. 2a total ≈ $1.22.
  - [ ] Owner: approve the locks (owner sheets, r2 `poses-a`, r2 `stripped-b`, `ring-b`), the sprite fitting set (wings, buckler and one glow on the sprite, the rest in portraits), the accent and lore defaults, and the $1.05 motion budget for 2b.
- [ ] 2b · Motion and hub
- [ ] 3 · One boss
- [ ] 4 · Regions
- [ ] 5 · Finish

## Open items

- Nothing is in `refs/locked/` yet beyond the cathedral anchor; locking happens after owner approval.

- Iris Xe hardware-floor performance run, physical controller play and audible output check are still pending from Milestone 1.
- The vertical transition has no visual fade yet; it cuts on the tick the body leaves the edge.

## Verify

```
node v2/tools/verify-rooms.mjs --out v2/docs/reviews/m01/tick-traces.json
node v2/tools/capture.mjs
```
