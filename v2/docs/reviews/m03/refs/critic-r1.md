# Milestone 3 reference studies: critic review, round 1

Reviewer: independent critic, 2026-12-06. I checked each image against BOSSES §5, the WORLD rows for the Iron Cinder-Quarry, the lock notes in `refs/locked/README.md` and the hero authority `refs/owner-concepts/vessel-simplified.png`. Coordinates are pixels in the 1344×768 candidate images.

## Picks

| Subject | Lock | Why it wins |
| --- | --- | --- |
| Slag Warden | **warden-c** | The only sheet with three clearly different silhouettes: guard stance, overhead wind-up, then a sweep that runs along the floor line. It shows the low sweep the room teaches. |
| Malakor turnaround | **malakor-turn-b** | The only sheet with a true side profile. Its build (about 0.65 wide to tall) matches the 64×96 target. The chain, hammer and tabard stay the same in all three views. |
| Malakor tells | **none, regenerate** (fallback: tells-b as a pose guide only) | No sheet matches the turnaround's design. None gets the charge near a third of standing height. Three of the four borrow hero features (see the flags below). |
| Furnace Walk | **furnace-walk-b** | Every chain hangs from a visible riveted truss. The amber sits only in the furnace mouths and the grates. Its nave depth is the clearest of the three. |
| Slag Stairs | **slag-stairs-b** | The room's lesson reads best here: the chains end above glowing ring marks on the stone. The chains hang from looped timber beams, and the Assayer's Loft with its ladder and bell is clear. |
| Offering Floor | **offering-floor-a** | Faceless hooded husks (no human skulls). Their chains run to rings on the wall. It has no signature, and the room reads in order: rest shrine on the left, sealed door on the right. |
| Cinder-Anvil | **cinder-anvil-c** | The cleanest one-screen flat bridge, with the fewest molten falls. The winch arms visibly carry their chains, and its stepped real-stone frame is the closest match to the locked Undercroft frame. |

### Halos and hero features (flags)

- **malakor-turn-c:** a halo on Malakor in the front and back views (around x 665, y 150 and x 1110, y 150). It is disqualified.
- **malakor-tells-a:** a halo on Malakor in frames 2 and 4 (around x 540, y 235 and x 1170, y 265), plus lavender eyes. It is disqualified.
- **malakor-tells-b and tells-c:** a single pale lavender-white eye in a black hood (tells-b around x 545, y 290; tells-c around x 605, y 345). That is the hero's face scaled up. It must not be copied.
- **Hero stand-ins:** warden-c, turn-a, turn-b, turn-c and turn-d use a haloed hero, which is correct, because it is the hero. In turn-a, turn-b and turn-c the stand-in has amber eyes, and the warden-a, b and d stand-ins also have amber eyes. The hero's eye is a lavender dot, so do not use those stand-ins for colour.
- **Signatures and text:** slag-stairs-c (around x 1290, y 745) and offering-floor-b (around x 1170, y 735). Neither is picked.

## Lock notes

### Slag Warden: warden-c

Keep:
- The squat hooded guard with a barred cage-helm under the hood.
- The leather apron over plate.
- The three-beat read: rest (x 190), wind-up overhead (x 660) and floor sweep (x 1100). The last one leaves an amber slag smear on the floor line at y 600–625.
- The tool kept low and level during the sweep.

Do not copy:
- **The weapon.** It is a pick or scythe blade (x 820–900, y 220–360), which reads as a reaper. The brief says slag-rake: take the flat toothed rake head from warden-a (around x 440–510, y 400–480), tines down.
- **The amber on the armour.** There is amber trim at the shoulders and belt (around x 110, y 440; x 1000, y 400; x 600, y 470). Amber belongs only in the slag and the eye-slits behind the cage bars. Make the trim dull iron.
- **The hood colour.** It is the same purple-black as the hero's. Push the Warden toward indigo iron and a rust-brown apron so it never reads as a big Vessel. The cage bars over the face must stay visible at game scale: at least two dark vertical bars across a lit slit. That is what separates it from the hero's single eye.
- **Not like the False Knight:** no round shell body and no mace.

### Malakor turnaround: malakor-turn-b

Keep:
- The pointed executioner hood with a horizontal amber visor slit.
- Riveted pauldrons, a dark oxblood tattered tabard and a long-shafted square hammer.
- A chain hanging from the left hand and dragging on the floor in every view.
- The brand runes on the chest (x 600–720, y 430–450), as a seed for the phase-two glow.
- The back view, which shows the tabard as a cape.

Do not copy:
- **The side-view hammer** passes through the torso (x 80–420, y 425–535) with no clear grip. Show it held in one fist, head down at his side.
- **The amber chevron butts** on the hammer shafts (x 410, y 480; x 885, y 480; x 1020, y 480) have no meaning. Make the brand one clear object: a short branding iron with a glowing head, worn at the hip and lowered for the charge.
- **The scale is off.** The hero stand-in is about 1:4.4 of Malakor. The game is 16 px to 96 px, or 1:6.
- **Nothing hero-like on the face:** keep the slit wide and amber, never a dot. No halo-like spikes on the hood point.
- **Not like the Traitor Lord or False Knight:** keep the upright, square, heavy-booted human stance. No mantis limbs, no round shell.

### Malakor tells: none, regenerate

The faults, across all four candidates:
- **The design drifts from the turnaround.** The tells drop the pointed hood and the tabard, and make him a round armoured hulk. Tells-d in particular reads close to the False Knight.
- **The charge is too tall.** It sits at about 70–75% of standing height (tells-b frame 3 is about 150 of 200 px; tells-c about 140 of 200). The design needs 36/96, about 38%.
- **The charge and kneel look the same.** Tells-b and tells-c frames 3 and 4 have nearly the same silhouette: a low body with a horizontal prop.
- **The slam crouch is not a crouch.** In tells-b and tells-c the knees are straight and the hammer is held overhead.
- **The faces and pose count are wrong.** The hero-face eyes and halos are flagged above. Tells-d has only three poses.

Prompt correction for round 2:
- Feed malakor-turn-b's side view as the image reference. Ask for four side-view poses, facing right, the same character in each.
- Keep the pointed hood, the amber visor slit (never a dot), the oxblood tabard, the square hammer and the chain, plus a separate short branding iron.
- **(1) Chain-Sweep rear-back:** torso twisted away, the chain arm drawn far back, the chain trailing behind him on the floor and glowing white.
- **(2) Anvil Slam crouch:** knees deeply bent, hips low, the hammer cocked over the back shoulder.
- **(3) Brand Charge:** bent double, head and helm forward at waist height. The whole figure is no taller than 38% of standing height. The brand is thrust forward, the hammer slung on the back.
- **(4) Kneel:** one knee down, the other foot planted, the head bowed forward, the hammer laid flat on the floor in front. Nothing in his hands.
- Constraints: no halo, no lavender, no single eye dot, no white eye pixels. Flat dark background. Include an 8×16-ratio hero stand-in at 1:6 scale.

If no regeneration happens, use tells-b for pose only:
- Frame 1's chain arc and frame 2's overhead hammer read well.
- Frame 2 needs knee bend; take the stance depth from tells-d frame 2.
- Frame 3 must be halved in height.
- Frame 4 needs one knee down and a bowed head, so it no longer reads as a second charge.
- Do not take the body or face from any of the tells sheets.

### Furnace Walk: furnace-walk-b

Keep:
- Riveted iron columns.
- Gothic furnace arches along both walls (x 160–230 and x 1120–1200, y 340–500) as the only big amber sources.
- Truss beams carrying every lantern chain.
- The far nave fading into haze.
- The slag cart as a prop of the room.

Do not copy:
- **The perspective.** The deck is in perspective and the railings recede (x 540–1260, y 480–520). The build is side-on: the floor is a flat strip, and the cart runs on a rail in the play plane.
- **The palette.** It is neutral grey stone with white smoke bands (y 230–300). Use indigo quarry stone and a copper haze, per WORLD.
- **The diagonal chain and hook** (x 890–950, y 280–355) does not hang plumb. Every chain hangs straight down unless something is pulling it.
- **The falling grey flecks** (x 560–800, y 280–420) are dotted noise.
- The rendering is painterly, not pixel art: use it as a value and composition guide only.

### Slag Stairs: slag-stairs-b

Keep:
- Drip chains hung from looped beams, ending above glowing ring marks on the landings (x 380, y 415; x 500, y 520; x 770, y 585). That is the phase-two rain in miniature.
- The Assayer's Loft on a bracketed platform with a ladder (x 920–1150, y 140–580) and a bell.
- The dark rock frame.

Do not copy:
- **The stair layout.** The central stair recedes straight into depth (x 560–740, y 160–660). The descent has to read side-on: re-lay it as left-right switchback flights, as in slag-stairs-c's left flight (x 220–600, y 390–620).
- **Orange rim light on bare rock** (left wall x 60–170, y 100–560; x 400–420, y 240–330). Amber goes only in the slag, the drips and the loft lamp.
- **The white fog bands.** Use copper haze, and indigo stone instead of blue-grey.
- **Wood:** the hut's warm timber is fine, but keep it small and dim, so the drips stay the brightest thing.

### Offering Floor: offering-floor-a

Keep:
- The rest shrine with a candle on the left (x 180–330, y 360–600).
- The iron-banded double door on the right, with the arena's amber seam showing through (x 965, y 240–545). That is the only strong light.
- Chains running from visible wall rings (x 1155, y 355; x 1210, y 375) to the husks.
- The heavy squared masonry.

Do not copy:
- **The husks have adult human proportions** and sit upright like mourners (x 650–1220, y 450–620), which breaks the no-people rule. Draw them as broken, earlier Vessels at hero proportions (chibi, 8×16): collapsed, hoods torn, with no faces, no skulls and no halos, so they read as empty shells rather than people.
- **The red stool cushion** (x 290–360, y 575–590) is off-palette.
- **The perspective floor and the white fog band** (y 200–270). Use a flat floor strip, indigo stone and a low copper haze.

### Cinder-Anvil: cinder-anvil-c

Keep:
- A flat bridge that fills one screen, with the molten pit below it.
- Two winch towers framing the sides, with their arms carrying chains (x 280, y 170–500; x 1055, y 170–500).
- Cracks in the bridge glowing from below.
- The stepped real-stone frame at the edges.
- The vault ribs overhead.

Do not copy:
- **The ceiling chains hang from the frame top** (x 455, 555, 600, 735, 775, 885; y 0). Anchor each one to a visible vault rib or a cross-beam.
- **The winches are open lattice towers** (x 130–250 and x 1090–1230) with a gap behind them. The design needs tall, solid, climbable side walls: build them as riveted winch housings with a flat, climbable face.
- **The anvil.** It is a blacksmith's anvil with a horn, on a plinth (x 610–735, y 465–525). The design calls for a low anvil-altar, 32 wide by 24 high: build a squat altar block with an anvil face, wider than it is tall.
- **Molten falls pour from the bridge's underside** (x 490–560 and x 760–790, y 560–690). The pit glows up through the cracks; nothing drips from the deck in phase one.
- **The perspective bridge top, white fog bands, ember dots and grey stone.** Use a side-on deck, copper haze, no particles and indigo stone.

## Verdict on Malakor motion clips

**Not yet.** The picked turnaround is sound, but there is no usable tell sheet. Clips made from turn-b plus tells-b would animate the wrong body, a hero-like face and a charge twice too tall. Those errors would then be harder to unsee than in a still.

Regenerate the tells first, using the prompt correction above. After that, two short clips are worth making as timing references:
- **The Brand Charge:** the foot scrapes, the drop to 38% height, the run.
- **The Anvil Slam:** the crouch, the leap arc, the landing.

The slow 20-tick turn is a third candidate if budget allows. Skip clips for the Chain-Sweep and the kneel: those are code-authored easily from good stills.

## Round 2: Malakor tells (Nano Banana Edit from turn-b, seed 2026120611)

Files: `round-2/malakor-tells-r2-a..d.png`. Coordinates are pixels in the 1344×768 images.

### Scorecard

| Criterion | r2-a | r2-b | r2-c | r2-d |
| --- | --- | --- | --- | --- |
| Matches turn-b (pointed hood, amber slit, oxblood tabard, chain) | yes | yes | yes | yes |
| Four poses | no, 3 | no, 3 | no, 3 | no, 3 |
| Charge at about 38% of standing height | no (lowest pose about 71%) | no (about 81%) | no (about 72%) | no (brand pose about 85%) |
| Real slam crouch | no: a second hammer is raised above the held one | no: a duplicate hammer head behind the body | **best**: one hammer cocked over the shoulder, knees bent | no |
| Kneel unlike the charge | yes, bowed with the hammer planted (x 900–1230) | no | partly, but it reads as a charge (x 910–1280) | **best**: hammer laid flat in front (x 1080–1260, y 590–630) |
| No halo, lavender or hero features | Malakor clean; bent poses turn the slit into a single amber dot (x 990, y 470) | chevron butts back (x 555, y 485; x 965, y 510) | amber arrows drawn between frames (x 540 and x 870, y 410); chevron (x 935, y 570) | arrows (x 520 and x 870, y 425); amber dot eyes when bent (x 770, y 390; x 1160, y 420) |
| Not like the False Knight | yes | yes | yes | yes |

There are no halos on Malakor in any of the four. The haloed figures with amber eyes are hero stand-ins: still the wrong eye colour, but not Malakor.

### Pick: none as a full sheet. Lock r2-c as the pose guide, with r2-d frame 3 for the kneel

No sheet passes: all four have three poses, none gets the charge below 70% height, and three of the four duplicate the hammer. Round 2 did fix the design drift, though, so **tells-b is retired as the fallback**. Every r2 sheet is closer to turn-b than any round-1 tell. From now on the pose guides are:

- **Chain-Sweep rear-back:** r2-c frame 1 (x 110–470, y 225–630). Keep the chain looped from the fist and spilling forward along the floor. The body is not twisted: draw the torso turned away and the chain arm drawn behind the hip, as round 1's prompt asked.
- **Anvil Slam crouch:** r2-c frame 2 (x 480–850, y 225–635). Keep the single hammer cocked over the back shoulder and the chain hanging from the off hand. Bend the knees about twice as far in code: the hips drop to about 60% of standing height.
- **Brand Charge:** author it in code from r2-d frame 2 (x 545–830, y 285–630). Keep the brand thrust forward with its flame head (x 760–820, y 455–505), the hood leading and the tabard trailing. Do not copy its height: it is 85% of standing. The code pose is bent double at 36 of 96 px, with the hammer slung across the back.
- **Kneel:** r2-d frame 3 (x 915–1260, y 310–630). Keep the hammer laid flat on the floor in front and the empty hands. Do not copy the second hammer-shaped block on his back (x 935–1040, y 335–420). The head bows lower than shown, so the hood point tips forward.

Defects to keep out of every pose:
- **The visor.** It stays a horizontal amber slit at every angle. When he bends it must not collapse to a dot (r2-c x 1125, y 440; r2-d x 1160, y 420), because a single dot is the hero's face.
- **One hammer only.** No second hammer: r2-a x 525–655, y 225–340; r2-b x 445–555, y 325–445.
- **No chevron butts** (r2-c x 935, y 570; r2-d x 545, y 480). The brand is the only glowing tool end.
- **No sheet graphics.** The arrows drawn between frames are not part of the art.

### Motion clips (Kling v2.5 turbo, image-to-video, 5 s, 16:9)

Prepare each input as one figure on a flat background, never the whole sheet:
- Crop the figure.
- Paint any arrow or chevron out with the background colour (about #141218).
- Centre it on a 1280×720 canvas of that colour, with the floor line kept.

**Clip 1: Brand Charge.** Input: r2-d frame 2, crop x 545–835, y 280–640.
- Paint out the chevron butt at x 545–575, y 465–500.
- Place the figure at the left third, feet at y 620, scaled so it stands about 380 px tall. That leaves the right two thirds empty to run into.

Prompt:

> Side-view 2D pixel-art boss animation, locked camera, flat dark background, no camera movement. The hooded iron executioner faces right holding a glowing branding iron forward. He scrapes his right boot backward along the floor twice, sparks spitting from the brand. Then he folds forward until his body is bent double and his hood is at waist height, brand thrust straight ahead, tabard streaming behind. He charges right in heavy pounding strides at a steady speed, staying low the whole way, and slams into the right edge of the frame, recoiling with his head ringing. Keep the pixel-art look, one hammer slung on his back, the amber visor as a horizontal slit, no halo, no extra characters, no text.

**Clip 2: Anvil Slam.** Input: r2-c frame 2, crop x 475–850, y 220–640.
- Paint out the arrow at x 510–570, y 398–430, and the chevron at x 755–795, y 515–550.
- Place the figure at the horizontal centre, feet at y 660, scaled so it stands about 300 px tall. That leaves headroom for the leap.

Prompt:

> Side-view 2D pixel-art boss animation, locked camera, flat dark background, no camera movement. The hooded iron executioner faces right, hammer cocked over his shoulder. He sinks into a deep crouch with a slow groan, knees bent hard, hammer drawn further back. Then he leaps up and forward in a high slow arc, hammer raised overhead at the apex, and comes down to the floor at the right of the frame, smashing the hammer head into the ground. A short burst of dust and amber sparks, and low shockwaves run along the floor both ways. He stays bent over, tugging the hammer free of the floor. Keep the pixel-art look, a single hammer, the amber visor as a horizontal slit, no halo, no extra characters, no text.

Use the clips for timing and weight only, checked against the BOSSES numbers: a 36-tick charge tell at 4 px a tick, and for the slam a 32-tick tell, a 40-tick leap with a 120 px apex and a 50-tick recovery. If a clip lets the charging body rise above about 40% of standing height, or the slit turns into a dot, discard that clip.
