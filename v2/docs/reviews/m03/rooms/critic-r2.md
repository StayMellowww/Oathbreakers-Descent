# Wrath wing, first in-game pass: critic round 2

Captures: `r2/wrath-*`. All coordinates are in the native 640×360 frame (halve the -2x pixels).

## Verdicts

| Room | Verdict |
|---|---|
| West Walk, Wrath arch | Pass (one nice-to-have) |
| Furnace Walk | Needs work |
| Slag Stairs (head and foot) | Needs work |
| Assayer's Loft | Needs work (weakest room) |
| Offering Floor | Needs work |
| Cinder-Anvil | Needs work |

**Overall: needs work.** The floors, lips and lantern lighting read well, and the anvil-zero frame stays readable. But the backdrop is the hub's cathedral copied unchanged, the stairs read as ramps, two foreground pillars hide play space, and neither story beat (Vessels by the door, the anvil-altar) reads yet.

## Must-fix

1. **Foreground pillars hide the play plane.** In furnace-east (x 541–560, y 0–345) and in antechamber (x 540–560, y 0–345), a black jagged column runs over the terrace lip at y 257 and over the floor right beside the arena door. In the antechamber it also cuts across the hero. Fix: remove both, or push them behind the play plane, and keep foreground silhouettes out of any walkable span.

2. **The backdrop is the hub, not a quarry.** Every Wrath room shows the same mauve-grey cathedral arcade (y 105–140), rose window and spires as the West Walk. Every room also keeps the hub's graveyard foreground strip, with crosses and headstones at y 315–360. That breaks the indigo-stone and copper-haze rule, and the landscape list is mostly missing: no collapsed spans, almost no ivy (one tree silhouette per room), and no water that reads as water. Fix: build a Wrath backdrop set. Use indigo cut-stone quarry terraces under a far massif with a backlit window, a broken aqueduct span with a pour, and ivy on the ruins. Swap the graveyard strip for slag heaps, cut blocks, carts and crane silhouettes.

3. **The water pours float and read as pipes.**
   - anvil: a pale pipe at x 318–323, y 62–236 ends in a basin hanging in mid-air at y 236–240.
   - stairs: a spout at x 515–525, y 103–272 has nothing holding it up.
   - foot: x 300–307, y 70–265.

   Fix: start each pour at a visible spout in a wall or aqueduct, end it in a pool that sits on ground or in the fog band, and animate the highlights so it reads as falling water.

4. **Unsupported pieces.**
   - stairs: the long beam at y 52–57 ends in air at x 60.
   - stairs: the chain holding the low pit ledge (x 352–384, y 352) starts in mid-air at y 296.
   - foot: the left chain of the shelf at x 272–320, y 120–128 starts in mid-air at y 104.

   Fix: run every chain to the ceiling or a beam, and rest every beam end on a wall or column.

5. **The stairs read as ramps.** This affects furnace-landing (x 128–222, y 240–288), stairs (x 112–220, y 248–304), loft (x 120–215, y 272–320), antechamber (x 280–345, y 257–290) and offering (x 600–640, y 257–275). The risers are there in the fill, but a continuous diagonal highlight is drawn across the step noses. Fix: drop that stroke. Give each tread a lit 1–2 px top edge and a darker riser face, as on the hub east-bridge left stair.

6. **The Assayer's Loft does not read.** A near-black wall fills the frame, cut by three hard-edged rectangles with no frame (x 60–130, 250–340, 420–510; y 90–210). The bell (x 292–308, y 108–131) hangs inside a cutout, so it sits in the backdrop plane. The platform and the balance are close to invisible (x 75–110, y 240–270), and an unframed pale hole sits in the floor at x 560–625, y 320–360. Fix: follow the locked ref. Put a bracketed timber platform with a ladder in the play plane, lit by the loft lamp, and hang the bell and the balance from it. Give the windows sills and mullions, and frame the shaft opening with masonry.

7. **The Offering Floor story beat is missing.** In antechamber, the Vessels at x 400–456, y 274–288 read as black posts or headstones: no hoods, no slump, no chains. The arena door (x 568–622, y 216–289) is barely taller than three heroes, its rivets barely show, and the violet exit arch at x 614–638 overlaps it. The rest shrine and candle from the lock are absent from offering. Fix:
   - Draw the Vessels at hero size (8×16), collapsed, hoods torn, with chains to wall rings.
   - Make the door at least 64×96 with iron bands, rivet rows and the amber seam.
   - Move the exit arch clear of the door.
   - Add the shrine on the left.

8. **The Cinder-Anvil set pieces are off.**
   - The altar (x 302–336, y 272–302) is about 34×31 with a canopy, so it reads as a well or a chest. Build a squat 32×24 block with a flat anvil face and no amber cross.
   - The winch towers (x 15–42 and x 598–625, y 97–295) are thin open lattices half buried in the frame. The lock asks for solid riveted housings with a flat, strapped, climbable face and arms that carry the chains.
   - The pit is a flat bright stripe (y 320–350) right under the deck, with dash flecks. Show the bridge's underside and supports, a dark gap, and a deeper glow that fades with depth.
   - The ceiling chains (x 150, 240, 400, 490) hang from the ragged silhouette. Anchor them to a vault rib or beam.
   - The amber "neon" pillars (x 135–145 and x 495–505, y 150–278) put amber into architecture. Make them slag channels with a visible source, or dim them.

9. **The climb faces have no iron straps.** This covers furnace-mass (x 296–359, y 232–290), the stairs tower (x 545–625, y 177–305) and the foot slag block (x 192–288, y 216–312). The furnace mass is also only 58 px tall: it reads as a low crate, not something climbed by wall jumps. Fix: add riveted vertical straps on every climbable face, and make the furnace mass a real tower, as the label promises.

10. **Palette and props.**
    - Base stone reads warm brown in furnace-landing (x 0–220, y 240–300), foot and antechamber. Keep the base indigo and let only the light warm it.
    - Amber T-shaped crack marks cover every floor about every 40 px (for example furnace-mass, y 290–300) and read as flecks. Keep slag seams only near the grates and pits.
    - The amber slits on the foot shelves are amber outside slag.
    - furnace-east is labelled "cart rail floor" but shows no slag cart and no rail. Add both, side-on.

## Nice-to-have

- **wrath-arch** (x 278–325, y 230–295): the gate cannot be told from the hub gates, and amber specks drift inside the grille. Give it an iron-banded, riveted Wrath frame and a steady amber seam instead.
- **Ceiling band** (y 8–25, every room): a noisy, broken strip. Turn it into a clean riveted lintel or truss.
- **Drip chains** in stairs (x 200, 256, 300, 440): end each one above a glowing ring mark on the landing, the room's lesson in the ref, rather than over random cracks.
- **Furnace Walk trusses** (x 100–115, 220–235, 400–415, 500–515): the X-bracing reads like ladders. Darken them or make them solid riveted columns, so they don't suggest climbing.
- **Furnace Walk furnaces**: the ref's big gothic furnace arches along both walls are reduced to two small grates. One full-height furnace arch per wall would carry the room.
- **anvil-zero** is close to identical to anvil, because the pit and pillars light everything. That is fine for readability, but confirm it is intended.
