# Vault of Gilded Sorrow wing review · Critic round 1

This is an independent review of `v2/docs/reviews/m04-vault-package.md`. It covers:

- the new proofs: `tools/vault-campaign.mjs` (`vaultCampaign`, `vaultRespawn`) and `tools/midas-traces.mjs` with `m04/vault/package/traces.json`;
- the `spire-campaign.mjs`, `verification.js`, `capture.mjs` and `verify-rooms.mjs` changes;
- `profile.json`, the capture manifest and 22 of the 46 captures;
- the V1 baseline and the six step reviews;
- the approval dates and FAL figures against STATUS.md.

Read-only, except for this file. I did not run `verify-rooms.mjs` or the capture tool.

## Verdict

**Pass after fixes.** The new proofs are real and pass when rerun, and nearly every number matches its source:

- `vaultCampaign()` and `vaultRespawn()`;
- `midas-traces.mjs`: the output is byte-identical to the committed `traces.json`;
- `midasPace()`: mean 95.5 s, 72.1–113.5 s.

The profile, the trace table, the fight times, the approval dates and the FAL total all check out. Two statements need fixing:

- a climb count that is wrong;
- a capture disclosure that misses two scenes the story cannot reach.

There are also proof gaps the package does not mention, and three captures that contradict "kept whole".

## Must fix

1. **"All 8 named climbs" is wrong** (`m04-vault-package.md:19`). The six Vault rooms define **7** named climbs:
   - the Counting Hall has 1;
   - the Balance Bridge has 2;
   - the Hoard Descent has 1;
   - the Hoard Descent foot has 3;
   - the Ledger Room and the Hoard Chamber have none.

   I listed them with `buildRoom(id).climbs`. `vaultRoute()` makes **8 climbs**, because "Strongbox stack, east face" is climbed both on the way out and on the way back (`vault-routes.mjs:135, 178`). I reran it and got 8 uses of 7 names. The assert at `vault-routes.mjs:198-200` checks that each of the 7 is used. The error comes from 4.6b (`m04-vault-rooms.md:24`).

   Write "8 climbs over all 7 named climbs". The other figures in the row are correct: 50 checkpoints and 32 wall kicks from the rerun, the Bailiff felled twice and the Scarab once, and the return starting with `travel()` at `:162`.
2. **The captures section misses two scenes the story cannot reach** (`:111-115`). The package says only the Roland scene stages a Vessel "still wearing all seven Relics". But `greed-saint-draw` and `greed-saint-read` are staged the same way: the manifest gives `relics 7` and health 8 (`capture.mjs:354-355`, `story:ledger-room:334:224`). The Ledger Room lies beyond Greed's arch, which is barred in the story until a Relic is given, so a Vessel with all seven cannot be there. This is the same gap the Spire's round 1 raised as Must 3 (`m04/spire/package/critic-r1.md`), and there it covered exactly these saint scenes.

   Either restage them with `w4` or name all three scenes. A smaller point for the same paragraph: the claim, lock, forge and chakram scenes (`greed-claim-*`, `greed-lock-*`, `greed-forge-*`, `chakram-*`) are staged at `relics 6`, health 7, with the Censer given. The run reaches them with 4 Relics and 6 Wards. A story that goes to Greed first can reach that state, but the paragraph should say so in one clause.

## Should fix

1. **The story run's fight is not checked for lost Wards, but the package says "No Ward is lost"** (`:44`).
   - In story mode `vaultRoute` returns right after the lock breaks (`vault-routes.mjs:161`). The last Ward check is `mark("The Hoard Chamber", …)` at `:144`, before the seal.
   - `beginClaim` sets the Wards back to full (`practice.js:275`), so no later mark could see a loss.
   - The walk home uses `hubDriver`'s own `mark` (`vault-campaign.mjs:52`), which has no Ward check (`hub-routes.mjs:88-95`).

   I logged the Wards with a hook on `beginClaim`: 6 of 6 when the claim began, and never below 6 in the chamber. So the claim is true for this run, but nothing guards it. Add `assert.equal(p().hp, wards)` just before the `if (story) return` at `vault-routes.mjs:161`. The same gap probably exists in `spireRoute`.
2. **The respawn row does not disclose its shortcuts** (`:25`).
   - `vaultRespawn` moves between rooms with `g.travel()` (`vault-campaign.mjs:85`).
   - It puts the Vessel on the shrine with `place()` and sets `hp = 1` directly (`:108`).
   - It fells each enemy by setting `a.hp = 0` (`:93`).

   Felling that way is acceptable: it goes through the same `react()` path as a blade, as the Spire critic noted. The death is real: `hp = 0` and a step go through `practice.js:668-669`. But a reader of "replayed as the Spire's is" would not know about the rest. Add one line, as the Spire package's 3.10 note does for `travel()`.
3. **The rest check cannot tell that Up saved the checkpoint.**
   - Standing on a shrine kindles it, which already makes it the checkpoint and saves (`practice.js:636-637` → `kindle`).
   - I reproduced this. After `place()` at `rest.x` and the 4 idle ticks at `vault-campaign.mjs:109`, the disk already holds `{room: "balance-bridge", x: 100}`, before Up is pressed.
   - So the assert at `:112` passes even if `rest()` saved nothing.

   `g.resting` and the full Wards (`:110`) do prove that the Up rest happened. Either check `g.lastSave.tick` against the Up tick, or reword the claim as "standing at the shrine saves it as the checkpoint; Up restores every Ward". `spireRespawn` has the same issue (`spire-campaign.mjs:116-120`).
4. **Three captures contradict "set the Vessel still and kept whole"** (`:115`). The manifest gives the Vessel health 2, meaning just hit, in:
   - `midas-tally`: the Back Tally caught the Vessel (stage `midas:tally:tally:3:310:x340:f1`, `capture.mjs:322`);
   - `vault-bailiff-open`: the Vessel cannot be seen at 1× or in a 2× crop. It is blinking after the hit, so the "punish" shot shows no one punishing;
   - `vault-chamber`, a room scene labelled "the hanging scale and the strongbox doors". It is staged `hub:hoard-chamber:250:312` (`capture.mjs:297`), right inside Midas-Vane's dormant spot. The picture shows him turned, the Vessel at x 236 against his robe, and the Vessel hit.

   Restage `vault-chamber` with the Vessel near the door (x ≈ 80, as `midas-dormant` does), and give the other two the invulnerability the other fight stages have. Or reword the disclosure.

## Could fix

- **The fight times are measured differently.** The eager bot's 42.6 s (`:40, :79`) counts from the Vessel's first step in the chamber, about 0.9 s before the reveal. `midasWin` ticks from 0, and the reveal comes at tick 55. The practised clears count from the reveal (`midas-traces.mjs:145`, `midas-routes.mjs:200`). Say "from the door", or measure both from the reveal (41.7 s).
- **The Collection's punish** (`:83`) says "78 for a full sixteen". In `traces.json` it is 30 + 4 a coin and reaches 78 at **12** coins: 12 coins give 78, and so do 16. Say "up to 78 from twelve coins". Also, 4.6d's table gives "46–78" (`m04-midas.md:14`), but the traced low is 42 at 3 coins. One of the two documents should change.
- **Why the Weighing is rare** (`:85`) is half-explained. It is offered only in the mid-distance band (`gap` between `V.slam.near` and `V.weigh.max`, `midas.js:132-134`), as well as being displaced by the forced Collection at 6 or more coins (`:130`).
- **`midas-traces.mjs:136-154` copies `midasPace`'s player** rather than reusing it, so the two can drift apart. Today they agree: seeds 11, 3333 and 555555 give 91.0, 98.4 and 72.1 s in both.
- **Moves left out of the table.** Nine traced moves are excluded as cut short (Collection 5, Audit 3, Dividend 1). A count in the caption at `:67` would let a reader reconcile 102 complete moves with 111 traced.
- **Verifier cost.** `verify-rooms.mjs` now runs `campaignRoute`'s Malakor run three times and `spireCampaign` twice: once standalone, once inside `vaultCampaign`, plus `campaignRoute()` itself. That is about 13 s more per run. It is acceptable, but worth knowing as more wings are chained on.
- **"Every proof row runs in the verifier, which passes"** (`:29`). I did not rerun the full verifier. The work is also uncommitted.
- **The open items** (`:155`) leave out one item that 4.6c left as is: "the Bailiff also loses to walking away" (`m04-vault-teachers.md:73`).
- **The play note's command** (`:50`), `node tools/trace-v1-midas.mjs`, assumes `v2/` as the working directory, while `midas-v1.md` says to run it from the repository root. Pick one.

## What I verified

- **`vaultCampaign()`, rerun in 12.6 s.** All asserts pass and the results match `:35` and `:44`:
  - first 207.3 s and second 161.8 s;
  - third part 38 checkpoints, 13 doors, 21 wall jumps, 9,862 ticks (164.4 s);
  - fight 2,554 ticks (42.6 s), 18 moves, 1 stagger;
  - 4 Relics worn after the Crown.

  The Continue start is a walked save. The Spire run's last check travels into `spire-trial`, and `checkpoint()` saves only in `CHECKPOINT_ROOMS` (`practice.js:23, 370`), which does not include the belfry. So `:36` is accurate. The altar goes through `talk.pick`, and the claim, the lock and the lift run on the story game. The six sounds at `:41` are asserted (`vault-campaign.mjs:58`). The checks on Continue again match `:42`, and its `travel()` is disclosed. The run's route uses no `travel()` or `place()`. The ritual's Ward check reads `caps(game.story).hp` after the Crown.
- **`vaultRespawn()`, rerun:** `["bailiff on rest","scarab on rest","bailiff on death","scarab on death"]`. The asserts mean something:
  - each room has one foe of its kind, so "stays down" would fail if the foe came back;
  - the death happens in the Hoard Descent foot and returns to the Balance Bridge shrine, a different room;
  - the saved count of deaths is checked.

  Apart from Should 3, it is a faithful copy of `spireRespawn`.
- **`midas-traces.mjs`, rerun:** its output is byte-identical to the committed `traces.json`.
  - The four fights are 42.6, 91.0, 98.4 and 72.1 s, with 40 hits, 0 Wards lost and staggers 1/0/0/0.
  - Every table row at `:71-76` matches: count, phases, tell, active, punish and coins.
  - 40 cuts × 20 = 800 = `V.hp` (`midas.js:25`).
  - The 11 Back Tallies are 1 eager and 10 practised.
  - A stagger takes 5 hits inside 120 ticks (`midas.js:33`), which matches "five quick hits".
- **`midasPace()`, rerun:** mean 95.5 s, runs 91.0–113.5 s and 72.1 s, matching `:82`, `m04-midas.md:37` and STATUS.
- **The V1 baseline:**
  - `midas-v1.json` and `.md` give 150 HP, hittable only in recovery or stagger, Balance, Foreclose and phase-two Dividend, the rite after each move, and recovery 48.
  - Committed in `4acbe9d` (2026-12-15), before `src/game/midas.js` first appears (`7860ab7`, 2026-12-16), so it was traced before the port, as `:26` says.
- **The encounter row:** `vaultEnemies()` gives the Bailiff's reach as 403–737 and the Scarab 45 starting cases, as stated.
- **`profile.json`:** RTX 4070 Ti (ANGLE D3D11), 600 frames each, no console or GL errors, 6 draw calls and 0 frames of 25 ms or more.
  - Dividend: CPU p95 1.7 ms, GPU p95 4.71 ms.
  - Collection: CPU p95 1.7 ms, GPU p95 3.94 ms.

  This matches `:101-102`, and Dividend is the heavier on GPU. The Malakor and Aurelia comparison figures match `m03-package.md:82` and `m04-spire-package.md:81`.
- **Approvals and FAL:** every date at `:140-145` matches STATUS.md, and so do $0.64 of $0.80, $1.19 and $1.83 in all. The fixes listed at `:158-162` as unseen by a critic match the four step reviews (`m04-vault-rooms.md:40`, `m04-vault-teachers.md:65`, `m04-midas.md:52`, `m04-vault-rewards.md:72`), and so do the Coulds at `:154-157`.
- **Captures:** 46 scenes × 3 sizes = 138 entries plus the manifest. All are `staged: true`, with no console or GL errors. The list at `:119-132` accounts for all 46: 11 rooms, 4 enemy scenes, 14 fight scenes and 17 after.

  I viewed 22 at 1×, some also as 2× crops: `vault-hall`, `vault-hall-dais`, `vault-bridge-chasm`, `vault-descent-foot`, `vault-chamber`, `vault-flue-loft`, `vault-bailiff-open`, `vault-scarab-roll`, `midas-dormant`, `midas-glide`, `midas-collect`, `midas-count`, `midas-tally`, `midas-dividend`, `midas-kneel`, `greed-altar-menu`, `greed-claim-kneel`, `greed-claim-sin`, `greed-lock-broken`, `greed-forge-menu`, `chakram-thrown`, `greed-saint-read`, `greed-roland`.
  - I saw no broken art or floating pieces. The labels match what is shown, except the three in Should 4.
  - **Boss scale:** Midas-Vane's body is 36 × 72 (`midas.js:25`). Standing, he measures about 75 px to the crown tines against the Vessel's roughly 20, at least 3.5×. On his knees (count, stagger, claim) he is lower by design.
- **Quotation marks:** none in any dialogue shown, including his last line, Odile's Ledger, Roland, Cassian's forge offer and the altar's choice. None in `MIDAS_LAST_LINE` (`midas.js:358`) or the Odile and Roland strings in `narrative.js:205, 216`. There are no curly quotes anywhere in `src/game` text. The apostrophes are possessives and contractions only.
- **Plain language:** the package is clear and mostly careful. It discloses the return leg's `travel()`, the last check's `travel()`, what the story run leaves out, the unmeasured hardware floor and the unseen fixes. Its overclaims are the four above: the climb count, the Ledger Room scenes, "no Ward is lost" in the story fight, and "kept whole".
