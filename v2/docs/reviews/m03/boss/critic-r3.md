# Malakor, critic pass r3

Captures: docs/reviews/m03/boss/r3, compared against r2. All coordinates are native 640x360 screen pixels. I judged each scene at 1x and 2x, and checked single pixels in crops enlarged 5-20x with nearest-neighbour scaling. References: refs/locked/malakor-turn.png and refs/locked/malakor-tells.png. I read src/game/malakor-art.js for context.

## Round-2 must-fixes

1. **Hood point under overhead arms. Partly.**
   - Leap: **landed.** The hood tip stands clear at about 367, 87, with background between it and the raised forearm (374 and right).
   - Slam tell (and boss-zero): **not yet.** The forearms now angle back and have a lit edge, and the crown has a lit rim, so the "tall slab" is gone. But the forearm leaves the body exactly at the hood tip. The crown rim runs up to about 482-484, 211-214 and turns straight into the forearm's front edge with no background between them. The outline reads as a round dome with an arm growing out of its back. Under the hero light only (boss-zero) the rim is weaker, and the two read as one long shape.
   - Sweep tell: **not yet, for the same reason.** The gauntlet no longer sits on the hood as a knob, but the forearm starts at the hood tip (about 488-491, 199-201), so the hood point becomes the base of the arm. See new must-fix 1.
2. **Fist hidden behind hood or torso. Landed.**
   - Hack tell: the hammer is now raised over the back shoulder (head 436-462, 178-202). The gauntlet is drawn over the side of the hood at 468-478, 218-225, and the hood tip is clear.
   - Dormant: the haft now starts about 6 px below the slit (slit 491-499, 239-240; haft from about 499, 246), under the mouth. It no longer grows out of the visor. No lit gauntlet reads there at 1x (see Nice-to-haves).
3. **Back-Hack smear. Partly.** It is now solid, bright and over the reach (404-450, 259-296, inside the hit box). But it is on the wrong side of the blow, and it is painted over the hammer head. See new must-fix 2.
4. **Ember cracks. Landed.**
   - Defeated: the cracks are faded to nothing, and the dimmed slit (448-456, 237-239) is the brightest mark on him.
   - Kneel: the cracks are dull slag and sit far below the slit in brightness.
   - Charge tell: one Y and one slash. They no longer read as a matched pair of brows.
   - Dormant still shows two small marks at the same height (472-476 and 482-488, y 256-262), but they are faint (see Nice-to-haves).
5. **Returning sweep at the wall. Landed.** The hook sits at 606-609, 290-293, and the wall's lit edge is at 608. That 1-2 px overlap reads as the hook striking the wall, not passing through it. The smear now trails on the boss side, at 594-602, y 292. No wall sparks show in this frame.
6. **Stun star on the wall. Landed.** All four stars are inside the arena, at 585-605, 197-204.
7. **Stale rain capture. Landed.** The bead swells at 150, 113-117, directly under the last link (about y 111). The next drop is falling at 137-142. Round-1 item 16 is now confirmed.
8. **Brand head blob and hip haft. Landed.**
   - In the hand the head is a ring with a white bar: charge tell 431-437, 273-276; charge 420-426, 292-296. It reads as the sigil, not a torch.
   - At the hip, an iron stub with a lit edge (456-458, 260-266) now hangs over the dull ring (453-458, 265-268). It is short, but at 2x it reads as a tool and not a belt ring.

## Round-1 items still open in r2

- **6 Branding iron: landed** (see r2 item 8).
- **7 Sweep tell:** the hand, the loop (above the hood, right size), the lean and the lifted hammer all work. Only the hood point remains (new must-fix 1).
- **9 Slam-tell fists:** the gauntlets are high and back (about 490-500, 188-197), and the forearms have a lit edge. Only the hood point remains (new must-fix 1).
- **13 Back-Hack:** the head goes through the hit box and the Vessel. Only the smear's direction remains (new must-fix 2).
- **15 Dormant:** the block and brand are there (494-508, 286-296). The staged frame is at the top of the raise, so the strike sparks still are not shown. The code (sparks for block < 6 on the 48-tick cue) looks right. This does not block.
- **16 Phase-two drops: landed** (see r2 item 7).

## Verdicts per beat

- **Scale and lock checks: pass.** He is about 99 px tall, about six times the Vessel. Every pose has a wide level slit, an oxblood tabard, one square hammer in one fist, a chain in every view, and the brand at the hip or in the hand. There are no halo spikes and no chevrons. The pointed hood holds in every pose except the slam tell and the sweep tell (must-fix 1).
- **Body fidelity: pass with notes.** The shoulder still reads a little small next to the turnaround.
- **Dormant and reveal: pass with note.** The haft now leaves from under the mouth, and the block and brand say "at his work". The rise and the glare read.
- **Name card: pass.**
- **Chain-Sweep tell: needs work (1).** It is otherwise strong and distinct from idle.
- **Chain-Sweep and the return: pass.** The bright, lifted whip against the flat, dark chain reads in both directions. The return stops at the wall, and the smear trails.
- **Anvil Slam tell: needs work (1).** The mark is excellent and the silhouette is no longer a slab, but the hood point is lost where the arm leaves.
- **Leap: pass.** The hood tip is clear, the slit is level, and the chain hangs from the raised hand.
- **Pull: pass.**
- **Brand Charge tell and charge: pass.** The sigil head reads in the hand.
- **Wall stun: pass.**
- **Back-Hack tell: pass.** It is a true wind-up over the shoulder, and the hood is intact.
- **Back-Hack: needs work (2).**
- **Stagger kneel: pass with note.** The cracks dim with the slit.
- **Roar and phase two: pass.**
- **Phase-two rain: pass.** The drops come from the chain ends.
- **Brand Leap sigil and column: pass with note** (the sigil is still a flat dash).
- **Defeated and last line: pass.** The dimmed slit is now the brightest mark on him. The hammer is still an upright crate (nice-to-have).
- **Zero Relics: pass, with the same hood-point note as the slam tell (1).**

## New must-fixes

1. **The forearm still leaves the body at the hood tip in the slam tell and the sweep tell.** In the slam tell the crown rim meets the forearm at 482-484, 211-214. In the sweep tell they meet at 488-491, 199-201. In both there is no background between the hood point and the arm, so the locked point reads as the root of the arm. It is worst in boss-zero, where the rim is weaker. The leap shows the fix works: there the arm is about 7 px behind the tip.
   - Move the overhead hands further back: slamTell front and back to about [-32, -98] and [-34, -95] (from [-24, -100] and [-28, -97]), and the sweepTell back hand to about [-34, -102] (from [-28, -104]). That leaves at least 2-3 px of background between the hood tip and the forearm's front edge.
   - If any overlap remains, carry the HOOD.lit rim 5-6 px down the hood's back edge from the tip, with a 1 px VOID line between that rim and the forearm, so the point holds as a separate shape.

2. **The Back-Hack smear leads the blow, so it reads as an upswing, and it stripes the hammer head.**
   - Direction: the crescent covers angles π-1.5 to π-0.3, but the hammer ends at π-0.6, coming down from the tell at -2.2 (above and behind him). About three quarters of the smear therefore lies between the head and his feet (to about 450, 295), where the head has not been yet. In the frame the hammer seems to have swung up from the floor.
   - Overlap: the smear is drawn over the head (405-430, 259-280), so the iron head reads as striped peach.
   - Fix: lower the end angle to about π-0.9, so the head lands at about y 270-292, next to the Vessel. Draw the crescent on the trailing side only, from the end angle back towards the tell, about π-0.9 to π+0.3. That covers about local y -15 to -58 (screen y 238-281), behind and above the head. Draw the smear before the hammer, or skip pixels inside the head, so the head stays solid iron with the white leading edge just behind it.

## Nice-to-haves

- **Dormant cracks:** the two crack tops sit at local y -23 and -22, so in the leaning dormant pose they show as two small marks side by side (472-476 and 482-488, y 256-262). Start the jagged split at about -18 to break the pairing.
- **Dormant capture:** stage one frame at a strike (block 1-3), so the sparks off the block can be seen.
- **Dormant fist:** give the gauntlet under the mouth (about 488-500, 244-252) a 1 px lit edge, so the hand reads at 1x.
- **Hack tell fist:** the gauntlet on the side of the hood (468-478, 218-225) has no forearm. Show 3-4 px of forearm below it, so it does not read as a patch on the hood.
- **Hip brand:** the iron stub is about 6 px long. Lengthen it to 8-10 px with the band visible.
- **Sweep return:** throw the 3-4 wall sparks on the frame the hook meets the wall. None show in the capture. Pull the hook in by 1 px (far edge 607).
- **Carried from r2, not done:**
  - Defeated hammer: lay the head on its side, as before.
  - Stagger kneel: hold sparks through the punish window.
  - Brand Leap sigil: spread it over 3 rows with flicker.
  - Phase-one whip over the altar: arc the whip over the altar top, or let the altar take a spark.
  - Pull: the far tabard still reads as a red cavity.
  - Charge hood: narrow the ram wedge by 4-6 px.
  - Pauldron: add a top rim.
  - Back rim: carry the lavender rim down his back edge near the right tower.
  - Room: the left-tower flare at 125-158, 270-280.

## Overall

Six of round 2's eight must-fixes landed cleanly: the hidden fists, the cracks, the wall clip on the return, the stun star, the rain capture and the brand head. Round-1 items 6 and 16 are now closed. The hack tell is now a real wind-up, and the defeated beat ends on the dimmed slit as it should. Two problems remain, both small. In the two overhead tells the arm still erases the hood point, which is a lock. The new hack smear leads the blow. Each is a few numbers in the poses plus a draw-order change.

**Not yet ready for owner review: 2 new must-fixes.** Once they land, the boss is ready for owner review. The builder can check the fixes against fresh boss-slam-tell, boss-sweep-tell, boss-zero and boss-hack captures. A full critic round is not needed.
