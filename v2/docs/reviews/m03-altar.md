# Milestone 3.7 · Altar, ritual and reward

Step 3.7 of [M3-BUILD](../design/M3-BUILD.md): the Relic altar by the Wrath arch, the sacrifice choice and the committed ritual, the Remembrance claim (2,500 ms), a lock on the Great Door breaking, and the return to the Ring. No FAL spend; everything is drawn in code.

## What was built

**The barred arch and its altar** (`src/game/altar.js`, `src/game/altar-art.js`, `rooms.js`): in the story the Wrath arch in the West Walk is barred by crossed chains and a padlock until a Relic is given. Up at the arch, or at the altar beside it (x 466), opens the altar. The altar is a stepped plinth with the Wrath sigil (a flame on an anvil) and an iron spike 24 px tall. The practice build carries no Relics, so its arch stands open and its altar only explains itself.

**The choice** (the altar's conversation, in the NPC dialogue box): two plain pages, then every Relic still worn. Picking one states its cost: what is lost for good, the Wards (from the current cap to the next) and the Soul (−10). The confirm page starts on **Choose another**, so a slip of the confirm key gives nothing; **Impale the X** commits; Leave walks away.

**The committed ritual** (`Practice.impale`, `RITE`): the gate, a checkpoint at the Vessel, and the clamped Wards and Soul are saved before the first frame of the ritual. If the save fails, nothing is given and the altar says so. Then 150 ticks that nothing can cut short (no movement, no doors, no inventory): the Relic rises out of the Vessel, hangs over the spike, is driven down onto it in a column of light and sparks, and the chains across the arch break and fall. The gem stays on the spike afterwards; the open arch's veil brightens.

**The claim** (`Practice.beginClaim`, `CLAIM`): 130 ticks after Malakor kneels (his line shows first), the claim begins. Its first frame saves the victory and a Ring checkpoint and restores Wards. For 2,500 ms (150 ticks) the Vessel is held still while his Sin is drawn out of his chest in a stream of embers into the Vessel, a seam of light runs round it, and the Fifth Link rises from him and drifts down to it. The banner reads Remembrance claimed · Malakor's Remembrance, The Fifth Link. Then a fade to the Ring.

**The lock breaking** (`ring-art.js`, `Practice.beginLockBreak`): each Keeper's padlock hangs on the Ring's rim by his socket. Back at the Ring, Malakor's lock heats at the keyhole, cracks, shakes and snaps in two with sparks and a lighting flash (100 ticks), leaving an open shackle. The save records it (`locks`) only once the break has been seen, so a reload during the claim still shows it, once.

**The fallen Keeper stays down** (`malakorSpend`, `actors.js`): a boss whose wing is in the save's kills is spawned spent. Malakor kneels, cold (visor dark), where the fight left him, the anvil-altar already broken; no seal, no boss frame, no contact, no second claim.

**Save** (`storage.js`): the campaign record gains `locks` (wings whose lock break has been seen; only fallen Keepers'). Records saved before 3.7 load with none.

## Builder's choices for the owner

- The story arch is barred until a Relic is given; the practice arch is open.
- The altar stands east of the arch, at x 466 in the West Walk, tied to the padlock by a chain.
- The locks hang on the Ring's rim, lock *i* at socket *i*.
- The claim and the lock break also play in practice (nothing is saved).
- Malakor stays kneeling and cold after the claim; nothing more is taken from him.
- The claim shows his Sin flowing into the Vessel and the Fifth Link coming to it.

## Proof

Run by the verifier (`tools/verify-rooms.mjs`, from `tools/altar-routes.mjs`), with story Vessels saved to a memory store so each reload reads what was written:

- **The barred arch:** Up at it asks the altar and never opens it, even pressed again; the practice arch opens and its altar only explains.
- **The choice:** every worn Relic is offered; the confirmation states the Wards and Soul cost; it starts on Choose another, which returns to the Relics; nothing is saved until the impale is chosen.
- **The ritual:** the gate is saved before the ritual is seen; the Relic and its Ward are gone at once; 146 ticks of held input move nothing and open nothing; it lasts 150 ticks. A reload mid-ritual resumes beside the altar with the arch open.
- **A failed save gives nothing**, and the altar says so.
- **Paid-gate resume and retry:** a death in the sealed arena returns to the shrine with the gate still paid, and the retry finds Malakor dormant at his anvil.
- **The claim:** it starts exactly 130 ticks after the kneel; the kill and a Ring checkpoint are saved on its first frame; it runs 150 ticks with the Vessel held still; then the Ring, and the lock breaks.
- **Reload during the claim:** resumes at the Ring with the lock about to break; the break is saved once and does not repeat.
- **The fallen Keeper:** kneeling, cold, no seal, no frame, no contact, the bridge clear, no second claim.
- **The record:** a lock can only be for a fallen Keeper; a record from before 3.7 loads with none.
- **The Wrath route** now waits out the claim after the win, checks its length, the Ring and the lock, then walks back in to find Malakor spent.

## Captures

`docs/reviews/m03/altar/r1/` (first pass), `r2/` and `r3/` (final). New capture stages: `story:<room>:<x>:<feet>[:paid-<relic>][:kills][:locks][:rite<n>][:talk<n>][:claim<n>][:t<n>]` in `tools/verification.js`, and the scenes `altar-*`, `claim-*`, `lock-*` and `malakor-spent` in `tools/capture.mjs`.

## Critic rounds

- **Round 1** ([critic-r1](m03/altar/critic-r1.md)): 12 must-fixes.
  - The barred arch did not read as locked at 1x, and nothing tied the altar to the arch.
  - The altar's sigil glowed before anything was given.
  - The confirm capture named the wrong Relic and showed no choices (a capture-stage bug).
  - The gem was a pale dot, the column of light a 1 px line, the chains vanished without a burst, and the Fifth Link read as a lamp.
  - A stray line sat over the Vessel. It is part of the arena backdrop (it is in the 3.6 captures too); the claim captures now stand the Vessel clear of it.
  - The anvil-altar was whole in the claim captures, the spent Malakor still glowed, and no open shackle was left on the Ring.

  All were addressed in round 2. Also changed:
  - The confirmation now states the loss in plain words ("the second jump", not "31 px second jump").
  - Each paid arch's keystone carries its Sin's flame, like the altar.
- **Round 2** ([critic-r2](m03/altar/critic-r2.md)): 10 of 12 landed. The one still open was the chain from the padlock to the altar, hidden behind the candles and the same value as the floor. It is now lit, drawn in front of the candles and ends at a lit staple. Also taken:
  - The column's top breaks up.
  - The Fifth Link is dark iron with an ember rim.
  - The Sin leaves his chest.
- **Round 3** ([critic-r3](m03/altar/critic-r3.md)): the must-fix landed, with no regressions and no new must-fixes. **Ready for owner review.**
- **Nice-to-haves left:**
  - The chain's snap is hidden behind the Vessel in the rite-chains still.
  - The column's top breaks into dark notches rather than pale motes.
  - The Fifth Link's rim is more yellow than orange.
  - The bars have no light edge.
  - The Vessel covers the altar while the menu is open.

## Owner decision

**Approved (2026-12-06)**, with the builder's choices above.
