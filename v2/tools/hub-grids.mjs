// Builds the Narthex hub grids as text. Output: src/game/hub-grids.js
import { writeFileSync } from "node:fs";
function room(cols = 120, rows = 45) {
  const g = Array.from({ length: rows }, () => Array(cols).fill("."));
  const api = {
    fill(c0, r0, c1, r1, ch = "#") { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch; return api; },
    shelf(c0, c1, r) { return api.fill(c0, r, c1, r, "="); },
    mark(c, r, ch) { g[r][c] = ch; return api; },
    text() { return g.map(r => r.join("")).join("\n"); },
  };
  return api;
}
const out = {};
// West Walk: Ring door on the east terrace; stair down to the forge hall; balcony of the
// confessional on the west tower, reached by a ladder (or wall jumps up its pier); one floating slab.
{
  const r = room();
  r.fill(0, 0, 119, 0).fill(0, 0, 0, 44).fill(119, 0, 119, 44).fill(0, 37, 119, 44);
  r.fill(104, 28, 119, 36);              // east terrace (feet 224, the Ring terrace level)
  r.fill(100, 30, 103, 36).fill(96, 32, 99, 36).fill(92, 34, 95, 36); // stair 240/256/272
  // One-tile risers, so the stair is walked up (MOVE.stepUp) rather than jumped.
  r.fill(101, 29, 103, 29).fill(97, 31, 99, 31).fill(93, 33, 95, 33).fill(89, 35, 91, 35).fill(87, 36, 91, 36);
  r.fill(1, 19, 36, 22).fill(33, 23, 36, 36); // balcony (152) and its pier, face x 296
  r.shelf(37, 40, 19);                    // the timber landing off the balcony, over the ladder (rooms.js)
  r.shelf(41, 47, 33);                    // floating slab (264)
  r.mark(116, 27, "1").mark(110, 27, "S");
  r.mark(51, 36, "2");                    // the Wrath arch (enter door) on the hall floor
  out.westWalkGrid = r.text();
}
// East Walk: Ring door on the west terrace; rubble stair down to the bridge over the water;
// Lust's arch on the bridge; the mid ledge and the statue tier are climbed by wall jumps; two
// hanging slabs reach west from the tier as an optional loop; Greed's arch on the top step.
{
  const r = room();
  r.fill(0, 0, 119, 0).fill(0, 0, 0, 44).fill(119, 0, 119, 44);
  r.fill(0, 28, 15, 44);                 // entry terrace (224)
  r.fill(16, 30, 19, 44).fill(20, 32, 23, 44).fill(24, 34, 27, 44); // rubble stair 240/256/272
  r.fill(16, 29, 17, 29).fill(20, 31, 21, 31).fill(24, 33, 25, 33).fill(28, 35, 29, 35); // one-tile risers
  r.fill(28, 36, 75, 37);                // bridge (288), water beneath
  r.fill(76, 36, 119, 44);               // walkway
  r.fill(80, 29, 87, 35);                // mid ledge (232)
  r.fill(88, 21, 119, 35);               // statue tier (168)
  r.fill(104, 19, 118, 20);              // top step (152)
  r.shelf(51, 64, 19).shelf(72, 82, 20); // hanging slabs (152/160), reached west from the tier
  r.mark(3, 27, "1").mark(8, 27, "S");
  r.mark(59, 35, "2");                   // Lust arch: the door into the Ruby Sanctum (4.9b)
  r.mark(115, 18, "3");                  // Greed arch: the door into the Vault of Gilded Sorrow (4.6b)
  out.eastWalkGrid = r.text();
}
// Choir Gallery: two doors down to the Ring's upper walks on dry floor at each end. Between them
// the floor has fallen into a flooded basin (water line 300, floor 336). Pride's tier (160) in the
// west, its west face climbed by wall jumps; the great bridge (120) stands alone on two piers with
// Vespera's perch, its spans long fallen: the stubs of their piers rise from the water as stepping
// stones (A 168, B 144 to the west; C 152 to the east). Envy's tier (184) in the east, its east face
// climbed from the floor by wall jumps; Roland's muster desk on the floor by the east door.
{
  const r = room();
  r.fill(0, 0, 119, 1).fill(0, 0, 0, 44).fill(119, 0, 119, 44).fill(0, 36, 119, 44);
  r.fill(27, 36, 85, 41, ".");           // the flooded basin (floor 336)
  r.fill(14, 20, 26, 35);                // Pride tier (160)
  r.fill(31, 21, 33, 41);                // pier stub A (168)
  r.fill(38, 18, 40, 41);                // pier stub B (144)
  r.fill(46, 15, 74, 16).fill(46, 17, 47, 41).fill(73, 17, 74, 41); // bridge (120) on piers
  r.shelf(70, 75, 11);                   // hanging high slab (88) over the bridge's east half
  r.fill(79, 19, 81, 41);                // pier stub C (152)
  r.fill(86, 23, 100, 35);               // Envy tier (184)
  r.mark(4, 35, "1").mark(115, 35, "2").mark(8, 35, "S");
  r.mark(20, 19, "3");                   // Pride arch: the door into the Gilded Spire (4.5b)
  r.mark(93, 22, "4");                   // Envy arch: the door into the Mirror-Spire Gardens (4.8b)
  out.choirGalleryGrid = r.text();
}
// Undercroft: the public stair from the Ring deck lands on the west; steps down to the water
// bridge with Gluttony's arch; one floating slab over the water; the quay with Sloth's arch and
// the sealed Abyssal lift.
{
  const r = room();
  r.fill(0, 0, 119, 3).fill(0, 0, 0, 44).fill(119, 0, 119, 44);
  r.fill(1, 25, 14, 44);                 // landing (200)
  r.fill(15, 27, 17, 44).fill(18, 29, 20, 44).fill(21, 31, 23, 44).fill(24, 33, 26, 44).fill(27, 35, 29, 44); // 216..280
  r.fill(15, 26, 15, 26).fill(18, 28, 18, 28).fill(21, 30, 21, 30).fill(24, 32, 24, 32).fill(27, 34, 27, 34); // one-tile risers
  r.fill(30, 36, 77, 37);                // water bridge (288)
  r.fill(78, 29, 119, 44);               // quay (232)
  r.shelf(72, 77, 32);                   // quay step (256)
  r.shelf(38, 45, 32);                   // one floating slab over the water (256)
  r.mark(4, 24, "1").mark(10, 24, "S");
  r.mark(112, 28, "2");
  r.mark(65, 35, "4");                   // Gluttony arch: the door into the Osseous Maw (4.10b)
  r.mark(94, 28, "3");                   // Sloth arch: the door into the Clockwork Cloister (4.7b)                  // the Abyssal lift's door (4.2)
  out.undercroftGrid = r.text();
}
let js = "// Narthex hub rooms around the Reliquary Ring, as 8×8 text grids (120×45 each).\n" +
  "// # solid, = one-way shelf, S default spawn, 1-9 doors (destinations in rooms.js).\n" +
  "// Rises beyond a base jump are crossed by wall jumps on the faces named in rooms.js.\n";
for (const [k, v] of Object.entries(out)) js += `\nexport const ${k} = \`\n${v}\`;\n`;
writeFileSync(process.argv[2], js);
console.log(Object.keys(out));
