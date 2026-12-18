# Review: the Mirror-Spire Gardens' altar, claim, Confession and forging (4.8e, 2026-12-18)

Step 4.8e of [M4-BUILD](../design/M4-BUILD.md). It follows the approved patterns of the Cloister ([4.7e](m04-cloister-rewards.md)), the Vault ([4.6e](m04-vault-rewards.md)), the Spire ([4.5e](m04-spire-rewards.md)) and the Wrath wing ([altar](m03-altar.md), [forge](m03-forge.md)). Only what differs is recorded here. The pictures are in `docs/reviews/m04/gardens/rewards/` (round 3 is the last).

**The owner approved 4.8e (2026-12-18).**

## What was built

**The altar.**
- It stands at the east end of Envy's tier in the Choir Gallery (x 784, feet 184), beside the arch.
- It is carved with an open eye, as on the arch's keystone. Any Relic opens any arch.
- The tier's lantern post moved from its east end (x 796) to its west end (x 696), because it stood where the altar is.

**The claim.**
- Syrinx's Envy leaves her as slivers of green glass. Each goes to the last glass before her and off it into the Vessel. Her silver dulls as it goes, and so does her image in the glass.
- Her Remembrance, the Back of the Glass, comes out of the middle of the last glass. It is a snapped shard seen from behind, with a face scratched through its silvering whose mouth keeps changing (the item text: no two sittings produced the same mouth). It breaks up into the Vessel as it arrives.
- If she is struck down in the air with the claim begun at once, both beats wait for her to land and for the glass to stand.
- Then the Great Door, where her lock breaks. Afterwards she kneels spent, and the hall never seals again. **Spent, she is duller than in 4.8d**, where nothing had yet been drawn out of her.

**The Confession.**
- Syrinx's Confession (C6) is behind a carved saint at the far end of Behind the Glass (x 492), the cell behind Mirror Court's false mirror.
- It takes one base jump over the silvering bench and no Relics.
- The cell's cracked mirror moved to the west wall to make room, smaller, in place of the empty frame there.

**The forging.**
- Cassian forges the Back of the Glass into the Mirage Twin-Spear (V1's numbers, unchanged), or burns it for an Ember.
- It is a pale ash spear, bound with silver over the break, with its own shadow beside it: black glass with a pale edge. In the hand the two are the weapon's two lanes.
- The shadow that repeats the thrust is now drawn. It keeps the Vessel's shape where the Vessel struck, with its spear drawn back. A glint runs up the shaft over its last 10 ticks, then it makes the same thrust and breaks up.

**Where things live.**
- Art: `src/game/envy-art.js`.
- Wiring: `altar-art.js`, `forge-art.js`, `vessel-rig.js` (`spearStrike`), `greybox-art.js` (the planted shadows, and her claim painted over her), `syrinx-art.js` (`lastGlass`, `syrinxBeats`), `rooms.js`.

## Checked

**The full verifier passes (exit 0).** It now runs `tools/envy-routes.mjs`, which checks:
- **The altar:** as in the other wings (barred, every Relic but the one given, saved before the ritual, open after a reload, and her lock spoken of once she has fallen).
- **The claim, from ten endings:** the Vessel on the floor, on either ledge, running for the door, and dying to the last blow; Syrinx struck down high over the floor and over each ledge; R in the story and in practice. The Remembrance leaves the glass at tick 82 of 150 at the latest.
- **The Confession:** reached with no Relics, saved as it is found, read, and presented to Roland.
- **The forge:** only the Back of the Glass is spent; Cassian's lines; the Ember gives Soul and no spear.
- **The spear:** a thrust (21) and its shadow (13), 21 ticks later, from where the Vessel struck, wherever it has gone. The technique is the shadow alone (20). Left and upward thrusts hit a target in line and miss one out of line.
- **What is drawn,** read off a recording batch: the slivers leave her and cross the glass, the Remembrance starts in the middle of the glass and in front of it, she dulls, the thrust and its shadow reach as far as they hit at each facing, the shadow stays still while the Vessel climbs a stair, and the other four Keepers' claims are still painted. Seventeen scratch copies, each with one of these broken, all fail the check.
- **One story run:** Envy's altar, the Gardens, the live fight, the claim, the Door and home, with 49 checkpoints, 196.8 s and no Ward lost. This run holds Malakor and Syrinx; all five bosses in one run waits for the wing review.

The Gardens route itself now goes through her claim and the Door, then comes back to walk the hall past her spent. It also walks to the saint.

**Frame time** (Chrome, 600 frames, nothing else running):
- The fight has no frame of 25 ms or more (CPU p99 5.4 ms, GPU p99 9.8 ms).
- The claim has one, of 42 to 85 ms, about 61 ticks in. **It is not new:** Obediah's approved claim has the same one at the same moment, 42 ms. It falls outside the game's own CPU time, as the Remembrance's title first appears. The title is the likely cause, but that is not confirmed, and it is not fixed here.

**Not checked:** how the spear feels in a person's hands. Her claim uses the shared claim sound and the spear the shared blade cue; sounds belong to 4.8f.

## Critics

Two rounds by one independent critic.

**Round 1** ([report](m04/gardens/rewards/critic-1.md)) found one Must, fixed: the last glass was painted over the claim, so the slivers vanished behind it and the Remembrance slid out from behind it. Its seven Shoulds and six Coulds were all taken. The main ones:
- the planted shadow bobbing on stairs;
- the shadow's strike reading weaker than its wait;
- her image in the glass not dulling;
- no proof of anything drawn.

**Round 2** ([report](m04/gardens/rewards/critic-2.md)) found no Must and no regression. Its one Should, proofs that still passed with a feature broken, is fixed. Two Coulds were taken: the front hand no longer covers the Vessel's eye, and the Remembrance breaks up as it arrives instead of ending as a pale hood behind the Vessel's head. A third, checking the other Keepers' claims, was taken too. **No critic has seen these last fixes.**

**Left as it is (Could):** on stairs the shadow is drawn up to 5 px below its hit line, because the Vessel is drawn on the stair's smoothed slope.
