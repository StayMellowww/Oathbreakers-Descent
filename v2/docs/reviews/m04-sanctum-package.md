# Milestone 4.9 · The Ruby Sanctum, wing review

This is the last step of the Ruby Sanctum in [M4-BUILD](../design/M4-BUILD.md). It reviews the whole wing before the next one starts, against [PLAN](../PLAN.md)'s Milestone 4 evidence list, as the [Gardens' review](m04-gardens-package.md) did. There is no FAL spend in this step.

**The owner approved this review on 2026-12-19** and started the Osseous Maw.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`.

1. From the Ring, take the east stair up to the East Walk.
2. Drop to the bridge. Lust's altar stands beside her arch.
3. Press Up at the altar, then give a Relic. It takes any Relic, whichever wings are already open.

Practice rooms (nothing saved): `?room=votive-aisle`, `?room=candle-tiers`, `?room=candle-tiers-foot`, `?room=votive-niche`, `?room=pyre-altar`, `?room=heart-forge`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Trials and returns, both ways** | The wing both ways at zero Relics with the production controller: 6 rooms, 67 checkpoints, all 4 named climbs used (one of them twice), no Ward lost. The Penitent is felled twice and the Moth once, and Ignis is fought to her fall. The practice route's way back starts with a `travel()` into the Heart-Forge after the claim; every other step is walked. | `tools/sanctum-routes.mjs` ([4.9b](m04-sanctum-rooms.md), [4.9c](m04-sanctum-teachers.md), [4.9d](m04-ignis.md)) |
| **Play the wing in the story, from the title** | **New in this review.** One story run through all six bosses built so far. | `tools/sanctum-campaign.mjs`, below |
| Enemy references | The Wax Penitent and the Censer Moth, from their locked 4.9a sheets. | [4.9a](m04-sanctum-references.md), [4.9c](m04-sanctum-teachers.md) |
| Encounter placement and safe arrivals | The Penitent's arm never reaches past x 383–677 in the Votive Aisle, clear of both doors, the stair's foot, the candle-wheel's drop and the first wax step. The Moth wakes only for a Vessel on its own platform. Every door lands on solid footing, clear of other doors. | `sanctumEnemies`, `sanctumRooms` ([4.9b](m04-sanctum-rooms.md), [4.9c](m04-sanctum-teachers.md)) |
| Shortcuts | **None yet.** The Sanctum's one passage, the linen cartway (2-6), leads to the Osseous Maw, which is not built. It is left out until that wing. | [4.9b](m04-sanctum-rooms.md) |
| **Saves and respawns** | **New in this review.** A felled Penitent or Moth stays down when the Vessel leaves and comes back. Resting at the Pyre Altar's shrine, or dying, brings both back; the death returns the Vessel to the shrine with every Ward and is counted. Shortcuts: the check moves between rooms with `travel()`, sets the Vessel on the shrine with `place()`, and sets health directly to lower Wards, fell foes and cause the death. | `sanctumRespawn` |
| **Boss routes at zero Relics** | Ignis avoided for a minute in each phase, every attack answered from every spot tried, and beaten with the Oathblade alone, ringing her bells or ringing none. | `tools/ignis-routes.mjs` ([4.9d](m04-ignis.md)) |
| **Compare the Keeper with her V1 trace** | V1 Ignis was traced **before the port**, in 4.9d. **New in this review:** the V2 fight traced across five whole fights. | [Against V1](#ignis-against-the-v1-trace), [ignis-v1.json](baselines/ignis-v1.json), [traces.json](m04/sanctum/package/traces.json) |
| Review the region before the next | This package, the captures and the critic round below | — |

Every proof row runs in the verifier (`node tools/verify-rooms.mjs`). All 81 sections pass on the final source, the critic's fixes included. (They were run in parallel on a frozen copy, with the source's hash checked before and after.) The trace tool runs on its own and writes the file linked above.

## The story run (new)

`sanctumCampaign()` continues from `gardensCampaign({ keep: true })` on the same save. The verifier takes the three-, four- and five-boss results from inside this run instead of playing them again; their own checks are unchanged.

1. **The first five bosses.** Malakor (207 s), Aurelia (162 s), Midas-Vane (164 s), Obediah (177 s) and Syrinx (225 s), each ending at home, with Continue between them.
2. **Continue** resumes at the Ring, a walked save, with five Keepers down.
3. **To Lust's altar:** up the Ring's east stair to the East Walk, and down to its bridge.
4. **The paid gate.** The Lantern of Lust, saved before the ritual. After it the Vessel wears one Relic.
5. **The wing, on that Vessel:** the Penitent, the candle-wheels, the Moth, the niche and back, and the shrine.
6. **Ignis,** fought to her fall by the proof's bot in 80.3 s, the walk in and the reveal included (5 bells rung, 3 Hushes kept). No Ward may be lost on any tick of the fight. Then the claim, the Great Door, her lock breaking, and the lift home.
7. **What the save holds:** six kills, six broken locks, six paid gates, a Ring checkpoint, no deaths, and every passage opened before still open. The Great Door is still shut. The seal, the reveal, the heart's opening, the fall, the claim, the lock and the impale all sounded.
8. **Continue again** finds all six Keepers down, their locks broken, the six Relics still given and six Remembrances unspent. In the Heart-Forge Ignis kneels spent. This last check moves the Vessel with `travel()`.

The sixth part passes 47 checkpoints and 11 doors, makes 4 wall jumps and takes 11,689 ticks (195 s of play). No Ward is lost: the run checks for full Wards at Lust's altar before the ritual, through the wing (before the shrine's rest too, which would heal a loss) and the fight, on every tick from her fall to the claim (which refills them), and again on reaching the Ring.

**What the story run does not do.** It does not take or present Perrin's Last Watch, though it walks to the saint that holds it, and it does not forge the Wick End; those are proved on their own in 4.9e (`lustChecks`). It does not climb the Heart-Forge's two ledges; `sanctumRoute` does. Its return through the Sanctum is the claim's fade, not the walk back, which `sanctumRoute` proves on a practice Vessel.

## Ignis against the V1 trace

[The V1 baseline](baselines/ignis-v1.json) was taken before the port ([notes](baselines/ignis-v1.md)). V1 Ignis:

- had 156 HP and could be hit only in recovery or stagger;
- never moved from her place;
- had three moves (Procession, Reap, and in phase two Kindle), each followed by Lust's rite, a thin beam from the middle of the hall;
- was called blind, but nothing she did depended on sound. Reap struck where the player stood, and Procession took its side from the player. Kindle's beds and the rite's beam were fixed. Procession and Kindle never touched a player standing still.

V2 Ignis is the redesign the owner approved in 4.9d ([IGNIS](../design/IGNIS.md)):

- She truly hears. Every blow goes to the place of the last sound, so silence, noise and her two bells are the player's tools.
- Reap became Votive Hands, the rite's beam became the Long Light, and Kindle's dimming became the Hush. Procession is cut. Heart Swing is new.
- 1,260 HP, 63 Oathblade cuts. She can be struck in every tell and move, except as the Hush falls and breaks.

Traced over five whole fights (`node tools/ignis-traces.mjs`; ticks):

| Move | Phase | Count | Tell | Can hurt | Punish |
| --- | --- | --- | --- | --- | --- |
| Votive Hands | 1 | 28 | 34 | 10 | 50 |
| Votive Hands | 2 | 29 | 34 | 10, then fire for 90 | 40 |
| Heart Swing | 1 | 23 | 30 | 14 | 34 |
| Heart Swing | 2 | 24 | 30 | 14 | 27 |
| The Long Light | 1 | 26 | 36 | 12 | 40 |
| The Long Light | 2 | 29 | 36 | 24, in two beams | 32 |
| The Hush, kept | 2 | 12 | 40 | none; she listens for 120 | 110 |

- 14 of the 185 moves are left out, because a stagger, the heart's opening or her fall came before her next move.
- **The five fights,** from the end of the reveal to her fall. Each takes 63 cuts and loses no Ward:

| Fight | Seconds | In phase two | Bells rung | Hushes, all kept | Outcries | Staggers |
| --- | --- | --- | --- | --- | --- | --- |
| Eager bot, ringing the bells | 77.8 | 46.8 | 5 | 3 | 12 | 1 |
| Eager bot, ringing none | 64.1 | 30.0 | 0 | 2 | 12 | 2 |
| Practised, seed 11 | 102.5 | 56.9 | 8 | 3 | 7 | 1 |
| Practised, seed 3333 | 107.2 | 68.9 | 7 | 4 | 5 | 0 |
| Practised, seed 555555 | 97.9 | 63.5 | 6 | 3 | 5 | 1 |

- **Her outcry is common:** 5 to 12 times a fight. It costs no Ward, but it is heard and felt more often than any rare move, so its sound and its throw are worth judging in play.
- **No traced fight breaks a Hush.** The bots keep it every time. The broken Hush is proved on its own in 4.9d.
- **The music in phase two:** it is silent for 8.5 to 17.3 s of each fight, through the Hushes. Her theme's lift (20 s) plays for the rest, about one to two and a half times through, and starts again after each Hush.

## One change to the wing

**The Penitent's grab is now drawn.** 4.9c left this for the wing review. A blow that rings on its hood makes its raised hand grab there in the tell's last 4 ticks, but the hand looked the same either way. It now shuts into a fist on exactly those ticks. The verifier checks every state at both facings, and that the fist is still a whole hand. The fist explains the blow more than it warns of it: 4 ticks is too short to react to. Nothing about what hurts has changed.

## Profile

Two sequences were profiled (`node tools/capture.mjs --profile-scene ignis|ignis-open --frames 600`), each live with the Vessel pacing the floor. The machine ran nothing else of the project's at the time. On an RTX 4070 Ti (ANGLE D3D11):

| Sequence | CPU p95 (budget 4 ms) | GPU p95 (budget 10 ms) | Frames of 25 ms or more | Draw calls |
| --- | --- | --- | --- | --- |
| Votive Hands, phase two, from the tell | 2.3 ms | 4.0 ms | 0 | 6 |
| The Heart Opens, from her song | 2.2 ms | 3.9 ms | 0 | 6 |

For comparison, Syrinx measured 2.8 ms CPU and 3.5 ms GPU, Obediah 2.6 and 3.3, Malakor 1.8 and 3.9, Aurelia 2.9 and 3.7, and Midas-Vane 1.7 and 4.7. Neither run logged a console or GL error. Only these two sequences were compared, not every move.

This is not the hardware floor PLAN names (an i5-1135G7 with Iris Xe), which is still unmeasured for all six bosses. [Profile](m04/sanctum/package/profile.json).

## Captures

[`m04/sanctum/package/captures/`](m04/sanctum/package/captures/) holds 100 scenes at 1×, 2× and 960×540 (dpr 2), with no console or GL errors ([contact sheet](m04/sanctum/package/sheet.png), [record](m04/sanctum/package/captures.json)). They are staged one by one with the capture tool, not taken from the run, and they differ from it:

- The rooms, the enemies and the fight use a Vessel wearing all seven Relics. The run has two on reaching the altar and one after it.
- The barred altar, its menu, the saint and Roland's scene also stage all seven. The ritual and paid-arch scenes put the Censer on Lust's spike; the run gives the Lantern.
- The claim, lock, forge, inventory and scythe scenes stage six Relics.
- The grab scene (`sanctum-penitent-grab`) sets the Penitent as if a blow had just rung on its hood; no pogo is in the picture.
- The stages hold the Vessel still, so some show it struck: `sanctum-penitent-slam`, `-stuck`, `-free` and `-rise`; `sanctum-moth-end` and `-spent`; `ignis-light`, `ignis-hands`, `ignis-hands-ledge` and `ignis-fire`. The struck Vessel is drawn without its blink.

The 100 scenes: the rooms and the arch (18), the enemies (15), the fight from her song to the last wick (27), and after it the altar, the claim, the lock, the forge, the saint, Roland and the inventory (28) and the Scythe (12).

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.9a References | [m04-sanctum-references](m04-sanctum-references.md) | batch ($0.64), one retry ($0.16) and picks approved 2026-12-19 |
| 4.9b The wing rooms | [m04-sanctum-rooms](m04-sanctum-rooms.md) | approved 2026-12-19 |
| 4.9c Teachers and regular enemies | [m04-sanctum-teachers](m04-sanctum-teachers.md) | approved 2026-12-19, the open points left as they were |
| 4.9d Ignis | [design](../design/IGNIS.md), [build](m04-ignis.md) | design and build approved 2026-12-19, with the outcry and 1,260 HP |
| 4.9e Altar, Confession, forge | [m04-sanctum-rewards](m04-sanctum-rewards.md) | approved 2026-12-19, with its changes to approved looks and weapons |
| 4.9f Cues and music | [m04-sanctum-cues](m04-sanctum-cues.md) | approved 2026-12-19 ($1.18) |

FAL spend in the Sanctum at the listed rates: about $0.64 for references and $1.18 for sounds and the theme, about $1.82 in all. One Wax Penitent job failed and was run again; whether FAL charged for the failed one (up to $0.16) is not known.

## Open items carried forward

- **The Candle Tiers' high bracket leads nowhere.** It is an optional perch over the Moth's platform, and the Moth never wakes for a Vessel on it. Nothing was put there in 4.9c or 4.9e. It can stay as a lookout, or go.
- **The linen cartway** (passage 2-6) waits for the Osseous Maw. *Built since, in [4.10b](m04-maw-rooms.md), on the Candle Tiers' high bracket.*
- **Hardware floor:** frame time on PLAN's laptop is unmeasured.
- **One slow frame in every claim measured** (62 to 85 ms in hers), about 62 ticks in, as the Remembrance's title first appears. The title is the likely cause, not confirmed. Not fixed.
- **The sounds and theme (4.9f)** were picked by measurement: nobody on the build side can listen, and the step had no critic round. The places most likely to need a change are the lift's loop point, the music's return after a Hush, her sung outcry, and four effects raised 18 to 25 dB from faint takes.
- **The scythe in the hand,** and the throw of her outcry: no one on the build side has played them.
- **Left open in the steps** (each is listed in its review):
  - 4.9c, Could: two unusual pogo patterns still fell the Penitent for free, no faster than the careful fight. The Chain-Whip cuts through its set wax, by design.
  - 4.9d: a cut begun in the last four ticks of the Hush's tell lands unheard, for 20 damage. The Chain-Whip should still harm her while other blows are turned; this was read from the code, not tested.
  - 4.9e, Could: beside a wall the scythe's blade is drawn over the masonry.
- **Fixes no critic has seen.** The owner approved each step after its captures:
  - 4.9b's last five small fixes;
  - 4.9d's last three (her fires going out as the Hush falls, and two proofs);
  - 4.9e's last (no flame of the ring inside thin stairs).
- **Reload in the claim's first two seconds:** closing the page between her fall and the claim still means fighting her again (no softlock), as with the other Keepers.

## The critic's round

One independent round: **pass after fixes, with 1 Must, 4 Shoulds and 5 Coulds** ([report](m04/sanctum/package/critic-r1.md)). The critic reran the new proofs, got the same numbers and a byte-identical trace file, and looked at all 100 captures. All ten findings are fixed. **No critic has seen the fixes.**

- **Must:** the check that the Great Door stays shut read a save field that does not exist, so it could not fail. It now reads the real one, in the save and after Continue.
- **Should:**
  - a Ward lost between her fall and her claim went unseen;
  - this page counted 5 named climbs, not 4, and so did the verifier's line;
  - the closing hand's proof let several broken drawings pass;
  - this page and the baseline notes said every V1 move aimed at the player.
- **Could:** one finger stayed up in the closed hand, which is now a full fist. The ledge climbs are named above, the opened passages and the Wards after a death are checked, and the capture record is kept.

Each new check was tried against a fault planted in a scratch copy, 11 in all, and every one was caught: two for the Door, six for the hand, and one each for the Ward, the passages and the death.
