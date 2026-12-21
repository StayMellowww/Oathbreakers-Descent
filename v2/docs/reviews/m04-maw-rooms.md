# Milestone 4.10b · The Osseous Maw rooms

Step 4.10b of [M4-BUILD](../design/M4-BUILD.md). Six rooms, drawn in code from the locked Maw studies (`refs/locked/maw-*.png` and their lock notes). The Rib Crawler and the Cistern Leech (4.10c), Vorag (4.10d), the altar and Brann's Count (4.10e) and the wing's sounds (4.10f) come later. No FAL money was spent.

## The rooms

| Room | What is there |
| --- | --- |
| Rib Walk | The way in from Gluttony's arch in the Undercroft. A beast's ribs stand as arches from floor to vault, one leaning, before a great breach onto broken aqueducts. A linen line sags toward the cartway's dock in the west. The long floor is kept clear for the Rib Crawler. |
| Cistern Steps (head and foot, stacked) | One way crosses a shaft: a landing, a slab, ledges and a broken bridge. A miss drops to a floor with ledges back up. The foot is a flooded cistern: ledges over the water lead to the sluice wall and its lever. |
| Low Channel | The drain the cistern empties into: barred drains, tallies cut in the wall, a sump, and a dry bay kept clear for C3 (4.10e). The beast's spine lies in the rock overhead. |
| Offering Table | The rest shrine, the great cracked table and its benches (all can be stood on) under rusted chutes and empty hooks, a breach with a fall, and the beast's jaw standing as an arch before the trial's door. |
| Gullet-Vault | One screen: ribs closing over a plain dark pool, shallow enough to jump out of, with a ledge on each wall. Vorag's arena in 4.10d. |

**The lever.** Up at the lever draws the sluice. The cistern empties in about 3.5 seconds, once and for good, and is saved at once. It bares a stair down to the channel and its two doors: one to the Low Channel, one back to the wing. Nobody has to pull it; the way through the wing works with the cistern full or dry. Arriving from the channel side with the cistern still full also drains it, so nobody can come out under water.

**The linen cartway** (passage 2-6) is built at both ends: a cart arch with linen on a roller, on the Rib Walk's dock and on the Candle Tiers' high bracket. It is barred from the Sanctum until the Vessel first comes through from the Maw. That bracket led nowhere before; this closes that open item.

**Gluttony's arch** is a paid gate like the others, and now has its keystone, a closed mouth of blunt teeth. It moved 4 px along its bridge so that the door sits on its mark. It stays barred in the story until its altar is built (4.10e). Practice opens it.

## A save fault found and fixed

A shortcut between wings could carry the Vessel into a wing whose arch had not been paid for. The rope walk from the Cloister into the Spire is one. Felling that wing's Keeper then stopped the game from saving, with an error. The fault is older than this step; it was reproduced before it was fixed.

The three passages between wings (assay flue, rope walk, linen cartway) now stay barred until **both** wings' arches are paid. The silvered corridor lies inside one wing and is unchanged. This changes how the game plays: those shortcuts can no longer be used to visit a wing early.

## Proof

- **The route:** `tools/maw-routes.mjs` replays it with the production controller, zero Relics and full Wards, from the Undercroft through all six rooms and back, with the cistern full and drained: 93 checkpoints, 3 wall jumps, both named climbs, no Ward lost. Headroom is never under 40 px, and the camera never moves vertically.
- **The cistern:** pulling the lever takes 44 ticks and the drain 209. It stays dry after a reload, the water drowns before and not after, and a Vessel who drowns comes back beside the lever.
- **The cartway and the passages:** the cartway is barred, opened and kept open after a reload. All six ends of the passages between wings are barred while either arch is unpaid.
- **The doors and the light:** every door leads back, the stacked rooms' openings match, and each room stays inside the light budget.
- **The whole game:** the full verifier passes (exit 0, source unchanged during the run), every earlier wing included. Three older tests had to change for the new passage rule: the assay flue's and rope walk's latch checks now pay both arches, and the Sloth story run, where Pride's arch is unpaid, now finds the rope walk barred and goes on.

## Performance

600 frames each, nothing else of ours running, on the owner's machine (2026-12-20). No enemies are in the Maw's rooms yet.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Rib Walk | 1.3 / 1.7 ms | 1.0 / 5.2 ms | 0 |
| The cistern draining | 1.1 / 1.5 ms | 1.3 / 5.6 ms | 0 |

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/maw/rooms/critic-r1.md) | Another round | Three Musts: a pale strip under the vault's wall, a ledge hung in the open breach, and the drowned stair reading as a black hole. Seven Shoulds, two Coulds. |
| [2](m04/maw/rooms/critic-r2.md) | Another short round | Two Musts, both from the new spine bracket: it looked like a chest hanging in the air, and one stood on the walking line. Three Shoulds, two Coulds. |
| [3](m04/maw/rooms/critic-r3.md) | **Accept, no Must or Should** | Two Coulds. One, where the cistern's second fall starts, was then fixed; no critic has seen that fix. |

The critic judged stills, not motion. The drain, the lever's swing and the falls have not been watched in play by a person.

**Still open (Could):** the stair under the water shows no treads. Its lock note asks that it read only after the drain, so it is left.

**Notes for the next steps:** the Leech (4.10c) lives in the shallow water left in the channel below the sluice, so it is met only after the lever. Keep the Low Channel's dry bay (x 432–607) clear for C3 (4.10e). The lever has no sound of its own yet; it borrows the lift's stop (4.10f).

## Captures

[Round 1](m04/maw/rooms/round-1/sheet.png) · [Round 2](m04/maw/rooms/round-2/sheet.png) · [Round 3](m04/maw/rooms/round-3/sheet.png) · [Last fix](m04/maw/rooms/round-4/sheet.png)

## Owner's decision

Approved 2026-12-20, the new passage rule included. 4.10c, the Rib Crawler and the Cistern Leech, has started.
