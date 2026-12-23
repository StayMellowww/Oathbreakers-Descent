// Builds the Sloth wing (Clockwork Cloister) grids as text. Output: src/game/cloister-grids.js
// Route (docs/design/WORLD.md): Sundial Court → Counterweight Stair ↑ (foot, head) → Sleeping
// Gallery → Dormitory trial, with the Keeper's Workshop off the gallery (C4, Obediah) and the rope
// walk (passage 1-3) from the Counterweight Stair's tower top to the Gilded Spire's Pilgrim
// Landing. Rooms are routed with zero Relics: jump-only rises are at most 32 px, and every taller
// rise is a wall climb named in rooms.js. Stacked rooms share world x and leave matching openings
// in their edges.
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

// Sundial Court (120×45): the arch door at the west end of the court's floor (288), where the
// Custodian will plod (4.7c); the sundial's plinth (264), one jump; the cloister wall (208) at the
// east end, climbed by wall jumps on its west face, and the way on to the Counterweight Stair.
{
  const r = shell(120);
  r.fill(1, 36, 118, 44);                                           // court floor (288)
  r.fill(30, 33, 42, 35);                                           // the sundial's plinth (264)
  r.fill(96, 26, 118, 35);                                          // cloister wall (208), face x 768
  r.mark(6, 35, "1").mark(14, 35, "S").mark(117, 25, "2");
  out.sundialCourtGrid = r.text();
}
// Counterweight Stair, foot (80×45): the way in on the west ledge (208), climbed back by wall
// jumps on its east face from the shaft's floor (312). The counterweight wall (136) is climbed by
// wall jumps on either face; from its top a ladder of gear brackets (104, 72, 40, 24), each one
// jump, climbs to the opening into the head (x 240-399). East of the brackets a stone flight walks
// up from the floor to the weights' landing (256) under the counterweights.
{
  const r = shell(80);
  r.fill(30, 0, 49, 1, ".");                                        // opening to the head
  r.fill(1, 39, 78, 44);                                            // shaft floor (312)
  r.fill(1, 26, 11, 38);                                            // west ledge (208), face x 96
  r.fill(20, 17, 27, 38);                                           // counterweight wall (136), face x 160
  r.shelf(43, 49, 13);                                              // the clockwork steps' way on (104)
  r.shelf(30, 36, 13).shelf(43, 49, 9).shelf(30, 36, 5).shelf(43, 49, 3); // 104, 72, 40, 24
  for (let i = 0; i < 6; i++) r.fill(56 + i * 2, 38 - i, 57 + i * 2, 38);  // the flight: risers 304 .. 264
  r.fill(68, 32, 78, 38);                                           // the weights' landing (256)
  r.mark(1, 25, "1").mark(6, 25, "S");
  out.counterweightStairGrid = r.text();
}
// Counterweight Stair, head (80×45): the climb from the foot lands on a bracket in the opening
// (352), one jump below the floor (320). The counterweight tower (96) is climbed by wall jumps on
// its west face; on its top, the rope walk's gate (passage 1-3, to the Spire) and the way on to the
// Sleeping Gallery. Two brackets (288, 256) climb west to the alcove (224), clear of the climb.
{
  const r = shell(80);
  r.fill(1, 40, 78, 44).fill(30, 40, 49, 44, ".");                  // floor (320) and the opening
  r.shelf(43, 49, 44).shelf(30, 36, 44);                            // opening brackets (352)
  r.fill(60, 12, 78, 39);                                           // counterweight tower (96), face x 480
  r.shelf(18, 23, 36).shelf(8, 13, 32);                             // brackets 288, 256
  r.fill(1, 28, 6, 29);                                             // the alcove (224)
  r.mark(78, 11, "2").mark(66, 11, "3").mark(55, 39, "S");
  out.counterweightStairHeadGrid = r.text();
}
// The Sleeping Gallery (120×45): the long upper gallery (256). The rest station near the west
// door; the stopped clock's dais (208) at its middle, climbed by wall jumps on either face; the
// Keeper's Workshop's door beyond it, and the way on to the Dormitory at the east end.
{
  const r = shell(120);
  r.fill(1, 32, 118, 44);                                           // gallery floor (256)
  r.fill(30, 32, 54, 40, ".");                                     // the fallen floor (328), x 240-440
  r.fill(64, 26, 79, 31);                                           // the clock's dais (208), faces x 512 and 640
  r.mark(1, 31, "1").mark(8, 31, "S").mark(100, 31, "3").mark(118, 31, "2");
  out.sleepingGalleryGrid = r.text();
}
// The Keeper's Workshop (80×45), off the gallery: Obediah's drafting room. The floor (288), the
// workbench (256) and the drafting loft (224), each one jump; a gear shelf (192) above the loft.
// C4 goes here in 4.7e.
{
  const r = shell(80);
  r.fill(1, 36, 78, 44);                                            // floor (288)
  r.shelf(40, 48, 32).shelf(52, 70, 28).shelf(58, 66, 24);         // bench 256, loft 224, gear shelf 192
  r.mark(12, 35, "1").mark(20, 35, "S");
  out.keepersWorkshopGrid = r.text();
}
// The Dormitory (80×45, one screen): the floor (312) between its walls; a ledge (232) on each
// wall, climbed by a wall jump on the wall below it (as the Spire's belfry corbels are).
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);       // walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44);                                            // floor (312)
  r.shelf(4, 11, 29).shelf(68, 75, 29);                             // wall ledges (232)
  r.mark(4, 38, "1").mark(14, 38, "S");
  out.dormitoryGrid = r.text();
}
let js = "// The Sloth wing (Clockwork Cloister), as 8×8 text grids. Built by tools/cloister-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
