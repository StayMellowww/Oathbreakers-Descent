# 4.5b Gilded Spire rooms: critic, round 2

Captures: `docs/reviews/m04/spire/rooms/r2/`, compared with `r1/`. Regions are 1x pixels (x, y) in the named capture. Stills only; motion not judged.

## Verdict

**Pass after fixes.**

This is a large step up. The shaft reads as a shaft, the bells read as bells, the belfry reads as two storeys, and ruins, trees and water now show in the windows. What is left is small drawing errors: pieces that still float, two lines that look like ledges but are not, a missing doorway, and a far spire that is hidden and not gold.

## Round 1 Musts

1. **Banners float: partly fixed.** The cords are there (spire-pilgrim, x 293 and 314, y 20-38) but measure about (16,13,31) on a (28,26,42) wall, 1 px wide, among the icicles. At 1x the banners still look unhung. See Must A.
2. **Archive bookcases: fixed.** The presses stand on the floor (spire-archive, x 68-132 and 225-278, down to y 320).
3. **Stacked openings: partly fixed.** The floor openings read as ways down (spire-head x 240-290 and 350-400; spire-archive x 138-222 and 538-622). The shaft's ceiling opening reads because the lancet runs through it. The choir's ceiling openings are cut but weak (Should 1), and the head's opening has a false sill across it (Must C).
4. **Bell Shaft height: fixed.** Piers at x 228-240 and 400-412 and one lancet at x 290-350 carry through both rooms, the shelves are set on the piers, and the bells hang from a beam. The new corbels under the shelves float (Must B).
5. **Belfry bell: fixed.** It has shoulders, waist, flared lip, clapper, headstock and straps (spire-trial, x 286-356, y 26-114). The guy lines are gone.
6. **One-storey belfry: fixed for this frame.** Two tiers of arches and a string course read as two storeys. The string course itself misleads (Must D).
7. **Vast landscape: mostly fixed, no longer a Must.** Broken chapels, frosted trees, aqueducts and spouted falls show in the Pilgrim, Choir and belfry windows. The remaining fall faults are Shoulds 2 and 3.

## Open Musts

**A. Banner cords do not read.** spire-pilgrim, -buttress and -east, above every banner rod, y 20-38. Fix: draw each cord 2 px wide in `GILT.base` with a small gilt ring at the beam, and keep hanging moss off those columns. Move the x 120 lantern or the x 104 banner so the lamp chain does not run down the banner's edge (spire-pilgrim, x 118-123, y 22-110).

**B. Shelf corbels and one shelf float.**
- Every pier-backed shelf has two stepped corbels hanging clear of it: the shelf ends at y+7, the corbels start at y+10, and they do not touch the pier either. They read as buckets in mid-air, and the gilt brace runs behind them. Examples: spire-shaft x 244-276, y 50-62 and x 349-380, y 34-46; spire-choir x 212-245, y 58-70; spire-head x 68-100, y 265-278. In spire-trial the outer corbel of each side shelf does the same (x 57-68, y 82-94).
- The choir's top shelf (spire-choir, x 256-304, y 24) hangs from one chain at x 259; its right end has nothing. `backed` matches by x alone, so the pier shelf below at x 288-336 wrongly cancels the right chain at x 300.

Fix: skip the `supportShelves` corbels for pier- and wall-backed Spire shelves, and draw one solid bracket that touches both the pier and the shelf's underside, with the gilt brace as its edge. Match `backed` to the shelf's own row so the top shelf gets its second chain.

**C. False ledge across the way down.** spire-head and spire-head-exit, x 290-350, y 320-323. The back wall stops at y 320, so the lancet's sill is a dark bar level with the floor, across the middle of the drop. It looks like a bridge to stand on. Below it is a glowing block with no mullion (y 323-360), which also breaks the lancet's run into the foot. Fix: carry the pierced wall, the lancet and its mullion down to y 360 with no sill.

**D. The belfry's string course looks like a platform.** spire-trial and -zero, x 80-560, y 148-158. Its top line is brighter than the real shelves' (68,64,94 against 44,41,72 at y 152) and runs 4 px above the middle shelves, so each shelf merges into a ledge that looks as wide as the room. Fix: drop the pale lip to a step above the wall tone, keep only the thin gilt line or a row of small corbel blocks, and move the course at least 10 px off the shelf row (for example y 142) or stop it short of the shelves. Let the shelf lips be the brightest horizontals.

**E. The belfry's way out is invisible.** spire-trial and -zero, x 10-32, y 268-312: plain masonry, no doorway or violet light. `spire-art.js` paints the doorway before `spireSolids`, whose masonry covers it; `quarry-art.js` draws the anvil's after its solids. Fix: paint it after `spireSolids`.

**F. The far gilded spire misses the Pilgrim lock.** spire-pilgrim, x 444-498, y 66-240. The lock's subject is the gilded spire framed in the middle arch. Here it is pale lilac with no gold, its top runs off behind the glass, and the aqueduct's new end tower (x 470-492, y 80-240) now covers its right third. It was clear in round 1, where the missing gold was a Should; the new tower makes it a Must. Fix: start that aqueduct further east or drop its west end tower, lower the spire so its tip and cross show below the stained glass (y 70 or lower), and light its lancets and edges in cold gold that survives the haze at 1x.

## Should

1. **Choir ceiling openings.** spire-choir x 240-320 and spire-choir-east x 320-400, y 0-16: the dark throat matches the black above it, and the near framing hides the lit lips, so the east one reads as a gap in the moss. Run the lips down to y 24 as stone jambs, and show an archive bracket in the east one too.
2. **Falls read as columns.** spire-shaft x 301-309, y 146-255 and spire-head x 301-310, y 186-300: straight sides and a bright cap look like a pier with a capital. Waver the edges by 1 px, draw the spout wider than the fall, and end in a mist cap.
3. **Archive windows.** spire-archive: trees hide the falls in the first two windows, leaving a stub (x 182-188, y 130-145). The third (x 556-604, y 100-200) shows only bare piers and a pale slab. Move the trees off the falls and put a ruin or the x 541 fall in the third window.
4. **Clipped pale slab.** spire-pilgrim x 150-210, y 80-145: a hard-edged blank block still fills the top of the left window. Shift that ghost spire, or give it a readable top.
5. **Lamps over glass.** spire-choir x 150 and spire-archive x 198: the chain and lamp cross the window. Move each about 20 px onto stone.
6. **Bell frame.** spire-head x 240-400, y 18-28: the beam is lost in the vault band and its icicles. Lower it 6-8 px, clear the moss over it and brighten its gilt edge.
7. **Shelf lips.** The low shelves in spire-head (x 64-112, y 256; x 144-192, y 288) are still dim at 1x. Lift the lip one step.
8. **Empty walls.** spire-shaft x 415-630, y 20-310 and the pilgrim wall between the arches are still flat. Add a pilaster, blind arch or string course, kept darker than any shelf lip.

The red banners follow the owner's palette, so round 1's indigo note is withdrawn.
