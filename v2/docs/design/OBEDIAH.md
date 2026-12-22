# Obediah, the Grand Horologist · design (proposed, 4.7d)

**Status:** approved by the owner (2026-12-17). The owner's three choices:
1. The clock tightens while he goes unhit and slows with every hit, as proposed.
2. The usual 5-hit stagger is **kept** alongside the sleep.
3. The pendulum is lowered in phase two, as proposed.

**Inputs:**
- the BOSSES formula, and its hook for him: a fight against the Great Pendulum's rhythm, where hitting him slows the clock;
- STORY: the Reliquary's architect, who tried to jam the Great Pendulum to stop the penance harvests;
- his lock, `refs/locked/obediah-turn.png`, with its notes;
- the Dormitory as built in 4.7b;
- the [V1 trace](../reviews/baselines/obediah-v1.md).

## Who he is in the fight

He built the Reliquary's clockwork, then learned what the Great Pendulum counted: souls taken at penance. He tried to jam it, and failed. Sloth shows as a longing to stop: he wants every clock run down and everyone asleep. He fights like a horologist, exact and on the beat. Every move he makes falls on a tick of the pendulum.

## The gimmick: the clock's tempo

- **The pendulum is the metronome.** The Great Pendulum swings across the Dormitory's back wall all fight. Each end of its swing is a **beat**, heard as a tick and then a tock. All of his moves start on a beat, so the player can feel them coming.
- **The clock winds itself faster when left alone.**
  - The tempo starts at **60 ticks a beat**, one a second.
  - For every 2 seconds he goes unhit, it tightens by 2 ticks, down to **40**.
  - At a faster tempo the pendulum swings faster, his walk quickens, and his tells and recoveries shrink with it, to 80% of their base. No tell ever drops below the formula's floor: 18 ticks for close moves, 30 for big ones.
  - A passive player meets a quicker, harder Obediah. Sloth is punished by sloth, as Midas punished greed.
- **Every hit slows the clock** by 3 ticks a beat, up to **72**. The great cracked clock face behind him shows the tempo: its one hand creeps round faster or slower, and its tick sounds closer together or further apart. There is no bar on the HUD.
- **At the slowest tempo he winds down.** When a hit takes the tempo to 72, he runs down like his clocks: he sags onto his key and sleeps standing for **80 ticks**. That is a free combo, given on top of the usual stagger.
  - The clock then rewinds to 56 with a loud ratchet, and he wakes.
  - It can happen at most once every 12 seconds, so the player still has to learn the moves.

## The arena: the Dormitory (as built)

- **Floor.** One screen. The flat floor runs from x 32 to 608 (576 px) at feet 312. Solid walls stand on both sides.
- **Ledges.** One ledge on each wall at feet 232, x 32–96 and x 544–608. Each is one wall-jump kick up from the floor; the 4.7b route already climbs both.
- **The pendulum.** It hangs from the vault (a pivot at 320, 40; a rod of 192 px; a bob of radius 13). In phase one the bob's lowest edge is at y 245, 67 px over the floor. That is above the Vessel's highest jump, so it is scenery that keeps time. Its swing can never reach the ledges.
- **Cots** stand in the side cells as set dressing. They are not solid.
- **Entry.** The Vessel enters by the west door and arrives on the west floor.

## Body, turning and ways past him

- **Standing.** About 30 × 84 px, with his clock frame rising to about 100 (the lock notes). That is five times the Vessel's height. He can't be jumped while he stands.
- **Drawn from the lock:**
  - the true side profile, with the dull brass loupe and no lit eyes;
  - the plain dark-iron clock frame on his back, with no spiked crest (since 4.11 a whole long-case clock, the owner's pick of 2026-12-21; its dial is where the Hour Hand comes from);
  - the great key as his staff.
- **Moving.** He walks on the beat: one step per beat, so faster as the clock tightens. To turn he plants the key and pivots on it for 18 ticks.
- **Ways past him:**
  - over him while he winds his chest after a Counterweight (he kneels, 40 px tall, and can be pogoed);
  - over him while he sleeps;
  - up the ledges;
  - behind him after the Key Sweep, whose weight carries him half round.

  The base dash has no invulnerability, so it is never an answer to his body.

## Phase one

Every move starts on a beat. Tells and punishes are given at the base tempo of 60; at 40 they shrink to 80%.

| Move | When | Tell (pose · sound) | Active | Answer | Punish |
| --- | --- | --- | --- | --- | --- |
| **Key Sweep** | Vessel within 80 px in front | Draws the great key back over his shoulder, its bit glinting; a ratchet (32 ticks) | The key sweeps low along the floor in front: 96 px, 18 tall, 8 ticks | Jump it (from the V1 Bell-Bound Swing) | 40 ticks: the key's weight swings him half round with his back open |
| **Counterweight** | 60–260 px in front | Lifts a counterweight off his frame and winds its chain high behind him; the Custodian's ratchet, louder (44 ticks) | The weight lands beyond his toes, 70 px in front, and skids out to 200 px, sparking; then he drags it home along the floor | The Custodian's lesson at full size: step in under the arc or out past it, then jump the drag | 48 ticks: he kneels to wind his chest, 40 px tall, and can be pogoed |
| **The Hour Hand** | Any range, Vessel on a ledge or far | Swings the clock frame's long hand round to point at the Vessel; a chime, and the hand glows down its length (36 ticks) | The hand shoots out along that line to the wall, 6 px wide, 10 ticks | The Bell Moth's lesson: step off the line it points | 36 ticks: the hand is stuck in the wall or floor, and he is held where he stands |

- **Reveal and opener.** He is found asleep in the centre with his key planted. As the Vessel crosses the room, the pendulum's first tick wakes him: he lifts his head and turns his loupe. His name and title appear, and the music starts on the first beat.
- **The opener is fixed:** Counterweight, Key Sweep, Hour Hand. Each enemy's lesson comes back in the order the wing taught them.
- **After the opener:** weighted picks by distance and side, on the beat, never the same move twice in a row.

## Phase two: The Long Rest (at 50% HP)

- **The beat.** He drives the key into the floor and turns it. The pendulum's chain pays out with a long grinding run, and the bob drops: it now passes **24 px over the floor** (its centre at 300). Dust falls from the vault and the music lifts. The clock is set to 56.
- **The pendulum is a hazard.**
  - The bob sweeps the floor between x 168 and 472 once a beat, 26 px wide and 26 tall.
  - It is drawn with its whole path lit faintly at the end of each swing. It hurts only the Vessel, never him.
  - **Answer:** jump it as it passes (it is the Custodian's drag at a known rhythm), or stand outside its sweep: by either wall, or on a ledge.
  - He fights around it. He never starts a move that would put him in its path.
- **New move: Stopped Hour.**
  - **Tell:** he raises the key and catches the pendulum at the top of its swing. It hangs frozen, quivering, with a held chime (40 ticks). His hero's act, done wrong.
  - **Active:** he lets it go and it swings once at double speed, with a second bob's afterimage, 12 ticks.
  - **Answer:** be outside its sweep, or jump it with the right timing.
  - **Punish:** 50 ticks while he staggers from holding it.
  - **Rule:** at most once every 15 seconds.
- **Tighter.** The clock's fastest tempo becomes 36 ticks a beat, and recoveries shorten by about a fifth, except the winding kneel and the sleep. They are the gimmick's payoff and keep their length.

## HP, sleep and length

- **HP: 760**, which is 38 Oathblade hits. Midas-Vane took 40 and Aurelia 42. Weapon damage never changes as Relics are given (owner, 2026-12-06).
- **Stagger and sleep.** The usual stagger stays (owner, 2026-12-17): 5 hits within 2 seconds make him kneel for 70 ticks, as with Malakor and Midas-Vane. The sleep comes on top of it, at the slowest tempo, as above.
- **Length:** aim for 95–110 seconds once learned, measured as Midas-Vane's was.

## The end

At zero HP the clock behind him stops. He sinks onto his key, and the pendulum slows and hangs still for the first time in the fight. The Relic draws the Sin, and a lock on the Great Door breaks.

His last line is plain, with no quotation marks: he tried to stop the clock once and could not, and now that it has stopped, he can rest. The key stays planted in the floor for 4.7e's altar beat.

## Lead-up (as built in 4.7b and 4.7c)

| Room | Teaches | How |
| --- | --- | --- |
| Sundial Court | Read a wound weight; stand where it doesn't fall; jump the drag | The Clockwork Custodian: the Counterweight in small |
| Counterweight Stair, head | Step off the line something points along | The Bell Moth: the Hour Hand in small |
| Sleeping Gallery | Rest, then a short runback | The shrine. The runback to the Dormitory's door is one room, about 10 seconds. |
| Every Cloister room | Things keep time | Gears turn, clocks are stopped, and the Dormitory's pendulum swings before the fight starts |

No room is added. The Dormitory is reached straight from the gallery, so the gallery's east end has to serve as the quiet antechamber. It has no enemy and its own bed in 4.7f.

## Fairness checks to prove when built

- **Every move** is avoided at zero Relics, from every floor spot and both ledges, at the fastest and the slowest tempo, with traces at 60 Hz.
- **The pendulum in phase two:**
  - it is jumped from every floor spot in its sweep;
  - it never sweeps a ledge;
  - it never meets one of his moves so that the Vessel faces two hazards with no single answer.
- **The tempo:**
  - every tell stays at or above the formula's floor at the fastest tempo;
  - a player who never strikes still sees each move's whole tell.
- **His body** never pins the Vessel against a wall without an answer: the kneel and the sleep can be jumped, and the ledges are always reachable.

## Open choices for the owner

1. **The tempo.** Is the clock tightening when he goes unhit, and loosening with every hit, the right reading of the hook? The other reading is a clock that only ever slows as he is hit, with no pressure on a passive player.
2. **The sleep instead of the stagger.** It makes the tempo the one reward for aggression. The other choice is to keep the usual 5-hit stagger as well.
3. **The pendulum lowered in phase two.** It makes the room itself the phase-two beat, jumped once a beat. The other choice is to keep it high as scenery, with Stopped Hour as the only new idea.
