# Review: the Clockwork Cloister's altar, claim, Confession and forging (4.7e, 2026-12-17)

Step 4.7e of [M4-BUILD](../design/M4-BUILD.md). It follows the approved patterns of the Vault ([4.6e](m04-vault-rewards.md)), the Spire ([4.5e](m04-spire-rewards.md)) and the Wrath wing ([altar](m03-altar.md), [forge](m03-forge.md)). Only what differs is recorded here. The pictures are in `docs/reviews/m04/cloister/rewards/` (round 4 is the last).

**The owner approved 4.7e (2026-12-17).**

## What was built

**The altar.**
- It stands on the Undercroft quay east of Sloth's arch (x 788, feet 232), short of the lift.
- It is carved with an hourglass, the Great Door's Sloth glyph. The arch keeps its approved 4.7b keystone, a cog with a stopped hand.
- Any Relic opens any arch.

**The claim.**
- Obediah's Sloth leaves him as a sagging stream of deep indigo sand into the Vessel, and his brass greys as it is drawn out.
- His Remembrance, the Quiet Clapper, lifts from the hands folded on his key. It hangs at least 24 px clear of the pendulum's rod, against a fitted dark halo with a dithered pale rim that fades as the clapper reaches the Vessel. Its trail and arrival ring are Sloth's pale indigo.
- The clapper hangs almost straight from its eye: a long iron rod, about one and a half times the head, then a head widening from a narrow shoulder to a flat striking face. It is bound at mid-height with linen, whose loose end hangs past its foot.
- Then the Great Door, where his lock breaks. Afterwards he lies spent, the clock stopped, and the Dormitory never seals again.

**The Confession.**
- Obediah's Last Drawing (C4) is behind a carved saint on the Keeper's Workshop floor (x 204), under his pinned drawing.
- It is reached from the door with no jump and no Relics. Saints in the Wrath and Spire wings stand on the floor as well.

**The forging.**
- Cassian forges the Quiet Clapper into the Sanctuary Bell-Staff (V1's numbers, unchanged), or burns it for an Ember.
- Off the anvil, the staff is dark wood with a lit edge, curled into a crook, with a bronze bell hung from it.
- In the hand, it is swung out level at full reach, high to low: the bell hangs under the crook and rings, with rings of sound and a pale smear. On its feet the swing stops level, so the bell stays over the floor.
- The technique's ground chime is a pale indigo ghost of the bell. It slides out along the floor, then rings in half-rings standing on the floor.

**Where things live.**
- Art: `src/game/sloth-art.js` (hourglass, clapper, sand, bell, staff, chime).
- Wiring:
  - `altar-art.js`: the sigil and the claim.
  - `forge-art.js`.
  - `vessel-rig.js`: `staffStrike`.
  - `greybox-art.js`: the chime.
  - `rooms.js`: the altar and the saint.
- Obediah has `claim: true` in `actors.js`.

## Faults found on the way

- **Sloth's arch sat 4 px off its door** (752 against 756), so a plain stair door was drawn over the barred arch. It is the same fault as Greed's arch in 4.6e, and it dates from 4.7b. The arch now sits at 756, and the hub route walks to it there.

## Checked

**The full verifier passes (exit 0).** It now runs `tools/sloth-routes.mjs`, which checks:
- **The altar:** the arch is barred, the altar offers every Relic but the one given, the gate is saved before the ritual, the arch opens after a reload, and the inventory names the Sloth arch. Once he has fallen, the altar speaks of his lock.
- **The claim, from seven endings:** on the floor, on either ledge, running for the door, and dying to the last blow, plus R in the story and in practice. Each is saved at the claim's first frame, held still, with nothing of his left in the air, followed by the Door, and the lock breaks once across a reload. Afterwards he lies spent, and nothing seals, hurts or blocks.
- **The Last Drawing:** reached with no Relics, saved as it is found, read, and presented to Roland.
- **The forge:** with both Remembrances held, only the clapper is spent. Cassian's lines are checked, and the Ember gives Soul and no staff.
- **The staff:** one swing lands once. The chime slides out, rings and strikes (35 ticks, 1 hit).
- **One story run:** Sloth's altar, the Cloister, the live fight, the claim, the Door and home, with 43 checkpoints, 163 s and no Ward lost.

The Cloister route itself now goes through his claim and the Door, then comes back to walk the Dormitory past him spent.

**Not checked:** frame time in a browser, and how it feels in a person's hands. His claim uses the shared claim sound, and the staff uses its existing bell cue; sounds belong to 4.7f.

## Critics

Three rounds, each independent.

**Round 1** ([report](m04/cloister/rewards/critic-1.md)) found two Musts, both fixed:
- the arch hidden by the stair door;
- the clapper reading as a flask.

Its Shoulds were fixed too:
- the hard blue halo;
- sand that read as sparks;
- a staff that barely showed in the swing;
- a staff off the anvil that read as a street lamp;
- a solid chime bell;
- a floor cog under every staff capture.

**Round 2** ([report](m04/cloister/rewards/critic-2.md)) found one Must, fixed: the clapper's head was widest at the top and read as a ladle. Its Should is fixed too: the halo read as a framed cameo. Two Coulds were taken: the bell's yellow highlight, and the chime capture's timing.

**Round 3** ([report](m04/cloister/rewards/critic-3.md)) found no Must. Its two Shoulds are fixed:
- the clapper's shoulder was lost against the forge wall, and its linen read peach;
- in the claim, its striking face was lost in the halo, and orange embers dripped from it.

Its Could is done too: the halo's rim is no longer drawn as it fades. **No critic has seen these last fixes.**

**Left as they are (Coulds):**
- the swing smear's shape;
- the crook's size in the hand;
- the forged staff's upright outline;
- the altar's dim carved hourglass, which matches Greed's crown.
