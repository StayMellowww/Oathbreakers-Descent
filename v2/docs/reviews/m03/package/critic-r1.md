# Milestone 3 package · Critic round 1

Independent review of [m03-package.md](../../m03-package.md), its new proof (`tools/campaign-routes.mjs`, the `wrath-routes.mjs` and `hub-routes.mjs` changes), `tools/malakor-traces.mjs`, `traces.json`, and the captures and profile in `captures/`.

## Verdict

**Pass after fixes.** Every PLAN evidence item has a real proof behind it, and every number I checked matches. The fixes are about honesty and one wrong capture: the captures are described as a storyboard of the run, but they are staged separately and do not match it. One capture shows a state the fight can never reach. Two small shortcuts in the campaign proof should be closed or disclosed.

## Must fix

1. **`boss-defeated` shows the anvil-altar whole, which cannot happen.** The anvil breaks under his first phase-two slam at the latest (`src/game/malakor.js:157-159`, and asserted in `malakor-routes.mjs` `malakorChecks`). Since a defeat needs phase two, the defeated arena always has a broken anvil. `boss-p2-rain`, `claim-sin`, `claim-link` and `malakor-spent` all show it broken; `boss-defeated-2x.png` shows it intact between them. The stage spec has no `:broken` flag: `tools/capture.mjs:363` `"boss:defeated:80:380"`, unlike `:361`/`:362`. Add `:broken` and recapture.
2. **"A storyboard of the run" overstates the captures** (`m03-package.md:92`). All 42 scenes are `staged: true` in `manifest.json`. They are separate setups, not frames of `campaignRoute()`, and they contradict it. The run and *How to play it* give the **Censer of Wrath**, but `altar-confirm`, `altar-rite-drive`, `altar-paid` and `lock-broken` (labelled "the Wings' socket lit") give the **Wings of Pride**. Wing and boss scenes are the stripped practice Vessel (`relics 7, health 3` in the snapshots). `wrath-cart` shows the floor Warden alive after the route has killed it. The saint and Roland scenes are before the gate is paid (`hp 8`). Either restage the altar and lock scenes with the Censer, or reword: "staged scenes along the route (the altar captures give the Wings; the proof gives the Censer)".

## Should fix

1. **Continue's title is hard-wired** (`campaign-routes.mjs:25,74`). `title("continue", true)` builds the Prologue with `canContinue: true` instead of `disk.exists`, the way `main.js:113` does. As written, the Continue row would be offered even if nothing had been saved. Pass `disk.exists` (and assert it is true).
2. **The title's result is not wired to the start.** `title()` asserts `t.result === choice` and returns it. Then the route itself calls `game.begin(newCampaign(), persist); game.save()` (`:43-44`) and `back.begin(disk.load(), persist)` (`:75-76`). That is a copy of `main.js:419-424`, not that code, and it leaves out `saves.erase()` on New Game. A regression in main.js's branch would not be caught. Either move that branch out of main.js into a small shared function (say `startFromTitle(result, game, saves, persist)`) and call it from both, or soften "the same way `main.js` does" (`m03-package.md:29`) to "mirrors `main.js`".
3. **The post-Continue checks teleport** (`campaign-routes.mjs:82,84`). `back.travel({ to: "west-walk", door: 1 })`, `back.player.place(412, 296)` and `back.travel({ to: "cinder-anvil", door: 1 })`. The state checks are valid (the arch opens on Up, Malakor is spent). But step 7 of the package (`:43`) reads as if they were played. Either say "placed at the arch" and "taken to the Cinder-Anvil", or walk Ring → West Walk with the `hubDriver` already used at `:50-56`.
4. **A misleading tool field.** `malakorWin()` returns `hits: boss.hits.length` (`malakor-routes.mjs:197`), which is **1**: the array is cleared after each stagger (`malakor.js:272`). The verifier recomputes 26 from HP drops (`malakor-routes.mjs` `malakorChecks`, the `win:` summary line). AGENTS.md says to fix tools that mislead. Make `malakorWin` return the HP-drop count. Also add `hits` to `traces.json`'s `win` summary, since the package quotes 26 hits under the traces rerun (`m03-package.md:74`) and the file does not hold it.
5. **"A reload mid-ritual" reloads after the ritual has ended** (`altar-routes.mjs:77-81`). It runs `still(g, 6)`, asserts `!g.rite`, then reloads. The proof still holds, because nothing is written when the ritual ends (`practice.js:293-298`), so the saved record is the same. But the row (`m03-package.md:17`) and the 3.7 review say mid-ritual. Take the reload before `still(g, 6)`.

## Nice to have

- **The broken lock's shackle floats.** In `lock-broken-2x.png` the top lock's body is gone but its open shackle is still drawn above the empty socket, with a gap to the ring. Drop it with the body, or seat it on the socket.
- **The story run never walks home.** "Back to the Ring" is the claim's fade, which is the designed path. The walk home is covered by the zero-Relic route back to the West Walk arch plus the hub route. One sentence in the package would say so.
- **`wards: caps(saved).hp`** (`campaign-routes.mjs:89`) reports the cap (7), not the Wards held at the end. The "no Ward lost" claim actually rests on the `mark` asserts in `wrath-routes.mjs` (`hp === wards`). Fine as is, but name the field `wardCap`.
- **"Read back from disk"** (`m03-package.md:43`): it is a `memoryStore` that stores strings, so the round trip is real serialization. But it is not disk or localStorage. Say "from the save store".
- **Spent twice is only re-tried for the weapon** (`forge-routes.mjs:67-69`). The Ember path never reopens the forge.

## What I verified

- **The PLAN row** (`PLAN.md:11`) **against the table.** Each row's proof exists and asserts what it claims:
  - Paid-gate resume: `altar-routes.mjs:80-84`.
  - Retry: `:99-111`, which forces death with `hp = 0` and pre-sets the gate. Acceptable for a unit proof.
  - Reload during the claim: `:118-141`, saved when the claim begins and broken once.
  - Enemy placement and respawn: `wrath-routes.mjs:276-290` and `:330-356`.
  - Forge, Armory and C1: `forge-routes.mjs:60-108` and `:125-158`.
  - Zero-Relic route and win, rerun by me: `wrathRoute()` gives 57 checkpoints, 6 named climbs, 12 kicks. `malakorWin()` gives 4,319 ticks (72.0 s), 32 moves, 1 stagger, 0 lost, 26 HP drops.
  - Retry and the fights run on the production `Practice.step`. The bot only feeds inputs.
- **`campaignRoute()`, rerun by me in about 10 s:** 37 checkpoints, 9 doors, 9 wall jumps, 11,392 ticks (189.9 s), 7 Wards, 3 teachers. All asserts pass, and every figure on `m03-package.md:45` matches.
  - Ring → West Walk → altar is walked with the production controller (`hubDriver`).
  - The altar menu is driven through `talk.pick`, the same path main.js uses for clicks and number keys (`main.js:209,320`).
  - The wing and the fight run on the same story game.
  - The Ring return is the claim's fade.
  - The `wrathRoute({ game })` and `hubDriver({ worn })` changes are small and correct. The zero-Relic route is unchanged apart from the `wards` baseline, which is 3 in practice.
- **Numbers:**
  - `RELICS.length` is 7. `masksByLoss[1]` is 7 Wards. `RITE.ticks` is 150. `CLAIM.ticks` is 150 (2,500 ms). `M.hp` is 520, which is 26 hits at 20 power.
  - Stagger is 5 hits in 120 ticks. `M.body` is back 20, front 24 (the old box was 64 px, 32 each way).
  - The `traces.json` table matches the package's move table exactly. Avoidance is 2,600 ticks per phase, 20 and 15 moves, 0 lost. Both Back-Hacks are drawn and avoided.
  - Every move leaves a punish of at least 16 ticks.
- **The profile** (`manifest.json` `profile`):
  - Boss scene, 600 frames, RTX 4070 Ti.
  - CPU p95 1.8 ms, GPU p95 3.87 ms (3.6 in 3.6, per `m03-malakor.md:52`).
  - 0 intervals of 25 ms or more, 6 draw calls.
  - No console, GL or failed network errors and nothing external. All 35 audio files load locally.
- **Captures.** 126 files, 42 scenes, all listed in the package. I viewed these at 2×: `ring-full`, `west-forge`, `altar-menu`, `altar-confirm`, `altar-paid`, `wrath-furnace-landing`, `wrath-cart`, `wrath-shrine-lit`, `boss-card`, `boss-sweep`, `boss-roar`, `boss-p2-rain`, `boss-defeated`, `claim-sin`, `claim-link`, `lock-broken` (cropped against `ring-full`), `malakor-spent`, `forge-done`, `armory-equipped`, `saint-read` (bell cropped, hangs from a beam), `roland-present`.
  - No missing art, wrong scenes or overlapping text, apart from the known open items: Cassian's subtitle and the defeated hammer head.
  - No quotation marks in any game text shown, and none in `narrative.js`, `altar.js`, `forge.js`, `confessions.js` or `malakor.js`.
  - Malakor's drawn body fits his narrowed box in the sweep and roar frames.
- **Package prose:** it follows the doc rules. The step approvals agree with STATUS.md. FAL spend is $1.18 + $1.28.
