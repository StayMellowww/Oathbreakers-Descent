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

## 2026-12-04 · 2b Narthex hub and wall jump

- Added the wall cling and wall jump as a base move (owner request), in `stepBody` (`src/engine/physics.js`):
  - Emberwick's numbers: slide capped at 50 px/s, kick 140 out and 285 up.
  - Ours, because the demo was not measured for them: a 6-tick steering lock after the kick, a 100 ms wall grace, and a dash refresh on the wall.
  - Walls are solid tiles only; one-way shelves never hold the body. A single face can be climbed at about 45 px per kick (a 240 px face takes 6 kicks).
  - The Vessel has a new `cling` pose that faces away from the wall. Added `wall` and `door` audio cues.
- Added doors: grid digits with a sidecar destination. Walk doors open as the body walks out through them; enter doors open on Up and show a chevron cue. `Practice.travel` places the body at the paired door.
- Built the rest of the Narthex as four 120×45 lit rooms (`src/game/hub-grids.js`, `src/game/hub-art.js`), each composed from part of the main ref:
  - **West Walk:** the lancet tower and high balcony over an arcade, Cassian's forge on the hall floor, and Maelis's confessional on the balcony, 144 px up the pier face by wall jumps.
  - **East Walk:** a rubble stair down to the water bridge with Lust's arch, and the statue tier with its lit window and Greed's arch. Two routes lead up: across hanging slabs, or up the mid ledge and tier faces by wall jumps.
  - **Choir Gallery:** Pride's tier (wall climb), the great bridge on two piers holding Vespera's perch (wall climb), a hanging high slab, Envy's tier and Roland's muster desk.
  - **Undercroft:** the public stair down from the Ring deck, Gluttony's arch over the water, floating slabs, and the quay with Sloth's arch and the sealed Abyssal lift.
- NPCs are not drawn yet. Each has a lit station prop and a clear 40 px standing place, which the verifier checks.
- Ring: the walk doors now lead west and east. The sealed upper doors became open stairs to the Choir Gallery, and a stair arch on the deck leads to the Undercroft. No other layout change; the Ring is still awaiting owner review.
- Parallax for scrolling lit rooms: background layers scroll at a fraction of the camera, and light positions are converted to screen space and culled to 32.
- Tools:
  - `tools/hub-routes.mjs` replays a zero-Relic route through every hub door, station and arch with the production controller: 68 checkpoints, 8 doors and 11 wall jumps. It also checks the wall-jump profile and door pairing.
  - The hub grids are generated by `tools/hub-grids.mjs`.
  - Capture has 12 hub scenes and `--profile-scene hub`.
- Route fixes while building:
  - The West Walk slab dropped from 248 to 264, because 48 px is out of base-jump reach.
  - The Choir Gallery high slab moved clear of the perch, and Gluttony's arch moved clear of a water slab.
- Critic rounds 1–2 ([review](../docs/reviews/m02b-hub.md#critic-rounds)):
  - Cut the slab staircases. The East Walk and Choir Gallery now climb by wall jumps, and slabs stay as optional loops; the Undercroft keeps one water slab.
  - Added a Keeper statue in front of the East Walk's lit window, a buttressed clerestory hall and fuller forge props in the West Walk, and a raised Undercroft ceiling with a pilaster.
  - Lit the bridge piers, arch rings and waterline. Made the lift read and the arch hues distinct, and gave the chevron a dark backing.
  - Round 2 cleared the hub for owner review. Final captures: `docs/reviews/m02b/hub/captures-r3/`.
- Owner feedback after playtest (2026-12-04):
  - The Vessel now always carries its own light, like Emberwick's hero light: a small cool pool (radius 56, `HERO_LIGHT` in `armory.js`). The Lantern of Lust replaces it with the larger warm pool.
  - In the lighting shader, the bearer's light wraps softly and reaches background walls at full strength, so it reflects on the wall behind the Vessel in dark rooms.
  - Air dash from the start, once per airtime; landing, a wall slide or a pogo refreshes it. Wings and Veil no longer gate it, because abilities are never gated (level-down design).
  - Added the wall jump and stairs to the control hints, and an `under-dark` capture scene. The verifier checks the air dash and the always-on light.
  - Toned down after playtest, because the owner found it overpowering. The Vessel's light is now radius 52 at intensity 1.6. The shader adds it only where the surface is dark: it fades out where other lights already reach (luminance 0.25 to 0.7) and on pale backdrops (albedo 0.22 to 0.4). The Lantern's warm pool uses the same rule.
- Detail pass on the hub rooms (owner request, 2026-12-04), in the new `src/game/hub-detail.js`:
  - Most detail comes from the collision grid: frosted mauve moss drips under every exposed underside, moss trailing down side faces, a frost crust on walkable lips, cracks and chipped corners, rubble where floors meet walls, cobwebs under overhangs, and pale crystal flora clumps.
  - Authored per room: stained glass (leaded panes under dark tracery with a cusped roundel) in the main windows, candle clusters at the trial arches and stations, dust motes, ceiling stalactite masses, a nearer cathedral silhouette band at parallax 0.42, and near-black foreground vines and foliage.
  - Performance: static detail is recorded once per room into 64 px buckets, adjacent identical rects are merged, and only the buckets in view are replayed. Only the twinkles are computed each frame.
- Renderer: the rect batch is now instanced, with one 12-float record per rect and the corners built from `gl_VertexID`. That cuts the upload from 240 to 48 bytes per rect, with the same output and draw count. On the Choir Gallery crossing, CPU p95 fell from 2.5 ms to 1.7 ms at about 11–12k rects a frame.
- Detail critic round 1 (one more round), all ten findings applied ([review](../docs/reviews/m02b-hub.md#detail-pass)):
  - Arcades: drips under decks over water and arcades (y ≥ 296) are capped at 2–4 px, so the arch openings stay clear.
  - Moss: a lumpy pale band under each lip, lighter mauve moss, and frost tips on most strands.
  - Flora: lip flora density cut from 0.55 to 0.24 (a new `density` option on `flora`; the Ring keeps 0.55). There are now 3–5 tall glowing crystal clumps per room at ledge ends.
  - Glass: two lancets with a rose head, diamond quarries, three hues per tint, and a darker lower third.
  - Crown and foreground: heavy ceiling masses with gaps, chains and frost, and sparse teeth. The barcode foreground bars were replaced by fronds and corner masses, and the vines are fewer, shorter and leafy.
  - West Walk: the cathedral band was raised (base 250 to 176) with rose windows, and the hall got ivy, cracks and a banner. Lantern reflections on all hub water; Undercroft waterline crystals and ivy. Cobwebs lighter.
  - Lanterns: the glass albedo is now [0.34, 0.12, 0.03] at emissive 0.9, and the core [0.44, 0.25, 0.09] at 1.2, shared with the Ring. The old bright flame clipped to yellow-green under the lantern's own light, because lighting multiplies albedo by (light + emissive).
- Detail critic round 2 polish: lobed crown masses with rims and specks, kept off window heads (a per-room `crownSkip`). Crystal clumps keep 64 px from doors and 48 px from stations and arches, and are cooler and dimmer. Clustered waterline crystals. Calmer rose glass. Foreground leaf clusters.
- Backdrops (owner brief, 2026-12-04: a vast landscape with crumbling architecture, grown-in foliage and flowing water), in the new `src/game/hub-backdrop.js`. It replaces `farSpires`, `cathedralBand` and the far viaducts in the hub rooms with three or four cached parallax depths:
  - a massif with the great facade at f 0.1;
  - a tower city at f 0.22;
  - ruins, aqueducts, trees and ivy at f 0.38;
  - mist banks between them;
  - animated waterfalls and a river.
  The Undercroft gets a drowned nave, culvert falls and a lit shrine arch. The choir's flat rose disc is gone. [Review](../docs/reviews/m02b-hub.md#backdrops)
- Backdrop critic round 1 (one more round), all nine findings applied:
  - Shrine: moved under the walkway to the waterline, with a reflection (it had read as an interactable).
  - Waterfalls: tapered columns with an overflow lip, foam, a mist plume and pool ripples; water now draws with its own depth.
  - Water: lighter (WATER 0.06→0.10), with drifting glints; fronds shorter and sparser.
  - Far bridges: kept off platform heights (East Walk aqueduct at 118, ruin arcade at 206), deck highlights removed, depths hazed more (z 0.80→0.83, 0.72→0.76).
  - The massif window is drawn nearer than its wall, with a warm core.
  - Lit lancets: fewer, head-lit only and mullioned.
  - Foliage: trees rebuilt as one canopy on a full trunk; moss draped over decks; ivy with gaps.
  - Undercroft: a far massif behind the drowned arches, and a ruined breach in the quay wall.
  - West Walk: a broken tower with ivy above the hall.
- Backdrop critic round 2 (ready for owner review after one bug fix):
  - Fixed: breach stones now attach to the opening edge (they had been floating).
  - Also applied:
    - a crumbling top on the Undercroft back wall, with its massif raised (base 300→250);
    - notched spilling fall lips with spray;
    - fall bases set above the floors so the foam and mist show;
    - the East Walk facade moved (x 360→440) and raised (base 320→284) clear of the swing platform;
    - bush masses and long moss at broken spans;
    - lantern reflections up to 11 px wide at emissive 0.5;
    - an ivy and bush mass on the West Walk tower.
  - Final captures: `docs/reviews/m02b/hub/backdrop-r3/`.

## 2026-12-04 · 2b hub fill pass (owner feedback)

- Owner feedback: "still a lot of empty space ... both in the sky and decorating the stone walls/floor", "water coming from nowhere" and "random floating arches lined up in the sky".
- Water sources (`hub-backdrop.js`): every fall now leaves a visible source.
  - Culvert spouts sit on tower faces (West depth 1, East depth 2, Choir depth 1).
  - Aqueducts carry a water channel, and their falls spill from the broken gap ends (East depth 1, West depth 2).
  - The Undercroft falls run down to the river line (bottom 282 → 318).
- Floating arches: arcade piers went from 5 to 7 px (9 in the Choir), with imposts and stepped feet. Tall arcades get a second, lower tier. End towers rise past the deck on the East aqueduct, the East depth-2 arcade and the West depth-2 arcade.
- Sky:
  - A farthest layer (f 0.05, z 0.84) of colossal ghost towers that run off the top of the frame, plus a broken ridge.
  - Short chains with cages and unlit censers at f 0.22, in that depth's haze.
  - Flapping birds.
  - Mist wisps were tried and removed: they read as floating bars.
- Stone (`hub-dressing.js`, new): solid dressing and wall relief, each cached per room.
  - Pierced near walls: pilasters with capitals, saints in niches with no candles, a blind arcade band, damp under the sills, and varied bricks with moss.
  - Play solids: sunken string courses in shade, worn recesses with a quatrefoil or boss, roundels, grates, damp streaks, corbels under exposed undersides, and ivy sheets under the lips every 150–200 px.
  - Floors: dark tile joints, and debris (stones, bones, a skull, leaf litter) kept clear of doors, stations, arches and the lift.
- Three critic rounds; findings applied. Removed: the niches cut into play solids (they read as doors) and the lit-top string courses (they read as ledges). [Review](../docs/reviews/m02b-hub.md#fill-pass)
- Busy views now reach 19.5k rects; CPU p95 is 1.4 ms and the geometry pass's GPU p95 is 0.05 ms.

## 2026-12-04 · 2b walkable stairs, the Ring sky and shelf supports (owner feedback)

- Owner feedback:
  - The Ring's rose window over a row of lancets read as "random floating arches lined up in the sky".
  - Ledges "jut out into the air".
  - Jumping up every stair step is inconvenient; the owner wants a crumbling, near-smooth incline that is walked up.
- Movement (`src/engine/physics.js`):
  - Added `MOVE.stepUp` and `MOVE.stepDown`, both 8 px (new). A grounded body now climbs or drops a riser of up to one tile without jumping.
  - Added `TileMap.smoothGround`, the mean surface over a 16 px window. The drawn Vessel follows it on the ground, so stairs walk as a slope in both directions with no pop.
  - Reason: owner request. The measured run, jump and dash profiles and the corner cases still pass.
- Grids (`hub-grids.js`): regraded the West Walk east stair, the East Walk rubble stair and the Undercroft stair to one-tile risers on the same footprint. The hub route now walks all four stairs, the Ring east stair included, with no jumps: 46 checkpoints, down from 63 per-step marks.
- Art:
  - `stairRubble` draws a lit rubble ramp along the smoothed line, with chamfered tread corners.
  - `supportShelves` gives every shelf a support: a bracket into a solid wall, stepped corbels into a backing wall (the Ring's near walls), or chains from free ends. Chains hang from the vault or from the underside of a shelf above, never across a lip. This replaced `hangingSlabs`.
- The Ring:
  - Replaced the far mass, the lancet row with its rose, and the mid arcade bridge with the hub's layered landscape (a `ring` recipe in `hub-backdrop.js`). The great window now sits behind the Ring as its halo, with spouted towers and falls, a ruin wall with trees, ghost towers, cages and birds.
  - Removed the four decorative wall chains and moved the centre lantern off the window (x 332 → 372).
  - A rubble heap joins the right near wall to the east stair.
- Capture scenes `under-slope` and `west-slope` added. Critic round: the sky, stairs and shelves are fixed; the follow-up fixes are applied. [Review](../docs/reviews/m02b-hub.md#walkable-stairs-the-ring-sky-and-shelf-supports)

## 2026-12-04 · 2b Ring detail pass (owner request)

- Owner request: run the hub detail pass over the Reliquary Ring, "including background, windows, water, floors, walls, etc".
- Walls:
  - The near walls carry wall relief, ivy and cracks.
  - Stained glass: cool at x 84, rose at x 556.
  - The rose window was shortened to end above the shelf (y 20–108, was 30–158). Its glow light moved to y 70.
- Water: the hub's teal water arcade replaces the flat under-deck. It has lantern reflections, waterline crystals and a small lit shrine at x 520. `waterArcade` and `waterShrine` are now exported from `hub-art.js`.
- Floors and solids: solid dressing; grid cracks, hanging moss, face moss, rubble and cobwebs; crystal clumps and a frost crust.
- Props:
  - Rooms now take `keepClear` ([x, radius]); the Ring keeps its stand, the font and the statue clear of detail.
  - Candle clusters replace single candles; the two deck clusters below the lip were removed and one was added at x 134.
  - Flora density 0.24.
- Air and framing:
  - Motes, crown masses (kept off the halo window) and foreground foliage. The old repeated bottom blobs are removed.
  - Banners moved off the cool window (x 92 → 24) and off the top-right door (x 604 → 530). The east chain lantern moved from x 560 to 545.
- Hanging moss over water (undersides at y 296 or lower) now breaks into clumps with gaps. This applies to every room.
- The Ring's near walls and solids are now cached. Ring CPU p95 is 2.1 ms, about the same as earlier Ring rounds (2.0–2.2 ms), at about 19.5k rects.
- One critic round, with its fixes applied. [Review](../docs/reviews/m02b-hub.md#ring-detail-pass)

## 2026-12-04 · 2b window tracery (owner feedback)

- Owner feedback: the great facades were missing "a significant section in the center" (the big window read as an empty pale hole), and the open windows had "just one vertical line in the center". The owner is fine with see-through windows but wants a design closer to the main ref.
- Great facade window (`hub-backdrop.js` `windowTracery`, every room). Drawn per pixel into the static cache:
  - The head is mostly stone, pierced by an 8-lobed cusped rose and two roundels.
  - Four pointed lights below the springing, with 2 px mullions and transoms.
  - A frame, a sill and a hood moulding.
  - The glass dims per light from top to bottom in four steps; the rose and heads are brightest (emissive 0.22–0.54).
- Open near-wall windows (`ring-art.js` `windowTracery`, shared by the hub's and the Ring's `pierced`):
  - Windows get twin pointed lights on a central column with a capital and base, under a stone head at least 12 px tall.
  - The head is pierced by a quatrefoil oculus (radius at least 3 px), with lit and shaded edges on every member.
  - A reveal and a hood moulding, transoms when tall, jamb colonnettes and a sill.
  - Small openings get a two-cusp trefoil head, a shadowed reveal and colonnettes. Arcade arches get a chamfer only.
  - Openings stay see-through.
- The East Walk lit pair now has twin-light tracery. The East Walk window at x 868 and the Undercroft window at x 660 are now marked as windows. The Ring's left banner moved to x 67, off the window.
- The hub's pierced walls are now cached, which brings hub CPU p95 back to 1.3 ms. Ring CPU p95 is 1.8 ms.
- Two critic rounds; approved. [Review](../docs/reviews/m02b-hub.md#window-tracery)


## 2026-12-04 · 2b flooded Choir, water reflections, door backings and lantern swing (owner playtest)

- Owner playtest feedback:
  - A stair door stood "in front of nothing".
  - Hanging lights slid left and right, detached from their static chains.
  - The water looked low quality; ideally it reflects like Kingdom's, or at least has detailed colour flow.
  - The empty floor under the Choir's raised bridge should be water, with wear explaining why the bridge stands alone, plus platform-to-platform jumping and drowning with damage.
  - (The window cut-off and the backdrop redesign are pending the owner's call on FAL concepts; they are not in this round.)
- **Doors:**
  - The Undercroft stair door moved from x 52 to x 36. The near-wall window behind it moved to x 76, y 92, w 30, h 76, so the door is set into solid wall.
  - Enter doors gained a moulded surround with a keystone and a step (`hub-art.js` `door`).
  - The Ring deck door (x 196) now sits in a gabled gatehouse in the Ring near layer.
- **Lanterns** (`materials.js` `swingLantern`, `slantChain`, `hangingLantern`):
  - Chain lanterns swing as pendulums about their anchor. The chain is drawn along the tilted line, so it stays joined to the lantern.
  - Swing: angle amplitude min(0.06, 3/length) rad, about 3 px at the bottom; angular speed 0.18/√length per tick, so long chains swing slower.
  - Replaces the old 1.2%-of-length horizontal slide. The lights follow the lantern.
- **Water** (`renderer.js` present pass, `reflectWater`):
  - Water regions registered by the art (`hub-detail.js` `addWater` / `waterFor`, passed as `lighting.water`, up to 4 regions) mirror the lit frame above their line, per native pixel.
  - Each row is shifted by a travelling ripple that grows with depth. About 14% of rows break to 25% strength, and slow flow bands lighten or darken the water by +18%/−12%. The surface line is lit and breaks as the ripple passes.
  - Only pixels at depth 0.47 or more take the effect, so the Vessel, piers and rubble in front stay unaffected. Glint pixels keep 60% of their own colour.
  - Strength: 0.70 for the arcade waters (Ring, West Walk, East Walk, Undercroft), 0.62 for the Choir basin.
  - Removed the faked pier reflections. The `waterArcade` arches now open onto the backdrop (shaded under the deck), so the water has light to mirror.
- **Choir Gallery** (`tools/hub-grids.mjs`, `rooms.js`, `hub-art.js`):
  - The floor between the tiers fell into a flooded basin: x 216–688, water line 300, basin floor 336.
  - Pride's tier moved 184 → 160; Envy's tier moved 168 → 184.
  - The fallen spans' pier stubs rise from the water as stepping stones: A 168, B 144 and C 152.
  - The bridge (120) now stands on piers to the basin floor. The high slab moved to cols 66–71 (x 528–576), off the jump to stub C.
  - Every jump-only rise along the stones is 32 px or less, in both directions.
  - Art:
    - `floodedBasin`: deepening water, glints, lantern streaks, and a damp stain with a scum line and lapping ripples on each standing face.
    - `sunkenRubble`: tilted wedges, never flat.
    - `brokenSpan`: ragged arch springers on the bridge piers, both tiers and the stubs.
    - `splashRings`. Lantern positions fitted to the new tiers.
- **Drowning** (`practice.js` `drown`, `rooms.js` `poolAt`):
  - The Vessel drowns once its feet are more than 6 px below a pool's line.
  - It costs one mask; the Vessel returns to the last grounded spot outside a pool, invulnerable for `hurtTicks`, with a `splash` cue (`audio.js`).
  - At zero masks the room resets as before.
- **Grids:** the one-tile stair risers from the walkable-stairs pass had been written into the generated `hub-grids.js`, and regenerating the grids wiped them. They are now in the `hub-grids.mjs` source.
- Verifier: 50 checkpoints, 8 doors, 8 wall jumps and zero Relics, including a deliberate drowning (mask 3 → 2, back on stub A). Capture scenes added: `choir-basin`, `choir-stones` and `east-door`. `choir-west` now stands by the west door, and `under-door` is at x 36.
- Hub profile: CPU p95 2.0 ms; present pass p95 0.19 ms GPU.
- Critic rounds 1 and 2 (approved), with fixes applied:
  - Springers now fall away steeply, dark-topped, at least 24 px below the walkable tops.
  - Drowning returns the Vessel to firm ground (8 px either side), with an 18-tick still-input lock that tracks held buttons.
  - The splash clears on room changes.
  - Rubble became low mossy humps.
  - The basin paints after the grid detail; drowned lips and narrow stones inside a pool get no props.
  - The Choir lantern moved from x 556 to x 606.
  - Final hub profile: CPU p95 2.2 ms. [Review](../docs/reviews/m02b-hub.md#flooded-choir-reflections-doors-and-lanterns)

## 2026-12-04 · 2b descent backdrop concepts (FAL references)

- The owner approved FAL concept references for the backdrop redesign ("Yes, generate"). Rates were rechecked first: Nano Banana Edit $0.0398 per image; FLUX.2 Flash Edit $0.005 per processed MP.
- **Round 1** (≈ $0.40): from main-ref, 15 FLUX.2 Flash Edit images and 5 Nano Banana Edit images, one set per hub room. The critic chose Nano Banana for all five rooms.
- **Round 2** (≈ $0.32): 8 Nano Banana edits of the picks with the critic's palette and per-room fixes. All five rooms are locked, and there is no round 3. Total spend is ≈ $0.72.
- Locked as `refs/locked/descent-{ring,west-walk,east-walk,choir-gallery,undercroft}.png`, with do-not-copy notes and a five-depth recipe. These are composition and value guides only; nothing generated ships. [Review](../docs/reviews/m02b-hub.md#descent-concepts)
- No game code changed. The code-drawn redesign waits for the owner's look at the locked concepts.


## 2026-12-04 · 2b descent backdrop build (code-drawn)

- The owner approved the build from the locked guides ("Yes, build it"). Rewrote `src/game/hub-backdrop.js`: five parallax depths per room (sky, ghost spires 0.05, massif and great window 0.1, aqueducts and cliffs 0.22, near ruins 0.38). Detail rises toward the camera, and every edge is drawn from clean pixel primitives: tapers with a fixed run, stepped breaks, per-pixel arch rings, and mist from 2 px columns.
- Each depth gets a tone ramp (dark, deep, seam, rim, light, frosted moss, root) and a small rim emissive so hazed depths keep their value steps. Falls pour only from spouts, drains or broken channels; there is no green, and amber stays in lantern and window cores.
- The great window sits on the massif depth in every room. New checks in `tools/capture.mjs`, backed by `tools/verification.js`:
  - **Window sweep:** steps the camera across the room and reads the G-buffer depth. Results: Ring 1/1, East 33/33, Choir 21/33.
  - **Fall visibility:** at least one fall at least 60% visible at each room's key camera.
- The Choir limit is accepted: the trial arch and high slab cross the window at camX 210–320.
- Play-layer fixes from the reviews:
  - The ceiling is a solid band, with no dashed masonry row.
  - The Undercroft vault ribs are continuous stepped arcs, and its fog is mauve instead of teal.
  - The Choir crown skips now include [520, 724].
- Critic rounds:
  - **Round 1:** values and placement.
  - **Round 2:** spouts, foliage, aqueduct detail.
  - **Round 3:** straight three-tone falls with moving streaks only, stepped frosted tree lumps, string courses on corbels, a lower West aqueduct, and spouts at the East bay centres.
- Added `tools/zoom.mjs` for nearest-neighbour crops.
- A last fix after round 3: the fall foam lip is no wider than the fall, the foot is a low off-centre mist bank, drain sills are thin, and tree crowns are a brighter 2 px frost edge on taller lumps.
- Final hub profile: CPU p95 1.4 ms, GPU p95 5.5 ms, 6 draw calls, no console or GL errors. Final captures: `docs/reviews/m02b/hub/descent-final/`. [Review](../docs/reviews/m02b-hub.md#descent-backdrop-build)

## 2026-12-05 · 2b Ring layout fixes, reference window tracery, broken glass

- **Ring lower left** (owner): the floating step shelf at x 120–160, y 248 is removed. The owner noted that the wall jump reaches the terrace, so the hub route now kicks up the terrace block face. The Undercroft gatehouse and its door moved 32 px left: the door from x 196 to x 164, and the gatehouse now spans x 120–208 against the block, so wall fills the haze that showed behind the deck. Added a lit coping and kneelers on the gable.
- **Ring top right** (owner): the east near-wall stained glass moved from x 556 to x 540, and from y 20 to 28 (80 tall), clearing the loft door at x 612. The banner moved to x 524, between the windows, and the ceiling drips skip x 530–592.
- **Great window** (owner: "use this window/glass design"), after the locked Choir guide in every room:
  - two sub-arches with dark mouldings, each holding two or three pointed lancets and a quatrefoil;
  - a rose of six cusped foils inside a dark ring;
  - one transom;
  - one or two whole panes broken out, each with a shard edge and a crack.
- **Stained glass** (owner: "parts of them could appear broken"): one star-shaped break per light, at varied heights. Each shows the haze behind and has dark broken edges, pale shard glints and cracks along the quarry diagonals.
- Two critic rounds; the second cleared it for the owner, and its two low findings are applied.
- The verifier passes: 49 hub checkpoints, 8 doors, 10 wall jumps, zero Relics.
- Hub profile: CPU p95 1.2 ms, GPU p95 5.9 ms, no GL or console errors. [Review](../docs/reviews/m02b-hub.md#ring-layout-fixes-and-window-tracery)

## 2026-12-05 · 2b backdrop fog (scratched)

- Built a drifting fog-bank pass and a dimmer great window over three critic rounds. The owner then scratched it ("Scratch the fog changes for now"), and all of its code was reverted, the window dimming included. The rounds and captures stay on record. [Review](../docs/reviews/m02b-hub.md#backdrop-fog)

## 2026-12-05 · 2b layered backdrops and the graveyard foreground

- **Owner request:** use the supplied layer references (`refs/owner-concepts/layers-strips-a.webp`, `layers-strips-b.webp`, and `layers-stack-breakdown.webp` for technique) and a graveyard foreground strip, since the Vessel is deep in the church among graves and tombs.
- **Fog bands (renderer):**
  - Every backdrop depth tags its rects in the occluder channel ((i + 1) × 0.08, below the occluder threshold).
  - The lighting pass dissolves each depth's feet into a pale fog band at that depth's mist line. The band has a scalloped billow top that scrolls with the layer and drifts very slowly. It is opaque below and graded above.
  - Each band sits at most about one value step above the local haze, and the bands step darker toward the camera.
  - The old flat mist rects are gone.
- **Value ladder:** depth z 0.93/0.82/0.68/0.55 and albedo 0.95/0.72/0.48/0.30, so each nearer skyline is darker.
- **Sky:** heavy posterised cloud, darkest at the top, with thin lighter breaks.
- **Graveyard foreground:**
  - The fronds are replaced by a near-black bank 10–22 px tall, with shrubs, headstone groups, grave crosses and chest tombs every 50–80 px.
  - About once per screen there is a mausoleum, a broken arch or a dead tree. These reach 56 px over open water, but over play walls they stay inside the glow.
  - A violet glow along the bottom 50 px, behind the foreground only, keeps the graves in silhouette.
- **Review and checks:**
  - Two critic rounds; the second cleared it for the owner. One of its low findings was applied (more tall pieces).
  - Hub profile: CPU p95 1.2 ms, GPU p95 5.8 ms, 6 draw calls, no errors.
  - The verifier and the window checks are unchanged.
  - [Review](../docs/reviews/m02b-hub.md#layered-backdrops-and-the-graveyard-foreground)

## 2026-12-05 · 2b foreground quality pass and the Ring fence

- **Foreground (owner request: "quick quality control passover"):**
  - Broken arches were thin arcs that read as hooks. They are now blocks of arcade wall with one or two pointed openings cut cleanly through, a cornice, and a top crumbled in steps toward one side. They stand only where their full piers fit (over open water or backdrop).
  - Headstones come in clean round, pointed and cross-topped shapes. Graves sit on their own low mound, and shrubs grow only in the gaps between them, as clusters of two or three round heads, instead of covering graves in lumps.
  - The bank is smoother.
- **Ring:** a low wrought-iron fence on the deck behind the Ring (x 226–374), with spear-tipped bars, rails, and posts with finials. Decoration only; nothing to stand on.
- **Checks:**
  - Self-checked at zoom; there was no critic round for this small pass. Captures are in `docs/reviews/m02b/hub/fore-qc/`, and the piece sheet is `layers-final/fore-pieces-4x.png`.
  - Hub profile: CPU p95 1.5 ms, GPU p95 5.1 ms, no errors. The verifier passes.
- **Follow-up (owner: "Still have floating graves", and the Ring's under-deck looked like it was floating):**
  - Cause of the floating graves: crosses, tombs, mausoleums, trees and arches were drawn at the next piece's x, because their draw read the loop variable after it had moved on. Each was offset past its own mound. Every piece now sits on its mound.
  - **Ring under-deck:** the water is higher (line 322, from 334). The arcade piers stand in it on footings (every water arcade gets the footings), and the water shrine is shorter to fit.
  - The bottom glow now reaches play stone at 40% strength, so piers and foundations stay solid instead of fading into it.
  - Hub profile: CPU p95 1.5 ms, GPU p95 5.5 ms, no errors. The verifier passes.
- **Follow-up (owner: "eliminate this section"):** the strip between the Ring deck's underside and its arcade is gone. The arcade now starts flush at the deck (y 296), without its two shadow bands, and the moss fringe and corbels under the Ring deck are dropped. The arches and piers meet the stone directly and stand in the raised water (line 322). Hub profile: CPU p95 1.5 ms, GPU p95 5.0 ms, no errors. The verifier passes.

## 2026-12-05 · 2b Ring statue and dimmer great windows

- **Ring statue** (owner: "I assume its supposed to be a statue?"): the block figure is redrawn as a hooded penitent saint on a stepped plinth. The robe flares to the hem and has fold lines; the face sits in the hood's shadow; the hands rest on a sword held point down. It is lit from the upper left.
- **Great windows** (owner: "they stand out too much"): the glass leans toward the stone colour, its glow is about halved (emissive 0.10–0.24) and it sits deeper in the haze, so the window reads as a soft light in the massif. The broken-pane shards are dimmed to match.
- Captures are in `docs/reviews/m02b/hub/statue-window/`; self-checked at zoom. The verifier passes.

## 2026-12-05 · 2b owner approvals

- The owner approved the descent backdrops, the hub rooms and the Ring crossing, closing the 2b hub review. The owner also confirmed that sacrificed Relics fill and glow in the Ring's sockets, which the Ring already does. No code changes. The NPC, inventory, ambience and Malakor baseline work is unblocked.

## 2026-12-05 · V2 cleanup (owner request)

- Removed the Kilo Code leftovers: `kilo.json` and the `.kilo/` ignore rule.
- Deleted the root `node_modules/` (453 MB, untracked). It held only V1's Electron and electron-builder; V2 tools use Node built-ins only. Run `npm install` if V1 packaging is ever needed again.
- Pruned 879 superseded review captures (≈ 156 MB) after the owner approved the hub: intermediate hub rounds, the scratched fog pass, Ring captures r1–r2 and Vessel rig sheets and captures before round 13. The final round of each pass, the FAL reference rounds, clips and keyframes stay. The pruned files are in git history at `64d7c00`, and each affected review now says so.
- Kept V1 (`src/`, `tools/`, `docs/`, `assets/`, `index.html`, Electron files): AGENTS.md treats it as read-only porting source, and the Malakor V1 baseline comes next.
- The room verifier passes unchanged.

## 2026-12-05 · 2b NPC figures and dialogue

- **Figures** (`src/game/npc-rig.js`): Cassian, Maelis, Vespera and Roland drawn by code with the Vessel's raster, sculpt and outline method, plus a seam pass that shades a part where it passes behind a nearer shape. Idle loops: Cassian hammers (sparks on the strike), Roland writes, Maelis listens, and Vespera's wings breathe while a feather drifts down. Each figure turns to the Vessel within 64 px. A talk cue shows over the head while the Vessel can talk. Vespera's halo is a light.
- **Tuning across four capture rounds:**
  - Round 1: small heads and lit mid-tone cloth read as brown lumps.
  - Round 2: Vessel proportions (head about half the height) and fewer, larger value shapes.
  - Round 3: near-black cloth with glowing features (beard, wimple, gilt, crest, halo).
  - Root cause, found in round 3: at depth 0.2 the Vessel's personal light lit any NPC beside it. The figures now draw on the actor layer (0.15), which that light skips.
- **Forge station:** the anvil moved from x + 34 to x + 14, so Cassian's hammer lands on it.
- **Conversations** (`src/game/npcs.js`, `practice.js`, `main.js`, `index.html`, `practice.css`, `audio.js`):
  - Up beside an NPC opens a conversation. It runs on the simulation tick: Jump or Attack to advance or pick, Up and Down to choose, Dash to leave. Keyboard Escape and the digits 1–9 also work, and topics can be clicked.
  - The ported V1 dialogue box sits at the top of the presentation rectangle and scales with it. It has a live region for screen readers and per-device hints. Reduced motion shows whole lines, and the first press turns the page.
  - Each typed syllable plays a voice murmur pitched per speaker.
- **Dialogue rewrite** (owner direction, 2026-12-05): `src/game/narrative.js` is rewritten so the plot is clear from the NPCs. Each NPC now has standing questions that carry the plot. V1's greetings, Relic reactions and Confession responses are kept and lightly clarified. Item and lore cards keep the V1 cryptic text. PORTING records the change.
- **Fixed:** in the topics menu, the box kept the previous speaker's last line. The menu now shows the line just spoken.
- **Tools:**
  - Hub capture stages accept `t<n>` (ticks to run).
  - New `talk:<room>:<npc>:<typing|full|menu>[:zero]` stages.
  - Ten NPC and talk scenes added to the capture tool.
  - The verifier checks each NPC with every Relic worn and with all given, and checks that the standing questions cover the plot's key ideas. [Review](../docs/reviews/m02b-npcs.md)
- **Critic rounds 1–3** (ready for owner review): every finding applied.
  - **Round 1:**
    - NPCs read a separate campaign record (`game.campaign`), so the practice build's stripped Vessel no longer skews their lines.
    - The talk range is measured from the drawn figure (24 px).
    - A true anvil, Maelis's blindfold band and tails, and a darker gown for Vespera.
    - Plot gaps filled: the stayed warrant and the coming judgment, the Confessions giving the dead a say, and Vespera's motive. Contradictions and tone breaks fixed.
    - The box drops below a high speaker, never drops below 11 px text, takes Enter and clicks, and the Vessel stops when a conversation opens.
  - **Round 2:** the topic list scrolls vertically; staging records a reachable late campaign; the anvil and hammer are lit; Roland's first greeting matches the stay.
  - **Round 3:** a one-column topic list, so Up and Down step in order. On small screens the hint is hidden and a low box drops into the letterbox. Final captures: `docs/reviews/m02b/npc/r7/`.
- **Narrative revision** (owner, 2026-12-05), adopted from the owner's lore notes:
  - The villain is the Archbishop, a demon usurper. Seven heroes tore his Sins from him; he sealed them in the wings and himself behind the Great Door below the lift.
  - The Reliquary Ring moves to the Door. Sins are weight, not power. Vespera, the Bound Archangel, guards the Door in both endings.
  - New [STORY](../docs/design/STORY.md); [WORLD](../docs/design/WORLD.md) has the new premise and map.
  - `narrative.js` is rewritten: new titles (Bound Archangel, Crusader of the Gilded Order, Blindfolded Archivist), new standing questions (including Cassian's "The Sins"), and Maelis's heartbeat now runs from clockwork to a human pulse.
  - The verifier's plot keywords are updated. A narrative critic round asked for one more round; all 17 findings are applied. [Review](../docs/reviews/m02b-npcs.md#narrative-revision-owner-2026-12-05)
- **Story follow-ups and prologue** (owner, 2026-12-05):
  - Relic altars by each arch are approved. The sealing was ten years ago. Cassian's arc is tool, then pride, then guilt.
  - Seven Confessions, one per wing (`CONFESSIONS`), each with its own reply from Roland, and `ROLAND_COUNTERSIGN` after the seventh.
  - New `src/game/prologue.js`: a seven-panel prologue in the Church's version, as a DOM overlay. It fades in panel by panel, asks before skipping, and plays once per browser (`?prologue` replays it).
  - The verifier checks the prologue and the Confessions. A critic round was run, and every finding is applied. [Review](../docs/reviews/m02b-npcs.md#story-follow-ups-and-the-prologue-owner-2026-12-05)
- **Prologue art** (owner: ship generated panels):
  - AGENTS.md now exempts the prologue panels from "generated media never ships".
  - Six Nano Banana panels are in `assets/prologue/` and shown in the prologue's picture slots, preloaded.
  - The critic picked the panels; betrayal and wings were regenerated once. The verifier checks that the files exist. ≈ $0.93 in FAL.
- **Prologue restyle** (owner: pixel style, a descent finale, a workshop Vessel scene):
  - Panel one now reads "For an age, Heaven and Hell made war upon the world…".
  - All panels were regenerated as chunky pixel art after the owner's workshop concept (`refs/owner-concepts/prologue-workshop-style.webp`), with small figures and no close-up faces.
  - The Vessel panel is Cassian's workshop with his pinned notes, the Vessel hung on a frame.
  - A new full-screen `descent` panel shows the Vessel at the head of the stair into the Abyss, with the charge centred above it in the sky.
  - The betrayal panel is marked as placeholder art until the Keepers are designed.
  - An independent critic picked one of three candidates per panel. ≈ $0.84 in FAL. [Review](../docs/reviews/m02b-npcs.md#prologue-restyle-owner-pixel-art)
- **Prologue from the owner's mockups:**
  - Eight panels, reordered: mankind's defeat (aftermath), the retreat to the Reliquary, the miracle (mankind fights back with the Church), victory, betrayal (placeholder), the seven wings, the Vessel, and the descent.
  - Five panels are the owner's mockups, cropped from `refs/owner-concepts/`.
  - Wings and the Vessel were regenerated in that style, with the Vessel in black. Critic-picked, ≈ $0.24.
  - Panels are 16:9 now. The verifier also checks "mankind" and "miracle". [Review](../docs/reviews/m02b-npcs.md#prologue-from-the-owners-mockups)
- **Masks are now Wards** (owner): the health unit's name changes in the HUD, the inventory, and the Chalice and Greatsword text. Internal names are unchanged.
- **Inventory shell** (2b):
  - New `src/game/inventory.js` and an `#inventory` overlay with three tabs: the seven Relics, the Armory (eight weapons with bars) and Confessions & Remembrances.
  - I or View/Start opens it and pauses the game. Keyboard, pad and mouse all work.
  - Read-only; equipping and the forge come with Milestone 3.
  - The dialogue sizing variables now sit on the viewport so the overlay shares them.
  - The verifier checks the inventory. A critic round was run, and every finding is applied. [Review](../docs/reviews/m02b-inventory.md)
- **Title screen** (owner): after the closing charge the shade lifts from the descent art and the title appears over it, with New Game and Continue.
  - Skipping the prologue lands on the title screen too.
  - Returning players open straight onto it; `?room=` and verify mode still go straight to the game.
  - Keyboard, mouse and controller all work: ↑/↓ or the D-pad to choose, Space, J, A or a click to select.
  - Continue is greyed out until a save exists (`oathbreaker.save`, which nothing writes yet). New Game starts the game as before.
  - The verifier checks the title flow.
- **Prologue fixes** (owner):
  - The miracle panel is redrawn with mankind and the angels on one side and only demons on the other.
  - The descent card is redrawn sharper.
  - The Vessel workshop floor no longer breaks into flat black.
  - Every panel's text now matches its scene: the last bridge, light from the heavens, the last fires, seven doors with followers in chains, and Cassian stringing a saint of black linen on his frame.
  - ≈ $0.60 in FAL. [Review](../docs/reviews/m02b-npcs.md#prologue-fixes-miracle-descent-vessel)
- **Landing shake** (owner): any fall deeper than a standing full jump (`JUMP_RISE`) now shakes, harder the deeper, up to 7 px. AGENTS.md updated.
- **White line during the shake** fixed. The shake used to move the art, which uncovered the sky layer and emissive motes above each lit room's ceiling. It now moves the finished frame in the present pass, and the uncovered rows repeat the frame's edge. A capture check compares shaken frames with still ones in six rooms.
- **Hub ambience** (owner):
  - Room beds: the Narthex crossing, the cloister walks, the Choir Gallery and the Undercroft each loop their own ambience, crossfading as the Vessel moves between rooms.
  - Falling ash drifts through the hub and the Ring.
  - Doors fade to black and back in; stacked-room edges take a short dip without pausing play.
  - Cassian's anvil rings on his hammer's strike, fainter with distance, and stops while the Vessel stands beside him.
- **Recorded sounds** (owner): a remade sword swing (two alternating takes), the anvil, the door, a heavy landing for falls past the shake threshold, and the four beds. Generated with ElevenLabs SFX v3 through FAL and shipped by owner exception (AGENTS.md); every cue keeps its procedural voice as a fallback. 19 candidates, ≈ $0.51. [Provenance](../assets/audio/README.md) · [Review](../docs/reviews/m02b-ambience.md)
- **Roland's quill** (owner, 2026-12-06): a quill scratches on each of Roland's writing strokes, heard only near his desk and silent while he faces the Vessel. Two ElevenLabs SFX v3 takes, about $0.01. The owner approved the other recorded effects.
- **Music trial** (owner, 2026-12-06): a title theme loops through the prologue and title screen and fades out on New Game. In the hub, a distant organ or a wordless choir hum drifts in 25 to 45 s after arrival, then takes turns with 70 to 140 s of silence; leaving the hub fades it out. Generated with ElevenLabs Music v2.5 through FAL (three 90 s title candidates, two 60 s hub layers, ≈ $3.90) and shipped by owner exception. The verifier checks the schedule. [Provenance](../assets/audio/README.md#music) · [Review](../docs/reviews/m02b-ambience.md#music-trial-2026-12-06)
- **Title theme chosen** (owner, 2026-12-06): candidate A (organ, cellos and brass) stays.
- **Music approved** (owner, 2026-12-06). The first hub layer now comes 15 s after the Vessel reaches the hub, instead of 25 to 45 s.
- **Malakor V1 baseline** traced on the unchanged V1 source and recorded with why the fight felt clunky: he could only be hit during recovery, he never moved, one repeated hazard filled 59% of each cycle, and every opening was the same length. [Record](../docs/reviews/baselines/malakor-v1.md)
- **Boss redesign** (owner, 2026-12-06): bosses are redesigned in the Hollow Knight mould (taught by the wing, always hittable, pose tells, one gimmick each), not ported from V1. [BOSSES](../docs/design/BOSSES.md) holds the study and a Malakor proposal for approval. PORTING updated.
- **Malakor design approved** (owner, 2026-12-06). **Weapon damage is fixed:** the Oathblade does 20 a hit whatever Relics are given (`progression.js`; V1 lost 2 per Relic). Malakor's HP is 520, 26 hits.
- **NPCs approved; dialogue reworked** (owner, 2026-12-06): lines lose their quotation marks. Topics are now gated by trust: at a first meeting the NPCs keep to the Church's version and act in character; more topics open as Keepers fall and Confessions are found, and Roland moves only with the pages presented to him. The verifier checks that no secret leaks early, including for a player who finds no Confessions. [Review](../docs/reviews/m02b-npcs.md#trust-gated-dialogue-owner-2026-12-06)
- **Title screen rework** (owner, 2026-12-06): a large gold pixel-lettered logo, a ruled tagline (*Break the Oath*, to confirm), a centred menu with arrow cursors on a dark band, and key hints and a version label. The descent art is cropped so its beam of light runs down the centre line, and the closing charge and title share one 16:9 stage. [Review](../docs/reviews/m02b-npcs.md#title-screen-rework-owner-2026-12-06)
- **Title kept, tagline changed** (owner, 2026-12-06): *Oathbreaker's Descent* now reads as the Vessel following the road down that the seven heroes, the first oathbreakers, took. The tagline is *Seven Went Before*. [STORY](../docs/design/STORY.md#premise)
- **Milestone 3 started** (owner, 2026-12-06). Build order and the FAL estimate for the reference studies: [M3-BUILD](../docs/design/M3-BUILD.md).
- **Saves (3.1):** new `src/engine/storage.js`, the only persistence boundary. The campaign record (gates by wing, kills, spent Remembrances, pages, weapons, checkpoint, play time, deaths) is validated on every read and write, saved to `oathbreaker.save` with the replaced copy kept as `oathbreaker.save-previous`, and a stale revision is refused. A damaged save falls back to the previous copy.
  - New Game starts the story in the Ring crossing with every Relic worn (8 Wards, from the caps) and saves at once. Over an existing save it asks for a second press. Continue is enabled when a readable save exists and resumes at the checkpoint.
  - Until rest stations exist, arriving in a Narthex room saves the checkpoint. Death returns the Vessel there with full Wards and is counted and saved; R returns there without counting.
  - The HUD shows Wards against the current cap instead of a fixed 3.
  - `?room=` and verify mode keep the stripped practice Vessel and save nothing. The verifier's new `saves` check covers round-trip, recovery, rejection of impossible records, checkpoint save, respawn, Continue and the New Game question.
- **Reference studies (3.3)** (owner approved $1.23; ≈ $1.18 spent, rates rechecked): 24 round-1 stills (Slag Warden, Malakor turnaround and tells via Nano Banana Edit; four Wrath rooms via FLUX.2 Flash Edit from the locked Undercroft concept), a second round of Malakor tells from the critic's corrected prompt, and two Kling clips. An independent critic picked and locked seven references in `refs/locked/` with lock notes (the README). The Anvil Slam clip is a timing reference; the Brand Charge clip's run is discarded (upright, not bent low). [Review](../docs/reviews/m03-references.md)
- **Combat foundation (3.2):** new `src/game/actors.js`. An actor has a body with gravity moved through the room's TileMap, the `box`/`hp`/`canTakeHit` contract the practice target uses, contact damage (one Ward, unblockable, covered by the Vessel's 66-tick immunity), a decaying knockback of 2.4 px a tick over 8 ticks away from the Vessel (heavy kinds take none), a hit log over 120 ticks for stagger, and a 30-tick fading death with a new `fell` cue. Kinds supply numbers and a `think` step; `dummy` (60 HP, still) and `walker` (40 HP, patrols, turning at walls and ledges) exist for tests and the `?actors=` practice option.
  - `Player.step` takes a list of targets: one slash or effect strikes every actor it touches (once per beat each), and the pogo bounces off whichever head it lands on. A single target behaves as before.
  - Rooms list `actors` in their layout; dead actors are recorded per room and stay gone through re-entry this life. Death, rest and loading clear the record (WORLD's reset rule). Hub and lit rooms draw actors too.
  - Verifier `actors` replays with the real controller: a hit for 20 with knockback, one Ward on contact, a slash through two actors, a pogo off a head, death, fade-out, the cleared record and its reset on respawn, and a patrol turn.
- **The Wrath wing rooms (3.4):** six rooms in `src/game/wrath-grids.js` (built by `tools/wrath-grids.mjs`): Furnace Walk, Slag Stairs stacked as a head and a foot, the Assayer's Loft stacked above the head, Offering Floor and the one-screen Cinder-Anvil.
  - The Wrath arch is an Up door in the West Walk's forge hall (x 412). WORLD places it by the Font, but the Ring floor has no room for it until the Narthex rework. This awaits the owner.
  - Each room's `climbs` sidecar in `rooms.js` names every rise taller than a base jump. The new `tools/wrath-routes.mjs` replays the route out and back with zero Relics through all six rooms, including the loft side trip. It fails if any named climb goes unused, and checks door pairs and matching stacked openings.
  - New `src/game/quarry-art.js`, on the hub pipeline:
    - indigo quarry stone, with riveted iron straps down every climbable face;
    - slag seams by the grates and pits, and slag shelves on brackets and chains;
    - furnaces, a kiln, grates, a cart rail and drip chains;
    - the assay house;
    - earlier Vessels chained by a riveted arena door, and a rest shrine;
    - the arena: winch housings that are its walls, the anvil-altar, and a molten pit seen under the bridge.
  - Six quarry backdrop recipes in `hub-backdrop.js`: cut benches, derricks, a switchback stair, a broken aqueduct pour and slag falls.
  - Hub doors can draw only their Up cue when a trial arch has its own art. New `wrath-*` capture stages.
  - Independent critic: round 2 needed work, round 3 left six local fixes, and round 4 cleared it for owner review. [Review](../docs/reviews/m03-wrath-rooms.md)
- **Wrath arch placement (owner, 2026-12-06):** the arch stays in the West Walk forge hall at x 412. WORLD, the 3.4 review and STATUS updated.
- **The Wrath wing teachers (3.5):**
  - The Slag Warden (`warden` kind in `actors.js`): a patrol that holds its ground, tells for 30 ticks, sweeps its rake 84 px along the floor (8 px tall), then stands bent over it for 48 ticks. Placed on the Furnace Walk floor and the Offering terrace.
  - `src/game/hazards.js`: the slag cart (40×36, pogo anchor on its heap) on the Furnace Walk rail, and chain drips that form, fall and splash on marks on the Slag Stairs landing and foot.
  - The rest station on the Offering Floor: Up restores Wards, brings regular enemies back, saves the station as the checkpoint, with a kneel and a candle flare. Up chevron over the shrine.
  - Art in `quarry-art.js`: the Warden sprite and its rake beats, the cart, drips and marks, with lights. The shared Up chevron's stray pixel is fixed.
  - Proof: the Wrath route runs with every teacher live and loses no Ward (3 Warden duels, 2 cart pogoes, the drips, a rest); `wrathTeachers` replays placement, each tell and answer, respawn and the rest. Critic rounds 2–3; round 3 cleared it for owner review. [Review](../docs/reviews/m03-wrath-teachers.md)
- **Malakor (3.6):**
  - `src/game/malakor.js`: the fight as an actor kind with a kinematic 64×96 body and 520 HP (26 strikes at zero Relics). Chain-Sweep (the last 48 px of the chain hurt), Anvil Slam with a marked landing and shockwaves, Brand Charge to a 100-tick wall stun, Back-Hack, and in phase two (half HP) the roar, shorter recoveries, the return sweep, chain rain and the Brand Leap. Five hits in 120 ticks make him kneel; hits taken while kneeling do not count. He cannot be struck before the reveal or in the roar. The reveal seals the room; the kneel unseals it.
  - The anvil-altar breaks under the first slam that lands on it or the first charge through it, and at the latest under his first phase-two slam (builder's choice after critic round 1; kept by the owner).
  - `src/game/malakor-art.js`: the figure drawn in code as a posable polygon rig with the locked study's detail (pointed hood with a black cowl mouth and a level amber slit, riveted pauldron and cuirass with lames and ember cracks, ragged oxblood tabard, greaves and sabatons, the square hammer, the dragging chain, the branding iron), 18 poses, and the arena effects and lights. The portcullis and the broken anvil in `quarry-art.js`; the phase-two drop hooks now match the drawn chains.
  - Boss frame in `index.html`, `practice.css` and `main.js`: name card, health bar and his last line after the kneel.
  - Actors: a kind may be guarded (`canTakeHit`). A defeated boss stays down when resting or dying brings regular enemies back (in memory; saving it is for 3.7–3.8). `boss:*` capture stages and a `boss` profile scene.
  - Proof in `tools/malakor-routes.mjs` (run by the verifier): a lookahead bot that steps clones of the real Vessel and boss; avoidance through each phase and the Back-Hack with no Ward lost; the zero-Relic win (26 hits, 2 staggers, no Ward lost); every move's tell, active and punish windows. The Wrath route now fights him and walks back. Heaviest sequence: CPU p95 1.8 ms, GPU p95 3.6 ms.
  - Independent critic: rounds 1–3 and a final check of round 3's two fixes; ready for owner review. [Review](../docs/reviews/m03-malakor.md)
- **Anvil-altar rule (owner, 2026-12-06):** kept. The altar breaks under the first slam or charge that hits it, and at the latest on his first phase-two slam. The 3.6 review and STATUS updated.
- **Owner playtest fixes for 3.6 (2026-12-06):**
  - The arena's west door is a pointed doorway cut into the winch housing, and the portcullis drops inside it, below the arch ring. The generic door art is skipped there.
  - Death now returns to the candle. Reaching the shrine kindles it, makes it the checkpoint and saves, without needing to rest. Practice (`?room=`) keeps its own lit shrine for deaths and resets. Saves gain `shrines` (records without it load with none lit).
  - The rest station is now a shrine (owner's request): a niche with an iron cross, an altar with a relief cross, and two rails of votives. The candles are cold until the Vessel arrives; then its own candle lights first and the flame passes along the rails. The room light goes from a faint violet to warm.
  - The Slag Warden's weapon is not a rake (owner). It is a short haft, a rim-lit chain and a spiked slag-iron weight, with an arm drawn in every pose. It hangs, whirls overhead in the tell, is flung rolling along the floor, reeled in, and lies at the end of slack chain in the punish. Behaviour is unchanged. The lock note carries the override.
  - The verifier checks the shrine: it starts cold, kindles on arrival, saves the checkpoint, story and practice deaths return there, and old records load. Hub capture stages start with the shrines cold. New `wrath-shrine-*` and `wrath-warden-tell-early` / `-retract` scenes.
  - Independent critic: three rounds, then round 3's one fix applied. [Review](../docs/reviews/m03-malakor.md#owner-playtest-fixes-2026-12-06)

## 2026-12-06 · Milestone 3.7: altar, ritual and reward

- **The barred arch and its altar** (`src/game/altar.js`, `src/game/altar-art.js`, `rooms.js`): in the story the Wrath arch is barred by crossed chains and a padlock until a Relic is given. A stone altar with the Wrath sigil and an iron spike stands beside it (West Walk x 466), with a chain from the padlock to its foot. Up at either opens the altar in the dialogue box. The practice build's arch stands open and its altar only explains itself.
- **The choice:** the Relics still worn; picking one states what is lost for good in plain words, the Wards and the Soul. The confirmation starts on Choose another; Impale commits; Leave walks away.
- **The committed ritual:** the gate, a checkpoint and the clamped Wards and Soul are saved first; a failed save gives nothing and says so. Then 150 ticks nothing can cut short: the Relic rises out of the Vessel, hangs over the spike, is driven on in a column of light, the padlock bursts and the bars draw up. The gem stays on the spike; the keystone flame and the altar sigil burn once paid.
- **The claim:** 130 ticks after the Keeper kneels, the victory and a Ring checkpoint are saved and the claim runs 2,500 ms with the Vessel held still: his Sin streams from his chest into the Vessel, the Fifth Link rises from him and drifts down to it, and the banner names the Remembrance. Then a fade to the Ring.
- **The lock breaking** (`ring-art.js`): each Keeper's padlock hangs on the Ring's rim at his socket. Malakor's heats, cracks, shakes and snaps open (100 ticks), leaving the sprung shackle. Saved only once seen, so a reload during the claim still shows it, once.
- **The fallen Keeper stays down** (`actors.js`, `malakor.js`): a boss whose wing is in the save's kills spawns spent, kneeling cold (visor and cracks dark) with the anvil-altar broken; no seal, frame, contact or second claim.
- **Save:** campaign records gain `locks`; only fallen Keepers' locks can be listed, and records from before 3.7 load with none. NPC `Talk` takes a prebuilt conversation, function topics and a silent voice.
- **Proof** in `tools/altar-routes.mjs` (run by the verifier): the barred and practice arches, the choice and its cost, the save before the ritual, the uninterruptible 150 ticks, a reload mid-ritual, a failed save, paid-gate resume and retry, the claim's timing and save, a reload during the claim, the lock breaking once, the spent Keeper, and the record. The Wrath route waits out the claim, the Ring and the lock, then walks back to the spent Malakor.
- Captures `docs/reviews/m03/altar/r1/`–`r3/`; story capture stages in `tools/verification.js`. Independent critic: three rounds; round 3 cleared it for owner review. [Review](../docs/reviews/m03-altar.md)
- **Owner approval (2026-12-06):** 3.7 approved as reviewed, with the builder's choices (the arch barred in the story and open in practice, the altar at x 466, the locks on the Ring's rim, the claim and lock break also playing in practice, Malakor kneeling cold after the claim).

## 2026-12-06 · Milestone 3.8: forge, Armory and the first Confession

- **Cassian's forge** (`src/game/forge.js`, `src/game/forge-art.js`): once a Keeper has fallen, Open the forge offers his Remembrance's paired weapon or an Ember (+2 maximum Soul). Keeping is the default, a second confirmation names what is lost, and the spend is saved before the forging is seen; a failed save spends nothing. The forging lasts 170 ticks with the Vessel held: the link flies to the anvil, Cassian's hammer falls on three blows (sparks, a white star, a small shake), the link heats white, and the Chain-Whip (a glowing coil) or a Soul-violet Ember rises to the Vessel. Then Cassian has his word.
- **Armory equip** (`inventory.js`, `main.js`, `practice.css`): Enter on an owned weapon opens Slot I / Slot II / Cancel, starting on an empty slot. The equip is saved, and a failed save reverts it.
- **The Chain-Whip drawn:** the swing draws a chain with open and edge-on links, a hot hook and an arc smear. The lash runs a sagging chain out to a barbed hook, not a rake. Technique effects (the lash, the Oathblade's seal splinter) are now drawn.
- **Yseld's Tally** (`src/game/confessions.js`, `src/game/confession-art.js`): a carved saint in the Assayer's Loft; Up swings its face aside on a hinge and the page is saved at once, drawn out and read. The niche stays open after. The inventory reads it in full with its status and a note to show it to Sir Roland; presenting it is saved before his reply and is not offered again.
- **Text:** the quotation marks left in three of Roland's lines were removed; weapon names use straight apostrophes; the Remembrance is listed as The Fifth Link (Malakor's Remembrance).
- **Capture tool:** story stages reset the camera to the live player (it followed the one from before `begin()`). New flags for forge, saint, swing, lash, present and inventory stages.
- **Proof** in `tools/forge-routes.mjs` (run by the verifier): both forge choices persisted across a reload, no spend twice, a failed save, the held forging, Armory equip saved and swung, the saint saved as found and a failed save keeping it shut, the Tally read in the inventory, presented and persisted.
- Captures `docs/reviews/m03/forge/r1/`–`r3/`. Independent critic: three rounds. [Review](../docs/reviews/m03-forge.md)
- **Owner approval (2026-12-06):** 3.8 approved as reviewed, with the builder's choices (the forge story-only, three-row forge menus without Leave, the saint at x 416 in the Assayer's Loft, Roland's present topics first, the Ember drawn Soul-violet).

## 2026-12-07 · Milestone 3.9: cues and music

- **A voice for every cue** (`FOLEY` in `src/engine/audio.js`): 33 procedural voices for the Warden, the cart and drips, Malakor's tells and blows, the seal, reveal and fall, the anvil-altar, the shrine, the forge, the saint, presenting, the claim, the ritual and the lock break. No emitted cue falls through to the bare hiss. The phase-two sweep's retell now has its own cue (`malakor.js`). `hiss` takes an optional delay.
- **Recordings** (owner-approved FAL batch, about $1.28): 17 effects from ElevenLabs Sound Effects v3, two candidates each, picked by measurement. They are trimmed, faded, set to −16 LUFS and shipped as mono Opus; `RECORDED` gives each one's level and rate jitter, and each keeps its procedural fallback. Originals are in `refs/locked/audio/`, and provenance is in `assets/audio/README.md`.
- **The lock break sounds** (`altar.js` `LOCK_CUE`, `practice.js`): a creak, then the crack on the lock's snap.
- **Wing beds:** furnace (the Furnace Walk, the Offering Floor and the Cinder-Anvil) and quarry (the Slag Stairs and the Assayer's Loft), as 29 s seamless loops.
- **Malakor's theme** (ElevenLabs Music v2.5, one candidate): an 83 s seamless loop from his reveal until he falls, then a 4 s fade. It ends the hub layer. `main.js` sets the scene from the room and the revealed Keeper.
- **Proof** in `tools/cue-routes.mjs` (run by the verifier): every cue voiced; the recorded cues listed, shipped, with fallbacks and played at their levels; a bed in each wing room; the lock's crack timed and heard once; the theme's start, loop and fade; and the fight's cue schedule. All new files decode in Chrome. [Review](../docs/reviews/m03-cues.md)
- **Owner approval (2026-12-07):** 3.9 approved after listening.
- **Malakor's body box fitted to his drawing** (owner, 2026-12-07): the box that hurts and takes blows ran 13 px past his back, almost to his chain. It now reaches 20 px behind his centre and 24 in front, as drawn (`malakorBox`, `spec.box`). Kneeling and charging have their own measured reach. His 64 px footprint still moves him. Proved by `tools/malakor-extent.mjs` in the verifier.

## 2026-12-07 · Milestone 3.10: review package

- **The whole first boss in one story run** (`tools/campaign-routes.mjs`, run by the verifier): New Game from the title, the Ring to the West Walk, the Censer given at the Wrath altar, the wing with its teachers, Malakor fought to his knees, the claim, and back to the Ring as his lock breaks. That is 37 checkpoints, 190 s of play, no Ward lost. Continue from the title then reads the save back and finds it all kept.
- **`startFromTitle`** (`engine/storage.js`): New Game and Continue now start through one function, which `main.js` and the proof both call. New Game erases the old save, begins and saves. Checked in Chrome.
- `wrathRoute({ game })` runs the 3.4 route on a story save, and the hub driver checks worn Relics against the Vessel's own count.
- **Traces rerun** after the hitbox fix (`tools/malakor-traces.mjs`, `docs/reviews/m03/package/traces.json`). The win now takes 72 s with 26 hits and 1 stagger, and its hit count counts every hit landed. **The heaviest sequence was reprofiled:** CPU p95 1.8 ms, GPU p95 3.9 ms, 6 draw calls, no long frames. **42 scenes captured** in run order.
- The mid-ritual reload in `altar-routes.mjs` now happens while the ritual is still running. The fall's capture shows the anvil broken.
- One critic round: Pass after fixes, all fixed. [Package](../docs/reviews/m03-package.md)
- Awaiting the owner's review of Milestone 3.
- **Owner approval (2026-12-07):** Milestone 3 approved ("Approve Milestone 3"), covering 3.4 and 3.5, which had no approval of their own. The open nice-to-haves carry forward to a polish pass. Milestone 4 waits for the owner.

## 2026-12-07 · Milestone 4 started: the Great Door first

- The owner started Milestone 4, beginning with the Great Door level at the foot of the Abyssal lift, and supplied a concept (`refs/owner-concepts/great-door.webp`).
- Owner decisions:
  - the Ring is set across the seam of the Door's two leaves, its seven locks chaining them shut, with the Sin medallions above;
  - after each claim the lock breaks at the Door;
  - the lift reaches the Door from the start;
  - a few FAL studies come first.
- Build order with the 4.1 FAL estimate (≈ $0.20) in [M4-BUILD](../docs/design/M4-BUILD.md); WORLD updated. Nothing is spent yet.

## 2026-12-07 · Milestone 4.1 Door references

- Ran the owner-approved FAL batch: three Nano Banana Door studies and six FLUX.2 Flash Edit studies (four halls, two opened Doors), ≈ $0.20. Candidates and a contact sheet in `docs/reviews/m04/refs/`.
- An independent critic counted medallions and locks in each and picked the locks: door-a for the Ring, door-b for the leaves, door-c for the lit glow, hall-d for the hall layout, open-a for the opening. Locked in `refs/locked/` with notes. [Review](../docs/reviews/m04-references.md)
- Builder's choice for the owner: the Door hall is two screens wide, so the Door keeps the Ring's real size.
- The owner approved 4.1 (2026-12-07), with the Door hall two screens wide.

## 2026-12-07 · Milestone 4.2 The Great Door level

- **The Abyssal lift works from a New Game** (`lift.js`, `lift-art.js`). Up at the Undercroft's cage rides down to the new Door hall and back up:
  - 60 ticks to leave, 84 to arrive;
  - the gate drops and lifts, the frame fades, and the Vessel is held in the cage;
  - the cue `lift` sounds as it starts and `lift-stop` as it lands;
  - each arrival is a saved checkpoint.

  The cage has a domed roof and sinks into a riveted iron well in the quay.
- **The Door hall** (`door-hall`, 160×45, two screens; `door-grids.js`) has:
  - the lift landing;
  - a bridge with a pier;
  - a ruined arcade;
  - a walkable stair up to the dais;
  - candle stands;
  - a blind arcade on the dais face;
  - swag chains, banners and guardians.

  Its backdrop shows a broken aqueduct whose fall spills from the channel's lip as a tapered sheet (`sheetFall`).
- **The Great Door** (`door.js`, `door-art.js`) has two strapped leaves and the Ring across the seam with its seven sockets and seven locks.
  - Each intact lock is chained taut to a staple on the frame, and each broken one has its chain fallen in a heap.
  - The seven Sin medallions are in lock order and light when their Keeper falls.
  - All of it is drawn from the save, and practice reads the session's wins.
  - Up at the Door gives a plain account of it.
- **The verifier**:
  - `tools/door-routes.mjs` covers the lift from a New Game and seven Door save states (glyphs, locks, chains, sockets, lights and text);
  - the hub route rides down to the Door and back up (54 checkpoints, 10 doors).
- **Captures and critics:** capture scenes and the stage flags `keepers<n>`, `locks<n>`, `gates<n>` and `ride<n>` were added. Three critic rounds were run, and every Must is fixed. [Review](../docs/reviews/m04-door.md)
- **Shared code:** `ring-art.js` draws the Ring at any centre, the `waterfall` function gained the sheet mode, and the hanging moss and foreground strands stay off the Door's facade.
- **Owner fixes:**
  - The Door hall's far chapel, tree and rubble now stand on a rock bank that runs into the river, instead of floating over the mist.
  - The Reliquary Ring is taken out of the Narthex crossing and now appears only on the Great Door. The crossing's light check is updated to match.
  - One critic check: Pass.
- The owner approved 4.2 (2026-12-07).

## 2026-12-09 · Milestone 4.3 Moving the Ring

- **The Reliquary Ring now lives only on the Great Door.**
  - A claim now saves a checkpoint on the Door's dais and fades down to the Door hall instead of the crossing.
  - The Keeper's lock then breaks on the Door's Ring: it heats, cracks and snaps; its chain falls whole to the dais and heaps with a dust puff; the shackle springs open; and the halves fall away as hot debris.
  - The Vessel takes the lift home itself.
- **When a pending lock breaks.** It breaks only while the Vessel stands with the whole Door in view, never during a fade or inside the cage. A claim saved before 4.3 therefore breaks its lock the first time the Door is seen.
- **The Narthex crossing** has lost the Ring and its socket and lock lights. It is named Narthex Crossing, and its room id (`ring`) and the save format are unchanged.
- **The verifier**:
  - the altar, claim and Wrath-route proofs now end at the Door;
  - the campaign run rides home from the Door to the Narthex (41 checkpoints);
  - the new `oldSaveChecks` covers a Milestone 3 record and a claim saved before 4.3;
  - the Door states include the fallen-but-unbroken state.
- **Captures and critics:** the lock-break captures moved to the Door. Two critic rounds were run: Pass. [Review](../docs/reviews/m04-ring.md)
- The owner approved 4.3 (2026-12-09).

## 2026-12-09 · Milestone 4.4 The Door opening

- **With all seven locks broken, the Great Door opens** once the Vessel stands before it with the Door in view. The opening runs for 200 ticks and holds the Vessel still:
  - the seven medallions blaze, with rays;
  - the Ring cracks and splits at the seam, with light through the seam behind it;
  - the leaves swing in on their hinges, each carrying its half of the Ring, gems and sprung shackles included, on a lit iron arc;
  - the camera rumbles.
- **Beyond the leaves:** a dark indigo passage with receding vault ribs and steps runs to a sealed gate. Vespera's arena stays sealed for Milestone 5.
- **Sound:** two new procedural voices, `door-blaze` and `door-open`.
- **The save** gains `opened`. Older records load with it false, and an open Door with fewer than seven locks is rejected. A reload finds the Door open and never replays the opening. Up at the open Door gives a plain account.
- It was drawn from the locked open-a reference; no motion study was bought.
- **The verifier**: the new `openingChecks` covers the seven-lock save, the phase order, the hold, the sounds, the light budget, the save and reload, six locks staying shut, the seventh lock breaking first, practice, and the save validation. The Door-state proof reads the all-seven Door as open.
- **Captures and critics:** six captures (open-blaze, -split, -swing, -done, -read and -six). Three critic rounds were run. [Review](../docs/reviews/m04-open.md)
- The owner approved 4.4 (2026-12-09).

## 2026-12-09 · Milestone 4.5a Gilded Spire references

- The owner chose the Gilded Spire as the first of the six wings, and approved the reference batch (about $0.80).
- **The batch:** 28 studies, about $0.77.
  - 16 Nano Banana Edit images: Choir Sentinel, Bell Moth, Aurelia's turnaround and her tells.
  - 12 FLUX.2 Flash Edit images: Pilgrim Landing, Bell Shaft, Choir Landing and the Gilded Spire trial.
- **The picks:** an independent critic picked one study for every subject. The picks are locked in `refs/locked/` with their notes. [Review](../docs/reviews/m04-spire-references.md)
- **Owner decisions:** Aurelia's halo is a cracked white ring of light, and there is no round 2 for her tells.
- The owner approved 4.5a (2026-12-09).

## 2026-12-12 · Milestone 4.5b Gilded Spire rooms

- **Rooms:** Pilgrim Landing, Bell Shaft (foot and head), Choir Landing, Choir Archive and the belfry arena, entered by Pride's arch in the Choir Gallery. Grids come from `tools/spire-grids.mjs`; the art is `spire-art.js`, run through the quarry's painter, with new backdrop recipes.
- **Verifier:** `tools/spire-routes.mjs` replays the zero-Relic route both ways (54 checkpoints, 7 named wall climbs).
- **Tools:** the Undercroft's lift door is now in `hub-grids.mjs`. It had been edited by hand into the generated file.
- **Critics:** three rounds; round 3 passed with no open Must. Its two regressions were fixed afterwards (r4). [Review](../docs/reviews/m04-spire-rooms.md)
- **Aurelia:** GPT-6.2 Astra drafted her fight design from a written brief. Proposal only. [Review](../docs/reviews/m04-aurelia-design.md)
- The owner approved 4.5b (2026-12-12).

## 2026-12-12 · Milestone 4.5c Gilded Spire enemies

- **Enemies:** the Choir Sentinel (Choir Landing) and the Bell Moth (Bell Shaft head, west bay), in `spire-actors.js` and `spire-actors-art.js`, with procedural voices for their five cues.
- **Verifier:** the Spire route fells both with no Ward lost (56 checkpoints). `spireEnemies` replays placement, tells, answers, 180 vaults and 470 flights home.
- **Critics:** two rounds, every Must fixed. Fixed on the way: the Sentinel struck a Vessel vaulting it as it stood up, and the Moth could wedge under the bay ledge. [Review](../docs/reviews/m04-spire-teachers.md)
- The owner approved 4.5c (2026-12-12), and decided that Aurelia's fight must work with or without the Wings.

## 2026-12-12 · Milestone 4.5d Aurelia, second design draft

- The owner kept the highest voice. GPT-6.2 Astra wrote a second draft from [a new brief](../docs/design/briefs/aurelia-design-2.md). Design only; nothing is built.
- Replayed its climbs and her crossing in the belfry with the real player. Recommended with four corrections. [Review](../docs/reviews/m04-aurelia-design-2.md)
- The owner approved the design with the four corrections (2026-12-12). They are written into [AURELIA](../docs/design/AURELIA.md).

## 2026-12-12 · Milestone 4.5d Aurelia, stage 1 (not merged)

- GPT-6.2 Astra built her fight on `v2/astra-aurelia`, with stand-in art. The review found that trading blows won in 19 seconds; she now sings above a grounded blade. [Review](../docs/reviews/m04-aurelia-build-1.md)

## 2026-12-12 · Milestone 4.5d Aurelia, body and flight (not merged)

- The owner did not accept stage 1: shapes, bare hit boxes, gliding. On `v2/astra-aurelia` her flight now gathers speed, arcs and brakes, and she is drawn from her lock as a jointed figure. `capture.mjs --film` plays recorded inputs in the real game. Attack art is still stand-in. [Review](../docs/reviews/m04-aurelia-build-2.md)

## 2026-12-12 · Milestone 4.5d Aurelia, attacks (not merged)

- The owner approved her body and flight. On `v2/astra-aurelia` her five attacks, the claim and the phase change are drawn, and struck ledges and the roof beam shake. White invites; copper harms. The proofs hold every attack's drawn danger to its damage box.
- Tuning: the Dive falls later and faster (exponent 2 to 2.5, same duration) and faces the room on a ledge. Strikes jolt the frame by 2 to 5 px.
- Two critic rounds. [Review](../docs/reviews/m04-aurelia-build-3.md)

## 2026-12-12 · Milestone 4.5d Aurelia, length (not merged)

- The owner approved her attacks. Her health goes from 840 to 1080 (54 cuts), so a practised scripted clear takes 107 s instead of 82. The verifier now holds it to 100 to 115 s. [Review](../docs/reviews/m04-aurelia-build-3.md)

## 2026-12-12 · Milestone 4.5d Aurelia, merged

- The owner approved the merge. `v2/astra-aurelia` is now in `v2/metroidvania` (`c7fad49`); the full verifier passes on the merged code.

## 2026-12-12 · Milestone 4.5e the Gilded Spire's rewards

- Added Pride's Relic altar, Aurelia's claim and cold body, the Low Note, Ansel's Hymnal behind a saint in the Choir Archive, and the Seraphim's Wing-Blades (forging, two-beat strike, feather technique). `tools/pride-routes.mjs` proves them, with the second boss in one story run.
- Fixed for both bosses: leaving, dying or pressing R between a Keeper's kneel and the claim lost the victory. It now begins the claim.
- The inventory names the arch a Relic was given at. Two lines of Vespera's and one of Roland's are clearer. [Review](../docs/reviews/m04-spire-rewards.md)
- The owner approved 4.5e (2026-12-14).

## 2026-12-14 · Milestone 4.5f the Gilded Spire's sounds

- FAL batch approved by the owner: about $1.18 for Aurelia's theme, 11 effects (two takes each) and a Spire bed. Ten effects now play recordings over their procedural voices, the Hymn's held note loops from its tell until it ends, the Spire rooms have beds, and her theme replaces her drone once decoded.
- `tools/spire-cue-routes.mjs` proves it, with three whole fights. [Review](../docs/reviews/m04-spire-cues.md)
- The owner approved 4.5f (2026-12-14).

## 2026-12-14 · Milestone 4.5 the Gilded Spire, wing review

- Both bosses in one story run (`tools/spire-campaign.mjs`): New Game and Malakor, then Continue, the Wings at Pride's altar, the Spire, Aurelia, her claim and home, then Continue again. The Sentinel and the Moth now have the Warden's respawn replay.
- V1 Aurelia traced on the unchanged V1 source (`tools/trace-v1-aurelia.mjs`, recorded late) and V2 traced over three fights (`tools/aurelia-traces.mjs`). The profiler has an Aurelia scene; an unknown scene name had quietly measured the shaft.
- 45 captures, one critic round (pass after fixes). [Package](../docs/reviews/m04-spire-package.md)

## 2026-12-14 · Gilded Spire windows (owner's note)

- The coloured squares in every Spire window head are gone; traceried heads stand open to the sky (`spire-art.js`).
- The belfry's upper arches show far towers (`hub-backdrop.js`, spire-trial). One critic round, pass after fixes.
- The owner approved the Gilded Spire (2026-12-14).

## 2026-12-14 · Milestone 4.6 the Vault of Gilded Sorrow, plan

- The owner chose the Vault as the second wing. Steps 4.6a–f, the assay flue to the Quarry and the reference estimate (about $0.80) are in M4-BUILD.
- 4.6a: the owner approved the reference batch; 24 images (about $0.64), critic picks locked as `vault-*.png` and `midas-turn.png`. [Review](../docs/reviews/m04-vault-references.md)
- 4.6b: six Vault rooms (`vault-grids.mjs`, `vault-art.js`, Vault backdrops in `hub-backdrop.js`), Greed's arch in the East Walk as a paid gate, and the assay flue (passage 0-4) between the Counting Hall and the Assayer's Loft. The save gains `latches`: the Loft's hatch is barred in the story until the Vessel comes through from the Vault. `tools/vault-routes.mjs` proves the route both ways at zero Relics (46 checkpoints, 8 named climbs) and the latch. Three critic rounds; no open Must. [Review](../docs/reviews/m04-vault-rooms.md)
- The owner approved 4.6b (2026-12-14).
- 4.6c: the Brass Bailiff (Counting Hall) and the Coin Scarab (Hoard Descent landing).
  - Code: `vault-actors.js` (behaviour) and `vault-actors-art.js` (art).
  - Shield: actors can now carry a shield (`shield` in `actors.js`). Weapon strikes and techniques ring off it with the `shield` cue. The Chain-Whip pierces it, and arts and miracles pass it.
  - Harmless states: actors can now have states that do no contact damage (`harmless`).
  - Six new procedural cues.
  - Proofs: the route fells both enemies with no Ward lost, and `vaultEnemies` in `tools/vault-routes.mjs` replays each one.
  - Three critic rounds; no Must is open. [Review](../docs/reviews/m04-vault-teachers.md)
- The owner approved 4.6c (2026-12-15). From now on the branch is pushed to GitHub after every approved step and milestone.

## 2026-12-15 · Milestone 4.6d Midas-Vane, design

- The V1 baseline was traced before the port: `tools/trace-v1-midas.mjs` writes `docs/reviews/baselines/midas-v1.json`. [Notes](../docs/reviews/baselines/midas-v1.md)
- V2 design proposed in [MIDAS](../docs/design/MIDAS.md). It awaits the owner's approval.
- The owner approved the design (2026-12-16), with its three open choices as proposed.

## 2026-12-16 · Milestone 4.6d Midas-Vane, build

- `src/game/midas.js` (behaviour) and `src/game/midas-art.js` (art). The `midas` kind is in `actors.js`, and he is placed in the Hoard Chamber.
- Moves: Ledger Slam, Weighing, Audit, Collection and Back Tally. Phase two, "Insolvent", adds Dividend.
- Coins: struck coins lie harmless until the Collection calls them home, and the count kneel grows by 4 ticks a coin.
- Tuning: 800 HP, changed from the approved 720 so a practised clear reaches the 95–110 s target (mean 95.5 s).
- Kneels: he rises from every kneel over 12 ticks and is harmless while he does. Kinematic actors now honour `harmless` too.
- Sound: 17 procedural `midas-*` cues.
- Proofs: `tools/midas-routes.mjs` (`midasChecks`), run in the verifier. The Vault route fights him to his kneel.
- Captures: 19 `midas-*` capture scenes.
- Three critic rounds. Round 3's Must is fixed and proved, but not seen by a critic. [Review](../docs/reviews/m04-midas.md)
- The owner approved 4.6d (2026-12-16), with HP 800.

## 2026-12-16 · Milestone 4.6e the Vault's rewards

- The owner started 4.6e.
- Greed's Relic altar sits on the East Walk statue tier, west of the arch (`rooms.js`). It has a crown sigil, and the same crown is on the keystone (`greed-art.js`, `altar-art.js`, `hub-art.js`). The chain drawing is mirrored for an altar west of its arch.
- Greed's arch was moved from x 920 to 924, onto its door. Before, a stair door was drawn over the trial arch and hid its bars (a 4.6b fault).
- Midas-Vane's claim (`claim: true`): his Greed leaves him as coins, and his gold dulls to ash as it is drawn out (`midas-art.js`). The Bent Penny then rises to the Vessel, and his lock breaks at the Great Door.
- Odile's Ledger (C5) is behind a saint on the Ledger Room's reading loft.
- The Aureate Chakram is forged from the penny (`forge-art.js`).
  - In the hand it is a swept gilt ring (`chakramStrike` in `vessel-rig.js`).
  - Thrown, it flies out and back (`greybox-art.js`).
- Every Remembrance now takes "the" in Cassian's lines.
- The Vault route goes through his claim and the Door, then walks the chamber past him spent.
- `tools/greed-routes.mjs` (in the verifier) checks the altar, seven claim endings, the Ledger, the forge, the chakram and the third boss in one story run.
- Two critic rounds; no Must. [Review](../docs/reviews/m04-vault-rewards.md)
- The owner approved 4.6e (2026-12-16).

## 2026-12-16 · Milestone 4.6f the Vault's sounds

- The owner started 4.6f and approved its FAL batch (about $1.21 estimated, about $1.19 spent).
- Midas-Vane's theme (`music-midas`, 86 s loop) plays from his reveal until he falls; his fight had no music before.
- Thirteen recorded effects, each keeping its procedural voice as the fallback:
  - his Ledger Slam, Weighing, Audit stamp, Collection and Dividend;
  - his burst, stagger and fall;
  - his coin and his chamber's seal;
  - the Bailiff's flail and shield;
  - the Scarab's roll.
- His seal and fall are his own cues now (`midas-seal`, `midas-defeat`), in place of the shared ones.
- A Vault bed (`bed-vault`) in all six Vault rooms, lower in the Hoard Chamber under his theme.
- `tools/vault-cue-routes.mjs` (in the verifier) checks the beds, the theme, and two whole fights' cues in order.
- Prompts, picks and processing are in `assets/audio/README.md`; the chosen originals are in `refs/locked/audio/`. [Review](../docs/reviews/m04-vault-cues.md)
- The owner approved 4.6f (2026-12-16).

## 2026-12-16 · 4.6 Vault of Gilded Sorrow, wing review

- `tools/vault-campaign.mjs` (in the verifier):
  - `vaultCampaign` plays three bosses in one story run: New Game and Malakor, Continue and Aurelia, then Continue, the Crown at Greed's altar, the Vault, Midas-Vane, his claim and the lift home. Continue reads all three back. 38 checkpoints, 21 wall jumps and 164 s for the Vault part, with no Ward lost.
  - `vaultRespawn` checks that the Bailiff and the Scarab stay down through doors and come back on a rest at the Balance Bridge shrine or on a death.
- `spireCampaign({ keep: true })` now hands back its disk and title screen. Its checks are unchanged.
- `tools/midas-traces.mjs` traces Midas-Vane's move windows across four whole fights into `docs/reviews/m04/vault/package/traces.json`.
- The profiler gained two Midas-Vane scenes, `midas` (Dividend) and `midas-collect` (a Collection), each with sixteen coins on the floor. Dividend is the heavier: CPU p95 1.7 ms, GPU p95 4.7 ms on an RTX 4070 Ti.
- 46 package captures. [Package](../docs/reviews/m04-vault-package.md)
- The owner approved the Vault of Gilded Sorrow (2026-12-16).

## 2026-12-16 · 4.7a Clockwork Cloister references

- 20 studies (about $0.48, as approved): the Clockwork Custodian and Obediah's turnaround (Nano Banana Edit, 8), and Sundial Court, the Counterweight Stair, the Sleeping Gallery and the Dormitory (FLUX.2 Flash Edit, 12). Obediah's tell poses wait for 4.7d.
- An independent critic picked one per subject; they are locked in `refs/locked/` (`cloister-*.png`, `obediah-turn.png`) with lock notes. [Review](../docs/reviews/m04-cloister-references.md)
- The owner approved 4.7a (2026-12-16).

## 2026-12-17 · 4.7b Clockwork Cloister rooms and the rope walk

- Six rooms drawn in code from the locked Cloister studies (`src/game/cloister-art.js`, grids from `tools/cloister-grids.mjs`): Sundial Court, the Counterweight Stair (foot and head, stacked), the Sleeping Gallery, the Keeper's Workshop and the Dormitory, with layered backdrops (clock towers, aqueducts, soft falls, trees) in `hub-backdrop.js`.
- Sloth's arch on the Undercroft quay is now a door into Sundial Court, a paid gate (wing 3) with a gear keystone.
- The rope walk (passage 1-3) joins the Counterweight tower's top (532, 96) to the Pilgrims' buttress in the Spire (620, 176). It is latched from the Cloister: in the story the Spire's gate is barred (boarded, barred and chained) until the Vessel first comes across, saved at once. The span is drawn side-on in the backdrop; only its ties stay at the gates.
- Layout: the counterweight wall is climbed on both faces; the Dormitory's ledges were lowered from 216 to 232 (96 px took 20 kicks off a lone wall; 80 px takes one, as the belfry's corbels); a stone flight was added to the stair's foot up to a weights' landing (256).
- `tools/cloister-routes.mjs`: the route both ways at zero Relics (63 checkpoints, 21 kicks, 9 named climbs, no Ward lost), door/edge and landing checks, and the latch proof. Hooked into the verifier, with 15 capture scenes.
- Three critic rounds. [Review](../docs/reviews/m04-cloister-rooms.md)
- The owner approved 4.7b (2026-12-17).

## 2026-12-17 · 4.7c Clockwork Cloister enemies

- **The Clockwork Custodian** (`custodian`, `src/game/cloister-actors.js` and `cloister-actors-art.js`) walks Sundial Court at x 452–652 with a clockwork gait (8 ticks walking, 14 still).
  - It winds for 48 ticks, then swings its bronze bell-weight over its head. The weight lands 28 px past its front and skids out to 76, the hurt box following the bell.
  - The chain lies slack for 40 ticks, the last 10 a warning (taut chain, ratchet, glint). The drag home (28 ticks) hurts from its 5th tick, in front of its body only. Cooldown 24. 5 hits.
  - Tuning over the rounds: hp 80 → 100; slack 64 → 54 → 40; cooldown 34 → 24; rewind 18 → 28.
- **The Bell Moth** returns unchanged under the Counterweight Stair head's alcove (x 8–226), the same bay as in the Spire.
- Procedural voices: `custodian-tell`, `-swing`, `-land`, `-rewind`.
- `cloisterEnemies()` and `cloisterMoves()` are in `tools/cloister-routes.mjs`, and the route now fells the Custodian twice and the Moth once without a Ward lost (66 checkpoints). There are 11 capture scenes. [Review](../docs/reviews/m04-cloister-teachers.md)
- The owner approved 4.7c (2026-12-17).

## 2026-12-17 · 4.7d Obediah: V1 baseline and proposed design

- `tools/trace-v1-obediah.mjs` traces the unchanged V1 boss into `docs/reviews/baselines/obediah-v1.json`, with notes. [Baseline](../docs/reviews/baselines/obediah-v1.md)
- His proposed design is in [OBEDIAH](../docs/design/OBEDIAH.md). It awaits the owner.
- The owner approved Obediah's design (2026-12-17): the clock tightens while he goes unhit, the 5-hit stagger is kept alongside the sleep, and the pendulum is lowered in phase two.

## 2026-12-17 · 4.7d Obediah built

- **Obediah** is fought in the Dormitory. The fight is in `src/game/obediah.js`, the drawing in `obediah-art.js` (from the lock), and he has 19 procedural voices.
  - His clock is the Great Pendulum. Every move starts on a beat. Left unhit, the clock tightens; every blow slows it; run down to 72, he sleeps standing.
  - Phase one: the Key Sweep, the Counterweight and the Hour Hand.
  - Phase two: the pendulum is lowered to sweep the floor, and he adds the Stopped Hour.
  - The 5-hit stagger is kept alongside the sleep.
  - The Dormitory's pendulum and clock face now run on his clock.
  - His claim is left for 4.7e. [Review](../docs/reviews/m04-obediah.md)
- **Tuning away from the approved design:**
  - **HP** is 1140, up from 760, so a practised clear takes 102.8 s (80–119.2).
  - **The phase-two tempo floor** is 48, up from 36, so a full jump fits inside a beat under the lowered bob.
  - **In phase two he keeps out of x 150–490** and follows the Vessel's side.
  - **Recoveries** never drop below 24 ticks.
  - **The Hour Hand's lock** is 18 ticks, up from 14.
- **Proof:** `tools/obediah-routes.mjs` covers:
  - the clock;
  - avoidance in both phases;
  - 210 spot answers;
  - the crossing;
  - rising;
  - the zero-Relic win;
  - the pace.

  The Cloister route now fights him with no Ward lost.
- **Critic rounds:** three. No Must is open. Round 3's two Shoulds are fixed but not seen by a critic.
- The owner approved 4.7d (2026-12-17), HP 1140 included.

## 2026-12-17 · 4.7e the Cloister's rewards built

- **Sloth's altar** stands on the Undercroft quay at x 788, carved with the Door's hourglass.
- **Sloth's arch** moved from x 752 to 756, onto its door. The 4 px gap had let a plain stair door be drawn over it, a 4.7b fault.
- **Obediah's claim:** his Sloth leaves him as indigo sand and his brass greys. The Quiet Clapper (`sloth-art.js`) lifts from his hands in a fitted halo kept 24 px clear of the pendulum's rod. Then his lock breaks at the Door, and he lies spent with the clock stopped.
- **Obediah's Last Drawing** (C4) is behind a saint on the Keeper's Workshop floor at x 204.
- **The Sanctuary Bell-Staff** is forged from the clapper. It has a swing drawing (`staffStrike`), a ground chime drawn as a ghost bell, and a forge drawing.
- **Proof:** `tools/sloth-routes.mjs` covers the altar, the claim from 7 endings, the drawing, the forge, the staff, and one story run (43 checkpoints, 163 s, no Ward lost). The Cloister route now runs through the claim. [Review](../docs/reviews/m04-cloister-rewards.md)
- **Critic rounds:** three. No Must is open, and round 3's fixes have not been seen by a critic.
- The owner approved 4.7e (2026-12-17).

## 2026-12-17 · Milestone 4.7f the Cloister's sounds

- The owner started 4.7f and approved its FAL batch (about $1.22 estimated, about $1.20 spent).
- Obediah's theme (`music-obediah`, 78 s loop) plays from his reveal until he falls; his fight had no music before.
- Thirteen recorded effects, each keeping its procedural voice as the fallback:
  - his Key Sweep, the counterweight's drop and landing, the Hour Hand and the Stopped Hour's release;
  - the pendulum lowering, his stagger, his sleep and waking, and his fall;
  - his Dormitory's seal;
  - the Custodian's chain swing and its weight's landing.
- His tick and tock, his tells, the counterweight's warning and the Custodian's tell and rewind stay procedural.
- A Cloister bed (`bed-cloister`) in all six Cloister rooms, lower in the Dormitory under his theme.
- `tools/cloister-cue-routes.mjs` (in the verifier) checks the beds, the theme, two whole fights and two avoidance runs, with their cues in order, and the Custodian's swing.
- Prompts, picks and processing are in `assets/audio/README.md`; the chosen originals are in `refs/locked/audio/`. [Review](../docs/reviews/m04-cloister-cues.md)
- The owner approved 4.7f (2026-12-17).

## 2026-12-17 · Milestone 4.7 the Cloister's wing review

- `tools/cloister-campaign.mjs` (in the verifier) plays on from the Vault's story run on the same save: the Aegis given, the Cloister, Obediah, his claim and the lift home, with no Ward lost. It also proves how the Custodian and the Bell Moth respawn.
- Both story runs now check for full Wards at the altar and on reaching the Ring; before, a Ward lost on the way between them went unseen.
- `tools/obediah-traces.mjs` traces four whole fights. Two phase-two sequences profiled at 2.6 ms CPU and up to 3.3 ms GPU (p95, RTX 4070 Ti).
- Capture tool fix: a boss felled in one stage no longer stays down in later stages.
- One critic round; every Must and Should is fixed, and no critic has seen the fixes. No game code, tuning or art changed. [Package](../docs/reviews/m04-cloister-package.md)
- The owner approved the wing review (2026-12-17).

## 2026-12-17 · Milestone 4.8 the Mirror-Spire Gardens

- The owner chose the Mirror-Spire Gardens (Syrinx, Envy) as the fourth wing. Its steps and the FAL estimate for its reference studies (24 images, about $0.64) are in [M4-BUILD](../docs/design/M4-BUILD.md).
- The owner approved the batch (2026-12-17). It ran after the FAL balance was refilled, for about $0.64.
- An independent critic picked a study for each of the seven subjects; they are locked in `refs/locked/`. [Review](../docs/reviews/m04-gardens-references.md)
- The owner approved 4.8a (2026-12-18).
- 4.8b: built the seven Gardens rooms, Envy's arch in the Choir Gallery, and the silvered corridor (passage 5-5), latched from the corridor's side. [Review](../docs/reviews/m04-gardens-rooms.md)
- True mirrors reflect the Vessel. The likeness stands 12 px to the side with more glass and slides across at 3 px a tick when he passes the middle (by 3 px, so it never flickers). The false mirror never reflects him.
- Tuned while proving it: the Shattered Hall's ledges stand 80 px up (one kick; the east one took 20 kicks before), and the corridor's narrowest mirror is 32 px wide, not 28.
- The Gardens' falls have their own renderer (`veilFall`). Other wings' falls are unchanged.
- `capture.mjs` gained 20 `gardens-*` scenes and the `gardens` and `gardens-hall` profile scenes.
- The owner approved 4.8b (2026-12-18).
- The owner approved 4.8c (2026-12-18), the early Moth kill included.
- The owner approved Syrinx's design (2026-12-18), with its three proposed choices.
- 4.8d: traced V1 Syrinx ([baseline](../docs/reviews/baselines/syrinx-v1.md)) and proposed her V2 design ([SYRINX](../docs/design/SYRINX.md)). No game code changed.
- 4.8c: added the Glass Sentry (Pale Terrace) and the Mirror Moth (Mirror Court's alcove). [Review](../docs/reviews/m04-gardens-teachers.md)
- A kind may now have a `helm`: a pogo on a guarded head bounces and does no harm. Only the Glass Sentry has one.
- Tuned while proving them: the Sentry's recovery is 50 ticks (46 left too little time to strike after a full jump; 54 let one exchange win the fight), its cooldown 36, not 24, and it takes 45 ticks of footwork before its first thrust.
- The Gardens profile scenes now pace open floor (Mirror Court's had paced into the fountain), and 4.8b's figures were measured again. New profile scenes: `gardens-moth` and `gardens-sentry`.
- 4.8d: built Syrinx in the Shattered Hall, with her reflections, Every Mirror at Once, Through the Glass and the end scene. [Review](../docs/reviews/m04-syrinx.md)
- Tuned from her design: HP 940, not 1000 (a practised clear averaged 112 s); Silver Thrust from 34 to 190 px, not 50 to 170; no echo where a lunge leaves it no ground.
- Added while proving her: the slip (a Vessel riding her head won in about 31 s), a whole new glint for any reflection let go from a hold, and a slide clear of the lip before she drops from a ledge.
- `capture.mjs` gained 30 `syrinx-*` scenes and the `syrinx` profile scene. The Gardens route now fights her.
- The owner approved 4.8d (2026-12-18): Syrinx as built, with the slip, HP 940 and the slower never-breaking fight.
- 4.8e: built the Gardens' rewards: Envy's altar, Syrinx's claim, her Confession behind the false mirror, and the Mirage Twin-Spear, with its shadow drawn for the first time. [Review](../docs/reviews/m04-gardens-rewards.md)
- Moved to make room: the lantern post on Envy's tier (x 796 to 696) and the cracked mirror in Behind the Glass (now on its west wall, smaller).
- Spent, Syrinx is duller than in 4.8d, and so is her image in the last glass.
- `capture.mjs` gained the `envy-*` and `spear-*` scenes and two claim profiles (`envy-claim`, `sloth-claim`); a profile now says where each slow frame fell. The Gardens route runs through her claim.
- Found, not fixed: one frame of 42 to 85 ms as a Remembrance's title first appears, in Obediah's claim as well as Syrinx's.
- The owner approved 4.8e (2026-12-18): Envy's rewards as built.
- 4.8f: the Gardens' sounds and Syrinx's theme, from the approved FAL batch (about $1.18): twelve effects, a bed in all seven rooms, and a theme in two parts that lifts as the great mirror bursts. [Review](../docs/reviews/m04-gardens-cues.md)
- `setScene` takes `boss:<id>:lift` for a Keeper whose theme has a second part (`MUSIC_BOSS.<id>.lift`).
- The owner approved 4.8f (2026-12-18): the Gardens' sounds and Syrinx's theme as built.
- The Gardens wing review (4.8): a five-boss story run, respawn checks, Syrinx's move traces, two profiles and 101 captures. [Review](../docs/reviews/m04-gardens-package.md)
- Fixed in the test routes: crossing from the Choir Gallery's second pier stub to the bridge slid off the stub and drowned once, unseen. The hub route now checks that only its deliberate fall drowns. The room is unchanged.
- `capture.mjs` gained the `syrinx-burst` profile.
- The owner approved the Gardens wing review and started the Ruby Sanctum (4.9). Its plan and the 4.9a estimate are in [M4-BUILD](../docs/design/M4-BUILD.md).
- 4.9a: 24 Ruby Sanctum reference studies made, about $0.64; the Wax Penitent job failed once and was retried with the owner's approval. A critic's picks are locked. [Review](../docs/reviews/m04-sanctum-references.md)
- 4.9b: the Ruby Sanctum's six rooms built, with Lust's arch in the East Walk as their way in (barred in the story until 4.9e). Three critic rounds. [Review](../docs/reviews/m04-sanctum-rooms.md)
- The linen cartway (passage 2-6) is left out until the Osseous Maw is built.
- Test routes: `wallClimb` stops kicking once the Vessel is level with its target, in every wing. The Sanctum's route also checks for 24 px of headroom.
- `hub-backdrop.js` gained `bluff`, an uneven hill or cliff top. Rooms can list low ways kept clear of drips (`dripless`).
- The owner approved 4.9b (2026-12-19).
- 4.9c: the Wax Penitent (Votive Aisle) and the Censer Moth (Candle Tiers) built. [Review](../docs/reviews/m04-sanctum-teachers.md)
- 4.9c tuning after critics: the Penitent's wax turns blows once it has heard, each turned blow leaves 20 ticks of tell (first 16), its falling hand hurts in the air, and its hand is stuck 44 ticks, not 56. The Moth hovers 28 px higher and turns blows while it hauls.
- The owner approved 4.9c (2026-12-19).
- 4.9d: V1 Ignis traced (`tools/trace-v1-ignis.mjs`) and her V2 design proposed. [Design](../docs/design/IGNIS.md)
- The owner approved Ignis's design (2026-12-19).
- 4.9d: built Ignis in the Heart-Forge, with her two bells, the Hush, the great heart's opening and the last wick. [Review](../docs/reviews/m04-ignis.md)
- Tuned from her design: HP 1260, not 940; the Long Light from any distance, not from 90 px; the weeping 110 ticks, not 80; one stagger in 15 seconds; blows turned as the Hush falls and breaks.
- Added while proving her: the outcry. Three blows heard at arm's length inside two seconds and she throws the Vessel back, harmlessly. Standing beside her and cutting had won in 26 s.
- A room's art may now have a `mood` that changes its ambient light and fog while a Keeper fights (`quarry-art.js`). Only the Heart-Forge uses it.
- `capture.mjs` gained 27 `ignis-*` scenes and the `ignis` and `ignis-open` profiles. The Sanctum route now fights her.
- The owner approved 4.9d (2026-12-19): Ignis as built, the outcry and HP 1260 included.
- 4.9e: Lust's altar, Ignis's claim, Perrin's Last Watch and the Cinder-Thorn Scythe built. [Review](../docs/reviews/m04-sanctum-rewards.md)
- Fixed in shared code: the game froze for good when a weapon had a tick that strikes nothing while a shield was raised in the room (the Twin-Spear, the Wing-Blades and the Scythe). `player.js` now skips those ticks.
- Fixed in shared code: upward strikes while facing left hit on the mirrored side of their picture. `directedStrike` now mirrors them. No damage or reach changed.
- Changed from approved looks: Ignis keeps her colour until her claim drains it; every Keeper's last line sits 9 px lower; an altar's ritual beam stops under a platform hung over it.
- `capture.mjs` gained 39 `lust-*` and `scythe-*` scenes and the `lust-claim` profile. The Sanctum route now goes through her claim and back.
- The owner approved 4.9e (2026-12-19), the changes to approved looks and weapons included.
- 4.9f: the Ruby Sanctum's sounds and Ignis's theme built: two loops, twelve recorded effects and a bed in six rooms. [Review](../docs/reviews/m04-sanctum-cues.md)
- A Keeper's theme can now fall silent inside a fight (`boss:<id>:hush` in `audio.js`). Only Ignis's Hush uses it.
- The owner approved 4.9f (2026-12-19).
- The Ruby Sanctum wing review (4.9): a six-boss story run, respawn checks, Ignis's move traces, two profiles and 100 captures. [Review](../docs/reviews/m04-sanctum-package.md)
- The Wax Penitent's raised hand now shuts into a fist in the 4 ticks it grabs at a pogo on its hood. Drawing only; nothing that hurts changed.
- The owner approved the Sanctum wing review (2026-12-19) and started the Osseous Maw (4.10), the last wing. Its plan and the 4.10a estimate are in [M4-BUILD](../docs/design/M4-BUILD.md).
- 4.10a: 24 Osseous Maw reference studies made, about $0.64, with the owner's approval. A critic's picks are locked. [Review](../docs/reviews/m04-maw-references.md)
- The owner approved 4.10a (2026-12-20).
- 4.10b: the Osseous Maw's six rooms built, with Gluttony's keystone. [Review](../docs/reviews/m04-maw-rooms.md)
- New device: the cistern's lever (Up). It locks the Vessel for 44 ticks, empties the cistern in about 209, once, and is saved in a new `levers` field. Older saves load with it empty.
- The linen cartway (passage 2-6) built at both ends. The Candle Tiers' high bracket gained a dock for it. Gluttony's arch moved from x 520 to 524.
- **Fixed: a save fault.** A passage could lead into a wing whose arch was unpaid; felling its Keeper then made every save fail. Passages 0-4, 1-3 and 2-6 now stay barred until both wings' arches are paid.
- `capture.mjs` gained 24 `maw-*` scenes and the `maw` and `maw-drain` profiles; hub stages take `dry` and `pull<n>`.
- The owner approved 4.10b (2026-12-20), the passage rule included.
- 4.10c: the Rib Crawler (Rib Walk) and the Cistern Leech (the drained channel under Cistern Steps) built. [Review](../docs/reviews/m04-maw-teachers.md)
- 4.10c tuning after critics: the Crawler opens at 20 px, not 26, and is stuck 50 ticks, not 58. The Leech has 80 HP, not 60, turns blows while it stands, lies spent 48 ticks, not 56, and stands after being crowded for 40 ticks.
- `capture.mjs` gained 16 scenes (`maw-crawler-*`, `maw-leech-*`) and the `maw-crawler` and `maw-leech` profiles; hub stages take `cut`.
- The owner approved 4.10c (2026-12-20).
- 4.10d: V1 Vorag traced (`tools/trace-v1-vorag.mjs`) and his V2 design proposed. [Design](../docs/design/VORAG.md)
- The owner approved Vorag's design (2026-12-20), with four pose studies on FAL (about $0.16).
- 4.10d: built Vorag in the Gullet-Vault, with the Long Bite, the tide, the Great Draught and the dry hall. [Review](../docs/reviews/m04-vorag.md)
- Tuned from his design after critics: HP 1340, not 1000; a stranding of 1.2 ticks per px of reach less 20, not 40 plus half; the Retch no longer replaces far Bites; more moves and shorter openings in the pool.
- Added while proving him: the thick hide. Blows do half while he is risen or swimming. Cutting through his tells at the water had won as fast as a long bait.
- Shared code: `Player.hit` reads `hide`, `strikeTarget` reads a second hurt box `head`, and a dulled blow plays `thud`. Only Vorag sets them.
- `capture.mjs` gained 32 `vorag-*` scenes and the `vorag` and `vorag-draught` profiles. The Maw route now fights him. `tools/vorag-traces.mjs` writes his move windows.
- **Fixed in the profiler:** a scene missing from its list measured the empty test shaft and looked fast. An unknown scene is now an error. The earlier wing and Keeper profiles checked (all drew lit rooms) were not affected.
- The owner approved 4.10d (2026-12-21), the thick hide and HP 1340 included, except his appearance. Options for a new look come next.
- 4.10d: the owner picked look A for Vorag, with stone crosses among the tomb lids. His body is redrawn in `vorag-sculpt.js`; the fight is unchanged. [Review](../docs/reviews/m04-vorag.md#the-new-look-2026-12-21)
- Plan: 4.11, the Keepers' second look, added at the owner's request, after the Maw wing review and before Milestone 5. [M4-BUILD](../docs/design/M4-BUILD.md)
- The owner approved Vorag's new look (2026-12-21).
- 4.10e: built Gluttony's altar, Vorag's claim (four gulps, then the Supper Token), Brann's Count at the Low Channel's dry end, and the Lamprey Greatsword. [Review](../docs/reviews/m04-maw-rewards.md)
- **Tuning (4.10e):** the Greatsword's bite no longer gives a Ward each time, as in V1. Nine landed blows fill its groove; a bite then gives one Ward. Being struck or passing a door empties it. A seven-second wait was tried first and dropped. Damage, reach, speed and Soul are V1's.
- **Shared (4.10e):** the Sin's light on the Vessel fades over ten ticks at the end of every claim.
- **Open, for the Maw wing review:** the Greatsword with Focus wins 38, 38 and 30 of 40 careless fights against Obediah, Midas and Ignis; claims cost more CPU than the 4 ms budget on a slow reading.
- The owner approved 4.10e (2026-12-21), the nine-blow rule included, and the 4.10f sound batch (about $1.24).
- 4.10f: built the Osseous Maw's sounds: Vorag's theme (lifting as the tide comes in), sixteen recorded effects and a bed in six rooms. The cistern's lever, the Greatsword's filled groove and the Ward its bite gives back are now heard. [Review](../docs/reviews/m04-maw-cues.md)
- **Shared (4.10f):** a Keeper's theme can take the room's bed into its silence (`still` in `MUSIC_BOSS`). Only Vorag's does.
- The owner approved 4.10f (2026-12-21) and the start of the Maw wing review.
- 4.10, the Maw wing review: `tools/maw-campaign.mjs` plays all seven Keepers in one story run, to the seventh lock breaking and the Great Door opening after real victories; `mawRespawn` proves the wing's respawns and its lever. [Review](../docs/reviews/m04-maw-package.md)
- **Fixed, shared (wing review):** the Aegis's parry turned only the first tick of a blow, and the next tick hurt, against all twelve foes with a blockable blow (V1 has the same fault). A parry now turns the whole blow, and blockable blows from the side faced, for up to 18 ticks (`PARRY_TICKS`). `tools/parry-routes.mjs` proves it.
- **Performance (wing review):** the Great Door's leaves and the Ring's iron on it are drawn once and replayed while the Door is shut or open (`cacheOrdered`), with identical pixels. The claim banner's lettering is laid out at page load, which removes the one slow frame in every claim. The profiler reports each room of a run apart.
- **Measured, not changed:** careless play with Focus wins with most weapons, not only the Greatsword; the Twin-Spear wins most. Left for the owner.
- The owner approved the Maw wing review (2026-12-21), the parry fix included, and the start of 4.11.
- 4.11: audited the six earlier Keepers against their locks and Vorag. Proposed: redraw Obediah, Midas-Vane and Malakor, touch up Syrinx and Ignis, leave Aurelia. No game change. [Review](../docs/reviews/m04-keepers-audit.md)
- The owner approved the Keepers' audit, its list and its order (2026-12-21).
- 4.11: drew four looks for Obediah as options, in scratch copies. No game change. [Options](../docs/reviews/m04-keeper-obediah.md)
- The owner picked look B, the Long Case, for Obediah (2026-12-21).
- 4.11: Obediah redrawn as the Long Case in every pose (`obediah-sculpt.js`, `obediah-art.js`), on a shared sculpting kit (`keeper-clay.js`); a check of every drawn tick (`obediahDrawn`) and a film-strip tool (`obediah-strips.mjs`). Moves and timings unchanged. [Review](../docs/reviews/m04-keeper-obediah.md)
- The owner approved Obediah's new look (2026-12-21).
- 4.11: drew four looks for Midas-Vane as options, in scratch copies. No game change. [Options](../docs/reviews/m04-keeper-midas.md)
- The owner picked look D, the Treasurer, for Midas-Vane, with the arms to be fixed: they seemed to come out of his chest (2026-12-21).
- 4.11: Midas-Vane redrawn as the Treasurer in every pose (`midas-sculpt.js`, `midas-art.js`), his arms leaving from the edges of him and not his chest; a check of every drawn tick (`midasDrawn`) and film strips (`midas-strips.mjs`, on a shared `film-strip.mjs`). Moves and timings unchanged. [Review](../docs/reviews/m04-keeper-midas.md)
- **Performance (4.11):** `keeper-clay.js` shades and lays down only the box a figure fills, with identical rects for Obediah and Midas-Vane.
- The owner approved Midas-Vane's new look (2026-12-22).
- 4.11: drew four looks for Malakor as options, in scratch copies. No game change. [Options](../docs/reviews/m04-keeper-malakor.md)
- The owner picked a mix for Malakor (2026-12-22): the Executioner (A) with the Headsman's red hood (C), opening into the Furnace (B) in phase two.
- 4.11: Malakor redrawn in every pose (`malakor-sculpt.js`, `malakor-art.js`): the Executioner in a red hood, opening into a furnace in phase two; a check of every drawn tick (`malakor-drawn.mjs`) and film strips (`malakor-strips.mjs`). Moves and timings unchanged. [Review](../docs/reviews/m04-keeper-malakor.md)
- The owner approved Malakor's new look (2026-12-22).
- 4.11: Syrinx touched up (`syrinx-sculpt.js`, `syrinx-art.js`): light on her body, spiked shards, a torn cape; the same poses, moves and timings. A check of every drawn tick (`syrinx-drawn.mjs`) and film strips (`syrinx-strips.mjs`). [Review](../docs/reviews/m04-keeper-syrinx.md)
- The owner approved Syrinx's touch-up (2026-12-22).
- 4.11: Ignis touched up (`ignis-art.js`): a new face, blindfold and heart censers; the same poses, moves and timings. [Review](../docs/reviews/m04-keeper-ignis.md)
- The owner approved Ignis's touch-up (2026-12-22), closing 4.11 and Milestone 4. Milestone 5 started.
- 5.0: traced V1 Vespera (`trace-v1-vespera.mjs`, [baseline](../docs/reviews/baselines/vespera-v1.md)) and proposed Milestone 5's build order ([M5-BUILD](../docs/design/M5-BUILD.md)). No game change.
- 5.1: Roland's countersignature is said after the seventh page (`confessions.js`). By the owner's pick (2026-12-22), Focus waits 90 ticks after a blow (`FOCUS`, `player.js`), and the Twin-Spear's power goes from 1.05 to 0.80 and its shadow from 0.65 to 0.35 (`armory.js`). Focus works in the air too, once until landing (owner, 2026-12-22), with its own pose. Tried and dropped: losing Soul with each Ward, and 6 Soul a Greatsword blow. The check that the Greatsword's bite wins no more than careless Focus is gone; its fixed limit stays. New: `tools/balance.mjs`, `?weapon=0-7` in practice, and a verifier that shares its sections over worker threads. [Review](../docs/reviews/m05-balance.md)
- The owner approved 5.1 (2026-12-22). A weapon review is planned as 5.4b. 5.2 started.
- 5.2: Vespera's design proposed ([VESPERA](../docs/design/VESPERA.md)). No game change.
- The owner approved Vespera's design (2026-12-22). Changed: she dies if she is beaten and not freed ([VESPERA](../docs/design/VESPERA.md), [STORY](../docs/design/STORY.md)).
- 5.3: ten reference images made for Vespera, her hall and the passage ([references](../docs/reviews/m05-vespera-references.md)). Her last line rewritten at the owner's request ([VESPERA](../docs/design/VESPERA.md)).
- 5.3: Hall C and Passage C locked (owner). Vespera is now bright white and gold with blonde hair and a black iron collar (owner); four new looks made ([references](../docs/reviews/m05-vespera-references.md)).
- 5.3: Vespera's look (E with F's halo and wing tips, owner) and her four poses locked ([references](../docs/reviews/m05-vespera-references.md)). $0.56 in all.
- The owner approved 5.3 (2026-12-22). 5.4: two rooms beyond the Great Door, the Passage Below and the hall Before the Sealed Gate (`beyond.js`, `beyond-art.js`, `door-grids.js`); Up walks through the open Door; signs that can be read; saves beyond a shut Door refused; Vespera's hub figure in white and gold; proofs in `tools/beyond-routes.mjs`. [Review](../docs/reviews/m05-beyond-the-door.md)
- 5.4 not approved: the owner asked for a dream-like arena over a void and a fight close to Absolute Radiance (2026-12-22). Researched and proposed in a design page, since replaced by [ARCHBISHOP](../docs/design/ARCHBISHOP.md). No game change.
- The owner split the finale (2026-12-22): a regular fight with Vespera, then the Archbishop's ultimate form at full strength. The camera may now move vertically in the finale (`AGENTS.md`). Second proposal: [ARCHBISHOP](../docs/design/ARCHBISHOP.md). No game change.
- The owner approved 5.4 and the finale in two fights (2026-12-22). [STORY](../docs/design/STORY.md) gains the empty places, and [M5-BUILD](../docs/design/M5-BUILD.md) the new order. 5.4c started.
- 5.4c built, awaiting the owner: the Ascent, his stage, the six platforms and the climb in grey (`ascent.js`, `ascent-art.js`, `tools/ascent-routes.mjs`); the camera follows vertically in rooms taller than a screen; Relics return in practice; practice rooms refused in saves. [Review](../docs/reviews/m05-finale-in-grey.md)
- The owner approved 5.4c for the time being, unplayed (2026-12-22). 5.4b, the weapon review, started.
- 5.4b measured: `tools/weapon-review.mjs` compares all eight weapons at their own reach and at full strength, correcting 5.1. Trial links for the Twin-Spear and Chain-Whip; normal play unchanged. [Review](../docs/reviews/m05-weapons.md)
- The owner approved 5.4b (2026-12-22): the Twin-Spear recovers for 18 ticks, not 11, and the Chain-Whip deals 21, not 17. 5.5, Vespera's fight, started.
- 5.5 built, awaiting the owner: Vespera's fight (`vespera.js`, `vespera-art.js`, `vespera-sculpt.js`, `tools/vespera-routes.mjs`), her death, her freeing with seven signed pages, the empty perch at seven locks, and `?signed=1` for practice. [Review](../docs/reviews/m05-vespera.md)
- The owner approved 5.5 (2026-12-22). 5.6, Ending A, started.
- 5.6 built, awaiting the owner: Ending A (`ending.js`, `ending-art.js`, `tools/ending-routes.mjs`): the choice at the gate, the sealing, the epilogue, the penance summary, the title again and Continue before Vespera. `?room=gate-hall&ending=a` for practice. [Review](../docs/reviews/m05-ending-a.md)
- The owner approved 5.6 (2026-12-22), with Continue returning to before Vespera's fight. 5.7, the Archbishop's design, started.
- 5.7 written, awaiting the owner: the Archbishop's full design ([ARCHBISHOP-FIGHT](../docs/design/ARCHBISHOP-FIGHT.md)).
- The owner approved 5.7 (2026-12-22): the Archbishop is Nehushtar; a death restarts the fight; the Ascent's blades take two Wards. 5.8 started.
- 5.8, round 1: 13 reference images for Nehushtar, the sky and the outside (about $0.28), awaiting the owner's picks. [Review](../docs/reviews/m05-archbishop-references.md)
- 5.8: the owner picked Nehushtar's look C (D's wingspan, A's seams), Night C, Dawn C and Outside C; his four poses made (17 images in all, about $0.44). [Review](../docs/reviews/m05-archbishop-references.md)
- The owner approved 5.8's poses (2026-12-22). 5.9a, the tearing-out and phases 1–3, started.
- 5.9a: the tearing-out (`tearing.js`), Nehushtar's seven attacks and first three phases (`nehushtar.js`, `-sculpt`, `-art`), blows of two Wards, Relics regained and the shrine above saved (`regained`, `torn`), the Ascent's blades at two Wards; proofs in `tools/nehushtar-routes.mjs`. [Review](../docs/reviews/m05-archbishop-fight.md)
- 5.9b: the break with seven hands of light, the six stones, the climb over the void, the summit and the last blow (`nehushtar-heights.js`); proofs in `tools/nehushtar-heights-routes.mjs`; step 5.9c, the finale's visual pass, added to M5-BUILD. [Review](../docs/reviews/m05-archbishop-heights.md)
- 5.10 built, awaiting the owner: Ending B, Oathbreaker (`ending-road.js`, `outside-art.js`, the Ring's breaking in `door-art.js`, `tools/oath-routes.mjs`), kept at the last cut, with one story run from Vespera to Continue. `?room=outside` for practice. [Review](../docs/reviews/m05-ending-b.md)
- The owner approved 5.10 (2026-12-22), unpushed. 5.11, sound and music: the priced list started.
- 5.11 built, awaiting the owner: the finale's sounds and music (35 effects, three beds, two lifting themes, music for both endings; about $4.04 on FAL), a listening page with both takes, and `tools/finale-cue-routes.mjs`. [Review](../docs/reviews/m05-sounds.md)
- The owner approved 5.11 (2026-12-22) with 15 takes of their own choosing, unpushed; four are cut closer to land with the action, and Nehushtar's gathering is now recorded.

## 2026-12-22 · 5.12, loose ends

- The owner approved the step and up to $0.16 for four betrayal pictures. FAL refused the uploads because the balance was empty: nothing was made or charged. Prompts and line-up are saved.
- Room hints: the crossing is no longer called the Ring, every wing room shows its name (they showed nothing), and the gate hall has its own hint once Vespera is freed.
- Every open item in STATUS was checked, then closed, moved to the step it belongs to, or listed for the owner ([review](../docs/reviews/m05-loose-ends.md)).

## 2026-12-22 · 5.13, offline release, first part

- The owner approved 5.12: backdrop polish goes into 5.9c, movement smoothing into 5.13, and no pictures until they add FAL credit.
- Built the desktop app's files and save store, the demo's limits, a health display, a pause menu and movement smoothing ([review](../docs/reviews/m05-release.md)). `package.json` now packages V2 instead of V1.
- Nothing packaged yet: Electron is not installed.

## 2026-12-22 · 5.9c, the visual pass, first part

- The owner asked for the parts that need no playtest, with packaging after the visual pass.
- Painted the finale's skies from the locked night and dawn pictures (`sky-art.js`), finished Nehushtar's seven attacks, the stage's breaking and the seven hands. No finale jump, hit area or timing changed.
- Fixed the hub's approved backdrop flaws; the Choir's high slab moved 32 px east ([review](../docs/reviews/m05-visual-pass.md)). Full verifier exit 0. The finale's platforms and floors are still plain.
- The owner approved the painted skies and asked for better attacks. Redrew all seven, the ray, the breaking and the seven hands in `nehushtar-fx.js`; added `tools/nehushtar-drawn.mjs`, which checks that what hurts is drawn, and fixed two moments where it was not ([review](../docs/reviews/m05-visual-pass.md#his-attacks-second-pass)).
- After the owner's first play of the finale: Nehushtar's attacks have three paces, slow to fast; his body is wider; on the six stones he hangs right over a platform; the stone right of the middle one is in easy reach; health 2,000 to 1,840 ([review](../docs/reviews/m05-archbishop-heights.md#after-the-owners-playtest-2026-12-22)).

## 2026-12-22 · The owner's further playtest notes

- Coins break on the stage and platforms; sky platforms are 16 px thick with sides that can be clung to (`physics.js`, shelves with `deep`).
- Added the wings of the second jump (`flap-art.js`) and a line for each Relic that comes home.
- Lengthened the Ring's breaking; repainted Ending B's valley (`valley-art.js`); gave the four companions walks (`npc-rig.js`).
- Redrew the second jump's wings from the owner's reference (`flap-art.js`), and spaced out three tight climbs of the parkour for its thicker platforms (`ascent.js`).

## 2026-12-22 · The beam, the platforms, the bounce and the menus' look

- Varied the platforms of the parkour and the climb, pillars and slabs in turn, each with its own thickness, painted from their size (`stone-art.js`).
- Rebuilt the climb's beam: thread, stop, swell, burn at full width, fade. Fixed it vanishing when its source is off the picture.
- The down-slash bounces off any part of any enemy or Keeper (`player.js`; new check `pogo-routes.mjs`).
- Redrew Wards, Soul, inventory, pause, title, dialogue, penance and boss bar as one look (`ui-art.js`), with a grid inventory moved through by direction.

- Painted the finale's floors, shrine, arches, blade launcher and walkers; generated four betrayal pictures; built three candidate Relic pages behind `?relics`.
- The great window is the Relic page (`greatWindow` in `ui-art.js`); removed the other candidates and `?relics`. Remade the betrayal panel.
- The betrayal panel is C2: the seven uncorrupted, as silhouettes, with Aurelia the angel and Vorag the guardian beast.
- Settings (`settings.js`): four volumes and rebinding of keys and pad buttons, from the pause menu and the title; hints follow the bindings. Ladders (`player.js`, `ladder-art.js`) with a `climb` pose, the first at Maelis's balcony. Boss name cards redrawn; the Archbishop is Dantalion on screen. Guard's pad label corrected from RT to LT.
- Read every line of player text for grammar and clarity; rewrote menu notes, Relic and weapon descriptions, counts and slips; British spelling throughout. Took the last line off Dantalion's card.
- Painted a night sky, a moon, drifting cloud and a deepening valley behind the hub, the Door hall and the wings, and replaced the hub's black cave ceiling with a fallen church roof (`valley-sky.js`). The finale is untouched.
- Hung the crossing's overhanging ledges by both ends (`supportShelves`) and redrew the ruined church in every backdrop (`chapel` in `hub-backdrop.js`).
- Carried hall walls down behind descending stairs (`wallFoot`) and joined every part of the ruined church.

## 2026-12-23 · The Quarry rebuilt, plain version

- Added moving decks (`decks.js`), open slag, the drop-hammer and plain machine drawing (`quarry-machines.js`); re-laid Furnace Walk, both Slag Stairs rooms and the Offering Floor; removed the old slag cart. Four Slag Wardens instead of two. Route tests ride every cart and hoist both ways with no Relics and no Ward lost.
- Raised the slag in all three pits to just under their lips, at the owner's request.

## 2026-12-23 · The Vault, Spire and Cloister rebuilt, plain version

- Added scales, gold lifts, swinging bells and clockwork steps, and re-laid eight rooms and added three enemies ([notes](../docs/design/WINGS-REBUILD.md)). Route tests use every machine with no Relics and no Ward lost.
- At the owner's request, thorns under or round the machines and the bypassing climbs removed, so the machines are the way through; two shrines moved past their crossings.
- The owner approved the three wings, the thorns and the moved shrines for now (2026-12-23), and will play all four wings later; painting and sounds wait for that.
- Painted the four wings' machines, slag and thorns, gave them their own sounds, and added eight frame-time scenes ([notes](../docs/design/WINGS-REBUILD.md)). Fixed the drop-hammer playing Cassian's anvil. Tidied STATUS.
- Repainted the Hoard Chamber, the Dormitory and the belfry behind their Keepers ([review](../docs/reviews/m05-boss-halls.md)).
- Repainted the Heart-Forge, the Shattered Hall, the Gullet-Vault and Vespera's hall, gave Malakor's pit the wing's slag, and carved the Undercroft's blank wall ([review](../docs/reviews/m05-boss-halls.md)).
- Redrew six regular enemies from their locked references: Slag Warden, Clockwork Custodian, Brass Bailiff, Coin Scarab, Glass Sentry and Cistern Leech; painters only, rules unchanged ([review](../docs/reviews/m05-enemies.md)).
- Redrew the Choir Sentinel, Mirror Moth and Censer Moth, and touched up the Bell Moth, Wax Penitent and Rib Crawler; painters only ([review](../docs/reviews/m05-enemies.md)).
