# Milestone 1 · Feel review

## Play and reproduce

From the repository root, run `node v2/tools/serve.mjs` and open [the practice area](http://127.0.0.1:4173/v2/). Move with A/D or arrows, jump with Space, attack with J, pogo with Down + J while airborne, dash with Shift, toggle sound with V and restart with R. A standard controller uses the stick or D-pad, south face button to jump, west face button to attack and right shoulder/trigger to dash.

The starting Vessel has three Masks, zero Relics, zero Soul and the Oathblade. Try the bell and the practice target in the fixed chamber. Take the right door into the shaft head, drop through the pit to the shaft floor, climb to the far deck, then take the marked west stair back up through the ceiling gap to the pit shelf and the left door.

- `node v2/tools/verify-rooms.mjs --out v2/docs/reviews/m01/tick-traces.json` runs the production controller and room rules without a browser.
- `node v2/tools/capture.mjs` uses installed headless Chrome and the real browser entry. It exercises the normal entry before staging scenes through the explicit capture entry. Set `--browser` to an alternate Chromium executable if needed. Archived poses that place the Vessel explicitly are marked as staged.
- The [comparison viewer](http://127.0.0.1:4173/v2/tools/compare.html?before=round-1) shows the archived frames, the local cathedral original, and matching full-frame or focused crops.

## Controller and room evidence

The [tick traces](m01/tick-traces.json) replay all 14 route checkpoints from the real spawn, across the shaft and back through the chamber portal. The run took 1,475 ticks. It kept three Masks, zero Soul and zero Relics. The separate pogo run contacts the bell at y288 and reaches the y232 ledge, 80 pixels above the chamber floor. The largest route drop is 136 px and produces four pixels of landing-shake amplitude. The camera stays at (0, 0) in the chamber and reaches the shaft's x320 and y216 clamps on the replay.

The 85-tick V1/V2 comparison matches scaled position, grounded state and action across the full jump, mid-air reversal, early release and ground dash. The base jump is 64 px. The specific release fixture reaches 41.25 px. Six scaled collision traces cover right-first corner ties, both 5⅓ px maximum shifts, a flat ceiling, failed over-cap correction and a gate blocking the right sweep. The coyote and landing buffer tests pass at the ported 100/120 ms settings. The clock advances 60 ticks across one second at 60, 120 and 144 Hz. The Oathblade hit and the target's counter produce 45 and 85 ms freezes, and a pause preserves the remaining freeze. Simulated standard gamepad tests cover movement, the stick dead zone, jump release and disconnect.

## Review rounds

1. The [first round](m01/round-1/manifest.json) established platform contrast, camera framing and impact. Independent reviewers found that the Vessel's legs blended into the shaft columns, the return staircase competed with the far-deck steps, and the amber wind-up could read as a small floor bracket.
2. The [second round](m01/round-2/manifest.json) brightened the shins and gate rim, added the low return marker and subdued background beams. The wider amber outline and red active lane became distinct from the cyan hit flash and extended crescent. Independent review confirmed those improvements at native scale. It found the far marker partly occluded during the clamp fixture.
3. The [published archive](m01/manifest.json) lifts the far marker above the Vessel, labels remaining Masks in live play and uses the simplified sound port. Its 18 frames include 640×360 native, 1280×720 integer 2×, and the project's 960×540 DPR 2 review captures. The original cathedral guided value hierarchy and warm/cool separation. This milestone uses grey-box geometry and introduces no new biome, boss, or generated references.

The capture run passed six exact presentation rectangles and pointer mappings, the live ArrowRight input, AudioContext unlock and V mute/unmute. It recorded zero browser, WebGL and network errors and zero external requests. The two legacy boss and procession verifier files are absent from this checkout and their invocations returned `MODULE_NOT_FOUND`. Milestone 1 introduces no boss encounter or Lantern-dependent route. Physical controller handling and audible output need human play.

## Frame timings

Chrome 158 on Windows ran the moving shaft fixture for 600 measured frames after 60 warm-up frames at 1920×1080 device pixels, DPR 1 and 3× integer presentation. The machine used an i5-13600KF and an RTX 4070 Ti via ANGLE D3D11. All 600 GPU samples were valid. The observed headless requestAnimationFrame intervals were 6.1/6.1/6.2 ms at p50/p95/p99, with zero ≥25 ms intervals.

| Work | Draw calls | p95 CPU ms | p95 GPU ms |
| --- | ---: | ---: | ---: |
| Whole frame | 2 | 0.20 | 0.852 |
| Geometry | 1 | 0.10 | 0.011 |
| Present | 1 | 0.10 | 0.845 |

The Iris Xe performance floor and 60 Hz presentation test remain pending. Simulation cadence is verified separately from display pacing.

## Changes to feel

Ported the 4/3 movement constants without gameplay tuning. Chose 0.20 per-tick camera follow independently on each axis. Landing shake starts above a 40 px fall, increases by a pixel of amplitude per additional 24 px and caps at seven pixels. Impact recoil starts at 3.5 px for a light hit and six pixels for a heavy hit. Both effects decay on the presentation clock and honor the system reduced-motion setting. The practice target locks a 30-tick warning, then threatens its marked lane for eight ticks. Its timing, the room geometry and markers are authored for this fixture.

## Pre-2a corrections · 2026-12-03

Owner-requested fixes before Milestone 2a. These supersede the vertical-camera and shake notes above.

- **Camera row is fixed.** `Camera.follow` now scrolls only horizontally and pins y to 0. Rooms are at most 45 rows tall; `buildRoom` throws for taller grids.
- **The 73-row shaft is now two stacked rooms.** The one-screen *Shaft Head* (80×45) holds the chamber door, the spawn ledge, a pit shelf at y344 and a 64 px drop gap. The *Shaft Floor* (120×45, horizontal scroll) holds the catch floor at y328, the original east shelves and deck shifted up 192 px, and a new seven-shelf west stair to a ceiling gap under the head's pit. Leaving a room's bottom or top edge with the whole body enters the stacked neighbour at the same x, keeping velocity and the fall apex.
- **Landing shake starts above 96 px**, adds a pixel per 32 px and caps at 7 px (was above 40 px, a pixel per 24 px). A full 64 px jump never shakes.
- **Verifier.** 20 route checkpoints replayed from the real spawn: chamber → head → pit shelf → drop → floor → east deck and camera clamp at x320 → west stair → upward crossing onto the pit shelf → head ledge → chamber. All 16 route landings at or under 96 px produced no shake. The largest drop, 344 px from the pit shelf across the room edge to the floor, shakes at the 7 px cap. Camera y stayed 0 on every tick. Coyote now steps off the pit shelf edge. [Tick traces](m01/tick-traces.json)
- **Captures.** Added `shaft-head` and `landing` scenes; `shaft` and `shaft-clamp` now stage the floor room. 24 frames, six viewport checks, zero console, WebGL or network errors. The landing frame shows shakeY 7 after the 344 px drop. Profile on the shaft floor fixture: 600 frames, 6.1/6.2/6.2 ms p50/p95/p99 intervals, p95 0.2 ms CPU, p95 0.23 ms GPU (600 samples), two draw calls, RTX 4070 Ti, Chrome 158. [Round 3 archive](m01/round-3/manifest.json)
