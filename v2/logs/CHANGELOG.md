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
