# 5.6: Ending A, The Seal of Ash

**Awaiting the owner's approval.** Pictures: [m05/ending-a](m05/ending-a). Play it: `/v2/?room=gate-hall&ending=a`, then Up at the gate.

## What happens
1. Vespera is dead, and the seal she fed goes dark. Up at the gate reads it, and offers **Step into the seal**, then asks again.
2. The Vessel rises into the seal. The seven Sins leave it one by one and take the seven places round it. It turns to ash, and the gate shuts (8.3 s).
3. Six short epilogue panels over the game's own rooms: the gate, Cassian, Maelis, Roland, Vespera's empty perch, the gate again. Roland's changes with the Confessions found and signed.
4. The penance summary: time, deaths, Keepers, Confessions, the Relic given to each wing, the weapons forged.
5. The title. **Continue wakes the Vessel at the shrine with Vespera alive again** and the ending recorded, so the same save can still free her (the plan's recommendation; the owner has not confirmed it).

The build plan said the Vessel steps into the Ring. It steps into the seal on the gate instead, whose seven places the Sins fill.

## Saving
The choice is saved before anything is shown. If that save fails, nothing begins. Closed at any point after it, the game opens again on the epilogue until the summary has been read.

## Checked
- `endingChecks`: offered only once she is dead and never once she is freed; asked twice; a failed save undone; closed and reopened at 11 beats; Continue at the shrine; 324 lines over every count of pages, none over 260 characters; every tick of the sealing drawn.
- `mawCampaign`: one story run from New Game through seven Keepers and Vespera to the seal, with Continue between the parts.
- The live page: the practice link start to end; and Continue, epilogue, summary, title, Continue again on a test save, since removed. No console errors.

The full verifier passes on the finished code.

## Found and fixed
- The hall's painter was not given the game and silently read the page's `#game` canvas instead, so the seal never dimmed.
- The summary was taller than the smallest window and put a scrollbar on the page.

## Not done
- No music, and the sealing borrows sounds from her fight (5.11).
- Nobody has played it by hand, and no independent critic has seen it.
