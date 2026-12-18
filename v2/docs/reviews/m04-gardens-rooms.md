# Milestone 4.8b · The Mirror-Spire Gardens rooms and the silvered corridor

Step 4.8b of [M4-BUILD](../design/M4-BUILD.md#48--mirror-spire-gardens-owner-2026-12-17). Seven rooms and the wing's own loop, drawn in code from the locked Gardens studies (`refs/locked/gardens-*.png` and their lock notes). The Glass Sentry and the Mirror Moth (4.8c), Syrinx (4.8d), the altar and Syrinx's Confession (4.8e) come later.

## The rooms

| Room | What is there |
| --- | --- |
| Pale Terrace | The way in from Envy's arch in the Choir Gallery. Pointed bays, dry beds of pale flowers and willows open onto the drowned gardens: mirror spires in the haze, an aqueduct with its fall. A stair walks up to the long flat upper terrace, kept clear for the Glass Sentry. The garden wall at the east end (80 px, one wall climb) leads on. The silver gate stands by the entrance. |
| Reflecting Stair (foot and head, stacked) | One great flight walks up past leaning mirrors. The mirror wall (112 px) and brackets lead through the opening to the head, where a fall drops past the broken bridge into a pool level with the floor. The bridge's spans lead on to the court. |
| Mirror Court | The wing's middle. The rest shrine, the dry fountain (its kerb and bowl are solid, each one jump), six true mirrors, a broken frame and the false mirror. A bracketed alcove waits for the Mirror Moth. The corridor's gate is here, and a stair climbs to the Shattered Hall's door. |
| Behind the Glass | Syrinx's cell, behind the false mirror: a desk with a candle, covered glass and the mirror's own back as the way out. C6 (her Confession) goes here in 4.8e. |
| The Silvered Corridor | A long stair between seven mirrors, with a silver gate at each end. |
| The Shattered Hall | One screen: a great round mirror, struck off-centre, fills the back wall with the spires showing through. The floor is flat from wall to wall, with a ledge on each wall (80 px, one kick). Syrinx's arena in 4.8d. |

## The false mirror (proposed, for the owner to judge)

Pressing Up at the false mirror leads into the cell. No prompt shows. The clues are:

- **It never reflects the Vessel.** Every true mirror in the wing does.
- **It is the only whole glass.** The others are cracked and banded.
- **It alone has a crest and a creeper** growing out from behind its frame.
- **Petals drift toward it** and slip behind its frame now and then.

The critic judged it a fair secret that is not obvious.

## The silvered corridor (passage 5-5)

The corridor joins Mirror Court to Pale Terrace, inside the wing. In the story the terrace's gate starts barred: its glass is black under crossed bars and a lock, and Up does nothing. Walking the corridor from the court opens it for good, saved at once and kept across a reload. The landings are on solid footing, clear of other doors.

**Envy's arch** is a paid gate like the others, with a green slit eye on its keystone. It stays barred in the story until its altar is built (4.8e). Practice opens it.

## Proof (full verifier, exit 0)

- **The route:** `tools/gardens-routes.mjs` replays it with the production controller, zero Relics, zero Soul and the Oathblade, from the Choir Gallery through all seven rooms and back: 59 checkpoints, all 6 named climbs, 11 wall kicks, no Ward lost. The camera never moves vertically.
- **The doors:** `gardensRooms()` checks that every door leads back and that the stacked stair's openings match. `gardensLatch()` proves the story latch above.
- **The mirrors:** `gardensMirrors()` takes the Vessel past all 16 mirrors, both ways, at 1, 2 and 3 px a tick, and stands it still before each. In every true mirror at least 34 px of the likeness can be seen while moving and at least 80 px standing, not counting what the Vessel hides. The false mirror and the broken frame never show any.
- **The light:** each room's art is checked inside the light budget, worn and stripped.

## Performance

600 frames each, nothing else running, on the owner's machine. Retaken in 4.8c (2026-12-18): the first Mirror Court run paced into the fountain, so it hardly scrolled the room. These include the rooms' enemies.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Mirror Court | 2.3 / 3.1 ms | 0.6 / 6.2 ms | 0 |
| The Shattered Hall | 1.5 / 1.9 ms | 1.1 / 6.1 ms | 0 |

## Layout changes made while proving it

- **The Shattered Hall's ledges:** the east one stood at a height that took 20 kicks off a lone wall. Both are now 80 px up, one kick.
- **The cell** was enlarged after critic round 1.
- **The corridor's narrowest mirror** went from 28 to 32 px wide, because the stricter mirror check showed the likeness almost vanishing in it.

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/gardens/rooms/critic-r1.md) | Pass with fixes | Four Musts: the reflection read as a second figure on the Vessel's head; the fountain's solid base looked like decoration; its bright rim stood above its real top; the near willows read as torn curtains. Twelve Shoulds. |
| [2](m04/gardens/rooms/critic-r2.md) | Pass with fixes | One Must: the reflection vanished when the Vessel stood right of a mirror's middle, so true mirrors could look false. Seven Shoulds. |
| [3](m04/gardens/rooms/critic-r3.md) | **Pass with fixes, no Must** | Four Shoulds: the falls' mist was a dark solid shape; the cell's exit wore the barred gate's cross; a column's line crossed the Moth's alcove; the mirror check measured less than it claimed. |

All four of round 3's Shoulds were then fixed. The same critic checked the fixes on new captures: **Pass, no open Must or Should** (the report's "Last fixes" section).

The critics judged stills, not motion. The petals and the likeness crossing behind the Vessel have not been watched in play.

**Still open (Could):** the breach willow's tufts stand apart from its trunk; the fountain's blossoms are evenly spaced and its spouts faint; the likeness turns pinkish in the Vessel's warm light; the cell's creeper starts on the glass; spray leaves scraps on the Head's last steps; a dark slit crosses the largest fallen pane; the ceiling's drips cross the great mirror's frame; the covered glass in the cell is hard to make out; the mist seen through the cell's window is a little darker than the sky.

## Owner's decision

Approved 2026-12-18, the false mirror and its clues included.

## Captures

[Round 1](m04/gardens/rooms/round-1/sheet.png) · [Round 2](m04/gardens/rooms/round-2/sheet.png) · [Round 3](m04/gardens/rooms/round-3/sheet.png) · [Last fixes](m04/gardens/rooms/round-4/sheet.png)
