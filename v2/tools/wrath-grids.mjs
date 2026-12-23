// Builds the Wrath wing (Iron Cinder-Quarry) grids as text. Output: src/game/wrath-grids.js
// Route (docs/design/WORLD.md): Furnace Walk → Slag Stairs ↓ (head, foot) → Offering Floor →
// Cinder-Anvil, with the Assayer's Loft stacked above the Slag Stairs head. Rooms are routed
// with zero Relics: jump-only rises are at most 32 px, and every taller rise is a wall climb
// named in rooms.js. Stacked rooms share world x and leave matching openings in their edges.
import { writeFileSync } from "node:fs";
function room(cols, rows = 45) {
  const g = Array.from({ length: rows }, () => Array(cols).fill("."));
  const api = {
    fill(c0, r0, c1, r1, ch = "#") { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch; return api; },
    shelf(c0, c1, r) { return api.fill(c0, r, c1, r, "="); },
    mark(c, r, ch) { g[r][c] = ch; return api; },
    text() { return g.map(r => r.join("")).join("\n"); },
  };
  return api;
}
const shell = (cols, r = room(cols)) => r.fill(0, 0, cols - 1, 1).fill(0, 0, 0, 44).fill(cols - 1, 0, cols - 1, 44);
const out = {};

// Furnace Walk (120×45): the arch door on the entry landing (240), a walked stair down to the
// quarry floor (288) where the first Slag Warden patrols, the furnace mass (200) climbed by wall jumps
// or reached by hoist, gantry (112) and ladder, open slag crossed by the ore cart, and the east terrace (256).
{
  const r = shell(120);
  r.fill(1, 30, 16, 44);                                            // entry landing (240)
  r.fill(17, 31, 18, 44).fill(19, 32, 20, 44).fill(21, 33, 22, 44)  // one-tile risers 248..280
    .fill(23, 34, 24, 44).fill(25, 35, 26, 44);
  r.fill(27, 36, 52, 44);                                           // quarry floor (288)
  r.fill(53, 25, 60, 44);                                           // furnace mass (200), x 424-488
  r.fill(61, 44, 94, 44);                                           // the slag's bed, x 488-760
  r.fill(95, 32, 118, 44);                                          // east terrace (256)
  r.shelf(27, 60, 14);                                              // gantry (112), x 216-488
  r.mark(6, 29, "1").mark(117, 31, "2").mark(10, 29, "S");
  out.furnaceWalkGrid = r.text();
}
// Slag Stairs head (80×45): the entry ledge (248) and a walked stair down to the landing (304)
// beside the pit to the foot (x 320-439). Two slag shelves step down into the pit (328, 352);
// the far shelf (352) is the landing for climbs up from the foot. A hoist in the pit goes up to a walkway
// (144) and, at its foot, is the step across to the east ledge (304), where the assay buttress (176) and tower (56) are climbed by
// wall jumps to the loft shelf (24) under the opening to the Assayer's Loft (x 560-623).
{
  const r = shell(80);
  r.fill(70, 0, 77, 1, ".");                                        // opening to the loft
  r.fill(1, 38, 78, 44).fill(40, 38, 54, 44, ".");                  // floor (304) and the pit
  r.fill(1, 31, 14, 37);                                            // entry ledge (248)
  for (let i = 0; i < 6; i++) r.fill(15 + i * 2, 32 + i, 16 + i * 2, 37); // risers 256..296
  r.shelf(40, 43, 41).shelf(44, 47, 44);                            // pit shelves (328, 352)
  r.shelf(53, 63, 18);                                              // walkway between the hoists (144)
  r.fill(68, 22, 78, 37);                                           // assay buttress (176), face x 544
  r.fill(74, 7, 78, 21);                                            // assay tower (56), face x 592
  r.shelf(70, 73, 3);                                               // loft shelf (24)
  r.mark(1, 30, "1").mark(6, 30, "S");
  out.slagStairsHeadGrid = r.text();
}
// Slag Stairs foot (80×45): the fall from the head lands on the slag floor (312); the east door
// leads on to the Offering Floor across a trench of slag (x 440-583). The way back up: the slag block (216) by wall jumps on its
// east face, then a stair of slag shelves (184..24), each one jump, to the shelf under the pit.
{
  const r = shell(80);
  r.fill(40, 0, 54, 1, ".");                                        // opening to the head
  r.fill(1, 39, 78, 44).fill(55, 39, 72, 43, ".");                                            // slag floor (312)
  r.fill(24, 27, 35, 38);                                           // slag block (216), face x 288
  r.shelf(14, 19, 23).shelf(24, 29, 19).shelf(34, 39, 15)           // 184, 152, 120
    .shelf(30, 35, 11).shelf(40, 43, 7).shelf(44, 47, 3);           // 88, 56, 24
  r.mark(78, 38, "2").mark(48, 38, "S");
  out.slagStairsFootGrid = r.text();
}
// The Assayer's Loft (80×45), above the head: the climb from the head's loft shelf lands on
// the shelf in the opening (352), one jump below the loft floor (320). A walked stair rises
// west to the assayer's platform (272), where Yseld's Tally waits (Milestone 3.8).
{
  const r = shell(80);
  r.fill(1, 40, 78, 44).fill(70, 40, 77, 44, ".");                  // floor (320) and the opening
  r.shelf(70, 73, 44);                                              // opening shelf (352)
  r.fill(1, 34, 15, 39);                                            // assayer's platform (272)
  for (let i = 0; i < 5; i++) r.fill(16 + i * 2, 35 + i, 17 + i * 2, 39); // risers 280..312
  r.mark(40, 39, "S");
  r.mark(62, 39, "1");                                              // the assay flue's hatch (4.6b), to the Vault
  out.assayersLoftGrid = r.text();
}
// Offering Floor (120×45): the rest station near the west door (floor 312); a ledge (256) climbed by
// wall jumps on its west face; a trench of slag (x 400-543); the offering terrace (256); a walked stair down to the quiet
// antechamber (288) and the arena door.
{
  const r = shell(120);
  r.fill(1, 39, 21, 44);                                            // floor (312)
  r.fill(22, 32, 49, 44);                                           // ledge (256), face x 176
  r.fill(50, 44, 67, 44);                                           // the slag's bed
  r.fill(68, 32, 97, 44);                                           // offering terrace (256), x 544-784
  for (let i = 0; i < 4; i++) r.fill(98 + i * 2, 33 + i, 99 + i * 2, 44); // risers 264..288
  r.fill(106, 36, 118, 44);                                         // antechamber (288)
  r.mark(1, 38, "1").mark(118, 35, "2").mark(10, 38, "S");
  out.offeringFloorGrid = r.text();
}
// Cinder-Anvil (80×45, one screen): the stone bridge (296) over the molten pit, between two
// chain-winch walls; the anvil-altar at the centre (32 wide, 24 high, top 272).
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);      // winch housings are the walls (x 0-31, 608-639)
  r.fill(4, 37, 75, 39);                                            // bridge (296), 24 px thick
  r.fill(4, 44, 75, 44);                                            // the molten pit's bed, out of reach
  r.fill(38, 34, 41, 36);                                           // anvil-altar (272)
  r.mark(4, 36, "1").mark(12, 36, "S");
  out.cinderAnvilGrid = r.text();
}
let js = "// The Wrath wing (Iron Cinder-Quarry), as 8×8 text grids. Built by tools/wrath-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
