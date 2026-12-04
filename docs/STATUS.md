# Oathbreaker's Descent — development checklist

### V2 milestone 0 audit · 2026-12-03

- [x] Opened and fingerprinted the owner-supplied cathedral anchor, checked FAL readiness, and completed two independent source reviews on `v2/metroidvania`. [Locked anchor record](../v2/refs/locked/README.md) · [Audit review](../v2/docs/reviews/m00-audit.md)
- [x] Recorded the port and scaling contracts, proposed world connectivity and acceptance gates. Fresh V1 Node smoke checks passed for base jump, fixed-step cadence and all eight boss factories. Both legacy verification scripts are absent from this checkout. [Porting](../v2/docs/PORTING.md) · [Plan](../v2/docs/PLAN.md) · [World](../v2/docs/design/WORLD.md) · [V2 change log](../v2/logs/CHANGELOG.md)
- [x] Owner approved Milestone 1 after the audit and planning revisions.
- [x] Revised the V2 audit and plan before Milestone 1. Chose an 8×8 room grid and a hardware-floor frame budget, scheduled UI and audio, split reference stills from motion and hub work, specified pre-port V1 boss baselines, and rechecked FAL readiness and three model rates. [V2 change log](../v2/logs/CHANGELOG.md)
- [x] Rechecked V1 source and replayed its corner correction. Added the matched FAL edit-model pilot, approval of the single Ring crossing before hub expansion, and the selected regular-enemy plan. [V2 change log](../v2/logs/CHANGELOG.md)

### V2 milestone 1 feel · 2026-12-03

- [x] Built the playable practice chamber and descent shaft, scaled controller, fixed 60 Hz clock, two-axis camera, basic procedural audio and native 640×360 WebGL2 presentation. [Review and play instructions](../v2/docs/reviews/m01-feel.md)
- [x] Verified 14 route checkpoints with zero Relics and zero Soul, the optional bell-pogo ledge, 85 V1/V2 comparison ticks, both hit-stop durations, six corner fixtures and simulated pad controls. [Tick traces](../v2/docs/reviews/m01/tick-traces.json)
- [x] Logged two independent review rounds and the final marker refinement. Final Chrome archive has 18 captures, six viewport checks, clean browser/WebGL/network logs and 600 GPU samples on RTX 4070 Ti. The legacy V1 verifier files are still absent. No generated references. [Archive](../v2/docs/reviews/m01/manifest.json)
- [ ] Await owner review and approval before starting Milestone 2a. Iris Xe floor testing, physical controller play and audible output are open.
- [x] Pre-2a corrections: V2 `AGENTS.md`, `CLAUDE.md`, horizontal-only camera with stacked shaft rooms (max 45 rows), landing shake above 96 px. V2 status now lives in [v2/STATUS.md](../v2/STATUS.md).

### Visual overhaul production · 2026-12-03

- [x] Read the project contracts, inspected the source and local images, and recorded [technical baseline and research](VISUAL_RESEARCH.md) and the [art bible](VISUAL_ART_BIBLE.md). The untouched original cathedral anchor is locked. Sampled the supplied Emberwick video through its public media stream. `PIXELGAME.jpg` is absent locally, and a thumbnail appears in the creator’s clip.
- [x] Froze `32caf69` and captured [153 baseline images](visual-gallery/baseline/manifest.json) plus [fixture corrections](visual-gallery/regressions/baseline-fixture-corrections/manifest.json). The initial critic reviewed all 15 categories. Both existing zero-Relic gameplay verifiers passed.
- [x] Verified the original anchor upload after explicit approval and reviewed [nine FAL environment studies](refs/REFERENCE_INDEX.md). Narthex build rounds 1 and 2 were rendered at 960×540, with three draw calls and zero WebGL, browser or network errors. Round 2 tied off floating architectural pieces, reduced window competition and preserved intentional landings in Lantern-off captures. The critic accepted it as the benchmark for the wings and kept final art approval open.
- [x] Implemented and iterated the Narthex, seven distinct art sets, Sanctum phase scenery, Vessel, witnesses and all eight encounter presentations. Reviewed nine environment sheets and twelve cast and keeper sheets. Existing WebGL atlas entries retain their original sampling coordinates. The registry records file provenance and prompts. [Reference index](refs/REFERENCE_INDEX.md) · [Visual change record](VISUAL_CHANGELOG.md)
- [x] Published 155 final PNGs with three draw calls on all 152 staged frames, six viewport and pointer checks, clean console and WebGL results and zero external requests. New Descent, inventory and Continue passed in an isolated Chrome profile. Both gameplay verifiers passed after integration, including 104 transfers and seven zero-Relic round trips. The cast and weapon fixture checked all 128 equipment masks and 5,760 poses. [Candidate manifest](visual-gallery/m06-candidate/manifest.json) · [Comparison viewer](visual-gallery/index.html)
- [x] Ran 600 frames at the 32-light cap on RTX 4070 Ti via ANGLE D3D11. The profile reported 0.2 ms p95 CPU submission and 2.94 ms p95 GPU time over ten elapsed samples. Independent critics reviewed the baseline and successive rounds, scored 15 categories and assessed all eight keeper arenas. [Hardware benchmark](visual-gallery/regressions/m06-hardware/manifest.json) · [Independent review](visual-gallery/regressions/integrated-critic.md)
- [x] Edge rendered the stripped Vessel at the Ring and active phase-two Vespera with zero WebGL and browser errors. A separate demo fixture passed the six sealed arches, Wrath access and Abyss lock. All 148 viewer comparisons and production-document links resolve. [Edge verification](visual-gallery/regressions/m06-edge/manifest.json)
- [ ] Human art approval and a cold-start playthrough. Confirm telegraph perception at encounter speed, physical controller and audio, Electron cold launch, and a longer performance soak on the hardware floor. [Visual QA](VISUAL_QA.md) · [Production plan](VISUAL_PRODUCTION_PLAN.md)

### Bosses and enclosed arenas, part 2 (2026-12-03)

Used the five requested reference sheets from the chat attachments. The corresponding files are absent from this checkout. [Eight boss and chamber captures](overhaul-part2-bosses.png) and [eight guarded hazard cycles](overhaul-part2-hazards.png) show the production WebGL renderer.

- The eight rigs stand roughly 2.5 to 3.7 Vessel heights in their neutral poses. Their silhouettes include the furnace cuirass and chain-flail, six glass wings and paired lances, bone jaws and articulated talons, bronze bell and timber yoke, crowned skull and razor coins, paired dueling weapons and phantom trail, six caged lanterns, and the Hollow Saint's feathered wings and cyan breastplate. Individual attacks retain their wind-ups and punish windows. Sorting atlas entries by height fits the new sculptures and chamber furnishings within the existing 2048-square textures.
- Replaced the encounter's horizontal position clamp with two moving iron portcullises. The renderer and TileMap collision use the same gate geometry. The impact produces dust, a clang and camera recoil. The fight camera frames both entrances. Sin victories still commit the reward and hub destination before absorption begins.
- Revised the guarded interludes to give each arena its reference hazard. The Cinder-Anvil alternates slag vents. The Spire crosses sliding lances with incoming feathers. The Gullet-Vault floods between rising shelves and drifting bile motes. The Dormitory pendulum swings from a fixed pivot. The Hoard Chamber and Shattered Hall arm when the player reaches a sigil or mirror and give 14 ticks of warning before firing. The Heart-Forge sweeps a narrow beam from its ruby core.
- Vespera's half-health transition drops two 32-pixel sections of the sanctuary floor. Each exposes a landing 24 pixels below the lip, with a base-jump exit. The second phase adds falling masonry and ascending light patterns. Death or a fresh entrance restores the first-phase topology.
- Ran `node tools/verify-bosses.mjs` with three Masks, zero Relics, zero starting Soul, the Oathblade and the 39-tick ground dash cooldown. Keyboard and simulated gamepad runs cleared both phases of all eight bosses. The 104 directed gallery transfers, gate collisions, door release, trap warning windows, and sanctuary recess exit passed. `node tools/verify-processions.mjs` also passed.
- Headless Chrome at 960 by 540 CSS pixels and DPR 2 ran the same encounter suite and rendered 360 encounter samples. A final 96-sample capture checked the revised acid, mirror and beam effects. Console, page and WebGL checks were clean. The temporary servers closed. An isolated campaign fixture paid each gate and supplied a lethal hit during recovery to test the live save, absorption, and return to Ring x480 for all seven Sins. A separate timer check held the claim at 2,499 ms and released it at 2,500 ms. Physical-controller feel, human difficulty and visual fidelity remain playtest judgments.


### Visual and level overhaul, part 1 ? 2026-12-03

The seven sheets attached in chat supplied the visual reference. This checkout did not contain a `docs/refs/` directory. [Room captures](overhaul-part1-rooms.png) and [equipped inventory sculpture](overhaul-part1-vessel.png) show the implemented offline atlas art.

- The shared Vessel rig wears seven removable fittings, a pointed indigo cowl and ice-blue eyes. The final sacrifice exposes a wrapped head, body and legs. Grip and tip coordinates place each weapon in the articulated hand. The Oathblade traces its 120-degree primary sweep, the downstroke tip meets the feet, and Shadow-Dash retains the worn silhouette. The pedestal uses the gameplay parts.
- The Narthex now has two stair systems, a smithing terrace, a seraph balcony, a lower knight's court and a confessor's alcove. Stonework, gargoyles, lanterns, the golden Soul shrine, rotating rift and weeping seraphs distinguish the hub and return portals. Cleared thresholds and hub gates show their broken chains, paired cold braziers and carved victory crests.
- Each wing now has a stepped main road, a ridge reached by pogo and a suspended upper return walk. The foreground landmarks have region-specific paving and backdrop architecture. The campaign keeps the existing wing IDs, sacrifice records, service-passage and arena entry positions.
- `node tools/verify-processions.mjs` ran the production controller at zero Relics and zero Soul from every wing entrance to the altar and trial and back. It also climbed all seven evidence ladders, crossed the upper shelves both ways, and reached the six hub stations and seven gates. `node tools/verify-bosses.mjs` passed all eight encounters.
- Headless Chrome with SwiftShader ran at 960?540 CSS pixels and DPR 2, with a 1920?1080 backing canvas and the 960?540 scene target. Entered a fresh campaign and opened the inventory. Rendered 64 room views across fresh and cleared states, checked all 128 equipment masks and sampled 1,104 weapon poses for valid sprite geometry. No page, console or WebGL errors were observed. The test server was shut down. Reference fidelity and movement readability remain human art-direction judgments.


### Character art, wing fixtures and Remembrance returns · 2026-12-03

The [art direction study](ART_REWORK.md) records the visual research and materials for each keeper. The [illustrated plate](art-rework.png) shows the eight wind-up silhouettes, the seven architectural sets, and what each sacrifice removes from the Vessel.

- [x] The campaign, sandbox and inventory pedestal use the same articulated Vessel. Its crown, folded feather mantle, shield, thurible, indigo shroud, amber breastplate heart and hip flask each follow the corresponding Relic flag. The mantle opens in flight. The idle cloak settles under gravity.
- [x] Replaced the generic keeper body plates and shared grey cloth with eight original atlas sculptures. The wind-up, strike, recovery and stagger still follow the combat joints. Each wing has its own gate, offering altar, candlelit resting font and broken instrument.
- [x] Sin victories commit the kill, Remembrance entitlement and hub destination together. A single bell starts the 2.5-second ash absorption. Control resumes at the Reliquary Ring. Cleared arches carry a vanquished inscription, broken chains and a cold brazier. The Ring and inventory stamp the Relic actually impaled at that gate. Cleared arenas retain their monument and missed Confessions.
- [x] Headless Chrome ran at a 960×540 CSS viewport with DPR 2. The isolated render check used a 960×540 backing canvas at the same DPR. Rendered 32 keeper poses, checked gear visibility for all 128 combinations and tested the airborne mantle. The atlas fit within 2048×2048.
- [x] Exercised all seven claim banners through the live campaign in an isolated browser save. The fixture placed the player at interaction sites and delivered a lethal hit during an exposed recovery. A clock boundary check held the banner through 2,499 ms and released it at 2,500 ms, including after a simulated visibility pause. Each victory persisted before the banner closed, returned to Ring coordinate 480, and allowed the wing to be entered again. In a separate run, reloading during the banner preserved the single reward. The player read the monument and collected a missed Foundry Confession. A completed ledger still showed seven inventory seals after spending two Remembrances. Vespera opened the Verdict Dais.
- [x] The separate zero-Relic encounter verifier cleared all eight keepers with keyboard and gamepad simulations and checked 104 directed gallery transfers. Chrome reported zero console and WebGL errors. Temporary servers and isolated browsers closed.

### Combat timing, Masks and controllers · 2026-12-03

The current campaign timing and control contract is in [COMBAT_REWORK.md](COMBAT_REWORK.md). It supersedes the original HP and boss timing tables for campaign combat.

- [x] All eight keepers alternate committed attacks and invulnerable hazard sequences with 42–66 ticks of exposed recovery. Continuous body overlap triggers a warned disengage on tick 73. Vespera takes flight at half health, combines falling spears with a traveling beam wall, and returns within single-jump reach.
- [x] The campaign starts at eight Masks and ends at three. Each damaging hit costs one Mask and grants 66 ticks of immunity. A ground dash has a 39-tick cooldown. A downward pogo refreshes it, and Wings or Veil enable aerial dashing. Existing saves convert health by surviving fraction. Existing and newly consumed Embers grant +2 maximum Soul apiece.
- [x] Standard-mapped controllers and keyboard share the campaign and menu input paths. Headless Chrome exercised title confirmation, inventory navigation, dialogue topics, both stages of a forge purchase, controller disconnect, device-specific prompts, directional inputs and the technique/Focus hold threshold. A legacy save reopened with the same converted Mask count after a commit.
- [x] Ran the [encounter verifier](../tools/verify-bosses.mjs) in Node and Chrome. All eight bosses cleared independently with simulated keyboard and controller inputs from three Masks, zero Soul, zero Embers, and the basic Oathblade. The route planner used movement, single jumps and attacks. Obediah finished at one Mask on both inputs. Vespera finished at three.
- [x] All 104 directed gallery transfers, gallery bells, head and weapon pogo checks, cooldown boundaries, immunity boundaries, and eight exact signature/recovery timing checks passed. Chrome exercised 44 named moves and rendered 365 encounter frames with zero page, console or WebGL errors. The isolated browser and local test server closed.
- [ ] Playtest tell readability and controller comfort on physical hardware, especially Obediah’s expanding rings.

**2026-12-02 · Combat animation and response.** The [campaign](../index.html) and [sandbox](../tools/sandbox.html) share the animated Vessel and eight weapon effects. Dash with Shift on the ground or in the air while wearing Wings or Veil.

Project destination is [StayMellowww/Oathbreakers-Descent](https://github.com/StayMellowww/Oathbreakers-Descent). This workspace began with AGENTS.md and no local Git metadata. These documents are the local handoff.

### Specification baseline

- [x] [Master gameplay and systems](GDD.md) defines the altar order of operations, additive decay from 100% to 30%, seven Relic removals, eight weapons, hot-swap ownership and all eight two-phase boss encounters.
- [x] [Narrative and NPCs](NARRATIVE_AND_NPCS.md) maps the Narthex, scripts four NPCs across K=0–7, defines sacrifice and confession branches, supplies the item catalog and distinguishes the two verdicts.
- [x] [Engine and UI architecture](ARCHITECTURE.md) defines module boundaries, a fixed simulation step, WebGL2 light and silhouette passes, Web Audio, inventory controls, save transitions, demo boundaries and desktop packaging.
- [x] Specify a zero-Relic path to every gate, permanent return stairs, revisitable evidence, the hub bypass and a callable pit lift.
- [x] Record the product decisions used for this pass. Wing order is free. Each altar accepts its matching Relic before combat. Several paid gates may be pending. The proposed demo is Wrath. The True Ending requires Roland's signature and a voluntary reading of the five names.
- [x] Record research sources next to the design and API decisions they informed. Published frame counts, coordinates and balance values are project decisions.

### Phase 1 verification

- Read the seven matrix rows back from the GDD and evaluated the discrete arcs tick by tick. All 14 approach crossings (out and back), 25 outbound shaft transfers and 25 reverse stair transfers reach their landing or strike surfaces. No earlier descending cap intercepts the outbound witness. Smallest approach alignment margin is five ticks. Smallest margin from an armed downstroke to the next contact is five ticks.
- Checked every decay row against the linear formula, counted eight boss encounter specifications and matched the seven Relic and eight weapon table sizes. The item catalog contains 27 cards split 7/8/7/5. Each NPC has all eight K rows. All local document links resolve within this set.
- These results apply to the specified geometry and scripts. Runtime collision, readability, save recovery, combat difficulty and GPU performance await the implementation milestones below.

### Phase 2 · Prove the engine and floor geometry

Run `python -m http.server 8073 --bind 127.0.0.1` from the project root and open `http://127.0.0.1:8073/tools/sandbox.html`. Select **Sacrifice all**, switch **Point lights off** and try the bell shaft east of the dummy. The approach ledge is across the pit. After the third anchor, continue onto the top shelf and use the platforms east of the shaft to descend. **Reset drill** returns to the font with the current Relics and equipped pair. **Restore all** restores the caps and abilities. **Refill at font** fills the restored caps.

- [x] Establish the local checkout for the intended repository and preserve the four specifications. Confirm the project rules and reread this file before source work.
- [x] Boot a zero-library HTML/ES-module app from a local origin. Define CONFIG.IS_DEMO in src/config.js. The sandbox uses session memory. Add the storage owner when campaign persistence starts.
- [x] Implement keyboard sampling, focus loss, fixed-step update, sub-pixel tile sweeps, 4 px corner correction and the 48 px jump / 44 px pogo. Phase 2 uses 100 ms coyote time and 120 ms jump buffering. Synthetic 60 Hz and 144 Hz display timestamps both yielded 180 simulation ticks over three seconds.
- [x] Replay a 36 px by 24 px approach jump both ways, the 32 px shaft rises, three active downstrokes, the missed-spike recovery and the descent back to the shaft foot at zero Relics and zero Soul.
- [x] Generate a 16-color procedural atlas, height-derived normals and edge masks, rig tiers and attachments, eight weapons and FX, four hub NPCs and the gothic tileset.
- [x] Implement instanced dual-atlas rendering, integer presentation, up to 32 point lights, torch occlusion, stained-glass rays, silhouettes and post-processing. The sandbox uses a fractional nearest fit below native drawable width. Chrome restored a deliberately lost WebGL context. A 256-sprite fixture used the full 32-light block, preserved three draw calls and reported no GL error. Pointer mapping returned the native center at 2× DPR.
- [x] Verify all 128 Relic combinations for caps and power. Exercise the six nonvisual abilities independently. Verify all eight primary/technique pairs against the dummy. In Chrome use keyboard Attack, Swap and Technique, then verify restored Relics, point-light blackout and the narrow layout.
- [x] Sample three required features after grading in Chrome with the Lantern worn, impaled and all point lights off. The blackout shelf, bell and spike collar samples measured 5.17:1, 12.36:1 and 8.53:1 against nearby backing pixels. A local load made zero external requests.
- [x] Synthesize cathedral bells, metal clash, whip, organ and ambient drones. Verify Web Audio starts on a user gesture, suspends and resumes in Chrome, and bell voices retire back to the five ambient voices.
- [x] Profile the heavy-arena budget. Headless Chrome (SwiftShader software GL, 2× DPR 1920×1080 backing, 960×540 scene framebuffer) ran a 600-frame Vespera arena with 32 active dynamic point lights, animated boss + Vessel rigs and WebAudio: p95 CPU frame 0.3 ms (median 0.1, max 0.4), 3 draw calls (target ≤64), JS heap flat (+0.57 MB over 600 frames, no GC spike). No per-frame allocation optimization was needed (p95 well under 8 ms). Real-GPU p95 and non-Chrome browsers remain a hardware pass.

### Phase 3A · Courtyard, Mortal Vessel and penance

Run `python -m http.server 8073 --bind 127.0.0.1` from the root and open `http://127.0.0.1:8073/`. Use arrows or A/D to move, Space to jump, J with a direction to strike, K for a technique, Q to swap, E to interact and I for inventory. Open **?** for the Relic controls. Cassian stands west of the font. The seven wing arches lie east of the Ring.

- [x] Add the 1,200 px courtyard, wing threshold rooms, region arrivals, letterboxed integer presentation and compact health, Soul, crest and weapon HUD.
- [x] Bake original sky, clerestory, shattered rose glass, vaults, sculpture, grave flora and fractured ledges procedurally. Draw depth planes with independent scroll rates, soft atmospheric tints, stained-glass rays and perimeter silhouettes. The compact 19–23 px body has independently removable fittings and a fixed-tick Verlet cloak.
- [x] Connect directional attacks, weapon techniques, free environmental pogo, weapon swapping, double jump, wing dash, shadow dash, timed guard, Focus echo, Censer art and burst, Crown speed and tithe, and Lantern miracle. Base jump, floor paths, NPCs and altars remain available at zero Relics.
- [x] Implement all four NPCs' K=0–7 greetings and S=1–3/4–6/7 sacrifice responses, unique Wings/Lantern reactions, Cassian and Maelis high-sacrifice disclosures, Roland's page-specific redemption with a separate countersignature, and Vespera's final warning at the empty perch.
- [x] Implement all three Mortal Vessel tabs, a live central portrait, both loadout slots and the item lore ledger. Cassian accepts each earned Remembrance once for its weapon or a permanent +2 HP ember.
- [x] Let the player select any remaining Relic at an unpaid altar. Save the gate-to-Relic pairing before the bell, light column, screen shake and ash sequence. Reflect the actual offerings on the seven pedestals.
- [x] Store campaign and demo records separately in IndexedDB through src/engine/storage.js. Commit permanent choices with revision checks and retain the prior revision. Resuming loads a safe room entrance.
- [x] Provide a short guardian combat trial in each paid wing threshold so Remembrance spending and kill-count dialogue are playable in 3A. The later Sin Boss milestones cover full arenas, individual phase cycles and biome routes.
- [x] In headless Chrome, pay Wrath with the Lantern, recover C1, reload the paid gate, defeat its guardian, forge the Chain-Whip, equip slot II, swap and reload. Pay Pride with Wings, defeat its guardian, consume the second memory for an ember, and reload at 82 HP capacity. Present C1 and verify Roland's changed response. A stale writer was rejected with the winning ledger intact.
- [x] Simulate all eight weapons hitting left, right, upward and via a descending pogo. Walk both directions through the courtyard and all seven threshold rooms with every Relic sacrificed and zero Soul. Verify the sandbox still renders and the campaign presents 960×540 centered at 1366×768.

The selectable offering supersedes the earlier fixed pairings. Crown adds 12% run speed. Wings or Veil grant the 115 px dash. Veil adds the protected window. Ember HP is added after base decay. These rules apply to the campaign.

### Phase 3.5 · Foreground, dialogue and inventory

- [x] Sculpt the Vessel and four hub NPCs with faceted metal and cloth, seeded weathering and baked normal maps. Animate Vespera’s breathing and drifting feathers. The Vessel and its inventory portrait share the same cloak joints, gear visibility and loss of stature.
- [x] Dress the playable ground with seven masonry bays, open arch underhangs, ash-moss, rusted railings and animated braziers. Each brazier places a warm flickering point light over its own slabs. Walking surfaces and pogo anchors retain their collision geometry.
- [x] Move conversation into a bottom-third obsidian frame. The camera eases toward the speaker while feathers, torchlight and ambient particles continue moving. Number keys select topics, Space or Enter reveals the line, and Esc leaves. Each speaker has a distinct synthesized chime. Reduced motion shows the full line immediately.
- [x] Build the full-viewport Mortal Vessel inventory with a seven-socket halo, fluted plinth, equipped gear and three-part item cards. I opens or closes the inventory. Q/E or Left/Right changes tabs, Up/Down selects items, and Tab/Enter reaches weapon-slot actions.
- [x] Check Chrome presentation at 1920×1080 and at 1536×864 CSS pixels with 125% display scaling. Both produce a 1920×1080 backing buffer and a full 4× presentation of the 480×270 scene. At 1366×768 the scene measures 960×540, centered at (203, 114). Use F or the fullscreen control to reclaim browser chrome.
- [x] Walk to Vespera, reveal a line and select a numbered topic. Collect C1, impale the Lantern, inspect the six-Relic portrait and present the page to Roland. Verify Cassian’s forge and Armory slot II persist a forged Chain-Whip after reload using a keeper-clear test save. With all seven offerings recorded, verify the empty perch, seven vacant sockets and 30 HP / 30 Soul / 6 power. Smoke-test the shared sandbox renderer.

### Combat animation and response

Team Cherry describes traditional frame-by-frame artwork and a controller with immediate horizontal movement, a cuttable jump and a dash that arrests vertical motion. Our interpretation uses a forward lean and alternating foot contacts to sell the run, changing cloak shape to signal ascent and fall, a short-lived bright crescent to mark the strike, and a contact pause followed by recoil. The numerical timings below are campaign tuning values. [Team Cherry on animation](https://www.teamcherry.com.au/blog/introducing-hollow-knight) · [Developer interview on movement](https://gameinformer.com/2018/10/16/the-making-of-hollow-knight)

- [x] Replace the idle-only body movement with a fixed-tick pose selected from action, grounded contact, vertical velocity and distance traveled. Attach the feet, arm, equipment and halo to the pose. Preserve free pogo, depict its downward extension, and compress the body for a kneeling Focus.
- [x] Replace polygon attack stamps and the sandbox collision overlay with curved, translucent atlas artwork. Soft effects use texture alpha through the premultiplied sprite blend. All eight primary effects follow the active strike and fade over three recovery ticks. Boss warnings use painted fields, rings and directional streaks.
- [x] Dash 115 logical pixels in 10 ticks. Freeze vertical travel during the burst, collide with walls, and leave short-lived afterimages at previous world positions. Allow dash and slot swap to cancel primary recovery. Melee impact imparts a collision-limited impulse. Contact freezes remain 45 ms for light hits and 85 ms for heavy hits and successful parries.
- [x] Headless Chrome exercised the ten pose states and all eight weapon effects. It measured 115 px on open ground, preserved altitude in air, stopped at a wall, and denied the dash at zero Relics. A side spear hit on tick 6 and its recorded shadow hit on tick 27. Campaign and sandbox startup checks reported zero page, console and WebGL errors. Reviewed left- and right-facing attacks in a render capture and closed the test server.

### Combat feel and procedural audio

- [x] Preserve 100 ms coyote time, 120 ms jump buffering and apex cut; add 45 ms light-hit and 85 ms heavy/parry hit-stop, directional impact punch, instant weapon swap feedback, grounded footsteps, and Wings-enabled pogo dash reset.
- [x] Give all eight weapons distinct primary geometry and recovery windows; browser fixtures landed every primary and technique attack on a dummy, and verified Chain-Whip shield pierce, Bell-Staff chime, Twin-Spear delayed echo, Scythe fire ring, Chakram pogo kick, and Wing-Blades' two-beat flurry.
- [x] Add procedural bell, blade/whip, armor, parry, Focus, step, swap and pogo cues. The Narthex drone retunes with Relic loss. Browser checks verified all eight archetypes/recovery values, pogo chaining, parry and hit-stop, swap, technique zones, ambient pitch moving from 55.7 Hz to 51.3 Hz at seven sacrifices, active cue synthesis and a 32-voice cap; a fresh campaign reload produced no console or page errors.

### Boss galleries and attack choreography · 2026-12-02

- [x] Built seven keeper galleries and the Sanctum with permanent one-way stone perches, suspended pogo bells, a breakaway span and a walkable lower route. The Ossuary recess is 24 logical pixels deep. A loaded span cracks for 48 ticks, drops for 150 ticks, then reforms.
- [x] Replaced the seven single-piece keeper sprites and the reused hub portrait with eight articulated encounter rigs. Body heights span 77–95 logical pixels before pose and Relic adjustments. Malakor's chain, Vorag's jaws, Aurelia's six glass wings and Vespera's sword telegraph different commitments. Major moves allow at least 36 ticks of recovery, including 24 ticks without lateral pursuit.
- [x] Ground fissures mark eruptions, sparks mark vertical lanes, and projectile silhouettes distinguish bone, feather and coin. Corrected the direction of Aurelia's quills and the continuity of Ignis's procession. Syrinx renders the currently borrowed weapon and its combat effect. The replacement retires the static keeper atlas entries to avoid duplicating their texture cost.
- [x] Ran the production controller and encounter resolver from the trial entrances with all seven Relics impaled, 30 HP, zero starting Soul, the Oathblade, and no embers or healing. Every boss passed both phases and died to input-driven attacks. Separate physics fixtures passed 104 directed gallery transfers, every gallery bell, all eight head pogos, four weapon pogos, and collapse/reformation in every arena. Repeat with `node tools/verify-bosses.mjs`.
- [x] Booted the campaign and exercised all 36 named moves across both phases in headless Chrome with WebGL2. Checked sprite geometry through the attack cycles and rendered selected tells, active hazards, and recoveries at 960×540. The browser reported zero console, page, or WebGL errors. The temporary server was closed.
- [ ] Human playtest the time available to read overlapping tells and the difficulty of the zero-Relic clears, particularly Aurelia's feather lanes.

False Knight's weight and Hornet's fast commitment informed the held silhouettes, while the local encounter clock determines their timing. [Team Cherry's design notes](https://www.teamcherry.com.au/blog/hollow-knights-mega-may-update)

### Modular boss encounters

- [x] Add a shared encounter lifecycle with ≥350 ms tell windows, active attacks, recovery, stagger, a 50% HP Phase 2 transition, and arena-relative geometry.
- [x] Implement attack cycles and Phase 2 behaviors for the seven Sin bosses and Vespera, including Aurelia's mirages, Vorag's bouncing skulls and timed bile pools, Obediah's parryable sonic rings and lethargy mist, Midas-Vane's ricocheting coins, and Vespera's feather barrages, pogoable floor waves, and Abyssal surges.
- [x] Connect paid threshold interactions to their boss modules, gate the Abyss behind seven unique victories, and retain the existing reward/return flow.
- [x] Run syntax checks and browser fixtures across both phases, telegraph timing, active hazards, scaled geometry, stagger/transition timing, Syrinx's equipped Slot II move mirroring, Ignis's sacrificed-Lantern branch, and Abyss availability. Collision fixtures landed all new attack patterns; a browser player/module fixture bounced from Vespera's floor wave without taking its damage, and a parry-window fixture deflected Obediah's sonic ring.
- [x] Render every newly added attack/effect through the production `paintRoom` and WebGL renderer in Chrome. Each frame drew successfully with three draw calls and no WebGL errors. A live paid Malakor encounter rendered and damaged the player; paid/unpaid gate and seven-kill Abyss/Vespera-title flows also passed without console or page errors.
- [x] In a fresh headless Chrome profile, try each unpaid trial, confirm each offering through the altar, start the encounter, exercise both phases and land Oathblade attacks through the player controller. Verify automatic hub return and reopen IndexedDB after every victory. The seven unique kills populate the Remembrance ledger. The Abyss interaction starts Vespera at zero Relics and her defeat persists separately. The fixture positioned the player for attacks and evasion. Encounter difficulty still needs a human playthrough.
- [x] Bake ink contours and cel-shaded materials for the new Vessel, the four hub NPCs and seven individual Sin silhouettes. Use the seraph artwork for the Hollow Saint. Keep wings spectral during airborne movement, the lantern clear of the torso and the Verlet cloak behind the body.
- [x] Verify 2× presentation at 1920×1080, open the inventory and forge, then load the normal campaign and sandbox pages separately. Headless Chrome reported zero console, page or WebGL errors. The test servers closed after verification.

### Phase 3 · Ship a playable internal Wrath slice

- [x] Walk the Narthex, inspect the Ring, rest, enter Cinder Foundry, operate the grille, read C1, pay Wrath, retreat, reload, retry and kill Malakor.
- [x] Implement primary strikes, damage/Soul caps, Focus, entity lifetime and both slots. Forge the Chain-Whip and confirm an in-flight technique cannot refresh its hits by swapping.
- [x] Deliver Malakor's hook, stamp, grates, half-health transition and recovery punish. Clear on Oathblade alone with no optional powers.
- [x] Build the Mortal Vessel's three tabs and a coherent 0/1/7-loss portrait. Verify modal focus, controller navigation, text scaling, input flush and reduced motion.
- [x] Verify first victory awards once, forge can be retried safely, and the demo end card returns the player to the font. Keep other arches and cross-wing passages sealed in demo.

### Phase 4 · Complete the seven wings

Each approach has a 24 or 32 px gap, a landing 16 or 24 px above the takeoff, and a catch floor 16 px below it. The altar road rejoins the main floor after the terrace. Bell and spike-collar climbs lead to optional overlooks or Confessions. The active route dimensions live in [region data](../src/game/levels/regions.js).

| Wing | Landmark | Confession |
|---|---|---|
| Foundry of Wrath | Molten crucible | C1 |
| Belfry of Pride | Cracked bells | C2 |
| Ossuary of Gluttony | Colossal ribcage | |
| Cloister of Sloth | Pendulum censer | C3 |
| Vault of Greed | Hanging assay scales | C4 |
| Mirrors of Envy | Mirrored obelisks | |
| Catacombs of Lust | Rose-toned crypt and votive niches | C5 |

- [x] Replay outward and return paths for all seven wings and the Sanctum with zero Relics and zero Soul. Use the production Player and TileMap to cross both ways, jump out of each catch floor to either side, reach each ridge from its bell and spike-collar chain, and leave the shelf safely. Verify height-restricted Confession interaction.
- [x] Link Foundry/Vault, Belfry/Cloister and Ossuary/Catacombs with two-sided persistent service passages. Add a two-ended shortcut through Mirrors of Envy. Headless Chrome verified both directions of the assay flue.

- [ ] Verify all eight weapon downstrokes at identical environmental heights and their listed enemy bounce multipliers. Check every primary and technique at 20 and 6 power.
- [ ] Validate all 128 sacrifice masks, derived equipment layers and cap clamps. Exercise all 5,040 complete wing orders in the eventual progression harness, plus pending-gate states where sacrifices exceed kills.
- [ ] Manually review readability of all five niches with Lantern, Wings and Veil gone. Profile the landmark rendering on the reference GPU.
- [ ] Check all 32 NPC stage entries (Vespera's final entry is an environmental interaction), all seven Relic subjects, every page presentation order, interrupted conversations and repeat greetings.

### Phase 5 · Deliver the descent and both judgments

- [x] Unlock the two-way lift after the seventh unique Sin kill and remove Vespera from her perch. Persist the destination checkpoint and start the final fight at the Sanctum arena threshold. Headless Chrome exercised the lift in both directions and defeated both phases at zero Relics using a combat fixture that positioned the player.
- [x] Bind the seal by default. Return to Roland after defeating Vespera and present all five pages to unlock Read the names through `rolandRedeemed`. Countersigning remains an optional dialogue choice. Exercise cancel before committing and verify the two endings in separate campaigns.
- [x] Persist each verdict and its Penance Summary. Record offerings in confirmation order and snapshot forged weapons, active gameplay time and deaths at the verdict. Verify replay and reopen each completed campaign. Earlier sacrifice order, time and deaths are explicitly marked when the old schema lacked those records.
- [ ] Complete a human Vespera clear and review muted telegraph readability. Exercise interruption during individual save transactions.

### Phase 6 · Acceptance and distribution

- [ ] Test double-confirm, stale second tab, quota failure and interrupted writes at altar, boss reward, forge, page delivery, signature and verdict. Verify migration and backup recovery.
- [ ] Check keyboard-only, controller-only and muted runs. Verify accessible dialog/tab semantics, large text, pointer alignment, reduced motion and zero-light readability.
- [ ] Exercise 480×270, 1366×768, 1920×1080, ultrawide, high-DPR and sub-native drawable sizes. Preserve integer pixels at supported sizes and expose the small-window choice.
- [ ] Package offline assets/fonts and procedural audio. Run the browser build from a local distribution and cold-launch one desktop wrapper with network disabled. Verify save/resume and no external runtime requests.
- [ ] Complete a cold-start demo clear and a full campaign clear. Confirm the manifests, routes and saves stay separate. Record hardware, build revision, failures and fixes here before release.

### Change record

- **2026-12-02.** Final release-readiness pass. Profiled the heavy arena in headless Chrome (SwiftShader, 2× DPR 1920×1080 backing, 960×540 scene): 32 active dynamic lights, 3 draw calls, p95 CPU frame 0.3 ms, JS heap flat (+0.57 MB/600 frames) — no optimization needed (p95 ≪ 8 ms). Verified the Title → New/Continue → Narthex → Mortal Vessel surface and added a gameplay **M** mute binding in `main.js` (the Title Screen already had one); headless has no audio device so audible output is a hardware check. Re-confirmed the demo gate (6 sealed arches, Wrath + Narthex open, Abyss gated) and left `IS_DEMO=false`. `node tools/verify-bosses.mjs` passes all 8 bosses, 104 transfers and zero-Relic routes. `.gitignore` now excludes `docs/`, `tools/`, `AGENTS.md`, `.kilo/`; the playable game and Electron packaging files remain tracked and the tree is clean. Remaining items are human/hardware playtests (Aurelia/Vespera difficulty, real-GPU p95, non-Chrome browsers, full cold-start clears).

- **2026-12-02.** Commit 538773c pushed to `origin/main`: gamepad/controller support (`src/engine/input.js` with Xbox/PS/Switch glyphs, D-pad/stick deadzone, hold-focus), boss rites redesign (`src/game/bosses/rites.js` + rites integrated into all 8 wings), remembrance claim banner (`src/game/ui/remembrance.js`), new chamber/wing art (`chambers`, `metalwork`, `processions`, `regalia`, `wingFixtures`), unified Input class for keyboard+gamepad, V mute binding in gameplay. Verified: all 8 bosses clear at zero Relics, 104 platform transfers and every pogo surface pass; `node tools/verify-bosses.mjs` 100%.

- **2026-12-03.** Research & delegation setup: Wrote `kilo.json` routing LM Studio (`http://127.0.0.1:1234/v1`, models `qwen3.6-35b-a3b`, `qwen3.8-9b-distill`) as a Kilo provider; validated via `agent_manager_models`. Since LM Studio models aren't in Kilo's catalog, delegated the combat/boss audit directly via the LM Studio API and saved the result to `docs/COMBAT_AUDIT_PLAN.md` (gap audit, exact tick specs for movement snap / hit-stop / telegraphs, ordered file-change list, 60Hz test cases including anti-softlock traversal). ComfyUI is currently offline; reference art generation deferred until it returns.

- **2026-12-02.** Final release-readiness pass.

- **2026-12-02.** Release-readiness pass. (1) Boss fairness: raised the shared recovery floor to 40 ticks (666 ms, above the 420 ms target) in `baseBoss.js`, lengthened Aurelia's fastest Quill tell to 30 ticks (500 ms), and widened the player's pogo grace to ±1 px vertical / +6 px horizontal in `player.js`; `node tools/verify-bosses.mjs` still clears all 8 bosses at 0 Relics with 104 transfers and every pogo surface (Aurelia 2 HP, Vespera 18 HP — the bot's feather-lane limitation, not a window violation). (2) Demo gate: `hub.js` now shows the diegetic inscription "Sealed in the Browser Demo — Full Descent Awaits in the Desktop Release" on the six sealed arches when `CONFIG.IS_DEMO`; verified Wrath (wing 0) + Narthex stay playable and the Abyss is gated, then restored `IS_DEMO` to false. (3) Packaging: added `package.json` (type module, `build:win`), `electron-main.js` (borderless 1280×720, F fullscreen via the game), `electron-preload.cjs`, an offline `userData/saves` bridge in `storage.js`, and `docs/PACKAGING.md`. (4) Git: initialized the repo, added `.gitignore` (node_modules/, dist/, .DS_Store), staged all files; `git status` is clean.

- **2026-12-02.** Added the title screen and save-slot menu. `tools/gen-art.mjs` now defaults to `--width 1280 --height 720 --out assets/title_bg.png` with the title prompt baked in, so a bare `node tools/gen-art.mjs` regenerates the backdrop; the 1280×720 PNG was generated from the live ComfyUI at `http://127.0.0.1:8188`. `src/game/ui/titleScreen.js` renders a full-screen gothic overlay over `assets/title_bg.png` (falling back to the live animated Narthex when the PNG is absent) with drifting ash motes, a serif title, a first-interaction WebAudio cathedral drone, and keyboard/mouse options: Continue Descent (shows Boss Kills X/8 and Relics Sacrificed), New Descent (with an erase confirmation when a save exists), and the "Browser Demo — Wrath Wing & First Trial" badge when `CONFIG.IS_DEMO`. Boot is gated in `src/main.js` until a choice is made. Headless Chrome verified New Descent, Continue (resumed at the sacrificed 80 HP cap), the overwrite confirm/cancel/erase cycle, keyboard ↑↓/Enter/Esc, the demo badge, and zero console errors.

- **2026-12-02.** Added a zero-dependency local art pipeline. `tools/gen-art.mjs` loads `tools/flux_schnell_api.json`, injects `--prompt`/`--width`/`--height`, submits the graph to a local ComfyUI server (`http://127.0.0.1:8188`, overridable via `--host`/`COMFY_HOST`), polls `/history` until the PNG is ready, and writes it to `--out`. The positive-prompt and latent-size nodes are resolved through the KSampler so node-ID changes do not break it. Documented usage in `.kilo/skills/comfyui-art/SKILL.md`. Syntax, argument validation and workflow injection verified; no live render was run.

- **2026-12-02.** Replaced prototype flat thresholds with seven traversal wings and the Abyssal Sanctum. Added region-specific landmarks, safe catch floors, evidence ridges, physical sacrifice grilles and bidirectional passages. Two isolated headless Chrome campaigns verified both verdicts with zero console or WebGL errors. Both reopened their summaries after reload. The temporary servers were shut down.

- **2026-12-02.** Upgraded both scene targets and inventory/forge artwork backing resolution. Kept collision, pointer mapping, lighting coordinates and the final arena in logical units. Fixed repeated lingering hazard draws during recovery, immediate half-health phase transitions, and simultaneous lethal-hit recovery on victory. Replaced the shared Sin statue with seven identifiable silhouettes.

- **2026-12-02.** Refined combat response and procedural audio. Preserved the 100 ms coyote window, 120 ms jump buffer and apex cut; added light/heavy hit-stop, directional camera punch, instant swap feedback, footsteps and Wings-enabled pogo dash reset. The eight weapon archetypes now have distinct primary shapes/recovery values and verified signature techniques. Added layered procedural combat cues and a Narthex drone that descends in pitch with each Relic sacrifice. Fresh-page browser checks passed for all eight primary and technique attacks against a dummy, hit-stop/parry, pogo chaining, swap, signature technique fixtures, the 32-voice limit and sacrifice-driven pitch shift; no console/page errors were recorded.

- **2026-12-02.** Expanded Narthex dialogue across kill and sacrifice milestones, added individual Wings of Pride and Lantern of Lust reactions, and gave each presented Confession a Roland response. Presenting the fifth sets and persists `rolandRedeemed`; his countersignature remains a separate `witness` choice. Added the empty-perch warning and migrated older version-1 records with all five pages presented. Browser checks covered 19 NPC/S milestone cases, all 27 three-part lore cards, the fifth-page redemption flow, separate countersign persistence, legacy-save migration, and the seven-kill warning. Restored the browser campaign to its original fresh record; `CONFIG.width` and `CONFIG.height` remain 480×270.

- **2026-12-02.** Refined the Mortal Vessel into a responsive obsidian inventory with a selected seven-socket Reliquary, keyboard footer, lore cards and Armory comparison bars. Extracted Cassian’s Forge into an amber Remembrance grid with status tags and a second confirmation before either permanent choice. Browser verification at 675×912 and 1366×768 exercised WASD/arrows, Q/E, Enter, I and Esc; forging and slot II survived reload, while ember confirmation remained cancellable until confirmed. `CONFIG.width` and `CONFIG.height` remain 480×270.

- **2026-12-02.** Added the modular boss lifecycle and all eight boss modules, including mirage, ricochet, bile, sonic-mist, feather, pogo-wave and Abyssal-surge mechanics. Browser collision fixtures and production WebGL rendering passed with no graphics errors; live Chrome confirmed Malakor gate entry and damage, unpaid-gate refusal, and the seven-victory Vespera route. A live victory/reward/return and zero-Relic Vespera clear remain open; the original campaign record was restored after the live attempt.

- **2026-12-02.** Phase 3.5 replaced the brick-grid foreground and centered campaign panels to align the cast, architecture and overlays with the illustrated abbey. The new presentation uses the existing dialogue branches, forge transactions and campaign saves.

- **2026-12-02.** Added the Phase 3A campaign, new artwork, shared compact rig and durable progression. The original sandbox drill and its combat/physics entry points remain accessible.

- **2026-12-02.** Established the Phase 1 documents in a new workspace. No existing game systems required a rollback. Next implementation milestone is a native-resolution room that reproduces the certified base jump and static-anchor pogo.
- **2026-12-02.** Delivered the Phase 2 engine and Mortal Vessel sandbox. Verified the native-resolution test room and 44 px static-anchor pogo. The next campaign milestone is the Wrath slice.
