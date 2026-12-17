# Critic 2: the Sloth wing's rewards (4.7e), round 2

I am an independent critic and did not build this work. I read `critic-1.md`, then compared `round-1/` and `round-2/` side by side: first at 1x, then as crops of the 2x captures enlarged 3 to 10 times. A pixel diff showed that only the altar, claim, forge-lay/blow/rise and staff scenes changed. The saint, kneel, spent, lock, Roland, card and forge dialog scenes are identical to round 1, which passed.

Grades: **Must** blocks approval, **Should** is to fix this round, **Could** is optional.

## Round 1 findings

| # | Finding | Round 2 |
|---|---|---|
| 1 | Arch hidden by the stair door (Must) | **Fixed.** In sloth-altar-barred the bars, chains and lock fill the whole opening. In sloth-altar-paid the interior is dark with indigo motes and lit steps, and is clearly open. The rite frames and the menu read cleanly. |
| 2 | Clapper reads as a flask (Must) | **Partly fixed, still Must** (see 1 below). It hangs straight and has an eye and a long rod. The head now reads as a ladle's bowl. |
| 3 | Hard saturated halo (Should) | **Partly fixed** (see 2 below). It is dark now and 8 px clear of the bob, but too large and hard-rimmed. |
| 4 | Sand reads as sparks (Should) | **Fixed.** In sloth-claim-sin, deep indigo grains sag from Obediah to the Vessel and read as a pouring stream against the lavender. |
| 5 | Staff shaft invisible, bell a dot (Should) | **Fixed** (see Could 4 for what remains). The shaft's pale top edge reads at 1x in all three frames. The bell hangs under the tip with rings around it. On the ground, the swing stops level over the floor. |
| 6 | Forged staff reads as a street lamp (Should) | **Mostly fixed** (see Could 5). The crook is rounded, and the bell is 7 px at the lip with a clapper pixel below it. |
| 7 | Chime neither ghostly nor sliding (Should) | **Fixed** (see Could 6). The bell is pale indigo with a visible trail. In staff-chime-ring the dome of rings reads well. |
| 8 | Strike over the floor cog (Should) | **Fixed.** Every staff frame is on clear floor in the Dormitory, against the warm wall. |
| 9 | Dim hourglass (Could) | Left matching Greed's crown. Accepted. |
| 10 | Halo hides the Vessel on arrival (Could) | **Fixed.** In sloth-claim-late the halo is a faint rim, and the Vessel reads. |

## Must

1. **The Quiet Clapper's head reads as a ladle's bowl** (sloth-forge-lay most of all, and sloth-claim-clapper).
   - In sloth-forge-lay at 1x, the outline is a long handle with a ring at the top and a round bowl at the bottom. That is a soup ladle.
   - The head is widest at its top edge, where the linen band crosses, and narrows to a round bottom. This is the opposite of the brief, a pear that widens to its foot. The peach linen across the head's top reads as liquid in the bowl.
   - In this frame the rod is about the same length as the head (about 10 px each). It is not 1.5 times the head.
   - In sloth-claim-clapper the rod is long, but the head has a pale flat line across its top and a rounded bottom, so it reads as a cup or spoon.
   - Fix:
     - Taper the head from the rod: 2 px at the shoulder, widening to its widest point about two-thirds of the way down.
     - End the head in a flat striking face 4 to 5 px wide, with a dark underside line. Remove the pale line along the top edge.
     - Move the linen to mid-height on the head. Draw it in an off-white linen tone, not peach. Let its loose end hang 2 to 3 px below the head's outline, not run down its side.
     - In the forge drawing, lengthen the rod to at least 1.5 times the head, or shorten the head.
     - Recapture sloth-forge-lay, sloth-claim-clapper and sloth-claim-late, and judge them at 1x.

## Should

2. **The halo reads as a framed cameo, not a glow** (sloth-claim-clapper).
   - The dark oval is about 18 x 30 px around a clapper about 8 px wide.
   - Its rim is an unbroken 1 px line of pure white (#ffffff), so it reads as a locket or mirror frame against the lavender backdrop.
   - Greed's penny halo in greed-claim-penny is a small dark disc that hugs the coin, with a soft warm rim.
   - Fix:
     - Shrink the ellipse to the clapper's bounds plus 3 px.
     - Dither the rim, one pixel on and one off, in pale indigo at about 60 percent value instead of white.
     - Keep the fade and the 24 px clearance.

## Could

3. **The swing's smear is straight vertical dashes** (staff-air, staff-low). Above the bell they read as steam or fizz. A short curved arc of 1 to 2 px, bending back toward the Vessel along the bell's path, would read as motion. In staff-high no smear shows at all.
4. **The staff's crook is a 2 px nub at 1x** (staff-*). The bell reads as a small lit orange triangle, and neither the waist nor the crown shows. To fix, make the curl one pixel larger above the bell, and darken the bell's brightest yellow pixel to bronze-lit so it does not read as a flame.
5. **The forged staff still hints at a lamp** (sloth-forge-rise). The bell is a plain cone with a bright yellow highlight under an overhanging hook. To fix:
   - Curl the crook's tip back inward, like a shepherd's spiral.
   - Give the bell a 1 px shoulder and waist.
   - Tone the highlight down from near-white yellow to lit bronze.
6. **The chime has not gone far in the slide capture** (staff-chime-slide). The ghost bell is about 16 px from the Vessel's centre and about 7 px from its edge, short of the 24 px asked for in round 1. Capture a few ticks later. This is a capture issue only.

## Checked and fine

- **The altar sequence** (barred, menu, rite-chains, rite-drive, rite-hang, paid): the arch sits on its door, and no stair door is drawn over it.
- **The clapper's clearance** (sloth-claim-clapper): there is about 8 px of clear backdrop between the halo and the pendulum bob.
- **The claim's arrival** (sloth-claim-late): the Vessel is readable through the faded rim.
- **The forge's blow** (sloth-forge-blow): the flash and the glowing work read as in Greed's version.
- **The unchanged scenes** are as round 1 found them: the saint niche, Obediah's kneel and spent pose, the Great Door, Roland, the card and the forge dialogs.
