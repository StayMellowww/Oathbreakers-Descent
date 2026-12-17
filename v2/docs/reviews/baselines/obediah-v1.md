# Obediah · V1 baseline

This trace was taken **before the port**, as the first part of 4.7d, which is what M4-BUILD and PORTING ask for. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign ([OBEDIAH](../../design/OBEDIAH.md)), as Malakor's, Aurelia's and Midas-Vane's were.

## How it was traced

- **Script.** [`tools/trace-v1-obediah.mjs`](../../../tools/trace-v1-obediah.mjs) is the Midas tool with his class swapped in. It runs the unchanged V1 boss (`src/game/bosses/obediah.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-obediah.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316.
- **Phases.** One full cycle of each phase.
- **Output.** [`obediah-v1.json`](obediah-v1.json).

## What V1 Obediah does

The tells and recoveries below are the effective values: V1 takes the larger of the move's value and the rite's (Sloth's is 32 / 90 / 60).

| Move | Tell | Active | Recovery | Reach (arena px: left, rise, right, top) | What it is |
| --- | --- | --- | --- | --- | --- |
| Toll | 32 | 48 | 60 | A ring of eight segments from his chest (56 px up), growing 3.2 px a tick to about 154 px (the trace's box tool does not measure rings) | A sound ring from the bell. In phase two a second ring follows 18 ticks later. |
| Kneel | 34 | 12 | 60 | 30 × 48 at the player's x at the start of the tell | A bell-shadow marks the player's spot, then strikes it |
| Bell-Bound Swing | 44 | 22 | 60 | 92 px in front, sweeping from 76 high down to 16 | His iron arm sweeps low across the nave |
| Silence (phase two) | 38 | 32 | 60 | Two fixed 30 px floor slabs, 8 high | Cracked slabs that hurt while active |
| Lethargy (phase two) | 42 | 34 | 60 | A 320 × 112 mist over the centre | No damage; it slows the player inside it |
| Sloth's rite, Pendulum Arm (after every move) | 32 | 90 | 60 | A 116 px pendulum swinging across the arena centre, 2–83 high | A rod and a 10 px bob from a pivot at the arena's top |

- **HP:** 162. He can be hit only in recovery or stagger.
- **Body:** 64 × 122 V1 px. He never moves.
- **Phase two** starts at 50% HP.
- **Contacts on a player standing still:** 2, 29 and 11 at the three spots. Most at the centre are the rite's pendulum.

## What carries into V2

- **The Pendulum Arm rite** becomes the fight's centre: the Dormitory's Great Pendulum, its swing the clock the whole fight keeps time to.
- **The Bell-Bound Swing** becomes the Key Sweep, a low sweep of his key-staff that is jumped.
- **Kneel's marked spot** becomes the Counterweight's landing: no mark is needed, because the Custodian has taught where his weight falls.
- **Lethargy** is turned round. V1 slowed the player, which only felt sluggish. In V2 the Vessel slows the clock instead, by hitting him.
- **Toll and Silence** are cut. A ring that fills the arena and fixed hurting slabs have no pose and no answer beyond waiting.
