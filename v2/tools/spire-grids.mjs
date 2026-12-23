// Builds the Pride wing (Gilded Spire) grids as text. Output: src/game/spire-grids.js
// Route (docs/design/WORLD.md): Pilgrim Landing → Bell Shaft ↑ (foot, head) → Choir Landing →
// Gilded Spire trial, with the Choir Archive stacked above the Choir Landing on a base-jump loop
// (up a ladder of brackets, across the archive, down through its far opening). Rooms are routed
// with zero Relics: jump-only rises are at most 32 px, and every taller rise is a wall climb named
// in rooms.js. Stacked rooms share world x and leave matching openings in their edges.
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

// Pilgrim Landing (120×45): the arch door on the low pilgrim floor (288), a walked stair of
// pilgrim steps up to the long landing (256) under the arches, the pilgrims' buttress (176)
// climbed by wall jumps on both faces, and the way on to the Bell Shaft at the east end.
{
  const r = shell(120);
  r.fill(1, 36, 44, 44);                                            // pilgrim floor (288)
  r.fill(45, 35, 46, 44).fill(47, 34, 48, 44).fill(49, 33, 50, 44); // risers 280, 272, 264
  r.fill(51, 32, 118, 44);                                          // the landing (256)
  r.fill(85, 32, 104, 39, ".");                                    // the fallen span: a pit (320), x 680-840
  r.fill(74, 22, 79, 31);                                           // pilgrims' buttress (176), faces x 592 and 640
  r.mark(6, 35, "1").mark(10, 35, "S").mark(117, 31, "2");
  r.mark(77, 21, "3");                                              // the rope walk's gate (4.7b), to the Cloister
  out.pilgrimLandingGrid = r.text();
}
// Bell Shaft foot (80×45): the shaft's floor (312). The bell wall (136) is climbed by wall jumps
// on its west face; from its top a ladder of gilded brackets (104, 72, 40, 24), each one jump,
// climbs to the opening into the head (x 240-399).
{
  const r = shell(80);
  r.fill(30, 0, 49, 1, ".");                                        // opening to the head
  r.fill(1, 39, 78, 44);                                            // floor (312)
  r.fill(20, 17, 27, 38);                                           // bell wall (136), face x 160
  // Brackets on the shaft's inner piers (x 232-240 west, 400-408 east), zigzagging up.
  r.shelf(30, 36, 13).shelf(43, 49, 9).shelf(30, 36, 5).shelf(43, 49, 3); // 104, 72, 40, 24
  r.shelf(43, 49, 13);                                              // the bell ladder's way on to the brackets (104)
  r.fill(70, 35, 73, 38).fill(74, 32, 78, 38);                      // the ringers' steps (280, 256)
  r.mark(1, 38, "1").mark(8, 38, "S");
  out.bellShaftGrid = r.text();
}
// Bell Shaft head (80×45): the climb from the foot lands on the bracket in the opening (352),
// one jump below the floor (320). The bell frame's pier (96) is climbed by wall jumps on its west
// face to the way out to the Choir Landing. Two brackets (288, 256) climb west to the side bay
// (224) clear of the climb.
{
  const r = shell(80);
  r.fill(1, 40, 78, 44).fill(30, 40, 49, 44, ".");                  // floor (320) and the opening
  r.shelf(43, 49, 44).shelf(30, 36, 44);                            // opening brackets (352), east and west
  r.fill(60, 12, 78, 39);                                           // bell frame pier (96), face x 480
  r.shelf(18, 23, 36).shelf(8, 13, 32);                             // brackets 288, 256
  r.fill(1, 28, 6, 29);                                             // side bay (224)
  r.mark(78, 11, "2").mark(55, 39, "S");
  out.bellShaftHeadGrid = r.text();
}
// Choir Landing (120×45): the choir slab (272) over its tracery undercroft. The rest station by
// the west door; a ladder of brackets, each one jump (240 .. 24), climbs to the archive opening
// (x 240-319); the archive's far opening (x 640-719) drops back onto the slab. The arena door at
// the east end.
{
  const r = shell(120);
  r.fill(30, 0, 39, 1, ".").fill(80, 0, 89, 1, ".");                // openings to the archive
  r.fill(1, 34, 118, 44);                                           // choir slab (272)
  r.shelf(26, 31, 30).shelf(36, 41, 26).shelf(26, 31, 22).shelf(36, 41, 18) // 240, 208, 176, 144
    .shelf(26, 31, 14).shelf(36, 41, 10).shelf(26, 31, 6).shelf(36, 41, 3); // 112, 80, 48, 24
  r.mark(1, 33, "1").mark(12, 33, "S").mark(118, 33, "2");
  out.choirLandingGrid = r.text();
}
// The Choir Archive (120×45), above the landing: walled in at both ends. The climb from the
// landing lands on the bracket in the west opening (352), one jump below the archive floor (320);
// a walked stair rises to the reading gallery (272) and down again; the east opening drops back to
// the landing. Ansel's Hymnal waits here (4.5e).
{
  const r = shell(120);
  r.fill(1, 2, 19, 44).fill(100, 2, 118, 44);                       // the archive's end walls
  r.fill(20, 40, 99, 44).fill(30, 40, 39, 44, ".").fill(80, 40, 89, 44, "."); // floor (320), openings
  r.shelf(30, 35, 44);                                              // opening bracket (352)
  for (let i = 0; i < 5; i++) r.fill(48 + i * 2, 39 - i, 49 + i * 2, 39); // risers 312..280
  r.fill(58, 34, 65, 39);                                           // reading gallery (272)
  for (let i = 0; i < 5; i++) r.fill(66 + i * 2, 35 + i, 67 + i * 2, 39); // risers 280..312
  r.mark(60, 33, "S");
  out.choirArchiveGrid = r.text();
}
// The Gilded Spire (80×45, one screen): the belfry floor (312) between its walls, the great bell
// hung high at the centre. Corbel brackets on both walls (232, 152) are reached by wall jumps off
// the walls; Aurelia's fight (4.5d) is fought up them.
{
  const r = room(80);
  r.fill(0, 0, 79, 1).fill(0, 0, 3, 44).fill(76, 0, 79, 44);      // belfry walls (faces x 32 and 608)
  r.fill(4, 39, 75, 44);                                            // belfry floor (312)
  r.shelf(4, 9, 29).shelf(70, 75, 29).shelf(4, 9, 19).shelf(70, 75, 19)   // corbels 232, 152
    .shelf(4, 9, 9).shelf(70, 75, 9);                                // and 72, under the bell
  r.mark(4, 38, "1").mark(12, 38, "S");
  out.spireTrialGrid = r.text();
}
let js = "// The Pride wing (Gilded Spire), as 8×8 text grids. Built by tools/spire-grids.mjs.\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
