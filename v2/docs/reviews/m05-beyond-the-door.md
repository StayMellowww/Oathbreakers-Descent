# 5.4 · Beyond the Door

**Built; not approved.** The owner asked to rethink the arena (2026-12-22): see [ARCHBISHOP](../design/ARCHBISHOP.md), which keeps both rooms as Vespera's. No FAL spending. Drawn in code against the locked [passage](../../refs/locked/door-passage.png) and [hall](../../refs/locked/door-gate-hall.png).

## What was built

- **The way in.** Up at the open Door walks through it. The old text there is gone. A shut Door still reads out its locks and lets nobody by.
- **The Passage Below** (`door-passage`, 896 px wide). A landing, a stair walked as a slope on solid masonry, three broken arches over the drowned city, Vespera's scratched words, a rest shrine, and the way to her hall.
- **Before the Sealed Gate** (`gate-hall`, one screen). The arena in [VESPERA](../design/VESPERA.md): flat at feet 312 from x 32 to 608, no ledges. The vault has fallen in over the middle. The barred gate stands at x 556 with violet light breathing behind it and a pale seal across it.
- **The warning.** Vespera's words say that pages Roland has not signed will not free her, then count this campaign's pages: found, unsigned and still hidden. They are by the shrine because a player comes down from the last lock and may never climb back to her perch.
- **Vespera at her perch** is white and gold with blonde hair, a broken gold halo and a black iron collar.

## Differences from the plan

- M5-BUILD says the sealed gate opens. It stays shut here: it opens after her fight, so that belongs with 5.5 and the endings.
- The hall is empty. Vespera arrives in 5.5, and until then she is still at her perch after the Door opens.
- The gate's step is level with the floor, not one step up as the reference has it, so that the run to the gate stays flat.
- Both rooms borrow the Undercroft's sound until 5.11.

## Checks

`tools/beyond-routes.mjs`, run by the verifier:

- The whole way from the lift side to the gate and back, at zero Relics, with no wall jump.
- Up at a shut Door goes nowhere, in the story with six locks broken and in practice.
- The shrine takes the checkpoint and a reload starts there. A death in the hall returns to it, 97 ticks (1.6 s) from the hall.
- A save that stands beyond a Door it has not opened is refused.
- The words are right for all 36 combinations of pages found and signed.

Frame time over 600 frames on the RTX 4070 Ti: 8.4 ms (passage) and 8.5 ms (hall) at the 95th percentile, none of 25 ms or more. It has not been measured on a minimum-spec machine.

The full verifier passes.

No independent critic has reviewed these rooms; the pictures were judged by the builder only.

## Pictures

[Open Door](m05/beyond/open-threshold-2x.png) · [landing](m05/beyond/beyond-landing-2x.png) · [stair](m05/beyond/beyond-stair-2x.png) · [her words](m05/beyond/beyond-words-read-2x.png) · [shrine](m05/beyond/beyond-shrine-2x.png) · [hall](m05/beyond/beyond-hall-mid-2x.png) · [gate](m05/beyond/beyond-gate-2x.png) · [Vespera](m05/beyond/npc-vespera-2x.png)
