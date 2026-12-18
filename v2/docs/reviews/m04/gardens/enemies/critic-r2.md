# 4.8c critic, round 2: the Glass Sentry and the Mirror Moth

**Verdict: Pass, no open Must.** One Should remains: the guard still leaves the Sentry's head open as it rises, so a pogo-only fight is still free and over in one thrust.

Method: the round-2 captures at 1x and enlarged with nearest-neighbour, the changed code, and one node process stepping the real game. `gardensEnemies` and `gardensRoute` both pass as of this review. I did not run the full verifier or a browser.

## Round-1 findings

| Finding | Status | Evidence |
| --- | --- | --- |
| **M1** Solid square on the first sweep | **Fixed** | No draw over 414 px in 700 ticks from each of seven stands (it was 2,601). `gardens-moth-first-1x.png` shows a proper Moth. The new every-tick draw check would have caught the old bug. |
| **S1** Wings not swept back | **Fixed** | All wings trail the body in `gardens-moth-sweep-1x.png`, and the body follows the dive. |
| **S2** Glints lost among flowers | **Fixed** | At true size the dashes join into one curve from perch to mark, and the bright head shows the direction. |
| **S3** Measure hardly seen | **Fixed** | It now steps back before its first thrust. Over 200 walk-in bots it gave ground about 17 px a fight, and 248 of 407 thrusts were ripostes, all from natural starts. |
| **S4** Guard ignores a pogo | **Partly** | Guard and tell now turn it and draw the riposte. `rise` does not: see S1 below. |
| **S5** Reads as a skeleton | **Fixed** | The head is the brightest mass, with broad bands and a dark edge, and the plate is one piece. It stands clear of the great mirror and the pale sky. |
| **S6** Stone check could not fail; blind strip | **Fixed in game; proof nearly** | From both real perch heights I found a curve to every pixel of the bay's floor and slab, and none touches stone. The proof has a small gap left: see C1. |

## Musts

None.

## Shoulds

**S1. A pogo-only fight still costs nothing and shows one thrust.** `sentryHelmed`, `src/game/gardens-actors.js`.
- `sentryShielded` covers `rise`, but `sentryHelmed` does not. In the same pose the front is shut and the head is open, for up to 42 ticks with the overhead hold.
- The same bot as round 1, from 12, 20 or 34 px: one ring, then hits at thrust tick 6, recover 24, rise 5 and rise 35. The Sentry is dead at tick 158 with no Ward lost. From 50 px it costs one Ward and takes 233 ticks.
- **Fix:** add `rise` to `sentryHelmed`. I tried this in memory only: the same bot then needs two thrusts and 251 ticks from 12–34 px, like a Vessel fighting on foot. It still loses no Ward from there, which is fair for timed pogos on an extended arm. Add that bot to `gardensEnemies`, asserting at least two thrusts.

## Coulds

- **C1. The curve check starts from the wrong height.** `gardensEnemies` samples from y 120, but the Moth's centre is at 113, give or take 1.5. It also skips a missing curve in silence (`?.path ?? []`), and the wake test covers only the first perch. Use 113, assert the path exists, and repeat the wake test with `perch = 1`. My own check at the real heights found no fault.
- **C2. A strike turned in `rise` rings but draws no riposte.** The next tell was the full 38 ticks. The comment says a turned blow "always" draws the quicker thrust. Remember the ring until `guard` starts, or change the comment.
- **C3. `rise` looks open on its first ticks.** It starts in the spent pose, point on the floor, while the shield is already up. Start the shield at about rise tick 5, or snap the blade up faster.
- **C4. The folded Moth can still die unswept.** Two jumping strikes from the slab kill it at ticks 9 and 29, because it wakes only for a Vessel on its feet and the second strike lands first. It is a fair prize for spotting it, so leave it if that is meant.

## Retests asked for

- **Mashing:** it now lands three hits in a punish, not four. The kill takes two thrusts and costs two Wards (161–162 ticks, from 8–30 px). Fixed.
- **A Vessel that stays overhead:** no standoff. The hold ends at 42 ticks of `rise`, as capped, and the guard returns. After one turned pogo with no further input, the Vessel falls onto the thrusting body 34 ticks after the ring and loses a Ward, which is drawn and warned. From all three landing offsets I tried, steering to at least one side, 10 ticks after the ring, was clear.
- **The helm hook on other enemies:** only `glass-sentry` defines `helm`, so `helmed` is false for every other kind and their pogo path is unchanged. I confirmed this from the code and the kinds table, not by replaying each enemy. The Bailiff's head is still open, as before.
- **The helm hook on weapons:** all eight bounce the same height off a guarded and an open head. Seven deal nothing to the guarded head. Weapon 1 pierces shields and so deals its normal 17, as it does against a shield from the front.
- **The Moth's answers:** 240 of 240 replays were clear (both perches, floor and slab, stepping either way at 15 and 30 ticks).

## What works

- The parry and the riposte read well: a cross of light on an upright blade, then the coil with its running glint.
- The rapier is now close to one length in every pose.
- The wings' overlap with stone is down from 62 px to 15 at most, for a moment at the floor. The Moth turns at most once in a sweep, where its curve really doubles back.

## Not judged

Motion at speed, sound, the fold, the deaths, and play by hand. I saw stills and stepped simulations only.
