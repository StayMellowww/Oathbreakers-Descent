// The Pride wing route (Milestone 4.5b), replayed with the production controller, zero Relics,
// zero Soul and the Oathblade: from the Choir Gallery's Pride arch through the Pilgrim Landing,
// up the Bell Shaft (foot and head, with a side trip to the head's side bay), across the Choir
// Landing (resting at its shrine), round the base-jump loop through the Choir Archive, and into the
// Gilded Spire's belfry, then all the way back to the arch. Every rise beyond a base jump is a wall
// climb taken from the room's `climbs` sidecar (rooms.js), and every named climb is used. The wing's
// teachers and Aurelia come in later steps of 4.5.
import assert from "node:assert/strict";
import { buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const SPIRE_ROOMS = ["pilgrim-landing", "bell-shaft", "bell-shaft-head", "choir-landing", "choir-archive", "spire-trial"];

export function spireRoute() {
  const d = hubDriver(new Practice(() => {}, "choir-gallery"), { soulFree: true });
  const { leap, climb, wallClimb, enter, door, settle, input } = d;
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

  // Out: up Pride's tier to the arch.
  mark("Choir Gallery floor", "choir-gallery", 288);
  walk(104); wallClimb(1, 160); mark("Pride's tier by wall jumps", "choir-gallery", 160);
  walk(164); mark("Pride's arch", "choir-gallery", 160, 164);
  door(enter, "pilgrim-landing");
  mark("Pilgrim Landing, the arch door", "pilgrim-landing", 288, 52);
  walk(440); mark("The landing, walked up the pilgrim steps", "pilgrim-landing", 256);
  named("Pilgrims' buttress, west face");
  walk(700); mark("The landing east of the buttress", "pilgrim-landing", 256);
  door(() => walk(958), "bell-shaft");
  mark("Bell Shaft floor", "bell-shaft", 312, 32);
  named("Bell wall, west face");
  climb(220, 262); mark("Bracket 104", "bell-shaft", 104);
  climb(292, 362); mark("Bracket 72", "bell-shaft", 72);
  climb(348, 278); mark("Bracket 40", "bell-shaft", 40);
  climb(292, 372); mark("Bracket 24, under the opening", "bell-shaft", 24);
  leap(372); mark("Head opening bracket, up through the ceiling", "bell-shaft-head", 352);
  // Side trip: west across the opening and up the brackets to the side bay.
  leap(270); mark("West opening bracket", "bell-shaft-head", 352);
  climb(244, 222); mark("Head floor, west", "bell-shaft-head", 320);
  climb(196, 168); mark("Bracket 288", "bell-shaft-head", 288);
  climb(146, 88); mark("Bracket 256", "bell-shaft-head", 256);
  climb(66, 32); mark("The side bay", "bell-shaft-head", 224);
  walk(120); mark("Back down to the west floor", "bell-shaft-head", 320);
  climb(236, 262); mark("West opening bracket again", "bell-shaft-head", 352);
  walk(290); leap(372); mark("East opening bracket", "bell-shaft-head", 352);
  leap(420); mark("Head floor, east", "bell-shaft-head", 320);
  named("Bell frame pier, west face");
  door(() => walk(640), "choir-landing");
  mark("Choir Landing", "choir-landing", 272, 32);
  walk(100); rest(); mark("Rested at the shrine", "choir-landing", 272, 100);
  // The base-jump loop: up the bracket ladder, through the archive, down its far opening.
  walk(196); leap(230); mark("Bracket 240", "choir-landing", 240);
  climb(252, 300); mark("Bracket 208", "choir-landing", 208);
  climb(292, 240); mark("Bracket 176", "choir-landing", 176);
  climb(252, 300); mark("Bracket 144", "choir-landing", 144);
  climb(292, 240); mark("Bracket 112", "choir-landing", 112);
  climb(252, 300); mark("Bracket 80", "choir-landing", 80);
  climb(292, 240); mark("Bracket 48", "choir-landing", 48);
  climb(252, 304); mark("Bracket 24, under the archive", "choir-landing", 24);
  leap(280); mark("Archive opening bracket, up through the ceiling", "choir-archive", 352);
  leap(340); mark("Archive floor", "choir-archive", 320);
  walk(496); mark("The reading gallery, walked up", "choir-archive", 272, 496);
  walk(620); mark("Archive floor east, walked down", "choir-archive", 320, 620);
  drop(680, "choir-landing", 272);
  mark("Choir Landing from the archive", "choir-landing", 272);
  door(() => walk(958), "spire-trial");
  mark("The Gilded Spire", "spire-trial", 312, 56);
  named("Belfry west wall, low corbel");
  walk(140); mark("Belfry floor", "spire-trial", 312);
  named("Belfry east wall, low corbel");
  walk(500); mark("Belfry floor again", "spire-trial", 312);

  // Back: the belfry to Pride's arch.
  door(() => walk(0), "choir-landing");
  mark("Choir Landing from the belfry", "choir-landing", 272, 928);
  door(() => walk(0), "bell-shaft-head");
  mark("Bell Shaft head, the pier top", "bell-shaft-head", 96, 608);
  walk(470); mark("Off the pier to the head floor", "bell-shaft-head", 320);
  drop(312, "bell-shaft", 312);
  mark("Down the shaft to the foot", "bell-shaft", 312);
  named("Bell wall, east face");
  door(() => walk(0), "pilgrim-landing");
  mark("Pilgrim Landing from the Bell Shaft", "pilgrim-landing", 256, 920);
  named("Pilgrims' buttress, east face");
  walk(560); mark("The landing west of the buttress", "pilgrim-landing", 256);
  walk(52); mark("Pilgrim floor, walked down", "pilgrim-landing", 288, 52);
  door(enter, "choir-gallery");
  mark("Choir Gallery from Pride's arch", "choir-gallery", 160, 164);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of SPIRE_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their
// shared edge, and the rest of each edge is sealed.
export function spireRooms() {
  return SPIRE_ROOMS.map(id => {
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
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
}
