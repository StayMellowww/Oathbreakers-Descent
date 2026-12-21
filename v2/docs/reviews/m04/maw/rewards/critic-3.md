# Critic round 3: Gluttony's altar, Vorag's claim, Brann's Count and the Lamprey Greatsword (4.10e)

**Verdict: ready.** It is ready for the owner. There is no Must. The three Shoulds are small; S1 is a wrong sentence in the text the owner will read, so correct it first.

## Must

None. Round 2's M1 is settled.

- **Your numbers reproduce exactly.** My own copy of your three bots gave the same totals for all seven Keepers: bite 1, 0, 11, 0, 0, 5, 0; Focus 1, 3, 38, 38, 1, 30, 13; no healing 0, 0, 7, 0, 0, 1, 0.
- **The bite adds nothing on top of Focus.** I added a bot that uses both, biting when it can and Focusing otherwise. It won exactly as often as Focus alone, at every Keeper and every rhythm.

## Should

**S1. The review gives the wrong reason for Focus winning so often** (`docs/reviews/m04-maw-rewards.md`, "Focus itself is too strong for careless play with this sword (its blows give 9 Soul)").

The comparison is fair, but Soul is not the main cause. Same Focus bot, wins in 40:

| | Obediah | Midas | Ignis |
|---|---|---|---|
| Greatsword | 38 | 38 | 30 |
| Greatsword at 6 Soul | 35 | 29 | 19 |
| Greatsword at power 1 | 35 | 28 | 21 |
| Greatsword at both | 32 | 32 | 14 |
| **Oathblade** | **1** | **19** | **7** |

- With the Oathblade's Soul and power, the Greatsword still wins 32 against Obediah, where the Oathblade wins 1. What remains is its reach, arc, timing and hit-stop. I did not separate those.
- So this is mostly the **Greatsword's** strength, not Focus in general. Vorag is the exception: 13 with the Greatsword, 11 with the Oathblade.
- Leaving it to the Maw wing review is reasonable, since the sword's numbers are V1's. Record it there as "the Greatsword with Focus", with this table. Otherwise the review may tune Focus or Soul and miss it.

**S2. The spill is hidden about half the time.** `lampreySpill` is drawn from `paintTechniques`, which `paintVessel` skips on the blink frames after a hit (`greybox-art.js:241`, and the `player.invul` return in `paintVessel`). A spill always starts with that blink. Over its 20 ticks it showed for 3, vanished for 4, showed for 4, vanished for 4, then showed for 2. Drawing it before the blink return fixes this, and it is the only sign of the loss.

**S3. The new `lamprey-ready` picture does not exist, and its scene would be empty.** It is listed at `capture.mjs:622` but is missing from `round-3`. `verification.js:123` only applies `:fed9` alongside `swing` or `lash`, so with `:t70` alone the groove stays empty. I filmed that stage and no glint appeared. The glint itself works; I had to film it after a swing.

## Could

- **C1. A question for the owner: is the bite worth using?** Nine blows also earn 81 Soul, which is four Focuses, and being hit now empties the groove. The bite's remaining merit is speed: it heals in the middle of a fight without standing still. That is a safe choice, but the sword's special trait is now a small one.
- **C2. Midas has almost no limit in `careless()`.** He is exempt from the 15% cap, so only "Focus plus one" holds him, which is 39 of 40. A cap of about 15 would catch a real regression.
- **C3. Two fresh breaks still pass:** a parry that empties the groove, and the token leaving at 84 again. The game does both correctly now.
- **C4.** Drowning empties a full groove with no spill drawn.

## What holds

**Spill**
- It happens only on a blow that lands. An invulnerable Vessel keeps 9, and so does a parry.
- On a killing blow it shows for one tick, and after the respawn nothing is left over: `fed` and `spiltAt` are both 0.
- Filling the groove again during a spill draws both without fault, and every value drawn was finite.
- By reading: nothing is drawn while the Vessel is inside Vorag.

**Glint**
- It is now easy to see, as a small bright cross at the hand with a drip.
- Filmed standing, running, jumping and falling, it follows the hand and the facing. It hides during a dash and other actions, and returns.

**Claim**
- The token now leaves after his jaw has shut and opened again.
- The overlap with the last gulp is only a few ticks, with just the tail reaching the Vessel. It reads as gulps, a pause, then the token.
- The shorter flight still reads well from the bank and the ledge: face on, one turn, then down to the halo. It does not look rushed.

**Card:** the text fits on three lines and states the rule plainly. The lore below scrolls.

**Proofs**
- The unbroken copy passes, with `gluttonyChecks`, `confession` and `run`.
- The six main gaps I re-ran from round 2 are all caught now: the bite outliving its action, pogo feeding, the glint with another weapon, the glint during actions, a token that never turns, and a wrong card.
- Five new breaks are caught too: no spill, a partial spill, a spill while invulnerable, a spill not drawn, and no glint.

**Shared code:** Pride's and Lust's reward checks pass with the light fade.

## What I did not check

- **Wrath's reward checks:** `wrath-routes.mjs` exports none. It covers only rooms, the route and the teachers. I ran nothing for Wrath's claim, so the light fade there is untested by me.
- The full verifier, and all timings, as told.
- The glint during talk, rides and claims, or in rooms with other lights. I filmed it only in Gullet Vault.
- The two-foe break from round 2, which I did not run again. Your new check for it passes on the unbroken copy.
- The claim from the pool, the east ledge and the lip at the new timing. I filmed the bank and the west ledge; your `drawnClaim` covers the others.
- I looked closely at only the card among the round 3 stills. The rest I judged from film.
- How the sword feels to a skilled player.

Nothing in the project was changed. The scratch copy's source and tools still matched the project when I finished.
