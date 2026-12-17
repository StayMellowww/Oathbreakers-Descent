# Milestone 4.7d · Obediah, the Grand Horologist

Step 4.7d of [M4-BUILD](../design/M4-BUILD.md) builds the Clockwork Cloister's Keeper, from the approved design in [OBEDIAH](../design/OBEDIAH.md). The owner approved it on 2026-12-17 with three choices:
- the clock tightens while he goes unhit;
- the 5-hit stagger is kept alongside the sleep;
- the pendulum is lowered in phase two.

His claim and the Aegis of Sloth are left for 4.7e.

**The owner approved 4.7d (2026-12-17), HP 1140 included.**

## What was built

- **The fight** is in `src/game/obediah.js`, and he is the `obediah` actor kind.
  - He is found asleep on his key in the Dormitory at x 420. When the Vessel crosses x 150 on the floor, the seal drops and he wakes. His name card shows and the music cue starts.
  - **The clock.** The Great Pendulum's swing is his metronome. Each end of the swing is a beat, heard as a tick or a tock, and every move he makes starts on a beat.
    - The tempo starts at 60 ticks a beat.
    - Unhit, the clock tightens by 2 every 2 s, down to 40 (48 in phase two).
    - Every blow slows it by 3, up to 72. At 72 he sleeps standing for 80 ticks, at most once every 12 s, then wakes with the clock rewound to 56.
    - Tells and recoveries scale with the tempo, to 80% at the fastest. Tells never drop below 18 ticks for close moves or 30 for big ones; recoveries never drop below 24.
    - The minute hand on the great cracked clock face steps one mark a beat, so the tempo shows on the wall.
  - **Phase one** has three moves:

    | Move | When | Tell | Active | Answer | Punish |
    | --- | --- | --- | --- | --- | --- |
    | **Key Sweep** | Vessel within 80 px in front | The key drawn back over his shoulder, its bit glinting (26–36 ticks) | The key along the floor out to 96 px, 18 tall; the arc and the hurt box grow together over 3 ticks; 8 ticks live | Jump it | Swung half round, his back open (31–46) |
    | **Counterweight** | 60–260 px | Wound high behind him with a warm light; in the last 16 ticks a glint runs over the strip where it will land (35–44) | Lands 70 px past his front, then skids out to 200 px; it lies slack 20 ticks, the chain snaps taut (the warning), then it is dragged home along the floor, 12 tall | Step in under the arc, or stand past its reach; then jump the drag | On one knee, winding a crank in his chest, 40 px tall and pogo-able (38–46) |
    | **Hour Hand** | Any range, and the only move at a Vessel on a ledge | The hand on his back swings round to the Vessel. It tracks for most of the tell, then locks for the last 18 ticks, and the line lights up (30–43) | Shoots along the locked line to the floor or the wall; 4 px wide, 10 ticks | Step off the line | Stuck in the floor (24–43) |

    The opener teaches the moves in order: Counterweight, Key Sweep, Hour Hand. For the Key Sweep he walks in, a step a beat, for up to 4 beats.
  - **Phase two** starts at half HP. He drives the key into the floor and the pendulum's chain pays out. The bob drops until it runs in the 25 px nearest the floor, sweeping x 168–472 once a beat.
    - It hurts only the Vessel and is drawn in front of the play.
    - It clears a standing Vessel at the ends of its swing, never reaches a ledge, and its low path is lit at the end of each swing.
    - The lowering ends on a beat, with the bob high.
    - He fights around the pendulum, as the design asks. He keeps to the Vessel's side, outside x 150–490. When the Vessel has held the far side for 2 beats, he hurries across under the bob (it never hurts him) at 56 px a beat. He starts no move in the span except the Hour Hand, which does not move him, and he stops a body short of a Vessel in his way.
    - **Stopped Hour** is added, at most once in 15 s. He catches the bob at the far end of its swing from him and holds it, quivering, for 40 ticks. Then he lets it go for one swing at double speed, with an afterimage. Punish 32.
    - Recoveries are a fifth shorter, except the wind, the kneel and the sleep.
  - **Stagger:** 5 hits inside 2 s make him kneel for 70 ticks.
  - **Rising:** he takes 12 ticks to rise from any kneel and is harmless while he does. A Vessel left inside him is pushed out to the open side.
  - **The fall:** the clock stops and the pendulum slows to hang still. He sinks onto his key with his last line: I tried to stop the clock once and could not. Now that it has stopped, I can rest. The seal lifts.
- **His art** is in `src/game/obediah-art.js`, drawn in code from the lock `refs/locked/obediah-turn.png`, in strict side profile. About 84 px tall, 100 px to the top of his frame: 5.25× the Vessel.
  - A stooped slate hood. Its hollow face is black, with a dull brass loupe and no light in it, and a cool rim light holds the hood's shape off the wall.
  - A leather apron with a belt of tools.
  - A plain dark-iron clock frame on his back. A small bob swings inside it in time with the pendulum, and the hour hand is mounted at its crest.
  - The great key as a staff, bit down.
  - Poses:
    - **wind:** a crank turning at his chest;
    - **kneel:** folded down;
    - **sleep:** his head sunk on the key, z's rising;
    - **fall:** sunk on the key.
- **The Dormitory** (`cloister-art.js`) now runs its pendulum and clock face from his clock.
- **Sounds** are 19 procedural voices in `audio.js`:
  - the tick and the tock, quiet, so the tempo is heard;
  - a ratchet as the key goes back;
  - the chain winding;
  - the landing and the warning;
  - a chime as the hand swings round;
  - the held note of the Stopped Hour;
  - the lowering's run of chain;
  - the sleep, the waking, the stagger, the seal and the fall.

  Recorded samples come in the wing's sound step.
- **Proof** is in `tools/obediah-routes.mjs`.
  - It uses Midas-Vane's method: a bot that looks ahead with clones of the real Vessel and the real boss.
  - It adds plans that close to a distance, plans that skip the lowered bob with short hops, and leap-cuts over it.
  - It is hooked into `verify-rooms.mjs`, and the Cloister route now fights him with no Ward lost.
- **Captures:** 21 scenes as `obediah-*` in `tools/capture.mjs`, staged with the `obediah:` stage in `verification.js`.

## Tuning away from the design

| Value | Design | Built | Why |
| --- | --- | --- | --- |
| HP | 760 (38 cuts) | **1140** (57 cuts) | So a practised clear meets the 95–110 s target. At 760 it measured about 77 s once phase two worked. The sleeps hand out free combos, and the critic round 1 fixes made him easier. Aurelia is 1080 and Midas-Vane 800. **This is your call.** |
| Phase-two tempo floor | 36 | **48** | At 36 a beat is shorter than a full jump (41 ticks), so a Vessel under the lowered bob could not clear two passes in a row. At 48 a full jump fits inside a beat. |
| Phase-two position | (fights around it) | Keeps out of x 150–490 and follows the Vessel's side | When he stood inside the bob's low span, every blow at him meant fighting under the bob as well, and the fight stalled. |
| Recovery floor | none | 24 ticks | At the fastest tempo, phase two's 0.8 cut took the Hour Hand's recovery to 23. |
| Hour Hand lock | 14 | 18 | Critic round 1: the lit line needs longer to read before it fires. |

## Proof

Run with `node tools/verify-rooms.mjs`:

- **The seal and the waking.**
- **The clock:** unhit it tightens to 40. Blows slow it to 63, 66, 69, 72, and then he sleeps. He wakes at 56, and he sleeps at most once in 12 s. At the fastest tempo the tells hold their floors.
- **Every move starts on a beat.** Every tell is shown in full before its move goes live, and every move leaves a punish of at least 24 ticks.
- **Avoidance in both phases with no Ward lost.** Phase one shows all three moves, and phase two shows the Stopped Hour and the lowering.
- **210 spot answers.** Each move, the Stopped Hour included, is answered without a Ward lost, from every 40 px of floor and from both ledges, at the fastest and the slowest tempo, in both phases.
- **The lowered pendulum:** it runs 25 px up from the floor, between x 168 and 472, clears a standing Vessel at the ends of its swing, and never reaches a ledge.
- **Crossing** (30 cases): in phase two he never walks into a Vessel standing on either side of the bob's span, and he always reaches its side.
- **Rising** (9 cases): a Vessel 1, 14 or 30 px over him is never struck as he rises from the wind, the kneel or the sleep, and one inside him is pushed clear, unhurt.
- **The zero-Relic win** takes 57 hits with no Ward lost. Resting does not raise him, and the door opens at his fall.
- **The Cloister route** fights him in about 70 s with no Ward lost, then walks the room past him.
- **A practised clear** (late reactions, two cuts an opening, one opening in seven let go) averages **102.8 s** (80–119.2) over 8 seeds, all won with no Ward lost.

The final run, with every fix in place, exits 0 and prints: Verified Obediah (4.7d): ... the zero-Relic win in 57 hits (3 staggers, 4 sleeps, no Ward lost), the fight on the Cloister route (69.7 s), and a practised clear of 102.8 s (80–119.2).

## Critic rounds

- **Round 1** ([report](m04/cloister/obediah/critic-r1.md)): 4 Musts and 7 Shoulds. All are fixed.
  - The Counterweight's floor marks missed the first 15 px of its hurt zone.
  - The lowered bob was drawn behind him.
  - The bob started hurting mid-swing when the lowering ended.
  - A glowing gauge read as a lit eye.
  - The Shoulds: he could be kept from attacking for 10 s, the end of the swing hung where a Vessel jumps to strike him, the Key Sweep's hurt box ran ahead of its arc, the Hour Hand's hurt band was wider than drawn, the clock face showed no tempo, the sleep looked like the kneel, and he stood too upright.
- **Round 2** ([report](m04/cloister/obediah/critic-r2.md)): passed with no Must. The critic re-ran the pace at HP 1140 (103.2 s), checked that the drawn bob matches its hurt circle, and staged the phase-two side logic. Its three Shoulds are fixed:
  - the side at the start of phase two is taken from the Vessel;
  - the phase-two captures are staged where he can stand;
  - the afterimage is dimmed.

  Two Coulds are fixed too: the Key Sweep's shaft is lit, and the wind has its own pose.
- **Round 3** ([report](m04/cloister/obediah/critic-r3.md)): passed with no Must. The critic confirmed round 2's fixes and re-ran every check at HP 1140. Its two Shoulds are fixed after it, in [round 4](m04/cloister/obediah/round-4/), and **no critic has seen these fixes**:
  - **He could walk into a Vessel while crossing in phase two.** He hurried across without checking where the Vessel stood, and leftover steps carried him past his spot. Now he stops a body short of the Vessel, and once beside it he has arrived and fights. A new check, `obediahCrossing`, stages 30 Vessel spots on both sides of the span. It passes, and it fails against the old crossing code.
  - **The frozen bob of the Stopped Hour could hang over his face.** He now catches it only at the far end of its swing from him. When it falls due with the bob at his end, he waits the one beat it takes to swing across.
  - Coulds also fixed: the wind's crank is larger and dimmer, and the proof's phase-two spots stage him at x 491, outside his keep-out band.

## Open

- His claim, the Aegis of Sloth and Sloth's altar are 4.7e. Until then he lies fallen on his key.
- His theme and recorded sounds are in the wing's sound step.
- The lowered pendulum's rod is drawn behind the actors and its bob in front (a Could from round 2).
