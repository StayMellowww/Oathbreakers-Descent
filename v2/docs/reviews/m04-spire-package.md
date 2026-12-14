# Milestone 4.5 · The Gilded Spire, wing review

The last step of the Gilded Spire in [M4-BUILD](../design/M4-BUILD.md#45--gilded-spire-owner-2026-12-09): the whole wing reviewed before the next one starts, against [PLAN](../PLAN.md)'s Milestone 4 evidence list. No FAL spend in this step.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`. From the Ring, wall-jump to the west terrace, climb the west shelves to the upper west walk, and take the door into the Choir Gallery. Wall-jump up Pride's tier: the altar stands beside the arch (Up, then give a Relic). Pride's altar takes any Relic, whether or not Malakor's wing has been opened.

Practice rooms (stripped Vessel, nothing saved): `?room=pilgrim-landing`, `?room=bell-shaft`, `?room=choir-landing`, `?room=choir-archive`, `?room=spire-trial`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Trials and returns, both ways** | The wing both ways at zero Relics, with the production controller: up the Bell Shaft, round the Choir Archive loop, the Sentinel and the Moth felled, into the belfry, Aurelia's fight and claim, then back from the belfry to the Choir Gallery. 64 checkpoints, 15 doors, 26 wall kicks and all 11 named climbs (13 uses), no Ward lost. After the claim fades to the Great Door, the return starts with a `travel()` back into the belfry; every step after that is walked. | `tools/spire-routes.mjs` ([4.5b](m04-spire-rooms.md), [4.5c](m04-spire-teachers.md)) |
| **Play the wing in the story, from the title** | **New in this review.** One story run through both bosses: New Game and Malakor (the 3.10 run), then Continue, back to the Ring, up to the Choir Gallery, the Wings given at Pride's altar, the Spire, Aurelia, the claim, her lock at the Great Door and the lift home. Continue again reads it all back. | `tools/spire-campaign.mjs`, below |
| Shortcuts | The wing's one loop is the Choir Archive's base-jump loop (up the ladder, across, down the far opening), in the route both ways. The way home after Aurelia is the claim's fade to the Great Door and the lift, in the story run. The Spire has no locked shortcut. | `spireRoute`, `spireCampaign` |
| Paired passages, both ways | **Not yet possible.** The Spire's only paired passage, the rope walk to the Clockwork Cloister, is not built yet: no door or stub for it exists in the code. It is built and proved both ways with that wing (M4-BUILD). | — |
| Enemy references | The Choir Sentinel and the Bell Moth, from the locked 4.5a sheets | [4.5a](m04-spire-references.md), [4.5c](m04-spire-teachers.md) |
| Encounter placement and safe arrivals | The Sentinel's whole reach stays clear of the doors, the shrine, the ladder's foot and the archive drop. The Moth wakes only for a Vessel in its own bay, never on the main climb. | `spireEnemies` ([4.5c](m04-spire-teachers.md#proof)) |
| **Respawn** | **New in this review**, replayed as the Warden's is. On a story game, a felled Sentinel and a felled Moth stay down through the doors. Standing at the Choir Landing's shrine and pressing Up restores every Ward, saves the shrine as the checkpoint, and brings both back. A death returns the Vessel to the shrine, is saved as a death, and brings both back. | `spireRespawn` in `tools/spire-campaign.mjs` |
| **Compare the Keeper with her V1 trace** | **New in this review.** V1 Aurelia traced on the unchanged V1 source, and the V2 fight traced across three whole fights | [Against V1](#aurelia-against-the-v1-trace), [aurelia-v1.json](baselines/aurelia-v1.json), [traces.json](m04/spire/package/traces.json) |
| Review the region before the next | This package, the captures and the critic round below | — |

Every proof row runs in the verifier (`node tools/verify-rooms.mjs`), which passes. The two trace tools run on their own and write the files linked above.

## The story run (new)

`spireCampaign()` continues from `campaignRoute()`, the 3.10 run, on the same save:

1. **The first boss.** New Game from the title, the Censer given, the Wrath wing, Malakor, the claim, his lock and home (207 s).
2. **Continue.** The 3.10 run ends with Continue, and its last check moves the Vessel into the West Walk with `travel()` and through the paid arch. Entering the West Walk that way saves it as the checkpoint, so Continue resumes there with Malakor down. The second half therefore starts from a save a `travel()` wrote, not from a walk; it depends on that check staying as it is.
3. **To Pride's altar.** Back to the Ring, up its west walls by wall jumps and shelves to the upper west walk, through the Choir Gallery's west door, and up Pride's tier by wall jumps.
4. **The paid gate.** The Wings of Pride, saved before the ritual. After it the Vessel wears five Relics.
5. **The wing, on that Vessel.** The 4.5b route on the story save, with the Sentinel and the Moth.
6. **Aurelia,** fought by the proof's bot to her knees. Then the claim, the fade to the Great Door, her lock breaking, and the lift home.
7. **What the save holds:** both kills, both broken locks, both paid gates, a Ring checkpoint and no deaths. The seal, the reveal, the fall, the claim, the lock and the impale all sounded.
8. **Continue again** finds both Keepers down, both locks broken, the Censer and the Wings still given, and both Remembrances unspent. In the belfry Aurelia kneels spent. As in 3.10, this last check moves the Vessel with `travel()`; the walk itself is proved above.

The second half passes 52 checkpoints and 14 doors, makes 14 wall jumps and takes 9,710 ticks (162 s of play). No Ward is lost.

`campaignRoute({ keep: true })` now hands back its game and disk, so a wing review can play on from it. Its own checks are unchanged.

## Aurelia against the V1 trace

[The V1 baseline](baselines/aurelia-v1.json) (`node tools/trace-v1-aurelia.mjs`, Malakor's tool with her class) is a different fight. V1 Aurelia had 138 HP and could be hit only in recovery or stagger. She ran a fixed interleaved list:

- **Phase one:** the Dive, Quill and the Light-Spear Volley.
- **Phase two:** adds the Antiphon, an afterimage Dive and the Mirage.

Each move was followed by Pride's arena-wide rite (tell 26, active 78), with a 48-tick recovery after every move. Tells ran 30–38 ticks.

The V1 trace was **recorded late**, in this review, after the port; the V1 source is unchanged since `538773c`, so it is the trace an early run would have given ([notes and a move-by-move mapping](baselines/aurelia-v1.md)).

V2 Aurelia is the BOSSES redesign the owner approved in 4.5d:

- An aerial fight in a two-storey belfry, reached by wall jumps.
- Five moves: the Wingbeat, Cantor's Dive, the Hymn of Precedence, the Bell Reply and Cantor's Descent.
- She can be cut at any time after the reveal.
- Her Hymn can be answered by landing on the ledge she names.
- 1080 HP, 54 Oathblade cuts.

Traced over three whole fights (`node tools/aurelia-traces.mjs`; ticks; moves not cut short by her phase change, a stagger or her fall):

| Move | Count | Tell | Can hurt | Recovery |
| --- | --- | --- | --- | --- |
| Wingbeat | 33 | 28–32 | 8–9 | 40–46 |
| Hymn of Precedence | 33 | 34–36, then a build | 0–60 (0 when answered) | 0–66 |
| Bell Reply | 12 | 34 | 10 | 44 |
| Cantor's Descent | 8 | 74 | 191 | 52–60 |
| Cantor's Dive | 1 | 42 | 18 | 50 |

- **The three fights:** recovery 62 s, single 142 s, pursuit 43 s. Each lands 54 cuts and loses no Ward. The practised clear the verifier times is 107 s.
- **The Dive** comes up in only one of the three fights. Her picker chooses it after a Hymn the Vessel did not answer, at a Vessel far from her, or after a Descent. The bots answer nearly every Hymn; the one Dive comes from the pursuit bot refusing a Hymn on purpose. Its windows are also proved move by move in 4.5d's replays.
- **Recovery of 0** is a Hymn left unanswered: she rises straight into her next move with no recovery. An answered Hymn recovers for 66 ticks (56 in phase two).

## Profile

Profiled sequence (`node tools/capture.mjs --profile-scene aurelia --frames 600`): phase two, live from early in her Descent across the belfry, with the Vessel pacing the floor. It is chosen as the busiest by eye (she crosses the whole belfry with dust and grit falling), not measured against her other moves; her picker would not choose a Descent with the Vessel on the floor, so the stage forces it. The profiler had no Aurelia scene, and an unknown name quietly measured the shaft. It now has one. On an RTX 4070 Ti (ANGLE D3D11):

- CPU p95 2.9 ms against a 4 ms budget (Malakor's 1.8 ms); GPU p95 3.7 ms against 10 ms (Malakor's 3.9 ms).
- No frame intervals of 25 ms or more.
- 6 draw calls.
- No console or GL errors.

This is not the hardware floor PLAN names (an i5-1135G7 with Iris Xe). That is still unmeasured, as for Malakor. [Profile](m04/spire/package/profile.json).

## Captures

[`m04/spire/package/captures/`](m04/spire/package/captures/) holds 45 scenes at 1×, 2× and 960×540 (dpr 2), with no console or GL errors. They are staged one by one with the capture tool, not frames from the run, and differ from it:

- The rooms, the enemies and the fight use the stripped practice Vessel.
- The altar's ritual and paid-arch scenes put the Censer on Pride's spike; the run gives the Wings.
- The saint and Roland scenes stage a Vessel still wearing all seven Relics, which the story cannot reach.
- In the Sentinel's lunge and the Moth's ring the Vessel has just been struck and is drawn flickering away from its recorded spot.

- **The rooms:** Pride's arch; Pilgrim Landing and its buttress; the Bell Shaft, foot and head; the Choir Landing; the Choir Archive; the belfry, also with every Relic given.
- **The enemies:** the Sentinel's tell and lunge, the Moth's tell and ring.
- **The fight:** her waiting under the bell, and the tell and strike of each of her five moves.
- **After:**
  - the altar barred, its choice, the ritual and the paid arch;
  - the claim's kneel, her Pride and the Low Note;
  - the lock snapping and broken, and her body spent;
  - the forge's menu and the blades rising;
  - the Wing-Blades' second beat and feathers;
  - the saint opening, the Hymnal read, and Roland.

Each step's own captures stay in `m04/spire/refs/`, `rooms/`, `enemies/`, `aurelia/` and `rewards/`. Not all were seen by a critic after their last fixes (below).

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.5a References | [m04-spire-references](m04-spire-references.md) | approved 2026-12-09 ($0.77 of $0.80) |
| 4.5b The wing rooms | [m04-spire-rooms](m04-spire-rooms.md) | approved 2026-12-12 |
| 4.5c Teachers and regular enemies | [m04-spire-teachers](m04-spire-teachers.md) | approved 2026-12-12 |
| 4.5d Aurelia | [design](m04-aurelia-design.md), [design 2](m04-aurelia-design-2.md), [build 1](m04-aurelia-build-1.md), [2](m04-aurelia-build-2.md), [3](m04-aurelia-build-3.md) | approved and merged 2026-12-12 |
| 4.5e Altar, Confession, forge | [m04-spire-rewards](m04-spire-rewards.md) | approved 2026-12-14 |
| 4.5f Cues and music | [m04-spire-cues](m04-spire-cues.md) | approved 2026-12-14 ($1.18) |

FAL spend in the Gilded Spire: about $0.77 (references) and about $1.18 (sounds and theme), about $1.95 in all.

## Open items carried forward

- **The rope walk** to the Clockwork Cloister is sealed, and is proved both ways when that wing is built.
- **Hardware floor:** frame time on PLAN's laptop is unmeasured for both bosses.
- **Left open in the steps** (each listed in its review):
  - rated Should in 4.5b: the Bell Shaft's falls reading a little like columns, the belfry doorway's flat slab, a banner cord behind an icicle;
  - nice-to-have in 4.5e: the lower feather's tip near the floor line on the blades.
- **Fixes no critic has seen,** checked by the builder on captures; the owner approved each step after seeing them:
  - 4.5b's round 3 fixes (captures `rooms/r4/`);
  - 4.5c's round 2 fixes;
  - 4.5d's last fixes ([build 3](m04-aurelia-build-3.md));
  - 4.5e's round 2 fixes (the hands on the blades and others).
- **Reload in the claim's first two seconds:** closing the page between her kneel and the claim still means fighting her again (no softlock). The same holds for Malakor.

## Critic check

**Round 1** ([critic-r1](m04/spire/package/critic-r1.md)): **Pass after fixes.** The critic reran both new runs; the profile, the V1 baseline, the trace table, every approval date and the FAL figures match their files. It found no quotation marks in game text, and Aurelia stands over three times the Vessel's height. All Musts and Shoulds are fixed:

- **Must:** the route numbers were 4.5c's. They are now the route's own (64 checkpoints, 11 climbs), and the return's `travel()` is named.
- **Must:** recovery 0 was explained backwards. It is the unanswered Hymn.
- **Must:** the captures differed from the run without saying so. The differences are listed.
- **Must:** the Continue start read as walked. It says now that a `travel()` wrote that save.
- **Should:** the respawn check called `rest()` and `respawn()` directly. It now rests at the shrine with Up and dies by losing its Wards, and asserts the Wards, the saved checkpoint and the saved death, as the Warden's does.
- **Should:** the Dive's rarity, the late V1 baseline (now disclosed, with [notes](baselines/aurelia-v1.md)), the incomplete open items, and a garbled play note. All fixed.
- **Could,** taken: "her fold", the hard-coded Wards lost (now explained), "on this commit", the rope walk "not built", the profile scene chosen by eye.
- **Could,** left: `wards` in the run's result is the Ward cap, not the Wards held. The walks outside `spireRoute` have no Ward assert of their own; the story run's end checks the save shows no death.

## Owner's note: the windows (2026-12-14)

The owner asked what the coloured band in the top of each window was, and said the belfry's upper windows looked empty.

- **The band** was meant as the last stained glass left in the window heads, but it was drawn as loose coloured squares with no lead and no frame, so it read as noise. It is gone from all six rooms. Arches without tracery are open; traceried windows show their stone heads, open to the sky. A leaded rose in each quatrefoil was tried and dropped on the critic's advice: at that size it was the same noise again.
- **The belfry's upper windows** had nothing behind them but haze. Far towers now stand up into them: a tapered ghost spire and a tower on the left, the gilded spire on the right. A tower tried behind the bell read as a pale slab under it and was taken out.
- **Left:** the slivers of sky beside the bell stay a warmer grey than the side arches; the bell's own gold light does that.

Before and after: [before](m04/spire/package/windows/before/rooms-before.png), [after](m04/spire/package/windows/rooms-after.png). [Critic](m04/spire/package/windows/critic-r1.md): pass after fixes; its Must (the rose) and first Should (the tower behind the bell) are fixed.

## Owner's decision

The owner approved the Gilded Spire on 2026-12-14, the window fix included.
