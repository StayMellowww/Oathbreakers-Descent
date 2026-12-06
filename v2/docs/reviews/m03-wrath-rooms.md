# Milestone 3.4 · The Wrath wing rooms

Step 3.4 of [M3-BUILD](../design/M3-BUILD.md): the Iron Cinder-Quarry's rooms, its materials and the way in from the Narthex and back. Enemies, the slag cart, drips and the rest station follow in 3.5; Malakor in 3.6.

## Rooms

Grids are built by `tools/wrath-grids.mjs` into `src/game/wrath-grids.js` and registered in `src/game/rooms.js` with `art: "quarry"` and `wing: 0`. Feet heights are in px from the top of the screen.

| Room | Size | Layout |
| --- | --- | --- |
| Furnace Walk | 120×45 | Arch door on the entry landing (240), a walked stair down to the quarry floor (288, the first Slag Warden's patrol in 3.5), the furnace mass (200) climbed by wall jumps on both faces, the cart rail floor, the east terrace (256, one jump), the door to Slag Stairs. |
| Slag Stairs (head) | 80×45 | Entry ledge (248), a walked stair down to the landing (304) beside the pit to the foot (x 320–479). Two slag shelves step down into the pit (328, 352). A shelf over the pit (280) crosses to the east ledge, where the assay buttress (176) and tower (56) are climbed by wall jumps to the loft shelf (24) under the opening to the Assayer's Loft (x 560–623). |
| Slag Stairs (foot) | 80×45 | The fall from the head lands on the slag floor (312); the east door leads to the Offering Floor. Back up: the slag block (216) by wall jumps, then six slag shelves (184 to 24), one jump each, to the shelf under the pit. |
| The Assayer's Loft | 80×45 | Above the head. The opening shelf (352), one jump to the floor (320), a walked stair up to the assayer's platform (272), where Yseld's Tally waits (3.8). |
| Offering Floor | 120×45 | Floor (312) by the west door, where the rest station goes (3.5); the offering terrace (256) climbed by wall jumps; a walked stair down to the quiet antechamber (288) and the arena door. |
| Cinder-Anvil | 80×45 | One screen. The bridge (296, 24 px thick) over the molten pit between two chain-winch housings that are the side walls (32 px each), the anvil-altar (32×24, top 272) at the centre. |

Stacked rooms share world x. The head and foot share the opening x 320–479; the head and loft share x 560–623. Every other edge is sealed (verified).

**The Wrath arch.** WORLD puts Wrath's arch by the Font in the Ring column, but the Ring floor is already crowded by the Undercroft door and the font's clear zone. Until the Narthex rework (3.7 and Milestone 4) the arch stands in the West Walk's forge hall at x 412, as an Up door into the Furnace Walk. It is ungated until the 3.7 altar and ritual. **Owner decision (2026-12-06): keep it in the West Walk.** WORLD is updated.

## Route proof

`tools/wrath-routes.mjs`, run by the verifier (`tools/verify-rooms.mjs`), replays the production controller with zero Relics, zero Soul and the Oathblade:

- **Out:** West Walk terrace → the Wrath arch → Furnace Walk → Slag Stairs, with a side trip up the assay tower into the Assayer's Loft and back down → through the pit to the foot → Offering Floor → Cinder-Anvil, onto the anvil-altar.
- **Back:** Cinder-Anvil → Offering Floor → the foot, climbed back up through the pit → Slag Stairs → Furnace Walk → the West Walk at the arch.
- 52 checkpoints, 10 doors and edges, and a fixed camera row throughout.

Every rise taller than a base jump is a wall climb named in the room's `climbs` sidecar in `rooms.js`, and the replay fails if a named climb goes unused:

| Room | Climb | Rise | Kicks | Direction |
| --- | --- | --- | --- | --- |
| Furnace Walk | Furnace mass, west face (x 496) | 288 → 200 | 2 | out |
| Furnace Walk | Furnace mass, east face (x 560) | 288 → 200 | 2 | back |
| Slag Stairs | Assay buttress, west face (x 544) | 304 → 176 | 3 | to the loft |
| Slag Stairs | Assay tower, west face (x 592) | 176 → 56 | 2 | to the loft |
| Slag Stairs foot | Slag block, east face (x 288) | 312 → 216 | 2 | back |
| Offering Floor | Offering terrace, west face (x 320) | 312 → 256 | 1 | out |

Jumps on the route rise at most 32 px, except the two stacked crossings, which rise 32 px from shelf to shelf across the edge.

## Art

`src/game/quarry-art.js`, on the hub's pipeline:
- the layered descent backdrop, with six new recipes in `hub-backdrop.js`: cut quarry benches, timber derricks, a switchback stair on a far wall, aqueducts with water falls, and slag pours and a slag river;
- quarry stone (indigo, a touch warmer than the hub's), with riveted iron straps down every climbable face and riveted bands under deep lips;
- slag in the seams, slag-and-iron shelves on brackets and chains, furnace mouths and a kiln, floor grates, drip chains, timber beams, girders and trusses;
- the assay house, the chained earlier Vessels by the arena door, and the anvil, winches and molten pit of the arena.

Lighting comes from lanterns, furnaces, the kiln, the pit and the door seam, within the 31-light budget plus the hero light (verified at both ends of each room, worn and stripped).

Captures: `docs/reviews/m03/rooms/r1/` (first pass), `r2/` (after the builder's own fixes), `r3/` and `r4/` (final, after the critic rounds). New capture stages: `wrath-*` in `tools/capture.mjs`.

## Critic rounds

- **Round 2** ([critic-r2](m03/rooms/critic-r2.md)): needs work. The backdrop was the hub cathedral, foreground pillars hid play, pours floated, and the Vessels, anvil, loft and climb straps did not read. All fixed in round 3: a quarry backdrop set (cut benches, derricks, a broken aqueduct with its pour, slag pours and river), a spoil foreground strip, riveted straps on every climb face, a raised furnace mass, solid winch housings, a layered molten pit, the assay platform and windows, the arena door and the rest shrine. The stairs stay a smooth crumbling incline by the owner's direction.
- **Round 3** ([critic-r3](m03/rooms/critic-r3.md)): the arch and Furnace Walk pass; six local must-fixes. Applied in round 4: the Vessels are dark hooded silhouettes with a pale rim and chains to wall rings, the anvil-altar has an overhanging slab over a waisted body, the foot's water fall falls into the fog gap, straps have lit edges and rivet highlights, the loft bell has a real profile and the balance is brighter, and the red stool is timber.
- **Round 4** ([critic-r4](m03/rooms/critic-r4.md)): all six landed (the stairs tower strap only partly, polish). No new must-fixes. **Ready for owner review.** Nice-to-haves left: brighter tower strap, softer pour edges, an amber crack and horn on the altar, winch drums, the ceiling band and the loft's empty right side.
