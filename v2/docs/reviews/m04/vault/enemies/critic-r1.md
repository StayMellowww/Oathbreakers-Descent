# 4.6c enemies, critic round 1

**Verdict: pass with fixes.** The Bailiff is close. The Scarab's tell and skid poses break the locks, and there is one contact hole.

## Items

1. **Must. Scarab tell: the shell half floats.** In vault-scarab-tell, about (60-75, 240) at 1x, the rear shell half hangs well behind the body. The halves stay horizontal while the body pivots up (`shell(sx, sh+2, 20, 11, r)`), and the split pushes the rear half a further 2-8 px out. Nothing joins it to the body, so it breaks the owner's "nothing floating" rule. Fix: hinge both halves at the shoulder (the top of the rotated body), lift them as elytra like the lock, and keep each half touching the body.
2. **Must. Scarab skid: the shell is not upside down.** In vault-scarab-skid, about (170-195, 250): the skid loop makes the bottom row (y=0) the widest, the same dome as the walk, with the belly drawn on top. On its back the shell should be a bowl: narrow at the floor and widest under the belly. Also re-shoot this scene with the Vessel standing aside, because it now covers the punish pose.
3. **Should. Scarab hit with no tell when it rights itself.** In `scarabThink` "right", touch is harmless for 72 ticks, which invites the Vessel to stand in the beetle. On the tick it re-enters patrol, contact hurts at once, and the 6 px rise is a weak warning. Fix: stay harmless until the Vessel no longer overlaps it, or draw a clear flip. Add a proof: a Vessel standing on it through skid and right takes no Ward.
4. **Should. The flail hits before it lands.** `flailBox` turns on at slam t=4 at full reach (up to 77 px from the centre). The art's ball is still about 23 px up and about 39 px out at that tick, so for 2-3 ticks the far end of the box is ahead of the drawing. Fix: grow the box with the ball, or start it at t ≥ steps.
5. **Should. Escaping from point-blank is not proven.** With runMax at 2 px/tick and a 36+4 tick window, a Vessel touching the shield cannot always walk out of a 77 px threat after reacting. The answers are to jump the 26 px flail or dash. The proofs check only standing still and a duel held back at the safe range. Add a proof per start distance that retreat, jump or dash from tick ~12 of the tell costs no Ward. If retreat alone fails, lengthen the tell to about 44.
6. **Should. Shield blocks silently outside slashes.** `strikeTarget` applies the shield to arts, miracles and techniques, but only the slash branch in player.js gives the ring, the push and the "shield" cue. Those blows just vanish. Fix: give every blocked hit the same feedback, or decide on purpose that arts and miracles pass the shield.
7. **Should. The Bailiff helm reads as an anvil.** In vault-bailiff-guard, about (385, 250): a wide rim over a square, flat all-brass block, with the shield's top (h 34) clipping the slot. The lock has a rounded bucket with a darker face plate, and the slot sits clearly above the shield. Fix: round the helm's lower corners, darken the face plate, and raise the slot 3-4 px clear of the shield.
8. **Should. The Scarab roll looks the same as the walk.** In vault-scarab-roll, same height, legs out, plus a streak. The brief says it rolls low. Fix: drop the shell 2-3 px, tuck the legs, and slide the band highlights each tick to show the spin, matching the lock's speed lines.
9. **Could. The shield drops early in the lurch.** The shield is still drawn in front during slam t ≤ 6, but strikes already land. Either swing it back from t=0 or keep it shielded until t > steps.
10. **Could. The Scarab blends with the coin heaps** in Hoard Descent foot, at the left edge, x 10-40. A darker rim line under the shell and a slightly larger black head would separate it.

## What works

- Each enemy has one tell and nothing else like it. The Bailiff's raised flail with its flared glint and gold light reads at once at 1x in the Counting Hall. The Scarab's rear is its only tall shape.
- The Bailiff's punish is plain: shield swung back, ball on the floor, chain trailing.
- Bailiff timings are fair. Open for 81 ticks in all (lurch, recover, rise), with a 30-tick cooldown.
- The flail is clipped at walls and floor ends.
- Facing rules are consistent: the Bailiff never turns or tells at a Vessel behind it, and the back is truly open. The Chain-Whip pierces the shield (proved), and the crown pogo skips the shield.
- The Bailiff's visor is unlit, as the owner asked. The Scarab has no red mouth and no cog shapes, and its amber eyes are dim.
- The Scarab never leaves its landing (proved from every start), and its roll stops at the edge.
- The proofs cover tell-before-blow, the hit on a Vessel standing still, and clearance from doors and climbs.
