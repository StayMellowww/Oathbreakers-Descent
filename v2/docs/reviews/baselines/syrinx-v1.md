# Syrinx · V1 baseline

This trace was taken **before the port**, as the first part of 4.8d, which is what M4-BUILD and PORTING ask for. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign ([SYRINX](../../design/SYRINX.md)), as the other Keepers' were.

## How it was traced

- **Script.** [`tools/trace-v1-syrinx.mjs`](../../../tools/trace-v1-syrinx.mjs) is Obediah's tool with her class swapped in. It runs the unchanged V1 boss (`src/game/bosses/syrinx.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-syrinx.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316. It holds the Oathblade, because she copies the player's weapon, and wears all seven Relics, because she shrinks as Relics are given.
- **Phases.** One full cycle of each phase.
- **Output.** [`syrinx-v1.json`](syrinx-v1.json).

## What V1 Syrinx does

The tells and recoveries below are the effective values: V1 takes the larger of the move's value and the rite's (Envy's is 23 / 66 / 42).

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Borrow | 32 | 12 | 42 | The held weapon's own swing: 21 px around her with the Oathblade | She swings the player's weapon back at them. In phase two a shadow repeats it where she began. |
| Exchange | 30 | 10 | 42 | A 24 px circle at x 96 or 288, the side away from the player | She swaps to the far side and hurts whoever stands there |
| Afterimage (phase two) | 40 | 24 | 42 | Two 14 px circles: on the player's spot, then 20 px towards the centre | A marked strike, then its second reflection 16 ticks later |
| Envy's rite, Reflection Echo (after every move) | 23 | 66 | 42 | Arrows 14–17 px up, flying 3.2 px a tick from four fixed lanes | Standing near a lane sets off its arrow |

- **HP:** 144. She can be hit only in recovery or stagger.
- **Body:** 32 × 110 V1 px, down to 90% of that as Relics are given. She never walks; she only swaps sides.
- **Phase two** starts at 50% HP.
- **Contacts on a player standing still:** 6, 2 and 1 at the three spots. **Borrow, her signature, never touched the player once:** its reach is the player's own, and she does not close the distance.

## What carries into V2

- **Borrow** becomes the fight's centre. V1 copied the Vessel's weapon; V2 copies its moves, as a reflection that walks and strikes where the Vessel just did.
- **Exchange** becomes Through the Glass: she vanishes into the mirrors and comes out elsewhere, with her mask to show which figure is real.
- **Afterimage** becomes the phase-two echo of her thrust.
- **The rite's arrows** are cut. Four hidden lanes have no pose and nothing to read.
