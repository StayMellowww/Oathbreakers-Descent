# Bosses

The owner's direction, 2026-12-06, which this document builds on:

> Bosses in the game should be formidable, but not just tanks you have to guess attacks on. It isn't a souls game after all. They should be somewhat gimmicky, in the sense that they all have unique patterns and telegraphed moves. Like a bull charge that you're supposed to pogo over and attack them while they're dizzy from hitting the wall. Or a mantis lords type fight which could be applied to our dancer/assassin boss. We need to study hollow knight's formula, both for the lead up to the boss (sin area) as well as the boss itself (and the arena layout).

Hollow Knight is the base. We study how it is built and keep its principles, and every Keeper is our own design with our story on top. Nothing is copied: no characters, art, arenas or move lists.

[Why V1's bosses felt clunky](../reviews/baselines/malakor-v1.md#why-it-felt-clunky-measured), in short:
- the boss could only be hit in fixed recovery windows;
- he never moved;
- half of each cycle was one repeated arena hazard;
- every move left the same opening;
- the tells were coloured floor boxes, not poses.

## 1 · The formula: the wing as a lead-up

Hollow Knight's areas teach the boss before the player meets it. Each wing follows this order.

1. **Arrival sets the theme.** The first room shows the wing's material, colour, sound and main hazard with no danger. Furnace light and the hiss of a grate tell the player what this place is before anything attacks.
2. **Enemies teach the boss's verbs.**
   - Each regular enemy introduces one action the boss will ask for: jump a low sweep, pogo over a lunge, punish a weapon stuck in the floor, read a sound cue.
   - Each enemy has one clear tell and one clear answer.
   - By the arena door, the player has practised every answer the fight needs, just not all at once.
3. **Hazards teach timing.** Periodic hazards (grates, drips, swinging chains) teach the rhythm the boss uses. A drip that lands on a marked glow in the corridor becomes the phase-two ceiling rain.
4. **The story foreshadows.** Wreckage, corpses, writing and the Confession tell the player who the Keeper was before they meet him. In Hollow Knight the player finds a boss's history in the rooms around it; ours hides the followers' Confession in the wing.
5. **A checkpoint, then a short runback** (our rule; Hollow Knight is not always this kind).
   - A rest station sits one or two rooms before the arena.
   - Getting from it back to the fight takes under about 20 seconds and needs no hard platforming.
   - Losing should send the player straight back to learning the boss, not to the corridor.
6. **A quiet antechamber.** The last room before the arena has no enemies and its own sound (the anvil stops ringing). It is the breath before the fight.
7. **The reveal.** The doors seal and the boss moves first (rises, turns, drops in). His name and title appear. The music starts on his first move.
8. **The aftermath.** The arena opens. There is a reward, a story beat (here the Relic drawing the Sin, and a Door lock breaking) and a quick way home: a shortcut or lift back toward the hub.

## 2 · The formula: the arena

- **One screen, fixed camera.**
  - A flat floor wide enough to run from the boss, with solid walls on both sides.
  - Most Hollow Knight arenas are about a screen wide; their walls matter, because bosses use them and players climb them. Our camera rule already fixes the view.
- **Few platforms, and only for a reason.** Add a platform only if a move is answered by going up. Otherwise the floor and walls are the whole arena.
- **The arena can change by phase.** The floor breaks, hazards switch on, or the room narrows. This makes the next phase feel new without new rules.
- **Hazards come from the boss.** Arena hazards are triggered by the boss's moves or by the phase, never by a timer the player can't see.
- **No offscreen attacks.** Everything that can hit the player starts inside the frame.

## 3 · The formula: the boss

- **Always hittable.**
  - The Vessel's blade lands whenever it connects, during tells and attacks as well as recoveries.
  - The risk is trading: swing at the wrong time and you take a hit.
  - This single change ends the "tank you wait out" feel.
- **Contact hurts.** Touching the boss costs a [Ward](STORY.md#mechanics-in-the-story) (one unit of the Vessel's health), as in Hollow Knight. Bosses must therefore leave a way past: jump over, pogo over, or run under a leap or through a gap. The base dash has no invulnerability, so it is never the answer to a body.
- **Small move sets.**
  - Three or four moves in phase one; one or two more in each later phase.
  - Each move has **one tell, one answer and one punish**:
    - the **tell** is a body pose and a sound;
    - the **answer** is a verb the player has (jump, pogo, dash, wall climb, get behind);
    - the **punish** is a window that fits how committed the move was.
  - A light jab gives a hit or two. A wall-slam stun gives a full combo.
- **Tells are poses first.**
  - A wind-up the player reads from the silhouette (arm back, crouch, weapon glow), then a sound cue.
  - Floor markings are only for area attacks (where the molten drops land).
  - Tells last at least 18 ticks for close moves and 30 or more for big ones. Faster tells come later in the fight, not first.
- **The boss moves.** He walks, leaps, charges and backs off. Spacing is part of the fight, and so is getting behind him.
- **Move choice reacts but isn't random noise.**
  - Weighted picks that depend on distance and position (close: cleave; far: charge or sweep; behind: turn or back-swipe).
  - No move twice in a row.
  - A short fixed opener so the first seconds are learnable.
- **Stagger.** Enough hits in a short time make the boss kneel for a free combo. Aggression is rewarded, but the stagger never lets the player skip learning the moves.
- **Phases are beats.** At set HP the boss stops, something changes (armour breaks, the arena changes, the music lifts) and the next phase adds speed, combos or a new move. There are no hidden phases.
- **Length.**
  - The first boss takes about 90 seconds for a player who knows the fight and about 25 to 30 hits. Later bosses take longer.
  - Hits on the Vessel cost one Ward; some late-phase finishers cost two.
- **Fairness checks for every move.**
  - It is readable at 640 × 360 with no HUD.
  - It can be avoided with the base kit and zero Relics.
  - The answer can be learned in one or two tries.
- **One gimmick per Keeper.** Every fight has one signature idea the player remembers:
  - a charge that stuns him on the wall;
  - a duel that becomes a duet;
  - a boss who can only be reached by riding his own hazard.

  This is how Hollow Knight's bosses stay distinct even with similar move counts.

## 4 · Our twist

- **They were heroes.** Each Keeper fights like the champion they were, twisted by their Sin.
  - The pattern carries the hero: an executioner's precise strikes, a choir angel's harmonies, an assassin's footwork.
  - The Sin is the corruption on top: Wrath overheating, Pride refusing to fall, Envy copying the Vessel.
- **The level-down rule shapes every fight.**
  - The Vessel loses a Relic before entering each wing, so it is weaker at each new boss.
  - Each fight must be beatable with what is left and with nothing. The verifier proves this with zero Relics.
  - Later fights should lean on the base kit (jump, wall jump, pogo, dash).
- **The end beat is mercy, not a kill screen.** At zero HP the Keeper kneels, the Relic draws the Sin, and a lock on the Great Door breaks. One short line from the Keeper shows the hero underneath. It is plain words, per the dialogue rules.
- **Confessions sit in the lead-up.** The followers' page is hidden in the wing behind a saint's face, so the player can meet the Keeper's past before the fight.

## 5 · Malakor, the Iron Executioner (proposal)

Owner notes (2026-12-05):
- a heavy, rhythmic brawler like False Knight mixed with Traitor Lord;
- slow to turn, which rewards getting behind him;
- a Chain-Sweep and an Anvil Slam;
- Overheated at 50%, with molten drops falling from the ceiling chains.

This proposal keeps all of that and adds the bull charge from the owner's 2026-12-06 note.

### Who he is in the fight

He was the Church's High Executioner, who turned his brand on the throne when he saw the demon's shadow. Wrath shows as heat: his armour glows as the fight goes on until it bursts. He fights with an executioner's discipline: big, deliberate, never wild until Wrath takes over in phase two.

### The arena: Cinder-Anvil

The owner's notes call it the Great Smelting Crucible.

- **Layout.** One screen, 640 px wide. A flat stone bridge spans the width over the molten pit, which glows up through the cracks.
- **Walls.** Two chain-winches form the side walls. They are tall, solid and climbable.
- **Anvil-altar.** A low anvil-altar stands at the centre, 24 px high and 32 px wide. The Vessel can stand on it. It breaks on his first slam in phase two.
- **Ceiling.** Chains hang from the ceiling. In phase two they drip molten iron.

### Body, turning and ways past him

Sizes here are V2 pixels. The redesign is exempt from the ×4/3 rule that AGENTS sets for ported bosses; V1's body was 66 × 111 V1 px.

- **Standing body.** About 64 × 96 px. The Vessel is 8 × 16 and jumps 43 px, so it can neither jump him nor pogo off him while he stands.
- **Charging body.** He charges head-down, bent low at 64 × 36 px. The Vessel's pogo triggers only when its feet cross a target's top, so a charge must stay below the jump's 43 px rise with a margin. 36 px leaves 7 px. The bounce (30.5 px with the Oathblade) carries the Vessel over his back.
- **Turning.** He turns slowly: 20 ticks, with a visible plant of the feet. Standing behind him is the safe, aggressive spot, and the Back-Hack is his one answer to it.
- **Ways past him.**
  - Over the Brand Charge, by pogo.
  - Under the Anvil Slam's leap, running beneath his arc.
  - During a wall stun, when he faces the wall.

  The base dash has no invulnerability (only the Veil gives it), so dashing through him is never an answer.

### Phase one

| Move | When | Tell (pose · sound) | Active | Answer | Punish |
| --- | --- | --- | --- | --- | --- |
| **Chain-Sweep** | 80–240 px in front | Rears back, chain glows white, chain rattle (30 ticks) | The chain runs along the floor to 240 px in front, 10 px tall, at 8 px a tick. It then yanks back at 8 px tall. | Jump the sweep, then hop the return. | 30 ticks while he gathers the chain |
| **Anvil Slam** | Any range | Deep crouch, hammer raised, rising groan (32 ticks) | He targets the Vessel's x at the **start** of the tell and leaps over 40 ticks (apex 120 px). The landing hits 72 px wide and 40 px tall. Shockwaves 12 px tall run both ways at 3 px a tick to the walls. | Run clear of the marked landing (about 60 px of running in the tell alone), then jump the shockwave. Or run under his arc to get behind him. | 50 ticks: he pulls his hammer from the floor |
| **Brand Charge** (the gimmick) | 200 px or more | Lowers the glowing brand, scrapes a foot twice, bull's snort (36 ticks) | Charges head-down (64 × 36) at 4 px a tick to the wall he faces, about 2 seconds across the arena. The impact hits a box 48 px tall at the wall. | Jump and pogo off his back. Or climb the wall he is charging at until the Vessel's feet are at least 48 px up, about one and a half kicks. | **Wall stun:** 100 ticks reeling, helmet ringing, back to the Vessel. This is the best opening in the fight. |
| **Back-Hack** | Vessel behind him, within 48 px | Shoulder twitch, short grunt (18 ticks) | A swipe 48 px behind, 40 px tall, for 6 ticks. | Step back or jump. It is short and only behind him. | 24 ticks |

- **Opener.** Fixed: a Chain-Sweep, then a Brand Charge, so the first ten seconds teach the gimmick.
- **After the opener.** He picks by distance, never the same move twice in a row.
- **Reaches are first numbers.** The builder's verifier traces must show each answer working with the real controller, at zero Relics.

### Phase two: Overheated (at 50% HP)

- **The beat.** He roars, the chestplate bursts in a shower of sparks, and his body glows. The music lifts.
- **Faster and harder.** Recoveries shorten by about a third. The Chain-Sweep chains into a second sweep the other way.
- **Ceiling rain.** Each slam and wall stun shakes three molten drops from the ceiling chains. Each drop gets a glowing floor mark 16 px wide first (24 ticks) and leaves a pool for 90 ticks. Drops never land within 40 px of the Vessel's landing spot after a pogo.
- **The anvil-altar breaks** on his first slam.
- **New move: Brand Leap.** Two Anvil Slams in a row. Each landing burns his brand into the floor as a glowing sigil, which erupts into a 48 px column 30 ticks later. The Vessel has to keep moving between marks. The second slam leaves the long recovery.
- **Wall turnaround.** After a wall stun in phase two he may turn and Chain-Sweep from the wall. The stun's punish window always comes first.

### HP, stagger and length

- **HP:** 470.
  - The Oathblade does 20 a hit, minus 2 for each Relic given, as in V1.
  - At the Wrath wing (one Relic given, 18 a hit) the fight is 26 hits, about 90 seconds once learned.
  - At zero Relics (6 a hit) it is 79 hits. That is beatable, and the verifier must prove it, but long. The level-down damage curve needs a decision when combat is tuned.
- **Stagger.** 5 hits within 2 seconds make him kneel for 70 ticks. The 100-tick wall stun fits five 18-tick Oathblade swings.

### The end

He drops to one knee and bows his head for the axe, as an executioner would. The Censer of Wrath draws the Sin. His last line is plain: he thought the Church had finally sent someone to finish the job he started.

### Lead-up in the Iron Cinder-Quarry

The route is WORLD's: Furnace Walk, Slag Stairs, the Offering Floor, then Cinder-Anvil. No rooms are added.

| Room | Teaches | How |
| --- | --- | --- |
| Furnace Walk | Jump a low sweep | The **Slag Warden** (Milestone 3's one enemy type) sweeps low along the floor: the Chain-Sweep in miniature. Later, periodic furnace grates teach timing. |
| Furnace Walk, far end | Pogo over a low runner | A slag cart rolls along a rail at a readable pace, 36 px tall like the charge. Pogo off it to cross; it is a hazard, so pogoing off it is allowed (AGENTS). This is the Milestone 3 stand-in for the owner's Slag-Hound. |
| Slag Stairs | Watch the ceiling | Molten drips from hanging chains land on glowing marks: the phase-two rain in miniature. Yseld's Tally (C1) sits in the Assayer's Loft above. |
| Offering Floor | Rest, then breath | A rest station near the start. The runback to Cinder-Anvil is the rest of this room. Its far end is the quiet antechamber: no enemies, earlier Vessels lying chained and broken by the door ("Earlier Vessels went down; none came back"). The anvil sound from the arena stops when the Vessel arrives. |

The owner's Slag-Hound and Chain-Warden (a manacle that sticks in the floor) join in Milestone 4 with the other wings' enemies.

## 6 · Seeds for the other Keepers (not designed yet)

These are one-line hooks to keep the gimmick idea in view. Each Keeper gets its own proposal before its Milestone 4 region.

- **Syrinx, Envy (the assassin and dancer):** the owner's "Mantis Lords type" idea, with our own beats. She fights alone with fast, readable footwork. Each time the Vessel lands a clean hit, Envy splits off a reflection that copies the Vessel's last moves, so a careless player builds their own crowd. Breaking a reflection with a pogo restores the duel.
- **Vorag, Gluttony (the beast):** suits a brute, but must not repeat Malakor's charge. For example, he submerges in the tide and has to be baited out.
- **Aurelia, Pride (the angel):** an aerial fight in a vertical belfry, reached by wall jumps. The Vessel has already given up the Wings of Pride, its double jump, before her wing.
- **Obediah, Sloth (the clockmaker):** a fight against the Great Pendulum's rhythm, where hitting him slows the clock.
- **Midas-Vane, Greed:** the more you hit him, the more coins he scatters as hazards. Greed punishes greed.
- **Ignis, Lust (the blind singer):** she tracks sound, so the Vessel's attacks give it away. Sweeping beams from heart-censers.

## 7 · What changes in the plan

- [PORTING](../PORTING.md) said to port every V1 boss exactly and compare V2 to the V1 trace. Bosses are now **redesigned**, not ported.
  - The V1 traces stay as records of what each Keeper was.
  - Each Keeper gets a design here, owner approval, then a build with its own verifier traces (tells, active windows, punish windows and a zero-Relic avoidance replay).
- Milestone 3 builds Malakor from this design once the owner approves it.
