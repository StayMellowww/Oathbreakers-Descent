# Milestone 2b · Motion references

Owner approval on 2026-12-03 covered the locks, the reduced sprite fitting set, the accent and lore defaults, and the $1.05 motion budget. The locked files and lock notes are in [`refs/locked/`](../../refs/locked/README.md). The clips are references only and never ship.

## Spend

| Batch | Items | Estimate |
| --- | --- | --- |
| [Kling 2.5 Turbo Standard image-to-video](m02b/record.json), 5 s each, cfg 0.6 | 5 clips | $1.05 (rate rechecked: $0.042 per second) |

## Inputs

Each clip starts from a single-figure crop of a locked sheet. The crop is upscaled 2× with nearest-neighbour and centred on a 1280×720 navy canvas ([clip-inputs](m02b/clip-inputs/)). Upload hashes were verified. Jump-fall reuses the run crop.

## Clip review (independent critic)

Each clip is 121 frames at 24 fps. One clip frame is 2.5 ticks at 60 Hz.

| Clip | Verdict | Use | Problems |
| --- | --- | --- | --- |
| [idle](m02b/clips/idle.mp4) | Use parts | Cloak hem sway. Period 28 frames (70 ticks), about 2 px at sprite scale. | Nearly static. Breathing is authored in code: 1 px over about 120 ticks. |
| [run](m02b/clips/run.mp4) | Use parts | Clean in-place cycle: one step per 10 frames, one stride per 20. The head is high at 0/10/20 and low at 5/15. The bob is about 1 px at sprite scale, and the cloak swings once per stride. | Reads as a shuffle with mushy legs. The leg swing is authored in code. Play one stride in about 22–24 ticks to match 2 px per tick. |
| [jump-fall](m02b/clips/jump-fall.mp4) | Use parts: poses only | Crouch, take-off, rise, apex, fall, toe reach, landing and land squash. A second jump has a strong fall pose (74–76) and a deep land (82). | The arc is about 0.25 body heights against the game's 2.5, so ignore the trajectory. The crouch lasts 22 ticks; the game uses 0–2. Morphing at 17–19 and 49–50, and the sword vanishes at 66–68. |
| [attack](m02b/clips/attack.mp4) | Use parts: 41–58 (backup 99–117) | Anticipation 44, swing-high 49, smear 51, extension 53, follow-through 56. | Facing flips at 21–37 and 77–96, with a morph at 50. The crescent is baked in and never fades, so the trail is drawn in code. There's no recovery. In game the active phase is compressed to 3–5 ticks and anticipation to 4–6 ticks. |
| [stripped-idle](m02b/clips/stripped-idle.mp4) | Use parts, mirrored | Cloak sway with a period of 36 frames (90 ticks). | Faces left. The halo collapses to a tuft, so the broken ring is drawn in code. No breathing. |

No clip needs regenerating. These are all authored in code:
- run start and stop, and the leg swing
- jump trajectory and squash and stretch
- attack recovery and the slash trail
- breathing
- the stripped halo ring

The critic also noted that equipment varies between clips: the buckler appears only in run and early jump, and the lantern and chest ember only in attack. The [lock notes](../../refs/locked/README.md#lock-notes-owner-approved) already settle what the sprite carries: the sword, wings, buckler and one warm glow, each as a separate code layer. The clips are used for timing and pose only.

## Keyframes for the rig

[`m02b/keyframes/`](m02b/keyframes/) holds 12-frame contact sheets per clip, plus the named key poses below. They are centre crops at half resolution, and the file names are `frame-pose.png`.

| Clip | Frames |
| --- | --- |
| idle | 56 cloak out, 70 cloak in, 84 loop |
| run | 0 up, 3 contact, 5 down, 8 push, 10 up, 13 contact, 15 down, 18 push (loop 0–20) |
| jump-fall | 12 squash (1–2 ticks at most), 16 take-off, 21 rise, 26 apex, 32 fall, 36 reach, 39 land, 48 land squash; alternatives 75 fall, 82 deep land, 86 recover |
| attack | 44 anticipation, 49 swing high, 51 smear, 53 extension, 56 follow-through |
| stripped-idle | 12 and 32 sway extremes, mirrored to face right |

## Vessel rig (code)

[`src/game/vessel-rig.js`](../../src/game/vessel-rig.js) draws the Vessel at about 27 px tall plus the halo, with no image files.

**Composition**
- Each pose is assembled from ASCII stamps: hood, cowl, torso, hems and capes, scarves, wings, buckler and lantern.
- Legs and the sword arm are procedural, and the halo is a pixel-perfect arc with radial thorns.
- Every empty pixel touching the body gets a dark outline. The back and top edges of cloth get a lavender rim, but the blade, metal, lantern, wings, the up-streaming cape and the area under the halo do not.
- Composed poses are merged into horizontal runs and cached by pose, quantised sword angle and fittings.

**Poses** (14): idle, breathe, a four-pose run, rise, apex, fall, land, strike, dash, stagger and pogo.
- `vesselPose` is pure. It reads only simulation state, so a tick shows the same pose at any display rate.
- The run phase comes from `player.stride`: one stride covers 46 px, about 23 ticks at full speed, as the clip review recommended.
- The Oathblade follows its weapon timing: a 4-tick wind-up with the blade raised behind the hood, then a 5-tick sweep from −65° to +55°.
  - A lavender crescent trails the blade during the active ticks.
  - The up-slash sweeps upward instead.
- Resting blades on the ground stay above the floor line. Active swings may cross it.

**Fittings** are separate layers:
- Wings: pale bone.
- Buckler: the Aegis relic, a round disc overhanging the front.
- Lantern: a warm glow at the hip.

All three vanish when their relic is sacrificed. Fully stripped, the halo turns grey-violet with two gaps and two missing thorns, and the cape tears.

**Ghosts** from the Veil shadow dash draw the dash pose as a flat cloak-colour silhouette.

**Integration:** `greybox-art.js` now draws the rig instead of the old rectangle Vessel. The Vessel blinks every 4 ticks while invulnerable.

### Builder and critic rounds

| Round | Critic finding | Change |
| --- | --- | --- |
| [1](m02b/rig/rig-sheet-r1.png) ([context](m02b/rig/rig-context-r1.png)) | **One more round.** The round dark head with a black void, two white eyes and twin top thorns read as Hollow Knight's Knight. The run had only two distinct poses. The rim doubled the blade, the buckler was unreadable, and the wings read as a back plate. | Forward brim, recessed face and small dim eyes. Crown arc halo with no twin horns. Cowl and hanging scarf. Darker far leg, alternating capes and corrected bob. Rim limited to cloth. Blade drawn behind the hood when raised. Round buckler and pale wings. |
| [2](m02b/rig/rig-sheet-r2.png) ([context](m02b/rig/rig-context-r2.png)) | **One more round.** Face, run, rim and sword layering were fixed. The halo sat on the hood and read as a white tiara at 1×. The buckler and cowl were still weak. | Halo lifted 1 px clear of the hood with seven radial thorns and no hood rim under it. Buckler overhangs the front. Wider cape and clearer cowl. Wing notch. Halo toned to lavender. |
| [3](m02b/rig/rig-sheet-r3.png) ([context](m02b/rig/rig-context-r3.png)) | **Ready for owner review, no blockers.** All five fixes are confirmed. The halo reads as a thorned halo at 1×, and Hollow Knight look-alike risk is now low. For the owner: the halo, at about 17 px, is the widest element, and the sprite is small against the full 640×360 screen. | None. These notes go to the owner. |

Builder fixes found by the new verifier checks:
- The boot outline sat 1 px below the feet line, so the sprite sank into the floor.
- Resting blades cut through the floor.
- The arc-cleanup filter removed consecutive pixels, which made the halo dotted.

### Evidence

- `node v2/tools/rig-sheet.mjs` renders every pose, full and stripped, plus the swing, to a PNG without a browser.
- The verifier checks:
  - all 14 poses compose
  - each fitting vanishes when stripped, and the stripped halo exists
  - grounded feet rest on the floor line
  - the pose is pure within a tick
  - a 40-tick run shows all four run poses
- New Chrome capture stages: `rig-full`, `rig-stripped`, `rig-run`, `rig-slash` and `rig-fall` ([captures](m02b/rig/captures/)). There were zero console, WebGL or network errors. Frame interval was p50 6.1 ms and p95 6.2 ms on an RTX 4070 Ti.

## Next in 2b

1. Build and light the single-screen Reliquary Ring crossing against `ring-crossing.png` and the anchor. The Lantern glow becomes a real light source there.
2. Pause for owner review: playable crossing at 640×360, full- and zero-Relic captures, rig frames, debug views and pass timings.
