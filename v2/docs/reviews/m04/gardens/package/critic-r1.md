# Mirror-Spire Gardens wing review · Critic round 1

This is an independent review of `docs/reviews/m04-gardens-package.md`, its evidence in this folder, the new tools (`gardens-campaign.mjs`, `syrinx-traces.mjs`) and the uncommitted tool edits. I changed no project file except this one. Reruns and mutations were done in a scratch copy. I did not run the full verifier, the capture tool or the profiler.

## Verdict

**Pass after fixes: 2 Musts, 4 Shoulds, 6 Coulds.** Every proof I reran passes, and the trace file comes out byte-identical. Every number I could check matches its source. The new checks caught 18 of the 20 faults I planted. The Musts are one claim that its check does not guard, and evidence PLAN asks for that the table leaves out. I found no broken art.

## Must fix

1. **"The hub route checks that only its deliberate fall drowns" is only true up to the bridge** (package line 48; the same sentence is in `CHANGELOG.md`).
   - The assertion is at `tools/hub-routes.mjs:174`, right after the bridge. Nothing looks at health after that.
   - I took a Ward away just before pier stub C, which is also over the basin. `hubRoute()` passed.
   - The route still has stub C, Envy's tier and the Undercroft's water slabs to cross.
   - Fix: assert health 2 again at the end of `hubRoute()`, or in every later `mark`. Keep the one at the bridge, because it names the place.
2. **The evidence table leaves out three things PLAN asks for at Milestone 4.**
   - PLAN's row 4 says: "Review enemy references, encounter placement, safe arrivals and respawn." The Gardens table has only respawn.
   - The Cloister's and the Vault's packages each have a row for "Enemy references" and one for "Encounter placement and safe arrivals".
   - The evidence exists. The Sentry and Moth were locked in 4.8a. `gardensEnemies` proves that the Sentry's blade (x 438–710) stays clear of the doors and the climb, and that the Moth never wakes for a Vessel at the shrine, the gate or the false mirror. `gardensRooms` checks every landing.
   - Fix: add the two rows, with links to 4.8a, 4.8b and 4.8c.

## Should fix

1. **The capture notes miss four struck-Vessel scenes, and in three of them the Vessel cannot be seen** (package, Captures).
   - The package names only `gardens-court-petal` among the enemy and room scenes.
   - `gardens-sentry-thrust`, `gardens-sentry-recover`, `gardens-sentry-rise` and `gardens-moth-hang` also show a Vessel that has been hit. The manifest has it knocked from x 520 to 510 and 506, and from x 620 to 634. In the thrust its action is `stagger`.
   - Health still reads 3 because the stage refills it every tick (`verification.js`, the `foe-` loop). The manifest's health therefore hides the hit.
   - In the thrust, the recover and the hang, as in the petal scene, the picture falls on an invisible tick of the hurt blink. Only the Vessel's light is left on the floor. A reader will take it for a missing hero.
   - Fix: name all five scenes and say why the Vessel is missing. Better, restage them with the Vessel out of reach.
2. **The respawn check's shortcuts are not disclosed** (evidence table, "Saves and respawns").
   - The package says a felled foe "stays down through the doors". `gardensRespawn()` uses no door. It moves with `travel()`.
   - It also fells foes by setting their health to 0, puts the Vessel on the shrine with `place()`, and causes the death by setting health to 0.
   - The Cloister's package listed all of these. Add the same sentence here.
3. **One stretch of the wing is not guarded by "No Ward is lost"** (package, "The story run").
   - I took a Ward away between entering Mirror Court and resting at its shrine. `gardensCampaign()` passed, because the rest heals it before the next `mark` looks.
   - It did not happen in this run. I logged every change of health, and the only one is 5 to 4 at the ritual.
   - Fix in `gardens-routes.mjs`: `walk(120); mark("At the shrine", …); rest();`. This adds a checkpoint, so the counts 65 and 64 would go up by one. A bare health assert before `rest()` avoids that.
4. **The note on the 34 left-out moves is wrong for most of them** (package line 74).
   - It says they were cut short, or never had anything live. But 20 of the 34 ran their whole punish after something live. Three of these are Through the Glass, with all 60 ticks.
   - They are left out because a flinch, a stagger, the burst or her fall came before her next move began, not because the move was cut.
   - Fix: "34 of the 244 are left out: a stagger, a flinch, the burst or her fall came before her next move. 20 of them had already run whole." The table does not change.

## Could fix

- **The Crescent Vault bullet leaves out the main reason it appears at all.** Five of the seven are her fixed opener's second move, one in each fight (`choose`, `opener < 3`). Only two in five fights were her free choice. Every player meets it once, early. Say so.
- **"Heard two to three times over" is a little high.** Phase two lasts 45.3 to 69.4 s, and the loop is 25 s. That is 1.8 to 2.8 times. "About two to nearly three times" is right.
- **"From the reveal to her fall" starts when the reveal ends.** The 90-tick reveal is not counted. The story run's 86.8 s does include it, and the walk in, so the two figures are not like for like.
- **The route's way out also starts with a `travel()`**, to the Choir Gallery's east door (`gardens-routes.mjs`, `if (!story)`). The package mentions only the one on the return. The story run does walk this leg.
- **`gardens-hall` is captioned "the great round mirror", but shows her reveal already under way**, with her figure in the glass. Stage it nearer the door, like `syrinx-dormant`, or change the caption.
- **`syrinx-traces.mjs` copies `syrinxPace`'s player** instead of sharing it, so the two can drift. Today they agree to 0.1 s: 88.3, 101.2 and 109.1 here, and 88.3, 101.1 and 109.1 there.

## What I verified

**Reruns**

- **`gardensCampaign()`:**
  - the first four bosses: 207.3, 161.8, 164.4 and 176.7 s;
  - the Gardens part: 64 checkpoints, 17 doors, 9 wall jumps, 13,502 ticks (225 s), two Relics worn after;
  - the fight: 5,210 ticks (86.8 s), 27 split, 25 broken, 7 flinches;
  - in the Gardens part, the tools call `travel()` once, for the last check, as the package says.
- **`gardensRespawn()`:** all four cases pass.
- **`gardensRoute()`:** 65 checkpoints and all 6 named climbs. `gardensLatch()` and `hubRoute()` pass.
- **The trace tool:** `traces.json` is byte-identical. Both tables match, as do 34 of 244, 47 cuts and no Ward lost.
- **`syrinxPace()`:** mean 102.3 s, 86.0–123.1 s over eight seeds.
- **The hub route's old fault is real.** With the old run-up (x 330) it drowns a second time, at x 319. The new story check fails with the old run-up too.

**Planted faults**

| Fault | Caught? |
| --- | --- |
| A Ward lost in the Ring, or on the bridge, on the way to the altar | Yes |
| The old run-up, in the story run and in the hub route | Yes, both |
| A Ward lost at the Door, or in the Undercroft, on the way home | Yes |
| A Ward lost in the corridor, or in the middle of the fight | Yes |
| A Ward lost before the shrine | **No** (Should 3) |
| A Ward lost at pier stub C in the hub route | **No** (Must 1) |
| Gate 5 or gate 3 dropped from the save | Yes, by the save's own validation, before the run's check |
| The latch never saved | Yes, by `gardensLatch` and by the story run |
| Felled foes back as soon as the room is left | Yes |
| Foes still down after a rest, or after a death | Yes |
| A death not counted, a rest one Ward short, or a death that forgets the shrine | Yes |

**Read against their sources**

- **V1:** 144 HP, hittable only in recovery or stagger, recovery 42, the rite after every move, no touch from Borrow. The baseline was committed (`77e7f87`) before the fight was built (`6588925`).
- **Profile:** CPU p95 2.8 and 2.2 ms, GPU p95 3.49 and 3.71 ms, 600 frames each, no frame of 25 ms or more, 6 draw calls. The other Keepers' figures match their packages.
- **Approvals, dates and spend** match the change log and the step reviews. $0.64 and $1.18 make $1.82.
- **The open items** match the step reviews, the nine Coulds of 4.8b included. The unheard sounds are disclosed.
- **The tool edits:** `cloisterCampaign` changes only what it returns, and the verifier still reports the shorter runs from inside the longer one.
- **Captures:** 101 scenes at three sizes, split 20, 15, 30, 27 and 9 as stated, with no console or GL errors. The files match the capture run's output. I viewed all 101 at 1×, and 12 close up at 2×.
  - The Relic counts are as the package says: seven, six after the ritual, six for the claim, lock, forge, inventory and spear.
  - In the 30 fight scenes, only `syrinx-vault-land` and `syrinx-stuck` show a struck Vessel, as stated.
  - I saw no floating pieces, clipped text or quotation marks in game text.

## What I did not check

- The full verifier's result, the frame times themselves, or that the machine was idle while they were taken.
- The sounds and the theme.
- The game in motion or in a browser, the practice room links included.
- The 960×540 pictures, beyond their count and their manifest entries.
- `syrinxChecks`, `envyChecks`, `gardensMirrors`, `gardensEnemies` and `gardensCueChecks`. I read their claims in the step reviews but did not rerun them.
