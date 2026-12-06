// The Wrath wing route (Milestone 3.4), replayed with the production controller, zero Relics,
// zero Soul and the Oathblade: from the West Walk's Wrath arch through Furnace Walk, Slag Stairs
// (head and foot, with a side trip up to the Assayer's Loft), the Offering Floor and onto the
// Cinder-Anvil's anvil-altar, then all the way back to the arch. Every rise beyond a base jump
// is a wall climb taken from the room's `climbs` sidecar (rooms.js), and every named climb is used.
import assert from "node:assert/strict";
import { buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { hubDriver } from "./hub-routes.mjs";

export const WRATH_ROOMS = ["furnace-walk", "slag-stairs", "slag-stairs-foot", "assayers-loft", "offering-floor", "cinder-anvil"];

export function wrathRoute() {
  const d = hubDriver(new Practice(() => {}, "west-walk"));
  const { walk, leap, climb, descend, wallClimb, enter, mark, door, settle, input } = d;
  const room = () => d.game.room, p = () => d.game.player;
  const used = [];
  // A named wall climb: stand 2 px off the face at its foot, then kick up it to its top.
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
  // Walk off an edge into the stacked room below (or fall through it) and land.
  function drop(x, to, feet) {
    door(() => walk(x), to);
    settle();
    assert(Math.abs(p().feet - feet) < 1e-6, `Expected to land at ${feet} in ${to}, got ${p().feet}`);
  }

  // Out: the West Walk's forge hall to the Wrath arch.
  mark("West Walk terrace", "west-walk", 224);
  descend(600, 296); walk(412);
  mark("Wrath arch", "west-walk", 296, 412);
  door(enter, "furnace-walk");
  mark("Furnace Walk landing", "furnace-walk", 240, 52);
  walk(440); mark("Furnace Walk quarry floor, walked down", "furnace-walk", 288);
  named("Furnace mass, west face");
  walk(620); mark("Cart rail floor", "furnace-walk", 288);
  climb(812, 840); mark("East terrace, one jump", "furnace-walk", 256);
  door(() => walk(958), "slag-stairs");
  mark("Slag Stairs entry ledge", "slag-stairs", 248, 32);
  walk(300); mark("Slag Stairs landing, walked down", "slag-stairs", 304);
  // Side trip: over the pit to the assay tower and up into the Assayer's Loft.
  climb(318, 400); mark("Shelf over the pit", "slag-stairs", 280);
  climb(428, 500); mark("East ledge", "slag-stairs", 304);
  named("Assay buttress, west face");
  named("Assay tower, west face");
  walk(598); leap(576); mark("Loft shelf", "slag-stairs", 24);
  leap(576); mark("Loft opening shelf, up through the ceiling", "assayers-loft", 352);
  leap(540); mark("Loft floor", "assayers-loft", 320);
  walk(80); mark("Assayer's platform, walked up", "assayers-loft", 272);
  // Back down through the opening onto the tower, down the buttress and back over the pit.
  drop(604, "slag-stairs", 56); mark("Tower top from the loft", "slag-stairs", 56);
  walk(560); mark("Buttress top", "slag-stairs", 176);
  walk(530); mark("East ledge again", "slag-stairs", 304);
  climb(484, 420); mark("Shelf over the pit again", "slag-stairs", 280);
  climb(372, 300); mark("Slag Stairs landing again", "slag-stairs", 304);
  // Down the pit shelves and through the floor to the foot.
  walk(330); mark("Pit shelf", "slag-stairs", 328);
  walk(368); mark("Low pit shelf", "slag-stairs", 352);
  drop(420, "slag-stairs-foot", 312);
  mark("Slag Stairs foot", "slag-stairs-foot", 312);
  door(() => walk(640), "offering-floor");
  mark("Offering Floor", "offering-floor", 312, 32);
  named("Offering terrace, west face");
  walk(760); mark("Quiet antechamber, walked down", "offering-floor", 288);
  door(() => walk(960), "cinder-anvil");
  mark("Cinder-Anvil", "cinder-anvil", 296, 56);
  climb(290, 320); mark("Anvil-altar", "cinder-anvil", 272, 320);

  // Back: the Cinder-Anvil to the Wrath arch.
  walk(200); mark("Bridge", "cinder-anvil", 296);
  door(() => walk(0), "offering-floor");
  mark("Antechamber from the arena", "offering-floor", 288, 928);
  walk(500); mark("Offering terrace, walked up", "offering-floor", 256);
  walk(200); mark("Offering Floor, dropped", "offering-floor", 312);
  door(() => walk(0), "slag-stairs-foot");
  mark("Slag Stairs foot from the Offering Floor", "slag-stairs-foot", 312, 608);
  named("Slag block, east face");
  climb(196, 150); mark("Slag shelf 184", "slag-stairs-foot", 184);
  climb(156, 210); mark("Slag shelf 152", "slag-stairs-foot", 152);
  climb(236, 290); mark("Slag shelf 120", "slag-stairs-foot", 120);
  walk(280); leap(264); mark("Slag shelf 88", "slag-stairs-foot", 88);
  climb(284, 336); mark("Slag shelf 56", "slag-stairs-foot", 56);
  climb(348, 368); mark("Slag shelf 24, under the pit", "slag-stairs-foot", 24);
  leap(368); mark("Low pit shelf, up through the ceiling", "slag-stairs", 352);
  climb(356, 336); mark("Pit shelf, climbed", "slag-stairs", 328);
  climb(324, 300); mark("Landing, climbed", "slag-stairs", 304);
  walk(40); mark("Entry ledge, walked up", "slag-stairs", 248);
  door(() => walk(0), "furnace-walk");
  mark("Furnace Walk east terrace", "furnace-walk", 256, 920);
  walk(780); mark("Cart rail floor again", "furnace-walk", 288);
  named("Furnace mass, east face");
  walk(470); mark("Quarry floor again", "furnace-walk", 288);
  walk(52); mark("Furnace Walk landing, walked up", "furnace-walk", 240, 52);
  door(enter, "west-walk");
  mark("West Walk from the Wrath arch", "west-walk", 296, 412);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  // Every climb the sidecar names is on the route.
  for (const id of WRATH_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their
// shared edge, and the rest of each edge is sealed.
export function wrathRooms() {
  return WRATH_ROOMS.map(id => {
    const room = buildRoom(id);
    for (const d of room.doors) {
      const back = buildRoom(d.to).doors.find(t => t.id === d.door);
      assert(back && back.to === id, `${id} door ${d.id} must lead to a door that leads back`);
    }
    const open = (r, row) => Array.from({ length: r.width / 8 }, (_, c) => c).filter(c => !r.map.cells.has(`${c},${row}`));
    if (room.below) {
      const below = buildRoom(room.below);
      assert.deepEqual(open(room, room.height / 8 - 1), open(below, 0), `${id} and ${room.below} must share their openings`);
      assert(open(room, room.height / 8 - 1).length, `${id} needs an opening down`);
    }
    if (!room.above) assert.equal(open(room, 0).length, 0, `${id}'s ceiling must be sealed`);
    if (!room.below) assert.equal(open(room, room.height / 8 - 1).length, 0, `${id}'s floor must be sealed`);
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
}
