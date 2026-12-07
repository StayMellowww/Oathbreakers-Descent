# Milestone 3.3 · reference studies

The owner approved the batch on 2026-12-06 ("Approve $1.23"). Rates were rechecked before submitting: $0.0398 per Nano Banana Edit image, $0.005 per processed MP for FLUX.2 Flash Edit and $0.042 per second for Kling v2.5 Turbo, all unchanged from 2a.

## What was made

| Batch | Model | Count | Cost |
| --- | --- | --- | --- |
| Slag Warden, Malakor turnaround, Malakor tells (round 1) | Nano Banana Edit, from the owner's simplified Vessel for style and scale | 12 | $0.48 |
| Furnace Walk, Slag Stairs, Offering Floor, Cinder-Anvil | FLUX.2 Flash Edit, from the locked `descent-undercroft.png` | 12 | ≈ $0.12 |
| Malakor tells, round 2 (critic's corrected prompt) | Nano Banana Edit, from the picked turnaround | 4 | $0.16 |
| Brand Charge and Anvil Slam clips | Kling v2.5 Turbo, 5 s | 2 | $0.42 |
| **Total** | | 30 | **≈ $1.18** of the $1.23 approved |

The optional third clip (the slow turn) was skipped to stay inside the approval. Provenance: [round 1](m03/refs/round-1/record.json), [round 2 and clips](m03/refs/record-r2.json).

## Critic picks

An independent critic viewed every image ([full review with coordinates](m03/refs/critic-r1.md)).

| Subject | Locked as | Notes |
| --- | --- | --- |
| Slag Warden | `refs/locked/slag-warden.png` (`warden-c`) | Three clear beats. Use a flat toothed rake, not its reaper-like pick (owner override 2026-12-06: no rake; a spiked weight on a chain from a short haft); no amber on the armour; indigo iron and a rust apron so it never reads as a big Vessel. |
| Malakor turnaround | `refs/locked/malakor-turn.png` (`turn-b`) | The only true side profile, about 0.65 wide to tall. The sheet's scale to the Vessel is 1:4.4; the game is 1:6. |
| Malakor tells | `refs/locked/malakor-tells.png` (round 2 `r2-c`), pose guide only | Round 1 failed (design drift, halos, hero eyes, a charge at 70–75% height). Round 2 matches the turnaround but still shows three poses and a tall charge. Sweep and crouch from `r2-c`; the kneel from `r2-d` frame 3; the Brand Charge is drawn in code at 36 of 96 px. |
| Furnace Walk | `refs/locked/wrath-furnace-walk.png` (`b`) | Every chain hangs from a truss; amber only in furnace mouths and grates. |
| Slag Stairs | `refs/locked/wrath-slag-stairs.png` (`b`) | Chains end above glowing marks: the room's lesson. The Assayer's Loft, ladder and bell read. |
| Offering Floor | `refs/locked/wrath-offering-floor.png` (`a`) | Faceless chained husks; shrine left, sealed door right. |
| Cinder-Anvil | `refs/locked/wrath-cinder-anvil.png` (`c`) | The cleanest flat bridge, winch arms that carry their chains. |

All four rooms share faults the build must not copy: perspective floors (the game is side-on), grey stone and white fog where WORLD asks for indigo stone and copper haze, and particle flecks.

## Motion clips (my check against the critic's discard rule)

- **Anvil Slam ([clip](m03/refs/clips/anvil-slam.mp4), [frames](m03/refs/clips/anvil-slam-sheet.png)): use.** A crouch of about 1.3 s, a leap arc with the hammer overhead, an impact near 2.7 s with dust and a flash, then a bent-over tug to free the hammer. The visor stays a slit. Use it for weight and the shape of the arc; the numbers stay BOSSES' (32-tick tell, 40-tick leap, 50-tick recovery). The full-screen flash on impact is far too big for the game.
- **Brand Charge ([clip](m03/refs/clips/brand-charge.mp4), [frames](m03/refs/clips/brand-charge-sheet.png)): partial.** The opening (crouched, the brand sparking, a foot scraping) and the wall recoil at the end are usable. The run itself fails the rule: he charges upright with the brand thrust out, never bent low. The charge pose is built in code from BOSSES.

No generated pixels ship; these guide the code-drawn Warden, Malakor and rooms in 3.4–3.6.
