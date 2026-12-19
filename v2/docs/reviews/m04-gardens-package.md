# Milestone 4.8 · The Mirror-Spire Gardens, wing review

This is the last step of the Mirror-Spire Gardens in [M4-BUILD](../design/M4-BUILD.md). It reviews the whole wing before the next one starts, against [PLAN](../PLAN.md)'s Milestone 4 evidence list, as the [Cloister's review](m04-cloister-package.md) did. There is no FAL spend in this step.

**Approved by the owner (2026-12-19).**

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`.

1. From the Ring, climb the west walls to the upper west walk and take the door up to the Choir Gallery.
2. Go over Pride's tier, the pier stubs and Vespera's bridge, and down onto Envy's tier. From the gallery's east door, climb the tier's east face instead.
3. Envy's altar stands just past the arch. Press Up, then give a Relic. It takes any Relic, whichever wings are already open.

Practice rooms (nothing saved): `?room=pale-terrace`, `?room=reflecting-stair`, `?room=reflecting-stair-head`, `?room=mirror-court`, `?room=silvered-corridor`, `?room=behind-the-glass`, `?room=shattered-hall`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Trials and returns, both ways** | The wing both ways at zero Relics with the production controller: 7 rooms, 65 checkpoints, all 6 named climbs used, no Ward lost. The Sentry is felled twice and the Moth once, and Syrinx is fought to her fall. The practice route starts with a `travel()` to the Choir Gallery's east door, and its return with another into the Shattered Hall after the claim; every other step is walked. | `tools/gardens-routes.mjs` ([4.8b](m04-gardens-rooms.md), [4.8c](m04-gardens-teachers.md), [4.8d](m04-syrinx.md)) |
| **Play the wing in the story, from the title** | **New in this review.** One story run through all five bosses built so far. | `tools/gardens-campaign.mjs`, below |
| Enemy references | The Glass Sentry and the Mirror Moth, from their locked 4.8a sheets. | [4.8a](m04-gardens-references.md), [4.8c](m04-gardens-teachers.md) |
| Encounter placement and safe arrivals | The Sentry's blade never reaches past x 438–710 on Pale Terrace, clear of the doors and the climb. The Moth never wakes for a Vessel at the shrine, the silver gate or the false mirror. Every door lands on solid footing, clear of other doors. | `gardensEnemies`, `gardensRooms` ([4.8b](m04-gardens-rooms.md), [4.8c](m04-gardens-teachers.md)) |
| Shortcuts | The silvered corridor (passage 5-5) joins Mirror Court and Pale Terrace. It is latched from its own side, walked both ways, and stays open in the save after the story run. | `gardensLatch`, `gardensCampaign` |
| **Saves and respawns** | **New in this review.** A felled Sentry or Moth stays down through the doors. Resting at Mirror Court's shrine, or dying, brings both back; the death returns the Vessel to the shrine and is counted. Shortcuts: the check moves between rooms with `travel()`, sets the Vessel on the shrine with `place()`, and sets health directly to lower Wards, fell foes and cause the death. | `gardensRespawn` |
| **Boss routes at zero Relics** | Syrinx avoided for a minute in each phase, every move answered from every spot tried, and beaten with the Oathblade alone, breaking reflections or breaking none. | `tools/syrinx-routes.mjs` ([4.8d](m04-syrinx.md)) |
| **Compare the Keeper with her V1 trace** | V1 Syrinx was traced **before the port**, in 4.8d. **New in this review:** the V2 fight traced across five whole fights. | [Against V1](#syrinx-against-the-v1-trace), [syrinx-v1.json](baselines/syrinx-v1.json), [traces.json](m04/gardens/package/traces.json) |
| Review the region before the next | This package, the captures and the critic round below | — |

Every proof row runs in the verifier (`node tools/verify-rooms.mjs`). It passes (exit 0) on the final code. The trace tool runs on its own and writes the file linked above.

## The story run (new)

`gardensCampaign()` continues from `cloisterCampaign({ keep: true })` on the same save. The verifier takes the three-boss and four-boss results from inside this run instead of playing them again; their own checks are unchanged.

1. **The first four bosses.** Malakor (207 s), Aurelia (162 s), Midas-Vane (164 s) and Obediah (177 s), each ending at home, with Continue between them.
2. **Continue** resumes at the Ring, a walked save, with four Keepers down.
3. **To Envy's altar:** up the Ring's west walls, over Pride's tier, the pier stubs and Vespera's bridge.
4. **The paid gate.** The Veil of Envy, saved before the ritual. After it the Vessel wears two Relics.
5. **The wing, on that Vessel:** the Sentry, the shrine, the Moth, the alcove, the false mirror and the cell behind it, and the silvered corridor both ways.
6. **Syrinx,** fought to her fall by the proof's bot in 86.8 s, the walk in and the reveal included (27 reflections split off, 25 broken, 7 flinches). No Ward may be lost on any tick of the fight. Then the claim, the Great Door, her lock breaking, and the lift home.
7. **What the save holds:** five kills, five broken locks, five paid gates, the open corridor, a Ring checkpoint and no deaths. The seal, the reveal, the mirror's burst, the fall, the claim, the lock and the impale all sounded.
8. **Continue again** finds all five Keepers down, their locks broken, the five Relics still given and five Remembrances unspent. In the Shattered Hall Syrinx kneels spent. This last check moves the Vessel with `travel()`.

The fifth part passes 64 checkpoints and 17 doors, makes 9 wall jumps and takes 13,502 ticks (225 s of play). No Ward is lost: the run checks for full Wards at Envy's altar before the ritual, through the wing (before the shrine's rest too, which would heal a loss) and the fight, and again on reaching the Ring.

**What the story run does not do.** It does not take or present Syrinx's Confession, though it walks to the saint that holds it, and it does not forge the Back of the Glass; those are proved on their own in 4.8e (`envyChecks`). Its return through the Gardens is the claim's fade, not the walk back, which `gardensRoute` proves on a practice Vessel.

**A fault found in the hub's test route.** The new check for full Wards at the altar failed at first. Crossing from the second pier stub to Vespera's bridge, the route took its run-up too close to the stub's lip, slid off and drowned once. The older hub route (2.3) had made the same slip all along, unseen, because nothing counted the Ward. Both now set off from further back, and the hub route checks, at the bridge and again at its end, that only its deliberate fall costs a Ward. The room itself is unchanged.

## Syrinx against the V1 trace

[The V1 baseline](baselines/syrinx-v1.json) was taken before the port ([notes](baselines/syrinx-v1.md)). V1 Syrinx:

- had 144 HP and could be hit only in recovery or stagger;
- never walked, only swapped sides;
- had three moves (Borrow, Exchange, and in phase two Afterimage), each followed by Envy's rite, arrows from four fixed lanes;
- recovered 42 ticks after every move, and never once touched a still player with Borrow, her signature.

V2 Syrinx is the redesign the owner approved in 4.8d ([SYRINX](../design/SYRINX.md)):

- Borrow became the fight's centre: a clean hit splits off a reflection that retraces the Vessel's last two seconds, blows included, and a pogo breaks it.
- She duels on foot with three moves: the Silver Thrust, the Crescent Vault and the Turning Blades. Exchange became Through the Glass, and Afterimage the phase-two echo of her thrust.
- 940 HP, 47 Oathblade cuts. The rite's arrows are cut.

Traced over five whole fights (`node tools/syrinx-traces.mjs`; ticks):

| Move | Count | Phases | Tell | Can hurt | Punish |
| --- | --- | --- | --- | --- | --- |
| Silver Thrust | 102 | 1, 2 | 28 | 19–33 | 32–40 |
| Turning Blades | 87 | 1, 2 | 22 | 11 | 20–25 |
| Through the Glass | 14 | 2 | 64 | 5 from above, 61 from a side | 60 |
| Crescent Vault | 7 | 1, 2 | 36 | 5 | 48 |

- 34 of the 244 moves are left out, because a stagger, a flinch, the mirror's burst or her fall came before her next move. 20 of them had already run their whole punish.
- The thrust's and the glass's live ticks are her own blade only; the phase-two echo is not counted.
- **The five fights,** from the end of the reveal to her fall. Each takes 47 cuts and loses no Ward:

| Fight | Seconds | In phase two | Reflections split off / broken | Their strikes | Flinches | Staggers |
| --- | --- | --- | --- | --- | --- | --- |
| Eager bot, breaking them | 79.8 | 45.3 | 25 / 21 | 7 | 5 | 1 |
| Eager bot, breaking none | 99.2 | 58.2 | 24 / 0 | 27 | 0 | 0 |
| Practised, seed 11 | 88.3 | 46.5 | 25 / 22 | 3 | 8 | 0 |
| Practised, seed 3333 | 101.2 | 67.2 | 25 / 24 | 5 | 7 | 0 |
| Practised, seed 555555 | 109.1 | 69.4 | 30 / 27 | 4 | 7 | 0 |

- **The Crescent Vault is rare** (7 whole ones in five fights). Five of them are the second move of her fixed opener, so every player meets it once, early; only two were her own choice. She vaults only at a Vessel further off, and the bots fight her close. A player who hangs back or takes to a ledge will meet it more.
- **Her theme's lift** (25 s) plays through 1.8 to 2.8 times in phase two of these fights, where 4.8f's review guessed about twice.

## Profile

Two sequences were profiled (`node tools/capture.mjs --profile-scene syrinx|syrinx-burst --frames 600`), each live with the Vessel pacing the floor. The machine ran nothing else of the project's at the time. On an RTX 4070 Ti (ANGLE D3D11):

| Sequence | CPU p95 (budget 4 ms) | GPU p95 (budget 10 ms) | Frames of 25 ms or more | Draw calls |
| --- | --- | --- | --- | --- |
| Through the Glass, phase two, three reflections standing | 2.8 ms | 3.5 ms | 0 | 6 |
| Every Mirror at Once, from the spear raised, two reflections standing | 2.2 ms | 3.7 ms | 0 | 6 |

For comparison, Obediah measured 2.6 ms CPU and 3.3 ms GPU, Malakor 1.8 and 3.9, Aurelia 2.9 and 3.7, and Midas-Vane 1.7 and 4.7. Neither run logged a console or GL error. Only these two sequences were compared, not every move.

This is not the hardware floor PLAN names (an i5-1135G7 with Iris Xe), which is still unmeasured for all five bosses. [Profile](m04/gardens/package/profile.json).

## Captures

[`m04/gardens/package/captures/`](m04/gardens/package/captures/) holds 101 scenes at 1×, 2× and 960×540 (dpr 2), with no console or GL errors ([contact sheet](m04/gardens/package/sheet.png)). They are staged one by one with the capture tool, not taken from the run, and they differ from it:

- The rooms, the enemies and the fight use a Vessel wearing all seven Relics. The run has three on reaching the altar and two after it.
- The barred altar, its menu, the barred silver gate, the saint and Roland's scene also stage all seven. The ritual and paid-arch scenes put the Censer on Envy's spike; the run gives the Veil.
- The claim, lock, forge, inventory and spear scenes stage six Relics.
- The fight's stages hold the Vessel still and whole, except `syrinx-vault-land` and `syrinx-stuck`, where the vault has just struck it. Among the enemies' scenes the Sentry has struck it in `gardens-sentry-thrust`, `-recover` and `-rise`, and the Moth in `gardens-moth-hang` and `gardens-court-petal`. The struck Vessel is drawn without its blink.

The 101 scenes: the rooms, the arch and the gate (20), the enemies (15), the fight from the empty hall to her fall (30), and after it the altar, the claim, the lock, the forge, the saint, Roland and the inventory (27) and the Twin-Spear (9).

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.8a References | [m04-gardens-references](m04-gardens-references.md) | batch approved 2026-12-17 ($0.64), picks 2026-12-18 |
| 4.8b The wing rooms and the silvered corridor | [m04-gardens-rooms](m04-gardens-rooms.md) | approved 2026-12-18, the false mirror included |
| 4.8c Teachers and regular enemies | [m04-gardens-teachers](m04-gardens-teachers.md) | approved 2026-12-18, the early Moth kill included |
| 4.8d Syrinx | [design](../design/SYRINX.md), [build](m04-syrinx.md) | design and build approved 2026-12-18, with the slip, 940 HP and the slower never-breaking fight |
| 4.8e Altar, Confession, forge | [m04-gardens-rewards](m04-gardens-rewards.md) | approved 2026-12-18 |
| 4.8f Cues and music | [m04-gardens-cues](m04-gardens-cues.md) | approved 2026-12-18 ($1.18) |

FAL spend in the Gardens: about $0.64 for references and $1.18 for sounds and the theme, about $1.82 in all. Syrinx's four tell poses, held in 4.8a for 4.8d, were never made.

## Open items carried forward

- **Hardware floor:** frame time on PLAN's laptop is unmeasured.
- **One slow frame in every claim measured** (42 to 85 ms), about 61 ticks in, as the Remembrance's title first appears. Obediah's has it as well as Syrinx's. The title is the likely cause, not confirmed. Not fixed.
- **The sounds and theme (4.8f)** were picked by measurement: nobody on the build side can listen, and the step had no critic round. The owner approved it without a note on it. The places most likely to need a change are the lift's loop point and the Sentry's thrust, raised 26 dB from a faint take.
- **The spear in the hand:** no one on the build side has played it.
- **Left open in the steps** (each is listed in its review):
  - 4.8b, Could: nine small points of art, among them the breach willow's tufts, the fountain's even blossoms, the likeness turning pinkish in the Vessel's light, and the ceiling's drips over the great mirror's frame. The petals and the likeness were judged in stills, not in motion.
  - 4.8d: the reflections stand still for more than half of the fight, by design; a Vessel camped on a ledge in phase one sees only vaults; she kneels spent in the middle of the hall wherever she fell.
  - 4.8e, Could: on stairs the Twin-Spear's shadow is drawn up to 5 px below its hit line.
- **Fixes no critic has seen.** The owner approved each step after its captures:
  - 4.8c's round 2 fixes (the Sentry's head closed as it straightens, the riposte from a turned blow);
  - 4.8d's round 2 fixes;
  - 4.8e's round 2 fixes (the front hand, the Remembrance's arrival, the proofs of what is drawn).
- **Reload in the claim's first two seconds:** closing the page between her fall and the claim still means fighting her again (no softlock), as with the other Keepers.

## The critic's round

One independent critic, who built none of this, checked the package against its sources, reran the story run, the respawn check, the Gardens and hub routes, the traces and the practised pace, planted 20 faults in a copy to see whether the checks catch them (18 were caught), and looked at the captures ([report](m04/gardens/package/critic-r1.md)). The trace file came out identical, and no broken art was found. Verdict: pass after fixes, with two Musts and four Shoulds. All six are fixed here; no critic has seen the fixes.

| Finding | Fix |
| --- | --- |
| **Must:** the hub route's new check stopped at the bridge; a Ward lost after it passed unseen. | Asserted again at the route's end. |
| **Must:** the evidence table left out enemy references, encounter placement and safe arrivals. | Two rows added. |
| **Should:** four struck-Vessel scenes were not named, and in three of them, and in the petal scene, the Vessel was not drawn, caught on its hurt blink. | Named. The capture tool now draws a struck Vessel, and the five scenes were taken again. |
| **Should:** the respawn check's shortcuts were not disclosed. | Listed. |
| **Should:** a Ward lost in Mirror Court before the shrine was healed before anything looked. | Asserted before the rest. |
| **Should:** most of the 34 moves left out of the traces had in fact run whole. | Reworded. |

Of its Coulds, four were wording and are corrected above, and `gardens-hall`, which showed her reveal under way, is staged again nearer the door. The trace tool keeps its own copy of the practised player, as Obediah's does.
