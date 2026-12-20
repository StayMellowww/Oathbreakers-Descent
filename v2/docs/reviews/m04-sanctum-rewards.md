# Review: the Ruby Sanctum's altar, claim, Confession and forging (4.9e, 2026-12-19)

Step 4.9e of [M4-BUILD](../design/M4-BUILD.md). It follows the approved patterns of the Gardens ([4.8e](m04-gardens-rewards.md)), the earlier wings and the Wrath wing ([altar](m03-altar.md), [forge](m03-forge.md)). Only what differs is recorded here. The pictures are in `docs/reviews/m04/sanctum/rewards/`.

**The owner approved 4.9e (2026-12-19), the changes to approved looks and weapons included.**

## What was built

**The altar.**
- It stands on the bridge in the East Walk (x 512, feet 288), beside Lust's arch. It is carved with a heart. Any Relic opens any arch.
- The bridge's balustrade now starts east of it (x 534, was 510).

**The claim.**
- Ignis's Lust is unwound from her robe as red thread and drawn across the hall into the Vessel. Her robe goes from red to ash as it leaves.
- Her Remembrance, the Wick End, is the last candle in her hands. It leaves them only once every candle on her head is out; its flame gutters first, and her hands are empty after.
- Then the Great Door, where her lock breaks. Afterwards she kneels spent, and the hall never seals again. **Spent, she is greyer than in 4.9d**, where nothing had yet been drawn out of her.

**The Confession.**
- Perrin's Last Watch (C7) is behind a carved saint at the raised end of the Votive Niche (x 490). It takes no Relics.
- The niche's barred window moved 10 px west and is 14 px narrower, and the flowers beside it are gone, to make room.

**The forging.**
- Cassian forges the Wick End into the Cinder-Thorn Scythe (V1's numbers, unchanged), or burns it for an Ember.
- It has a thorned haft and a crescent blade, hot along its inner edge.
- Its ring of fire burns three times. Each burn flares to the ring it hurts in, and the flames lie low between. After the third burn the dying flames stay to be seen for 12 ticks; they hurt nothing. Flames are drawn only over floor that is there and never inside a wall; the blow itself ignores both, as V1's does.

**Two faults in shared code, found here and fixed for every weapon:**
- **The game froze for good** when a technique or attack had a tick on which it strikes nothing while a foe in the room had its shield raised. This reached approved work: the Twin-Spear (4.8e) and the Wing-Blades (4.5e) could freeze it against the Brass Bailiff and the Glass Sentry, and the Twin-Spear in Ignis's Hush.
- **Upward strikes while facing left hit on the mirrored side of their picture.** They now hit where they are drawn. No damage or reach changed.

**Changed from approved looks:**
- Ignis keeps her colour from her fall until her claim drains it. In 4.9d she greyed within two seconds.
- Every Keeper's last line is shown 9 px lower, clear of the floor where the claim plays.
- At any altar, the ritual's beam now stops under a platform that hangs over it.

**Where things live.**
- Art: `src/game/lust-art.js`.
- Wiring: `altar-art.js`, `ignis-art.js` (`ignisBeats`, `lastWick`), `forge-art.js`, `vessel-rig.js` (`scytheStrike`), `greybox-art.js`, `armory.js` (the dying flames), `rooms.js`.

## Checked

**Every section of the full verifier passes on the final source.** (Run section by section in parallel on a frozen copy, with the source's hash checked before and after.) It now runs `tools/lust-routes.mjs`, which checks:
- **The altar:** as in the other wings, and that paying it does not pay Greed's altar in the same room.
- **The claim, from sixteen endings:** the Vessel on the floor, on both ledges, running for the door, close beside her and dying to the last blow; Ignis at either wall and in the middle of six moves; R in the story and in practice. The wick leaves her hands at tick 83 of 150 at the latest.
- **The Confession:** reached with no Relics, saved as it is found, read, and presented to Roland.
- **The forge:** only the Wick End is spent; Cassian's lines; the Ember gives Soul and no scythe.
- **The scythe:** the sweep (25) lands once, in front at each facing and overhead, and not past its reach or behind. The ring burns three times (7 each) on its own ticks and nothing past it is struck. High over the floor it lights nothing.
- **Every weapon against a raised shield:** 32 cases (eight weapons, two shielded foes, near and far, attack and technique, forward and up) without the game stopping, and every weapon's upward strike the same to the left as to the right.
- **What is drawn,** read off a recording batch: the thread joins her and the Vessel, the wick starts in her hands and in front of her, her robe goes to ash, the blade is in its blow on each tick at each facing and upward, the haft never covers the Vessel's eye, the fire fills its ring on each burn and never goes past it, stands on floor, climbs stairs with its ring and stays out of walls, she is ash and unlit when revisited, and the other five Keepers' claims are still painted. Scratch copies, each with one feature of this step broken, were run against the checks; every one that changed what is seen or struck now fails them.
- **One story run:** Lust's altar, the Sanctum, the live fight, the claim, the Door and home, with 43 checkpoints, 166.6 s and no Ward lost. This run holds Malakor and Ignis; all the bosses in one run waits for the wing review.

The Sanctum route itself now goes through her claim and the Door, then comes back to walk the hall past her spent. It also walks to the saint.

**Frame time** (Chrome, 600 frames, nothing else running):
- The fight has no frame of 25 ms or more (CPU p99 4.0 ms, GPU p99 4.3 ms).
- The claim has one, of 62 to 85 ms, about 62 ticks in (CPU p99 6.2 ms, GPU p99 5.2 ms). It is the one the other Keepers' claims have: it falls outside the game's own CPU time, as the Remembrance's title first appears. The title is the likely cause, but that is not confirmed, and it is not fixed here.

**Not checked:** how the scythe feels in a person's hands. Her claim uses the shared claim sound and the scythe the shared blade cue; sounds belong to 4.9f.

## Critics

Three rounds by one independent critic.

**Round 1** ([report](m04/sanctum/rewards/critic-1.md)) found two Musts, both fixed: the freeze against a raised shield, and the upward strike to the left. Its eight Shoulds are fixed. The main ones:
- the fire burning on air past a ledge and inside walls;
- the third burn seen for one tick only;
- the fire painted over the Vessel;
- her last line covering the claim;
- proofs that still passed with a feature broken.

Three of its four Coulds were taken.

**Round 2** ([report](m04/sanctum/rewards/critic-2.md)) found no Must. Its first Should came from a round 1 fix: up a stair, the ring all but vanished while it still hurt. Each column now finds its own step. Its other Should, two looks with no proof, and its three Coulds are fixed too.

**Round 3** ([report](m04/sanctum/rewards/critic-3.md)) found no Must and called it ready for the owner once its one small Should was fixed: on the Candle Tiers' thin stairs the far end of the ring burned inside the stone. It is fixed, with the roof limit it found unproved. After that fix, no flame is drawn inside stone in any of 56,406 rings tried across every room. **No critic has seen this last fix.**

**Left as it is (Could):** beside a wall the scythe's blade is drawn over the masonry. The blow passes through walls too, so the picture is honest.
