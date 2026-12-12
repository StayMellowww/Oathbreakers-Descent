# 4.5b Gilded Spire rooms: critic, round 1

Captures: `docs/reviews/m04/spire/rooms/r1/`. Regions are 1x pixels (x, y) in the named capture.

## Verdict

**Pass after fixes.**

The wing reads as its own place and not as the quarry: it has pale lilac window light, stained-glass heads, gilt rivets and rails, and a cloud sea. The hub arch (spire-arch, x 140-190, y 95-160) reads well as the door in. The problems are with what holds things up, with how the stacked rooms connect, and with height. The Bell Shaft and the belfry do not read as vertical, and three hung pieces float. The backdrop recipes have falls and trees, but almost none of them show through the windows.

## Must

1. **Banners float.** Captures: spire-pilgrim, -buttress and -east, banners at x ~100-120 / 295-315 / 580-600, y 37-110. Each banner rod sits about 20 px below the vault band (y ~16) with nothing above it. Fix: run two cords or a short iron drop from the vault band to each end of the rod, or set the rod on corbels at the band.
2. **Archive bookcases float.** Capture: spire-archive. The bookcases at x 200-310, y 93-250; x 318-352, y 55-240; and x 515-597, y 85-240 hang on a bare wall, 70-90 px above the floor (y 320). Fix: stand each case on the floor (or on the gallery at 272) with a plinth, or hang it from the vault on a beam with drops. Do not leave it mid-wall.
3. **Stacked openings are invisible.** In spire-choir the vault band is unbroken over the archive opening (x 240-319, y 0-20). In spire-shaft it is unbroken over the head opening (x 240-399, y 0-20), and the chains just run into stone. Fix: cut the band at each opening, give it lit stone lips on both sides and a dark throat, and let one or two brackets of the next room show through. In spire-head and spire-archive, give the floor openings (head x 240-399, y 320+; archive x 140-220 and the far opening) a lit lip and a darker drop so they read as ways down, not as fog.
4. **The Bell Shaft does not read as a shaft or as height.** In spire-shaft and spire-head, both screens are broad halls. The foot's right half (x 350-630, y 40-310) and the middle of the head (x 200-470, y 60-300) are empty wall. Nothing runs on from the foot into the head: the foot's lancet (x 280-345) and the head's (x 140-200) do not line up. The lock asks for one gilded frame on brackets carrying every bell, and for bracket ledges zigzagging up both walls. Here the shelves hang on chains in mid-air, and the bells (head x 240-405, y 28-66) hang straight off the vault band. Fixes:
   - Add inner shaft walls, or piers that frame the climb column, carried through both rooms at the same x.
   - Run one tall lancet continuously through foot and head at the same x.
   - Hang the bells from a gilded timber frame set on wall brackets (lock c), with the frame visible from the foot as a dark silhouette at the top.
   - Draw the "gilded brackets" (the grid already calls them that) as wall-set corbel ledges with diagonal braces, not chain swings, wherever a wall is near.
5. **The belfry bell does not read as a bell or as hung.** spire-trial, x 280-362, y 44-108. It is a flat-sided trapezoid, like a lampshade, on two stubs. Two long diagonal lines run from above it to the side walls (x 30-310 and 350-610, y 25-120) and cut across both side windows like guy wires. Fixes:
   - Draw it with shoulders, a waisted body, a flared lip and a clapper (see the Wrath loft bell, m03 critic-r4 §5).
   - Hang it by straps from a timber beam set into both walls of the vault, as in lock a.
   - Remove the diagonal lines, or make them the beam's braces into the walls above the windows.
6. **The belfry is one storey.** spire-trial, the whole frame. The lock says to stack it two or three storeys into a vertical belfry. As built, it reads as a wide hall with three windows. Fix: either make the room two or more screens tall, with the bell beam and upper tracery storeys above and the corbels continuing, or get the owner to waive that lock line and record the waiver.
7. **The vast landscape does not show.** All rooms:
   - Only cloud, pale tower slabs and an arcade fragment show through the windows.
   - The recipe falls (bell-shaft 314, head 154/304, choir 470/606, archive 222/404, trial 88) appear only as crisp pale vertical bars with no spout. Two examples are spire-shaft x 313-318, y 125-255 and spire-head x 150-170, y 105-240. They read as mullions or columns, the same fault as the Wrath pours.
   - No tree, frost moss or broken ruin appears in any window.

   Fix: place one fall per room inside a window footprint with its spout or drain in frame, and wobble the fall's edge with a mist cap where it lands. Move the recipe trees and broken chapels so at least one sits in a window in each room. In the Pilgrim Landing's left window, put foliage on the ruin.

## Should

- **Gild the far spire.** In spire-pilgrim (x 445-500, y 60-240) the far spire is pale white. The lock and WORLD both want it gilded. Light its lancets gold, as the recipe comment says it should be.
- **Clipped backdrop slabs.** The left windows of spire-pilgrim (x 140-260, y 55-240) and spire-pilgrim-east (x 80-220) are half filled by a pale block with a stepped edge and hard crops, which reads as unfinished. Shift that parallax depth or replace the block with a readable tower or ruin.
- **Banner colour.** The Pilgrim banners are maroon with a pale sigil. The lock shows indigo with gold work. Recolour them to indigo, with gold on the rod and hem only.
- **Shelf contrast.** The bracket tops in spire-head (x 64-112, y 258; x 144-192, y 290) and spire-shaft (x 248-345, y 40-110) barely separate from the wall at 1x. Lift the top lip one or two steps and add the gilt end caps.
- **Climb face.** The left face of the head pier (spire-head, x 480, y 96-320) has rivets too faint to read as a climb line. Raise the strap and rivet value as the Wrath tower strap fix did.
- **Lamp through a bell.** In spire-head (x 553-565, y 30-70) the lamp chain runs through the small bell. Move one of them.
- **Choir ladder over glass.** In spire-choir (x 288-335, y 25-215) the shelves cross the big window and its mullions, which muddies the route. Shift the window or the column so the brackets sit against stone.
- **Empty walls.** The pilgrim wall between arches and the archive's lower wall (y 250-320) are flat fields. Add pilaster strips, string courses or frosted moss at the base.
- **Belfry arena.** The floor and corbels are clear. Keep the corbels' diagonal braces visible after fix 5 removes the guy lines.
