# Milestone 3 · Review package (3.10)

The last step of [M3-BUILD](../design/M3-BUILD.md). Milestone 3 is the first boss, end to end: the Wrath wing, its teachers, Malakor, the altar and its ritual, the claim and the lock on the Ring, Cassian's forge and the Armory, the first Confession, and their cues and music. This package holds the evidence [PLAN](../PLAN.md)'s Milestone 3 row asks for. No FAL spend.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`. Choose New Game on the title screen. From the Ring deck, wall-jump up to the west terrace and take its door to the West Walk. The Wrath altar stands beside the arch in the forge hall: press Up, then give a Relic. The arch then opens onto the wing.

Practice rooms (stripped Vessel, nothing saved): `?room=furnace-walk`, `?room=cinder-anvil` and so on.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Play from title to persisted victory and back to the Ring** | **New in 3.10.** One story run with the production controller, from the title through the Ring, the paid gate, the wing, Malakor and the claim to the lock breaking on the Ring. Then Continue from the title, reading the save back. | `tools/campaign-routes.mjs`, below |
| Compare Malakor with the V1 trace | What changed against the V1 baseline, and each move's windows traced over every replay (rerun in 3.10 after the hitbox fix) | [Against V1](#malakor-against-the-v1-trace), [traces.json](m03/package/traces.json) |
| Paid-gate resume | A reload mid-ritual finds the gate paid and the arch open | `tools/altar-routes.mjs` ([3.7](m03-altar.md#proof)) |
| Retry | A death in the fight returns to the kindled shrine with the gate still paid, and Malakor is dormant at his anvil again | `tools/altar-routes.mjs` |
| Zero-Relic route and win | The wing both ways at zero Relics with every teacher live (57 checkpoints, 6 named climbs, 12 kicks). The win, from the door, takes 26 hits without a Ward lost. Avoidance replays cover both phases. | `tools/wrath-routes.mjs`, `tools/malakor-routes.mjs` |
| Enemy placement and respawn | Each Warden and the cart sit clear of door arrivals, the shrine and climb tops. A slain Warden stays down through doors, and returns on rest or death. | `wrathTeachers` ([3.5](m03-wrath-teachers.md#proof)) |
| Reload during the claim | The victory and a Ring checkpoint are saved at the claim's first frame. A reload resumes at the Ring with his lock about to break, and it breaks once. | `tools/altar-routes.mjs` |
| Persistence of the first Confession | Yseld's Tally is saved the moment the saint's face swings, kept through a reload mid-swing, read in the inventory, presented to Roland and kept | `tools/forge-routes.mjs` ([3.8](m03-forge.md#proof)) |
| Persistence of both forge choices | The weapon (owned after a reload, equipped to slot II, swung) and the Ember (+2 maximum Soul after a reload). Neither is spent twice or on a failed save. | `tools/forge-routes.mjs` |

Every row runs in the verifier (`node tools/verify-rooms.mjs`), which passes on this commit.

## The campaign run (new)

`campaignRoute()` drives one story Vessel, saved to a memory store. The title's choice starts the game through `startFromTitle` (`engine/storage.js`), the same function `main.js` now calls, so New Game erases the save and Continue reads it back as the game does. The title offers Continue only once a save exists.

1. **The title.** The prologue runs to the title screen, and New Game is chosen. A fresh campaign begins in the Ring wearing all seven Relics and is saved at once.
2. **The Ring to the West Walk.** It wall-jumps to the Ring's west terrace, takes the door, and walks down the forge hall to the Wrath altar.
3. **The paid gate.** It gives the Censer of Wrath. The gate is saved before the ritual's first frame. After the 150-tick ritual the Vessel wears six Relics, with the Wards that leaves (7).
4. **The wing, on that same Vessel.** The 3.4 route, on the story save:
   - the Furnace Walk's Warden duelled;
   - the named climbs;
   - the slag cart pogoed over;
   - the Slag Stairs, the Assayer's Loft and the drips;
   - the shrine kindled and rested at;
   - the terrace Warden.
5. **Malakor**, fought by the proof's bot to his kneel. Then the claim (2,500 ms, the Vessel held still), the fade to the Ring, and his lock breaking.
6. **What the save holds** at the end: the kill, the broken lock, the paid gate, a Ring checkpoint, the Remembrance unspent and no deaths. Every one of the run's key sounds was emitted on the way (seal, reveal, fall, claim, lock break, impale, kindle).
7. **Continue.** The title, now with a save, offers Continue, and the record is read back from disk. The run resumes at the Ring, with Malakor down, his lock broken and the Censer still given. The Remembrance is listed Unspent for Cassian's forge. The arch still opens, and in the Cinder-Anvil Malakor kneels spent. These last two checks move the Vessel by `travel()` and `place()`, not by walking; the walks themselves are proved by the routes above.

The run passes 37 checkpoints and 9 doors and makes 9 wall jumps. It takes 11,392 ticks (190 s of play) and loses no Ward.

To let the 3.4 route run on a story save, `wrathRoute({ game })` now takes a story game standing at the paid arch and stops at the lock break. The hub driver checks the Vessel's worn Relics against the number it started with, not against zero. The zero-Relic practice route is unchanged and still runs both ways.

## Malakor against the V1 trace

[The V1 baseline](baselines/malakor-v1.md) is a different fight by design (BOSSES §5). V1 Malakor stood still at one spot and ran a fixed list of four moves, each followed by the arena-wide Spilling Slag rite. He could only be hit in recovery or stagger, and every recovery lasted 54 ticks. He had 150 HP, 8–9 sword hits.

V2 is redesigned:

- He walks, turns, picks his move by distance and never repeats one.
- He can be struck at any time after the reveal, except during the roar.
- Each move has its own punish window (16–100 ticks), so each opening teaches its answer.
- He has 520 HP, 26 Oathblade hits.
- A stagger comes after five hits inside 120 ticks.
- Phase two adds the roar, faster recoveries, the reverse sweep, the molten rain and the Brand Leap.

Rerun in 3.10 (`node tools/malakor-traces.mjs`; ticks; only moves not cut short by a stagger, the roar or the end):

| Move | Count | Tell | Active | Punish |
| --- | --- | --- | --- | --- |
| Chain-Sweep | 25 | 30–42 | 29–114 | 20–30 |
| Anvil Slam | 21 | 32 | 45–94 | 33–50 |
| Brand Charge | 4 | 36 | 108–118 | 100 |
| Brand Leap | 4 | 56 | 136–208 | 50 |
| Back-Hack | 2 | 18 | 7 | 16–24 |

- **Avoidance** (the bot never strikes): 2,600 ticks per phase, 20 moves in phase one and 15 in phase two, no Ward lost.
- **The staged Back-Hack:** drawn in each phase and avoided.
- **The win:** 4,319 ticks (72 s), 32 moves, 26 hits, 1 stagger, no Ward lost. The traces file now counts every hit landed; it had reported only the stagger window's.

**Since 3.6:** the win took 51 s with 2 staggers. Once the 3.9 fix fitted his hitbox to his drawn body (20 px behind his centre, 24 in front, where the box had run 32 each way), the bot's strikes from the old distance no longer land. It now has to step in closer, so the fight runs longer. Every tell still runs its full length before its move goes active, and every move leaves a punish of at least 16 ticks.

## Profile

Heaviest sequence (`node tools/capture.mjs --profile-scene boss --frames 600`): phase two, live from a Brand Leap, with the rain falling and the anvil broken. On an RTX 4070 Ti (ANGLE D3D11):

- CPU p95 1.8 ms; GPU p95 3.9 ms (3.6 ms in 3.6).
- No frame intervals of 25 ms or more.
- 6 draw calls.
- No console or GL errors.
- Every request is local and none failed, including all 35 sounds.

[Profile and manifest](m03/package/captures/manifest.json).

## Captures

[`m03/package/captures/`](m03/package/captures/) holds 42 scenes at 1×, 2× and 960×540 (dpr 2), in the order of the run. They are staged one by one with the capture tool, not frames from the run itself. The altar and lock scenes give the Wings of Pride where the run gives the Censer, the wing and boss scenes use the stripped practice Vessel, and the cart capture shows the floor Warden alive. The fall is captured with the anvil broken, as the fight always leaves it.

- **The hub:** the Ring and the West Walk forge.
- **The paid gate:** the altar's menu and confirmation, the impale, the paid arch.
- **The wing:** the arch, the Furnace Walk landing, the Warden's tell and sweep, the cart, the Slag Stairs, the Assayer's Loft, the Offering Floor, the lit shrine, the antechamber, the Cinder-Anvil.
- **The fight:**
  - the reveal's glare, the name card;
  - the sweep's tell and sweep, the slam's tell, the charge, the hack's tell;
  - the roar, the phase-two rain, the leap's sigil;
  - the stagger's kneel, the fall.
- **After:** the claim (the Sin, the link); the lock cracking, falling and broken; Malakor spent; the forge's menu, blow and close; the Chain-Whip equipped; the saint opened and its page read; presenting the page to Roland.

Each step's own critic-cleared captures stay in `m03/rooms/`, `teachers/`, `boss/`, `altar/` and `forge/`.

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 3.1 Saves, 3.2 Combat foundation | STATUS | done (2026-12-06) |
| 3.3 Reference studies | [m03-references](m03-references.md) | approved ($1.18 of $1.23) |
| 3.4 The Wrath wing rooms | [m03-wrath-rooms](m03-wrath-rooms.md) | critic-cleared; no approval of its own recorded, the owner went on to 3.5 and 3.6 |
| 3.5 The wing teachers | [m03-wrath-teachers](m03-wrath-teachers.md) | critic-cleared; the owner's 3.6 playtest changed the Warden's weapon and the shrine, and those fixes were approved; no approval of its own recorded |
| 3.6 Malakor | [m03-malakor](m03-malakor.md) | approved, with the playtest fixes |
| 3.7 Altar, ritual and reward | [m03-altar](m03-altar.md) | approved |
| 3.8 Forge, Armory and C1 | [m03-forge](m03-forge.md) | approved |
| 3.9 Cues and music | [m03-cues](m03-cues.md) | approved, with the hitbox fix |

FAL spend in Milestone 3: about $1.18 (references) and about $1.28 (3.9's sounds and theme), about $2.46 in all.

## Open items carried forward

- **3.4 and 3.5** have no approval recorded on their own. Approving Milestone 3 covers them.
- **Nice-to-haves** the critics left open in 3.6–3.8 (listed in each review) wait for a polish pass:
  - Cassian's subtitle after the forging, and the Slot I button text wrapping;
  - the shut saint's seam;
  - the Malakor art details (the defeated hammer head, the charge hood's width, mail texture, a flatter Brand Leap sigil).
- **Not in Milestone 3, as planned:** the rest of the Narthex rework (the other six altars) and Roland's countersignature at seven pages wait for Milestone 4.
- **Sound picks:** the 3.9 recordings were chosen by measurement, and the owner approved them by ear.

## Critic check

**Round 1** ([critic-r1](m03/package/critic-r1.md)): **Pass after fixes.** Every PLAN item has a real proof that asserts what it claims, and the numbers match the traces, the profile and the code. The critic reran the campaign, the zero-Relic route and the win. It found no quotation marks in game text.

Fixed:

- **Must:** the fall's capture showed the anvil-altar whole, which the fight never leaves. It was recaptured broken.
- **Must:** "a storyboard of the run" overstated the captures. The Captures section now says how they were staged and where they differ from the run.
- **Should:** Continue was offered unconditionally. The title is now built from whether a save exists.
- **Should:** the proof copied `main.js`'s New Game and Continue code. Both now call `startFromTitle`, which also erases the old save on New Game.
- **Should:** the moves after Continue are now disclosed as `travel()` and `place()`.
- **Should:** the win's hit count read 1 (the stagger window) and now counts every hit.
- **Should:** the mid-ritual reload in `altar-routes.mjs` ran after the ritual. It now reloads while the ritual is still running.

Nice-to-haves left open: the story run does not walk home. The critic also read the broken lock's shackle as floating. Checked at 8× (`lock-broken-1x.png`), its left leg runs down into the socket ring with the snapped end inside it, so it hangs hooked on the rim as designed in 3.7. It is left as it is, for the owner to judge.

## Owner approval (2026-12-07)

The owner approved Milestone 3 as reviewed ("Approve Milestone 3"). The approval covers 3.4 and 3.5, which had none recorded of their own. The open items above carry forward. Milestone 4 (Regions) waits for the owner to start it.
