# Critic round 2: Lust's altar, Ignis's claim, Perrin's Confession and the Cinder-Thorn Scythe (4.9e)

**Verdict: no open Must. Fix S1 below, then it is ready for the owner.** S1 is a fault brought in by round 1's fix for the ring of fire.

All 39 round 2 captures were viewed at 1x, and the main parts enlarged. Both round 1 Musts were retested. Twenty-three more captures were taken in a scratch copy with the production renderer. Nothing in the repo was changed except this report.

## Must

None.

## Should

**S1. Uphill on a stair the ring of fire all but disappears, and still hurts.**
- **Cause:** `groundUnder` (`armory.js`) calls a column "wall" if it is solid 12 px above the ring's floor. A stair climbs more than that across the ring, so its upper steps count as masonry and no flame is drawn there.
- **In the picture:** in the West Walk, a Vessel at x 700 facing up the stair shows a strip of fire about 8 px wide in front of it and nothing beyond.
- **In play:** a 12 x 16 foe standing 38 px uphill was tried from 20 places on two stairs, the West Walk's and the Votive Aisle's. It is struck from all 20. From 9 of them no flame is drawn on it at all (West Walk x 680 and 720-800, Votive Aisle x 180-220).
- In round 1 the arch was drawn there, over the stone.
- **Fix:** look upward from the ring's floor for each column's own surface, and call it a wall only if it is solid to the top of the ring. Tried in a scratch copy: none of the 20 places is left without flame, and every check in `lust-routes.mjs` still passes, the story run included. Add a stair facing uphill to `drawn()`, which now tries only a ledge and a wall.

**S2. Two of round 1's fixes have no proof.** Each was undone alone in a scratch copy, and all the checks still passed:
- the fire painted in front of the Vessel again (round 1's S3);
- the threads passing through the floor again (round 1's S5).

Compare the paint order of the ring and the Vessel, and check that no thread is drawn at or below the floor.

## Could

- **C1. Smaller fixes also have no proof:** the wick growing as it leaves her, the beam stopping under the platform, the floor sparks, and the burning trail behind the blade. These are looks, and the captures show them.
- **C2. The ring past a ledge ends in a flat cut.** At the Heart-Forge's west ledge the outer half of the arch hangs over the drop and stops in a level edge about 8 px above the ledge's height. It no longer stands on air, and its blow does reach there. Letting those flames thin out would look less sliced.
- **C3. Flames can still enter masonry under a low ceiling or beside an overhang,** because each column is tested at one height. This was found in 13 of 514 sampled placements, seven of them at the top of one room (`shaft-floor`). S1's fix does not cover it.

## Round 1's findings, checked

| Finding | Result |
| --- | --- |
| M1 the freeze | **Fixed.** `shields()` passes with all eight weapons. Removing either guard makes it fail, so the proof is real. The Wing-Blades' plain attack was a true further case of it |
| M2 upward to the left | **Fixed.** Blade and blow agree on every tick at both facings, and two captures facing left show it. Removing the mirror fails two proofs |
| S1 ring on air and in walls | Fixed at the ledge and the wall; wrong on stairs (S1 above) |
| S2 third burn | **Fixed.** The arch is seen for its five ticks |
| S3 fire over the Vessel | **Fixed.** The body and eye are clear. No proof (S2 above) |
| S4 the caption | **Fixed.** It starts below the floor line. The other five Keepers' last lines were captured too: all are whole and clear of the floor |
| S5 threads through the floor | **Fixed.** They run along it. No proof (S2 above) |
| S6 the wick's jump | **Fixed.** Captured at six ticks: it grows from the size she held |
| S7 the proofs | **Fixed.** Every row of the round 1 table now fails when broken |
| S8 the air capture | **Fixed.** The Vessel is clearly off the floor |
| C1, C2, C3 | Done. The beam stops under the platform, there is bare wall beside the saint, and sparks run along the floor |

## Shared changes

- **Upward strikes now mirror for every weapon.** This brings the blow into line with a picture that was already mirrored. It does change approved weapons slightly when they strike up and to the left, so it should be recorded. The reach is the same, on the other side.
- **The beam change** was checked at the other five altars (Wrath, Pride, Sloth, Greed and Envy). None is cut wrongly.
- **Reward checks:** Pride, Greed, Sloth, Envy and Lust all pass in the scratch copy, story runs included.
- **The two fights that use the same code:** all of the Syrinx checks (4.8d) and the Ignis checks (4.9d) pass in the scratch copy, her reflections and the bells included.

## Good, and to be kept

- The claim, now that it can be seen whole: the thread, the guttering flame, the wick growing out of her hands, the ash.
- The fire behind the Vessel. The ring reads better and the hood stays clear.
- The proofs, which now compare the blade with its blow tick by tick and test fixed angles and damage.
- Everything listed under Good in round 1 still holds. The text is unchanged and plain, and nothing sexual was found.

## Not judged

Sound, the feel of the scythe in a person's hands, frame time, slower hardware, and the full verifier.
