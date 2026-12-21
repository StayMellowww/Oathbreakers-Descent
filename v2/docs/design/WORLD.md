# World and room map

A demon sits behind the Great Door at the foot of the Reliquary, sealed there with the seven heroes who tore his Sins from him. His Church sends the Vessel to kill those heroes, the seven Keepers, and open the Door. Each Relic impaled opens a wing and takes armour from the Vessel; each Keeper killed breaks one of the Door's seven locks. The seven Confessions (one per wing), countersigned by Roland, prove the Archbishop a usurper. The full canon is in [STORY](STORY.md); it replaces the V1 oath premise ([V1 narrative and cast](../../../docs/NARRATIVE_AND_NPCS.md)).

## Narthex

The resting font occupies the centre of an open cathedral crossing (built as the Ring crossing; the Ring itself moves to the Great Door below). Cassian's Forge and Maelis's confessional sit on the west walk. Stairs ascend to Vespera's perch and Roland's muster desk. A public stair leads down to the undercroft, where the Abyssal lift waits. The seven arches are split across the gallery, east walk and undercroft. Landings on the return stairs are wide enough to stop and turn. The way back to the crossing from each arch remains open while the corresponding trial is undefeated.

In Milestone 2b, build the Ring crossing as a single 640×360 screen with a fixed camera. Match the anchor's tiered platforms, indigo stone, pale distance, dark framing and warm lantern focal points. Present the playable crossing beside the [cathedral anchor](../../refs/locked/README.md) for approval before building the other Narthex rooms.

```text
                           Choir gallery
                    Vespera · Roland · Pride · Envy
                                  ↕
   West walk         ↔     Narthex crossing     ↔      East walk
   Cassian · Maelis · Wrath    Font                    Greed · Lust
                                  ↕
                               Undercroft
                          Gluttony · Sloth · lift
                                  ↕ (Abyssal lift)
                             The Great Door
                 Reliquary Ring at its centre, seven locks
                                  ↓ (seven Keepers fallen)
                Vespera at the Door · then the Archbishop (Ending B)
```

The Wrath arch stands in the West Walk forge hall (x 412), not by the Font (owner decision 2026-12-06). The Ring moves below and becomes the centre of the Door (owner direction 2026-12-05). Approved by the owner (2026-12-05), not yet built: each arch gets its own Relic altar, and the matching socket in the Door's Ring fills and glows when a Relic is impaled there. The lift reaches the Door from the start, so the Vessel can watch its seven locks break as Keepers fall (owner, 2026-12-07). The Ring is set across the seam of the Door's two leaves and its seven locks chain them shut; the seven Sin medallions arch above, each lighting as its Keeper falls; after each claim the fade goes to the Door, where that lock breaks (owner, 2026-12-07; [M4-BUILD](M4-BUILD.md), guide `refs/owner-concepts/great-door.webp`). The hub's centre room keeps its approved art as the Narthex crossing until the hub rework. After the Door opens, Vespera guards it; Ending B continues to the Archbishop. See [STORY](STORY.md#the-finale).

## Seven wings

Read each row from its Narthex arch to its Keeper. Every listed route link supports travel both ways outside an active encounter. The active trial ends in a committed victory and a return to the crossing, or a checkpoint retry on death. A cleared wing remains explorable for missed Confessions. Room names and new spatial arrangements below are design proposals. Keeper identities and pairing keys come from V1. Confessions are one per wing (owner, 2026-12-05): C1–C7 in wing order, the texts in STORY.

| ID · wing | Main room route | Side room and return | Keeper and material cues |
| --- | --- | --- | --- |
| 0 · Iron Cinder-Quarry | Furnace Walk → Slag Stairs ↓ → Offering Floor → Cinder-Anvil | C1 (Yseld) in the Assayer's Loft above Slag Stairs, with a stair and bell route. Assay flue to 4. | Malakor. Indigo quarry stone, iron rivets, amber slag and copper haze. |
| 1 · Gilded Spire | Pilgrim Landing → Bell Shaft ↑ → Choir Landing → Gilded Spire trial | C2 (Ansel) in the Choir Archive on a base-jump loop off the landing. Rope walk to 3. | Aurelia. Pale distance, cold height, gilded iron and stained-glass shafts. |
| 2 · Osseous Maw | Rib Walk → Cistern Steps ↓ → Offering Table → Gullet-Vault | C3 (Brann) in the drained channel below Cistern Steps. Cistern lever exposes a return stair. Linen cartway to 6. | Vorag. Stone ribs, drained channels, wax and muted bile. |
| 3 · Clockwork Cloister | Sundial Court → Counterweight Stair ↑ → Sleeping Gallery → Dormitory | C4 (Obediah) in the Keeper's Workshop off the gallery. Rope walk to 1. | Obediah. Bronze bells, iron chain and dusty indigo light. |
| 4 · Vault of Gilded Sorrow | Counting Hall → Balance Bridge → Hoard Descent ↓ → Hoard Chamber | C5 (Odile) in the Ledger Room off the bridge. Assay flue to 0. | Midas-Vane. Obsidian plinths, dull brass and narrow gold light. |
| 5 · Mirror-Spire Gardens | Pale Terrace → Reflecting Stair ↑ → Mirror Court → Shattered Hall | C6 (Syrinx) behind a false mirror in Mirror Court. Silvered corridor links the terrace and court from two entrances. | Syrinx. Pale flora, indigo reflections and cold silver highlights. |
| 6 · Ruby Sanctum | Votive Aisle → Candle Tiers ↓ → Pyre Altar → Heart-Forge | C7 (Perrin) in the Votive Niche off Candle Tiers. Linen cartway to 2. | Ignis. Layered crimson cloth, white wax, soot and amber wicks. |

Keep stable passage IDs `0-4` (assay flue), `1-3` (rope walk), `2-6` (linen cartway), and `5-5` (silvered corridor). Author persistent latches and distinct portal landings at both ends. A passage between two wings stays barred until both wings' arches are paid (4.10b). The demo includes the Narthex and Wrath only, with the paired full-game passage sealed.

## Regular enemies

Milestone 3 introduces one type in Wrath. Milestone 4 adds two types per remaining wing. These are proposed enemy briefs and placements for the corresponding region review.

| Wing | Proposed enemies and placement |
| --- | --- |
| Iron Cinder-Quarry | **Slag Warden**, a riveted ground patrol with a slow, readable sweep. Place the first on the broad Furnace Walk after the entry landing. |
| Gilded Spire | **Choir Sentinel**, a gold-armoured guard on the broad Choir Landing. **Bell Moth**, a pale flier in a side bay of the Bell Shaft clear of the main climb. |
| Osseous Maw | **Rib Crawler**, a low bone patrol on Rib Walk. **Cistern Leech**, an ambusher in a lower side channel of Cistern Steps. |
| Clockwork Cloister | **Clockwork Custodian**, a slow chain-driven ground patrol in Sundial Court. **Bell Moth**, reused near an upper alcove off the Counterweight Stair. |
| Vault of Gilded Sorrow | **Brass Bailiff**, a shielded patrol along Counting Hall. **Coin Scarab**, a skittering ground enemy on a wide side landing in Hoard Descent. |
| Mirror-Spire Gardens | **Glass Sentry**, a narrow duelist on Pale Terrace. **Mirror Moth**, a pale flier whose approach is marked by a shimmer in an alcove off Mirror Court. |
| Ruby Sanctum | **Wax Penitent**, a shambling ground enemy halfway down Votive Aisle. **Censer Moth**, a warm-lit flier over a side platform in Candle Tiers. |

- Create still references for silhouettes, scale and attack tells before implementing each new type. Capture comparisons in the assigned room under its actual lighting. Reuse a locked study and record any regional visual changes for returning types.
- Place enemies in room data with stable spawn IDs, patrol limits and arrival clearance. Keep portal landings, rest stations, altars, lever approaches and mandatory jump landings clear of immediate attacks. Every required route stays traversable with zero Relics, zero starting Soul and the Oathblade. Enemy spawns cannot serve as required pogo anchors or progression gates.
- Keep defeated regular enemies cleared when crossing rooms or revisiting the wing during the current life. A checkpoint reset from resting, dying or loading a save resets their spawn state. Recreate them at their authored spawn with normal alert behavior and a safe arrival path. Store Keeper defeats and progression separately from the regular-enemy reset.

## Authoring and traversal rules

- Author each room as a rectangular text grid for solids, shelves, anchors, hazards and markers. A room is at most 45 rows (one 360 px screen) tall and any width. The camera scrolls only horizontally.
- Build vertical spaces (marked ↑ or ↓ in the routes above, such as Slag Stairs, Bell Shaft and Candle Tiers) as stacks of rooms joined at their top and bottom edges. Neighbours in a stack share world x. Leave matching openings in both edges, keep the rest of each edge sealed, and give every upward crossing a ledge or shelf that a base jump reaches on the far side. A drop that crosses an edge still counts its full height for landing shake. Put stable portal destinations and conditions in a sidecar record. Draw walls, floors and fixtures from a separate art layer and material rules. Keep gameplay hit shapes and authored contact points aligned with the visible pixels.
- Use standard jumps, reachable sword-pogo anchors and environmental switches in both directions. Give every required drop a base-jump or switch route out. Keep rest stations, levers, altar prompts, evidence and exit lips readable with only the faint zero-Relic hero light. Wings and Veil open shortcuts, with optional lateral or vertical fast routes rejoining the public path.
- Validate routes with the production controller. Cover entrance to altar, paid gate, trial access, hub return and every mandatory evidence route with all seven Relics offered and any still-legal pattern of Keeper victories. A closed gate, a spent fragile shelf and an arena floor fracture each need their own state check. Zero starting Soul and the Oathblade are the traversal baseline.
- Derive step rise, gap and landing width from measured V2 feel and collision traces. Use margins for human input. The arrows and loops here describe connectivity. A vertical arrow can span several stacked rooms. The final grid, anchors and collision distances are approved together with each room.

## Directions for reference studies

Use the supplied cathedral for layered indigo masonry, warm lantern focal points, red banners, pale flora and framing across several elevations. Keep doorway silhouettes and ledge tops crisp against the pale haze. Design the Vessel independently around its linen body, sword and seven removable fittings. Explore turnarounds both with and without the fittings. For hostile silhouettes, begin with the existing Keeper identities and actions. During each region's pass, brief enemies around the authored routes and readability needs, and generate prop studies for the corresponding material set.
