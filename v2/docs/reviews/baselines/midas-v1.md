# Midas-Vane · V1 baseline

This trace was taken **before the port**, as the first part of 4.6d, which is what M4-BUILD and PORTING ask for. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign ([MIDAS](../../design/MIDAS.md)), as Malakor's and Aurelia's were.

## How it was traced

- **Script.** [`tools/trace-v1-midas.mjs`](../../../tools/trace-v1-midas.mjs) is Aurelia's tool with his class swapped in. Coins are circles, so each one is measured by its bounding box. It runs the unchanged V1 boss (`src/game/bosses/midasVane.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-midas.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px, with the left wall at x 984 and the floor at y 216.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316.
- **Phases.** One full cycle of phase one. HP is then set to half during a recovery, and phase two runs one full cycle.
- **Output.** [`midas-v1.json`](midas-v1.json).

## What V1 Midas-Vane does

The tells and recoveries below are the effective values: V1 takes the larger of the move's value and the rite's.

| Move | Tell | Active | Recovery | Reach (arena px: left, rise, right, top) | What it is |
| --- | --- | --- | --- | --- | --- |
| Balance | 30 | 46 | 48 | Up to 145 px of floor and air, 0–74 high | A coin launched from the wall nearer the player. It ricochets off the walls, floor and an invisible ceiling until its sixth bounce. In phase two a second coin follows 12 ticks later. |
| Foreclose | 36 | 12 | 48 | 26 × 38 lunge to the player's x at the start of the tell | He marks the footprint, then lunges onto it. The hit steals 6 Soul, which drops as an orb when he is staggered. |
| Dividend (phase two) | 42 | 32 | 48 | Four 12 px columns from the ceiling, then four more 24 px to the right | Coin slots open and pour twice |
| Greed's rite (after every move) | 25 | 72 | 48 | Four 22 px floor lanes | A lane fires 14 ticks after the player stands in it on the floor |

- **HP:** 150. He can be hit only in recovery or stagger.
- **Body:** 35 × 105 V1 px. He stands near arena x 260 and moves only by Foreclose's lunge.
- **Phase two** starts at 50% HP.
- **Contacts on a player standing still:** 8, 5 and 4 at the three spots. These are mostly the lunge and the shove that follows it. At x 56 they also include the rite's lane and Dividend.

## What carries into V2

- **Foreclose's marked footprint** becomes the Audit, a mark and then a glide onto it, which the player can run under.
- **Dividend's falling coin** becomes phase two's Dividend down the chamber's three light shafts.
- **The ricocheting coin and the rite** are cut. In V2 the coins come from his robe when he is struck, as BOSSES asks.
- **Soul theft** is cut. A Ward is the only cost of a hit, as in every V2 boss.
