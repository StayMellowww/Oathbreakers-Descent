# World and room map

The Church made the Vessel so a saint could take an oath on behalf of the dead. Cassian built its body using the breath of the vanguard. Vespera divided the oath's force among seven Keepers. Impaling a Relic returns that force to her and takes something from the Vessel. The five Confessions let Roland put the dead back on the record. Their names are the foundation of the second verdict. [V1 narrative and cast](../../../docs/NARRATIVE_AND_NPCS.md)

## Narthex

The Reliquary Ring and resting font occupy the centre of an open cathedral crossing. Cassian's Forge and Maelis's confessional sit on the west walk. Stairs ascend to Vespera's perch and Roland's muster desk. A public stair leads down to the undercroft, where the Abyssal lift waits. The seven arches are split across the gallery, east walk and undercroft. Landings on the return stairs are wide enough to stop and turn. The way to the Ring from each arch remains open while the corresponding trial is undefeated.

```text
                           Choir gallery
                    Vespera · Roland · Pride · Envy
                                  ↕
   West walk         ↔      Reliquary Ring      ↔      East walk
   Cassian · Maelis         Font · Wrath               Greed · Lust
                                  ↕
                               Undercroft
                          Gluttony · Sloth · lift
                                  ↕ (seven Keeper victories)
                         Abyssal Sanctum Landing
                                  ↕
                           Vespera's Sanctuary
                                  ↓ (final victory)
                               Verdict Dais
```

After Vespera falls, the lift still lets the Vessel return to Roland. The Dais offers Bind the seal. Presenting all five Confessions adds Read the names. Countersigning is an optional conversation. The Sanctum uses an inbound shaft, a rest landing, an open return stair and Vespera's retained gallery and floor-recess behaviour.

## Seven wings

Read each row from its Narthex arch to its Keeper. Every listed route link supports travel both ways outside an active encounter. The active trial ends in a committed victory and a Ring return, or a checkpoint retry on death. A cleared wing remains explorable for missed Confessions. Room names and new spatial arrangements below are design proposals. Keeper identities, Confession assignments and pairing keys come from V1.

| ID · wing | Main room route | Side room and return | Keeper and material cues |
| --- | --- | --- | --- |
| 0 · Iron Cinder-Quarry | Furnace Walk → Slag Stairs ↓ → Offering Floor → Cinder-Anvil | C1 in the Assayer's Loft above Slag Stairs, with a stair and bell route. Assay flue to 4. | Malakor. Indigo quarry stone, iron rivets, amber slag and copper haze. |
| 1 · Gilded Spire | Pilgrim Landing → Bell Shaft ↑ → Choir Landing → Gilded Spire trial | C2 in the Choir Archive on a base-jump loop off the landing. Rope walk to 3. | Aurelia. Pale distance, cold height, gilded iron and stained-glass shafts. |
| 2 · Osseous Maw | Rib Walk → Cistern Steps ↓ → Offering Table → Gullet-Vault | Cistern lever exposes a return stair. Linen cartway to 6. | Vorag. Stone ribs, drained channels, wax and muted bile. |
| 3 · Clockwork Cloister | Sundial Court → Counterweight Stair ↑ → Sleeping Gallery → Dormitory | C3 in the Keeper's Workshop off the gallery. Rope walk to 1. | Obediah. Bronze bells, iron chain and dusty indigo light. |
| 4 · Vault of Gilded Sorrow | Counting Hall → Balance Bridge → Hoard Descent ↓ → Hoard Chamber | C4 in the Ledger Room off the bridge. Assay flue to 0. | Midas-Vane. Obsidian plinths, dull brass and narrow gold light. |
| 5 · Mirror-Spire Gardens | Pale Terrace → Reflecting Stair ↑ → Mirror Court → Shattered Hall | Silvered corridor links the terrace and court from two entrances. | Syrinx. Pale flora, indigo reflections and cold silver highlights. |
| 6 · Ruby Sanctum | Votive Aisle → Candle Tiers ↓ → Pyre Altar → Heart-Forge | C5 in the Votive Niche off Candle Tiers. Linen cartway to 2. | Ignis. Layered crimson cloth, white wax, soot and amber wicks. |

Keep stable passage IDs `0-4` (assay flue), `1-3` (rope walk), `2-6` (linen cartway), and `5-5` (silvered corridor). Author persistent latches and distinct portal landings at both ends. The demo includes the Narthex and Wrath only, with the paired full-game passage sealed.

## Authoring and traversal rules

- Author each room as a rectangular text grid for solids, shelves, anchors, hazards and markers. Put stable portal destinations and conditions in a sidecar record. Draw walls, floors and fixtures from a separate art layer and material rules. Keep gameplay hit shapes and authored contact points aligned with the visible pixels.
- Use standard jumps, reachable sword-pogo anchors and environmental switches in both directions. Give every required drop a base-jump or switch route out. Keep rest stations, levers, altar prompts, evidence and exit lips readable with only the faint zero-Relic hero light. Wings and Veil open shortcuts, with optional lateral or vertical fast routes rejoining the public path.
- Validate routes with the production controller. Cover entrance to altar, paid gate, trial access, hub return and every mandatory evidence route with all seven Relics offered and any still-legal pattern of Keeper victories. A closed gate, a spent fragile shelf and an arena floor fracture each need their own state check. Zero starting Soul and the Oathblade are the traversal baseline.
- Derive step rise, gap and landing width from measured V2 feel and collision traces. Use margins for human input. The arrows and loops here describe connectivity. The final grid, anchors and collision distances are approved together with each room.

## Directions for reference studies

Use the supplied cathedral for layered indigo masonry, warm lantern focal points, red banners, pale flora and framing across several elevations. Keep doorway silhouettes and ledge tops crisp against the pale haze. Design the Vessel independently around its linen body, sword and seven removable fittings. Explore turnarounds both with and without the fittings. For hostile silhouettes, begin with the existing Keeper identities and actions. During each region's pass, brief enemies around the authored routes and readability needs, and generate prop studies for the corresponding material set.
