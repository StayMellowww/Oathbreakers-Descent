# Milestone 4.7c · The Clockwork Cloister's enemies

Step 4.7c of [M4-BUILD](../design/M4-BUILD.md) covers the wing's two regular enemies:
- The **Clockwork Custodian** is new. It is drawn from its lock, `refs/locked/cloister-custodian.png`, and the lock notes.
- The **Bell Moth** returns from the Gilded Spire unchanged, as WORLD plans for a returning type.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Clockwork Custodian** (`custodian`) | Sundial Court floor, east of the sundial, patrol x 452–652 | Winds its chain drum for 48 ticks: the bell-weight goes up high behind it with a warm light. In the last 16 ticks a glint runs along the floor where the weight will run. | Step in under the arc (closer than 28 px), or back out past its reach. Strike while the chain lies slack, then jump the weight as the drum drags it home along the floor. | 5 hits. A clockwork gait: 8 ticks walking, 14 still, at 0.5 px a tick. The weight flies over its head (10 ticks), lands 28 px past its front edge and skids out to 76 px over 8 live ticks, sparking. The chain lies slack 40 ticks. In its last 10 the chain snaps taut, with a ratchet sound, a glint down the chain and the drum's pawl lit. Then the drag home takes 28 ticks; it hurts along the floor (8 px tall) from its 5th tick, only in front of its body. Cooldown 24. |
| **Bell Moth** (`moth`) | Counterweight Stair head, the west bay under the alcove (x 8–226) | As in the Spire: tips its bell at the Vessel, 34 ticks | Step off the line, then strike while it rings | Unchanged from 4.5c |

**What the Custodian teaches.** The Bailiff, in the Vault, teaches backing off. The Custodian teaches standing where the blow is not: its weight never falls close in, so the safe place is right under the arc. The drag home then punishes a Vessel that stays there.

**Where things live.**
- Behaviour: `src/game/cloister-actors.js`. The hurt box is the strip the weight has swept so far (`bellOnFloor`, `weightBox`), so what is drawn is what hurts.
- Art: `src/game/cloister-actors-art.js`:
  - strict side view, about 32 px tall
  - a faceless bronze bell-dome head, with no eye and no glow
  - a bronze clock-case body with a gear wheel on its side
  - the chain drum on its back
  - a bronze bell-weight that lands in front
  - small lights for the raised weight and the impact
- Placement: `rooms.js`.
- Sounds: `custodian-tell` (a quickening ratchet), `custodian-swing`, `custodian-land` and `custodian-rewind` (the warning: two ratchet clicks) have procedural voices in `audio.js`. Recordings belong to 4.7f.

## Proof

`tools/verify-rooms.mjs` runs all of these.

**The route** (`cloisterRoute`). At zero Relics, the route fells the Custodian on the way in, the Moth on the head's west floor, and the Custodian again on the way out after the rest at the Sleeping Gallery. No Ward is lost (66 checkpoints, 21 kicks). Each Custodian duel takes three swings and two jumps over the drag.

**Custodian** (`cloisterEnemies`):
- Its weight's reach (x 368–736) stays clear of both doors, the cloister wall's climb and the sundial's plinth.
- The whole tell comes before the swing.
- Standing in its zone costs a Ward. Wherever it winds at a Vessel standing still (37 starts), the weight lands on it.
- From every gap it winds at, a Vessel that steps in under the arc 8 ticks into the tell is clear (12 gaps). From the far half of its reach, one that backs out instead is clear too (10 gaps).
- A Vessel standing under through the drag home loses a Ward; one that jumps the weight does not.
- From every spot under the arc (16–31 px from its centre), a jump started 10 ticks or more after the warning clears the drag.
- Anywhere between its body and the spent bell, a Vessel has at least 14 ticks (about a quarter of a second) from the warning to the hit. Behind its back the drag never hurts.
- From four starting places, facing either way, its weight never lands off the court floor.
- Its duel costs no Ward.

**Bell Moth** (`cloisterEnemies`):
- The whole tell comes before the dive, and standing on its line costs a Ward.
- Its duel costs no Ward.
- A Vessel at the opening's brackets, on the head's east floor, on the tower top or at the rope walk's gate never wakes it.

## Critics

| Round | Verdict | Findings |
| --- | --- | --- |
| [1](m04/cloister/enemies/critic-r1.md) | Pass with fixes | **Must:** the hurt box covered 28–76 px for all its live ticks, but the drawn bell only ever touched the far end, so empty floor cost a Ward. **Shoulds:** the impact didn't read (black on black); the dark-iron bell and body strayed from the bronze lock; "under" was a safe camp spot, with a 106-tick free window. |
| [2](m04/cloister/enemies/critic-r2.md) | Pass with fixes | **Must:** the new drag home had no warning and hurt on its first tick. **Should:** the bell popped 31 px through the body at the end of the drag. |
| [3](m04/cloister/enemies/critic-r3.md) | **Pass, no open Must** | **Shoulds:** the warning was about 190 ms beside the spent bell; the drag hurt behind its back; the visual warning was faint. |

Changes after each round:
- **After round 1:** the weight lands close in and skids out, so the hurt box is the strip it has swept, with a glint over that strip at the tell's end. The bell and body were made bronze, with a gear wheel. Impact gained a flash, grit and a floor light. Slack went from 54 to 40 ticks and cooldown from 34 to 24, and the drag home now hurts.
- **After round 2:** a 10-tick warning (the chain taut, a ratchet sound) and a smooth drag.
- **After round 3:** the drag hurts only from its 5th tick and only in front of the body, and a glint runs down the chain. A test now asserts at least 14 ticks from the warning to the hit ([r4](m04/cloister/enemies/round-4/warn-close.png)); no critic has seen this last change.

The knockback during the drag pushes the Vessel along the bell's travel; round 3 judged that the better choice. The critics judged stills and stepped simulations, not play.

## Captures

[Round 1](m04/cloister/enemies/round-1/sheet.png) · [Round 2](m04/cloister/enemies/round-2/sheet.png) · [Round 3](m04/cloister/enemies/round-3/sheet.png) · [Round 3, close](m04/cloister/enemies/round-3/custodian-crops.png) · [The warning](m04/cloister/enemies/round-4/warn-close.png)

## Owner's decision

Approved 2026-12-17.
