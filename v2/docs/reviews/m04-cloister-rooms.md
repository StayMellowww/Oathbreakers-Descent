# Milestone 4.7b · The Clockwork Cloister rooms and the rope walk

Step 4.7b of [M4-BUILD](../design/M4-BUILD.md#47--clockwork-cloister-owner-2026-12-16). Six rooms and the rope walk to the Gilded Spire, drawn in code from the locked Cloister studies (`refs/locked/cloister-*.png` and their lock notes). The Clockwork Custodian and the Bell Moth (4.7c), Obediah (4.7d), the altar and Obediah's Last Drawing (4.7e) come later.

## The rooms

| Room | What is there |
| --- | --- |
| Sundial Court | The way in from Sloth's arch on the Undercroft quay. An arcade of four pointed bays hung with bronze bells opens onto the drowned cloister beyond: clock towers in the haze, an aqueduct with a fall, ruined chapels and trees. The sundial stands on its plinth (one jump), with fallen cogs round it. The cloister wall at the east end (80 px, one wall climb) leads on. The Custodian will plod the court in 4.7c. |
| Counterweight Stair (foot and head, stacked) | The shaft of the cloister's works. In the foot, a west ledge from the court, the counterweight wall (176 px, climbed on either face) and a ladder of gear brackets up to the opening, each one jump. East of the brackets a stone flight walks up to the weights' landing under three great counterweights. In the head, the brackets climb west to the bracketed alcove (for the Bell Moth in 4.7c) and the counterweight tower (224 px, one wall climb) carries the rope walk's gate and the way on. |
| The Sleeping Gallery | The long gallery of sleepers under dusty sheets, with an upper gallery of bunks on corbels, stopped wall clocks and tall tracery windows. The rest shrine near the west door; the long-case clock on its dais (48 px, climbed on either face); the Keeper's Workshop's door on the right, under a great stopped clock beside the keeper's bench. |
| The Keeper's Workshop | Off the gallery. Obediah's drafting room: a mechanism's plan pinned to the wall, tools on a pegboard, the bench, the drafting loft and a gear shelf, each one jump and each on its own posts. C4 (Obediah's Last Drawing) goes here in 4.7e. |
| The Dormitory | One screen: the great cracked clock fills the back wall with its works showing through, the wall broken open under it onto the ravine, cots in arched cells, and the pendulum hung from an iron beam across the vault, swinging slow. A ledge on each wall (80 px, one kick, as the Spire's belfry corbels). Obediah's arena in 4.7d. |

## The rope walk (passage 1-3)

A rope gate on the counterweight tower's top leads to a matching gate on the Pilgrims' buttress in the Gilded Spire's Pilgrim Landing, and back. It is the second passage between two wings. Both gates are drawn side-on: a timber frame lashed with rope, with the rope walk leaving behind it as a sagging span of planks and hand-ropes into the haze.

- **In the story** the Spire's gate starts barred: its opening is black, two planks are nailed across it, and an iron bar with a padlock and a chain lies over them. Up does nothing. Going across from the Cloister side unbars it for good, saved the moment the Vessel arrives, and kept across a reload (the save's `latches` list, from 4.6b).
- **The landings** are distinct and on solid footing: the Cloister end on the tower top (532, 96), the Spire end on the buttress top (620, 176), each clear of the room's other doors.
- **Sloth's arch** is a paid gate like Pride's and Greed's, barred in the story until its altar is built (4.7e), with a small gear on its keystone. Practice opens both.

## Proof (verifier, exit 0)

`tools/cloister-routes.mjs` replays the route with the production controller, zero Relics, zero Soul and the Oathblade. It goes from the Undercroft's Sloth arch through all six rooms and back, across the rope walk to the Spire and back, up the stone flight and into the Workshop's loft and gear shelf: 63 checkpoints and 21 wall kicks, with all 9 named climbs used and no Ward lost. The camera never moves vertically. `cloisterRooms()` checks that every door leads back, that the stacked stair's openings match, that the rope walk has one gate at each end latched from the Cloister, and that both landings are on solid footing clear of other doors. `cloisterLatch()` proves the story latch above. The Cloister's art is checked inside the light budget at both ends of each room, worn and stripped.

## Layout changes made while proving it

- **The counterweight wall** walled the shaft floor off from the west ledge on the way back down. It is now climbed on both faces, as the Spire's bell wall is.
- **The Dormitory's ledges** first stood 96 px up the walls and took 20 kicks off a lone wall. They are now 80 px up, one kick, the same as the belfry's corbels.
- **The stone flight** (critic round 1) was added to the stair's foot so the Counterweight Stair has a stair; it walks as a slope.

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/cloister/rooms/critic-r1.md) | Pass with fixes | Four Musts: the rope walk's barred and open gates looked alike; the bridge was drawn in perspective; the sundial did not read; the court's fall hid behind a pier. Shoulds: falls like poles, no stair or weights in the stair, a lit floor opening, an unsupported alcove, floating bunks, a bare workshop door, thin foliage. |
| [2](m04/cloister/rooms/critic-r2.md) | Pass with fixes | Two Musts: the side-on span sat in the room at walking height and ended in mid-air (a false step); the falls still read as columns. Shoulds: the counterweights were dark on a dark wall, the alcove's corbels were lost. |
| [3](m04/cloister/rooms/critic-r3.md) | **Pass, no open Must** | Shoulds: the Cloister gate's ties pointed back into the room and the span crossed behind the Vessel; the falls are darker than the haze; the alcove's corbels sit under the drip band. |

After round 2 the span moved into the backdrop (`ropeSpan`, tied to a tower at each end at depth 2) and only the ties stay at each gate; the falls use the soft sheet fall. After round 3 the builder turned the Cloister gate's ties east, toward its span, and raised that span above the gate ([r4](m04/cloister/rooms/round-4/)); no critic has seen that last fix. The critics judged stills, not motion.

**Still open (Should, shared):** the soft falls are darker than the Cloister's pale haze, and the alcove's corbels sit under the ragged drip band. Both come from renderers every wing shares (`sheetFall`, the near framing), so they are left for a house-wide pass rather than changed for one wing. **Could:** the span seen from the Spire end is faint.

## Owner's decision

Approved 2026-12-17.

## Captures

[Round 1](m04/cloister/rooms/round-1/sheet.png) · [Round 2](m04/cloister/rooms/round-2/sheet.png) · [Round 3](m04/cloister/rooms/round-3/sheet.png) · [Last fix](m04/cloister/rooms/round-4/cloister-head-gate-2x.png)
