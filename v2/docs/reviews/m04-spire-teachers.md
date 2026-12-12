# Milestone 4.5c · The Gilded Spire's enemies

Step 4.5c of [M4-BUILD](../design/M4-BUILD.md): the wing's two regular enemies, drawn from their locks in `refs/locked/`.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Choir Sentinel** (`sentinel`) | Choir Landing, patrol x 430–550 | Heaves its halberd overhead, 34 ticks | Jump the low lunge, then strike while it kneels | 5 hits. Drives 16 px, blade reach 44 px, hit box 14 px high. Kneels 50 ticks, rises for 12. 44 px tall upright (above the 43 px jump), 30 px bent. |
| **Bell Moth** (`moth`) | Bell Shaft head, west bay, x 8–226 | Tips its bell's mouth at the Vessel, 34 ticks; the line is fixed on the first tick | Step off the line, then strike while it rings | 2 hits. Dives at 5 px a tick, rings 48 ticks. |

Behaviour is in `src/game/spire-actors.js`, art in `src/game/spire-actors-art.js`, placement in `rooms.js`. Both can be avoided: the Choir Archive loop passes over the Sentinel, and the Moth wakes only for a Vessel inside its own bay.

Sounds: `sentinel-tell`, `sentinel-sweep`, `moth-tell`, `moth-dive` and `moth-ring` have procedural voices. Recordings belong to 4.5f.

## Proof

Run by `tools/verify-rooms.mjs`:

- **The route, live** (`spireRoute`): the zero-Relic route now fells both and loses no Ward (56 checkpoints).
- **Sentinel** (`spireEnemies`): its reach (x 359–621) stays clear of the doors, shrine, ladder foot and archive drop; the whole tell comes first; standing still costs a Ward; the answer costs none; it does not swing at what it cannot reach.
- **Vaults:** 180 vaults from 32–40 px, begun on every tick of the kneel and the rise, all land clean.
- **Moth:** the whole tell comes first; standing on the line costs a Ward; the answer costs none; a Vessel on the main climb never wakes it; 470 flights home all arrive. Put back, the old rule fails this test at the critic's own jump.

Respawning on rest and death is the shared rule for regular enemies, proved on the Warden. It was not replayed again here.

## Critic rounds

- **Round 1** ([critic-r1](m04/spire/enemies/critic-r1.md)): pass after fixes. The Sentinel's box grew in one tick when it stood and struck a Vessel fairly vaulting it; the punish looked like the attack; the blade floated off its pole and was lavender; the Moth showed one white eye. All fixed.
- **Round 2** ([critic-r2](m04/spire/enemies/critic-r2.md)): pass after fixes, one Must. The Moth could wedge for good under the bay ledge. Fixed and proved. Also taken: a brighter pole, a warmer robe and a half-risen pose.

The round 2 fixes (captures `r3/`) were checked by the builder and the verifier. No critic has seen them.

## Left as is

- Walking back also beats the Sentinel's lunge. A longer reach would cover the ladder's foot; the round 2 critic agreed.
- A Vessel standing still against the Moth can keep it waiting on its way home. It is harmless and ends when the Vessel moves.
- Pogoing the Sentinel holds it bent. It dies in 5 bounces.
