// The Envy wing route (Milestone 4.8b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from the Choir Gallery's Envy arch along the Pale Terrace (up its stair
// and the garden wall), up the Reflecting Stair (foot and head, both great flights, the west wall's
// ledge and the broken bridge) to Mirror Court (resting at its shrine, over the dry fountain to the
// alcove, behind the false mirror), down the silvered corridor to the terrace and back up it, to the
// Shattered Hall and up both its walls, then all the way back down and out to the arch. Every rise
// beyond a base jump is a wall climb from the room's `climbs` sidecar (rooms.js), and every named
// climb is used. The wing's enemies and Syrinx come in later steps of 4.8.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { gateBarred } from "../src/game/altar.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { CORRIDOR_MIRRORS, COURT_MIRRORS, TERRACE_MIRRORS, reflections } from "../src/game/gardens-art.js";
import { VesselRig, vesselFittings } from "../src/game/vessel-rig.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const GARDENS_ROOMS = ["pale-terrace", "reflecting-stair", "reflecting-stair-head", "mirror-court", "silvered-corridor", "behind-the-glass", "shattered-hall"];

export function gardensRoute() {
  const d = hubDriver(new Practice(() => {}, "choir-gallery"), { soulFree: true });
  const { leap, climb, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [], wards = p().hp;
  const mark = (label, ...rest) => { d.mark(label, ...rest); assert.equal(p().hp, wards, `${label}: a Ward was lost`); };
  function named(name) {
    const c = room().climbs.find(c => c.name === name);
    assert(c, `${room().id} has no climb named ${name}`);
    walk(c.x - c.side * 6);
    assert(Math.abs(p().feet - c.from) < 1e-6, `${name} starts at feet ${c.from}, the Vessel is at ${p().feet}`);
    const kicks = d.wallJumps;
    wallClimb(c.side, c.to);
    mark(name, room().id, c.to);
    used.push({ room: room().id, name, kicks: d.wallJumps - kicks });
  }

  // Out: the Choir Gallery's east door, Roland's floor, and Envy's tier by its east face.
  d.game.travel({ to: "choir-gallery", door: 2 });
  settle();
  walk(830); wallClimb(-1, 184); mark("Envy's tier by wall jumps", "choir-gallery", 184);
  walk(748); mark("Envy's arch", "choir-gallery", 184, 748);
  door(enter, "pale-terrace");
  mark("Pale Terrace, the arch door", "pale-terrace", 288, 52);
  walk(204); mark("The silver gate", "pale-terrace", 288, 204);
  walk(560); mark("Up the terrace stair, walked", "pale-terrace", 240, 560);
  named("Garden wall, west face");
  door(() => walk(958), "reflecting-stair");
  mark("Reflecting Stair, the west ledge", "reflecting-stair", 160, 32);
  walk(128); mark("Down to the pool's floor", "reflecting-stair", 312, 128);
  walk(440); mark("Up the great flight, walked", "reflecting-stair", 184, 440);
  named("Mirror wall, west face");
  climb(520, 470); mark("Bracket 40", "reflecting-stair", 40);
  climb(446, 372); mark("Bracket 24, under the opening", "reflecting-stair", 24);
  leap(372); mark("Head opening bracket, up through the ceiling", "reflecting-stair-head", 352);
  leap(468); mark("East opening bracket", "reflecting-stair-head", 352);
  leap(372); mark("West opening bracket again", "reflecting-stair-head", 352);
  climb(350, 300); mark("Head floor", "reflecting-stair-head", 320);
  walk(40); mark("Up the second flight, walked", "reflecting-stair-head", 224, 40);
  named("Shaft's west wall, ledge");
  climb(66, 120); mark("Broken bridge, west span", "reflecting-stair-head", 112);
  climb(194, 260); mark("Broken bridge, middle span", "reflecting-stair-head", 112);
  climb(338, 400); mark("Broken bridge, east span", "reflecting-stair-head", 112);
  climb(450, 516); mark("The tower top", "reflecting-stair-head", 112);
  door(() => walk(640), "mirror-court");
  mark("Mirror Court", "mirror-court", 264, 32);
  walk(120); rest(); mark("Rested at the shrine", "mirror-court", 264, 120);
  // Over the dry fountain to the alcove, and down by the false mirror.
  climb(342, 366); mark("The fountain's basin", "mirror-court", 240);
  climb(374, 400); mark("The fountain's top", "mirror-court", 216);
  climb(410, 474); mark("Bracket 184", "mirror-court", 184);
  climb(496, 540); mark("The alcove", "mirror-court", 152);
  walk(660); mark("The false mirror", "mirror-court", 264, 660);
  door(enter, "behind-the-glass");
  mark("Behind the Glass", "behind-the-glass", 288, 220);
  climb(364, 400); mark("The silvering bench", "behind-the-glass", 264);
  walk(220); mark("Down off the bench", "behind-the-glass", 288, 220);
  input(20); door(enter, "mirror-court");
  mark("Back through the glass", "mirror-court", 264, 660);
  // The silvered corridor (passage 5-5): down to the terrace, and back up.
  climb(452, 430); climb(422, 400); mark("Over the fountain, westward", "mirror-court", 216);
  walk(236); mark("The court's silver gate", "mirror-court", 264, 236);
  door(enter, "silvered-corridor");
  mark("The silvered corridor, high landing", "silvered-corridor", 136, 580);
  walk(68); mark("Down the long stair, walked", "silvered-corridor", 296, 68);
  door(enter, "pale-terrace");
  mark("Out on the terrace", "pale-terrace", 288, 204);
  input(20); door(enter, "silvered-corridor");
  mark("Into the corridor from the terrace", "silvered-corridor", 296, 68);
  walk(580); mark("Up the long stair, walked", "silvered-corridor", 136, 580);
  input(20); door(enter, "mirror-court");
  mark("Back in the court", "mirror-court", 264, 236);
  climb(342, 366); climb(374, 400); walk(720); mark("East past the fountain", "mirror-court", 264, 720);
  walk(880); mark("Up the court's stair, walked", "mirror-court", 216, 880);
  door(() => walk(958), "shattered-hall");
  mark("The Shattered Hall", "shattered-hall", 312, 56);
  named("Shattered Hall west wall, ledge");
  walk(320); mark("The hall's floor", "shattered-hall", 312);
  named("Shattered Hall east wall, ledge");
  walk(320); mark("The hall's floor again", "shattered-hall", 312);

  // Back: the hall to Envy's arch, down the shaft.
  door(() => walk(0), "mirror-court");
  mark("The court from the hall", "mirror-court", 216, 928);
  walk(460); climb(452, 430); climb(422, 400); walk(300); mark("The court's west side", "mirror-court", 264, 300);
  door(() => walk(0), "reflecting-stair-head");
  mark("The head's tower top", "reflecting-stair-head", 112, 608);
  walk(476); mark("Off the tower onto the opening's bracket", "reflecting-stair-head", 352);
  door(() => walk(420), "reflecting-stair"); settle();
  mark("Down the shaft to the landing", "reflecting-stair", 184);
  walk(128); mark("Down the great flight, walked", "reflecting-stair", 312, 128);
  named("Stair's west ledge, east face");
  door(() => walk(0), "pale-terrace");
  mark("The terrace from the stair", "pale-terrace", 160, 920);
  walk(740); mark("Off the garden wall", "pale-terrace", 240);
  walk(52); mark("The arch door again", "pale-terrace", 288, 52);
  door(enter, "choir-gallery");
  mark("The Choir Gallery from Envy's arch", "choir-gallery", 184, 748);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of GARDENS_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of GARDENS_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. The silvered corridor is latched from its own side;
// Envy's arch is the wing's paid gate, its door on the arch's own mark.
export function gardensRooms() {
  const rows = GARDENS_ROOMS.map(id => {
    const room = buildRoom(id);
    for (const d of room.doors) {
      const back = buildRoom(d.to).doors.find(t => t.id === d.door);
      assert(back && back.to === id, `${id} door ${d.id} must lead to a door that leads back`);
      const at = arrivalAt(room, d.id), col = Math.floor(at.x / 8), row = at.feet / 8;
      for (const c of [col - 1, col, col + 1]) assert(room.map.cells.has(`${c},${row}`), `${id} door ${d.id} lands on solid footing`);
      for (const o of room.doors) if (o !== d) assert(Math.abs(o.x - at.x) > 40 || o.feet !== at.feet, `${id} door ${d.id} lands clear of door ${o.id}`);
    }
    const open = (r, row) => Array.from({ length: r.width / 8 }, (_, c) => c).filter(c => !r.map.cells.has(`${c},${row}`));
    if (room.above) {
      const above = buildRoom(room.above);
      assert.deepEqual(open(above, above.height / 8 - 1), open(room, 0), `${id} and ${room.above} must share their openings`);
      assert(open(room, 0).length, `${id} needs an opening up`);
    }
    if (!room.above) assert.equal(open(room, 0).length, 0, `${id}'s ceiling must be sealed`);
    if (!room.below) assert.equal(open(room, room.height / 8 - 1).length, 0, `${id}'s floor must be sealed`);
    assert(room.height <= 360, `${id} is at most 45 rows`);
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
  const gates = [buildRoom("silvered-corridor"), buildRoom("pale-terrace")].map(r => r.doors.find(d => d.latch === "5-5"));
  assert(gates.every(Boolean) && gates[0].latchSide && !gates[1].latchSide, "The silver gate is latched from the corridor");
  const gallery = buildRoom("choir-gallery"), arch = gallery.doors.find(d => d.to === "pale-terrace");
  assert(arch?.wing === 5 && gallery.arches.find(a => a.wing === 5).x === arch.x, "Envy's arch is the Gardens' paid gate, its door on its mark");
  return rows;
}

// The silver gate's latch in the story: the terrace's gate is barred until the Vessel first comes
// down the corridor from the court; that is saved at once and survives a reload. Envy's arch stays a
// paid gate.
export function gardensLatch() {
  const disk = new Saves(memoryStore());
  const g = new Practice(() => {}, "ring");
  g.begin({ ...newCampaign(), checkpoint: { room: "ring", x: null, feet: null } }, r => disk.write(r));
  const gate = id => buildRoom(id).doors.find(d => d.latch === "5-5");
  const d = hubDriver(g, { soulFree: true }), up = () => { d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0); };
  assert(gateBarred(g, gate("pale-terrace")), "In the story the terrace's gate starts barred");
  assert(!gateBarred(g, gate("silvered-corridor")), "The corridor's own side is never barred");
  assert(gateBarred(g, buildRoom("choir-gallery").doors.find(d => d.wing === 5)), "Envy's arch is barred until a Relic opens it");
  g.travel({ to: "pale-terrace", door: 3 }); up();
  assert.equal(g.room.id, "pale-terrace", "The barred gate does not open");
  g.travel({ to: "silvered-corridor", door: 2 }); up();
  assert.equal(g.room.id, "pale-terrace", "The corridor opens onto the terrace");
  assert.deepEqual(disk.load().latches, ["5-5"], "Coming out unbars the gate, saved at once");
  up();
  assert.equal(g.room.id, "silvered-corridor", "And it now opens from the terrace");
  const again = new Practice(() => {}, "ring");
  again.begin(disk.load(), r => disk.write(r));
  assert(!gateBarred(again, gate("pale-terrace")), "The gate stays open after a reload");
  return { latched: disk.load().latches, terraceEnd: arrivalAt(buildRoom("pale-terrace"), 3), corridorEnd: arrivalAt(buildRoom("silvered-corridor"), 2) };
}

// The court's clue never lies. Past every mirror in the wing, both ways, at a creep, a walk and a run
// (1, 2 and 3 px a tick), on the floor that is really there: before a true mirror some of the Vessel's
// likeness can always be seen, not counting what the Vessel itself hides, and it stays inside the
// glass. Standing still it shows nearly whole. The false mirror and the broken frame never show any.
export function gardensMirrors() {
  const seen = [];
  let tick = 1000;
  for (const [id, mirrors] of [["pale-terrace", TERRACE_MIRRORS], ["mirror-court", COURT_MIRRORS], ["silvered-corridor", CORRIDOR_MIRRORS]]) {
    const g = new Practice(() => {}, id), p = g.player, rig = p.vesselRig = new VesselRig(), cells = g.room.map.cells;
    const floor = (x, near) => { for (let r = Math.floor((near - 24) / 8); r < 45; r++) if (cells.has(`${Math.floor(x / 8)},${r}`)) return r * 8; };
    const visible = m => {
      const glass = new Set(), own = new Set(), into = set => (x, y, w, h) => { for (let a = Math.round(x); a < x + w; a++) for (let b = Math.round(y); b < y + h; b++) set.add(`${a},${b}`); };
      reflections(into(glass), p, [m], tick);
      rig.draw(into(own), p, p.b.facing, vesselFittings(p));
      for (const c of glass) { const [x, y] = c.split(",").map(Number); assert(x >= m.x - m.w / 2 && x < m.x + m.w / 2 && y < m.feet, `${id}: the likeness stays inside the glass at x ${m.x}`); }
      return [...glass].filter(c => !own.has(c)).length;
    };
    for (const m of mirrors) {
      const half = (m.w >> 1) - 2, row = { room: id, x: m.x, plain: Boolean(m.plain || m.empty), moving: Infinity, still: Infinity };
      const at = (x, dir) => { p.place(x, floor(x, m.feet)); p.b.facing = dir; rig.sync(p, ++tick); return visible(m); };
      for (const dir of [1, -1]) {
        for (const speed of [1, 2, 3]) { tick += 60; for (let k = -half; k <= half; k += speed) row.moving = Math.min(row.moving, at(m.x + k * dir, dir)); }
        for (let k = -half; k <= half; k += 4) { let shown; for (let i = 0; i < 30; i++) shown = at(m.x + k, dir); row.still = Math.min(row.still, shown); }
      }
      if (row.plain) assert.equal(row.moving + row.still, 0, `${id}: the false mirror and the broken frame show nothing`);
      else { assert(row.moving >= 30, `${id}: the true mirror at ${m.x} always shows something (least ${row.moving} px)`); assert(row.still >= 60, `${id}: the true mirror at ${m.x} shows the Vessel standing before it (least ${row.still} px)`); }
      seen.push(row);
    }
  }
  return seen;
}
