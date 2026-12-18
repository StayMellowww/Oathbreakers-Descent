// Builds the Envy wing (Mirror-Spire Gardens) grids as text. Output: src/game/gardens-grids.js
// Route (docs/design/WORLD.md): Pale Terrace → Reflecting Stair ↑ (foot, head) → Mirror Court →
// Shattered Hall trial, with a cell behind a false mirror in the court (C6, Syrinx) and the silvered
// corridor (passage 5-5), a mirrored stair-hall from the court back down to the terrace. Rooms are
// routed with zero Relics: jump-only rises are at most 32 px, and every taller rise is a wall climb
// named in rooms.js. Stairs walk as slopes. Stacked rooms share world x and leave matching openings.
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

// Pale Terrace (120×45): the arch door and the silver gate (passage 5-5) on the lower terrace
// (288); a broad stair walks up to the upper terrace (240), where the Glass Sentry will stand
// (4.8c); the garden wall (160) at the east end, climbed by wall jumps on its west face.
{
  const r = shell(120);
  r.fill(1, 36, 118, 44);                                           // lower terrace (288)
  for (let i = 0; i < 6; i++) r.fill(40 + i * 2, 35 - i, 41 + i * 2, 35);  // the stair: 280 .. 240
  r.fill(52, 30, 118, 35);                                          // upper terrace (240)
  r.fill(96, 20, 118, 29);                                          // garden wall (160), face x 768
  r.mark(6, 35, "1").mark(14, 35, "S").mark(25, 35, "3").mark(117, 19, "2");
  out.paleTerraceGrid = r.text();
}
// Reflecting Stair, foot (80×45): the way in on the west ledge (160), climbed back by wall jumps on
// its east face from the pool's floor (312). One great flight walks up east from the floor to the
// landing (184); the mirror wall (72) is climbed by wall jumps on its west face, and two brackets
// (40, 24) lead west from its top to the opening into the head (x 320-495).
{
  const r = shell(80);
  r.fill(40, 0, 61, 1, ".");                                        // opening to the head
  r.fill(1, 39, 78, 44);                                            // the pool's floor (312)
  r.fill(1, 20, 13, 38);                                            // west ledge (160), face x 112
  for (let i = 0; i < 16; i++) r.fill(18 + i * 2, 38 - i, 19 + i * 2, 38); // the great flight: 304 .. 184
  r.fill(50, 23, 63, 38);                                           // the landing (184)
  r.fill(64, 9, 78, 38);                                            // the mirror wall (72), face x 512
  r.shelf(55, 61, 5).shelf(43, 49, 3);                              // brackets 40, 24
  r.mark(1, 19, "1").mark(6, 19, "S");
  out.reflectingStairGrid = r.text();
}
// Reflecting Stair, head (80×45): up through the opening onto a bracket (352), west to the floor
// (320) and up a second flight, walking west, to its landing (224). The shaft's west wall is climbed
// to a ledge (144), and a broken bridge (112) crosses back east over the opening in three spans to
// the tower top and the way on to Mirror Court.
{
  const r = shell(80);
  r.fill(1, 40, 78, 44).fill(40, 40, 61, 44, ".");                  // floor (320) and the opening
  r.shelf(43, 49, 44).shelf(55, 61, 44);                            // opening brackets (352)
  for (let i = 0; i < 12; i++) r.fill(32 - i * 2, 39 - i, 33 - i * 2, 39); // the second flight: 312 .. 224
  r.fill(1, 28, 9, 39);                                             // its landing (224)
  r.shelf(1, 8, 18);                                                // the west wall's ledge (144)
  r.shelf(12, 24, 14).shelf(30, 42, 14).shelf(48, 56, 14);          // the broken bridge (112)
  r.fill(62, 14, 78, 39);                                           // the tower (112)
  r.mark(78, 13, "2").mark(36, 39, "S");
  out.reflectingStairHeadGrid = r.text();
}
// Mirror Court (120×45): the court floor (264), the rest station near the west door and the silver
// gate beyond it; the dry fountain (240, 216), one jump a tier; from its top a bracket (184) and the
// Mirror Moth's alcove (152); the false mirror's door; a stair walks up to the east landing (216)
// and the way on to the Shattered Hall.
{
  const r = shell(120);
  r.fill(1, 33, 118, 44);                                           // court floor (264)
  r.fill(44, 30, 55, 32).fill(48, 27, 51, 29);                      // the dry fountain (240, 216)
  r.shelf(57, 62, 23);                                              // bracket (184)
  r.fill(65, 19, 72, 20);                                           // the alcove's slab (152)
  for (let i = 0; i < 6; i++) r.fill(92 + i * 2, 32 - i, 93 + i * 2, 32);  // the stair: 256 .. 216
  r.fill(104, 27, 118, 32);                                         // east landing (216)
  r.mark(1, 32, "1").mark(8, 32, "S").mark(29, 32, "4").mark(82, 32, "3").mark(118, 26, "2");
  out.mirrorCourtGrid = r.text();
}
// The silvered corridor (80×45, passage 5-5): from the court's gate on the high landing (136), one
// long stair walks down west to the low landing (296) and the terrace's gate.
{
  const r = shell(80);
  r.fill(1, 37, 19, 44);                                            // low landing (296)
  for (let i = 0; i < 20; i++) r.fill(20 + i * 2, 36 - i, 21 + i * 2, 44); // the long stair: 288 .. 136
  r.fill(60, 17, 78, 44);                                           // high landing (136)
  r.mark(72, 16, "1").mark(66, 16, "S").mark(8, 36, "2");
  out.silveredCorridorGrid = r.text();
}
// Behind the Glass (80×45): the mirror-maker's cell behind the false mirror, cut in the solid wall:
// the floor (288) and a bench (264). C6 goes here in 4.8e.
{
  const r = room(80);
  r.fill(0, 0, 79, 44).fill(12, 9, 67, 35, ".");                   // the cell
  r.shelf(47, 54, 33);                                              // the silvering bench (264)
  r.mark(27, 35, "1").mark(32, 35, "S");
  out.behindTheGlassGrid = r.text();
}
// The Shattered Hall (80×45, one screen): the floor (312) between its walls; a ledge on each wall,
// both at 232 (80 px, one kick, as the Dormitory's), the west one wider.
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);       // walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44);                                            // floor (312)
  r.shelf(4, 12, 29).shelf(69, 75, 29);                             // wall ledges (232), uneven widths
  r.mark(4, 38, "1").mark(14, 38, "S");
  out.shatteredHallGrid = r.text();
}
let js = "// The Envy wing (Mirror-Spire Gardens), as 8×8 text grids. Built by tools/gardens-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
