# Milestone 4.10 · The Osseous Maw, wing review

This is the last step of the Osseous Maw, the seventh and last wing, in [M4-BUILD](../design/M4-BUILD.md). It reviews the wing against [PLAN](../PLAN.md)'s Milestone 4 evidence list, as the [Sanctum's review](m04-sanctum-package.md) did. No FAL was spent in this step.

**The owner approved this review on 2026-12-21,** the parry fix included, and started 4.11.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`. From the Ring, take the stair down to the Undercroft. Gluttony's altar stands beside its arch, before the quay. Press Up and give a Relic.

Practice rooms (nothing saved): `?room=rib-walk`, `?room=cistern-steps`, `?room=cistern-steps-foot`, `?room=low-channel`, `?room=offering-table`, `?room=gullet-vault`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| Trials and returns, both ways | The wing both ways at zero Relics, the cistern full and drained | `tools/maw-routes.mjs` ([4.10b](m04-maw-rooms.md), [4.10c](m04-maw-teachers.md), [4.10d](m04-vorag.md)) |
| **Play the wing in the story, from the title** | **New.** One story run through all seven Keepers, to the Great Door open | `tools/maw-campaign.mjs`, below |
| Enemy references | The Rib Crawler and the Cistern Leech, from their locked sheets | [4.10a](m04-maw-references.md), [4.10c](m04-maw-teachers.md) |
| Encounter placement, safe arrivals | Every door lands on solid footing, clear of other doors | `mawRooms`, `mawEnemies` |
| Shortcuts | The linen cartway to the Sanctum (2-6) | [4.10b](m04-maw-rooms.md) |
| **Saves and respawns** | **New.** The Crawler and the Leech stay down through the doors, and return on a rest or a death. The pulled lever stays pulled. The check uses `travel()`, `place()` and set health | `mawRespawn` |
| Boss route at zero Relics | Vorag, every attack answered, beaten with the Oathblade alone | `tools/vorag-routes.mjs` ([4.10d](m04-vorag.md)) |
| Compare the Keeper with his V1 trace | Traced before the port; the V2 fight traced over five whole fights | [Below](#vorag-against-the-v1-trace) |

## The story run (new)

`mawCampaign()` plays on from the six-boss run, on the same save.

1. **Continue** at the Ring with six Keepers down and one Relic left.
2. **Gluttony's altar.** The Chalice is given, and saved before the ritual. The Vessel now wears nothing.
3. **The Maw:** the Crawler, the cistern, the shrine, and Vorag fought to his fall in 56.7 s, the walk in and the reveal included. Then the claim.
4. **The seventh lock breaks and the Great Door opens by itself**, for the first time after real victories. It is saved open.
5. **Back into the Maw with no Relic**, for what the way to Vorag passes by: the lever, the Leech, and Brann's Count at the end of the Low Channel. Then home.
6. **Continue again:** seven Keepers down, the Door open and not opening twice, no Relic back, seven Remembrances unspent, Vorag spent in his vault.

The seventh part passes 88 checkpoints and 17 doors in 248 s, with no Ward lost and no deaths. Its last checks, after the second Continue, move the Vessel with `travel()`.

**What it does not do:** present Brann's Count, forge the Greatsword, or use the linen cartway in the story. Each is proved on its own (`gluttony-routes.mjs`, `mawLatch`).

## Three things changed

### A parry now turns the whole blow

[4.10c](m04-maw-teachers.md) left a note that a parried lunge could still hurt. It was worse than that. **The Aegis's parry failed against all twelve foes whose blows it can turn**, Malakor and Midas-Vane included. A blow stays on the Vessel for 3 to 16 ticks, the parry turned the first, and the next one hurt. V1 has the same fault.

A parry now also turns the rest of that blow, for up to 18 ticks (0.3 s). Another blockable blow from the side it faces is turned too, if it comes within that time. A separate blow from behind still lands, and so does one that cannot be blocked. The Aegis is therefore stronger than it was. `tools/parry-routes.mjs` proves it against all twelve; it starts the guard on the tick of contact, so it proves the rule and not a player's timing.

### The Great Door's hall draws faster

The claims' time over budget (4.10e) was mostly not the claims'. Half of each measured run is the Great Door's hall, where the claim ends, and it was the slower half: the Door's leaves and the Ring's iron were redrawn pixel by pixel every frame. They are now drawn once and replayed while the Door is shut or open. All 39 captures of the Door (13 scenes, three sizes) are identical to the old ones, byte for byte.

### No slow frame in a claim

The Remembrance's title is the cause, now confirmed: the browser took 37 to 77 ms to draw that lettering for the first time. It is laid out once as the page loads, too faint to see.

Old and new, measured in turn on the owner's machine (600 frames; budgets: CPU 4 ms, GPU 10 ms):

| Claim | CPU p95, whole run | CPU p95, in the hall | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Vorag's, before | 3.5, 3.5 ms | 3.6, 3.6 ms | 1, 1 |
| Vorag's, now | 3.0, 3.0 ms | 2.3, 2.3 ms | 0, 0 |
| Ignis's, before | 3.4 ms | 3.5 ms | 1 |
| Ignis's, now | 2.3 ms | 2.3 ms | 0 |

- The machine's speed varies. Half an hour earlier, before the change, the same runs read 6.6 and 6.2 ms. In that slow spell, with only the hall's change in, Vorag's run still read 5.1 ms, and his claim alone 5.6. **So a slow spell can still pass 4 ms**; what is left is Vorag's own sculpted body.
- GPU p95 in the hall reads 6.2 ms now against 4.9 before. The reason is not known. It is inside the budget.
- The profiler now reports each room of a run on its own.

## The Greatsword with Focus: measured, not changed

4.10e found that careless play with the Greatsword and Focus wins too often. **It is not the Greatsword alone.** The same careless player (walks at the Keeper, cuts all the time, Focuses when hurt, no Relics) with every weapon, wins of 20:

| Weapon | Midas-Vane | Obediah | Ignis | The same without healing |
| --- | --- | --- | --- | --- |
| Oathblade | 11 | 1 | 3 | 0, 0, 0 |
| Chain-Whip | 14 | 16 | 4 | 1, 0, 0 |
| Wing-Blades | 0 | 0 | 0 | not run |
| **Lamprey Greatsword** | 20 | 20 | 16 | 4, 0, 1 |
| Bell-Staff | 12 | 19 | 16 | 9, 0, 0 |
| Chakram | 15 | 12 | 4 | 1, 0, 0 |
| **Twin-Spear** | 20 | 20 | 18 | **20, 8, 3** |
| Scythe | 19 | 19 | 12 | 3, 0, 1 |

- **Focus carries it.** Without healing, careless play almost never wins, except with the Twin-Spear. (The Bell-Staff also takes 9 of 20 from Midas-Vane.)
- **The Twin-Spear is the strongest,** and approved since 4.8e. Taking away its second, shadow thrust still leaves 20, 20 and 16.
- **Tried on scratch copies:**
  - Focus at 27 Soul instead of 18: the Greatsword falls to 16, 14 and 8. The Twin-Spear stays at 20, 20 and 18, and the Oathblade falls to 1, 0 and 2, so the starting weapon suffers most.
  - The Greatsword earning 6 Soul a blow instead of 9: 17, 18 and 12.

**Nothing was changed.** No single number fixes it, and dearer healing punishes the weakest weapon. The player here is a script that presses Focus the moment it can. I recommend that the owner plays the Twin-Spear and the Greatsword against a Keeper first. If they feel too easy, a balance step of its own should look at Focus and all eight weapons together.

## Vorag against the V1 trace

[V1](baselines/vorag-v1.md): 168 HP, stood in one place, could be hit only in recovery. Against a player standing still he made 8, 8 and 11 contacts from three spots; seven of them each time were a tide of bile over the whole floor, and two of his moves never touched the player.

V2 is the redesign the owner approved ([VORAG](../design/VORAG.md)): 1,340 HP; he swims, is baited onto the bank and stranded there; the pull became the Great Draught, which empties the hall; the skulls became the Retch; the tide is real water and harmless; the Ladle is cut.

Traced again for this review over five whole fights ([traces](m04/maw/vorag/traces.json), `node tools/vorag-traces.mjs`; ticks). The file is unchanged since 4.10d.

| Move | Phase | Count | Tell | Can hurt | Punish |
| --- | --- | --- | --- | --- | --- |
| Long Bite | 1 / 2 / dry hall | 25 / 7 / 12 | 38 | 6 | 18–115 / 15–95 / 15–22 |
| Tail Lash | 1 / 2 / dry hall | 26 / 7 / 11 | 34 | 14 / 28 / 28 | 24–44 / 19–35 / 19–35 |
| The Retch | 1 / 2 | 19 / 8 | 40 | 6 | 22–40 / 32 |
| The Rising | 1 / 2 | 8 / 10 | 36 | 10 | 39 / 70 |
| Great Draught | 2 | 8 | 36 | 80 | 40 |

Ten of the 151 moves are left out, cut short before their end. The two eager fights take 53 and 58 s, the three practised ones 92 to 117 s. None loses a Ward, and none is swallowed; the swallow is proved on its own in 4.10d.

## Profile and captures

- **The Great Draught, phase two, live:** CPU p95 3.3 ms, GPU p95 4.6 ms, no frame of 25 ms or more ([profile](m04/maw/package/profile.json)). An RTX 4070 Ti; PLAN's laptop is still unmeasured.
- **[Captures](m04/maw/package/captures/):** 125 scenes at three sizes, with no console or GL errors ([sheet](m04/maw/package/sheet.png), [record](m04/maw/package/captures.json)). They cover the rooms, both enemies, Vorag, the altar, claim, forge and saint, the Greatsword, and the Door opening. They are staged one at a time, not taken from the run, and were taken before the parry fix, which draws nothing.

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.10a References | [m04-maw-references](m04-maw-references.md) | batch 2026-12-19 (about $0.64), picks 2026-12-20 |
| 4.10b Rooms | [m04-maw-rooms](m04-maw-rooms.md) | 2026-12-20 |
| 4.10c Enemies | [m04-maw-teachers](m04-maw-teachers.md) | 2026-12-20 |
| 4.10d Vorag | [m04-vorag](m04-vorag.md) | 2026-12-21, then his new look |
| 4.10e Altar, claim, Confession, Greatsword | [m04-maw-rewards](m04-maw-rewards.md) | 2026-12-21 |
| 4.10f Sounds and theme | [m04-maw-cues](m04-maw-cues.md) | 2026-12-21 (about $1.24) |

## Verified

**All 96 sections of the full verifier pass on the final source,** run in parallel on a frozen copy in 299 s, its hash checked before and after. The one-to-six-boss results come from inside the seven-boss run.

**Faults planted in scratch copies, all caught:** the Door never opening, opening unsaved, opening silently, opening at six locks, opening again after Continue; the lever unsaved, the cistern refilling; nobody returning on a rest, or on a death; and six ways of breaking the parry. Two stopped the run earlier than the check written for them: the Door at six locks (the save refuses it) and the second opening.

## Open

- **No independent critic has seen this review or its changes.** The earlier wing reviews had one round each. It needs the owner's word to start one in this session.
- **Not played by a person:** the parry, the Greatsword, the bait, and the sounds of 4.10f, which were picked by measurement.
- The careless wins with Focus, above.
- Frame time on PLAN's laptop.
- Smaller points stay in each step's review: weapons drawn over masonry beside a wall, no treads on the stair under the water, and last fixes no critic has seen.
