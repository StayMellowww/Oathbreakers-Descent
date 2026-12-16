# 4.6c enemies, critic round 2

**Verdict: pass with fixes.** One Must: a drawing bug that makes the Scarab float. The rest is polish.

## Round 1 items

1. Scarab tell shell floats: **fixed.** The whole beetle now pivots as one about its hind legs, and the shell is joined to the body.
2. Scarab skid not upside down: **fixed** (the shell is a bowl, with the belly and legs on top). The re-shoot is **not fixed**: the Vessel still covers the head (skid 1x, about (190-200, 250)).
3. Untold hit on righting: **fixed.** "right" waits until the Vessel is off it, and a proof covers 160 ticks of standing on it.
4. Flail live before it lands: **fixed.** The box is live from t ≥ steps, when the ball reaches h 4.
5. Point-blank escape: **fixed.** The tell is 44, and a proof shows backing off 8 ticks into the tell is safe from every gap between 14 and 74 px.
6. Silent shield: **fixed.** Techniques ring with the "shield" cue. Arts and miracles pass on purpose, as the comment in weapons.js documents.
7. Anvil helm: **mostly fixed.** The slot now sits clear above the shield, and the face plate is darker. Only the crown is rounded, not the lower corners. See item 3.
8. Roll looks like the walk: **fixed.** The roll is 3 px lower, the legs are tucked, the bands slide and it has streaks.
9. Shield drops early: **fixed**, with one tick out of step (item 4).
10. Scarab blends into the heaps: **partly fixed.** It now has a dark line under the shell, but the head is still r 4.

## New items

1. **Must. The righting Scarab climbs into the air.** In `drawScarab` (vault-actors-art.js:168), `rise = Math.round(6 * t / SCARAB.right)` has no cap. "right" now lasts as long as the Vessel stands on it, so after the 160-tick proof the beetle is drawn about 80 px above the floor. That breaks "nothing floating". Fix: `6 * Math.min(1, t / SCARAB.right)`. Better still, hold the rise at 0 while the Vessel overlaps it, so it rocks in place.
2. **Should. The tell's split is too small to read.** In scarab tell 1x, about (85-100, 240-260), `part` is at most 3 px. At 1x the shell reads as one tilted gold slab with a white seam. The lock's tell has the two wing cases lifted well apart, with the dark body between them. Fix: hinge the upper half 4-6 px off the lower one at the crown, keep it joined at the shoulder, and fill the gap with INK so it reads as open.
3. **Should. The Bailiff helm is still all brass.** In bailiff guard, about (395-410, 248-258): the lock's helm is a dark iron-grey bucket with only a brass rim and lip. Here the whole helm is brass, so it merges with the shield and pauldrons. Fix: fill the bucket with IRON or CLOTH_LIT, keep the BRASS_LIT rim and slot lip, and round the two lower corners.
4. **Could. One tick of drawn shield without the guard.** At slam t == steps, `bailiffShielded` is false (timer < steps) but `open` is also false (t > steps), so the shield is drawn but blows land. Use the same bound in both.
5. **Could. Re-shoot the skid** with the Vessel 30 px or more to the side, so the head and the paws are visible.
6. **Could. The flip back onto its feet is a 6 px rise and a pop.** One mid-flip frame (shell on its side) would sell it.

## What works

- The three Bailiff beats read at 1x and match the lock: guard, flail overhead with its glint and gold flare, and the ball in the floor with the shield swung back. The visor is unlit.
- The new roll pose is low, tucked and plainly spinning.
- Facing, back-open, crown pogo and Chain-Whip pierce are all consistent and proved.
- The Scarab never leaves its landing, from any start (proved).
- The Scarab has no red mouth and no cogs, and its eyes are dim amber.
- The timings are fair: a 44-tick tell and 52-tick punish, and a 30-tick tell and 60-tick skid.
