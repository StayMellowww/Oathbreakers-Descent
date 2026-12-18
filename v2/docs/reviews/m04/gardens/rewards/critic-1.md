# Critic 1: the Envy wing's rewards (4.8e), round 1

I am an independent critic and did not build this work. I viewed 26 of the 34 full frames in `round-1/`, whole or as enlarged crops, and four more only in the two zoom sheets. I compared the altar, saint and weapon with the Cloister's round 4. I also ran short node scripts that import the real modules and record what they draw.

Grades: **Must** blocks approval, **Should** is to fix this round, **Could** is optional.

## Must

1. **The last glass is painted over the claim, so the main beat is not seen** (envy-claim-sin; `quarry-art.js:709` and `:722`).
   - `drawClaim` runs at line 709. `paintPlayer`, which draws Syrinx and her `endScene` pane, runs at line 722. The renderer paints in order and has no depth test, so `z: 0.14` does not put the slivers in front of the pane.
   - Recorded from one full `paintGreybox` frame at claim age 60: the Remembrance is rects 15546 to 15864 and the pane is rects 16016 to 16224. The pane covers it.
   - At age 44 about 78 sliver and glint rects fall on the pane. In envy-claim-sin none can be seen there: green shows between her mask and the pane, then again only on the far side. The pane's interior differs from envy-claim-kneel by at most 11 of 255.
   - What the player sees: slivers vanish behind the pane's edge, the glints on the glass never show, and the Back of the Glass slides out from behind the pane instead of rising out of it.
   - Fix: for wing 5, draw the claim after the actors and before the Vessel (or have `drawSyrinx` call it straight after `endScene`). Other wings can keep their order. Add captures at about claim 62 and 74, when the Remembrance is on the pane.

## Should

2. **The planted shadow bobs when the Vessel walks on stairs** (`greybox-art.js`, `paintPlayer` and `paintEchoes`).
   - `paintEchoes` is called inside `paintVessel`, whose `rect` is shifted by the live Vessel's stair smoothing (and the lift's `rideOffset`). The shadow takes that shift every frame.
   - Measured in east-walk from (126, 224), walking on after the thrust: the shadow spear's top goes 217, 218, 211, 212, 214, 215, 216, 217, 217, 218, 211 and so on. That is a 7 px jump, while its hit shape stays still.
   - Fix: draw echoes with the unshifted `rect`, and store the shift that applied on the cast frame in the cached body.

3. **The shadow's spear pops in whole, so three spears show at once** (spear-draw; `envy-art.js`, `shadowEcho`).
   - The body is dithered in by `come`, but the spear is not. Only its edge glow scales, so at age 7 (`come` 0.14) the full black spear is already there.
   - In spear-draw the ash spear, its lower shadow and the planted shadow's spear overlap, and the weapon reads as a tangle.
   - Fix: gate the spear's cells by the same `hash < come` test, or start `come` after the hand's effect ends (strike frame 8). Also drop the lower lane as the spear is drawn back, so it seems to become the planted shadow.

4. **The shadow's strike reads as a dashed outline, weaker than its wait** (spear-shadow-strike, spear-technique).
   - The shaft's inside is as dark as the wall. The broken edge plus two broken speed lines give four rows of dashes, and the blade loses its leaf shape. This is the damaging moment.
   - Fix: make the edge whole while it strikes (ages 22 to 24), fill the blade with a pale steel tone for two ticks, and keep only one speed line.

5. **Her dulling barely shows, and her image in the glass does not dull at all** (envy-claim-kneel against envy-claim-late, and envy-spent).
   - The area around her drops only from about (37, 38, 68) to (33, 34, 59) mean RGB. `drawSyrinx` halves the effect (`gone: 0.5 * ...`).
   - `endScene` draws the reflection with no `gone` value, so it stays bright blue beside her. The design says the glass shows only her, so the two should match.
   - Fix: raise the factor to about 0.8 and pass the same value to the reflection's `emit`.

6. **She dulls before her Envy leaves her when she is struck down in the air** (`practice.js:322`).
   - `drained` runs from claim age 0. With her struck down at (580, 200) as the Vessel dies, the Sin does not start until age 62, when `drained` is already about 0.41.
   - Fix: for Syrinx, take the dulling from `claimBeats(...).sin` rather than from the claim's whole length.

7. **`claimBeats` returns infinities while she falls, and 90 slivers are drawn at NaN** (`altar-art.js`, `claimBeats` and `drawClaim`).
   - `glassStood` is `-Infinity`, so `start` is `Infinity - Infinity`. `u` is NaN and passes the `u < 0 || u > 1` test.
   - Counted: 34 frames and 3,060 bad rects from (580, 200); 25 frames and 2,250 from (400, 210). The closure in `paintGreybox` happens to drop them, so nothing shows today. Item 1's fix must not lose that filter.
   - Fix: return from the sliver loop unless `Number.isFinite(s0)`.

8. **The new drawings have no proof in `tools/envy-routes.mjs`.**
   - Nothing there paints. Item 1, item 2 and item 7 all pass it. Deleting `drawClaim`'s wing 5 branch, `shadowEcho` or `spearStrike` would also pass. `hubArt` paints the rooms only, with no claim, forging or echo.
   - The check that the last glass stands before the Remembrance leaves it is true by construction. `link[0]` is computed from `glassStood`, so it cannot fail on that point. Only the time limit after it tests anything.
   - `spear()` thrusts to the right on flat floor only. Most of what it proves (cast place, 21 ticks, softer hit) was in `armory.js` and `player.js` before this step.
   - Fix: run `paintGreybox` with a recording batch through the claims, a forging and a thrust. Assert that every `rect` passed to `drawClaim` is finite, that the Remembrance is painted after the pane, and that a planted shadow's drawn place does not move on stairs. Add left-facing and upward thrusts, each with a target that is hit and one out of line that is not.

## Could

9. **The upward spear's butt goes into the floor.** On the ground, `spearStrike` draws down to 3 or 4 px below the feet on frame 1 and frames 5 to 8. Clip `y` at -1 when grounded, as the level thrust already stays at -1.
10. **The ash shaft crosses the Vessel's eye** (spear-thrust, spear-draw, spear-air). The eye is cut to a hook shape. Skip shaft cells over the eye, or lower the upper lane by 1 px; the hit lanes allow it.
11. **The altar's lit sigil reads as a ring with a square in it, not an eye** (envy-altar-paid). The arch's keystone just above it is a clear almond eye. Use an almond, wider than it is tall, with pointed corners. The Door's 7 by 7 glyph has the same round shape, so this is a matter of taste.
12. **The scratched face is faint in the claim at game size** (envy-claim-glass). The shard reads well as broken glass, but the face is dark on mid-blue and looks like a tag or mask. Lighten the `aloft` body slightly. In envy-forge-lay the face reads clearly.
13. **At the claim's end the Remembrance dips below the floor line.** Its drawing reaches y 315 against a floor of 312, and two blue pixels show in envy-claim-late. End it 4 px higher.
14. **Off the anvil, the shadow spear's shaft is two dashed lines** (envy-forge-rise). Use fewer gaps in its edge there.

## What holds up

- **Drawing against hit shapes.** The level thrust's full reach is drawn to x 40 plus the flash, against hit capsules that end at 40 with radius 2.7. The shadow is drawn from -1 to 41 and 5 px either side, against a capsule of 40 with radius 4. Left-facing and upward cases mirror correctly, and the shadow is drawn striking on every tick it can hit (22 to 24).
- **Several shadows.** With constant attacks and techniques, at most two were alive at once. The busiest frame was about 16,700 rects against 16,000 with none, or 4 per cent more.
- **Claim near walls.** With her at x 60 and x 200, and with the Vessel close behind her (426 against 400), she faces the side with room and the points stay inside the hall.
- **The altar.** The arch is not hidden by a door, the chains cover the opening, and the lantern post's new place is clear of the altar. The cold sigil is dim, which matches the approved altars.
- **The saint.** It matches the Cloister's. The cracked mirror reads well at the west end and clears the saint.
- **Text.** Her last line, the altar, Cassian, Roland and the Confession use no quotation marks, and the plot is plain. The item text matches the drawn face and its changing mouth.

## Not checked

- I did not run `verify-rooms.mjs`, `envy-routes.mjs`, a browser, or any new capture. I read the route file and judged it by reading.
- I did not measure frame time, because the verifier was running. The rect counts above are not times.
- No capture shows a left-facing thrust, a thrust against a wall or at a ledge, two shadows at once, or a claim from the air. I checked left-facing bounds, shadow counts and the air claim by script only, and did not check the look of a thrust against a wall or at a ledge.
- I saw envy-altar-rite-hang, envy-altar-rite-chains, envy-forge-blow and envy-spent only in the zoom sheets, and did not view envy-lock-snap, envy-lock-broken, envy-saint-draw or envy-forge-menu.
- The claim with the Vessel standing in front of the pane.
- Sound and feel in the hand.
