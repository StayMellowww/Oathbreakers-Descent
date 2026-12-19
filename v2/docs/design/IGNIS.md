# Ignis, the Blind Pyre-Cantor · design (approved, 4.9d)

**Status:** approved by the owner (2026-12-19), with all three proposed choices (two bells, a Hush that costs no Ward by itself, a candle crown that turns pogos) and no new pose studies.

**As built:** [review](../reviews/m04-ignis.md), with the numbers and rules that changed from this design.

**Inputs:**
- the BOSSES formula, and its hook for her: she tracks sound, so the Vessel's attacks give it away; sweeping beams from heart-censers;
- STORY: the High Confessor, who heard the Archbishop's true voice through her grille and burned out her own eyes; Sister Maelis's teacher;
- her lock, `refs/locked/ignis-turn.png` (c), with its notes;
- the Heart-Forge as built in 4.9b;
- the Wax Penitent and the Censer Moth (4.9c), which teach her two main answers;
- the [V1 trace](../reviews/baselines/ignis-v1.md).

## Who she is in the fight

She heard what the thing on the throne really was, and she has been listening for another voice ever since. Lust shows as longing: she wants to be answered. She is severe and slow, and sings under her breath. She never sees the Vessel. She fights a sound.

## The gimmick: she only knows what she hears

- **What is loud:** a blow, a dash and a landing, anywhere in the hall. **What is quiet:** walking, standing and hanging on a wall. This is the Penitent's rule, unchanged.
- **She aims at the last sound,** not at the Vessel. A small gold ring shows on the floor where she heard it, and her head tilts to it. Every move goes there.
- **Every answer by jumping makes a sound.** So the rhythm is: strike, be heard, go quiet, be elsewhere, strike again.
- **Silence does not stop her.** After 150 quiet ticks she sings one long **calling note**. A thin ring of light crosses the hall, harmless, and when it touches the Vessel she hears it. Hiding buys about four seconds, not the fight.
- **The two bells.** Two small iron censer-bells hang in the hall, one towards each side. A blow rings one. **While it rings (70 ticks) she hears nothing else.** She turns to the bell and her next move goes there. A rung bell is then spent for 12 seconds and hangs dark.

So noise is the danger and also the tool. A player who never touches a bell can win. One who uses them picks where she strikes and gets her back.

## The arena: the Heart-Forge (as built)

- **Floor.** One screen. The flat floor runs from x 32 to 608 at feet 312, with solid walls on both sides.
- **Ledges.** West at feet 232 and east at feet 216, each one wall climb up.
- **The bells (new).** At about x 176 and x 464, their feet 48 px above the floor. They are struck from a jump, and pass over a standing Vessel's head.
- **The great iron heart-censer** hangs over the hall's right side with a slow coal in it. It shows the fight's state: the coal beats faster as her HP falls, and it opens in phase two.
- **Entry.** By the west door, which seals once the Vessel crosses the floor.
- **Her candles** must stay clear against the dark arcade. The hall's own candles dim during the fight.

## Body, footwork and ways past her

- **Standing.** About 24 × 66 px, four times the Vessel's height, and about 84 with her candles. She can't be jumped while she stands.
- **Drawn from the lock:** gaunt, fully clothed and blindfolded, with candles melted to one side, a wax-soaked red robe, a black mantle, and a heart-shaped iron censer on a long chain from each hand.
- **Footwork.** She walks slowly (0.8 px a tick) towards the last sound and stops to listen. She turns in 16 ticks.
- **Always hittable**, with one exception: her candle crown turns a pogo, as the Penitent's hood does. Riding her head is not a way to fight her.
- **Ways past her.** In the Long Light and in Votive Hands she bends to 28 × 26 px and can be vaulted.

## Phase one

| Move | When | Tell (pose · sound) | Active | Answer | Punish |
| --- | --- | --- | --- | --- | --- |
| **Heart Swing** | The sound is within 110 px | Draws one censer back and high, its coals flaring; a chain rattling tight (30 ticks) | The censer sweeps 96 px low along the floor, on the sound's side only, in 14 ticks | **The Moth's lesson:** jump it, or be behind her | 34 ticks: the weight drags her arm round |
| **The Long Light** | The sound is 90 px away or more | Bends low, the censer held out level at ankle height, its lid opening; a rising hum (36 ticks). A dim thread shows the light's line | A level beam 6–12 px above the floor, from her hand to the wall, for 12 ticks | Jump it. From close by, vault her and be behind it | 40 ticks: bent low while the lid cools |
| **Votive Hands** | The sound is within 170 px | Raises both arms over her head; one low bell stroke (34 ticks). Embers mark the place of the last sound | Brings both hands down there, and wax and fire burst 28 px to each side, 24 px tall, for 10 ticks | **The Penitent's lesson:** walk out of the place | 50 ticks: both hands stuck in the wax |

- **Reveal and opener.** The hall is dark but for the great coal. She stands with her back turned, singing. The Vessel's crossing makes no difference until the door seals behind it with a crash. She stops singing and tilts her head. Her candles light one by one, her name and title appear, and the music starts.
- **The opener is fixed:** Votive Hands, Heart Swing, the Long Light.
- **After the opener:** weighted picks by the distance to the last sound, never the same move twice in a row.

## Phase two: The Heart Opens (at 50% HP)

- **The beat.** She lifts her face and sings to the great heart-censer. Its iron opens, and the hall fills with red light. The music lifts.
- **The Long Light turns.** After the first beam she turns on her heel, and 44 ticks later it runs the other way. **Answer:** jump twice, or jump once and then be behind her. Standing at her back is no longer enough by itself.
- **Votive Hands leave fire.** The place burns for 90 ticks, so the floor there is lost for a while.
- **New move: the Hush.**
  - **Tell:** she lowers both censers, every candle in the hall goes out, and the music stops. Only the great heart glows, beating (40 ticks).
  - **Active:** she listens for 120 ticks and does not move. **Answer: make no sound.** Walk, or stand still.
  - **Kept:** nothing answers her. Her head sinks and she weeps on her knees. **Punish: 80 ticks**, the longest in the fight, and quiet walking covers about 220 px in the listening time, so the Vessel can already be beside her.
  - **Broken:** she hears it at once, and both censers are thrown to the sound: the Long Light, then Votive Hands, each with its whole tell.
  - **A bell** rung in the Hush is the sound she hears, and draws both blows to itself.
  - **Rule:** at most once every 18 seconds. It never begins while the Vessel is in the air, and a landing in its tell does not count.
- **Tighter.** Recoveries shorten by about a fifth, except after the Hush. Tells stay the same length.

## HP, stagger and length

- **HP: 940**, which is 47 Oathblade hits, the same as Syrinx ended with. It will be tuned in the build.
- **Stagger.** The usual one: 5 hits within 2 seconds make her kneel for 70 ticks.
- **Length:** aim for 95–115 seconds once learned.

## The end

At zero HP her censers fall and go out, and then her candles, one at a time, until a single wick is left. She kneels and holds it in her hands. For the first time she isn't listening for anything. The Relic draws the Sin, and a lock on the Great Door breaks.

Her last line is plain, with no quotation marks: I heard what he was, and I put out my eyes so I would never see it. I can't hear him any more. It is quiet. Thank you.

The last wick stays on the floor for 4.9e's altar beat and the Cinder-Thorn Scythe.

## Lead-up (as built in 4.9b and 4.9c)

| Room | Teaches | How |
| --- | --- | --- |
| Votive Aisle | Blows, dashes and landings are heard, steps are not; leave the place you struck from | The Wax Penitent: Votive Hands in small |
| Candle Tiers | Jump a low censer that crosses the floor | The Censer Moth: Heart Swing in small |
| Pyre Altar | Rest, then a short runback | The shrine. The Heart-Forge's door is in the same room |

**Two things are not taught beforehand:**
- **The bells.** One hangs over the Vessel's natural path in from the door, and swings and chimes faintly as the fight starts.
- **The Hush.** Breaking the first one costs no Ward by itself, because both blows that follow keep their whole tells. Playtests decide whether one bell should hang in the Votive Aisle for practice.

## What is measured already

Run with the real controller in the Heart-Forge at zero Relics, against stand-in hit boxes. They show that the numbers are workable, not that the fight is proved.

- **The Long Light:** a full jump clears a 12-tick beam at 6–12 px from any start in a window of at least 27 ticks.
- **Its return:** with 44 ticks between the two beams, 28 different first jumps leave time for a second. That is the most of the gaps tried (30 to 54).
- **A beam that turns like a clock hand was ruled out.** To get from one side of it to the other, the Vessel would have to pass through it.
- **Votive Hands:** a Vessel that has just cut walks clear of 28 px in 19 ticks, inside the 34-tick tell.
- **Vaulting her:** bent to 28 × 26 px, a running jump clears her from 14–34 px away. At 30 × 30 the range is only 18–30.
- **The bells:** a jumping cut reaches one with its foot 48 px up from all 20 combinations of place and timing tried. A cut from the floor never does, so a bell is not rung by accident from the ground.
- **The Hush:** quiet walking covers 115 px in 60 ticks.

## Fairness checks to prove when built

- **Every move** is avoided at zero Relics from every floor spot and both ledges, in both phases, with traces at 60 Hz. That includes a Vessel with its back to a wall.
- **Sound:** she never acts on a place where nothing was heard, and the ring always shows the place she will strike.
- **Hiding does not work:** no spot, ledges and walls included, is safe for ever, and staying quiet never wins by itself.
- **Noise does not work either:** mindless bots (hop and cut, stand and cut, pogo only) always lose Wards.
- **Both ways to play win with no Ward lost:** with the bells, and without ever touching one.
- **The bells are no loop:** ringing them in turn never leaves her helpless.
- **The Hush:** it can be kept from anywhere in the hall, and broken without losing a Ward if the tells are read.
- **Her candles and the beam's thread** read against the hall at 640 × 360 with no HUD, the dark of the Hush included.

## The choices put to the owner (all approved as proposed)

1. **The bells.** Proposed: two, as above. They turn noise into a tool, and they are the part of this fight no other Keeper has. Without them the gimmick is only a rule to obey.
2. **The Hush.** Proposed: as above, with no Ward lost for the sound itself. A harsher version would strike at once. It would feel more dangerous, but it would punish a landing the player could not take back.
3. **Her candle crown turns pogos.** Proposed: yes. Syrinx needed a late fix against riding her head, and this one is visible and already taught by the Penitent. It is an exception to the rule that a Keeper can always be hit.

## Reference art

M4-BUILD set aside four tell-pose studies for her, about $0.16 at the rates checked on 2026-12-19. **Skipped, as the owner approved.** The lock already shows her side, front and back and a censer held out, and Syrinx was built from her turnaround alone. If the build shows a pose that needs a study, the rates will be checked again and the owner asked first.
