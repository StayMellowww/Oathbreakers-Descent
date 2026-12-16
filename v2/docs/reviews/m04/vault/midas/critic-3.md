# Midas-Vane critic, round 3 (final)

**Verdict: pass with fixes.** The art and the tells are ready for the owner. One small fairness fix is needed in the new push-out.

## Round 2 items
- **N1, Dividend tell vs slam tell: fixed.** In the zoom, the Dividend tell holds the book at the chest, flings one arm wide and raises the yoke. The slam tell lifts the book over the crown. The two read apart at 1× from pose alone.
- **N2, rise held by a pogo: fixed.** The hold is gone. The rise is now harmless, so a pogo can no longer keep him kneeling.
- **N3, the comment: fixed.** It now says "step back out of it".
- **N4 (rise pose) and N5 (detail density): deferred.** That is reasonable for approval.

## New items
- **Must · the push-out wedges the Vessel in a coin mound · `midas.js` rise case (around line 309).** The Vessel is pushed to `a.b.x + a.b.w + p.b.w/2 + 1` without any tile check. When he stands at the edge of the walk, that point is inside the first mound step: x 496 on the right, x 144 on the left, at row y 304–312. I ran a test in the scratchpad (`r3edge2.mjs`, `r3edge3.mjs`). A Vessel inside him on the mound side, with him at x 460–496, ends up at x 497 with its feet at 312. From there, walking right is blocked at x 504. Walking left, or jumping, puts it back into his body, which costs 1 Ward (Wards went from 3 to 2). The Vessel cannot avoid this, at zero Relics or otherwise. Players will often fight near the walk edges.
  - **Fix:** if the outer spot would be outside `ARENA.walk` or inside a solid tile, push to the inner side instead. Alternatively, set the feet onto the mound step's surface.
  - **Test:** add a case to `midasRise` with him at both walk edges and the Vessel on the mound side. Assert that the Vessel can walk away unhurt.
- **Should · `p.place` is too heavy for a nudge · same line.** `place()` rebuilds the body. It sets `grounded: true` (even in the air, which can give a free jump after a pogo), `facing: 1`, and clears coyote, buffer and holding. **Fix:** shift `p.b.x` only and keep the rest of the body as it is.
- **Could · free hits during the rise.** For 12 ticks his body is harmless and he can still be struck. A Vessel can stand inside him and swing. That is only about two swings, so it is acceptable, but it is a small reward for hugging him. Consider adding "rise" to `midasGuarded`, or accept it and note it in the design.
- **Checked and clean.** No shaft pour, stamp, pan or Collection coin can be active when the rise ends. Those belong to other states, and the stamp's 6 ticks ended long before. After he stands, the 30-tick `ready` (20 in phase two) follows, so a pushed Vessel always gets a beat.

## Owner rules
- **Scale and detail.** He stands about 76 px tall against the Vessel's 16, a robed tower close to the lock.
- **Mask.** It is dull gold with dark eye cuts and no glow. The bright spot in the slam tell is the raised book, not the mask.
- **Nothing floating.** The kneels and the defeated pose sit on the floor.
- **Tells.** All are poses first at 1×.
- **Avoidable at zero Relics.** Every move is, except for the wedge above.

## What works
- The six tells now give six distinct silhouettes. The Dividend's stance plus the dashed shaft previews is the clearest it has been.
- The harmless rise is simpler and fairer than round 2's hold, and it removed the pogo-lock exploit.
- A practised clear takes a mean of 96.1 s, inside the 95–110 s target. The stagger kneel, with the yoke askew, and the defeated count both read at once.
