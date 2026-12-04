# Combat rework · December 3, 2026

## Reading the opponent

The Mantis Lords teach a dash, a vertical drop and a returning blade in isolation. Their later combination asks the player to recognize the same entry direction while choosing a landing spot for the next attack. Nightmare King Grimm’s disappearance punctuates short, highly committed appearances. His projectile barrage changes the immediate goal to survival. Pure Vessel’s lifted blade distinguishes a thrust from a sequence of cuts. Jumping over the first cut leaves a decision about the second. The Radiance turns space itself into the opponent: the player reads a beam’s lane, preserves a landing platform, then attacks during an opening. These are design observations. The numerical timings below are authored for the Vessel’s own movement and 60 Hz clock. [Gameplay recording, including Mantis Lords, Pure Vessel, Grimm and Absolute Radiance](https://www.youtube.com/watch?v=rwZmf4u366o) · [Team Cherry on the Grimm encounters](https://www.teamcherry.com.au/blog/the-grimm-troupe-descends)

A keeper alternates its existing physical attack repertoire with a signature hazard. First read its colored tell and the marked lane. Dodge during the release. A solid, grounded or low-hovering body signals the punish window. Spend the opening on blade hits or a Focus channel. Leave the body before the next commitment. Tells and attacks guard the keeper from damage. Time is measured in simulation ticks; hit-stop freezes both sides. Locked volleys remember their origin. A changing lane needs a visible trajectory or a second cue.

| Keeper | Tell, ticks / ms | Invulnerable signature, ticks / ms | Base-kit response | Exposed recovery, ticks / ms |
|---|---:|---|---|---:|
| Malakor | 30 / 500 | Furnace procession, 72 / 1200. Successive marked grates erupt on either side of a cold seam. | Cross to the seam or hop onto the stone gallery. Strike the grounded executioner. | 54 / 900 |
| Aurelia | 26 / 433 | Quill choir, 78 / 1300. The seraph takes flight and sends feathers through alternating vertical lanes. | Read the feathers at the side wall, then stay under the high row or jump the low row. | 48 / 800 |
| Vorag | 33 / 550 | Ossuary tide, 78 / 1300. Acid rises across the floor while the beast submerges. | Take a lower perch or one of the 24 px gaps between flooded channels. Drop beside the exposed jaw after it drains. | 66 / 1100 |
| Obediah | 32 / 533 | Three tolls, 90 / 1500. Expanding rings share the marked clapper origin. | Move away from the center, then jump a ring or pass inside its trailing edge. | 60 / 1000 |
| Midas-Vane | 25 / 417 | Falling mint, 72 / 1200. Coin curtains descend in marked columns with open aisles. | Walk sideways one aisle and keep the exit in reach. | 48 / 800 |
| Syrinx | 23 / 383 | Mirror descent, 66 / 1100. Two reflected dive-kicks follow locked marks in order. | Step outside the two footprints, then turn back on the second landing. | 42 / 700 |
| Ignis | 28 / 467 | Pyre spiral, 90 / 1500. Rotating spokes of embers expand from the lantern choir. | Travel through a gap near the rim, then close in as the lanterns go dark. | 54 / 900 |
| Vespera | 30 / 500 | Saint’s ascent, 96 / 1600. Off-screen spears fall in fixed lanes. From half health, a moving wall divides upper and lower galleries. | Take a clear spear aisle. Pass beneath the high beam or above the low one, then strike the returning Saint. Her three-cut ground dance marks each successive cut. | 60 / 1000 |

## Masks, space and commitment

The eight base caps by sacrifice count are **8, 7, 7, 6, 5, 4, 4, 3** Masks. A damaging hit costs one whole Mask, pushes away from its source, and grants 66 ticks (1.1 s) of immunity. Non-damaging control effects retain their own rules. Focus heals one Mask for 18 Soul. Chalice adds one delayed Mask, and a Lamprey bite heals one. An Ember supplies two permanent maximum Soul, preserving the three-Mask finale. Existing saves convert the surviving fraction of the previous HP cap, rounded up, once. The ordinary Soul and power decay curves continue.

A ground dash is available to the stripped Vessel. Wings or Veil permit an aerial dash; Veil supplies its short invulnerable interval. Both consume the same 39-tick cooldown (650 ms). Landing restores aerial eligibility; a successful descending pogo also clears the timer immediately. Zero-Relic traversal still assumes a single 48 px jump and a 44 px bell pogo. After 73 consecutive ticks overlapping a keeper’s body, the keeper disengages under guard, warns of a close burst, and relocates away from the marked spot. Breaking overlap resets the counter. This check also applies during recovery. Stagger cannot be renewed indefinitely with repeated hits.

## Input and menu contract

Bindings follow physical positions on a standard-mapped controller. Switch lettering follows the physical face-button diamond. Poll the Gamepad API once per presentation frame, capture edges until the fixed simulation consumes them, and neutralize disconnected devices. A radial stick magnitude of 0.22 or less is neutral. Digital directions override the stick. A new key or purposeful pad input selects the prompt family; idle connected hardware leaves the current prompts alone. [Gamepad API and standard mapping](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API)

| Action | Keyboard | Xbox | PlayStation | Switch |
|---|---|---|---|---|
| Move / aim / pogo | WASD or arrows, attack while aiming down in air | Stick / D-pad | Stick / D-pad | Stick / D-pad |
| Jump / confirm | Space / Enter | A | Cross | B |
| Attack | J | X | Square | Y |
| Technique / Focus | K / hold L | Tap / hold Y | Tap / hold Triangle | Tap / hold X |
| Dash | Shift | RT or RB | R2 or R1 | ZR or R |
| Swap equipped slot | Q | LB | L1 | L |
| Interact / back | E / Esc | B | Circle | A |
| Inventory | I | Start or View | Options or Share | + or − |
| Inventory tabs | Q / E (left / right selects an Armory slot) | LB / RB | L1 / R1 | L / R |

North released before 220 ms requests the weapon technique. Holding beyond the threshold requests Focus until release. Menus take ownership of pad edges while open. South activates the selected action, including a second explicit confirmation for a sacrifice or forge transaction. East dismisses the current overlay. The three remaining Relic commands use LT for guard and the two stick clicks for nail art and miracle.

## Acceptance

Start each encounter at its normal trial with three Masks, an empty Soul meter, no Embers, and only the Oathblade. Record the result after both phases. Exercise guard immunity, full recovery lengths, the 73-tick disengage, Mask and dash boundaries, pogo reset, and all 104 directed gallery transfers. Exercise simulated standard controllers plus keyboard through the title, campaign and menus in headless Chrome. Keep the test profile independent of the player’s save.
