# Milestone 2b · Narthex hub and wall jump

> **Pruned 2026-12-05:** superseded capture rounds and rig sheets linked below were removed from the working tree after owner approval. Only the final round of each pass is kept. The earlier ones are in git history at commit `64d7c00` (`git show 64d7c00:v2/docs/reviews/<path>`).

On 2026-12-04 the owner asked to go ahead with the hub while the Reliquary Ring review is still open. Their direction:
- Keep the layout as close to the [main ref](../../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png) as possible.
- Bring the Emberwick playtest notes ([study](../reference/emberwick.md)) into our own style.
- Add Emberwick's wall jump, so that gaps beyond a normal jump stay in the layout instead of being filled with step shelves.
- Plan for NPCs in the hub.

Everything is drawn in code. No FAL charges.

Play at `v2/?room=ring`, then go through the doors, or start in a room directly with `?room=west-walk`, `east-walk`, `choir-gallery` or `undercroft`.

## Wall jump

| Number | Value | Source |
| --- | --- | --- |
| Wall slide cap | 50 px/s | Emberwick (rootgrip) |
| Kick | 140 px/s out, 285 px/s up | Emberwick |
| Steering lock after the kick | 6 ticks | ours, not measured |
| Wall grace after leaving the wall | 100 ms | ours, matches coyote time |
| Dash refresh while sliding | yes | ours |

How it works:
- Only solid tiles are walls. A one-way shelf never holds the body.
- The contact must cover the middle of the body, so a corner or a lip at the feet does not count.
- Holding into a single face and kicking at each slide climbs about 45 px per kick. A 240 px face takes 6 kicks (`wallJumpProfile` in the verifier).
- The wall jump is a base move, not a Relic. AGENTS.md now counts it in the zero-Relic traversal set.

## Doors

Each door is a grid digit plus a sidecar record in `rooms.js`, and every door pairs with a door on the other side (the verifier checks the pairing). There are two kinds:
- **Walk doors** (Ring ↔ West and East Walk) open when the body walks out through them.
- **Enter doors** (Ring ↔ Choir Gallery stairs, Ring ↔ Undercroft stair) open on Up. They show a chevron while the Vessel stands at one.

## Rooms

Each room is 120×45 tiles: 960 px wide, one screen tall, with a horizontal camera only. Each one takes its composition from part of the anchor.

| Room | Anchor source | Contents | Wall climbs |
| --- | --- | --- | --- |
| West Walk | Left half: lancet tower, high balcony over an arcade with banners, terrace and stair | Cassian's forge (hearth, anvil, tool rack); Maelis's confessional on the balcony; a floating slab | Balcony pier, 144 px (required for Maelis) |
| East Walk | Right half: rubble stair, water bridge, statue tier with the statue against a lit arched window, glowing lancets on the mass | Lust's arch on the bridge; Greed's arch on the top step; a Keeper statue; two hanging slabs as an optional loop west from the tier | Mid ledge 56 px and tier face 64 px (required for Greed) |
| Choir Gallery | Top: the bridge on piers, hanging slabs and lanterns, rose window | Pride's tier and arch; one floating slab; Vespera's perch on the bridge; a high slab off the bridge's east end that drops onto Envy's tier and arch; Roland's muster desk | Pride tier 104 px; bridge pier 168 px (required for Pride and Vespera) |
| Undercroft | Bottom: water, the low bridge arcade, the small lit archway | Gluttony's arch over the water; one floating slab; Sloth's arch on the quay; the sealed Abyssal lift with its seven-socket seal | None required |

## NPC stations

NPC figures and dialogue are still to come. Their places are ready now:
- Each station has its own prop: the forge, the confessional booth, the perch niche or the muster desk.
- Each has a clear 40 px floor with 24 px of headroom, checked by the verifier.
- Lights, flora and doors are kept away from the stations.

## Routes (verifier)

`tools/hub-routes.mjs` drives the production controller from the Ring deck, with zero Relics, zero Soul and the Oathblade:
- It goes through the West Walk, East Walk (both routes), Choir Gallery and Undercroft, and back to the Ring deck.
- It reaches every door, station and trial arch.
- In total: 63 checkpoints, 8 door transitions and 11 wall jumps. The camera row stays at zero throughout.

Traces are in [`m02b/hub/tick-traces.json`](m02b/hub/tick-traces.json).

## Performance

Measured over 600 frames crossing the whole Choir Gallery, the busiest hub room, on an RTX 4070 Ti through ANGLE D3D11:

| Run | CPU p95 | GPU p95 | Note |
| --- | --- | --- | --- |
| [Round 1](m02b/hub/captures-r1/manifest.json) | 1.3 ms | 1.13 ms | |
| [Round 3](m02b/hub/captures-r3/manifest.json) | 1.3 ms | 4.35 ms | Every pass's p50 stayed about 0.14 ms while all four p95s spiked together, which looks like GPU contention, not load. Rerun on a quiet machine. |

Both runs had 6 draw calls and no interval of 25 ms or more. The Iris Xe floor is still unmeasured.

## Critic rounds

| Round | Verdict and findings | Change |
| --- | --- | --- |
| Builder self-check (before round 1) | The forge hood was inverted. The perch niche overlapped the high slab. The lift was unreadable. Shelves beside walls hung on chains. Balustrades ran across the arch mouths. Large walls were flat. Gluttony's arch overlapped a water slab. | All fixed before round 1. |
| 1 ([captures](m02b/hub/captures-r1/)) | **One more round.** Slab staircases instead of wall jumps in the East Walk and Undercroft. The statue was not a focal point, and Greed's arch overlapped the window. The West Walk wall was a dead mass with crenellations that read as walkable. The Undercroft had a black band at the top and a seam. Bridges floated on darkness, the hero was hard to read on the Undercroft bridge, and the forge and lift were ambiguous. Arch hues were too alike. | Slab stairs cut: wall climbs are the way up, with slabs kept as optional loops. A Keeper statue stands in front of the lit window in its own bay. The hall has buttresses, a clerestory and pinnacles; the forge has a chimney, trough and anvil. Ceiling raised and a pilaster added. Lit piers, arch rings and a waterline. A bridge lantern and more ambient light. The lift has a beam, lip and seven-socket seal. Greed amber, Sloth blue. |
| 2 ([captures](m02b/hub/captures-r2/)) | **Ready for owner review**, with polish: a shadow wedge on the choir-east wall, the high slab against the rose window, faint piers, a weak chevron, dark forge props, buttress hairlines, a remaining choir step slab, and a stray sliver at the east-bridge edge. | Piers and waterline lifted, the chevron given a dark backing, the forge props rim-lit, the buttresses given real faces, the choir step slab removed and the high slab moved east. Left as is: the shadow wedge is a cast shadow off Envy's tier. Parallax means the slab still crosses the rose window at some camera positions. The sliver is the next lancet at the frame edge. Final captures: [round 3](m02b/hub/captures-r3/). |

## Detail pass

The owner's request (2026-12-04), after their playtest: "Start the detail pass on the hub rooms now". The code is in `src/game/hub-detail.js`.

Most of the detail comes from the collision grid, so it stays aligned with the walkable geometry:
- frosted moss under every exposed underside, and trailing down side faces;
- a frost crust on walkable lips;
- cracks and chipped corners;
- rubble in inner corners;
- cobwebs;
- 3–5 tall glowing crystal clumps per room, at ledge ends.

Authored per room:
- stained glass: two lancets with a rose head and diamond quarries;
- candle clusters;
- motes;
- lobed ceiling masses;
- foreground fronds, leaf clusters and corner masses;
- wall ivy and cracks;
- lantern reflections on the water.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/detail-r1/)) | **One more round.** The drip curtain hid the arches under the bridges and quay (a regression). Drips read as dark spikes, not frosted moss. Flora was even stubble. The glass read as graph paper. Vines crossed bright windows. The crown and foreground repeated evenly. The West Walk distance was thin. The Undercroft had the least detail. The lanterns were acid yellow. | Drips over arcades are capped at 2–4 px. Moss has a pale lumpy band and frost tips. Flora density cut to 0.24, and crystal clumps added. Glass is now two lancets with a rose head and quarries. Heavy crown masses with gaps, fronds, and fewer, leafy vines. The West Walk band was raised and the hall given ivy and cracks. Undercroft waterline crystals and lantern reflections. Lanterns: the glass albedo was clipping under its own light, so it now has a dark albedo and high emissive, and reads amber. |
| 2 ([captures](m02b/hub/detail-r2/)) | **One more round (polish).** The crown masses were smooth black bowls. Crystal clumps pulled focus beside spawns. Waterline crystals read as fence posts. The choir rose disc looked flat. Pale glass was noisy. Fronds were thin. | Lobed masses with a rim, moss and frost, kept off window heads. Clumps keep 64 px from doors and 48 px from stations and arches, and are cooler and dimmer. Waterline crystals are clustered, with reflections. The disc was replaced by the backdrop facade. Rose glass toned down. Leaf clusters added. |

Performance: every rect now goes through one instanced draw at 48 bytes, down from 240. Static detail is recorded once per room into 64 px buckets, with adjacent rects merged, and only the buckets in view are replayed.

## Backdrops

The owner's brief (2026-12-04): "We want the player to feel like there's a massive beautiful landscape, even if they're only treading one path/section of it. Including the faded and crumbling architecture and foliage that's grown in as well as the flowing waters to give it character and life."

`src/game/hub-backdrop.js` replaces the old flat spire, band and viaduct silhouettes with three or four parallax depths per room. The fog hazes each depth through its z:

| Depth | Parallax | Contents |
| --- | --- | --- |
| Massif | 0.1 | The great facade: a gable over a backlit tracery window with a rose, spired towers and flying buttresses. Also tiered towers with crocketed spires. |
| City | 0.22 | Towers, some with broken tops; a ruin wall; trees. East Walk: a high aqueduct with a collapsed span feeding a three-strand waterfall. |
| Ruins | 0.38 | Arcades and aqueducts with collapsed spans, hanging half-arches and fallen blocks. Ruin walls with broken lancets. Trees with blossoms grown in. Ivy curtains. East Walk: a river. |
| Undercroft | 0.2 and 0.38 | A drowned nave of tall arches with hanging roots. A back wall with culverts pouring teal falls into the water. A small lit shrine archway at the waterline. |

Mist banks separate the depths. The static depths are cached and culled the same way as the detail, so only the waterfalls and rivers animate.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/backdrop-r1/)) | **One more round.** The east and choir rooms now feel vast. Findings:<br>• The Undercroft shrine sat on the walkway and read as an interactable.<br>• Waterfalls looked like striped pillars.<br>• The river did not show.<br>• Far bridges sat at platform heights.<br>• The massif had no backlit focus.<br>• Lit lancets looked like neon strips.<br>• Foliage was thin and comb-like.<br>• The Undercroft was thin.<br>• The West Walk backdrop was hidden. | • Shrine moved to the waterline under the bridge.<br>• Tapered falls with lip, foam, mist and ripples, each drawn with its own depth.<br>• Lighter water with drifting glints.<br>• Bridges moved off platform heights and hazed more.<br>• The great window drawn nearer, with a warm core.<br>• Head-lit, mullioned lancets.<br>• One-canopy trees, drapes and gappy ivy.<br>• A far massif behind the drowned arches and a quay-wall breach.<br>• A broken ivy tower above the West Walk hall. |
| 2 ([captures](m02b/hub/backdrop-r2/)) | **Ready for owner review after one bug fix.** No regressions. Findings:<br>• Loose stones floated in the breach (the bug).<br>• A hard line cut the Undercroft rose.<br>• The West Walk fall bases were hidden.<br>• The swing platforms crossed the far rose.<br>• Foliage was still small.<br>• The river was dim.<br>• The West Walk tower was a plain block. | • Breach stones attached to the opening edge at their own row, and towers placed behind the breach.<br>• The back wall has a crumbling top, and the massif is raised.<br>• Notched spilling lips and spray, with the fall bases set above the floors so foam and mist show.<br>• The East Walk facade moved over and raised above the platform line.<br>• Bush masses and long moss at broken spans.<br>• Wider lantern reflections.<br>• An ivy and bush mass on the tower.<br>Final captures: [round 3](m02b/hub/backdrop-r3/). |

On the Choir Gallery crossing (600 frames, RTX 4070 Ti):
- CPU p95 is 1.4 ms, with 6 draw calls and no intervals of 25 ms or more. Busy views reach 16.5k rects.
- Each pass's GPU p50 is about 0.03 ms.
- From backdrop round 2 on, the lighting, bloom and present p95s spike together to about 3 ms, while the geometry pass that this work changes holds at 0.04 ms. This is the same contention signature as the earlier round 3. Rerun on a quiet machine and on the Iris Xe floor.

## Fill pass

The owner's feedback (2026-12-04): "there's still a lot of empty space that could be filled, both in the sky and decorating the stone walls/floor/etc. Also some things awkwardly placed like water coming from nowhere and random floating arches lined up in the sky at the hub".

What changed:
- **Water sources.** Every fall now comes from a culvert spout on a tower face or from a broken aqueduct end that carries a water channel. The Undercroft falls land in the river.
- **Grounded arcades.** Thicker piers with imposts and stepped feet, a second tier on tall spans, and end towers rising past the deck.
- **Sky.** Colossal ghost towers at f 0.05 that run off the top of the frame, short chains with cages and censers in the haze, and birds.
- **Stone.** `hub-dressing.js` adds:
  - relief on the near walls: pilasters, statue niches, a blind arcade, damp and varied bricks;
  - dressing on the play solids: sunken string courses, worn recesses, roundels, grates, damp, corbels and ivy sheets;
  - floor debris kept clear of doors and stations.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/fill-r1/)) | **One more round.** Water sources and arcades fixed.<br>• Thin bars floated in the open sky.<br>• The Undercroft falls ended in teal blocks above the walkway.<br>• The play-solid dressing was under one value step from the brick.<br>• Niches in the play solids read as doors.<br>• Cages beside the play lanterns read as interactables. | • The bars were the mist wisps; removed. The ghost towers are darker and nearer, so their bodies register.<br>• Falls run to the river line.<br>• Dressing contrast raised, grates made rectangular, debris enlarged, ivy sheets added.<br>• Niches removed from play solids, and near-wall niches lost their candles.<br>• Hangings moved to f 0.22, hung short in the upper sky, and the lamp became an unlit censer. |
| 2 ([captures](m02b/hub/fill-r2/)) | **Approve after fix 1.** No floating horizontals left, and no regressions.<br>• Fix 1: string courses in the lip tone read as walkable ledges.<br>• Floor panels read as debug boxes with a "+".<br>• Floor faces were still sparse.<br>• The foreground mounds repeat. | • String courses sunk 24 px below the lip, drawn in shade with no lit top.<br>• Panels are filled worn recesses with a quatrefoil or boss, varied in size and half as many.<br>• The floor-face sparsity and the repeated mounds are left as polish.<br>Final captures: [round 3](m02b/hub/fill-r3/). |

On the Choir Gallery crossing (600 frames, RTX 4070 Ti):
- CPU p95 is 1.4 ms, with 6 draw calls and no intervals of 25 ms or more. Busy views reach 19.5k rects.
- The geometry pass's GPU p95 is 0.05 ms.
- The lighting and bloom GPU p95s still spike to about 4–4.5 ms while their p50s stay at 0.02 ms. This is the same contention signature as before. Rerun on a quiet machine and on the Iris Xe floor.

## Walkable stairs, the Ring sky and shelf supports

The owner's feedback (2026-12-04):
- The Ring's rose window above a row of lancets read as arches floating in the sky.
- Ledges jut out into the air.
- Stairs should be a crumbling incline the player walks up, not one jump per step.

What changed:
- **Stairs.**
  - A grounded body now steps up and down one-tile risers (`MOVE.stepUp` and `MOVE.stepDown`, 8 px).
  - The hub stairs were regraded to one-tile risers on the same footprint.
  - The drawn Vessel follows `TileMap.smoothGround`, and the rubble ramps use the same line, so feet and ramp agree in both directions.
- **Shelves.** Brackets into solid walls, corbels into the Ring's near walls, and chains from free ends. A chain never crosses a lip it does not hold.
- **The Ring.** It now uses the hub's layered landscape, with the great window behind the Ring as its halo.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/slopes-r1/)) | **One more round, light.** The Ring sky, the stairs and the shelf supports are fixed.<br>• About 15 chains in the Ring, some crossing lips.<br>• The centre lantern split the halo window.<br>• The Ring slope's edge was dark.<br>• The right near wall ended in the air over the stair.<br>• No capture showed the feet mid-slope. | • Removed the decorative wall chains; shelf chains hang from the shelf above.<br>• Lantern moved to x 372.<br>• Lit lip line along every ramp.<br>• A rubble heap under the wall's edge.<br>• Added the `ring-stair`, `under-slope` and `west-slope` captures: [round 2](m02b/hub/slopes-r2/). |

On the Choir Gallery crossing (600 frames), CPU p95 is 1.3 ms with no intervals of 25 ms or more. The lighting and bloom GPU p95 spikes are unchanged, the same contention signature as before.

## Ring detail pass

The owner asked (2026-12-04) for the hub detail pass in the Ring, "including background, windows, water, floors, walls, etc".

The Ring now gets everything the hub rooms do:
- the layered landscape backdrop (from the previous round);
- wall relief, ivy, cracks and stained glass;
- the teal water arcade with reflections, crystals and a shrine;
- solid dressing and grid detail;
- crystal clumps and frost, candle clusters, motes, crown masses and foreground foliage.

Detail keeps clear of the stand, the font and the statue through the room's `keepClear` list.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/ring-detail-r1/)) | **One more round, small.** Density now matches the hub. The halo, the Ring and its sockets stay clean. No regressions.<br>• Two candle clusters sat below the deck lip.<br>• Banners covered the cool window head and the top-right door.<br>• The shelf cut the rose window into a ragged lower half.<br>• The fringe under the deck was a uniform comb.<br>• The deck between the Ring and the font is thin (minor). | • Deck clusters removed; one planted on the lip at x 134.<br>• Banners moved to x 24 and x 530.<br>• The rose window ends above the shelf, and the lantern moved to x 545.<br>• Moss over water breaks into clumps with gaps (all rooms).<br>• The thin deck is left as is: the Ring and font clearances cover it.<br>Final captures: [round 2](m02b/hub/ring-detail-r2/). |

On the Ring profile (600 frames), CPU p95 is 2.1 ms with no intervals of 25 ms or more. The earlier Ring rounds measured 2.0–2.2 ms.

## Window tracery

The owner's feedback (2026-12-04), with screenshots:
- The great facades' window read as a missing centre section.
- The open windows had only a single centre line. They may stay see-through, but should be closer to the main ref's windows.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/windows-r1/)) | **One more round.** The facade now reads as a filled tracery window. Wide open windows read like the ref.<br>• The glass dimmed radially, which read as a moon behind the Choir facade.<br>• Narrow windows lost their head and oculus.<br>• The East Walk lit pair and narrow window were still single-line.<br>• The clerestory arches were plain cut-outs.<br>• The Undercroft window was half-done. | • Glass dimmed per light from top to bottom.<br>• A head at least 12 px tall and an oculus of radius at least 3 px.<br>• Twin-light tracery on the East Walk pair and the windows at x 868 (East Walk) and x 660 (Undercroft).<br>• A trefoil head, reveal and colonnettes on small openings.<br>• The Ring's left banner moved off the window. |
| 2 ([captures](m02b/hub/windows-r2/)) | **Approve.** No regressions. Optional polish:<br>• The quatrefoils float without an enclosing arch.<br>• The clerestory cusps are too small.<br>• The Undercroft breach has no tracery. | • A reveal and hood moulding enclose each head.<br>• Cusps are 2 px and set higher.<br>• The breach is left as a ruin.<br>Final captures: [round 3](m02b/hub/windows-r3/). |

CPU p95 is 1.8 ms on the Ring profile and 1.3 ms on the hub profile, with the pierced walls now cached.


## Flooded Choir, reflections, doors and lanterns

The owner's playtest feedback (2026-12-04), with screenshots:
- A stair door stood in front of nothing.
- Hanging lights slid sideways off their still chains.
- The water looked low quality; Kingdom-style reflections were the wish.
- The empty floor under the Choir bridge should be water, with wear explaining the lone bridge, platforming between stones, and drowning with damage.

The window cut-off, jagged lines, stray pixel rows, plain aqueducts and the descent-themed backdrop redesign are held for the owner's decision on FAL concepts.

| Round | Verdict and findings | Change |
| --- | --- | --- |
| 1 ([captures](m02b/hub/flood-r1/)) | **One more round.** Doors, pendulums and the reflection shader are fine; no door stands in front of an opening.<br>• Arch springers drawn level in the jump paths read as ledges you could land on.<br>• A drowning could respawn the Vessel on a lip edge, and a held key then cost mask after mask.<br>• The splash state survived room changes.<br>• The waterline rubble read as shark fins.<br>• Crystals glowed on the drowned basin floor.<br>• A lantern hung in the high slab's headroom.<br>• The reflection's 4-region cap was silent. | • Springers fall away steeply, dark-topped, 8–10 px long and 24 px or more below each walkable top.<br>• The safe spot needs ground 8 px either side of the centre. An 18-tick lock follows each drowning. The splash clears on enter, travel and cross, and `cross()` sets `safe` to the spawn.<br>• Rubble became low mossy humps with dark reflections.<br>• The basin is painted after the grid detail, and lips under a pool are dropped.<br>• The lantern moved to x 606.<br>• `waterFor` warns once over 4 regions. |
| 2 ([captures](m02b/hub/flood-r2/)) | **Approve.** All six fixes verified, no regressions.<br>• Dropping the drowned lips moved crystal clumps onto the narrow stepping stones.<br>• The drowning lock replaced the input wholesale, so an Up held through it counted as a fresh press. | • Lips narrower than 40 px inside a pool get no props.<br>• Held buttons are tracked through the lock, and no press counts during it.<br>Final captures: [round 3](m02b/hub/flood-r3/). |

The verifier passes 50 checkpoints, 8 doors and 8 wall jumps, including a deliberate drowning that must return to stub A's centre. On the hub profile, CPU p95 is 2.2 ms (1.3 ms before the basin and reflections); the present pass costs 0.19 ms GPU at p95, and no frame took 25 ms or more.

### FAL concepts for the descent backdrops (owner approved 2026-12-04: "Yes, generate")

The owner asked whether to generate pixel concepts with FAL. Rates were checked on 2026-12-04:
- FLUX.2 Flash Edit: $0.005 per processed megapixel.
- Nano Banana Edit: $0.0398 per image.

Each concept edits from `main-ref/` (the source-of-truth image) and never from Emberwick. The brief covers:
- The Vessel deep in a chasm, with cathedral spires, aqueducts and arches rising far above.
- Light falling from high openings.
- Detailed near layers with simple, hazed far layers.
- Every piece built and supported.
- No floating rows.
- The great window whole.

| Item | Model | Count | Settings | Subtotal |
| --- | --- | --- | --- | --- |
| Round 1, one concept set per hub room (Ring, West Walk, East Walk, Choir Gallery, Undercroft) | FLUX.2 Flash Edit | 15 (3 per room) | 1280×720, main-ref input (about 2 MP processed) | ≈ $0.15 |
| Round 1, comparison | Nano Banana Edit | 5 (1 per room) | main-ref input | ≈ $0.20 |
| Round 2, refining the picks | the chosen model | 10 | same | ≈ $0.10–0.40 |
| **Total** | | 30 | | **≈ $0.45–0.75** |

## Descent concepts

These are FAL concept references for the backdrop redesign. They are references only: the backdrops will be drawn in code, and no generated pixels ship. Spend was ≈ $0.72 against the ≈ $0.45–0.75 estimate.

| Round | Batch | Cost | Critic verdict |
| --- | --- | --- | --- |
| 1 ([files](m02b/descent/round-1/), [record](m02b/descent/round-1/record.json)) | From main-ref: FLUX.2 Flash Edit, 15 images (3 per room, 1344×768); Nano Banana Edit, 5 images | ≈ $0.40 | **Nano Banana for every room.** FLUX copied the main ref's statue, banners and floating slab, and added people. Shared fix: mauve-lavender haze and indigo stone, frosted lilac moss in place of green, amber only in lights, layered fog, clean lines, and no people, statues or text. There was also one fix per room. |
| 2 ([files](m02b/descent/round-2/), [record](m02b/descent/round-2/record.json)) | Nano Banana Edit on each round 1 pick: 8 images (two seeds for the West Walk, East Walk and Choir) | ≈ $0.32 (8 × $0.0398) | **Lock all five:** `ring-r2`, `west-walk-r2-b`, `east-walk-r2-b` (heavy notes), `choir-gallery-r2-b` and `undercroft-r2`. No round 3: the defects left are cheaper to fix in code than to regenerate. |

Locked copies and the full do-not-copy notes are in [`refs/locked/`](../../refs/locked/README.md#descent-backdrop-lock-notes-critic-2026-12-04). The main ones:
- Falls come only from spouts.
- No statues.
- No green.
- Amber only in light cores.
- The facade rises past the frame.
- Buttress spans lie in the Choir water.
- The East Walk symmetry is broken.
- The Undercroft's stray vertical lines are not copied.

Depth recipe for the build:
- Five parallax depths: sky, ghost spires 0.05, massif and great window 0.1, tower city and aqueducts 0.22, near ruins 0.38.
- Detail rises toward the camera.
- Each step back takes about 15–20% more mauve haze.
- The great window is always whole on the massif depth, so play pieces can no longer cut it off.


## Descent backdrop build

The owner said "Yes, build it". The backdrops are now drawn in code from the locked guides in `src/game/hub-backdrop.js`. Every room has five depths behind play:

| Depth | Parallax | Contents |
| --- | --- | --- |
| Sky | none | Flat haze |
| Ghost spires | 0.05 | Flat slabs running off the top, no tracery |
| Massif | 0.1 | Cathedral front with the whole great window, tower city |
| Aqueducts and cliffs | 0.22 | One level of arch detail, voussoirs, spouts and falls |
| Near ruins | 0.38 | Chapels, frosted trees, roots, rubble, lantern niches, river |

### Checks

The capture tool now runs two checks from the G-buffer depth:
- **Window sweep:** the camera steps 10 px at a time across the room. A view counts as whole when no more than 8% of the window is covered and no band of 3 or more rows is covered across half its width. Results:
  - Ring 1/1.
  - East Walk 33/33.
  - Choir Gallery 21/33. This limit is accepted: the trial arch and high slab cross the window at camX 210–320.
- **Fall visibility:** at least one fall must be 60% or more visible at each room's key camera. Results:
  - Ring 0.76/0.73.
  - West Walk 1.
  - East Walk 0.87/1/0.86/0.53.
  - Choir Gallery 0/1. The left fall is hidden by a pier at the key camera but shows from the basin.
  - Undercroft 0.97.

### Critic rounds

| Round | Captures | Verdict and main fixes |
| --- | --- | --- |
| 1 | [descent-r1](m02b/hub/descent-r1/) | **Another round.** Near ruins and falls were hidden behind play, values had flattened, foliage was missing, aqueduct detail was unreadable, falls read like cracks, and the Choir crown clump was too heavy. Also: the window was too bright, the Undercroft was dark with 1 px ribs, and the ceiling row was dashed. |
| 2 | [descent-r2](m02b/hub/descent-r2/) | **One more short round.** Falls read as cracked plaster, with jogging streaks and spouts over the piers. Trees were dark blobs. Lantern-lit string courses showed as floating Choir lines. The West aqueduct sat under the ceiling. The Undercroft near fall read as a candle on a plinth. |
| 3 | [descent-r3](m02b/hub/descent-r3/) | **Ship to the owner after one quick fix.** Falls read as marble columns: the lip was wider than the fall, the foot puff looked like a column base, and the dashes were evenly spaced. Tree frost was too faint. No jagged edges, floating pixels, green or unsupported pieces were found. |

The quick fix after round 3:
- The fall foam lip is no wider than the fall.
- The foot is a low, off-centre mist bank with a soft top and one splash ring.
- Streak dashes vary in length, start and speed.
- Drain sills are thin.
- Tree crowns are a brighter 2 px frost edge on taller lumps, with a few bright crystal specks.

Final captures are in [descent-final](m02b/hub/descent-final/).

### Performance

| Capture | CPU p95 | GPU p95 |
| --- | --- | --- |
| Before (descent-r0) | 1.4 ms | 5.2 ms |
| Round 1 | 2.1 ms | 6.0 ms |
| Final | 1.4 ms | 5.5 ms |

The final capture uses 6 draw calls and shows no console or GL errors. The room verifier passes: 50 hub checkpoints, 8 doors, 8 wall jumps, zero Relics.

### Still open

- The falls are straight, clean and animated, but in stills they can still suggest pale columns, most of all in the Choir, where they stand in water between piers. The owner should judge them in motion.
- The Undercroft stays dim by design. Its far fall is partly hidden by the stair silhouette in the under-zero view.

## Ring layout fixes and window tracery

The owner asked for four changes (2026-12-05):
- Fill the empty space behind the Ring's lower-left platform by pushing the gatehouse and door against the wall. The platform could go, since "you can walljump though".
- Use the locked Choir guide's window tracery for the great window.
- Let parts of the stained glass appear broken.
- Clear the top-right door off the window.

| Round | Captures | Verdict and main fixes |
| --- | --- | --- |
| 1 | [windows-r4](m02b/hub/windows-r4/) | **Another round.** The gatehouse and the stained-glass breaks were ready. The great window did not read as the guide yet: the rose was a flower of discs, the roundels read as portholes, the lancet heads were round, and the sub-arches were invisible. The loose broken specks read as birds. The moved Ring glass sat under the banner and the ceiling drips. The stained-glass breaks stacked along the mullion, and the gatehouse slope had no coping. |
| 2 | [windows-r5](m02b/hub/windows-r5/) | **Ship to the owner.** All round 1 findings were fixed. Two low findings were applied afterwards: a brighter coping in the shelf's lit tone, and the East broken pane squared off so it no longer reads as a figure. The optional cusp notches on the rose were not done. |

Final captures are in [windows-final](m02b/hub/windows-final/). The window checks are unchanged: Ring 1/1, East 33/33, Choir 21/33. The verifier passes with 49 checkpoints, 8 doors and 10 wall jumps; the route now wall-jumps up to the Ring's west terrace. Hub profile: CPU p95 1.2 ms, GPU p95 5.9 ms.

## Layered backdrops and the graveyard foreground

On 2026-12-05 the owner scratched the fog-bank pass and asked to build the backdrops from layer references instead:
- [layers-strips-a](../../refs/owner-concepts/layers-strips-a.webp) (`678a7158…69d1`) and [layers-strips-b](../../refs/owner-concepts/layers-strips-b.webp) (`63c1eabc…871c`): far, mid and near skyline strips, each dissolving into its own fog band, under heavy cloud.
- [layers-stack-breakdown](../../refs/owner-concepts/layers-stack-breakdown.webp) (`85f5ad0d…c54b`): a talk screenshot, used for technique only (sky in a shader, an fgNear layer).
- A graveyard foreground strip (not saved to a file): a near-black bank with headstones, crosses, tombs, a mausoleum, broken arches and dead trees against misty violet. The owner's words: "we're in the depths of the church with graves and tombs".

| Round | Captures | Verdict and main fixes |
| --- | --- | --- |
| 1 | [layers-r1](m02b/hub/layers-r1/) | **Another round.** The bands and the value ladder already matched the strips. Findings: the graveyard did not read against the dark floor; a tall arch stood over the Undercroft's play wall; the West bands blew out to near-white; the Choir clouds were pale puffs; the far and mid bands met at one value. |
| 2 | [layers-r2](m02b/hub/layers-r2/) | **Ship to the owner.** All round 1 findings were fixed: a violet glow behind the foreground, a taller bank with graves every 50–80 px, tall pieces only over open columns, bands capped about one step above the local haze, darker cloud masses, and stepped band colours. One low finding was applied afterwards: tall pieces may stand over play walls when they stay inside the glow, so about one mausoleum, arch or tree shows per screen. |

Final captures are in [layers-final](m02b/hub/layers-final/). Hub profile: CPU p95 1.2 ms, GPU p95 5.8 ms, 6 draw calls, no errors. The window checks (Ring 1/1, East 33/33, Choir 21/33) and the verifier are unchanged.

### Can wait (critic, round 2)

- A cross can stand in the Undercroft pool (native x ≈ 115–135); skip graves where the column behind is water.
- The bottom glow also lightens the brick foundations under the walkways; halve it on play stone if the owner notices.
- The West Walk's far band is still the room's brightest non-light area; one more ×0.9 there.
