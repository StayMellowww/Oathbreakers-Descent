# Gilded Spire wing review · Critic round 1

Independent review of `v2/docs/reviews/m04-spire-package.md`, its new proof (`tools/spire-campaign.mjs`, the `campaign-routes.mjs`, `verification.js`, `capture.mjs` and `verify-rooms.mjs` changes), `tools/trace-v1-aurelia.mjs` with `baselines/aurelia-v1.json`, `tools/aurelia-traces.mjs` with `m04/spire/package/traces.json`, `profile.json`, and the 45 captures. Read-only. I did not run `verify-rooms.mjs`.

## Verdict

**Pass after fixes.** The new proofs are real and pass: I reran `spireCampaign()` and `spireRespawn()`. The profile, the V1 baseline and most of the trace table match their files. But four statements do not match the code or the data:

- the both-ways route's numbers are stale;
- the Hymn's zero recovery is explained backwards;
- the altar captures are not disclosed as differing from the run;
- the Continue start is described as walked when a teleport wrote it.

## Must fix

1. **The route numbers are stale** (`m04-spire-package.md:15`). The package says "56 checkpoints, all 7 named climbs". Those are the 4.5c figures (`m04-spire-teachers.md:20`; 4.5b had 54 and 7, `m04-spire-rooms.md:19`). After 4.5d added the belfry corbels and the fight, `spireRoute()` now gives:
   - 64 checkpoints, 15 doors, 26 kicks;
   - 13 climb uses over **11** named climbs. The Spire rooms define 11, and `spire-routes.mjs:284-286` asserts that every one is used.

   The same row says the route goes "into the belfry and back". It does not disclose that the return leg begins with a teleport: after the lock breaks at the Great Door, `d.game.travel({ to: "spire-trial", door: 1 })` (`spire-routes.mjs:252`). Fix the numbers and say how the return leg starts.
2. **The zero-recovery Hymn is explained backwards** (`:73`). The package says it is "a Hymn answered on the ledge". In the code, an answered Hymn goes `ascend(…, true)` → `recover` (`aurelia.js:239, 255`), and that recovery is 66/56 ticks. An unanswered one goes `ascend(…, false)` → `finish()` with no recover state (`aurelia.js:199, 255`). `traces.json` agrees:
   - every Hymn with recovery 0 has danger 60 (unanswered). There is exactly one: pursuit, phase 1, `{tell 36, build 96, active 60, ascent 24}`.
   - every answered Hymn (danger 0) has recovery 66 or 56.

   AURELIA.md:82 gives the same rule: answered means 66 ticks of silent conducting. Reword: recovery 0 is the Hymn left unanswered, and she goes straight to her next move (a Dive, `aurelia.js:72`).
3. **The Captures section hides where the scenes differ from the run** (`:88-99`). This is the same failure as M03 critic r1 Must 2, which the M03 package fixed with a disclosure line (`m03-package.md:92`).
   - The run gives the **Wings** at Pride's altar. But `pride-altar-rite-drive` and `pride-altar-paid` are staged `paid-censer` (`capture.mjs:376, 378`; the label reads "the Censer on the spike, Pride's arch open"). The 2× crop shows an orange gem on Pride's spike.
   - `pride-saint-draw`, `pride-saint-read` and `pride-roland` are staged with all seven Relics worn (`relics 7`, health 8 in the manifest). The Choir Archive is beyond Pride's arch, so the story cannot reach that state.

   Either restage, or disclose both.
4. **The Continue start is described as walked** (`:32`): "its last check walks through the paid arch from the West Walk. That saves the West Walk as the checkpoint." The save is written by `back.travel({ to: "west-walk", door: 1 })` (`campaign-routes.mjs:84`). `Practice.travel()` calls `this.checkpoint()` (`practice.js:454`). After that the Vessel is `place()`d at the arch. So the second half starts from a save that a teleport check wrote, not from play. A player who closed the game after 3.10 would Continue at the Ring. `spireCampaign` also depends silently on that side effect (`spire-campaign.mjs:29-30`).
   - Minimum fix: say so.
   - Better: continue from a save written by play, then walk Ring → Choir Gallery. The route already starts with West Walk → Ring.

## Should fix

1. **`spireRespawn` is weaker than the Warden precedent it claims to extend** (`:21`). Compare `wrath-routes.mjs:332-356`:
   - **Rest:** `g.rest(g.room.rest)` is called directly while the Vessel stands at the door arrival (`spire-campaign.mjs:100`). The precedent places the Vessel at the station and presses Up. Nothing asserts that the rest restored Wards or saved.
   - **Death:** `g.respawn(true)` is called directly (`:101`). The precedent sets `hp = 0` and steps, which is the production death path (`practice.js:664-665`). Nothing asserts that the death returned the Vessel to the Choir Landing shrine or counted a death.
   - **Felling:** setting `hp = 0` is acceptable. It goes through the same `react()` → `alive = false` → `cleared` path as a blade (`actors.js:72-87`, `practice.js:533-537`). But `player.hurt` is stubbed for the rest of the life.

   Either match the precedent or describe the replay as calling `rest()` and `respawn()`.
2. **Why the Dive is rare is misexplained** (`:72`). The package says the picker aims at "a Vessel who has stayed away from the ledges". In the code the Dive follows:
   - a missed Hymn;
   - a Vessel more than 80 px away after a Hymn;
   - a Descent while the Vessel stays high (`aurelia.js:69-72`).

   The single traced Dive comes from the pursuit bot deliberately refusing a Hymn (`aurelia-routes.mjs:106-111`, asserted at `:137`).
3. **The V1 baseline came after the port.** M4-BUILD:44 says "4.5d Aurelia: the V1 baseline first", and PORTING:44 says "before each Milestone 4 port". The baseline is first recorded in this review, after 4.5d was approved and merged. Say so in *Against V1* or in the open items. PORTING:46 also asks for replay instructions committed beside the trace. Malakor has `malakor-v1.md`; Aurelia has only the JSON and the tool header.
4. **The open items leave out other fixes no critic has seen.** The package names only 4.5e's (`:125`), but there are three more:
   - 4.5b r4: "No critic has seen r4" (`m04-spire-rooms.md:29`);
   - 4.5c round 2 (`m04-spire-teachers.md:32`);
   - 4.5d's last fixes (`m04-aurelia-build-3.md:27`).

   `:101` "critic-cleared captures" therefore overclaims. 4.5b also lists the falls, the doorway slab and the icicle as **Should** (`m04-spire-rooms.md:31`), and the package lists them as nice-to-haves (`:120-123`).
5. **A garbled play note** (`:7`): "The Wrath altar must be paid first only if you also want Malakor." The route to Pride's altar does not need the Wrath altar paid at all. Reword it, for example: "Pride's altar takes any Relic; the Censer is needed only for Malakor."

## Could fix

- **Trace caption** (`:61`): "cut short by her fold" means the phase change (`traces.json` cut reason `phase`). Say "the phase change".
- **`aurelia-traces.mjs:26` hard-codes `lost: 0`.** It is backed by `clearAurelia`'s per-tick assert (`aurelia-routes.mjs:122`). Still, derive it from `wardLoss` so the file cannot drift.
- **`spireCampaign` returns `wards: caps(saved).hp`, which is the cap (7)**, not the Wards held. The same note was made in M03. The walks before the altar and after `spireRoute` returns use `hubDriver.mark`, which has no HP assert (`hub-routes.mjs:88-95`). "No Ward is lost" holds there only because nothing hostile is on those walks.
- **"Every row runs in the verifier, which passes on this commit"** (`:25`). The V1 baseline and `traces.json` come from standalone tools, and the work is not committed yet.
- **The profile stage forces a Descent with the Vessel on the floor** (`verification.js:177`, surface 312). The selector never picks that (`aurelia.js:67-69`). After about 3 s of 10 the run is ordinary phase two. The numbers are fine, but "heaviest sequence" is asserted, not compared with other moves.
- **The Vessel is invisible in `spire-sentinel-lunge` and `spire-moth-ring`.** Both snapshots have health 2, so the Vessel was just hit and is blinking. Its manifest x (422 and 214) shows nothing at 2×. The pictures show the enemy's blow, not its answer.
- **The rope walk "stays sealed"** (`:18, :118`). No door or stub for it exists in the Spire code. "Not built yet" is more exact.
- **The *Against V1* section describes the two fights but does not map them.** One line would help, such as V1 Dive → Cantor's Dive, V1 rite → nothing, and V1 recovery 48 for everything against V2's 40–66 by move.

## What I verified

- **`spireCampaign()`, rerun in about 11 s.** All asserts pass. First half 207.3 s and 41 checkpoints. Second half 52 checkpoints, 14 doors, 14 wall jumps, 9,710 ticks (161.8 s). This matches `:31` and `:40`. The altar menu runs through `talk.pick`, and the claim, the lock and the lift run on the same story game. The six sounds in `:37` are asserted (`spire-campaign.mjs:66`). The Continue-again asserts match `:38`, and the `travel()` use is disclosed.
- **`spireRespawn()`, rerun:** `["sentinel on rest","sentinel on death","moth on rest","moth on death"]`. Each case asserts that the foe is present, felled, absent after the doors and present after the rest or death. It is not vacuous: `foe()` finds any live one, and each room has exactly one of its kind, or the "stays down" assert would fail.
- **`traces.json`:**
  - The fights are recovery 61.92 s, single 142.07 s and pursuit 42.77 s, 54 hits each.
  - Every table row matches `:65-69` (count, tell, danger, recovery).
  - The counts add up: uses minus cut moves equals the table count for every move. Wing 34−1, Hymn 35−2, Descent 9−1, Reply 15−3, Dive 1.
  - 54 cuts × 20 = 1080 = `A.hp`. 107 s matches STATUS and the 4.5d changelog.
- **`aurelia-v1.json`** (V1 `src` is unmodified in git):
  - 138 HP; hit only in recovery or stagger (`baseBoss.js:142-144`).
  - Phase-one and phase-two move lists as stated.
  - Rite tell 26, active 78; recovery 48 throughout; tells 30–38.
- **`profile.json`:** scene `aurelia`, 600 frames, RTX 4070 Ti (ANGLE D3D11). CPU p95 2.9 ms; GPU p95 3.66 ms. 0 intervals of 25 ms or more; 6 draw calls. No console, GL or network errors, and nothing external. Malakor's 1.8 ms and 3.9 ms match `m03-package.md:82`. The budgets of 4 and 10 ms match PLAN:25.
- **Approvals and FAL:** every date in `:107-112` matches STATUS.md and CHANGELOG.md, and so do $0.77 of $0.80, $1.18 and $1.95 in all. The claim-reload open item matches `m04-spire-rewards.md:14`.
- **Captures:** there are 45 scenes × 3 sizes (135 entries) plus the manifest, all `staged: true`. The section's list accounts for all 45: 13 rooms, 4 enemy scenes, 11 fight scenes and 17 after. The rooms, enemies and fight use the stripped Vessel (health 3, as stated).

  I viewed 20 of them: `spire-pilgrim-buttress`, `spire-shaft`, `spire-head`, `spire-archive`, `spire-choir-east`, `spire-sentinel-lunge` (2× crop), `spire-moth-ring` (2× crop), `aurelia-waiting`, `aurelia-hymn-tell`, `aurelia-dive`, `aurelia-descent`, `pride-altar-barred` and `pride-altar-paid` (2× crops), `pride-claim-kneel`, `pride-spent`, `pride-lock-broken`, `pride-forge-menu`, `blades-feathers`, `pride-saint-read`, `pride-roland`.
  - No broken art and no floating pieces beyond the open items. The bell hangs from its yoke, and the brackets meet their piers.
  - **Boss scale:** Aurelia stands about 60 px against the Vessel's roughly 20 (`A.standing` 26×60), and over 80 with her wings, so at least 3×.
- **Quotation marks:** none in the dialogue shown (her last line, Cassian, the Hymnal, Roland). None in the string literals of `narrative.js`, `confessions.js`, `altar.js`, `forge.js`, `npcs.js`, `inventory.js` or `aurelia.js`; the only apostrophes are possessives and contractions.
