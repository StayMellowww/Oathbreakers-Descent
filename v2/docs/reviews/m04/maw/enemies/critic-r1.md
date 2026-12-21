# 4.10c critic, round 1: the Rib Crawler and the Cistern Leech

**Verdict: Pass with fixes.** Three Musts, all small. Both follow their locks and have clear tells. But the Crawler can be beaten without learning its lesson, both strike a few ticks before their drawing does, and chasing the Leech stops the fight for good.

**Method:** locks and notes, code, round-1 captures, and my own node scripts stepping the real `Practice` game and rasterising the draw functions with hit boxes over them. `mawEnemies` passes as it stands. Fixes marked "tried" ran on a scratch copy of `src`. I did not run the full verifier or a browser. No repository file was changed.

## Must

**M1. Standing at blade's length and mashing beats the Crawler for free.** `CRAWLER.sense` 26 and `reach` 20, in `maw-actors.js`.
- It opens for a Vessel up to 26 px from its front, but the bite only hurts under about 24 px. The Oathblade reaches past that.
- A bot that always attacks, holds a 27–28 px gap and never watches won **40 of 40 with no Ward lost**. At 26 px, 16 of 20 were free.
- Cutting only while the cage is open, from 26 px, wins in **one bite and 73 ticks**. It never has to step back.
- The proof misses this because `mindless` closes to 24 px from the Crawler's *centre*, which is a 10 px gap.
- **Fix (tried):** `sense: 20`, so it opens only for someone truly in the mouth. The same bot then wins 0 of 60 at 26–28 px. Stepping out and cutting still wins unhurt in 186–189 ticks, and `mawEnemies` and `mawRoute` pass. Add held gaps of 22–30 px to the proof.

**M2. Both blows hurt before they are drawn.**
- *Crawler:* `pitched()` counts all of `snap`, so the contact box jumps 18 px past its front at snap 0. The bite is live only from snap 3. A Vessel 4–20 px away is hit at **snap 0**, while the cage is still drawn wide open.
- *Leech:* `leechBox` uses the long floor box from lunge 0. A Vessel 14–26 px away is hit at **lunge 0**, when the head is drawn 36 px up and the floor in front is empty.
- Contact cannot be blocked, so the Aegis never parries the Crawler (0 of 19 timings).
- The proof's `hurt >= snap` test hides this.
- **Fix (tried):** pitch the Crawler only from `timer >= fall`, keeping the open box (and open to blows) before that. Keep the Leech's standing box until `timer >= fall`. All those hits then land at tick 3, the Crawler can be parried at 7 timings, and both proofs pass. Assert the hit tick is at least `fall`.

**M3. Following the hump stops the Leech fight for good.** `leechThink`, `under`.
- Within 30 px it slides away at 1 px a tick, stops at the end of its beat, and never stirs while the Vessel is near.
- Walking after it gave **3,600 of 3,600 ticks in `under`** from all five starts.
- Hop-and-slash toward it won 0 of 48 and timed out at 2,400 ticks, after one lunge or none.
- Running up and hitting the hump is what a new player will do. It is untouchable, silent and harmless there, so it looks broken, and nothing teaches baiting.
- **Fix (tried):** once it is pinned at an end with the Vessel near for 40 ticks, let it stir and stand there. Its 22 ticks of bubbles are fair warning. Hop-and-slash then finishes 48 of 48 fights and loses Wards in many. `mawRoute` passes, but the proof "under the water… harms nobody" (400 ticks of chasing) must be shortened or rewritten. With the crowding rule off, `mawEnemies` passes with the other fixes.
- Also give a cut on the hump a splash and a dull sound.

## Should

**S1. The Leech vanishes as it stands.** `leechLine`, `tell`. The hump is 14 px tall at stir 13. At tell 0–3 **no body pixels are drawn**; at tell 4 it is 4 px tall, and it passes 14 px only at tell 8. This is the frame meant to say "here it comes". **Fix:** keep the hump until the column passes it, or start the column at hump height.

**S2. The standing box is taller than the drawing at first.** It becomes harmful at tell 8 with a 30 px box, but the body is 16 px tall then, 23 at tell 10, and reaches 30 only at tell 13. A hop over the rising body is hit by air. **Fix:** grow the box with the drawing, or set `clear: 13`.

**S3. The Crawler shows nothing when its ribs turn a blow.** `a.ward` is set and speeds its turn, but `drawRibCrawler` never draws it. The Bailiff, Sentry, Penitent and Censer Moth all show a spark. "Shut ribs turn every blow" is half its lesson. **Fix:** a bright glint on the struck side, and rattle the ribs 1 px for a few ticks.

**S4. While it pulls free, its front half is not there.** `crawlerBox` returns to 28×16 at rise 0, but the skull is still drawn about 20 px past that box and closes over the 14 ticks. Cuts on the skull pass through with no ring. **Fix:** shrink the box along with the pose.

## Could

- **C1. The stuck teeth do not show.** In `close.png` (stuck, x 745–815, y 600–650) the plate simply rests on the floor. The reason for the opening is invisible. Draw two or three teeth down into the stone, and a crack.
- **C2. The snap changes a lot per tick.** 58%, 44% and 40% of its pixels change over snap 1–3. That is fine for speed, but a 1-tick smear or dust would help the eye.
- **C3. The spent Leech is hard to see.** In `sheet.png` the body almost merges with the dark channel; only the rings read. Lift `SOOT_LIT` along the back a step. Keep the rings thin.
- **C4. After a parry the Leech still takes a Ward.** The parry fires, then the lunge or contact hits anyway. The Penitent does the same (parried, then hurt at slam 5), so this is an older engine matter. Log it separately.

## What holds up

- **Tells are always whole** (38 ticks; 14 + 40 ticks). Nobody was hurt out of nowhere on arrival or in the ledge drops I ran at 12 patrol phases a side. The Leech does not reach the channel mouth or door: standing at 470 or 722 and beyond is safe.
- **Answers are generous.** The lunge can be jumped anywhere in a 25–27 tick window from 45 px out, and 19 ticks at 30 px. Leaping over the Crawler early in its tell works, and the cut from behind is a fair reward.
- **Both can be passed without fighting, both ways.** Hopping the Crawler: 80 of 80 clean. Waiting for the Leech's tell and jumping: 80 of 80 clean. Running blind into either is punished, with enough warning.
- **Other exploits fail.** Mashing the Leech at any held distance from 20 to 60 px never won free (0 of 105). Pogoing shut ribs does nothing.
- **States hold.** The Leech stays hidden until the water has gone. The Vessel dying in the lunge respawns cleanly.
- **The lessons are new.** No other wing has a foe you step *back* from on the spot, or one you must bait out of cover. With M3 fixed, the Leech is a good primer for Vorag.
- **The art follows the locks.** The Crawler has a blunt one-hollow plate, six close ribs, a black throat with the plate as upper lip, and back legs in the air. Its pale bone reads well on the haze. The Leech has no eyes or jaws, thin rings, a shut mouth and a drawn-back S in the tell, and a long level lunge. Once live, the drawn blows match their hit boxes within a few pixels. Detail is close to the approved Sanctum pair.

**Order of work:** M1 and M2 are a few lines. Then M3 with S1 and S2, since all three touch the Leech's rise. Then S3. Recapture snap 0–3, tell 0–10 and lunge 0–4.
