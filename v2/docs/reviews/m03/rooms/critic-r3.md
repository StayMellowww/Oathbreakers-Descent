# Wrath wing, critic round 3

Captures: `r3/wrath-*`. All coordinates are in the native 640×360 frame. Per the owner's 2026-12-04 direction, the stairs are judged as a near-smooth crumbling incline walked like a slope.

## Verdicts

| Room | Verdict |
|---|---|
| West Walk, Wrath arch | Pass (gate deferred to 3.7, agreed) |
| Furnace Walk | Pass |
| Slag Stairs (head and foot) | Needs work: one fix at the foot, one on the tower straps |
| Assayer's Loft | Needs work: small |
| Offering Floor | Needs work: the Vessels |
| Cinder-Anvil | Needs work: the altar |

Round 2's structural problems are fixed: the occluding column, the graveyard strip, the floating beam and chains, the trusses, the loft windows, the arena door, the shrine, the winch walls and the pit depth. The stairs now read as the owner's crumbling incline. They are walkable and clearly distinct from the floors in every room. What is left is local detail, with no layout changes.

**Ready for owner review: not yet. One short pass on the must-fixes below should do it.**

## Must-fix

1. **The Vessels still don't read** (antechamber, x 395–560, y 274–289). The hoods, chains and wall rings are there in a zoomed crop. At 1× they are dark brown lumps on a dark brown wall, about 8×10, so they read as rubble. Fix:
   - Lift the linen one value step and give each Vessel a 1 px rim on the door-seam side.
   - Make at least two of them 8×16 slumped figures, sitting against the wall, not just heaps.
   - Make the chain links one step lighter than the wall.

   This is the room's story beat, so it has to land at 1×.

2. **The anvil-altar is a plain box** (anvil, x 304–336, y 272–296). It is 32×24 with two rivets and no anvil read, so it looks like a crate. Fix: keep the footprint, and make the top 4–5 px a slab that overhangs 2 px on each side, over a narrower waisted body. Give it a 1 px lit top edge. Put a faint amber line in the deck crack just under it, so it sits on the glow.

3. **The foot's water fall lands on a walkable top** (foot, x 205–215, y 95–216). The pour comes down onto the slag block's top, right where the hero stands, so it reads as a pale pillar blocking the block. Fix: move it into the fog gap (about x 300–320), or end it on a bench behind and above the block top. Its drain cap (x 203–220, y 78–95) also reads as a lamp finial. Make it a squared drain mouth in the quarry face.

4. **Climb straps are dark on dark where it matters.**
   - stairs-tower, the left face of the tower: x 545–550, y 180–305.
   - anvil, the inner faces of the side walls: x 30–32 and x 606–610, y 50–295.

   The straps only read where a lamp hits them. With only the hero's light, the faces read as silhouettes but not as climbable. Fix: give each strap a 1 px lit inner edge in the iron colour, and put rivet highlights every 8 px.

5. **The loft's bell reads as a lampshade** (loft, x 45–60, y 192–215). It is a flat cone with no lip, and the balance at x 75–110, y 240–270 is very dim. Fix: draw a bell profile (crown loop, flared lip and clapper), hung from the visible bracket. Raise the balance one value step and catch the lamp on its pans.

6. **The red stool by the shrine is off-palette** (offering, x 125–138, y 306–312). The lock ruled it out. Make it dark timber, or remove it.

## Nice-to-have

- **Pours still read as columns.** In furnace-landing (x 398–410, y 105–265) and furnace-mass (x 355–367, y 105–265), each pour has a squared top and straight, crisp edges. Add a curved spill lip at the aqueduct gap, a soft edge and a small foam or mist cap where it meets the fog. The animated flow should then sell it.
- **The anvil's amber pillars** (x 137–143 and x 497–503, y 150–278) still read as lit tubes. Dim them one more step, or show the slag source at the cap.
- **The anvil winches** are gallows arms (x 32–65, y 48–65). A small drum at the arm root would make them read as winches.
- **Spoil strip repetition:** in offering and antechamber, the derrick posts with braces repeat every about 40 px (y 318–350). Vary the spacing and mix in blocks and heaps.
- **The ceiling band** (y 8–25, every Wrath room) is still noisy and broken. Turn it into a clean lintel or truss.
- **The Loft's right two-thirds** (x 280–630, y 210–320) is empty black wall. One lit tool rack or slag channel would balance it.
