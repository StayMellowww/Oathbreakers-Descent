# 4.9c critic, round 2: the Wax Penitent and the Censer Moth

**Verdict: Pass, no open Must.** Nine of the ten round-1 findings are fixed. The tenth, the Must, is fixed for sword cuts, but pogos alone still win for free (S2). Two Shoulds remain, both on the Penitent and both small number changes.

Method: the round-2 captures, the code, and my own node scripts that step the real `Practice` game and rasterise the real draw functions without room lighting. `sanctumEnemies` and `sanctumRoute` both pass as of this review. I did not run the full verifier or a browser. Trial fixes were made in memory only.

## Round-1 findings

| Finding | Result |
| --- | --- |
| M1 hop-and-slash beats the Penitent | **Fixed for cuts.** 12 hop-and-cut patterns (three distances, four rhythms) from 28 starts each never won without losing a Ward. Standing and mashing costs one Ward. 112 random-button fights were never free. Pogos still are: S2 |
| S1 the Moth dies before it sweeps | **Fixed.** No bot of mine killed it before a sweep |
| S2 twitching at the ends of its beat | **Fixed.** At x 462 it turned to the sound, stood 50 ticks, then left |
| S3 the marks show only the hand's place | **Fixed.** With a Vessel 50 px away, marks run from x 460 to 519; the arm covers 457 to 519 |
| S4 the hand under the robe | **Fixed.** The hand goes over the hump; nothing shows below the hem |
| S5 proofs that cannot fail | **Fixed.** Contact off on either enemy, the dragged-down Moth made harmful, the low box removed, either shield removed, the wait cut to 1 tick: the proof now catches all seven |
| C1 thin fingers | **Better.** Thicker and webbed. It is still clearly a hand, now a waxy one |
| C2 the arm crosses the robe in the tell | **Fixed.** It rises behind the body |
| C3 the censer over the Moth's body | **Fixed** |
| C4 the wings jump into the rise | **Fixed** |

## Must

None.

## Should

**S1. The hurried tell is fair, but only just.** `PENITENT.hurried` (16) in `src/game/sanctum-actors.js`.
- I tried a second cut 17 to 26 ticks after the first, from 15 to 30 px. The second cut rang in the tell in 32 cases. Stepping back or jumping up to 15 ticks after the ring was safe in all 32. At 16 ticks, both were hit in all 32. The result is the same at every distance from which a cut can land.
- The cut's recovery does not trap the Vessel: it can walk and jump through it.
- 15 ticks is 250 ms, about an ordinary reaction time, and this is a player's first lesson in what the ring means. A natural two-cut combo triggers it.
- A dash is no way out. The Vessel cannot turn during a cut, so a dash queued 5 ticks after the ring goes into the Penitent even with "back" held, and costs a Ward. That is the controller's rule, not this enemy's fault, but it leaves less room for error.
- **Fix:** set `hurried` to 20. The safe window grows to 18 ticks. `sanctumEnemies` still passed, and the 80 mindless fights still had no free win.

**S2. Pogos alone still win for free.** `penitentThink`; the proof's `loud` count.
- A bot that only jumps toward it and pogos won 28 of 28, with no Ward lost in 26. Mean time 283 ticks and two blows, as quick as the proof's careful duel (288 to 290). The two Wards lost were to its body on patrol.
- A pogo is a blow it hears, and the wax turns it and hurries the arm. But the arm comes down in front while the Vessel bounces on top, so the noise costs nothing.
- The proof misses it. `loud` runs only `hop` and `mash`, and the pogo check asks only for two blows faced. That was enough for the Glass Sentry. Here the enemy's lesson is that noise costs.
- **Fix:** let the raised hand hurt for the last 4 ticks of the tell, where it is drawn: a 16 px box centred 3 px ahead and 41 px up. In memory, free pogo wins fell from 26 to 0 of 28, and both proofs passed.
- **The cost:** vaulting over it gets harder. From 18 px the safe start falls from tell 0–19 to 0–10, and from 30 px from 0–18 to 0–7. If you want to keep the vault easier, try 2 ticks. Add `pogo` to the `loud` kinds.

## Could

- **C1. The arm snaps when it is hurried.** On a ring at tell 13 the hand jumps from behind the hump to fully raised in one tick, about 21 px. It tells the player something changed, but looks like a missing frame. Ease the pose over 3 or 4 ticks; leave the timer as it is.
- **C2. The Moth's wound chain reads as pale specks.** At true size it looks like spots on the body, not two turns of chain. Draw two unbroken slanted bands 2 px wide, with a dark edge. The spark and the shield's ring already say the blow was turned.
- **C3. The Moth's turned pogo has no proof.** I removed its `helm` and everything still passed. Add one pogo in the haul.

## Questions asked

- **Does `handBox` match the drawn hand?** Yes. At three aims and both facings, the box and the drawn hand overlap on each of ticks 1 to 4, with their leading edges within 4 px. Standing behind the Penitent during the blow was never hurt (8 cases).
- **Does the box make jumps unfair?** No. In the full tell, a jump on the spot works from tell 16 to 33, and stepping back from tell 0 to at least 34.
- **Does the shell read as "blows are turned"?** Yes. The white plate covers the hump and upper robe by the time the shield starts, and vanishes on the tick the arm falls. It is the clearest new thing in the captures.
- **Is either enemy tedious?** No. The Penitent takes two exchanges, about 290 ticks (4.8 s). The Moth can be felled in one sweep in 148 ticks (2.5 s) from all five places tried. A missed chance costs about 210 ticks (3.5 s) before the next sweep's tell, which is acceptable for a two-hit enemy.
- **Do the Moth's free mindless fights matter?** Not much, so I ask for no change. The 29 of 72 understates it: a bot that hops and cuts while keeping 30 px away wins free in 28 of 28, at every rhythm tried. But jumping is this enemy's lesson, the bot jumps constantly, and the player now always sees the whole tell and a sweep. Pogos alone cost a Ward each time. It is an optional two-hit flier on a side platform.

## What I could not judge

I saw stills and stepped simulation, not play or sound. The reaction window in S1 is measured in ticks; only a person can say whether the ring, the spark and the raised arm are understood in that time. I tested the Oathblade with no Relics worn, not the other weapons, techniques or Relics. The Chain-Whip pierces shields by design, so it will cut through the set wax. I did not re-measure frame time.
