# Emberwick study (2026-12-04)

This is a play-through study of the public Emberwick demo (`https://xikhar.github.io/emberwick-demo/`). The owner chose it as the base for how our game moves, animates and is laid out. It records observations and measured numbers only. No Emberwick code, art or level data enters this repository. The rig, physics and rooms are our own, written to hit the numbers below. The Vessel, the world and the story stay ours. We do not recreate Emberwick's look, characters or levels.

## How it was measured

- The demo's own debug handle (`window.__pc`) was driven from a headless Chrome over the DevTools protocol, with the URL flags `?skiptitle=1&nohud=1&nosave=1&autopause=0&q=high&seed=1`.
- The game loop was paused and stepped one fixed 60 Hz tick at a time (`__pc.step(1)`). Scripted input went through `__pc.input.hold/release/tap`, and each frame was read back at internal resolution with `__pc.capture()`.
- Real-time play in the launched Chrome ran at only about 10 fps. Tick-stepping made every number below exact and repeatable.
- Recorded:
  - 11 hero sequences (idle for 12 s; run start and stop; turn; full and short jump; ground, up and air attack; dash; flare; heal)
  - a tour of all 15 rooms at full resolution
  - 15-frame clips of 37 enemies
- The captures are third-party screenshots, so they stay in the session scratch folder and are not committed. The driver is a short CDP script and can be rebuilt from this description.

## Screen and world

| Item | Emberwick | Ours before this change |
|---|---|---|
| Internal view | 640×360, integer upscale | same |
| Tile | 8 px | same |
| Room sizes | widths 80, 160 or 240 tiles; heights 45, 90 or 135 rows | at most 45 rows |
| Camera | follows both axes with look-ahead and room locks | horizontal only (owner rule; kept) |
| Hero hitbox | 8×16 (hurtbox inset 1) | 13.3×26.7 |
| Hero drawn height | about 16 px to the hood tip, lantern-staff hand in front | about 21 px plus a 6 px halo |

Emberwick has tall shaft rooms (90 and 135 rows) and a camera that tracks vertically. We keep our one-screen-tall rooms and fixed camera row, an earlier owner decision, but match everything about the body and movement.

## Movement (measured tick by tick)

All speeds are px/s at 60 Hz; divide by 60 for px per tick.

- **Run:**
  - Top speed 120 (2 px per tick, the same as ours).
  - From standing it ramps 20 → 40 → … → 120, reaching full speed on the 6th tick (accel 1200).
  - Releasing the stick decays 120 → 97 → 73 → 50 → 27 → 3 → 0, stopping in 6 ticks over about 5 px (decel 1400).
  - Reversing at speed plays a 3-tick `skid`, braking at 1800 (90 → 60 → 30 → 0), then ramps the other way.
  - In the air, all three rates are multiplied by 0.65.
- **Jump:**
  - Launch at 285; gravity 900. The first logged tick already reads 270.
  - Under 40 px/s of vertical speed, gravity halves while jump is held: a soft hang of about 6 ticks at the apex.
  - A full hold peaks at **43 px** and lands after **41 ticks**.
  - Releasing early multiplies upward speed by 0.45. A 3-tick tap peaks at **18 px** and lands after 21 ticks.
  - Fall speed is capped at 300 (5 px per tick), or 400 when holding down.
- **Landing:** a 7-tick `land` state. You can still move during it; it drives squash and dust.
- **Assists:**
  - Coyote time 0.1 s, jump buffer 0.1 s.
  - Corner correction nudges up to 4 px around ceiling edges.
  - A 4 px ledge pop lifts the hero onto a lip they just miss.
- **Dash:**
  - 3 freeze ticks (`dashStart`, the body stops dead), then 12 ticks at 280 (≈ 4.67 px per tick, 56 px in total).
  - It exits at 160 and carries into the run deceleration.
  - It stays level in the air. Cooldown 0.35 s, 0.12 s of invulnerability.
  - Afterimages trail the body.
- **Other moves:**
  - Wall slide capped at 50; a wall jump kicks out at 140 and up at 285 (rootgrip).
  - Double jump at 240, and a glide capped at a 45 fall (mothwing).
  - Ladders: 60 up, 90 down.
  - Swimming (deepbreath), and a grapple with 96 px range (hook).

## Combat

- **Attack:**
  - 2 startup ticks, 4 active, a 20-tick cooldown, and a 12-tick animation.
  - Slash box 24×18 to the side; 18×22 for up and down.
  - On a hit the hero recoils at 40.
  - Direction comes from the stick at the press: up gives an up-slash, down in the air gives a down-slash (pogo).
- **Slash visual:**
  - A thick cream crescent about 22 px tall with a soft glow halo, drawn on the lunge frame.
  - It thins to a hairline over about 4 frames, leaves a short ember trail, and is gone by tick 10.
- **Pogo:** a down-slash that connects bounces up at 240 and refreshes dash and double jump.
- **Hit feedback:**
  - Hit-stop of 3 ticks on a hit, 5 on a kill, 8 when hurt.
  - Camera trauma 0.15 per hit.
  - Knockback 150 sideways and 180 up, then 1 s of invulnerability with blinking.
- **Resources:**
  - Health starts at 5 (max 9).
  - Energy holds 66; each hit gives 11.
  - **Flare** (33 energy) is a 64 px burst that lights the room and burns webs.
  - **Heal** costs 33 and channels for 0.9 s.

## The hero rig (what makes it read so well)

- **One silhouette, about 16 px tall:**
  - The body is a near-black cloak and a pointed hood whose tip bends back like a nightcap. It stays 2–4 px off the body's centre line.
  - One warm glowing eye (2×2, with a 1 px glow) sits at the front of the hood.
  - The legs are two 1–2 px stubs under a bell-shaped cloak.
  - The near hand holds a short lantern staff, a single warm pixel at its top.
  - No outline colour: the near-black body reads against a mid-value, low-contrast backdrop, and only the eye and lantern carry hue.
- **Drawn fresh every frame, not from a sprite sheet:**
  - Each pose is a set of target points. Each point is driven toward its target by a damped spring with its own frequency.
  - The hood tip and cloak hem have the slowest springs, so they trail every motion.
  - Feet plant during the run (two-bone legs whose thigh and shin are both 2.4 px), and the cloak hem lags in world space.
  - Squash and stretch: 22 % stretch on take-off and 30 % squash on landing, spread over two ticks with a spring (frequency 7, damping 0.35).
  - The body leans with speed (spring frequency 5).
  - Render interpolation between ticks keeps motion smooth at any display rate.
- **Idle:**
  - Breathing of ±1 px.
  - The hood tip drifts on a slow sine; the eye blinks every few seconds (1–2 dark frames).
  - About every 4–6 s it looks around: a 270 ms turn, an 800 ms hold looking back (the eye moves to the hood's rear edge), and a 300 ms return.
- **Run:**
  - The torso pitches forward almost flat (about 35–45°). The hood streams behind like a flag.
  - A long cloak tail flutters in 2–3 px waves.
  - The legs scissor fast with planted contacts; a cycle is about 80 px of travel.
- **Jump:**
  - Stretched and narrow on take-off; at the apex the cloak balloons and the hood flips up.
  - On the fall the cloak sweeps up behind; on landing a 1–2 tick squash plus dust.
- **Attack:**
  - A low lunge: the body drops 1–2 px and leans in, the staff arm sweeps through.
  - Wind-up on ticks 0–1, the crescent on ticks 2–5, recovery to tick 12.
  - The hood and cloak overshoot forward and settle back.
- **Dash:**
  - Three ticks of anticipation squash, then the body flattens into a horizontal smear with a bright streak line.
  - Ember sparks are left behind, and the cloak snaps behind after the dash ends.
- **Light:**
  - A per-frame "sculpt" pass adds a 1 px highlight on the hood brow facing the key light and a rim shadow on the trailing edge.
  - The eye and lantern are emissive, so they bloom.

## Enemies seen

| Enemy | Size | HP | Behaviour states | Read |
|---|---|---|---|---|
| Smotherling | 12×10 | 1–2 | asleep, idle, stalk, windup, lunge, hurt, stun, flee, cowed | Ink-black crawler with a big glowing orb head. It creeps, coils, then lunges. Some are passive and leashed to a home spot. |
| Sootcrow | 12×10 | 1 | perched, ruffle, dive, pullout, return, tumble, dazed, flee | Small black crow on perches. It guards a zone and dives when you enter, then returns. |
| Mossback | 24×14 | 3 | patrol, brace, ram, tuck, flipped, righting, drop | Mossy shell beetle with a glowing sprout. It patrols and rams. Pogo its shell; it flips when hit from above. |
| Puffcap | 12×13 | 2 | asleep, waking, waddle, swell, puff, deflated | Mushroom that waddles, swells and puffs spores. Some are harmless. |
| Lashvine | 8×8 anchor | 2–3 | sway, coil, lash, reel, shy, limp | Vine hanging from the ceiling that whips at anything below. |
| Gloomfly | swarm of 4–5 | 4 | drift, asleep | Moth swarms orbiting lights in the dark; they settle on lamps. |
| Matriarch (boss) | 144×44 | 20 | intro, idle, charge, slam, snap, drop, stagger, phase | Big burrow boss in an arena below a great lamp. |
| Rootmother (boss) | arms 8×8 | 26 | dormant, arms, remains | Heart-root boss with grasping arms and cocoon lanterns. |

Each enemy has a clear asleep/idle read, a tell (`windup`, `droptell`, `coil`, `swell`), a commit and a vulnerable recovery. Most react to light (flee, cowed, settling on lamps).

## Landscape

- **Two regions so far:**
  - **Mosswake:** a scaffold forest. Sun-hazed olive and ochre; timber gantries, cranes, chains, hanging moss; warm mushroom lamps.
  - **Rootway:** under the roots. Dark teal; huge arching roots; cyan glowcaps; wells, mazes and a heart chamber.
- **Composition:**
  - Several parallax layers: a pale fog band behind, silhouetted trunks and pillars mid-ground, and black foreground foliage that crosses the bottom edge.
  - Playable surfaces are lighter, mossy ledges with a crisp top lip. Undersides fade to dark.
  - Light comes from warm point lamps and god-ray shafts. Darkness is gameplay (Tangle Maze is lit only by lanterns and flares).
- **Rooms read as dioramas:** each has a landmark (a crane, a lift, a great lamp) and two to five exits.
- **Renderer:** G-buffer lighting with bloom, shafts, fog, a colour LUT, sky GI and a quality governor. Our Ring renderer already follows this model.

## Game features in the demo

- **Abilities, gained in this order:**
  - dash
  - rootgrip (wall cling and wall jump)
  - deepbreath (swim and dive)
  - flare (light burst; burns webs)
  - hook (grapple to rings)
  - mothwing (double jump and glide)
- **Collectables:**
  - glims (currency) from caches of three sizes
  - embershards (health upgrades)
  - tablets (lore)
- **Checkpoints and NPCs:** lanterns are checkpoints and light sources; the great lamps are big set pieces. NPCs talk in dialogue, and one runs a shop.
- **World objects:**
  - lifts, pallets, levers, glyph doors and switches
  - root gates, barriers, brittle walls
  - steam vents (updrafts), webs, pogo floors
  - hook rings, wind zones and currents
- **Map:** Tab or M opens a room map.
- **Defaults:**
  - Keys: arrows/WASD, Z or Space jump, X attack, C dash, V flare, F hook, E interact.
  - A save system, title screen and pause menu.

## What we take as the base

1. **Body and movement:** the 8×16 hitbox and every number in "Movement", applied in our own physics. Since 2026-12-04 this includes the wall cling and wall jump (slide 50, kick 140 out and 285 up) as a base move. Emberwick gates it behind rootgrip; we do not. Its steering lock was not measured, so ours is a 6-tick lock with a 100 ms wall grace. Combat reach stays at V1 × 4/3, because the Oathblade's 28 px matches Emberwick's 24 px slash from the body edge.
2. **Animation method:** a code-drawn rig rebuilt every frame from spring-driven points, with planted feet, a lagging hood and cloak, squash, lean, blinks, a look-around and render interpolation. Our Vessel keeps its own design: the grey-violet hood, black void with one violet eye, the spiked halo and the owner's effects.
3. **Feedback:** hit-stop lengths, recoil, trauma and the brief, bright crescent that fades fast.
4. **Enemy design rules:** a clear idle, a readable tell, a commit and a vulnerable recovery; light as a mechanic.
5. **Room craft:** layered parallax, lighter walkable lips, dark undersides, warm point lights against a cool haze, a landmark per room.

We do not take Emberwick's names, characters, palette, enemy designs, tiles or level layouts.
