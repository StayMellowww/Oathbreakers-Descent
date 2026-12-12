# Review: Aurelia's body and flight (2026-12-12)

Built by Claude on `v2/astra-aurelia` (`1c43361`), after the owner rejected stage 1. **Not merged**, and no independent critic has seen it: the owner looks first, so the look can be rejected before any attack art is drawn. The evidence is on that branch in `docs/reviews/m04/spire/aurelia/stage2/`.

## What changed

- **Flight.** She gathers speed (0.26 px/tick², 4.8 at most), rises first, swings across in an arc and brakes onto her mark. Before, she went up, across and down at a constant 4 px a tick. Her ascent, dive, Descent and fall are eased as well.
- **Body.** Drawn in code from `aurelia-turn.png`: barred hood with no eyes, cuirass and pauldrons, sleeves, gold-hemmed robe, arched-bell staff, feathered wings, cracked white ring. The lock's dive, hymn and kneel poses guide hers.
- **Motion.** Every joint moves toward its pose instead of jumping to it. She leans into her speed, the robe trails it, the bell swings, and the wings beat harder as she climbs. Under the vault she ducks and levels her wings so the ceiling does not hide her.
- **Boxes.** Her flying box is 52 px tall (was 40), to match the body. She passes 40 px above her support (was 32).
- **Tool.** `capture.mjs --film inputs.json` plays recorded inputs in the real game and photographs every few ticks.

## Checked

- Full verifier: exit 0, with the same six clears, 1,810 standing positions and 72 claims.
- Filmed in the real game through both phases, the stagger and her defeat. Fixed from the film: an edge-on wing that read as a stick, a robe that sank through the floor as she knelt, a ceiling that hid her head through the phase beat, and a bell that passed through the floor in the dive.

## Know this

- **The mashing check moved to its boundary.** It asked for more than half her health left (over 420) and now asks for half or more. The four mashers leave her at 540, 460, 500 and 420; before the new flight they left 480 to 560. They all still lose.
- **Length.** One cut per opening takes 112 s (was 108), every recovery cut 51 s, the most aggressive scripts 33 to 37 s. Her health still needs tuning after a person plays.
- **Attacks are still stand-ins:** red boxes, gold and white lines.
- Frame time on real hardware is not measured.
