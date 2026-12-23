// Builds the Greed wing (Vault of Gilded Sorrow) grids as text. Output: src/game/vault-grids.js
// Route (docs/design/WORLD.md): Counting Hall → Balance Bridge → Hoard Descent ↓ (top, foot) →
// Hoard Chamber trial, with the Ledger Room off the bridge (C5, Odile) and the assay flue (passage
// 0-4) from the Counting Hall's dais to the Assayer's Loft in the Quarry. Rooms are routed with zero
// Relics: jump-only rises are at most 32 px, and every taller rise is a wall climb named in
// rooms.js. Stacked rooms share world x and leave matching openings in their edges.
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

// Counting Hall (120×45): the arch door at the west end of the long counting floor (288), where
// the Bailiff walks (4.6c); the auditors' dais (208) at the east end, climbed by wall jumps on its
// west face, carries the assay flue's hatch and the way on to the Balance Bridge.
{
  const r = shell(120);
  r.fill(1, 36, 118, 44);                                           // counting floor (288)
  r.fill(96, 26, 118, 35);                                          // auditors' dais (208), face x 768
  r.fill(21, 32, 24, 35).fill(25, 28, 30, 35).fill(31, 32, 34, 35); // the tally stack (256, 224, 256), a jump a step
  r.fill(35, 25, 69, 25);                                           // clerks' gallery (200), x 280-560
  r.mark(6, 35, "1").mark(12, 35, "S").mark(104, 25, "3").mark(117, 25, "2");
  out.countingHallGrid = r.text();
}
// Balance Bridge (120×45): the west abutment (208) with the rest station and the Ledger Room's
// door; the bridge deck (208) over the chasm, broken for 200 px where the great balance's two pans are
// the way across; the east abutment and the way on. A fall through the break lands on the chasm
// floor (344) between the two break piers, and either pier's face is climbed out by wall jumps.
{
  const r = shell(120);
  r.fill(1, 26, 29, 44).fill(90, 26, 118, 44);                      // abutments (208), faces x 240 and 720
  r.fill(30, 26, 47, 27).fill(73, 26, 89, 27);                      // the deck (208), broken at x 384-583
  r.fill(30, 43, 89, 44);                                           // the chasm floor (344)
  r.fill(45, 28, 47, 42).fill(73, 28, 75, 42);                      // the break piers, faces x 384 and 584
  r.mark(1, 25, "1").mark(20, 25, "3").mark(118, 25, "2").mark(8, 25, "S");
  out.balanceBridgeGrid = r.text();
}
// The Ledger Room (80×45), off the bridge: Odile's clerk's room. The floor (288), a ledger press
// shelf (256) and the reading loft (224), each one jump. C5 goes here in 4.6e.
{
  const r = shell(80);
  r.fill(1, 36, 78, 44);                                            // floor (288)
  r.shelf(28, 35, 32).shelf(40, 62, 28);                            // press shelf 256, reading loft 224
  r.mark(12, 35, "1").mark(20, 35, "S");
  out.ledgerRoomGrid = r.text();
}
// Hoard Descent, top (80×45): the way in on the west ledge (208); the coin slope (264) below it,
// climbed back by wall jumps on the ledge's east face; the shaft's mouth (x 368-559) open into the
// foot, with three shelves (288, 320, 352) a jump apart for the climb back up.
{
  const r = shell(80);
  r.fill(1, 26, 23, 44);                                            // west ledge (208), face x 192
  r.fill(24, 33, 45, 44);                                           // coin slope (264)
  r.fill(70, 34, 78, 44);                                           // east sill (272)
  r.shelf(48, 53, 36).shelf(60, 66, 40).shelf(50, 55, 44);          // 288, 320, 352
  r.shelf(55, 59, 32).shelf(48, 51, 29);                            // up from the shaft's top shelf (256, 232)
  r.shelf(52, 68, 26);                                              // the assessors' walk (208), to the sill
  r.mark(1, 25, "1").mark(10, 25, "S");
  out.hoardDescentGrid = r.text();
}
// Hoard Descent, foot (80×45): the floor (320); the wide side landing (264) to the west, where
// the Coin Scarab skitters (4.6c), climbed by wall jumps on its east face; the strongbox stack
// (32), climbed over by wall jumps on either face, its top a jump below the shaft's lowest shelf;
// the way on to the Hoard Chamber at the east end, past the stack.
{
  const r = shell(80);
  r.fill(46, 0, 69, 1, ".");                                        // the mouth from the top
  r.fill(1, 40, 78, 44);                                            // floor (320)
  r.fill(1, 33, 28, 39);                                            // side landing (264), face x 232
  r.fill(54, 4, 62, 39);                                            // strongbox stack (32), faces x 432 and 504
  r.mark(78, 39, "2").mark(40, 39, "S");
  out.hoardDescentFootGrid = r.text();
}
// The Hoard Chamber (80×45, one screen): the vault floor (312) between its walls; a ledge (248)
// on each wall, reached by a jump from a stepped obsidian mound (280) in front of it, walked over
// like a stair.
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);       // walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44);                                            // floor (312)
  r.shelf(4, 11, 31).shelf(68, 75, 31);                             // wall ledges (248)
  for (const c of [13, 65]) for (let k = 0; k < 4; k++) r.fill(c - k, 35 + k, c + 1 + k, 38); // mounds (280)
  r.mark(4, 38, "1").mark(14, 38, "S");
  out.hoardChamberGrid = r.text();
}
let js = "// The Greed wing (Vault of Gilded Sorrow), as 8×8 text grids. Built by tools/vault-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
