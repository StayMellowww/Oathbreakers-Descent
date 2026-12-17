// The Sloth wing route (Milestone 4.7b), replayed with the production controller, zero Relics,
// zero Soul and the Oathblade: from the Undercroft's Sloth arch through the Sundial Court (over the
// sundial's plinth, up the cloister wall), up the Counterweight Stair (foot and head, with a side
// trip to the head's alcove), across the rope walk to the Gilded Spire and back, along the Sleeping
// Gallery (resting at its shrine, over the clock's dais both ways, into the Keeper's Workshop and up
// to its gear shelf) to the Dormitory and up both its walls, then all the way back down and out to
// the arch. Every rise beyond a base jump is a wall climb from the room's `climbs` sidecar
// (rooms.js), and every named climb is used. The wing's enemies and Obediah come in later steps of 4.7.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { gateBarred } from "../src/game/altar.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const CLOISTER_ROOMS = ["sundial-court", "counterweight-stair", "counterweight-stair-head", "sleeping-gallery", "keepers-workshop", "dormitory"];

export function cloisterRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "undercroft"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, wallClimb, descend, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [];
  const wards = p().hp;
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
  function drop(x, to, feet) {
    door(() => walk(x), to);
    settle();
    assert(Math.abs(p().feet - feet) < 1e-6, `Expected to land at ${feet} in ${to}, got ${p().feet}`);
  }

  // Out: down the Undercroft's stair and over the water to the quay and Sloth's arch.
  if (!story) {
    mark("Undercroft stair foot", "undercroft", 200);
    descend(400, 288); walk(400);
    walk(336); leap(336); mark("Water slab 256", "undercroft", 256);
    descend(560, 288);
    climb(570, 600); mark("Quay step", "undercroft", 256);
    climb(620, 650); mark("Quay", "undercroft", 232);
  }
  walk(756); mark("Sloth's arch", "undercroft", 232, 756);
  door(enter, "sundial-court");
  mark("Sundial Court, the arch door", "sundial-court", 288, 52);
  climb(222, 290); mark("The sundial's plinth", "sundial-court", 264, 290);
  walk(400); mark("The court floor east of the sundial", "sundial-court", 288);
  named("Cloister wall, west face");
  door(() => walk(958), "counterweight-stair");
  mark("Counterweight Stair, the west ledge", "counterweight-stair", 208, 32);
  descend(130, 312); mark("Down to the shaft floor", "counterweight-stair", 312);
  named("Counterweight wall, west face");
  climb(220, 262); mark("Gear bracket 104", "counterweight-stair", 104);
  climb(292, 362); mark("Gear bracket 72", "counterweight-stair", 72);
  climb(348, 278); mark("Gear bracket 40", "counterweight-stair", 40);
  climb(292, 372); mark("Gear bracket 24, under the opening", "counterweight-stair", 24);
  leap(372); mark("Head opening bracket, up through the ceiling", "counterweight-stair-head", 352);
  // Side trip: west across the opening and up the brackets to the alcove.
  leap(270); mark("West opening bracket", "counterweight-stair-head", 352);
  climb(244, 222); mark("Head floor, west", "counterweight-stair-head", 320);
  climb(196, 168); mark("Bracket 288", "counterweight-stair-head", 288);
  climb(146, 88); mark("Bracket 256", "counterweight-stair-head", 256);
  climb(66, 32); mark("The alcove", "counterweight-stair-head", 224);
  walk(120); mark("Back down to the west floor", "counterweight-stair-head", 320);
  climb(236, 262); mark("West opening bracket again", "counterweight-stair-head", 352);
  walk(290); leap(372); mark("East opening bracket", "counterweight-stair-head", 352);
  leap(420); mark("Head floor, east", "counterweight-stair-head", 320);
  named("Counterweight tower, west face");
  // The rope walk (passage 1-3): across to the Spire's buttress top, and back.
  walk(532); mark("The rope walk's gate", "counterweight-stair-head", 96, 532);
  door(enter, "pilgrim-landing");
  mark("Pilgrim Landing, on the buttress top", "pilgrim-landing", 176, 620);
  input(20); door(enter, "counterweight-stair-head");
  mark("Back across the rope walk", "counterweight-stair-head", 96, 532);
  door(() => walk(640), "sleeping-gallery");
  mark("The Sleeping Gallery", "sleeping-gallery", 256, 32);
  walk(120); rest(); mark("Rested at the shrine", "sleeping-gallery", 256, 120);
  named("Clock dais, west face");
  walk(700); mark("Down off the dais, east", "sleeping-gallery", 256);
  named("Clock dais, east face");
  walk(700); mark("Down off the dais again", "sleeping-gallery", 256);
  walk(804); door(enter, "keepers-workshop");
  mark("The Keeper's Workshop", "keepers-workshop", 288, 100);
  climb(300, 344); mark("The bench", "keepers-workshop", 256);
  climb(386, 432); mark("The drafting loft", "keepers-workshop", 224);
  climb(450, 490); mark("The gear shelf", "keepers-workshop", 192);
  descend(100, 288); mark("Down to the workshop floor", "keepers-workshop", 288, 100);
  input(20); door(enter, "sleeping-gallery");
  mark("Back in the gallery at the workshop door", "sleeping-gallery", 256, 804);
  door(() => walk(958), "dormitory");
  mark("The Dormitory", "dormitory", 312, 56);
  named("Dormitory west wall, ledge");
  walk(320); mark("Dormitory floor", "dormitory", 312);
  named("Dormitory east wall, ledge");
  walk(320); mark("Dormitory floor again", "dormitory", 312);
  if (story) return { checkpoints: d.checkpoints, doors: d.doors, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };

  // Back: the Dormitory to Sloth's arch.
  door(() => walk(0), "sleeping-gallery");
  mark("The gallery from the Dormitory", "sleeping-gallery", 256, 928);
  walk(646); wallClimb(-1, 208); mark("Over the dais, westward", "sleeping-gallery", 208);
  walk(300); mark("The gallery's west end", "sleeping-gallery", 256);
  door(() => walk(0), "counterweight-stair-head");
  mark("Counterweight Stair head, the tower top", "counterweight-stair-head", 96, 608);
  walk(420); mark("Off the tower to the head floor", "counterweight-stair-head", 320);
  drop(318, "counterweight-stair", 312);
  mark("Down the shaft to the foot", "counterweight-stair", 312);
  walk(600); mark("Up the stone flight to the weights' landing", "counterweight-stair", 256);
  walk(300); mark("Down the flight again", "counterweight-stair", 312);
  named("Counterweight wall, east face");
  walk(130); mark("Over the counterweight wall, westward", "counterweight-stair", 312);
  named("West ledge, east face");
  door(() => walk(0), "sundial-court");
  mark("Sundial Court from the stair", "sundial-court", 208, 920);
  walk(700); mark("Off the cloister wall", "sundial-court", 288);
  climb(352, 300); mark("Over the sundial's plinth, westward", "sundial-court", 264);
  walk(52); mark("The arch door", "sundial-court", 288, 52);
  door(enter, "undercroft");
  mark("The Undercroft from Sloth's arch", "undercroft", 232, 756);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of CLOISTER_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. The rope walk's two gates name the same passage, one
// of them its latch side; Sloth's arch is the wing's paid gate.
export function cloisterRooms() {
  const rows = CLOISTER_ROOMS.map(id => {
    const room = buildRoom(id);
    for (const d of room.doors) {
      const back = buildRoom(d.to).doors.find(t => t.id === d.door);
      assert(back && back.to === id, `${id} door ${d.id} must lead to a door that leads back`);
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
  const gates = [buildRoom("counterweight-stair-head"), buildRoom("pilgrim-landing")].map(r => r.doors.find(d => d.latch === "1-3"));
  assert(gates.every(Boolean) && gates.filter(g => g.latchSide).length === 1 && gates[0].latchSide, "The rope walk has one gate at each end, latched from the Cloister");
  // Each end's landing is on solid footing, clear of the other doors and of the climbs' starts.
  for (const id of ["counterweight-stair-head", "pilgrim-landing"]) {
    const r = buildRoom(id), gate = r.doors.find(d => d.latch === "1-3"), at = arrivalAt(r, gate.id);
    const col = Math.floor(at.x / 8), row = at.feet / 8;
    assert(r.map.cells.has(`${col},${row}`) && r.map.cells.has(`${col - 1},${row}`) && r.map.cells.has(`${col + 1},${row}`), `${id}: the rope walk lands on solid footing`);
    for (const o of r.doors) if (o !== gate) assert(Math.abs(o.x - at.x) > 40 || o.feet !== at.feet, `${id}: the rope walk lands clear of door ${o.id}`);
  }
  const arch = buildRoom("undercroft").doors.find(d => d.to === "sundial-court");
  assert(arch?.wing === 3, "Sloth's arch is the Cloister's paid gate");
  return rows;
}

// The rope walk's latch in the story: the Spire's gate is barred until the Vessel first comes
// across from the Cloister; that crossing is saved at once and survives a reload; Sloth's arch
// stays a paid gate.
export function cloisterLatch() {
  const disk = new Saves(memoryStore());
  const record = newCampaign();
  record.checkpoint = { room: "ring", x: null, feet: null };
  const g = new Practice(() => {}, "ring");
  g.begin(record, r => disk.write(r));
  const gate = id => buildRoom(id).doors.find(d => d.latch === "1-3");
  assert(gateBarred(g, gate("pilgrim-landing")), "In the story the Spire's gate starts barred");
  assert(!gateBarred(g, gate("counterweight-stair-head")), "The Cloister's gate is never barred");
  assert(gateBarred(g, buildRoom("undercroft").doors.find(d => d.wing === 3)), "Sloth's arch is barred until a Relic opens it");
  // Standing at the barred Spire gate on the buttress top, Up does nothing.
  g.travel({ to: "pilgrim-landing", door: 3 });
  const d = hubDriver(g, { soulFree: true });
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "pilgrim-landing", "The barred gate does not open");
  assert.equal(g.player.feet, 176, "The Spire's gate stands on the buttress top");
  // Across from the Cloister side: the latch is saved with the arrival.
  g.travel({ to: "counterweight-stair-head", door: 3 });
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "pilgrim-landing", "The Cloister's gate opens onto the Spire");
  assert.deepEqual(disk.load().latches, ["1-3"], "Coming across from the Cloister unbars the rope walk, saved at once");
  assert(!gateBarred(g, gate("pilgrim-landing")), "The Spire's gate is now open");
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "counterweight-stair-head", "And it opens from the Spire");
  const again = new Practice(() => {}, "ring");
  again.begin(disk.load(), r => disk.write(r));
  assert(!gateBarred(again, gate("pilgrim-landing")), "The rope walk stays open after a reload");
  return { latched: disk.load().latches, spireEnd: arrivalAt(buildRoom("pilgrim-landing"), 3), cloisterEnd: arrivalAt(buildRoom("counterweight-stair-head"), 3) };
}
