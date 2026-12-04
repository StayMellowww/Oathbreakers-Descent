# Oathbreaker's Descent
## Master gameplay and systems specification

The player begins as the Church's finished masterpiece. In the first courtyard they can cross a broken bridge in a single airborne dash. On their last visit they can cross the same break by striking the little funeral lamp beneath it. The lamp must be visible on the first visit. Discovering what one's hands can still do is the central pleasure of the game.

Team Cherry describes interconnected exploration and reflex-driven combat in *Hollow Knight*. Dark Star describes choosing what to sacrifice before a boss in *SINNER*. Our design takes the first game's return journeys and the second game's pre-fight cost as its starting points. The following dimensions, encounters and balance values are original production targets. [Team Cherry](https://www.hollowknight.com/) · [Dark Star's developer description](https://store.steampowered.com/app/691280/SINNER_Sacrifice_for_Redemption/)

### Campaign contract

Wake at the Narthex font with seven Relics, a full Vessel and the Oathblade in slot I. Examine any of seven accessible arches. Each wing teaches a traversal verb, offers a rest at the threshold, and ends at a named altar. Preview the exact three stat changes, ability loss, and boss name. Accept **Impale** or **Step away**. Impalement opens that gate forever and immediately changes the body, including on retreat or death. The Ring displays an effigy of the actual Relic left in the distant altar. Arena entry is a separate interaction. The threshold remains accessible from either side after victory.

The seven Sins can fall in any order. An opened gate may be left pending while the player works on another. Defeat awards one associated Remembrance directly to the ledger, lights that spoke at the Ring, and opens the arena exit. Return to Cassian to forge a weapon free of charge. Each weapon offers another way to land a hit while the shared damage budget contracts. Five optional, revisitable Confessions turn the Church's evidence against its lieutenant. Seven Sin deaths open the Abyssal Descent. Vespera takes no eighth sacrifice. See [hub, forge and endings](NARRATIVE_AND_NPCS.md).

### Exploring the spokes

The first courtyard is a voluntary rehearsal. A broken span shows a sloped road below, a white-collared lamp, and a gold feather carved over the high route. The player can reach the next font without taking damage. The Ring names the seven costs in advance. On the first altar preview, show both today's loss and the projected 30 HP, 30 Soul and 6 power of the last Vessel.

Three ground-level service passages link pairs of lever landings: Foundry ↔ Mint via the assay flue, Choir ↔ Belfry via the rope walk, Refectory ↔ Hospice via the linen cartway. Each passage is a flat corridor between flush 32 px pads. A counterbar can be lifted from either end and remains lifted. The Gallery's paired mirrors open a level loop back to its own entrance. These paths permit another wing visit before returning to the hub, and each endpoint still has its independent Narthex route. A target outside the demo manifest shows a stone wall.

A wing puts ordinary enemies in side aisles before its threshold. A **taper bearer** (18 HP) raises a snuffer for 24f, thrusts 20 px for 6f, then recovers 24f. A **roll clerk** (24 HP) holds a sheet overhead for 32f, throws a horizontal 6×4 seal at 2 px/f for 36f, then recovers 30f. Bearer contact deals 8 on its frontal strike, the seal deals 6. Both can be passed on foot during recovery. Rest repopulates ordinary foes. They supply primary-hit Soul and practice, with no required drop or mandatory kill count. Put fights on solid landings away from certified arcs. Defeated bosses remain dead.

### Time, control and damage

One frame (f) is one 60 Hz gameplay tick. All windows are inclusive. In a startup/active/recovery triplet S/A/R, active ticks are S+1 through S+A, and the next action starts on S+A+R+1. Positions are internal pixels. Input offers move, jump, attack, down+air attack, technique, focus, guard, dash, swap, interact and inventory. Facing locks at strike startup. Buffer one combat input for 6f, latest press wins. Jump buffer is 120 ms and coyote time is 100 ms. Hold jump through apex for full height. Early release halves remaining upward velocity once. Air steering reaches the same speed as ground steering.

| Impaled | HP cap | Soul cap | Weapon power | Percent of initial value | Typical milestone if clearing each open gate immediately |
|---:|---:|---:|---:|---:|---|
| 0 | 100 | 100 | 20 | 100% | Wake at font |
| 1 | 90 | 90 | 18 | 90% | Sin fight 1 |
| 2 | 80 | 80 | 16 | 80% | Sin fight 2 |
| 3 | 70 | 70 | 14 | 70% | Sin fight 3 |
| 4 | 60 | 60 | 12 | 60% | Sin fight 4 |
| 5 | 50 | 50 | 10 | 50% | Sin fight 5 |
| 6 | 40 | 40 | 8 | 40% | Sin fight 6 |
| 7 | 30 | 30 | 6 | 30% | Sin fight 7 and Vespera, boss 8 |

For unique impaled count s, multiply each initial value by (10−s)/10. Remove ten percentage points per Relic. On impalement, clamp current HP and Soul to the new caps. Damage per registered hit is max(1, floor(power × listed coefficient + 0.5)). Enemies have integer HP and no hidden defense modifier. Soul gain uses the base award in the armory table, capped by current capacity. Font, threshold rest and death respawn refill both caps. Death resets arena actors, projectiles and boss HP, and returns to the last visited font/threshold. Permanent flags and paid gates survive. Simultaneous lethal hits resolve boss defeat first and respawn the player with the award.

Focus costs 18 Soul on completion and heals 12 HP, capped. Hold still on solid footing for 48f, pulse on f48, recover 12f. Movement, damage or release before the pulse cancels freely. Taking an ordinary hit gives 8f stagger and 48f invulnerability from impact. Environmental falls/floor spikes deal 6 and reset feet to last safe shelf, with the same protection. Zero HP uses the checkpoint. A valid downward strike on a marked spike or lamp resolves before hazard damage. Fixed anchors persist through a strike. There is no stamina or equipment-weight budget.

### The seven Sacred Relics

Inputs below are action-relative. Cooldowns count gameplay ticks after recovery. At altar commit retire live effects owned by the paid Relic, clear its charges, then derive stats. Innate actions include run, jump, focus, all weapon attacks and the environmental pogo.

| Altar / Relic | Worn action and exact timing | Consequence and route implication |
|---|---|---|
| Malakor / Censer of Wrath | Every third successful primary attack within 120f of the previous success swings the censer. One ember disc of radius 14 appears at the hit on f1–6 after impact, coefficient 0.50 once per target, then 30f cooldown. Reset chain on proc or timeout. | Breaks the ember chain and extinguishes its disc. Isolated sword hits still earn Soul. |
| Aurelia / Wings of Pride | Once per airtime, a fresh jump press starts a second 32f jump arc with 36 px rise from current feet, beginning on f1. First grounded tick rearms it. | Second jump and feather trail break. Reach the choir stalls by their funeral lamps. |
| Vorag / Chalice of Gluttony | Completed Focus echoes for +6 HP on f54 of the same action, once per pulse, free. Damage between pulse and echo cancels the echo. | Blood cup cracks. The 12 HP pulse on f48 survives. |
| Obediah / Aegis of Sloth | Guard while grounded. Raise f1–3, catch a frontal blockable strike f4–10, lower f11–25. Catch cancels that hit, restores 4 Soul once per use and halts the attacker's movement for 8f if an ordinary foe. Cooldown 30f. | Buckler folds. Waves, floor hazards and rear attacks always require positioning. |
| Midas-Vane / Gilded Crown of Greed | A primary melee Soul award schedules a second transfer of 3 Soul exactly 12f later. One pending transfer at a time. A new hit does not move a pending transfer. | Lose the delayed tithe. Normal weapon yields survive. |
| Syrinx / Veil of Envy | Dash on ground or in air for 10 ticks at 11.5 logical px/tick. Suspend vertical velocity. Veil ignores enemy hits on f4–8. Reuse after 18 ticks and a ground reset, or on a Wings pogo. | Losing Veil removes the protected window. Wings alone grant the ordinary dash. Losing both gifts removes the dash. |
| Ignis / Lantern of Lust | Continuous 80 px warm point light on each gameplay tick. Within 48 px a Confession niche glints on f1–12 of every 60f cycle. No Soul cost. | Personal light radius becomes 0 px and glints cease. Carved niche marks, floor rims and anchor wicks remain visible. |

### Armory and contact contract

A primary swing samples its entire swept angular interval across active frames. Origin is 10 px above the feet. Facing right is 0°, up is −90°, positive angles turn toward the ground. Mirror x when facing left. Sectors are filled slices out to the specified radius. A capsule has circular ends. Multisegment weapons test the union of their segments. A single primary can damage a given foe once unless separate hit beats are listed. One primary earns at most one Soul award total, at first damage to a living foe. No gain from scenery, echoes or techniques. Techniques spend 10 Soul on startup, use the listed triplet, and are available with any Relic count. An underfunded press gives dry feedback and spends no frames.

| Weapon | Primary S/A/R, swept shape, coefficient | Pogo height × on foes / Soul | Technique S/A/R and entity behavior |
|---|---|---|---|
| Inquisitor's Oathblade | 4/5/9, radius 21 sector −65° to +55°, 1.00 | 1.00 / 6 | 6/1/12. Release one seal splinter, 6×4, forward 3 px/f for 24f, 0.75 on first foe. |
| Flayer's Chain-Whip | 7/6/13, three joined 12 px links of radius 2 uncoil through −35° to +15°, 0.85; pierces held shields. | 1.10 / 5 | 9/1/14. Tip flies 3 px/f up to 36 px. On first ordinary foe pull it 12 px over 6f, 0.80. On boss deal only damage. Retract in 6f. |
| Seraphim's Wing-Blades | 3/6/8, paired parallel feather capsules sweep opposite directions through −60° to +60°. Active ticks 1 and 5 each open a 2f hit beat, 0.45 each. | 1.15 / 4 | 5/1/11. Two feathers at ±15°, radius 2, 3 px/f for 22f. Each deals 0.40 once on contact. |
| Lamprey Greatsword | 10/6/18, radius 5 capsule sweeps from 28% to full 28 px reach through −100° to +65°, 1.60 | 1.20 / 9 | 10/1/18. A 22×8 bite at the tip persists 4f. First foe takes 1.10 and a leech returns 3 HP after 12f if player lives. |
| Sanctuary Bell-Staff | 6/5/12, radius 4 capsule extends 12 to 26 px through −15° to +15°, 0.95 | 1.05 / 7 | 8/1/15. A ground wave travels at 2 px/f for 12f, then leaves a radius-12 chime zone for the remaining 24f. 0.85 once per foe. Ends at a floor edge. |
| Aureate Chakram | 5/5/10, radius 5 disc sweeps 17 px from hand through −80° to +70°, 0.85 | 1.25 / 6 | 6/1/12. Radius 5 disc flies out 36 px at 3 px/f then homes to owner at 4 px/f, expires after 36f total. 0.55 once per foe on each leg. |
| Mirage Twin-Spear | 5/4/11, two radius 2 parallel capsules 4 px apart thrust 10 to 30 px at 0°, one shared hit, 1.05. A shadow repeats the thrust 21 ticks later for 0.65 from its original position and direction. | 1.10 / 6 | 7/1/14. Record facing and launch point. Echo the 30 px thrust there 21 ticks later for 3f, 1.00 once per foe. |
| Cinder-Thorn Scythe | 8/7/14, hooked annular sector of radii 6–30 through −110° to +70°, 1.25 | 1.15 / 7 | 8/1/16. Plant a fire ring 18 px ahead on nearest floor within 24 px below. Outer radius 20, inner radius 8; pulses at ages 1, 13, 25 for 0.35 each, expires at 26f. A floor miss withers visibly. |

Spawn techniques on their first active tick. Outbound missiles end at solid walls, the returning chakram turns at its first wall and its spectral return ignores terrain. One live technique per weapon per owner. Reject recast while live. A swap retains its entity, original power snapshot, hit IDs and remaining lifespan. Clear transient entities on room transition or death.

**Downstroke.** All eight weapons share a downward pose with 2f startup, active from f3 until a descending contact or landing, and a 3f recoil on bounce. The visual tip crosses a horizontal plane at the feet. Mechanical probe is 10 px wide centered at the feet, swept through the previous-to-current feet segment on descent. On a foe, deal one primary coefficient (Wing-Blades use 0.90 for this single beat), award one primary yield and launch to 44 px × the weapon multiplier. On static anchors, the rung fixes the rise at exactly 44 px for all weapons, always free. Limit a bounce to one per tick. Release and press again to arm the next strike after recoil. Ordinary solid floors end the action with 6f recovery.

**Two slots.** At any rest, fit distinct owned weapons in I/II. The Oathblade is permanent, at least one slot must be occupied. Swap from neutral on the ground or in the air, 3f draw, active slot changes on f3. No invulnerability, vertical stall or recovery cancel. During an action accept swap only in its final 6f and execute after recovery. A held downstroke must resolve before swapping. Empty second slot gives a click and consumes no frames. The Armory previews both slots while away from a rest.

### Field controls and feedback

Default keyboard bindings are arrows to move/aim down, Space to jump, J to attack, K for technique, L to hold Focus, U for guard, Shift for dash, Q to swap, E to interact and Tab for inventory. Gamepad uses left stick/D-pad, south for jump, west for attack, north for technique, east for interact, left trigger for Focus, left bumper for guard, right trigger for dash, right bumper for swap and Menu for inventory. Down plus Attack in air requests a downstroke. Rebind all actions. Releasing a control before a modal closes never queues that action on resume.

The HUD prints actual HP and Soul beside differently shaped meters. Seven thin socket ticks explain the shrinking maximum. A paid altar retracts one segment from both bars and reads the new power aloud via the accessible status region. Unknown enemy attacks announce themselves by pose, floor marks and cadence. Light hits freeze combat for 45 ms; heavy hits and successful parries freeze it for 85 ms. Impact adds a subtle directional camera punch, capped at 2 px and disabled with reduced motion. A hit plays a short metal or armor accent.

### Encounters

All arenas use a fixed 384 px wide level floor with a 128 px clear jump volume, in a single 480×270 shot. x increases from the left wall. Threshold and post-victory exit are flush with the floor. Entry closes the doors after the player walks to x48. Death reopens the threshold for retreat. Intro lasts 60f. Each named state below runs tell → active → recovery. Numbers are ticks, including pauses for attacks with multiple beats. Hazard tells persist under effects. Projectiles disappear at their stated expiry or the wall. A tell locks its aim at the end of the tell unless an attack states an earlier lock. Movement contact only deals damage where a state declares a hit. Body overlap alone is harmless.

Start each phase at the first entry of its listed cycle, advance one entry per recovery, wrap after the last. At ≤50% HP, finish the current attack, clear hostile entities and change phase over 48f with no damaging contact. HP reaching zero immediately supersedes every state. A boss can be hit during tells, active states and recovery, except while explicitly airborne beyond reach. Each recovery brings the hurtbox within 16 px of standing Oathblade reach for at least the final 16f. Direct hits deal 8 HP, marked floor hazards/projectiles deal 6. Only weapon impacts tagged frontal can be guarded. Telegraphs always pair a visible physical motion or floor mark with a sound. Balancing target at 30 HP is three direct mistakes survived from full health.

#### Malakor, Butcher of the Red Tithe — Cinder Foundry, 150 HP

- **Hook** (26/10/24). Three links straighten with a rattle. A 58×8 hook crosses torso height. Jump its horizontal line, then land by the slack chain. Frontal.
- **Stamp** (32/24/26). His raised heel exposes a white horseshoe. On impact a 6 px high shock travels both ways at 3 px/f. Jump one front and approach through its wake.
- **Furnace** (40/24/28). Divide the floor into four 96 px grate bays. At tell start choose the player's bay and the one two away modulo four. Their central 40 px hiss and show vertical hash marks. Those two strips burn to height 12 for 24f. The 28 px borders of each selected bay stay cold.
- P1 cycle Hook, Stamp. P2 breaks his ankle chain on the transition and cycles Furnace, Hook, Stamp, Hook. The second Hook reverses facing at tell start. Cold grate borders are permanent footing.

#### Aurelia, Precentor of the High Choir — Inverted Choir, 138 HP

- **Quill** (28/24/24). Two feathers cross over her face. Three 4×4 quills travel at 3 px/f in parallel across three lanes at heights 8, 62, 92. Jump the low lane on the bell note.
- **Dive** (30/12/30). The choir stalls lean toward a chalk footprint sampled on tell f1. Aurelia streaks down to that spot, striking a 20 px wide column. Walk 20 px aside and punish her kneeling pose.
- **Antiphon** (36/32/28). Shutter teeth mark two adjacent 32 px floor strips centered on the player's initial position, clipped to the arena. The two strips flash in turn for 10f at active f1 and f21. Step over the first strip's outside edge, or return after its flash.
- P1 cycle Dive, Quill. P2 cycle Antiphon, Dive, Quill, Dive. The final dive aims at the previous footprint. Hanging choir stalls are scenery. The complete fight fits a single jump.

#### Vorag, Host of the Feast — Drowned Refectory, 168 HP

- **Ladle** (28/10/26). A silver spoon traces a 36 px arc at standing height, then slams. Walk out of the outline. Frontal.
- **Gulp** (36/36/30). Vorag pins his napkin down and draws players toward his mouth at 0.6 px/f. A 16 px radius bite snaps on active f30–36. Run against the pull or jump past his back.
- **Spill** (40/36/28). A jar tips into a marked 48 px basin centered at the player's tell-start x. Brine rises 10 px high for the active interval. Move to either lip during the tell. Basins drain completely at recovery.
- P1 cycle Ladle, Gulp. P2 cycle Spill, Gulp, Ladle. Each Gulp makes a second bite at f15–20, announced by a second napkin knot. Vorag's belly stays exposed while the basin drains.

#### Obediah, Warden of the Long Rest — Sepulchral Belfry, 162 HP

- **Toll** (30/48/28). A lifted clapper shows one bright notch. A floor wave, 6 px high, moves toward the player at 2 px/f. Jump toward the warden as the wave passes.
- **Kneel** (34/12/32). A shadow square 30 px wide freezes beneath the player on tell f1. The suspended bell drops straight into the square. Step clear and approach during the lift.
- **Silence** (38/32/26). Two cracked 30 px floor slabs, centered at x128 and x256, shake before sinking 8 px. Their shining cracks hurt on contact until the slabs rise at recovery. The floor underneath remains solid.
- P1 cycle Toll, Kneel. P2 cycle Silence, Toll, Kneel, Toll. P2 Toll sends a second wave 36f after the first, lasting 12f within its 48f active window. Two notches flash during its tell. A full jump lands by f32 and permits a second jump.

#### Midas-Vane, Auditor in Gold — Mint of Widows, 150 HP

- **Balance** (30/20/26). A scale tips left or right. A low coin wheel, 10 px diameter, rolls 3 px/f from the lowered pan. Jump it, then strike the stationary hand.
- **Foreclose** (36/12/28). The ledger draws a 32 px gold rectangle at the player's first footprint. A press stamps that rectangle for 12f. Leave the rectangle before the stamp.
- **Dividend** (42/32/30). Ceiling slots over x64, 160, 256, 352 open. A 12 px wide coin column under each slot falls on active f1–16. On f17–32 a second set falls 24 px to the right. Both sets have floor marks from tell start, solid first and dotted second. The intervals between columns remain safe.
- P1 cycle Balance, Foreclose. P2 cycle Dividend, Balance, Foreclose. Balance releases a second wheel from the same pan 8f later. One jump clears both.

#### Syrinx, Steward of the Borrowed Face — Gallery of Borrowed Faces, 144 HP

- **Borrow** (32/12/26). The two masks replay the player's tell-start facing. Only the mask with a hanging thread strikes a frontal 34×8 thrust. Walk behind the thread or outside its reach.
- **Exchange** (30/10/28). Two mirrors at x96 and x288 show prints. The heavy print picks the destination. Syrinx emerges with a 24 px radius sweep there. Approach after the glass goes dark.
- **Afterimage** (40/24/30). A reflection draws a 28 px circle at the player's starting feet. On active f1–8 it strikes there. A second dotted circle 20 px toward arena center strikes f17–24. Leave both chalk lines.
- P1 cycle Borrow, Exchange. P2 cycle Afterimage, Exchange, Borrow. The false mask also lunges during Borrow with an open hand and no thread. Matching silhouettes make the physical thread essential.

#### Ignis, Keeper of the Last Wick — Briar Hospice, 156 HP

- **Reap** (30/12/26). A thorn draws a 38 px crescent on the floor. The blade fills the marked arc. Walk back through the outer edge during the tell. Frontal.
- **Procession** (36/36/28). Three wax pilgrims 8 px high march as one group spaced 8 px apart at 2 px/f. The foremost bows before motion. Approach and jump the group.
- **Kindle** (40/32/30). Two sconces weep wax onto 24 px beds centered at x120 and x264. Ground thorns rise 16 px, stay for 32f, and fold. Their pale roots remain visible with zero personal light.
- P1 cycle Procession, Reap. P2 cycle Kindle, Reap, Procession. In P2 the pilgrims reverse direction once at active f19, marked by their heads turning on f13. Recovery extinguishes all wax.

#### Vespera, The Hollow Saint — Abyssal Descent, 180 HP

She wears the seven colors the player left on the Ring. Her body remains small enough to reach with the starting sword.

- **Investiture** (36/12/34). She pins a stole to a 32 px wide column at the player's tell-start x. Seven empty armor plates drop through it in one damaging fall. Step clear and cut the unarmored hand.
- **Litany** (36/52/32). Two low 8 px waves leave her outstretched palm 36f apart at 2.5 px/f. Two visible finger movements count them in. Run toward her, jump the first and jump the second from the floor.
- **Unmaking** (44/30/36). Three 20 px stained-glass beams align at x96, 192, 288. Their floor tracks remain luminous throughout. Move into any intervening aisle. On recovery she walks to the nearest aisle edge and bows.
- **Petition** (40/16/40). She lifts the empty Ring behind the player. An outlined 40 px disc at the player's initial footing collapses on active f1–16. Leave during the tell. The Ring splits at the seam and reveals her vulnerable back.
- P1 cycle Investiture, Litany, Unmaking. P2 cycle Petition, Litany, Investiture, Unmaking. In P2 the beams shift 16 px right for active f16–30. Both sets of tracks show during the tell. All hazards expire before the next state. Defeat quiets the pit and returns control at the verdict dais. Ending eligibility never modifies her combat stats.

### Anti-softlock traversal certificate

**Coordinate contract.** Each route is a finite chain of the segments below. Local coordinates use x right, y **up**, measured at the player's foot center. World art and the renderer may invert y once. Body clearance is 10×20. Full ground jump at tick t has height H(t) = 48 × [1 − ((t−16)/16)²], for 0 ≤ t ≤ 32. Continue the same parabola below launch height on a drop. A static pogo substitutes 44 for 48. The tuning name `pogoImpulse = 44px` denotes apex displacement. Downstroke and recoil permit normal steering. Full horizontal command is 1.5 px/tick on the first tick and can stop immediately. Snap a swept descending contact to its plane on the first integer tick at or below it. These equations define the discrete movement contract the engine must match.

**Room grammar and critical path.** Narthex font → level ambulatory → chosen wing door → approach jump J → floor lever and grille → shaft foot F → fixed wick/spike caps → top shelf T → level threshold rest and altar → gate floor → arena. Every arrow works in reverse outside an active fight. Each portal joins flush 32 px pads. The walkable distance between obstacles may vary. The only mandatory discontinuities in each wing are J and the listed shaft. J coordinates give takeoff and landing *centers* on 24 px flat pads. Consecutive shaft entries are absolute centers in a separate local room, beginning at F=(48,0). Each wick presents a one-way strike plane 16 px wide. Spike caps use the identical probe and have a bright collar. T is a 32 px one-way landing shelf. Rungs admit upward passage. Keep at least 32 px lateral clearance to walls and 76 px overhead above every takeoff, including T. A missed rung drops to a catch floor connected back to F by a flat aisle. No enemy, destructible object, timed door or consumable supplies a required step.

| Door / biome | J destination from (0,0) | Ordered shaft centers after F (T marks exit) | Lever action accessible from both faces | Optional faster line |
|---|---|---|---|---|
| Wrath / Cinder Foundry | (32,16) | (72,28), (48,56), T(72,84) | Lower the slag grille | Double-jump to casting balcony |
| Pride / Inverted Choir | (36,20) | (72,32), (48,64), (72,96), T(48,128) | Lower the music stand | Air-dash across the organ loft |
| Gluttony / Drowned Refectory | (30,24) | (72,24), (48,52), T(72,84) | Drain the cistern | Double-jump the dry tank rim |
| Sloth / Sepulchral Belfry | (34,16) | (72,28), (48,60), (72,88), T(48,120) | Pin the counterweight | Dash from the bell carriage |
| Greed / Mint of Widows | (32,24) | (72,32), (48,56), T(72,88) | Release the scale bridge | Double-jump the scales |
| Envy / Gallery of Borrowed Faces | (36,20) | (72,28), (48,60), (72,92), T(48,120) | Turn the mirror grille | Dash past the reflection |
| Lust / Briar Hospice | (34,24) | (72,32), (48,64), (72,88), T(48,120) | Lift the thorn lattice | Double-jump to the roof walk |

All levers are waist-high on flat ground before the obstruction, with a linked handle on the far side. One interaction latches both open permanently. Dead ends of shortcuts drop to a safe pad or reconnect to their entrance. Door locking checks story access only at arena entry. A paid gate remains open at zero Relics, and an unpaid paired Relic always exists to offer. Seven kills open the level pit approach. The descent and return use a manually called 48 px wide lift with handles on both landings and on its deck. Doors open only level with a landing. Reload parks the lift at the player's landing. The hub bridge has a flat lower bypass accessible by ramps, as do both sides of every NPC station. Each of the five evidence niches opens off a flat lever landing and rejoins it on foot.

In matrix order, the intermediate strike surfaces in each shaft are **lamp/spike**, **lamp/lamp/spike**, **spike/lamp**, **lamp/spike/lamp**, **spike/spike**, **lamp/spike/lamp** and **spike/lamp/spike**. Each pair of numbers gives the strike surface center, not the sprite pivot. Wicks and collars stay lit by the renderer's critical-ink pass.

**Numerical witness.** For a rise h, descending crossing time is 16 × (1 + √(1 − h/H)), with apex H. A ground jump gaining 24 px crosses at tick 28 (continuous 27.31). The widest J is 36 px, reachable in 24 ticks. Even combining the most demanding width and rise leaves four ticks between alignment and contact. The actual seven rows leave at least five. Each shaft step has |Δx|=24 and 24 ≤ Δy ≤ 32. Even the smaller H=44 crosses +32 at tick 25 (continuous 24.36). Reach target x at tick 16, stop, arm downstroke at tick 18 (active tick 20). Contact comes at least 5 ticks later. On T omit downstroke. The first step uses H=48 and has more clearance. Downstroke startup can be repeated after each 3f recoil. One-way caps and shelves and a clear head volume make the sampled center trajectory collision-free. Position tolerance at center is at least 3 px even when requiring the entire 10 px foot probe over the 16 px cap.

**Descending contact bound.** With either arc, a plane 24–32 px below launch is crossed on ticks 36–38. A reverse route can therefore cover a 24 px lateral offset well before landing. The return gallery supplies a dedicated flight for each such step, clear of spike crowns and intervening shelves.

**Guaranteed reverse gallery in every shaft.** T extends into an adjacent enclosed stairwell, separated from the rungs by a wall and entered from the top/foot pads. Use switchback one-way landings, centers 24 px apart horizontally, spaced at the same elevations as F, rungs and T. Walking down or jumping up each leg requires ≤32 px rise and 24 px horizontal travel. At worst H=48 crosses +32 at tick 26, giving 10 spare steering ticks. Each adjacent pair occupies its own open flight with a full-height open connector on the landing, so higher flights cannot intercept a jump. A gate at T opens the gallery from above via a permanent lever. A player returning from a gate can always reach it. Descending the gallery, the reverse J jump lands after tick 32, with ≥8 ticks of lateral margin. The certificate uses the gallery for the return in all seven rooms. The optional rung descent is outside the required route.

**Authoring acceptance.** Render these exact collision centers in the room editor overlay. Validate outbound and return at 0 Relics with only the Oathblade, zero Soul, zero personal light, all temporary actors removed, then with each other weapon in the active slot. Check the hub, five pages, both sides of every lever, altar retry after death, gallery after reload and pit lift from both ends. The proof covers the specified room geometry. Collision replay and readability testing are implementation milestones in [the checklist](STATUS.md).

