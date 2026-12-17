# Critic 1: the Sloth wing's rewards (4.7e), round 1

I am an independent critic and did not build this work. I looked at every scene in `round-1/` at 1x, and at crops of the 2x captures enlarged 3 to 8 times. I compared them with the Greed captures for 4.6e in `m04/vault/rewards/`.

Grades: **Must** blocks approval, **Should** is to fix this round, **Could** is optional.

## Must

1. **Sloth's arch is hidden by a plain stair door** (sloth-altar-barred, sloth-altar-rite-*, sloth-altar-paid). This is the same fault Greed had in 4.6e.
   - Inside the arch, a stair door is drawn over the lower two-thirds: a dark door with a lit window and stair lines. The bars show only in the spandrel above it, and no chains show on the arch's face.
   - In sloth-altar-paid, the open arch looks almost the same as the barred one. A few motes are the only difference.
   - Compare Gluttony's arch in the same frame, and Greed's arch in greed-altar-barred/paid: bars cover the whole opening, and when open the interior glows.
   - The cause: `rooms.js` puts the arch at `x: 752`, but the grid's door 3 is built at x 756. `hub-art.js:858` passes `cueOnly` only when `Math.abs(a.x - d.x) < 4`, and 4 is not less than 4, so the full door is drawn.
   - Fix: move the arch to `x: 756`, as was done for Greed (920 to 924). Then check that the altar's chain run to x 788 still meets the lock, and recapture the six altar scenes.

2. **The Quiet Clapper reads as a stoppered flask or potion at 1x** (sloth-claim-clapper, also sloth-forge-lay).
   - At 1x the parts read wrong. The eye reads as a bottle's loop or stopper, the short rod as a neck, the dark egg as the bottle's body, and the diagonal linen band as a label.
   - The saturated egg-shaped glow behind it adds to the magic-potion look.
   - In the forge, at larger size, it reads as a ladle or rattle rather than a bell part.
   - Fix:
     - Lengthen the rod so it is at least 1.5 times the head's length. A clapper is a long rod with a weight on the end; at present the head dominates.
     - Hang it nearly straight down (tilt about 0.15, not 0.62), so it reads as a thing that hangs and swings, like the pendulum beside it.
     - Make the head a pear that widens downward, with a flat striking face.
     - Run the linen as a wrap that clearly crosses the head, with a visible loose tail beyond the outline. A single pale diagonal stripe reads as a label.
     - Then recapture and judge it at 1x.

## Should

3. **The Remembrance's glow is a hard-edged, saturated blue oval** (sloth-claim-clapper, sloth-claim-late).
   - The halo in `drawClaim` is a solid ellipse of flat rows, and the claim light pushes it to bright cornflower. It reads as a blue egg or bubble around the clapper, not a pale indigo glow.
   - Fix: keep the clapper's contrast but soften the halo. Either use a dark halo like Greed's with only a thin pale rim, or dither the outer two rows and drop the light's intensity so the ellipse is not saturated.
   - Separately, the halo's left edge comes within a few pixels of the pendulum bob in sloth-claim-clapper. Raise the 18 px clearance from the pivot to about 24 px.

4. **His Sloth's sand reads as pale sparks or snow, not indigo sand** (sloth-claim-sin).
   - The motes are pale blue and white dashes over the bright lavender window behind him, so their value is close to the backdrop and their colour is wrong for the brief.
   - Fix: draw the leading grain in a deeper indigo (about [0.30, 0.32, 0.75]) with the pale grain behind it, or give each mote a 1 px dark under-pixel. Let more of the grains fall slightly as they travel, so the stream reads as sand pouring.

5. **The Bell-Staff's shaft is nearly invisible, and its bell is a 3 px dot** (staff-high, staff-low, staff-air).
   - At 1x the staff is a 1 px dark brown line against the dark wall.
   - The crook does not read, and the bell sits on top of the staff tip instead of hanging from a crook.
   - The pale smear named in the brief cannot be seen in any of the three frames.
   - Fix:
     - Give the swung staff a lit top edge in WOOD_LIT, or a pale rim.
     - Draw the crook as a visible curl over the bell, with the bell hanging under the curl's end.
     - Show the smear as a 1 to 2 px arc trailing the bell's path.

6. **The Bell-Staff off the anvil reads as a street lamp** (sloth-forge-rise).
   - A tall straight post with a squared hook and a small bronze bell under it reads as a lamp post with a lantern.
   - Fix: round the crook into a proper curl, which is the shepherd's-staff read. Make the bell bigger (lip 7 to 9 px) with a flared mouth, and show its clapper tip below the lip.

7. **The chime's ghost bell is neither ghostly nor sliding** (staff-chime-slide).
   - In the capture, a solid bronze bell sits against the Vessel's feet, so it reads as the Vessel holding a bell. The three trail dashes cannot be seen.
   - Fix: tint the ghost bell pale indigo (CHIME), dithered or at partial emission rather than solid bronze. Lengthen the trail dashes and brighten them. Capture a frame where the bell has travelled at least 24 px from the Vessel.

8. **Every staff capture puts the strike over the floor cog** (staff-*).
   - The rust-brown cog on the floor sits right under the bell in every frame, so the bell's orange merges into it. In staff-chime-ring the floor rings are drawn on top of it.
   - Fix: stage these captures a few tiles further from the cog, so the staff, bell and chime are judged against clear floor. If the swing does cross the cog in play, also check that the bell keeps a dark outline there.

## Could

9. **Sloth's carved hourglass is hard to make out while the altar is cold** (sloth-altar-barred, sloth-altar-menu). It is a dark sigil on a dark face. Greed's crown is just as dim, so this is consistent, but a slightly stronger lit edge (`STONE.lip`) would help the glyph read before the rite.

10. **The halo while the clapper meets the Vessel** (sloth-claim-late). The blue oval sits over the Vessel and hides most of it for that beat. Fading the halo over the last 10 ticks of the arrival would keep the Vessel readable.

## Checked and fine

- **Saint niche** (sloth-saint-*):
  - It stands clear of the pinned drawing, the lantern and the stair door.
  - It matches Greed's saint in build and value.
  - The face panel swings open, and the drawing (a pale leaf with a red tie) reads.
  - The Up cue is clear.
- **Obediah, claim to spent** (sloth-claim-kneel to sloth-spent): his brass greying reads well, and the stopped pendulum hangs plumb.
- **The Great Door** (sloth-lock-snap, sloth-lock-broken): the lock's snap and the lit hourglass medallion follow the Greed pattern.
- **UI** (sloth-card-clapper, sloth-forge-menu, sloth-forge-confirm, sloth-forge-done, sloth-altar-menu): the card and the forge dialogs match the Greed versions, with "the" used before Remembrances. No text is clipped.
- **Claim title**: it holds over the clock face on its dark band.
- **Dialogue**: Obediah's last line, Cassian, Roland, the altar and the Last Drawing all have no quotation marks. The card's lore line is suitably cryptic.
