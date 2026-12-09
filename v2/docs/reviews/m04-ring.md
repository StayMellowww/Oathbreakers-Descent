# Milestone 4.3 · Moving the Ring

Step 4.3 of [M4-BUILD](../design/M4-BUILD.md). The Reliquary Ring now lives only on the Great Door. After each claim the fade goes down to the Door hall, and that Keeper's lock breaks on the Door. The Vessel then takes the lift home.

## What changed

- **The claim ends at the Door.**
  - When a Keeper kneels and the claim begins, the story saves the victory and a checkpoint on the Door's dais (`DOOR_WATCH`, x 956, feet 240) before the claim's first frame.
  - After the claim's 2,500 ms, the fade goes to the Door hall instead of the crossing. The Vessel stands on the dais facing the Door.
- **The lock breaks on the Door's Ring** (`door-art.js`), with the same timings as 3.7 (`LOCK_TICKS` 100):
  - The lock heats and cracks, and its sound lands on the snap.
  - At the snap the lock flares, and its chain tears loose from the staple and the Ring and drops to the dais, landing in its heap over 16 ticks.
  - The shackle springs open and the pieces fall away.
  - The break is saved once it has been seen, and never plays twice.
- **When the break plays.** It starts only while the Vessel stands in the Door hall with the whole Door on screen. It never starts in the dark of a fade or inside the lift's cage. So after a claim it plays as soon as the fade clears. A Keeper fallen with an older save breaks its lock the first time the Vessel sees the Door.
- **The Vessel rides home itself**, from the dais down the stair, over the bridge and up the lift, as in 4.2.
- **The Narthex crossing** has lost the Ring, its socket lights and its lock-break light. It keeps its font, statue, fence and great window. The room id stays `ring`, so saves are unchanged, and it is now named Narthex Crossing.
- **Sockets** were already drawn on the Door's Ring from the save (4.2). An impaled Relic lights its socket there.

## Saves

- A Milestone 3 record, with Malakor dead and his lock broken, loads in the Narthex as before, and the Door shows the lock broken and Wrath's medallion burning.
- A record saved during a claim before 4.3 has its checkpoint at the Ring and the lock still to break. It loads in the Narthex, and nothing breaks there. The lock breaks the first time the Vessel sees the Door, once, with its light, and the break is saved.
- The save format is unchanged.

## Proof (verifier)

- **Altar and claim** (`altar-routes.mjs`):
  - the victory and a checkpoint before the Door are saved as the claim begins;
  - a reload during the claim resumes before the Door, with the lock breaking;
  - the break is saved once and never repeats after a trip up the lift and back;
  - the claim run out ends before the Door with the lock broken.
- **The Wrath wing route** (`wrath-routes.mjs`): after the claim the Vessel stands on the dais facing the Door, and Malakor's lock breaks there.
- **The whole first boss in one story run** (`campaign-routes.mjs`):
  - New Game, the Censer, the wing, Malakor and the claim;
  - down to the Great Door as the lock breaks;
  - then home from the dais to the cage, up the lift and up the Undercroft's stair to the Narthex (41 checkpoints);
  - then Continue finds it all saved.
- **Old saves** (`door-routes.mjs`, `oldSaveChecks`): the two cases above, including that the break waits until the Door is in view (not at the lift landing), glows, is saved, and never plays twice.
- **Door states:** the Door's seven save states now include the fallen-but-unbroken state, which breaks its lock before the Door and is then drawn broken.
- **The crossing** casts the same lights whatever the Relics (from the 4.2 owner fixes).

## Critic rounds

- **Round 1** ([critic-r1](m04/ring/critic-r1.md), captures [r1](m04/ring/r1/)): Pass after fixes. The heat, crack, snap and sprung shackle read on the Door at least as well as on the old Ring, and the Narthex reads as complete without it. The Must: the fallen chain heap did not read at 1x.
  - It is now three courses of lavender-lit links on a contact shadow, straight under the lock, with a dust puff as it lands.
  - The snapped chain also falls whole from the staple to the dais.
  - The Vessel watches from x 956, clear of the chains.
  - The falling lock halves have hot torn edges.
- **Round 2** ([critic-r2](m04/ring/critic-r2.md), captures [r2](m04/ring/r2/)): Pass, with no Musts. Its one optional Should was applied: the two falling halves read like a pair of candles, so they now fall staggered and tilted, hot only on their torn edges. That fix was checked by the builder in the r2 lock-fall capture.

Waived, by design:
- The top socket keeps a red-orange glow after the break. That is the impaled Censer's own Relic glow, not lock heat.
- The sprung shackle stays on the rim, as approved in Milestone 3.
- The Narthex's centre is left bare, as the owner asked when the Ring was removed.

## Builder's choices for the owner

- **Where the Vessel stands** for the break: on the dais west of the Door's jamb (x 956), clear of its chains, with the whole Door on screen.
- **The ride home is walked.** The Vessel is free once the lock has fallen, and takes the lift itself. This is the same route the hub proves.
- **Older claims break when the Door is in view**, not at the lift landing (with the Door two screens away), so the break is always seen.
- **The medallion burns from the kill**, as in 4.2, so it is already lit when the lock breaks.
- **The room keeps its id** `ring` (saves and routes), and is named Narthex Crossing.

## Owner approval (2026-12-09)

The owner approved 4.3 as reviewed, with the builder's choices. 4.4 waits for the owner.
