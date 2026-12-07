# V2 status

Read this first after any context reset, then [AGENTS.md](../AGENTS.md), [PLAN](docs/PLAN.md), the [change log](logs/CHANGELOG.md) and the latest review ([Milestone 3 package](docs/reviews/m03-package.md)).

**Branch:** `v2/metroidvania` · **Current gate:** Milestone 3 approved by the owner (2026-12-07), with 3.4 and 3.5 included; Milestone 4 started (owner, 2026-12-07) with the Great Door level first: build order and decisions in [M4-BUILD](docs/design/M4-BUILD.md). The 4.1 FAL estimate (Door studies, about $0.20) awaits the owner's approval. Milestone 3 history: started 2026-12-06; steps 3.1 (saves), 3.2 (combat foundation) and 3.3 (reference studies) done; 3.4 (the Wrath wing rooms) built and cleared by critic round 4; the Wrath arch stays in the West Walk (owner, 2026-12-06). 3.5 (the wing teachers) is built and cleared by critic round 3. 3.6 (Malakor) is built, proved and cleared by critic round 3 plus a final fix check; it awaits owner review. The owner kept the anvil-altar rule (it breaks under the first slam or charge that hits it; 2026-12-06). After the owner's playtest the door, the checkpoint (death now returns to the kindled shrine), the shrine art and the Warden's weapon (a spiked weight on a chain, not a rake) were fixed and critic-cleared in three rounds; the owner approved them (2026-12-06). 3.6 is approved. 3.7 (altar, ritual and reward) is built, proved by the verifier, cleared by critic round 3, and approved by the owner (2026-12-06), builder's choices included. 3.8 (forge, Armory and C1) is built, proved by the verifier, cleared by critic round 3, and approved by the owner (2026-12-06), builder's choices included. 3.9 (cues and music) is built and proved by the verifier ([review](docs/reviews/m03-cues.md)). Every cue the game emits now has a procedural voice. 17 cues play recordings over those fallbacks, the wing has furnace and quarry beds, the lock break on the Ring now sounds, and Malakor has a looping theme. The FAL batch the owner approved (one theme, about $1.28) is done. The owner approved 3.9 after listening (2026-12-07), and asked for one fix: Malakor's hitbox ran past his back to his chain. It now matches his drawn body (20 px behind his centre, 24 in front), proved in the verifier. 3.10 (review package) is built: the whole first boss in one story run from the title to the persisted victory and back to the Ring, then Continue, run by the verifier, with traces, a profile and 42 captures; one critic round, cleared after fixes ([package](docs/reviews/m03-package.md)). The owner approved Milestone 3 on 2026-12-07, which covers 3.4 and 3.5. Build order: [M3-BUILD](docs/design/M3-BUILD.md).

Before that: On 2026-12-05 the owner approved the descent backdrops, the hub and the Ring, and confirmed that sacrificed Relics fill and glow in the Ring's sockets. NPC figures are built, and the dialogue was rewritten to the owner's new premise ([STORY](docs/design/STORY.md)); both await owner review. The inventory shell and hub ambience are built; the owner approved the recorded effects. The Malakor V1 baseline is traced, and bosses are being redesigned rather than ported; the owner approved the Malakor design in [BOSSES](docs/design/BOSSES.md), which Milestone 3 builds. The repo was cleaned the same day (Kilo files, V1 `node_modules`, superseded capture rounds; see the change log).

## Milestones

- [x] 0 · Audit — [PORTING](docs/PORTING.md), [PLAN](docs/PLAN.md), [WORLD](docs/design/WORLD.md), [audit review](docs/reviews/m00-audit.md).
- [x] 1 · Feel — 60 Hz loop, scaled controller, WebGL2 presentation, camera, practice chamber and shaft, verifier and capture tools. [Review](docs/reviews/m01-feel.md)
- [x] Pre-2a corrections (2026-12-03)
  - [x] `AGENTS.md` rewritten for V2; `CLAUDE.md` and this file added.
  - [x] Camera never moves vertically; rooms are at most 45 rows. The shaft is now the stacked Shaft Head (80×45) and Shaft Floor (120×45) with edge transitions.
  - [x] Landing shake starts past a standing full jump (owner, 2026-12-05; was 96 px); the 344 px drop still shakes at the 7 px cap.
  - [x] Verifier passes 20 checkpoints; Chrome capture has 24 frames with zero errors.
- [x] 2a · Reference stills (2026-12-03) — [review](docs/reviews/m02a-references.md)
  - [x] Pilot: Nano Banana Edit chosen for the Vessel, FLUX.2 Flash Edit for environments (independent critic agreed).
  - [x] Shortlist round 1 and critic round 2 corrections. 24 images, ≈ $0.74 total.
  - [x] Added `tools/image-metrics.mjs` (PNG palette and framing metrics, no dependencies).
  - [x] Owner supplied Vessel concept sheets (`refs/owner-concepts/`). The owner chose chibi in game and standard for portraits.
  - [x] Owner route: two rounds from the chibi sheet (12 images, $0.48). The critic locks r2 `poses-a` (sprite base) and r2 `stripped-b` with notes, rejects the equipped sheets, and advises no third round. 2a total ≈ $1.22.
  - [x] Owner approved (2026-12-03): the locks, the sprite fitting set (wings, buckler and one glow; chalice, band and veil in portraits only), the accent and lore defaults, and the $1.05 motion budget.
- [x] 2b · Motion and hub (closed when the owner started Milestone 3 on 2026-12-06; the dialogue and title check and the Archbishop's name carry over as open items) — [motion review](docs/reviews/m02b-motion.md)
  - [x] Locked the owner sheets, the pose sheet, the stripped sheet and the Ring crossing in `refs/locked/` with lock notes.
  - [x] Five Kling clips ($1.05): an independent critic marked all of them use-parts, none needing regeneration. 29 keyframes extracted.
  - [x] Vessel rig in code (`src/game/vessel-rig.js`): 14 poses, fitting layers, thorned halo, rim light and slash crescent. Three critic rounds; the last cleared it for owner review. Verifier and capture stages added.
  - [x] Emberwick-style rework after owner feedback: an ink silhouette with no outline, a procedural cape, hood tip and skirt, a 6-pose run, a wind-up pose, quieter accents and a misty greybox backdrop. The critic cleared round 5 for owner review.
  - [x] Round 6 from owner direction: no skin or hand, a hood void with glowing eyes, blinks, and an idle look-around (side, front and back hood views). The critic cleared it.
  - [x] Owner approved the round 6 rig (2026-12-03).
  - [x] Built and lit the Reliquary Ring crossing: a G-buffer renderer with lighting, shadows, fog, shafts and bloom, plus debug views; material modules; the room at `?room=ring`. The critic took two rounds and cleared round 2 for owner review. [Ring review](docs/reviews/m02b-ring.md)
  - [x] Owner approved the Ring crossing with the hub (2026-12-05).
  - [x] Owner supplied a simplified Vessel concept (2026-12-04, `refs/owner-concepts/vessel-simplified.png`). The rig was redrawn to match: a grey-violet hood, a black void with one glowing eye, a floating spiked halo, hand-drawn capes, stick legs, an outline, and effects for the crescent slash, cast sparkles, dash streaks and focus aura. The critic cleared round 8.
  - [x] ~~Owner review of the simplified Vessel (round 8).~~ Superseded: the owner still found it off and asked to match the Emberwick demo.
  - [x] Emberwick base (2026-12-04). Played and measured the demo; the study is in [docs/reference/emberwick.md](docs/reference/emberwick.md). Movement now follows the measured profile (8×16 body, `MOVE` in `physics.js`). Rooms were re-cut to 32 px rises. The Vessel is a live spring rig with planted legs and a lagging cape. Critic rounds 9–13: round 13 is cleared.
  - [x] Owner approved the Emberwick-base movement and the round 13 Vessel (2026-12-04) (`docs/reviews/m02b/rig/rig-sheet-r13.png`, `rig-motion-r13.png`, `captures-r13/`; play at `/v2/`).
  - [x] The owner asked to go ahead with the hub while the Ring decision is open (2026-12-04). The brief: keep the layout close to the main ref, use the Emberwick notes in our style, add Emberwick's wall jump so big gaps stay, and plan for NPCs. [Hub review](docs/reviews/m02b-hub.md)
    - [x] Wall cling and wall jump as a base move, available from the start. The owner confirmed this on 2026-12-04: every ability is available from the start, because progression is a level-down system.
      Details: slide 50, kick 140/285, a 6-tick lock and a 100 ms grace. AGENTS.md now counts it for zero-Relic routes.
    - [x] Doors between rooms: walk doors, and Up-to-enter doors with a chevron cue.
    - [x] West Walk, East Walk, Choir Gallery and Undercroft: 120×45 lit rooms composed from the main ref, with parallax.
    - [x] NPC stations (Cassian's forge, Maelis's confessional, Vespera's perch, Roland's desk) and six sealed trial arches. The Abyssal lift is sealed.
    - [x] The verifier replays a zero-Relic route through every door, station and arch: 63 checkpoints and 11 wall jumps.
    - [x] Critic round 1: one more round. All ten findings applied, including cutting the slab staircases in favour of wall climbs.
    - [x] Critic round 2: ready for owner review. Polish applied; the final captures are round 3.
    - [x] Owner playtest (2026-12-04). Lighting approved. Added the Vessel's always-on light, which reflects on background walls, and the air dash from the start.
    - [x] Detail pass (2026-12-04): grid-derived moss, frost, cracks, rubble, webs and crystal clumps; tracery glass, candles, crown masses and foreground. Two critic rounds; findings applied. The renderer now instances rects. [Review](docs/reviews/m02b-hub.md#detail-pass)
    - [x] Backdrops after the owner's brief (vast landscape, crumbling architecture, foliage, flowing water): `hub-backdrop.js`, with three or four parallax depths per room and animated falls and river. [Review](docs/reviews/m02b-hub.md#backdrops)
    - [x] Backdrop critic rounds 1–2: all findings applied. Round 2 cleared it for owner review after one bug fix, which is applied. Final captures: `docs/reviews/m02b/hub/backdrop-r3/`.
    - [x] Fill pass after owner feedback (empty sky and stone, water from nowhere, floating arches): water sources, grounded arcades, a ghost-tower sky with chains and birds, wall relief and solid dressing (`hub-dressing.js`). Three critic rounds; approved. [Review](docs/reviews/m02b-hub.md#fill-pass)
    - [x] Walkable stairs, the Ring sky and shelf supports (owner feedback): one-tile risers step up and down without a jump, the Vessel is drawn on a smoothed ground line, rubble ramps, supported shelves, and the Ring uses the layered landscape. [Review](docs/reviews/m02b-hub.md#walkable-stairs-the-ring-sky-and-shelf-supports)
    - [x] Ring detail pass (owner request): glass, wall relief, the water arcade, solid dressing, grid detail, candles, crown and foreground in the Ring. One critic round; fixes applied. [Review](docs/reviews/m02b-hub.md#ring-detail-pass)
    - [x] Window tracery (owner feedback): the great facade window has a stone tracery head, a cusped rose and four lights; the open windows have twin lights, a quatrefoil head, colonnettes and a sill. Two critic rounds; approved. [Review](docs/reviews/m02b-hub.md#window-tracery)
    - [x] Owner playtest fixes (2026-12-04): the Undercroft stair door and the Ring deck door are set into walls, lanterns swing as pendulums on their chains, water reflects (renderer present pass), and the Choir floor is a flooded basin with stepping stones and drowning. Two critic rounds; approved. [Review](docs/reviews/m02b-hub.md#flooded-choir-reflections-doors-and-lanterns)
    - [x] Backdrop redesign for the descent (owner brief 2026-12-04): FAL concepts (≈ $0.72) locked in `refs/locked/descent-*.png` ([review](docs/reviews/m02b-hub.md#descent-concepts)), then drawn in code ("Yes, build it"). There are five parallax depths per room, with detail rising toward the camera. Falls come only from spouts, trees are frosted, and the great window sits on the massif depth. The capture tool now checks that the window stays whole (Ring 1/1, East 33/33, Choir 21/33, accepted) and that falls are visible. Three critic rounds, plus the round 3 quick fix. Final profile: CPU p95 1.4 ms, GPU p95 5.5 ms. [Review](docs/reviews/m02b-hub.md#descent-backdrop-build)
    - [x] Ring layout fixes and window tracery (owner, 2026-12-05):
      - Ring lower left: the floating step is gone, and the terrace is reached by wall jumps. The Undercroft gatehouse and door (now x 164) stand against the terrace block.
      - Ring top right: the glass is clear of the loft door.
      - The great window now uses the locked Choir guide's tracery: a ringed rose, quatrefoils, pointed lancets and sub-arches.
      - Stained glass and the great window show broken panes.
      - Two critic rounds; cleared. [Review](docs/reviews/m02b-hub.md#ring-layout-fixes-and-window-tracery)
    - [x] Layered backdrops and the graveyard foreground (owner, 2026-12-05, after `refs/owner-concepts/layers-*.webp`; the fog-bank pass was scratched):
      - Each depth's feet dissolve into its own fog band, drawn in the lighting pass. The values step from the pale far skyline to near-dark ruins, under heavy cloud.
      - The foreground is a near-black graveyard bank (headstones, crosses, tombs, about one mausoleum, arch or dead tree per screen) against a violet glow.
      - Two critic rounds; cleared for the owner. Profile: CPU p95 1.2 ms, GPU p95 5.8 ms. Final captures: `docs/reviews/m02b/hub/layers-final/`. [Review](docs/reviews/m02b-hub.md#layered-backdrops-and-the-graveyard-foreground)
    - [x] Foreground quality pass and the Ring fence (owner, 2026-12-05): crumbled arcade-block arches, clean headstones grounded on mounds (fixed a draw offset that floated them), shrubs between graves, a wrought-iron fence behind the Ring, and higher water under the Ring deck, whose arcade now meets the deck flush with footed piers. Captures: `docs/reviews/m02b/hub/fore-qc/`.
    - [x] Ring statue redrawn as a hooded saint with a sword, and the great windows dimmed (owner, 2026-12-05). Captures: `docs/reviews/m02b/hub/statue-window/`.
    - [x] Owner approved the descent backdrops (2026-12-05) (`docs/reviews/m02b/hub/descent-final/`).
    - [x] Owner approved the hub and the Ring (2026-12-05) (final captures: `docs/reviews/m02b/hub/flood-r3/`, `windows-final/`, `ring-detail-r2/`, `fore-qc/` and `statue-window/`).
  - [ ] NPC figures and dialogue, inventory shell, hub ambience, and the Malakor V1 baseline (unblocked by the hub approval on 2026-12-05).
    - [x] NPC figures and conversations (2026-12-05): four code-drawn figures with idle work loops, a talk cue, and the ported dialogue box at the top of the screen. The dialogue was rewritten at the owner's direction so the plot is clear from the NPCs (standing questions per NPC). The verifier drives every conversation. [Review](docs/reviews/m02b-npcs.md), first captures pruned; final captures `docs/reviews/m02b/npc/r7/`.
    - [x] Critic round 1 (one more round): every finding applied. NPCs now read a separate campaign record, so the practice build's stripped Vessel no longer skews their lines. Also: plot gaps and contradictions fixed, a true anvil, Maelis's blindfold, and the box drops below a high speaker. Captures `docs/reviews/m02b/npc/r6/`.
    - [x] Critic rounds 2 and 3: findings applied; round 3 cleared it for owner review.
    - [x] Narrative revision from the owner's lore notes (2026-12-05): the Archbishop, the Great Door with the Ring at its centre, Sins as weight, the new titles and arcs. [STORY](docs/design/STORY.md). Dialogue rewritten; one narrative critic round, all findings applied. [Review](docs/reviews/m02b-npcs.md#narrative-revision-owner-2026-12-05)
    - [x] Story follow-ups (owner, 2026-12-05): arch altars approved, ten years, Cassian's pride stage, seven Confessions with Roland's replies. [Review](docs/reviews/m02b-npcs.md#story-follow-ups-and-the-prologue-owner-2026-12-05)
    - [x] Prologue (Church's version, seven panels, skip confirmation, plays once). Critic round applied.
    - [x] Prologue art (owner, 2026-12-05: "Ship generated panels"; AGENTS.md exception added). Six Nano Banana panels in `assets/prologue/` (provenance in its README), picked by an independent critic; Betrayal and Wings were regenerated once. ≈ $0.93 total.
    - [x] Prologue restyle (owner): pixel art after the owner's workshop concept, the Vessel workshop scene, a full-screen descent panel with the charge above the Vessel, and a placeholder note on betrayal. Critic-picked, ≈ $0.84.
    - [x] Prologue from the owner's mockups: eight panels in the owner's order, five of them the owner's own art, with wings and a black Vessel generated to match (≈ $0.24).
    - [x] Prologue fixes (owner): the miracle with clean sides, a sharper descent, the Vessel floor repaired, and text matched to every scene (≈ $0.60).
    - [x] Title screen after the prologue (owner): the clean descent art, the title, New Game, and Continue (greyed out until saves exist). Returning players open on it.
    - [x] Owner review of the NPCs (2026-12-06): figures approved. Dialogue reworked as asked: no quotation marks, and trust-gated topics so the NPCs keep to the Church's version at first and open up as Keepers fall and Confessions are found. [Review](docs/reviews/m02b-npcs.md#trust-gated-dialogue-owner-2026-12-06)
    - [x] Title screen rework (owner, 2026-12-06): large pixel-lettered gold logo, ruled tagline, centred menu with cursors, key hints; the descent art recentred on its beam. [Review](docs/reviews/m02b-npcs.md#title-screen-rework-owner-2026-12-06)
    - [ ] Owner check of the reworked dialogue and title screen. Still open: the Archbishop's true name.
    - [x] Inventory shell: a read-only overlay with three tabs (Relics, Armory, Confessions & Remembrances). I or View/Start opens it, and the game pauses. Critic round applied. [Review](docs/reviews/m02b-inventory.md)
    - [x] Hub ambience (owner): recorded room beds, falling ash, door fades and room-edge dips, and Cassian's anvil clang on his hammer's strike. Recorded effects were generated with ElevenLabs SFX v3 via FAL and ship by owner exception (≈ $0.51), including a remade sword swing and a heavy landing. The owner approved the effects on 2026-12-06; Roland's quill was added after (≈ $0.01). [Review](docs/reviews/m02b-ambience.md)
    - [x] Music trial (owner, 2026-12-06): a looping title theme on the prologue and title screen, and two quiet hub layers (organ, choir) that drift in now and then with long silences between. ElevenLabs Music v2.5 via FAL, ≈ $3.90. The owner chose title candidate A and approved the music on 2026-12-06; the first hub layer comes 15 s after reaching the hub. [Review](docs/reviews/m02b-ambience.md#music-trial-2026-12-06)
    - [x] Landing shake (owner): any fall deeper than a standing full jump shakes, harder the deeper, up to 7 px. The shake now moves the finished frame, which fixes the white line at the top of the screen.
    - [x] Malakor V1 baseline traced (2026-12-06): `tools/trace-v1-malakor.mjs`, repeatable. [Record](docs/reviews/baselines/malakor-v1.md)
    - [ ] Boss redesign (owner, 2026-12-06): bosses follow the Hollow Knight formula with our story, not a V1 port. [BOSSES](docs/design/BOSSES.md) holds the study; the owner approved the Malakor design on 2026-12-06. Weapon damage is now fixed at 20 a hit whatever Relics are given.
- [x] 3 · One boss (owner approved, 2026-12-07) — [build order](docs/design/M3-BUILD.md), [review package](docs/reviews/m03-package.md)
  - [x] 3.1 Saves (2026-12-06): `src/engine/storage.js` is the one persistence boundary (localStorage, a previous copy, revision check, V1-style validation). New Game starts a story Vessel in the Narthex with every Relic worn (8 Wards) and saves at once; New Game over a save asks for a second press; Continue resumes at the checkpoint. Arriving in a Narthex room saves the checkpoint; death returns there with full Wards and counts. `?room=` and verify keep the stripped practice Vessel, which saves nothing. Verifier `saves` check; checked in the browser.
  - [x] 3.2 Combat foundation (2026-12-06): `src/game/actors.js`, a shared actor base for enemies and bosses: a falling body pushed through the room's tiles, the hurtbox contract the Vessel's strikes and pogo already read, a knockback per hit (none for heavy kinds), contact that costs one Ward, a 2 s hit log for stagger, a fading death. The Vessel's slash, pogo, techniques and effects now test every target in the room. Rooms can author `actors`; a dead one stays cleared for the life and returns on rest, death or load. Two plain kinds (`dummy`, `walker`) for tests; `?room=chamber&actors=dummy,walker` shows them. Verifier `actors` replays: hit, contact, trade, pogo, death and reset, patrol.
  - [x] 3.3 Reference studies (owner approved $1.23; spent ≈ $1.18): Slag Warden, Malakor turnaround and tell-pose guide, and the four Wrath rooms locked in `refs/locked/` after an independent critic's picks; the tells took a second round. Two Kling clips: the Anvil Slam is usable for timing, the Brand Charge only for its opening and recoil (the run stays upright). [Review](docs/reviews/m03-references.md)
  - [x] 3.4 The Wrath wing rooms: Furnace Walk, Slag Stairs (head and foot), the Assayer's Loft, Offering Floor and Cinder-Anvil, with quarry art and a route both ways with zero Relics (6 named wall climbs). Critic rounds 2–4 done; round 4 cleared it for owner review. **Owner decision (2026-12-06):** the Wrath arch stays in the West Walk forge hall, not by the Font; WORLD updated. [Review](docs/reviews/m03-wrath-rooms.md)
  - [x] 3.5 The wing teachers: the Slag Warden (Furnace Walk floor, Offering terrace), the slag cart, chain drips (Slag Stairs head and foot) and the rest station (Offering Floor). The Wrath route runs with all of them live and loses no Ward; each tell, answer, placement and respawn is replayed. Critic rounds 2–3; round 3 cleared it for owner review. [Review](docs/reviews/m03-wrath-teachers.md)
  - [x] 3.6 Malakor: both phases, the stagger, the reveal and the kneel, the boss frame, drawn in code at 64×96 from the locked studies. The proof bot avoids every move in both phases and wins at zero Relics without a Ward lost; every move's windows are traced; the heaviest sequence is profiled. The Wrath route fights him. Critic rounds 1–3. **Owner decision (2026-12-06):** the anvil-altar breaks under the first slam or charge that hits it, not only in phase two. A defeated Malakor stays down through rests and deaths; since 3.7 the save holds it and he kneels cold on re-entry. **Owner playtest fixes (2026-12-06):** the door lines up with the wall; death returns to the kindled shrine; the shrine has a cross and votives; the Warden swings a spiked weight on a chain, not a rake. Critic-cleared, awaiting the owner. [Review](docs/reviews/m03-malakor.md)
  - [x] 3.7 Altar, ritual and reward (owner approved, 2026-12-06): the barred Wrath arch and its Relic altar, the choice and its cost, the committed ritual (saved first, 150 ticks), the claim (2,500 ms, saved at its first frame), Malakor's lock on the Ring breaking (saved once seen), and the fallen Keeper kneeling cold on a revisit. Proved: paid-gate resume, retry, reload mid-ritual and during the claim, a failed save giving nothing. Critic rounds 1–3; round 3 cleared it for owner review. Builder's choices for the owner are in the review. [Review](docs/reviews/m03-altar.md)
  - [x] 3.8 Forge, Armory and C1 (owner approved, 2026-12-06): Cassian's forge (weapon or Ember, saved before the 170-tick forging), Armory equip (saved), the Chain-Whip drawn in play, Yseld's Tally behind the saint's face in the Assayer's Loft (saved as found), read in the inventory and presented to Roland (saved). Proved by `tools/forge-routes.mjs`. Critic rounds 1–3; round 3 cleared it. [Review](docs/reviews/m03-forge.md)
  - [x] 3.9 Cues and music: 33 voices, 17 recordings, 2 wing beds, the Malakor theme and the lock-break cue. Approved by the owner (2026-12-07), along with the fix that fits Malakor's hitbox to his drawn back. [Review](docs/reviews/m03-cues.md)
  - [x] 3.10 Review package: built, critic-cleared, verifier passes. The owner approved Milestone 3 (2026-12-07). [Package](docs/reviews/m03-package.md)
- [ ] 4 · Regions — [build order](docs/design/M4-BUILD.md)
  - [ ] 4.1 Door references: estimate written (≈ $0.20), awaiting approval. The owner's concept is saved as `refs/owner-concepts/great-door.webp`.
- [ ] 5 · Finish

## Open items

- Hub rework for the new story: the Ring moves to the Great Door below the lift, and each arch gets a Relic altar (owner-approved). New Game now starts in the Ring crossing; the practice rooms are reached with `?room=chamber`. Room hints in `main.js` still say "Ring".
- **Prologue betrayal art is a placeholder** (owner, 2026-12-05): replace `assets/prologue/betrayal.webp` once the seven Keepers are designed, before or after corruption and in boss form.
- **Saves:** the Offering Floor shrine saves its checkpoint when the Vessel reaches it (kindling), and the save lists lit shrines (`shrines`) and the Ring locks seen broken (`locks`, 3.7); arrival in a Narthex room stays a checkpoint until the Narthex rework. The desktop build needs a store bridge (`Saves` takes any getItem/setItem store).
- Owner check of the reworked dialogue and title screen, and the Archbishop's true name (carried from 2b).
- Confession presentation is built (3.8): responses keyed by page, saved before his reply. `ROLAND_COUNTERSIGN` after the seventh page waits for Milestone 4, when the other six pages exist.

- Layered-backdrop polish the critic deferred (graves in the Undercroft pool, the glow on foundations, the West far band): [review](docs/reviews/m02b-hub.md#layered-backdrops-and-the-graveyard-foreground).
- Hub look, still open after the detail, backdrop and fill passes: sparse lower floor faces. (Falling ash and door fades were added with the hub ambience.)
- The wall-jump steering lock (6 ticks) and wall grace (100 ms) were chosen, not measured. Tune them in play.
- Drowning returns the Vessel to the last grounded spot outside a pool. A pool beside a long fall could chain drownings; pools need a safe ledge within reach. At zero masks the whole practice game resets (no save system yet).
- The great window is whole in the Ring and East Walk at every camera. In the Choir it is whole in 21 of 33 views; the trial arch and high slab cross it at camX 210–320. Moving those play pieces would fix it.
- Step up and step down (8 px) apply to every grounded body. Check that enemies on stairs behave once they exist.

- The Ring climb into the shaft head pit is the one 40 px rise; it is marked in the grid. Every other route rise is 32 px or less.
- No render interpolation yet. The camera steps per tick, so the camera and the hero must be interpolated together.
- The practice target is still V1 × 4/3, about twice the hero's height. Resize it when combat is tuned.
- A shelf within one body height of a stacked-room seam can be skipped, because a jump that crosses the seam falls straight back.
- Vessel polish from critic round 13 (not blocking): small "]" hooks at the halo ends, two ragged notches in the run cape, and the halo should not grow.

- Iris Xe hardware-floor performance run, physical controller play and audible output check are still pending from Milestone 1.
- The vertical transition takes a short dip (`EDGE_VEIL`) rather than a full fade, so a fall through the seam never pauses.
- Greybox foreground pillars are nearly as dark as the hero. The lit art pass needs value separation or rim light on them. (The Ring uses lit masonry and lantern pools; the grey-box rooms are unchanged.)
- Ring performance has only been measured on an RTX 4070 Ti and on SwiftShader; it still needs an Iris Xe run.

## Verify

```
node v2/tools/verify-rooms.mjs --out v2/docs/reviews/m01/tick-traces.json
node v2/tools/capture.mjs
node v2/tools/capture.mjs --out v2/docs/reviews/m02b/ring/captures-r3 --profile-scene ring
node v2/tools/verify-rooms.mjs --out v2/docs/reviews/m02b/hub/tick-traces.json
node v2/tools/capture.mjs --out v2/docs/reviews/m02b/hub/<pass>-r1 --frames 600 --profile-scene hub --scene east-bridge   # add more --scene ids as needed
```
