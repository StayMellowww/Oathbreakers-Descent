# Review: the Gilded Spire's altar, claim, Confession and forging (4.5e, 2026-12-12)

Approved by the owner (2026-12-14). Pictures are in `docs/reviews/m04/spire/rewards/`. It follows the Wrath wing's approved pattern ([altar](m03-altar.md), [forge](m03-forge.md)); only what differs is recorded here.

## What was built

- **Altar:** beside Pride's arch in the Choir Gallery (x 200, feet 160), with a pair of raised wings as its sigil. It stands close to the arch, so the padlock's chain runs straight to a staple on its side instead of along the floor. Any Relic opens any arch.
- **Claim:** her Pride leaves her as gilt feathers, her ring of light goes out and her gold turns to ash. Her Remembrance, the Low Note, is a shard broken from her staff's bell with one note cut through it. Then the Great Door, where her lock breaks. She stays kneeling, her bell and wings down on the stone.
- **Confession:** Ansel's Hymnal, a small bound book behind a carved saint in the Choir Archive's west corner (x 200), across the opening from the way on. One base jump reaches it with no Relics.
- **Forging:** the Seraphim's Wing-Blades, or an Ember. In play they cut twice a strike, one blade falling and the other rising, and their technique throws two feathers. Their numbers are unchanged from V1's port.

## A fault found on the way, fixed for both bosses

Between a Keeper kneeling and the claim beginning there are about two seconds. Leaving the arena, dying on the same blow, or pressing R in that time left the Keeper down with no victory saved and no Remembrance, until the page was reloaded. Any of these now begins the claim at once. Closing the page in those two seconds still loses the win, and the fight is fought again.

## Other corrections

- The inventory names the arch a Relic was given at, not the arch it is named for.
- Two lines of Vespera's, about the Wings and the Lantern, no longer claim which Keeper that Relic opened.
- Roland's reply to the Hymnal now says the thing on the throne wore the ring and that it was Ansel's cart he locked.
- The claim's title has a soft dark backing, so it reads over the belfry's bell (both wings).

## Checked

- Full verifier: exit 0, with `tools/pride-routes.mjs` new in it: the altar, the claim from nine endings, the Hymnal, the forging, the two beats and two feathers, and the second boss in one story run from the altar to home (148 s).
- Not checked: frame time in the browser; feel in a person's hands. Her claim uses the shared claim sound and the Wing-Blades share the Oathblade's: sounds are 4.5f.

## Critics

Two rounds on the look and one on the rules, each independent.

1. **Round 1** (look): one Must, her dead body hanging 5 px off the floor with beads of ring round her head. Fixed. Also redrawn: the Remembrance (it was a plain music note in a circle), the sigil, the feathers, the altar's staple and the Hymnal.
2. **Rules:** one Must, the R fault above. Fixed and proved.
3. **Round 2** (look): one Must, the blades read as a bill and a tail. They are now held from visible hands, the second blade raised behind. Also fixed: the spike, the shard's glow on the anvil, the feathers, the ring's last pieces and the bell's broken lip. **No critic has seen these last fixes.**

Left as they are, because the owner approved them with the Wrath wing: the ritual's beam, the dotted seam on the saint's face, the hammer's flash, and a chain that ties the lock to the altar.
