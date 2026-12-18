# 4.8c critic, round 1: the Glass Sentry and the Mirror Moth

**Verdict: Pass with fixes.** One Must, a drawing bug. The fighting is fair: every blow I replayed had its full tell, and nothing undrawn hurt.

Method: the round-1 captures at 1x and enlarged with nearest-neighbour, the locks, the code, and node scripts stepping the real game and calling the real draw functions. `gardensEnemies` and `gardensRoute` both pass as of this review. I did not run the full verifier or a browser.

## Must

**M1. The Moth's first sweep opens with a solid 51×51 px square of glass.** `drawMirrorMoth`, `src/game/gardens-actors-art.js` (the `lean` line).
- `a.heading` is undefined on the sweep's tick 0, because `mirrorMothThink` sets it only from the next tick. `lean` becomes NaN, every bounds test in `at()` fails open, and every pixel is painted.
- Measured for Vessels at (620,264), (560,264) and (560,152): 2,601 px in one colour at sweep tick 0, against about 430 px in 10 colours on the next tick. It happens on the first sweep of each newly made Moth, for one tick at the moment of the strike.
- Later sweeps start with the previous sweep's last heading, so their first frame can point the wrong way.
- The captures miss it because they take sweep tick 22.
- **Fix:** when the sweep is entered, set `a.heading` and `a.face` from the path's first points (for example `path[0]` to `path[6]`). Set a finite `heading` in `mirrorMothInit` too. Add a check that draws every tick of one whole cycle of each enemy and asserts finite coordinates and a pixel extent of 36×36 or less for the body (leave out the glints and trail).

## Shoulds

**S1. The sweep does not sweep the wings back.** `wings` in `drawMirrorMoth`; `gardens-moth-sweep-1x.png`.
- The lock note asks for wings swept back. `ang` is measured from straight ahead, so the far wing's `1.22 - back` (0.72 rad, 41° from the heading) swings it forward, past the head. In the steep part of the dive one wing points down in front of the head and the other up, so the Moth reads as tumbling. The dive lock trails both wings behind the body.
- **Fix:** add `back` to both front wings, for example 2.5 and 2.75 rad in the sweep, with the hind wing at about 2.9, and narrow them. Allow more lean than 1.1 rad so the body follows a near-vertical path (1.4 or so).

**S2. The curve's glints are lost among the court's white flowers.** The shimmer block in `drawMirrorMoth`; `gardens-moth-curve-1x.png`.
- Only one glint in three is 2×2 px and bright; the rest are 1 px and dim. At true size they look like the white blossoms at about (320,191) and (390,187) and the specks around the mirrors. The eye does not join them into a curve, though this is the only sign of which way to step.
- **Fix:** draw the curve as short dashes along its tangent, 3–4 px every 8 px, all lit, with a brighter head running from the perch to the end. End it with a small mark where the sweep will stop. Keep the 22 ticks.

**S3. The Sentry's measure is hardly ever seen.** `sentryThink`, the `guard` case.
- `cool` starts at 0 and the thrust test comes before the footwork, so it begins a tell on the first tick the Vessel is within 52 px. Giving ground (gap under 34) can only happen in the 24-tick cooldown between thrusts, about 20 px of steps. The header's "mirrors the Vessel's steps to keep its measure" is the Syrinx lesson, and a player will mostly see a thrust on approach.
- The proof shows the footwork only by forcing `cool = 400`, and the riposte only by forcing `cool = 300`.
- **Fix:** when it first notices the Vessel, set `cool` to about 45, and lengthen the later cooldown to about 36. The Vessel then sees it step back and can test the guard before the first thrust. Re-prove both from natural starts.

**S4. The guard does nothing against a pogo.** `src/game/player.js` (the pogo branch never checks `shielded`), with `SENTRY.h` 34 under a 43 px jump.
- A bot that only jumps and strikes down from 20 or 34 px away kills it in 127 ticks with no Ward lost: hits at ticks 30 (during the tell, through the guard), 64, 95 and 126. It sees one thrust, which passes under it. `rise` is also held, open, for as long as the Vessel stays overhead.
- The Vault's Bailiff has the same gap in code, but this enemy's stated rule is that its guard turns every strike from the front, and a pogo skips the whole duel.
- **Fix:** in guard and tell, let a pogo on its head bounce the Vessel but deal nothing, with the ring and the parry pose, and draw the riposte. Keep the pogo as a true hit once the arm is out. Cap the overhead hold in `rise` at about 30 ticks. If the pogo is meant as a second answer, say so in the header and the review, and prove it.

**S5. The Sentry reads as a glass skeleton, not a silvered duelist with a mirror for a head.** `drawGlassSentry`; `gardens-sentry-mirror-1x.png` and `gardens-sentry-recover-1x.png`.
- The lock's head is pale silver glass with broad diagonal bands, the brightest mass of the figure. Here it is mostly the darkest glass, `GLASS[0]`, inside a light rim, so it reads as an empty hoop. The trunk's 1 px checker of four tones reads as ribs. There is no dark edge, so the figure sinks into the great mirror behind it and, in the punish, into the balustrade and pale sky.
- **Fix:** fill the head with `GLASS[1]` and `GLASS[2]`, with one or two 2 px bright diagonal bands, and make it 9–10 px wide by 11–12 tall. Make the breastplate one light plate with a single band and a dark waist. Put a 1 px `INK` edge round the head and trunk.

**S6. The proof's stone check cannot fail.** `gardensEnemies`, `tools/gardens-routes.mjs`.
- `assert(sweepPath(...) !== undefined)` always passes, because `sweepPath` returns `null` on failure. It also tests one point, x 552, where the answer is in fact `null`. Yet the comment claims no stone lies on any curve it takes.
- Places the Moth ignores are skipped in silence (`if (log.told < 0) continue`), and the `woke > 30` floor hides them. One is a real blind strip: from its first perch it never wakes for a Vessel standing at x 552–555 on the court floor, under the middle of the slab. I waited 600 ticks at each. It does wake at 551 and 556.
- **Fix:** sample every pixel of the Moth's 14×14 box along the path actually taken in each replay, and assert that none is solid. Assert that it wakes at every stand, or list the exceptions. Close the strip by allowing a wider bow (`k` above 80), or by trying the other perch after a wait.

## Coulds

- **C1. One mistake can buy the kill.** Striking without pause from 8–30 px costs one Ward, then lands all four hits in the first punish (recover ticks 1, 19, 37 and rise tick 0; dead at tick 107). Cutting `recover` from 54 to about 42 would leave three and force a second exchange.
- **C2. The Moth can die before it ever moves.** From the slab, two jumping strikes kill the folded line by tick 30, inside its 34-tick cooldown. That is a fair prize for spotting it, but the sweep is never shown. Waking it on the first hit would keep both.
- **C3. Wings cut into stone for a tick or two.** Up to 46 px of wing overlap the slab's corner (Moth at 507,155) and 62 px the floor (at 621,256). The box itself never touches stone. S1 should reduce this; then check it again.
- **C4. The rapier changes length:** about 21 px on guard, 29 drawn back, 32 in the thrust. Lengthen the guard's to about 27.
- **C5. The moth flips left to right in mid-dive,** up to twice in one sweep (Vessel at 548,264), where the curve passes through vertical. Hold `face` until the sideways speed is clear.
- **C6. Weak assertions.** "It gives ground" also passes if it never moves (`>= 0`). The route's Moth duel reports 0 sweeps, because the sweep was already under way when the bot took over; start the count there, or assert one or more.

## What works

- **The Sentry's states differ at a glance:** upright blade, coiled with a running glint, long level line, then the point on the floor. The tell faces the thrust. No hood, cape or eye.
- **What is drawn is what hurts.** The rapier's box is 6–50 px ahead and 8–15 px up, and the drawn point ends at 49 px, 12 up. It stops hurting when the thrust ends, though the arm stays out. The Moth's 14 px box is well inside its wings, which errs in the player's favour.
- **The thrust is fair.** 38 ticks of tell; from 30 px away, a jump clears it from tick 12 to tick 36. The riposte's 28 ticks are clear for a jump 6 to 26 ticks after the ring (from 12 and 20 px).
- **The riposte does turn up in play.** Over 200 varied bots that walk in and strike, 163 of 400 thrusts were ripostes. All 200 won, each after two thrusts.
- **No unfair corner or trap.** At either end of its beat it holds, and a Vessel 46 px or more away is never struck. It cannot reach the stair or the climb. Standing still always gets a thrust wherever the blade can reach.
- **The folded line is well judged:** faint, but the only upright silver in a dark alcove, with a three-note cue and a climbing star. Vanishing is fair: it comes back as a harmless line, only in the alcove.
- **The curve's box never enters stone** on any of the 59 sweeps I sampled (two perches, floor and slab). It rounds the slab on the nearer side. Stepping off either way by tick 30 of 44 was clear on all of them; jumping into it is punished, as meant.
- **Both prepare for Syrinx:** the Sentry teaches patience, reading a thrust and the price of a careless strike; the Moth teaches finding the true line and leaving a marked path. Neither repeats the Bailiff's or Custodian's spacing. The Moth's frame is close to the Bell Moth's, but its hiding and curve set it apart.

## Not judged

- Motion, sound and the feel of the ring at full speed: I saw stills and stepped the simulation.
- The parry, the fold, the rise and the deaths, which have no capture. Round 2 should add the parry, the riposte's tell and the sweep's first tick.
- Relics and weapons other than the Oathblade.
- Syrinx herself, who is not built; I compared against the design only.
