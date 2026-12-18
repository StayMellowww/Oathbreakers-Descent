# Milestone 4.7 · The Clockwork Cloister, wing review

This is the last step of the Clockwork Cloister in [M4-BUILD](../design/M4-BUILD.md). It reviews the whole wing before the next one starts, against [PLAN](../PLAN.md)'s Milestone 4 evidence list, as the [Vault's review](m04-vault-package.md) did. There is no FAL spend in this step.

The owner approved it on 2026-12-17.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`.

1. From the Ring, take the stair on the deck down to the Undercroft.
2. Go down to the water, over the slabs and up onto the quay.
3. Sloth's altar stands just past the arch. Press Up, then give a Relic. It takes any Relic, whichever wings are already open.

Practice rooms (nothing saved): `?room=sundial-court`, `?room=counterweight-stair`, `?room=counterweight-stair-head`, `?room=sleeping-gallery`, `?room=keepers-workshop`, `?room=dormitory`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Trials and returns, both ways** | The wing both ways at zero Relics with the production controller: 6 rooms, 67 checkpoints, all 9 named climbs used, no Ward lost. The Custodian is felled twice and the Bell Moth once, and Obediah is fought to his fall. After the claim fades to the Great Door, the return starts with a `travel()` back into the Dormitory; every step after that is walked. | `tools/cloister-routes.mjs` ([4.7b](m04-cloister-rooms.md), [4.7c](m04-cloister-teachers.md), [4.7d](m04-obediah.md)) |
| **Play the wing in the story, from the title** | **New in this review.** One story run through all four bosses built so far. | `tools/cloister-campaign.mjs`, below |
| Shortcuts | The wing has no locked shortcut of its own. The way home after Obediah is the claim's fade to the Great Door and the lift, in the story run. | `cloisterRoute`, `cloisterCampaign` |
| **Paired passages, both ways** | The rope walk (1-3) joins the Counterweight Stair's tower to the Spire's Pilgrim Landing, and is crossed both ways in the route and in the story run. In the story the Spire's gate stays barred until the Vessel first comes across from the Cloister; that is saved at once and kept across a reload. | `cloisterRoute`, `cloisterLatch` ([4.7b](m04-cloister-rooms.md)) |
| Enemy references | The Clockwork Custodian, from its locked 4.7a sheet. The Bell Moth returns from the Spire unchanged. | [4.7a](m04-cloister-references.md), [4.7c](m04-cloister-teachers.md) |
| Encounter placement and safe arrivals | The Custodian's weight never lands off the court floor (x 344–768), clear of the sundial's step, the climb and the door. The Moth keeps to the west bay, and a Vessel on the main climb never wakes it. | `cloisterEnemies` ([4.7c](m04-cloister-teachers.md)) |
| **Respawn** | **New in this review**, replayed as the Vault's is. On a story game, a felled Custodian and a felled Moth stay down through the doors. Resting at the Sleeping Gallery's shrine restores every Ward and brings both back. A death returns the Vessel to the shrine, is saved as a death, and brings both back. Shortcuts: the check moves between rooms with `travel()`, sets the Vessel on the shrine with `place()`, and sets health directly to lower Wards and fell foes. Reaching the shrine already saves it as the checkpoint, so the check proves the save but not that Up wrote it. | `cloisterRespawn` in `tools/cloister-campaign.mjs` |
| **Compare the Keeper with his V1 trace** | V1 Obediah was traced **before the port**, in 4.7d. **New in this review:** the V2 fight traced across four whole fights. | [Against V1](#obediah-against-the-v1-trace), [obediah-v1.json](baselines/obediah-v1.json), [traces.json](m04/cloister/package/traces.json) |
| Review the region before the next | This package, the captures and the critic round below | — |

Every proof row runs in the verifier (`node tools/verify-rooms.mjs`). The trace tool runs on its own and writes the file linked above.

## The story run (new)

`cloisterCampaign()` continues from `vaultCampaign({ keep: true })` on the same save. `vaultCampaign` now hands back its disk and title screen when asked; its own checks are unchanged. The verifier takes the three-boss result from inside this run instead of playing it a second time.

1. **The first three bosses.** Malakor (207 s), Aurelia (162 s) and Midas-Vane (164 s), each ending at home, with Continue between them.
2. **Continue** resumes at the Ring, a walked save, with three Keepers down.
3. **To Sloth's altar:** down the Ring's stair, over the water and up the quay.
4. **The paid gate.** The Aegis of Sloth, saved before the ritual. After it the Vessel wears three Relics.
5. **The wing, on that Vessel:** the Custodian, the Bell Moth, the rope walk to the Spire and back, the shrine, the clock dais and the Workshop.
6. **Obediah,** fought to his fall by the proof's bot in 69.7 s from stepping down off the door's ledge (25 moves, 3 staggers, 5 sleeps). No Ward may be lost on any tick of the fight. Then the claim, the Great Door, his lock breaking, and the lift home.
7. **What the save holds:** four kills, four broken locks, four paid gates, a Ring checkpoint and no deaths. The seal, the reveal, the fall, the claim, the lock and the impale all sounded.
8. **Continue again** finds all four Keepers down, their locks broken, the four Relics still given and four Remembrances unspent. In the Dormitory Obediah lies spent. This last check moves the Vessel with `travel()`.

The fourth part passes 49 checkpoints and 15 doors, makes 13 wall jumps and takes 10,599 ticks (176.7 s of play). No Ward is lost: the run checks for full Wards at Sloth's altar before the ritual, through the wing and the fight, and again on reaching the Ring.

**What the story run does not do.** It does not take or present Obediah's Last Drawing, and it does not forge the Quiet Clapper; those are proved on their own in 4.7e (`slothChecks`). Its return through the Cloister is the claim's fade, not the walk back, which `cloisterRoute` proves on a practice Vessel.

## Obediah against the V1 trace

[The V1 baseline](baselines/obediah-v1.json) was taken before the port ([notes](baselines/obediah-v1.md)). V1 Obediah:

- had 162 HP and could be hit only in recovery or stagger;
- never moved;
- had five moves (Toll, Kneel, Bell-Bound Swing, and in phase two Silence and Lethargy), each followed by Sloth's rite, a pendulum across the arena;
- recovered 60 ticks after every move.

V2 Obediah is the redesign the owner approved in 4.7d ([OBEDIAH](../design/OBEDIAH.md)):

- The rite's pendulum became the fight's centre: every move starts on its beat.
- The clock tightens while he goes unhit and slows with every hit, until he runs down and sleeps.
- Four moves: the Key Sweep (from the Bell-Bound Swing), the Counterweight (from Kneel's marked spot), the Hour Hand, and the Stopped Hour in phase two, when the pendulum is lowered.
- 1140 HP, 57 Oathblade cuts.

Toll and Silence are cut, and Lethargy is turned round: the Vessel slows the clock.

Traced over four whole fights (`node tools/obediah-traces.mjs`; ticks):

| Move | Count | Phases | Tempo at the start | Tell | Can hurt | Punish |
| --- | --- | --- | --- | --- | --- | --- |
| Key Sweep | 52 | 1, 2 | 48–72 | 26–38 | 9 | 25–46 |
| Hour Hand | 44 | 1, 2 | 51–72 | 31–43 | 14 | 24–43 |
| Stopped Hour | 5 | 2 | 48–63 | 40 | 24–32 | 32–45 |
| Counterweight | 5 | 1, 2 | 60–63 | 44–46 | 30 | 46–54 |

- 27 of the 133 moves are left out: those cut short by a stagger, a sleep, the pendulum's lowering or his fall, or that never had anything live.
- **The four fights:**
  - the proof's eager bot: 60.7 s from the door, 3 staggers, 4 sleeps;
  - three practised clears (seeds 11, 3333 and 555555 of the verifier's eight): 106.5 s, 108.6 s and 80.0 s from the reveal, with 5, 5 and 4 sleeps and one stagger between them.

  Each takes 57 cuts and loses no Ward. The verifier's practised clear over all eight seeds averages 102.8 s (80–119.2).
- **The clock rarely tightens far in these fights.** A player who keeps cutting holds the tempo between 48 and 72, and never meets its phase-one floor of 40. That floor is proved on its own in 4.7d (`obediahClock`).
- **The Counterweight is rare** (5 whole ones in four fights; the eager bot never met it). He drops it only on a Vessel 60 to 260 px away, and the bots fight him closer than that. A player who hangs back will meet it more.

## Profile

Two phase-two sequences were profiled (`node tools/capture.mjs --profile-scene obediah|obediah-weight --frames 600`), each live from the tell with the pendulum lowered, Obediah at the edge of its swing (where he stands in phase two) and the Vessel pacing the floor. The machine ran nothing else of the project's at the time. On an RTX 4070 Ti (ANGLE D3D11):

| Sequence | CPU p95 (budget 4 ms) | GPU p95 (budget 10 ms) | Frames of 25 ms or more | Draw calls |
| --- | --- | --- | --- | --- |
| Stopped Hour | 2.6 ms | 3.2 ms | 0 | 6 |
| Counterweight | 2.6 ms | 3.3 ms | 0 | 6 |

For comparison, Malakor measured 1.8 ms CPU and 3.9 ms GPU, Aurelia 2.9 and 3.7, and Midas-Vane 1.7 and 4.7. Neither run logged a console or GL error. Only these two sequences were compared, not every move.

This is not the hardware floor PLAN names (an i5-1135G7 with Iris Xe), which is still unmeasured for all four bosses. [Profile](m04/cloister/package/profile.json).

## Captures

[`m04/cloister/package/captures/`](m04/cloister/package/captures/) holds 57 scenes at 1×, 2× and 960×540 (dpr 2), with no console or GL errors ([contact sheet](m04/cloister/package/sheet.png)). They are staged one by one with the capture tool, not taken from the run, and they differ from it:

- The rooms, the enemies and the fight use a Vessel wearing all seven Relics. The run has four on reaching the altar and three after it.
- The barred altar and its menu stage all seven Relics. Its ritual and paid-arch scenes put the Censer on Sloth's spike; the run gives the Aegis.
- The claim, lock, forge and staff scenes stage six Relics. The two Drawing scenes and Roland's stage a Vessel still wearing all seven.
- The fight's stages hold the Vessel still and whole, except `obediah-sweep`, where the key has just struck it. The Custodian's weight has also struck it in `cloister-custodian-slack` and `cloister-custodian-rewind`, and the Moth's ring in `cloister-moth-ring`, where it is blinking and so not drawn.
- `cloister-dormitory` stands past Obediah's waking line, so he is already rising and the door is sealed. `obediah-dormant` shows him asleep.

The 57 scenes: the rooms (15), the enemies (6), the fight from his sleep to his fall (17), and after it the altar, the claim, the lock, the forge, the staff, the Drawing and Roland (19).

**A fault found in the capture tool.** It stages every scene once per picture size. A boss felled in one stage stayed down for the next pass, so Obediah was already dead when his fight scenes were staged again. Each stage now starts with no boss felled. This was the tool only; the game is right to remember a practice win for the session.

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.7a References | [m04-cloister-references](m04-cloister-references.md) | approved 2026-12-16 ($0.48) |
| 4.7b The wing rooms and the rope walk | [m04-cloister-rooms](m04-cloister-rooms.md) | approved 2026-12-17 |
| 4.7c Teachers and regular enemies | [m04-cloister-teachers](m04-cloister-teachers.md) | approved 2026-12-17 |
| 4.7d Obediah | [design](../design/OBEDIAH.md), [build](m04-obediah.md) | design and build approved 2026-12-17, 1140 HP included |
| 4.7e Altar, Confession, forge | [m04-cloister-rewards](m04-cloister-rewards.md) | approved 2026-12-17 |
| 4.7f Cues and music | [m04-cloister-cues](m04-cloister-cues.md) | approved 2026-12-17 ($1.20) |

FAL spend in the Cloister: about $0.48 for references and $1.20 for sounds and the theme, about $1.68 in all. Obediah's four tell poses, held in 4.7a for 4.7d, were never made.

## Open items carried forward

- **Hardware floor:** frame time on PLAN's laptop is unmeasured.
- **The sounds and theme (4.7f)** were picked by measurement: nobody on the build side can listen, and the step had no critic round. Whether the theme's tick sits with his clock can only be judged by ear. The owner approved 4.7f without a note on it.
- **The keystone:** Sloth's arch keeps its 4.7b cog while its altar carries the Door's hourglass. The other built arches carry their Door glyph.
- **Left open in the steps** (each is listed in its review):
  - 4.7b, Should, shared by every wing: the soft falls are darker than the pale haze, and the alcove's corbels sit under the drip band. Could: the rope walk's span is faint from the Spire's end.
  - 4.7d, Could: the lowered pendulum's rod is drawn behind the actors and its bob in front.
  - 4.7e, Could: the staff's swing smear, its crook's size in the hand, its upright outline off the anvil, and the altar's dim hourglass.
- **Fixes no critic has seen.** The owner approved each step after its captures:
  - 4.7b's round 3 fix (the gate's ties and the raised span);
  - 4.7c's round 3 fix (the drag's live ticks and the glint on the chain);
  - 4.7d's round 3 fixes (his crossing in phase two, the Stopped Hour's far side);
  - 4.7e's round 3 fixes (the clapper's colours, the claim's trail).
- **From this review's critic, Could:** in `obediah-p2` the lit bob covers his face at his end of the swing; his kneel and his sleep differ only by the sleep marks.
- **Reload in the claim's first two seconds:** closing the page between his fall and the claim still means fighting him again (no softlock), as with the other Keepers.

## The critic's round

One independent critic, who built none of this, checked the package against its sources, reran the story run, the respawn checks, the wing route and the fight's pace, broke the respawn check on purpose to see it fail, and looked at all 57 captures ([report](m04/cloister/package/critic-r1.md)). The trace file came out identical. Verdict: pass after fixes, with three Musts and three Shoulds. All six are fixed here; no critic has seen the fixes.

| Finding | Fix |
| --- | --- |
| **Must:** the package said his opener always starts with the Counterweight. It does not. | Reworded with its real range. |
| **Must:** it said the Vessel is whole in every fight scene. `obediah-sweep` and three enemy scenes show it struck. | All four named. |
| **Must:** a Ward lost between the Ring and the altar, or on the way home, passed the story run unseen. | Full Wards are now asserted at the altar and at the Ring, here and in the Vault's run, which had the same gap. |
| **Should:** 4.7f's sounds were not listed as unheard and uncriticised. | Listed above. |
| **Should:** the profile stood Obediah at x 400 in phase two, where he never stands. | Moved to x 491 and measured again. |
| **Should:** the critic's round was missing from the package. | This section. |

Of its Coulds, the staging of the Dormitory and the altar is now disclosed and the capture tool's error is trimmed. The two about his look are carried forward above. The trace tool keeps its own copy of the practised player.
