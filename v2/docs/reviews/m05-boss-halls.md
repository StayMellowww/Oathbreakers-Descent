# The Keepers' halls, a last visual pass (2026-12-23)

**The first three are approved (2026-12-23).** After the wings' machines were painted, most Keepers' halls looked plainer than the rooms before them: blank dark walls, flat floors and dim centrepieces. The owner asked for the Vault, Cloister and Spire first. All of it is drawn in code (`src/game/hall-art.js`), from the locked references; no FAL cost.

| Hall | What changed | Before and after |
| --- | --- | --- |
| Hoard Chamber (Midas-Vane) | The great balance is large, gilt and slowly moving, one pan heaped; behind it a wall of strong-drawers, a few forced open; piers, vault ribs, blind arches, candles | [picture](m05/halls/vault.png) |
| Dormitory (Obediah) | A pale dial with hours, minutes and gold hands, and the works turning in a dark well; alcoves over the cots; piers, ribs, arcades, candles. The minute hand still keeps his tempo | [picture](m05/halls/cloister.png) |
| Belfry (Aurelia) | Broken stained glass with a rose in each head, piers and a ribbed vault, an oak bell frame and the ringers' wheel, which shakes and turns with the bell | [picture](m05/halls/spire.png) |

All three also have dressed stone walls, mouldings round the openings and a paved floor edge.

- **Fights unchanged:** nothing here touches layouts, hit areas or timing. The wall behind a standing Keeper is kept low in contrast, and the lower storey's glass stops above head height.
- **Frame time** (RTX 4070 Ti, 300 frames of each fight's heaviest move): no frame of 25 ms or longer; CPU 95th percentile 6.2 ms at most, GPU 2.8 ms. Not measured on a modest laptop.

Left to do, if the owner likes the direction: the Sanctum, Gardens and Maw halls, light touches to Vespera's hall, the Quarry arena's lava, and the Undercroft's blank wall.
