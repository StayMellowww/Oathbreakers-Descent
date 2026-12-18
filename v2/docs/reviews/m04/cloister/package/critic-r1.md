# Clockwork Cloister wing review · Critic round 1

This is an independent review of `v2/docs/reviews/m04-cloister-package.md`, its evidence in this folder, the new tools (`cloister-campaign.mjs`, `obediah-traces.mjs`) and the edits to `vault-campaign.mjs`, `verify-rooms.mjs`, `verification.js` and `capture.mjs`. I changed no project file except this one. I did not run the full verifier, the capture tool or the profiler.

## Verdict

**Pass after fixes: 3 Musts, 3 Shoulds, 6 Coulds.** The new proofs pass when rerun, and the trace file comes out byte-identical. Nearly every number matches its source. The Musts are two false sentences in the package and one claim that no check guards. I found no broken art in the captures.

## Must fix

1. **"His opener always starts with it" is false** (package, the Counterweight bullet under the trace table).
   - The package's own `traces.json` contradicts it. The eager fight opens with a Key Sweep at tick 180 and has no Counterweight at all. Only the three practised fights open with one.
   - The code skips it when the Vessel is nearer than 60 px or farther than 260 px (`src/game/obediah.js`, `choose`: `gap < V.weight.min || gap > V.weight.max`).
   - The 4.7f review already says the striking bot wins before he reaches for the Counterweight.
   - Fix: "his opener starts with it when the Vessel stands 60–260 px away; the eager bot is already too close, and never sees it".
2. **"The fight's stages hold the Vessel still and whole" is false for `obediah-sweep`** (package, Captures).
   - The manifest gives health 2 of 3 at all three sizes, and the 2x picture shows the Vessel inside the arc in its hurt pose.
   - The other 16 fight scenes do have full health.
   - `cloister-custodian-slack` and `cloister-custodian-rewind` also show a struck Vessel (health 2, knocked from x 488 to 474). The package mentions only `cloister-moth-ring`.
   - Fix: name all four scenes, or restage them.
3. **"No Ward is lost" is not checked on the story run's hub legs** (package, end of "The story run"; also the verifier's four-boss line in `verify-rooms.mjs`).
   - It is true of this run. I logged every change of health: the only drops in the Cloister part are the one the Aegis costs.
   - Nothing would catch a loss, though. I took one Ward away in the Undercroft on the way to the altar (tick 13), then in a second run on the way home (tick 9983). `cloisterCampaign()` passed both times.
   - On the way out, `impale` sets health to `min(health, cap)` (`src/game/practice.js:190`). A lost Ward is therefore hidden by the Relic's cost, and the check after the ritual still passes.
   - On the way home, `hubDriver.mark` never looks at health, and nothing else does after the claim refills it.
   - The wing and the fight are guarded: `cloisterRoute`'s `mark` checks Wards, and the fight is checked on every tick.
   - Fix in `cloister-campaign.mjs`: assert full Wards at Sloth's altar before pressing Up, and again at the Narthex. `vaultCampaign` has the same gap on the same kind of legs.

## Should fix

1. **The package does not say that nobody has listened to 4.7f.** It says only that the theme's tick can be judged by ear. The 4.7f review also says that no take has been heard by a person, that the picks were made by measurement, and that it had no critic round. Add this to the open items.
2. **The profile stages him where phase two never lets him stand.** Both scenes use `x400:p2` (`capture.mjs`, `verification.js`). In phase two he keeps out of x 150–490, which is why the captures use x 491. The cost figures are probably close, since the same things are drawn. Stage both at x491, or disclose it.
3. **The package points to a "critic round below" that is not there** (evidence table, last row). Add the section, with these findings and what was done about them.

## Could fix

- **Phase two's bob can cover his face.** In `obediah-p2-2x` the lit bob hides his hood and loupe at his end of the swing. The Stopped Hour no longer freezes there, so it lasts a moment each swing. It belongs with the open item about the rod and the bob.
- **The kneel and the sleep still look nearly alike.** In `obediah-kneel-2x` and `obediah-sleep-2x`, only the z's tell them apart.
- **`cloister-dormitory` is staged past his waking line** (x 250, trigger 150). The room picture shows him awake and the door sealed. Stage it at x 80, or say so.
- **The altar's first two scenes are not disclosed.** `sloth-altar-barred` and `sloth-altar-menu` stage seven Relics and eight Wards; the run arrives with four Relics.
- **Leftover debugging.** The "never reached" error in `verification.js` now dumps about fifteen fields. Trim it.
- **`obediah-traces.mjs` copies `obediahPace`'s player** instead of sharing it, so the two can drift. They agree today: seeds 11, 3333 and 555555 give 106.5, 108.6 and 80.0 s in both.

`STATUS.md` and `CHANGELOG.md` have no entry for this step yet. They need one before the turn ends.

## What I verified

- **`cloisterCampaign()`**, rerun:
  - first three parts 207.3, 161.8 and 164.4 s;
  - fourth part 49 checkpoints, 15 doors, 13 wall jumps, 10,599 ticks (176.7 s), three Relics worn after;
  - the fight 4,180 ticks (69.7 s), 25 moves, 3 staggers, 5 sleeps.

  It uses `travel()` only for the last check, as disclosed.
- **`cloisterRespawn()`**, rerun: all four cases pass. The checks can fail. When I made felled foes return through doors, it failed at the first return. When I made them never return, it failed at the rest. Its shortcuts are disclosed.
- **`cloisterRoute()`**, rerun: 67 checkpoints, all 9 named climbs, the Custodian felled twice, the Moth once, no change of health. The return starts with a `travel()`, as stated.
- **The trace tool**, rerun: `traces.json` is byte-identical. Every table row matches, as do the 133 traced moves with 27 left out, the four fight times, the sleeps and staggers, the 48–72 tempo, 57 cuts and no Ward lost.
- **`obediahPace()`**, rerun: mean 102.8 s, 80.0–119.2 s over eight seeds.
- **The Custodian's floor:** the check asserts landings between x 344 and 768, as the package says. The Moth is tested from five spots on the main climb and the tower top.
- **V1:** 162 HP, hittable only in recovery or stagger, five moves each followed by the rite, recovery 60. The baseline was committed (`e511ad1`) before the fight was built (`7b913d7`).
- **Profile:** CPU p95 2.8 and 2.7 ms, GPU p95 3.62 and 3.57 ms, 600 frames each, no frame of 25 ms or more, 6 draw calls, no errors. Malakor's and Aurelia's comparison figures match their packages, and Midas-Vane's match the change log. I cannot confirm that the machine was otherwise idle.
- **Approvals and spend:** all six dates match the change log and the step reviews. $0.48 and $1.20 make $1.68. The tell poses have no batch on record.
- **Open Shoulds and Coulds, and the fixes no critic has seen,** match the step reviews for 4.7b to 4.7e.
- **The tool edits:** `vaultCampaign` changes only what it returns. The verifier still reports the three-boss result, taken from inside the longer run. The capture reset clears both practice records of felled bosses.
- **Captures:** 57 scenes at three sizes (171 pictures), split 15, 6, 17 and 19 as stated, with no console or GL errors. I viewed all 57 at 1x or 2x.
  - Obediah's body is 84 px, 100 px to the top of his frame: about five times the Vessel. Even kneeling he is more than twice its height.
  - I saw no floating pieces, clipped text or quotation marks in game text.
  - The dark falls, the alcove's corbels and the faint rope span are visible, and are already listed as open.
