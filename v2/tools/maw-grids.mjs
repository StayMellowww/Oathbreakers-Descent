// Builds the Gluttony wing (Osseous Maw) grids as text. Output: src/game/maw-grids.js
// Route (docs/design/WORLD.md): Rib Walk → Cistern Steps ↓ (head, foot) → Offering Table → Gullet-Vault
// trial. Below the foot's water, once its lever drains it, the low channel (C3, Brann). The way in runs
// west, then the cistern is crossed twice, west in its head and east in its foot. Rooms are routed with
// zero Relics: jump-only rises are at most 32 px, and every taller rise is a wall climb named in rooms.js.
// Stairs walk as slopes. Stacked rooms share world x and leave matching openings.
import { writeFileSync } from "node:fs";
function room(cols, rows = 45) {
  const g = Array.from({ length: rows }, () => Array(cols).fill("."));
  const api = {
    fill(c0, r0, c1, r1, ch = "#") { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch; return api; },
    shelf(c0, c1, r) { return api.fill(c0, r, c1, r, "="); },
    // Steps from column c0, each [columns wide], one row further down (dir 1) or up (-1), solid to `to`.
    steps(c0, r0, widths, dir, to) { let c = c0, r = r0; for (const w of widths) { api.fill(c, r, c + w - 1, to); c += w; r += dir; } return api; },
    mark(c, r, ch) { g[r][c] = ch; return api; },
    text() { return g.map(r => r.join("")).join("\n"); },
  };
  return api;
}
const shell = (cols, r = room(cols)) => r.fill(0, 0, cols - 1, 1).fill(0, 0, 0, 44).fill(cols - 1, 0, cols - 1, 44);
const out = {};

// Rib Walk (132×45): the arch door on the east landing (248); a stair walks down west to the long clear
// floor (296, x 272-832) for the Rib Crawler (4.10c); the linen dock (272), a cart's height above it, with
// the cartway's gate (passage 2-6); a stair down west (320) to the cistern's door. Two pairs of bracketed
// ledges by the end walls (240, 216; 232, 208): a higher way past the floor's ends.
{
  const r = shell(132);
  r.fill(1, 40, 130, 44).fill(34, 37, 130, 44);                     // the low west end (320), the floor (296)
  r.fill(22, 34, 33, 44).steps(12, 39, [2, 2, 2, 2, 2], -1, 44);    // the dock (272), its stair: 312 .. 280
  r.fill(114, 31, 130, 44).steps(104, 36, [2, 2, 2, 2, 2], -1, 44); // the east landing (248), its stair: 288 .. 256
  r.shelf(38, 45, 30).shelf(50, 56, 27);                            // west ledges (240, 216)
  r.shelf(98, 105, 29).shelf(87, 93, 26);                           // east ledges (232, 208)
  r.mark(1, 39, "2").mark(27, 33, "3").mark(118, 30, "S").mark(125, 30, "1");
  out.ribWalkGrid = r.text();
}
// Cistern Steps, head (96×45): in by the east wall on the landing (104); a solid stair walks down to a
// corbelled slab (144); a ledge on bone brackets (168); a broken bridge (192) over the open shaft; the
// west landing (200) and its stair down to the opening (x 16-95). A fall lands on the shaft's floor (296),
// and three ledges under the slab (264, 232, 200) climb back out.
{
  const r = shell(96);
  r.fill(28, 37, 94, 44);                                           // the shaft's floor (296)
  r.fill(84, 13, 94, 44).steps(76, 17, [2, 2, 2, 2], -1, 44);       // the east landing (104), its stair: 136 .. 112
  r.fill(66, 18, 75, 19);                                           // the corbelled slab (144)
  r.shelf(57, 62, 21);                                              // the bracketed ledge (168)
  r.fill(43, 24, 53, 25).fill(30, 24, 39, 25);                      // the broken bridge (192)
  r.fill(23, 25, 29, 44).steps(12, 32, [1, 1, 1, 2, 2, 2, 2], -1, 44); // the west landing (200), its stair: 256 .. 208
  r.fill(1, 44, 11, 44, ".").fill(1, 44, 1, 44);                    // the opening down
  r.shelf(7, 11, 36).shelf(2, 5, 40).shelf(7, 11, 44);              // its brackets (288, 320, 352)
  r.shelf(67, 73, 33).shelf(58, 63, 29).shelf(65, 70, 25);          // the way back up (264, 232, 200)
  r.mark(94, 12, "1").mark(90, 12, "S");
  out.cisternStepsGrid = r.text();
}
// Cistern Steps, foot (96×45): down over three brackets (24, 56, 88) to the west landing (112). Its stair
// walks on down into the water (line 176) to the cistern's floor (320): the return stair, bare once the
// lever has drained it. Ledges (136, 152, 136) cross over the water to the sluice wall (152), the lever on
// its top, and the way east. Under that floor runs the channel (320), through the sluice's mouth.
{
  const r = shell(96);
  r.fill(2, 0, 11, 1, ".");                                         // opening to the head
  r.shelf(2, 5, 3).shelf(7, 11, 7).shelf(2, 5, 11);                 // brackets (24, 56, 88)
  r.fill(1, 40, 94, 44);                                            // the cistern's floor and the channel (320)
  r.fill(1, 14, 13, 44);                                            // the west landing (112)
  r.steps(14, 15, [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1], 1, 44); // the stair: 120 .. 312
  r.shelf(26, 32, 17).shelf(37, 43, 19).shelf(48, 53, 17);          // the ledges over the water (136, 152, 136)
  r.fill(58, 19, 94, 31);                                           // the sluice wall and the east floor (152)
  r.mark(6, 13, "S").mark(94, 18, "2").mark(94, 39, "3");
  out.cisternStepsFootGrid = r.text();
}
// The Low Channel (80×45): the drain the cistern emptied into, cut in the rock: in by its west mouth
// (288); a sump two steps down (304); up a short stair to the bay at its dry east end (272), where C3's
// saint stands (4.10e).
{
  const r = room(80);
  r.fill(0, 0, 79, 44).fill(4, 26, 75, 35, ".").fill(48, 17, 75, 35, ".");   // room over the bay for the saint
  r.fill(22, 36, 45, 37, ".").fill(20, 36, 21, 36, ".").fill(46, 36, 47, 36, "."); // the sump, one step in, one out
  r.fill(52, 35, 53, 35).fill(54, 34, 75, 35);                      // the step (280) and the bay (272)
  r.mark(4, 35, "1").mark(9, 35, "S");
  out.lowChannelGrid = r.text();
}
// Offering Table (120×45): the hall's floor (264), the rest station by the west door; the great table
// (top 200, 240 px) with a bench at each end (232), all three to be stood on; east of the breach a stair
// walks up to the jaw's terrace (232) and the trial's door.
{
  const r = shell(120);
  r.fill(1, 33, 118, 44);                                           // the hall (264)
  r.steps(89, 32, [2, 2, 2], -1, 32).fill(95, 29, 118, 32);         // the stair: 256 .. 240; the terrace (232)
  r.shelf(30, 59, 25).shelf(24, 28, 29).shelf(61, 65, 29);          // the table (200), its benches (232)
  r.mark(1, 32, "1").mark(8, 32, "S").mark(118, 28, "2");
  out.offeringTableGrid = r.text();
}
// The Gullet-Vault (80×45, one screen): the floor (312) between its walls, the pool in it (x 216-423, bed
// 328: a plain jump from any point); one ledge a side at two heights (216, 240), each a wall climb.
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);        // walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44).fill(27, 39, 52, 40, ".");                  // floor (312) and pool (bed 328)
  r.shelf(4, 11, 27).shelf(69, 75, 30);                             // wall ledges (216, 240)
  r.mark(4, 38, "1").mark(12, 38, "S");
  out.gulletVaultGrid = r.text();
}
let js = "// The Gluttony wing (Osseous Maw), as 8×8 text grids. Built by tools/maw-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
