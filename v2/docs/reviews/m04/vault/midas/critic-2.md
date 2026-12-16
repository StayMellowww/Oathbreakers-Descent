# Midas-Vane critic, round 2

**Verdict: pass with fixes.** Round 1's Must is fixed and has a proof. What remains is polish, and none of it would block approval.

## Round 1 items

1. **Must, the instant rise: fixed.** `stand()` → `rise` grows the box over 12 ticks. The rise pauses while the Vessel is over his box. The burst waits until no kneel or rise is running (`KNEELS`). `midasRise` proves all three kneels: there is no hit while the Vessel hovers 3 px above him for 160 ticks, the rise takes at least 12 ticks at no more than 4 px a tick, and a blow past half HP does not cut the count short.
2. **The pan's hidden band: fixed.** The pan is now drawn heaped with coin about 11 px high, against the 12 px box.
3. **Weigh tell vs idle: fixed.** He leans back, grips, and lifts the near pan to his shoulder. The silhouette changes clearly in the zoom.
4. **Dividend tell vs slam tell: partly fixed.** Dividend now throws the back arm wide, lifts the yoke 6 px, leans back and opens the book. The dashed edge lines on the shafts also announce it. But the ledger is still raised on one arm above the crown in both tells, so at 1× the pose difference is small. See N1.
5. **Mask glow: fixed.** Mask emissive is 0.05–0.1, the eye cuts are 2 px and unlit, and the warm light has moved down to feet−30. It now reads as a dull plate with dark cuts.
6. **Chimney silhouette: fixed.** The hem flares, the capelet is tiered, and the robe has fold columns. The figure now reads as a robed tower close to the lock.
7. **Comb crown: fixed.** The band sits sunk into the hood, the tines are of unequal height, and the outer tines splay.
8. **Coins: fixed.** Each coin is 6×3 with a dark outline, a shadow and the occasional glint.
9. **Shaft edges: fixed.** Bright edge lines run for the whole pour, and dashed ones show during the tell.
10. **Coin rests: fixed.** `restAt` now searches for a spot that passes every rule after the clamp.
11. **Kneels look alike: fixed.** In the stagger the yoke drops askew and the book falls behind him.
12. **Chain in phase two: fixed.** The Back Tally now sweeps the open book.
13. **Slam text: partly fixed.** The design table now says to step back. The header comment in `midas.js` (line 5) still says "close; get behind him". See N3.
14. **Crown above the box: fixed.** The tines are trimmed to 0.6 of their height while he kneels.

## New items

- **N1 · Should · dividend tell vs slam tell · book above the crown, y≈225–235.** In phase two, both tells raise the book on one arm above the crown. The shaft lines carry the Dividend, which breaks the "poses first" rule. **Fix:** in the Dividend tell, hold the book in both hands at chest height with the arms spread, or tip the yoke up over his head. Keep "overhead" for the slam only.
- **N2 · Could · rise held by a pogo · his body.** While the Vessel is over him, the hold sets `a.timer = 0`, so the box and the pose drop back to kneel height in one tick. Being pogoed mid-rise therefore makes him pop up and down. **Fix:** freeze the timer during the hold instead of resetting it.
- **N3 · Could · the comment at `midas.js` line 5.** Change "get behind him" for the slam to "step back".
- **N4 · Could · rise pose.** The rise is only the kneel unsinking. A pose where the hands push on his knees for the first few ticks would make it read as a cue.
- **N5 · Could · detail density.** `midas-art.js` is still 296 lines. The lock's mantle has more coin studs and shoulder roundness than the frames show. This is fine for approval and worth one pass later.

## What works

- The rise is now fair and has a proof. Holding the burst until he is up removes the worst case from round 1.
- The weigh tell is now a whole-body pose. The heaped pan makes the hurtbox honest.
- At 2–3× zoom the mask reads as dull gold with dark cuts, and the figure has no glowing window. The flared, tiered robe matches the lock's mass at about 76 px against the Vessel's 16.
- The Dividend shafts, edged in bright lines with dashed previews, read well. So do the outlined coins and the rattling Collection.
- The stagger kneel is now distinct, with the yoke askew. The count keeps its coin pile and open ledger.
