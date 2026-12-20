# Critic round 1: Lust's altar, Ignis's claim, Perrin's Confession and the Cinder-Thorn Scythe (4.9e)

**Verdict: not ready.** Two Musts. All 39 captures were viewed at 1x, and the main parts enlarged. Code was run and broken only in a scratch copy. Five extra captures were taken there with the production renderer, because the round's set does not show those cases.

## Must

**M1. The ring of fire freezes the game for good in any room with a raised shield.**
- **Where:** `player.js:269` passes the effect's shape to `hitsBox` without checking it. `moveTechnique` returns null for `fireRing` between burns and for `wither` and `cinders` (`armory.js:144-151`), and `physics.js:115` then reads `null.kind`.
- **Reproduce:** story save with the Scythe in slot II. Enter the Counting Hall by door 1, stand still at x 52 and use the technique. The Brass Bailiff is 490 px away with its shield toward the Vessel. `game.step` throws "Cannot read properties of null (reading 'kind')" on 592 of the next 600 ticks. `main.js` asks for the next frame before it steps, so the picture stays frozen and never recovers. The Glass Sentry (Pale Terrace) does the same.
- **Why it never ends:** the throw comes before expired effects are cleared, so they are never removed.
- **The Twin-Spear (4.8e, approved) has the same fault, on a plain attack as well.** Its planted shadow returns null until tick 22. It also reaches Ignis's own fight, because her shield is up as the Hush falls (`ignis.js:312`): with her set to phase two and the spear swung every 30 ticks, the game froze at the first Hush. That code is not part of this step, but the same fix cures it.
- **Fix:** skip a null shape in `player.js:269`, or return false for one in `hitsBox`. With the second, all eight cases tried (two weapons, attack and technique, two shielded foes) ran clean. Add a proof: every weapon's attack and technique, in a room with a shield raised, near and far.

**M2. Swung upward while facing left, the scythe is drawn on the opposite side from its blow.**
- **Where:** `weapons.js:7` never mirrors an upward strike, while `drawVesselEffects` mirrors the picture by facing.
- **Evidence**, in degrees, with 0 right, -90 up and ±180 left:

| Upward, facing left | It hits | The blade is drawn |
| --- | --- | --- |
| Active tick 1 | -180 to 175 | -16 to 28 |
| Active tick 2 | -170 to -150 | -30 to 15 |
| Active tick 6 | -70 to -50 | -133 to 1 |
| Active tick 7 | -45 to -20 | -159 to -25 |

- **In play:** a small foe 34 px to the left and 11 px up is struck on the first active tick, while the blade is down at the Vessel's right. The same foe on the right is struck on the last one, when the blade is at the left.
- Facing right, the picture and the blow agree.
- The rule is older than this step, but this arc is the widest and least even, so the fault is plain here.
- **The proof misses it:** `drawn()` tries upward only with face 1 (`lust-routes.mjs`, the `["up", 1, true]` case), though the verifier's line claims every facing.
- **Fix:** mirror the hit shape by facing for upward strikes, then recheck the other weapons; or draw this one unmirrored. Test up at both facings, tick by tick.

## Should

**S1. The ring burns in the air and inside walls.**
- On the Heart-Forge's west ledge (ends at x 88), a Vessel at x 60 lights a ring from about x 57 to 111. Its whole right foot stands on nothing.
- At x 600 against the east wall, its centre is at x 624, inside the wall, and half the arch is painted over the masonry.
- **Fix:** draw flames only over floor that is there and outside solid tiles. Decide whether the hit shape is cut the same way. Until then the picture matches the hit shape, so this is a fault of support, not of honesty.

**S2. The third burn is hardly seen.** Burns one and two show the full arch for five ticks. `fireRing` draws the arch only while `t < 26`, and the third burn is on tick 25, so it shows for one tick (1/60 s). The third blow seems to come from low embers.
- **Fix:** let the arch finish its five ticks under `cinders`. Check ages 25 to 29 in the proof.

**S3. The fire is painted over the Vessel.** In `scythe-ring` and `scythe-ring-again` (about x 176-190, y 282-312) it covers the front half of the body and most of the eye, three times a cast.
- **Fix:** paint the near side behind the Vessel, or keep the flames off the hood.

**S4. Her last line covers the claim.** The caption's dark band starts at about y 304 and the floor is at 312. It hides the lower half of the Vessel, her lap and bowls, and the lower threads in every claim capture. Syrinx's one-line caption starts below her floor (`envy-claim-sin`).
- About 18% of all thread pixels lie at or below y 304 with the Vessel at x 230.
- **Fix:** drop the caption as the thread starts, or move it clear of the floor.

**S5. Two threads pass through the floor.** Strands 6 and 8 sag up to 3 and 7 px below y 312 in the same setting. The caption hides it now; S4's fix would show it.
- **Fix:** clamp `redThread` to the floor.

**S6. The wick jumps in size as it leaves her.** In her hands it is 3 x 4 px (`lust-claim-thread`, x 408, y 297). On the next beat it is a stub about 9 x 11 px with a thick outline (`lust-claim-lift`, x 397, y 298). It reads as a second candle appearing in front of her, not the one she held.
- **Fix:** put the stub in her hands as the claim begins, or grow it over its first 10 to 12 ticks.

**S7. The proofs pass with these features broken.** Each was broken alone in a scratch copy, and `altar`, `claims`, `confession`, `forge`, `scythe` and `drawn` all still passed.

| Broken | What should catch it |
| --- | --- |
| The ring's bare middle filled in (`inner: 0`), or widened to 14 | `scythe()`'s comment says never in its bare middle, but nothing tests a foe there |
| The sweep drawn three ticks late | Compare blade and blow on each tick |
| The haft not drawn at all | Count haft cells |
| The haft drawn over the eye | The comment in `drawn()` says the eye is never covered, but nothing checks it |
| The sweep cut short to -70, or ended at 0 degrees | Fixed angles, not only those read back from `WEAPONS` |
| The scythe's dead middle widened from 6 to 22 | A foe close in |
| Ring damage ten times too high | Expected numbers for the cut (25) and burn (7) |
| Spent Ignis still red, or still holding a lit wick | Read the spent picture, not only the `cold` flag |
| The wick's light never going out | Check `ignisLights` through the claim |
| The last flames (`cinders`) or the withered pinch never drawn | Check that each is painted |
| The arch held up between burns | The low point is sampled only at 9-11 and 21-22 |

The proofs did catch the claim painted under her, the claim painted twice, the altar off its floor and the saint off its floor.

**S8. `scythe-air` does not show the air.** The Vessel is staged at feet 280 and has landed by tick 14. The picture matches `scythe-low`, with the feet on the floor.
- **Fix:** stage it from about feet 200. Taken that way, the airborne sweep is drawn well.

## Could

- **C1. The ritual's beam crosses the hanging platform.** In `lust-altar-rite-drive` it runs up in front of the platform's right end and stops in blunt prongs just above it (about x 298-307, y 140-168). Stop it at the platform's underside, or paint it behind.
- **C2. The niche's window and saint touch.** The window's sill ends at x 464 and the saint's frame starts at about 465 (`lust-saint-shut`). Four to six px of bare wall would separate them.
- **C3. The grounded sweep stops early.** The blade is on the floor by the fifth of seven active ticks and waits there, while the blow goes on below the haft. A low foe close in can be struck after the blade has stopped. A few sparks along the floor would cover it.
- **C4. The blade passes into walls.** Beside a wall it is drawn over the masonry. The blow ignores walls too, so the picture is honest.

## Good, and to be kept

- **The altar.** It stands squarely on the bridge, 36 px from its arch as Greed's is. The cut in the railing is clean, the heart matches the keystone, and the cold, lit and paid states are distinct. Greed's altar is not paid by it.
- **The story of the claim.** The thread drawn out of her robe is the clearest Sin of the wings so far. The flame guttering, the empty hands and the robe going to ash follow in the right order, and the candles are always out first.
- **The wick's path** clears the bells' chains.
- **The scythe's shape.** It reads as a scythe at 1x in the hand and off the anvil: crescent blade, ember inner edge, thorned haft. Forward at both facings, on the ground and in the air, the blade is where the blow is on every tick.
- **The ring's first two burns** match their hurt ring in size and timing.
- **The saint's end** is uncluttered. The flowers are gone, and the open face, the page and the empty niche all read.
- **The text** is plain, has no quotation marks, and agrees with `narrative.js`: Ignis heard his true voice and put out her own eyes; Perrin went down with her; Roland put out the lamp.
- **Nothing sexual** was found in the pictures or the text.

## Regressions checked

- In the scratch copy, the Envy, Greed and Sloth reward checks, all of the 4.9d Ignis checks and the Lust story run pass. All five other Keepers' claims are still painted.
- The cinders effect does not block the next cast and does not cross into another room. Its one fault is M1.
- Ignis now keeps her colour from her fall until the claim, where 4.9d greyed her in the first two seconds. This suits the story, but it is a change to an approved look and should be recorded.

## Not judged

- Sound, the feel of the scythe in a person's hands, frame time, and slower hardware.
- The full verifier, which was being run separately.
