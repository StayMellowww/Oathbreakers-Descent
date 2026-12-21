# 4.10c critic, round 2

**Verdict: Pass.** No Musts. All round-1 faults are fixed in the real game, not only in the proof. Two small Shoulds remain, both a few numbers.

**Method:** I reran all my round-1 scripts on the new code and added new ones: crowding, close-in jumps, pogo, all eight weapons, techniques, and new sheets. I read the round-2 `close.png`. Fixes marked "tried" ran on a scratch copy only.

## Round-1 fixes checked

- **M1:** the masher holding 26–30 px now wins 0 of 80. Step out and cut still wins unhurt in 186–189 ticks. At 24–25 px it won free in 6 of 40, which is fine.
- **M2:** every bite I staged lands at snap 3, and the close Leech hits at lunge 3. The Crawler can now be parried (7 timings).
- **M3:** a followed Leech stirs after 40 ticks. Hop-and-slash finishes 48 of 48, but with 178 hits taken.
- **S1, S2:** the body is never blank in tell 0–10. Its lowest point is 11 px, at tell 6. The box is always under the drawn height, except lunge 3 (30 px box, 21 px drawn, one tick).
- **S3, S4, C1, C3:** all visible in the captures.

## Must

None.

## Should

**S1. A crowded Leech gives too little time to step off it.** `leechThink`, `stir`.
- The Vessel is standing on it, and this is the first time it does anything there. Contact begins 22 ticks after the stir.
- To walk clear, the Vessel must start by **tick 11–17**, depending on which way it goes and where it stands. Eleven ticks is 0.18 s, faster than most people react to a surprise.
- **Fix (tried):** make the crowded stir 20 ticks and leave the normal one at 14: `a.timer >= (a.crowded >= L.crowd ? 20 : L.stir)`. The latest safe start becomes 17–23, and `mawEnemies` still reports 0 free wins of 135. Do not go to 24: free wins rose to 12 of 135.

**S2. The Crawler hurts on the first tick it pulls free, now at its nose too.** `crawlerHarmless`; a side effect of the S4 fix.
- Stuck is safe to touch. At rise 0 the long box turns harmful at once. A Vessel at 18, 24 or 34 px from its middle, which was safe in round 1, is now hit at rise 0.
- The tug in the last 22 ticks does warn, and a bot keeping 4 px or more off the plate was never hit (0 in 96 Oathblade fights). It only catches someone touching the plate.
- **Fix (tried):** harmless also in `rise` until tick 8. Contact at 34 px then never happens, and the rest get 8 more ticks. `mawEnemies` and `mawRoute` pass.

## Could

- **C1. The splash answers any swing within 32 px**, even one aimed away from the hump (3 of 3 tries). Test the swing's facing.
- **C2. The Crawler's glint is hard to read at first.** In `close.png` (rung, x 750–795, y 580–610) it sits under the purple slash, bone on bone. It reads better once the arms spread. Start it 3–4 px further out, or make its centre whiter. The Leech's glint is clear.
- **C3. Sink to under still changes 44% of its pixels in one tick.** The last stub of body disappears as the hump comes back. It is small and at the waterline; shrink the stub under the hump over the last 3 ticks if it is cheap.

## The questions you asked

- **Do two shields blur the lessons?** No. They are opposites: the Crawler is hard while *shut* and soft once its mouth opens; the Leech is hard while it *threatens* and soft once stretched out. Each still has its own answer: step back, or jump. The turned column makes baiting matter more, which helps Vorag. One risk is that both use the same shield sound. A wetter, duller sound for the Leech would keep them apart.
- **Close-in fairness:** good. At 12–16 px, a jump on the spot clears the falling head in a 12-tick window (9–20 ticks before the lunge). At 20–24 px it is 15 ticks. Jumping away gives 22–37. Jumping *into* it from 12–16 px nearly always fails, as it should.
- **Pogo on the turned column:** it bounces and does no harm to the Leech. A player who waits for the tell can ride it down and pogo the stretched body: won in 305 ticks with no Ward lost, from three places. That takes watching, so keep it as a reward. Your careless pogo bot still gets nothing free.
- **Stuck teeth:** they read in both facings. The crack and teeth mirror properly.
- **Other weapons on the Leech:** all eight win unhurt with the taught answer (303–917 ticks), and none wins by mashing from 30 or 60 px without losing Wards. The Chain-Whip pierces the hide, as its rule says, but mashing with it still costs Wards.
- **Techniques:** spamming them never won unhurt against either enemy.

## What holds up

- Both can still be passed without a fight, both ways, 80 of 80 clean each.
- `mawEnemies` gives 0 free wins of 146 and of 135, as you reported.
- The spent Leech now stands out from the channel, and the thin rings still follow the lock.

**Next:** S1 and S2 are one line each. With those in, I would not need a third round.
