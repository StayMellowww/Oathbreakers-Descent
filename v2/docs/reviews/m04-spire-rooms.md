# Milestone 4.5b · The Gilded Spire rooms

Step 4.5b of [M4-BUILD](../design/M4-BUILD.md). Six rooms, drawn in code from the locked Spire studies. Enemies, Aurelia, the altar and the Confession come in later steps.

## The rooms

| Room | What is there |
| --- | --- |
| Pilgrim Landing | The way in from Pride's arch in the Choir Gallery. Three arches onto a cloud sea, the far gilded spire in the middle one; the pilgrims' buttress, 80 px, climbed on either face. |
| Bell Shaft (foot and head, stacked) | One shaft between two piers, one tall window through both rooms, bracket ledges zigzagging up, the bells on a gilded beam, a side bay to the west. |
| Choir Landing | The choir slab over its tracery, the rest shrine, a bracket ladder up to the archive, organ, stalls, and the gilded door to the belfry. |
| Choir Archive (stacked above) | Book presses and a reading gallery. The base-jump loop: up the ladder, across, down the far opening. C2 goes here in 4.5e. |
| Gilded Spire | The belfry arena: a flat floor, three pairs of wall galleries (232, 152, 72), two storeys of arches, the great bell. |

In story mode Pride's arch stays barred until its altar is built (4.5e). Practice opens it. The rope walk to the Clockwork Cloister stays sealed.

## Proof (verifier, exit 0)

`tools/spire-routes.mjs` replays the route with the production controller, zero Relics, zero Soul and the Oathblade: from the Choir Gallery through all six rooms and back. 54 checkpoints, 20 wall kicks, all 7 named wall climbs used, no Ward lost, the camera never moving vertically. Doors lead back, stacked openings match, and the art stays within the light budget. The upper belfry galleries (152 and 72) are not part of this route; 4.5d's fight must prove them.

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/spire/rooms/critic-r1.md) | Pass after fixes | Seven Musts: floating banners and bookcases, hidden openings, a shaft that did not read as one, the bell, the one-storey belfry, no landscape in the windows. |
| [2](m04/spire/rooms/critic-r2.md) | Pass after fixes | Six Musts: cords, shelf brackets, a false ledge over the drop, a string course that looked like a platform, the hidden belfry doorway, no gold on the far spire. |
| [3](m04/spire/rooms/critic-r3.md) | **Pass, no open Must** | Two regressions in the spire's gold windows, clipped far spires and faint blind arches. |

After round 3 the builder fixed those four; captures in [r4](m04/spire/rooms/r4/). No critic has seen r4. The critics judged stills, not motion.

**Still open (Should):** the falls in the Bell Shaft still read a little like columns; the belfry doorway is a flat slab; an icicle hides part of one banner cord.

## For the owner

- **The belfry's height.** The lock asks for a belfry two or three storeys high. The rules cap a room at one screen with a fixed camera, so two storeys are drawn inside one screen. Approved with 4.5b (owner, 2026-12-12).
