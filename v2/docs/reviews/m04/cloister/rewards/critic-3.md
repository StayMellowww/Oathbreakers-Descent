# Critic 3: the Sloth wing's rewards (4.7e), round 3

I am an independent critic and did not build this work. I read `critic-1.md` and `critic-2.md`, then compared `round-2/` and `round-3/`. A pixel diff of the 1x captures shows that only these scenes changed: sloth-claim-clapper, sloth-claim-late, sloth-forge-lay, sloth-forge-blow, sloth-forge-rise, staff-high, staff-low, staff-air and staff-chime-slide. Every other scene is identical to round 2, which passed. I judged each changed scene at 1x, then as crops of the 2x capture enlarged 4 to 12 times, and read the pixel values of the clapper's head.

Grades: **Must** blocks approval, **Should** is to fix this round, **Could** is optional.

## Round 2 findings

| # | Finding | Round 3 |
|---|---|---|
| 1 | Clapper head reads as a ladle (Must) | **Fixed as a shape.** The head now widens from the rod to a flat foot. The rod is about 16 px against a head of about 11 px in the forge. The binding sits near mid-height, and its loose end hangs down the right side to about 1 px past the foot. Neither frame reads as a ladle now. Two problems remain with how it renders; see Shoulds 1 and 2. |
| 2 | Halo reads as a cameo (Should) | **Fixed.** The halo is a narrow deep-indigo capsule with a dithered rim, and the white frame is gone. It reads as a glow around the clapper, not a locket. The clearance from the pendulum bob holds. |
| 3 | Smear is vertical dashes (Could) | Left as it was, as stated. Still reads as fizz above the bell. Accepted as a Could. |
| 4 | Crook is a nub, bell reads as a flame (Could) | **Highlight fixed.** In staff-high, staff-low and staff-air the bell is lit bronze, with no yellow flame pixel. The crook is unchanged, as stated. |
| 5 | Forged staff hints at a lamp (Could) | **Highlight fixed** in sloth-forge-rise. The hooked post-and-bell outline still suggests a lamp post. Left as a Could. |
| 6 | Chime has not gone far (Could) | **Fixed.** In staff-chime-slide the ghost bell is about 25 px from the Vessel, with a three-dash trail behind it. It reads as sliding away. |

## Must

None.

## Should

1. **In the forge, the head's shoulder disappears into the wall, so it reads as a hatchet** (sloth-forge-lay).
   - In the four rows above the binding (y 259 to 263 at 1x), the head's body pixels are about #4d3335. The wall behind is about #4b3134, so the widening shoulder cannot be seen.
   - What shows is the rod's lit edge running straight down the head's left side, a thin dark diagonal on the right, and then a block topped by the binding. That outline reads as a hatchet or a flag hanging off one side of the rod, not a weight centred on it.
   - The binding renders peach (#f7bfa7) under the forge's warm light. Because the shoulder above it is invisible, it reads as the head's top edge again.
   - Fix:
     - Give the cold head more value than the wall, for example `body` about [0.34, 0.32, 0.40] when heat is 0, or a little more emission. Alternatively, fill the shoulder in IRON_DARK so the taper shows as a dark wedge.
     - Let the lit edge on the head step outward with the taper, rather than staying in the rod's column.
     - Cool the linen, or lower its emission at heat 0 (it gets `e + 0.2`), so it stays off-white under the forge light.

2. **In the claim, the striking face is lost in the halo, and orange embers drip from the head** (sloth-claim-clapper).
   - In `lift` mode the head's underside and foot render about #1f1e2d. The halo fill is about #252648, so the flat striking face, which is the feature that says "clapper", cannot be seen. The visible head is a white band over a short lavender block, which reads as a small cup or lantern.
   - Four orange pixels (#ffcb76 to #bc7246) fall from the head. They are the shared ember trail `LINK.glow` in `drawClaim` (altar-art.js, around line 392), which is drawn for every wing. Under the white-topped head they read as a lantern or censer dripping sparks, and orange is off-palette for Sloth. The same `LINK.glow` ring is drawn at the Vessel when the clapper arrives.
   - Fix:
     - In `lift` mode, raise `dark` to about [0.40, 0.40, 0.55], or draw the foot row in `lit`, so the flat face shows against the halo.
     - For the Sloth wing, draw the trail and the arrival ring in SLOTH or CHIME, or as a few falling indigo sand grains to match his stream. Keep them clear of the head (start at `l.y + 12`).

## Could

3. **The fading halo leaves a dark dotted outline** (sloth-claim-late). As the halo fades, its rim pixels drop to low emission and render darker than the lavender backdrop. Above the Vessel this leaves a dotted dark outline, like a selection marquee. Stop drawing the rim once `fade` is below about 0.3, or lerp it toward the backdrop's value.
4. **The swing's smear, the crook's size, and the forged staff's lamp outline** (staff-*, sloth-forge-rise) are carried over from critic 2 (Coulds 3 to 5) and are still optional.

## Checked and fine

- **sloth-forge-blow**: the glowing clapper reads on the anvil, with its eye and long rod visible, and the flash is unchanged.
- **staff-chime-slide**: the ghost bell is pale indigo and well clear of the Vessel, with a readable trail.
- **staff-high, staff-low, staff-air**: the bell's bronze no longer reads as a flame. The staff, rings and floor are as in round 2.
- **No regressions**: the altar sequence, saint niche, Obediah's kneel and spent pose, the sand stream, the Great Door, Roland, the card and the forge dialogs are pixel-identical to round 2.
