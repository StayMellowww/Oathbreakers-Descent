# Ruby Sanctum wing review · Critic round 1

This is an independent review of `docs/reviews/m04-sanctum-package.md`, its evidence in this folder, the new tools (`sanctum-campaign.mjs`, `ignis-traces.mjs`) and the uncommitted diff, the Wax Penitent's closing hand included. I changed no project file except this one. Reruns and planted faults ran in a scratch copy taken at 21:25. `sanctum-campaign.mjs` changed after that (see the Must); no other file in `src` or `tools` did.

## Verdict

**Pass after fixes: 1 Must, 4 Shoulds, 5 Coulds.** Every proof I reran passes, and `traces.json` comes out byte-identical. The Must was a check that could never fail: the one for the Great Door staying shut. The builder corrected that file while I was reviewing (21:28), and I confirmed the correction works. What is left of it is to make sure the verifier's result comes from the corrected file. I found no broken art in the captures.

## Must fix

1. **The check that the Great Door is still shut tests nothing** (`tools/sanctum-campaign.mjs:57`, as I received it; package, story run step 7).
   - It read `saved.doorOpen`. The save has no such field, so `!saved.doorOpen` was always true. The field is `opened` (`storage.js`, `newCampaign`).
   - I made the Door open at six locks and relaxed the save's own rule against that. The run passed. It also passed with `opened` simply set to true in the save.
   - With the save's own rule in place, both faults are stopped, by `validate()` and not by this check. So the claim was true, but the check did not guard it.
   - The verifier's new line repeats the claim ("the Great Door still shut").
   - **Already corrected in the project, not by me:** the file now has `assert.equal(saved.opened, false, …)` and, after Continue, `assert(!back.doorOpened, …)`. I ran the new file against both faults; it catches both, and passes without them.
   - **Still to do:** the verifier run in progress may have been frozen before 21:28. Quote a result taken from the corrected file.

## Should fix

1. **A Ward lost between Ignis's fall and her claim is not seen** (`tools/sanctum-routes.mjs`, after `"The route must bring Ignis down"`; package, "No Ward is lost").
   - I took a Ward away in that gap. `sanctumCampaign()` passed. `beginClaim()` refills the Wards, so the later check at the Ring finds them full.
   - The check on each tick stops when her state becomes `defeated`. The package says no Ward is lost in the whole part.
   - Fix: check the Wards on each tick of the wait for `d.game.claim` too, up to the tick before the claim begins.
2. **"All 5 named climbs used" should be 4** (evidence table, first row).
   - The wing has four named climbs in `rooms.js`: the wax buttress's east and west faces, and the Heart-Forge's two ledges.
   - The route's list has five entries because it climbs the buttress's east face twice, going in and coming back.
   - The verifier's Sanctum line has the same slip: it prints the length of that list as "named wall climbs".
   - Fix: "all 4 named climbs used (five climbs in all)", and count distinct names in the verifier's line.
3. **The closing hand's proof checks less than the package says** ("on exactly those ticks, and on no others; the verifier checks it").
   - The drawing itself is right. I compared old and new in 2,124 cases, over eight states, both facings, and rung or not. They differ only on the four grab ticks, and those match `handBox()` exactly.
   - The proof looks only at tell ticks 24 to 39 and one facing. These broken drawings pass it:
     - the hand shuts only when the Penitent faces left;
     - it also shuts early in the tell, or during the slam or the stuck hand;
     - the fingers, or the whole arm, vanish instead of shutting.
   - Fix: run it at both facings, over the whole tell, the slam and the recovery, and require the shut hand to keep most of the open hand's pixels.
4. **V1 Ignis did not "aim every move at the player's position"** (package, Ignis against the V1 trace).
   - In V1's source, Kindle burns two fixed beds, at x 120 and 264. Procession takes only a side from the player. The rite's beam crosses the floor on the same path every time, as the baseline's own table says.
   - Only Reap goes to the player's place.
   - The baseline notes (`ignis-v1.md`) make the same claim in one line.
   - Fix: "was called blind, but Reap struck where the player stood and Procession came from a side chosen by it. Nothing depended on sound."

## Could fix

1. **One finger stays up in the closed hand.** In `sanctum-penitent-grab` three fingers fold over the palm and one tip still points up, so it looks more like a crumpled claw than a fist. It is there on all four ticks (I checked 36, 38 and 39). The change from the open hand is clear at 2× and can be seen at 1×. Folding the top finger further would finish it.
2. **The story run skips the Heart-Forge's two ledge climbs.** It ends with the claim, before them. "What the story run does not do" names the walk back but not these. One clause covers it; `sanctumRoute` proves them.
3. **The save check leaves out the opened passages.** With passage 5-5, or all three, dropped from the save in this part, the run passes. The package does not claim them, but the Gardens' run does check 5-5. One line would keep it true for later wings.
4. **`sanctumRespawn()` does not check the Wards after a death.** A death that brings the Vessel back with one Ward passes. The package does not claim this either.
5. **"No console or GL errors" cannot be checked from the package.** The capture run's `manifest.json` is not kept beside the pictures. I found it in the builder's scratch folder, and it bears the claim out. Keep it, or a short extract, in the folder.

## What I verified

**Reruns**

- **`sanctumCampaign()`:** the first five bosses in 207.3, 161.8, 164.4, 176.7 and 225 s. The sixth part has 47 checkpoints, 11 doors, 4 wall jumps and 11,689 ticks (194.8 s). The fight is 4,816 ticks (80.3 s), 5 bells, 3 Hushes kept, one Relic worn after. In the sixth part `travel()` is called by the tool once, for the last check, as stated.
- **`sanctumRespawn()`:** all four cases pass. Its shortcuts are the ones the package lists.
- **`sanctumRoute()`:** 67 checkpoints, 6 rooms, no Ward lost. **`sanctumEnemies()`:** the arm's reach is x 383–677.
- **`ignis-traces.mjs`:** `traces.json` is byte-identical. Both tables match, as do 14 of 185 and the 8.5 to 17.3 s of silence. Each left-out move ends in a stagger, the heart's opening or her fall.
- **The practised player is the same** as `ignisPace`'s, by reading and by result: 102.5, 107.2 and 97.9 s in both. The mean over eight seeds is 106.1 s.

**Planted faults**

| Fault | Caught? |
| --- | --- |
| A Ward lost in the Ring or on the East Walk before the altar, or after the ritual | Yes |
| A Ward lost in the aisle, the tiers' foot, the niche, or the chapel before or after the rest | Yes |
| A Ward lost in mid-fight, during the claim, at the Door, or in the Undercroft | Yes |
| A Ward lost between her fall and the claim | **No** (Should 1) |
| Her lock not broken, or broken and not saved | Yes |
| The Door open at six locks | First version: only by the save's own rule. Corrected version: yes (Must 1) |
| A gate swapped, a victory lost, a death counted, a wrong checkpoint, a Remembrance spent | Yes |
| The Lantern not saved before the ritual | Yes |
| The opened passages or the lit shrines lost from the save | No (Could 3 for the passages) |
| Felled foes back on leaving (two ways), still down after a rest or a death, or only the Moth staying down | Yes |
| A death not counted or not saved, a rest one Ward short, a rest or a death that forgets the shrine | Yes |
| A death returning one Ward | No (Could 4) |
| The hand never shutting, a tick early or late, without a ring, or barely bending | Yes |
| The other broken hands in Should 3 | No |

Most campaign faults were planted in the sixth part, played on from the five-boss run's own save.

**Read against their sources**

- **Profile:** CPU p95 2.3 and 2.2 ms, GPU p95 3.98 and 3.91 ms, 600 frames each, no frame of 25 ms or more, 6 draw calls.
- **V1's other figures, the approvals, dates and spend, the 4.9d changes and the open items** match the baseline and the step reviews.
- **Links:** all resolve.
- **The evidence table** covers PLAN's Milestone 4 list. The missing passage is disclosed.
- **Captures:** 100 scenes at three sizes, split 18, 15, 27, 28 and 12 as stated. The files match the capture run's. The Relic counts and the list of struck-Vessel scenes are right against its manifest. I viewed all 100 at 1× and a few enlarged. I saw no floating or unsupported piece, no missing Vessel, no clipped text and no quotation marks in game text.
- **The closing hand in play:** in 44 scripted pogo fights, 40 were struck while it was shut, 37 of them on its first tick. So it explains the blow; it does not warn of it. The package claims no more than that.

## What I did not check

- The full verifier, which the builder was running, or the frame times themselves.
- The sounds and the theme.
- The game in motion or in a browser, the practice room links included.
- The 960×540 pictures, beyond their count and their manifest entries.
- `lustChecks`, the cue checks, `sanctumRooms` and the rest of Ignis's proofs. I read their claims in the step reviews but did not rerun them.
