// Builds the Lust wing (Ruby Sanctum) grids as text. Output: src/game/sanctum-grids.js
// Route (docs/design/WORLD.md): Votive Aisle → Candle Tiers ↓ (head, foot) → Pyre Altar →
// Heart-Forge trial, with the Votive Niche (C7, Perrin) in the grotto under the lower tiers. Rooms
// are routed with zero Relics: jump-only rises are at most 32 px, and every taller rise is a wall
// climb named in rooms.js. Stairs walk as slopes. Stacked rooms share world x and leave matching
// openings. The linen cartway (passage 2-6, 4.10b) comes in on the Candle Tiers' high bracket.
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

// Votive Aisle (120×45): the arch door on the entry landing (256); a short stair walks down to the
// long aisle (296), flat from x 208 to 704 for the Wax Penitent (4.9c); two wax-drowned steps (272,
// 248) up to the east landing and the way down. Four iron candle-wheels hang over the aisle: an
// optional way above it, reached from the east landing.
{
  const r = shell(120);
  r.fill(1, 37, 118, 44);                                           // the aisle (296)
  r.fill(1, 32, 17, 36);                                            // entry landing (256)
  for (let i = 0; i < 4; i++) r.fill(18 + i * 2, 33 + i, 19 + i * 2, 36); // the stair: 264 .. 288
  r.fill(88, 34, 93, 36).fill(94, 31, 118, 36);                     // the wax steps (272, 248)
  r.shelf(84, 90, 27).shelf(73, 79, 26).shelf(62, 68, 27).shelf(51, 57, 26); // candle-wheels (216, 208)
  r.mark(6, 31, "1").mark(12, 31, "S").mark(118, 30, "2");
  out.votiveAisleGrid = r.text();
}
// Candle Tiers, head (80×45): the way in on the top landing (96). One flight on arches walks down
// east to the bridge landing (176); a step down to the great gallery (208), whose east end is the
// Censer Moth's side platform (4.9c); a second flight walks back down west to the low landing (288)
// and the opening down (x 16-95), with brackets in it.
{
  const r = shell(80);
  r.fill(1, 12, 12, 14);                                            // top landing (96)
  for (let i = 0; i < 10; i++) r.fill(13 + i * 2, 13 + i, 14 + i * 2, 15 + i); // the first flight: 104 .. 176
  r.fill(33, 22, 44, 23);                                           // bridge landing (176), 32 px over the stair below its end
  r.fill(47, 26, 78, 44);                                           // the great gallery (208)
  for (let i = 0; i < 10; i++) r.fill(45 - i * 2, 27 + i, 46 - i * 2, 44); // the second flight: 216 .. 288
  r.fill(12, 36, 26, 44).fill(0, 44, 11, 44, ".").fill(0, 44, 1, 44); // low landing (288) and the opening
  r.shelf(2, 5, 40).shelf(7, 11, 44);                               // opening brackets (320, 352)
  r.shelf(60, 67, 22).shelf(71, 73, 18).fill(74, 18, 78, 19);       // the side platform (176), its high bracket (144) and the cartway's dock
  r.mark(76, 17, "2");
  r.mark(1, 11, "1").mark(6, 11, "S");
  out.candleTiersGrid = r.text();
}
// Candle Tiers, foot (80×45): down through the opening over two brackets (24, 48) to the upper
// landing (72); the long flight on arches walks down east to the pier (184). A cleft three tiles wide
// parts the pier from the wax buttress (216); past it the lower floor (312) leads on. Down the cleft
// a low passage runs back west under the pier into the grotto: the pool, and the Votive Niche.
{
  const r = shell(80);
  r.fill(2, 0, 11, 1, ".");                                         // opening to the head
  r.shelf(2, 5, 3).shelf(7, 11, 6);                                 // brackets (24, 48)
  r.fill(1, 39, 78, 44);                                            // lower floor and grotto (312)
  r.fill(1, 9, 16, 11);                                             // upper landing (72)
  for (let i = 0; i < 14; i++) r.fill(17 + i * 2, 10 + i, 18 + i * 2, 12 + i); // the long flight: 80 .. 184
  r.fill(45, 23, 56, 34).fill(45, 35, 56, 38, ".");                 // the pier (184), the passage under it
  r.fill(60, 27, 64, 38);                                           // the wax buttress (216)
  r.mark(3, 8, "S").mark(30, 38, "3").mark(78, 38, "2");
  out.candleTiersFootGrid = r.text();
}
// The Votive Niche (80×45): the watchman's cell, cut in the solid rock: the floor (288) and a low
// step up to the grille end (272). C7 goes here in 4.9e.
{
  const r = room(80);
  r.fill(0, 0, 79, 44).fill(16, 13, 63, 35, ".");
  r.fill(46, 34, 63, 35).fill(44, 35, 45, 35);                      // the raised end (272)
  r.mark(24, 35, "1").mark(29, 35, "S");
  out.votiveNicheGrid = r.text();
}
// Pyre Altar (120×45): the chapel floor (264), the rest station by the west door; the altar's dais
// (248), walked up both sides; a trough of dark water (280) to step through; past it a stair walks
// down to the trial's door (304).
{
  const r = shell(120);
  r.fill(1, 33, 118, 44);                                           // chapel floor (264)
  r.fill(36, 32, 59, 32).fill(38, 31, 57, 31);                      // the dais (256, 248)
  r.fill(74, 33, 80, 34, ".");                                      // the trough (280)
  for (let i = 0; i < 5; i++) r.fill(94 + i * 2, 33, 118, 33 + i, "."); // the stair: 272 .. 304
  r.mark(1, 32, "1").mark(8, 32, "S").mark(114, 37, "2");
  out.pyreAltarGrid = r.text();
}
// The Heart-Forge (80×45, one screen): the floor (312) between its walls; one ledge a side, at two
// heights (232, 216), each a short wall climb.
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);        // walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44);                                            // floor (312)
  r.shelf(4, 10, 29).shelf(68, 75, 27);                             // wall ledges (232, 216)
  r.mark(4, 38, "1").mark(14, 38, "S");
  out.heartForgeGrid = r.text();
}
let js = "// The Lust wing (Ruby Sanctum), as 8×8 text grids. Built by tools/sanctum-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
