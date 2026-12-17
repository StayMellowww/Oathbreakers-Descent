# 4.7c Cloister enemies: critic round 2

**Verdict: pass with fixes.** The swing's Must is fixed. One new Must: the drag home has no tell, and the bell jumps 31 px at its end.

## Round-1 items

1. **Must (hurt box vs drawn weight): fixed.** I stepped `weightBox` against `weightAt` for ticks 10–18. The box's far edge matches the bell's lip on every tick: 28–42 on landing, 28–76 at full skid. The sparks fill the swept strip behind the bell, and the tell's glint spans exactly 28–76.
2. **Should (impact): fixed.** The white flash and grit read clearly against the Vessel (land-2x, x 680–720, y 545–575), and the warm floor light sells the weight.
3. **Should (fidelity): fixed.** The bronze bell and case lift off the balustrade (walk-2x, x 975–1025), and the gear reads.
4. **Should (camping/window): fixed in the rules,** but see the new Must. Slack is 40, cooldown 24, and the drag-home box is live. The duel passes: 3 swings, 2 jumps, no Ward lost.
5. **Could (chain): done.** It reads as heavy links now.
6. **Could (head): done.** The flared mouth no longer reads as a helmet.
7. **Bell Moth:** unchanged, still fine.

## New findings

1. **Must: the drag home has no tell and is live on its first tick.** (rewind-2x and custodian-crops, slack to rewind panels, bell at about x 560–620, y 560–580.)
   - Slack ends and on rewind tick 0 the box is live at 62–76, on a bell that has not moved yet. A Vessel standing beside the spent bell is hit with no change on screen.
   - The bell moves about 3.5 px a tick (not 3). A Vessel punishing at 4–20 px is hit on rewind tick 9–15.
   - The bell comes from behind the player, since they are facing the Custodian. There is no sound cue (no `custodian-rewind` in audio.js) and the drum spin is tiny. The duel bot passes because it reads the state and has no reaction delay. A human gets roughly 150–250 ms.
   - The jump itself is fair: the box is 8 px tall and a jump clears that in about 2 ticks. Only the warning is missing.
   - Fix:
     - In the last 10 ticks of slack, take the chain's sag from 4 to 0 so it snaps taut, and nudge the bell 1 px toward the drum on ticks −10 and −4.
     - Play a `custodian-rewind` cue at slack−10: two dry iron ratchet clicks.
     - Have `weightBox` return null on rewind ticks 0–1 so the box is only live once the bell is moving.

2. **Should: the bell teleports at the end of the drag.** (rewind, tick 19→20.)
   - `bellOnFloor` heads for −28 from the front edge over the full 28 ticks, but it is cut off at 0.7 × 28.
   - So the bell is at +11 from the centre on tick 19, then at −20 (`weightAt`'s rewind `from`) on tick 20. That is a 31 px pop through the body.
   - Fix: in `bellOnFloor`, interpolate over `S.rewind * 0.7`, using `(a.timer / (S.rewind * 0.7))`, so the bell arrives at `from` as the lift begins. Check that the box behind the front edge stays under the body: clip it at the front edge, or keep it, since contact already hurts there.

3. **Could: the knockback in the drag.**
   - The hurt source is fixed at 28 px past the front edge. A Vessel struck at 4–20 px is shoved *into* the Custodian.
   - Fix: in the rewind, use `a.x` as the source, so the Vessel is pushed away from the body.

4. **Could: the drag box is shorter than the drawn bell.** The box is 8 px tall and the bell 12. A Vessel 9–11 px up looks clipped but is safe. This is lenient, so it's fine. If it reads wrong in play, drop the bell to 9 px tall while it is being dragged: tipped, with the lip trailing.

## What works

- **What you see is now what hurts** through the whole swing. The glint, landing, skid and sparks make the 28–76 strip legible before and while it hurts.
- **The drag home is a real second beat.** Once it has a tell, "strike, then hop the bell" is a rhythm no other wing has.
- **The tighter window** (40 slack + 24 cooldown) keeps the punish generous without letting the player camp.
- **The bronze pass** ties the Custodian to the lock study and to the hanging bells in the court.
