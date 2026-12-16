# Review: the Vault of Gilded Sorrow's altar, claim, Confession and forging (4.6e, 2026-12-16)

Step 4.6e of [M4-BUILD](../design/M4-BUILD.md). It follows the approved patterns of the Spire ([4.5e](m04-spire-rewards.md)) and the Wrath wing ([altar](m03-altar.md), [forge](m03-forge.md)). Only what differs is recorded here. The pictures are in `docs/reviews/m04/vault/rewards/`.

## What was built

**The altar.**
- It stands on the East Walk's statue tier beside Greed's arch (x 888, feet 152), carved with a crown: the Great Door's Greed glyph. The same crown is on the arch's keystone.
- The end wall is to the east, so the altar stands west of the arch, and the chain drawing that ties the lock to the altar is mirrored for it.
- Any Relic opens any arch.

**The claim.**
- Midas-Vane's Greed leaves him as coins that flip end over end into the Vessel, and his gold dulls to ash as it is drawn out.
- His Remembrance, the Bent Penny, lifts from the hand that holds out his ledger. It rises 64 px, never inside one of the chamber's light shafts, against a dark halo.
- The penny is a worn copper coin folded once: the upper half is bent back, so the outline steps in at the crease. A gouge is filed into the middle of its face, which agrees with the card.
- Then the Great Door, where his lock breaks. Afterwards he kneels spent, cold and harmless, and the chamber never seals again.

**The Confession.** Odile's Ledger (C5) is behind a carved saint at the west end of the Ledger Room's reading loft (x 334, feet 224), where she copied the true ledger. It is two jumps from the floor by way of the press shelf, with no Relics.

**The forging.**
- Cassian forges the Bent Penny into the Aureate Chakram (V1's numbers, unchanged), or burns it for an Ember.
- In the hand, the chakram is a gilt ring held out at arm's length and swept high to low. On the ground the ring stops just over the floor, and a pale hand holds it.
- The technique throws it out and back, with a gold-and-violet wake.

**Where things live.**
- Art: `src/game/greed-art.js` (sigil, penny, claim coins, chakram).
- Wiring:
  - `altar-art.js`: the sigil, the mirrored chains and the claim.
  - `forge-art.js`.
  - `vessel-rig.js`: `chakramStrike`.
  - `greybox-art.js`: the chakram in flight.
  - `midas-art.js`: his gold dulling to ash.
  - `rooms.js`: the altar and the saint.
- Midas-Vane now has `claim: true` in `actors.js`.

## Faults found on the way

- **Greed's arch sat 4 px off its door** (920 against 924), so a plain stair door was drawn over the trial arch and hid its bars and chains. This dates from 4.6b. The arch now sits at 924.
- **The forge named the Bent Penny without "the"**, for example "from Bent Penny". Every Remembrance now takes "the" in a sentence (`forge.js`), which covers the four that are named without it.

## Checked

**The full verifier passes (exit 0).** It now runs `tools/greed-routes.mjs`, which checks:
- **The altar:** the arch is barred, the altar offers every Relic but the one already given, the gate is saved before the ritual is shown, the arch is open after a reload, and the inventory names the Greed arch. Once he has fallen, the altar speaks of his lock.
- **The claim, from seven endings:** on the floor, on either ledge, running for the door, and dying to the last blow, plus R in the story and in practice. Each is saved at the claim's first frame, held still, followed by the Door, and the lock breaks once across a reload. Afterwards he kneels spent.
- **The Ledger:** reached with no Relics, saved as it is found, read, and presented to Roland.
- **The forge:** with both Remembrances held, only the penny is spent. Cassian's lines are checked, and the Ember gives Soul and no chakram.
- **The chakram:** one strike lands once. The thrown chakram lands twice, out and back, and comes home. Thrown at a wall, it turns early.
- **One story run:** Greed's altar, the Vault, the live fight, the claim, the Door and home, with 31 checkpoints, 151 s and no Ward lost.

The Vault route itself now goes through his claim and the Door, then comes back to walk the chamber past him spent.

**Not checked:** frame time in a browser, and how it feels in a person's hands. His claim uses the shared claim sound and the chakram uses the Oathblade's; sounds belong to 4.6f.

## Critics

Two rounds, each independent. Neither found a Must.

**Round 1** ([report](m04/vault/rewards/critic-1.md)). Fixed:
- The penny read as a striped disc and peaked inside a light shaft.
- The chakram's ring vanished below the floor mid-sweep, and its capture labels were swapped.
- The thrown chakram was too big and pale.
- The hand holding it was lost.
- The notch on the penny was invisible; it is now a gouge in the middle of the face.

The wall-turn proof was also added.

**Round 2** ([report](m04/vault/rewards/critic-2.md)). Fixed:
- The thrown chakram still read cream. It is now plain gold with only its lit arc pale.
- The penny's crease ran too wide; it is now shortened.

**No critic has seen these last two fixes.**

**Left as they are:**
- A cool rim on the spent Midas (a Could from 4.6d).
- The Vessel lit orange against the coin mound during the claim.
- A chakram hit at long range. The thrown chakram's flight is V1's, and the out-and-back and wall turn are proved.
