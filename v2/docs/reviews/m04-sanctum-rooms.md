# Milestone 4.9b · The Ruby Sanctum rooms

Step 4.9b of [M4-BUILD](../design/M4-BUILD.md). Six rooms, drawn in code from the locked Sanctum studies (`refs/locked/sanctum-*.png` and their lock notes). The Wax Penitent and the Censer Moth (4.9c), Ignis (4.9d), the altar and Perrin's Last Watch (4.9e) and the wing's sounds (4.9f) come later.

## The rooms

| Room | What is there |
| --- | --- |
| Votive Aisle | The way in from Lust's arch in the East Walk. A long aisle between banks of votive candles: one half burning, one cold. The great arch looks out on ruined churches, cliffs and a fall. Four candle-wheels on chains give a high way over the floor, which is kept flat and clear for the Wax Penitent. |
| Candle Tiers (head and foot, stacked) | Two flights wind down under a broken bridge, then an opening drops to the foot's long flight on raking arches. A side platform stands ready for the Censer Moth. At the bottom, a wax buttress with a cleft before it leads to the chapel's door. |
| Votive Niche | The watchman's room. It is reached down the cleft and through a lit passage under the pier. Its clear east end is for C7 (4.9e). |
| Pyre Altar | The rest shrine, the confessional stalls with one smashed open, and the altar under its single great candle. The altar's top has a bare place for the Relic. Past a broken wall and a water trough, a stair leads down to the forge's gate, with a heart cut in its keystone. |
| Heart-Forge | One screen: a broken round window, a blind arcade, and the great iron heart-censer on its chains, with a slow coal inside. The floor is flat from wall to wall, with a ledge on each wall. Ignis's arena in 4.9d. |

**Lust's arch** is a paid gate like the others. It stays barred in the story until its altar is built (4.9e). Practice opens it.

**The linen cartway** (passage 2-6) is not built. It waits for the Osseous Maw, where its other end is. *Built since, in [4.10b](m04-maw-rooms.md), on the Candle Tiers' high bracket.*

## Proof

- **The route:** `tools/sanctum-routes.mjs` replays it with the production controller, zero Relics and full Wards, from the East Walk through all six rooms and back: 63 checkpoints, 9 wall kicks, every named climb used, no Ward lost. The camera never moves vertically.
- **The doors:** `sanctumRooms()` checks that every door leads back, that the stacked rooms' openings match, and that Lust's arch is barred in the story and open in practice.
- **The light:** each room's art is checked inside the light budget.
- **The whole game:** the full verifier passes (exit 0, source unchanged during the run), every earlier wing included. That also covers the changed wall-climb driver.

## Performance

600 frames each, nothing else of ours running, on the owner's machine (2026-12-19). No enemies are in the rooms yet.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Votive Aisle | 2.9 / 3.9 ms | 0.8 / 7.4 ms | 0 |
| Pyre Altar | 2.6 / 3.7 ms | 1.0 / 7.2 ms | 0 |

## Layout changes made while proving it

- **The bridge in the Candle Tiers** ended over the stair with a 16 px gap, exactly the Vessel's height. The route passed it, but it looked shut. It now ends sooner, with 32 px or more.
- **Headroom is now checked** along the whole route: at least 24 px wherever the Vessel stands.
- **The forge's gate** was only painted, with a plain door beside it. The gate is now the door (Up to enter).
- **The Heart-Forge's east ledge** stood at a height that took 20 kicks off a lone wall. Part of that was the test driver, which went on kicking above its target. Both are fixed; it takes 2.

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/sanctum/rooms/critic-r1.md) | Pass with fixes | Seven Musts, most of them places where the picture and the solids disagreed: the way down looked shut, a candle ledge looked like a platform, the pier rested on nothing, the forge's gate was only painted, the heart hung from nothing, a chapel floated, and candles stood on the walking line. Sixteen Shoulds. |
| [2](m04/sanctum/rooms/critic-r2.md) | Pass with fixes | One Must: the cliff that replaced the floating chapel read as a stair. Six Shoulds. |
| [3](m04/sanctum/rooms/critic-r3.md) | **Pass, no Must or Should** | Six Coulds. Five were then fixed; no critic has seen those last fixes. |

The prayer desk in the aisle was removed instead of redrawn; the critic accepted that.

The critic judged stills, not motion. The flames, the coal's beat, the falls and the gate's prompt have not been watched in play.

**Still open (Could):** the Candle Tiers' high bracket leads nowhere yet. It is kept for 4.9c or 4.9e.

**Notes for the next steps:** keep the Penitent east of x 400 (4.9c); check Ignis's candles against the dark arcade (4.9d); keep the altar's clear place, about x 402–422, free of candles (4.9e).

## Captures

[Round 1](m04/sanctum/rooms/round-1/sheet.png) · [Round 2](m04/sanctum/rooms/round-2/sheet.png) · [Round 3](m04/sanctum/rooms/round-3/sheet.png) · [Last fixes](m04/sanctum/rooms/round-4/sheet.png)

## Owner's decision

Approved 2026-12-19. 4.9c, the Wax Penitent and the Censer Moth, has started.
