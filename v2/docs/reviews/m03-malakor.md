# Milestone 3.6 · Malakor, the Iron Executioner

Step 3.6 of [M3-BUILD](../design/M3-BUILD.md): the first boss, fought in the Cinder-Anvil, per [BOSSES](../design/BOSSES.md#5--malakor-the-iron-executioner-approved-2026-12-06) §5. No FAL spend: the 3.3 locks and motion clips were the guides, and every pixel is drawn in code.

## What was built

**Behaviour** (`src/game/malakor.js`, an actor kind in `src/game/actors.js` with a kinematic 64×96 body, six times the height of the 8×16 Vessel):

| Move | Tell | Active | Answer | Punish |
| --- | --- | --- | --- | --- |
| Chain-Sweep | 30 ticks: the chain looped over his shoulder, going from iron to white | The whipping last 48 px of the chain runs out 240 px along the floor at 8 px a tick (10 px tall) and back (8 px tall); the chain behind it lies still | Jump it going out, hop it coming back | 30 ticks gathering the chain (20 in phase two) |
| Anvil Slam | 32 ticks crouched with the hammer overhead; the landing (72 px) is marked on the floor where the Vessel stood | A 40-tick leap, then a 72×40 landing for 6 ticks and a 12 px shockwave each way at 3 px a tick | Run clear of the mark or under the arc, then jump the wave | 50 ticks pulling the hammer out (33 in phase two) |
| Brand Charge | 36 ticks: the brand lowered and glowing, two foot scrapes | Bent double to 36 px, 4 px a tick to the wall; a 24×48 impact at the wall | Pogo off his back or jump him; stay off the wall he is running at | 100 ticks stunned at the wall, the helmet ringing |
| Back-Hack | 18 ticks: the hammer raised over his shoulder | A 48×40 swing behind him for 7 ticks | Back off or jump it | 24 ticks (16 in phase two) |
| Brand Leap (phase two) | The slam's tell, then a 24-tick retell | Two slams; each landing burns a sigil that erupts in a 24×48 column 30 ticks later for 12 ticks | Move off each sigil | 50 ticks after the second slam |

- **Choice:** the opener is a sweep, then a charge. After that he picks by distance and never repeats a move: close in front, slam or sweep (and the leap in phase two); middle, sweep or slam; far, charge, sweep or slam. Behind him within 48 px he hacks (never twice running), otherwise he turns (20 ticks). He walks toward a far Vessel between moves.
- **Phase two (Overheat)** at half HP: a 60-tick roar (he cannot be struck in it), recoveries a third shorter, the sweep comes back the other way, every slam and wall stun shakes molten drops from three ceiling chains (never within 40 px of where the Vessel will land; 24-tick mark, then a 90-tick pool), and the Brand Leap joins.
- **The anvil-altar** breaks under the first slam that lands on it or the first charge that runs through it, and at the latest under his first phase-two slam (builder's choice after critic round 1, which found a phase-one slam landing him inside it; it also stops the altar top being a safe perch from the sweep and the shockwaves). **Owner decision (2026-12-06): keep it.**
- **Stagger:** five hits inside 120 ticks make him kneel for 70 ticks. Hits taken while kneeling do not count toward the next stagger, so a kneel cannot chain into another.
- **The reveal:** he kneels hammering at his work with his back to the door and cannot be struck. Once the Vessel is past the door's landing (x > 112, on the ground) the portcullis drops, he stops, rises, turns and glares (130 ticks), and the name card shows. **The kneel:** at zero HP he kneels, head bowed, hammer laid flat; the portcullis lifts; his line shows after 70 ticks. He stays kneeling for the Censer in 3.7.
- **HP:** 520, which is 26 Oathblade strikes at zero Relics.

**Art** (`src/game/malakor-art.js`): a posable rig of polygons rasterized to pixel spans, each part shaded by its exposed edges (lit tops with a faint glow so he reads in the dim hall, dark undersides) with detail drawn on top. From the locked turnaround: the pointed hood with its folds and black cowl mouth, the wide amber visor slit; the great rounded pauldron with two lames and a riveted rim; the riveted cuirass with plate seams and belly lames; ember cracks that brighten as he takes damage and burst open in phase two; the belt and buckle; the oxblood tabard torn at the hem with folds; mail sleeves and thighs, plate greaves, knee cops and boots; the square hammer with its riveted, recessed head and banded haft; the chain dragging from his far hand in every pose; the branding iron at his hip (in his fist for the charge). Eighteen poses: dormant hammering, rise, turn, glare, idle and walk, sweep tell and sweep, gather, slam crouch, leap, pull, charge tell, charge, stun, hack tell and hack, roar, kneel and defeat.

**Arena framing** (`src/game/quarry-art.js`): the portcullis drops over the west door while the room is sealed; the slam's landing mark, dust and floor cracks; shockwaves; wall-impact sparks; drop marks, falling drops, splashes and pools; sigils and columns; the broken anvil-altar. Lights stay in the budget (the visor, the overheat glow, the brand, each tell, each landing and impact, sigils and drops).

**Boss frame** (`index.html`, `practice.css`, `src/main.js`, `bossFrame` in `malakor.js`): the name card (Malakor, The Iron Executioner) for 150 ticks from the glare, then his name over a health bar along the bottom of the frame (it trails a pale loss segment, and turns hotter in phase two), and after the kneel his line under the frame, without quotation marks.

## Proof

Run by the verifier (`tools/verify-rooms.mjs`, from `tools/malakor-routes.mjs`). The bot answers each move from what the game shows. At each decision it clones the real Vessel and the real boss and steps them with the game's own code over the next 64 ticks for each candidate plan (stand, run, jump at a delay, pogo when over him, and strike when striking is allowed), and takes a plan that loses no Ward. It keeps that plan while a fresh lookahead says it is still safe and looks again every 8 ticks.

- **Seal and reveal:** out of reach while dormant; the seal waits until the Vessel is past the door's landing; stepping in drops it; the reveal runs 130 ticks to the glare; the sealed door does not open; he can be struck once he turns.
- **Avoidance, phase one** (2600 ticks, the bot never strikes): 20 moves (sweep, slam, charge, turn), 0 Wards lost.
- **Avoidance, phase two** (2600 ticks from half HP): 18 moves (sweep both ways, slam with the rain, charge, Brand Leap, turn), the anvil broken, 0 Wards lost.
- **Back-Hack** (staged: the Vessel set down 8 px behind him as he rises from a pull), in each phase: he hacks, and the bot gets clear without a Ward lost.
- **The win** at zero Relics from the door: 3074 ticks (51 s), 21 moves, 26 hits, 2 staggers, 0 Wards lost.
- **The Wrath route** now fights him: it walks in, the bot wins without a Ward lost, the seal lifts and the route walks back. (The 3.4 checkpoint on top of the anvil-altar is gone: his first phase-two slam breaks it.)
- **Every move's windows** (ticks, across all replays; only moves not cut off by a stagger, the roar or the end):

| Move | Count | Tell | Active | Punish |
| --- | --- | --- | --- | --- |
| Chain-Sweep | 17 | 30–42 | 41–118 | 20–30 |
| Anvil Slam | 15 | 32 | 45–117 | 33–50 |
| Brand Charge | 4 | 36 | 108–118 | 100 |
| Back-Hack | 3 | 18 | 7 | 16–24 |
| Brand Leap | 7 | 56 | 136–195 | 50 |

Every tell ran its full length before the move was active, and every move left a punish of at least 16 ticks. Active windows vary with distance: the slam counts its shockwaves until they reach the walls, and the charge counts its whole run. Phase two's double sweep tells 30 + 12 ticks and the Brand Leap 32 + 24.

- **Heaviest sequence** (`node tools/capture.mjs --profile-scene boss --frames 600`): phase two live from a Brand Leap with the rain falling and the anvil broken. RTX 4070 Ti (ANGLE D3D11): CPU p95 1.8 ms, GPU p95 3.6 ms, 0 frame intervals of 25 ms or more, 6 draw calls. [Profile](m03/boss/profile/manifest.json)

## Against the V1 baseline

[The V1 trace](baselines/malakor-v1.md) is a different fight by design (M3-BUILD: show what changed, then prove each answer). V1 stood still at one spot, ran a fixed list of four moves each followed by the Spilling Slag rite, could only be hit in recovery or stagger, and every recovery was 54 ticks. V2 walks and turns, picks by distance, never repeats, can be struck at any time after the reveal except the roar, and its punish windows differ by move (16–100 ticks) so the openings teach the fight: the wall stun is the long one. V1's tells ran 30–42 ticks; V2's run 30–36, with the 18-tick Back-Hack the one fast answer to standing behind him. V1 had 150 HP against a stronger kit; V2 has 520, 26 strikes at zero Relics.

## Captures

`docs/reviews/m03/boss/r1/` (first pass), `r2/`, `r3/`, and `r4/` (the last two fixes). New capture stages: `boss:<state>:<timer>:<vessel x>[:p2][:zero][:x<boss x>][:f<facing>][:second][:rain][:sigil][:broken][:card]` in `tools/verification.js`, and the scenes `boss-*` in `tools/capture.mjs`.

## Critic rounds

- **Round 1** ([critic-r1](m03/boss/critic-r1.md)): 16 must-fixes. The landing mark vanished in the leap; the visor hid behind the pauldron when he leaned; the hood's mouth, the brand and the ragged hem were missing; the pauldron swallowed the chest and the tabard read as trousers; the sweep loop had no hand and the whipping end looked like the still chain; the fists sat on the hood in the slam tell; the chain was a rod in the leap; a slam could land him inside the anvil-altar; the charge clipped the floor and stood too tall; the hack was drawn above its hit box; the wall stun did not read and the hammer sank into the wall; nothing was under his hammer in the dormant beat; the phase-two drops formed below the chains. All addressed in round 2 (the anvil-altar by the rule above).
- **Round 2** ([critic-r2](m03/boss/critic-r2.md)): 11 of 16 landed, 5 partly. 8 new must-fixes: the hood point under the raised arms, fists hidden behind the head, a faint hack smear, ember cracks pairing into chevrons, the returning sweep's hook past the wall, a stun star on the wall, a stale rain capture, and a solid brand blob. All applied in round 3.
- **Round 3** ([critic-r3](m03/boss/critic-r3.md)): 6 of 8 landed. 2 new must-fixes: the hood point still touching the arms in the overhead tells, and the hack smear on the leading side of the blow. The critic judged both small enough to check against fresh captures without another full round. Both applied in `r4/`: the hands now sit well back so the arm crosses the hood's base and the point stands clear, and the smear trails the blow under the hammer. **Ready for owner review.**
- **Nice-to-haves left:** the dormant capture is at the top of the swing, so its strike sparks are not shown (the code draws them on the anvil cue); the defeated hammer head; the charge hood's width; a rim down his back near the right tower; mail texture; a flatter Brand Leap sigil; the red-lit cloth in the pull.

## Owner playtest fixes (2026-12-06)

The owner played 3.6 and raised three things. All three are fixed; the fight's numbers and the Warden's behaviour are unchanged.

- **The portcullis did not line up with the wall.** It hung centred on the door in front of the winch housing, and the generic hub door arch hung there too. The arena's west door is now a pointed doorway cut into the winch housing (x 10–32, 44 px tall, a dark recess with a violet glow and springing blocks), and the gate drops inside it: its bars start at the arch's curve, so the sealed door fills the opening and nothing stands proud of the wall. The generic door art is skipped for that door (`gates: [1]`).
- **Death went back to the hub, not to the candle.** The checkpoint was only set by resting (Up at the shrine), and practice (`?room=`) had no checkpoint at all. Now reaching the shrine kindles it: walking up to it lights a candle, makes it the checkpoint and saves, without needing to rest. Practice keeps its own lit shrine the same way, and a death or a reset goes back to it. The save gains a `shrines` list (the shrines lit); a record saved before it loads with none lit.
- **The shrine** (owner: a shrine with a cross, where you light a candle to remember the fallen). The rest station is rebuilt: a pointed niche with a hood moulding and an iron cross, a stepped altar with a relief cross, two iron rails of votive candles and the kneeler. The candles stand cold until the Vessel arrives. Then the Vessel's tall candle at the front lights first in a burst of sparks, and the flame passes along the rails one by one. The room's light turns from a faint violet to a warm glow. Resting still restores Wards, brings regular enemies back and flares the candles.
- **The Wardens' weapon was confusing**: it looked like a rake on a pole that grew when slammed down, and the owner does not want a rake. It is now a short haft in a mailed fist, with a rim-lit chain whose links turn as they go, and a spiked slag-iron weight whose eye faces the chain. A rim-lit arm is drawn from shoulder to fist in every pose:
  - at rest it hangs and swings with the stride;
  - in the tell the arm is bent out past the hood, fist raised, and the weight whirls in a circle forward of the fist, warm from the first turn and heating, with its blur traced;
  - in the sweep it is flung rolling along the floor, the chain paying out from the fist to the floor and along it;
  - then it is reeled in, the slack gathering in the fist;
  - in the punish the hood drops 7 px, the slit dims, and a loop of slack chain lies on the floor to the weight.

  The reach now reads as a thrown weight, and it teaches Malakor's Chain-Sweep. The lock note in `refs/locked/README.md` carries the owner's override.

**Proof:** `wrathTeachers` in the verifier now also checks the shrine. It starts cold. Reaching it kindles it, sets the checkpoint and saves without resting, and a death returns there. A practice death returns to the shrine, not the start. A record saved before the shrines loads. The full verifier passes.

**Captures:** `m03/playtest/r1/` to `r4/`: the door open and sealed; the shrine cold, kindling and lit; the Warden's six beats, zero-Relic light and the terrace.

**Critic rounds:**
- **Round 1** ([critic-r1](m03/playtest/critic-r1.md)): the door read except the gate covering the arch ring. The shrine read, but the lighting order didn't show: a capture bug carried a lit shrine between stages, the prompt covered the cross, and the flames merged. The Warden had no rake any more but didn't read yet: the ball floated in the tell, the arms never moved, the heat glints made a face, the patrol weight sat on the floor, and the recover pose was flat. All fixed.
- **Round 2** ([critic-r2](m03/playtest/critic-r2.md)): the door ready. Six of ten fixes landed, three partly. New: lit votives glowed top to bottom, the tell arm was a rim line and the haft cap a T, no chain in the first whirl, the chain read as a rod on the floor and rungs on the rise, and the weight's eye stayed on top like a bomb's fuse. All fixed.
- **Round 3** ([critic-r3](m03/playtest/critic-r3.md)): four of five landed. The shrine is ready. One must-fix: in the tell's first turn the chain stood straight up over the haft (mace on a staff). The whirl is now centred forward of the fist and the weight is warm from the first turn (`r4/`). One spike now sits on top, so no pair reads as ears. **Ready for owner review.**
- **Nice-to-haves left:** a grip in the sweep fist; a lighter forearm fill in the tell; hiding the Up prompt once the shrine is lit (kept for now, since it is the rest prompt); a clearer kneeler beside the altar.
