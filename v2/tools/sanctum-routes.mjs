// The Lust wing route (Milestone 4.9b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from the East Walk's Lust arch along the Votive Aisle (and over it, by its
// candle-wheels), down the Candle Tiers (both the head's flights and the foot's long one), up the wax buttress and
// down the cleft behind it to the grotto and the Votive Niche, to the Pyre Altar (resting at its
// shrine), through its trough to the Heart-Forge and up both its walls, then all the way back up and
// out to the arch. Every rise beyond a base jump is a wall climb from the room's `climbs` sidecar
// (rooms.js), and every named climb is used. The wing has no enemies yet (4.9c).
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { gateBarred } from "../src/game/altar.js";
import { newCampaign } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const SANCTUM_ROOMS = ["votive-aisle", "candle-tiers", "candle-tiers-foot", "votive-niche", "pyre-altar", "heart-forge"];

export function sanctumRoute() {
  const d = hubDriver(new Practice(() => {}, "east-walk"));
  const { leap, climb, descend, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [], wards = p().hp;
  // Wherever the Vessel stands in the wing, at both edges of its body, there are at least 24 px from its feet to any stone above.
  const step = d.game.step.bind(d.game); let headroom = Infinity;
  d.game.step = input => {
    const out = step(input), r = room();
    if (r.art === "sanctum" && p().b.grounded) for (let y = p().feet - 12; y > p().feet - 64; y -= 4) if ([-4, 3].some(dx => r.map.cells.has(`${Math.floor((p().x + dx) / 8)},${Math.floor(y / 8)}`))) {
      headroom = Math.min(headroom, p().feet - (Math.floor(y / 8) + 1) * 8);
      break;
    }
    assert(headroom >= 24, `${r.id}: only ${headroom} px over the Vessel at ${p().x},${p().feet}`);
    return out;
  };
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

  // Out: down to the arch on the East Walk's bridge, and in.
  settle(); descend(300, 288); walk(476); mark("Lust's arch", "east-walk", 288, 476);
  door(enter, "votive-aisle");
  mark("Votive Aisle, the arch door", "votive-aisle", 256, 52);
  walk(240); mark("Down the aisle's stair, walked", "votive-aisle", 296, 240);
  walk(690); mark("Along the aisle", "votive-aisle", 296, 690);
  climb(692, 726); mark("The first wax step", "votive-aisle", 272);
  climb(740, 770); mark("The east landing", "votive-aisle", 248);
  climb(757, 710); mark("Candle-wheel 216, over the steps", "votive-aisle", 216);
  climb(680, 620); mark("Candle-wheel 208", "votive-aisle", 208);
  climb(592, 530); mark("Candle-wheel 216", "votive-aisle", 216);
  climb(504, 440); mark("Candle-wheel 208, the last", "votive-aisle", 208);
  walk(380); mark("Dropped back to the aisle", "votive-aisle", 296, 380);
  climb(692, 726); climb(740, 770);
  door(() => walk(958), "candle-tiers");
  mark("Candle Tiers, the top landing", "candle-tiers", 96, 32);
  walk(340); mark("Down the first flight, walked", "candle-tiers", 176, 340);
  walk(440); mark("The great gallery", "candle-tiers", 208, 440);
  climb(470, 500); mark("The side platform", "candle-tiers", 176);
  climb(530, 590); mark("Its high bracket", "candle-tiers", 144);
  walk(440); mark("Back along the gallery", "candle-tiers", 208, 440);
  walk(150); mark("Down the second flight, walked", "candle-tiers", 288, 150);
  walk(76); mark("The opening's bracket", "candle-tiers", 352);
  climb(66, 34); mark("The opening's west bracket", "candle-tiers", 320);
  leap(76); door(() => walk(36), "candle-tiers-foot"); settle();
  walk(110); mark("The foot's upper landing", "candle-tiers-foot", 72);
  walk(400); mark("Down the long flight, walked", "candle-tiers-foot", 184, 400);
  climb(452, 500); mark("Over the cleft, onto the wax buttress", "candle-tiers-foot", 216);
  walk(560); mark("The lower floor", "candle-tiers-foot", 312, 560);
  named("Wax buttress, east face");
  walk(468); settle(); mark("Down the cleft", "candle-tiers-foot", 312);
  walk(244); mark("The grotto, at the niche's door", "candle-tiers-foot", 312, 244);
  walk(40); mark("The grotto's pool end", "candle-tiers-foot", 312, 40);
  walk(244); door(enter, "votive-niche");
  mark("The Votive Niche", "votive-niche", 288, 196);
  walk(470); mark("The niche's grille end", "votive-niche", 272, 470);
  walk(196); input(20); door(enter, "candle-tiers-foot");
  mark("Back in the grotto", "candle-tiers-foot", 312, 244);
  named("Wax buttress, west face");
  walk(600);
  door(() => walk(638), "pyre-altar");
  mark("The Pyre Altar", "pyre-altar", 264, 32);
  walk(120); rest(); mark("Rested at the shrine", "pyre-altar", 264, 120);
  walk(380); mark("Up onto the altar's dais, walked", "pyre-altar", 248, 380);
  walk(560); mark("Down off it", "pyre-altar", 264, 560);
  walk(620); mark("In the trough", "pyre-altar", 280, 620);
  climb(640, 680); mark("Out of it, east", "pyre-altar", 264, 680);
  walk(900); mark("Down to the trial's door, walked", "pyre-altar", 304, 900);
  walk(916); door(enter, "heart-forge");
  mark("The Heart-Forge", "heart-forge", 312, 56);
  named("Heart-Forge west wall, ledge");
  walk(320); mark("The forge's floor", "heart-forge", 312);
  named("Heart-Forge east wall, ledge");
  walk(320); mark("The forge's floor again", "heart-forge", 312);

  // Back: up to the arch.
  door(() => walk(0), "pyre-altar");
  mark("The chapel from the trial's door", "pyre-altar", 304, 916);
  walk(700); mark("Up the chapel's stair, walked", "pyre-altar", 264, 700);
  walk(620); climb(600, 560); mark("Out of the trough, west", "pyre-altar", 264, 560);
  door(() => walk(0), "candle-tiers-foot");
  mark("The tiers from the chapel", "candle-tiers-foot", 312, 608);
  named("Wax buttress, east face");
  climb(484, 440); mark("Back over the cleft, up onto the pier", "candle-tiers-foot", 184);
  walk(110); mark("Up the long flight, walked", "candle-tiers-foot", 72, 110);
  climb(106, 80); mark("The opening's lower bracket", "candle-tiers-foot", 48);
  climb(66, 34); mark("The opening's upper bracket", "candle-tiers-foot", 24);
  door(() => leap(70), "candle-tiers"); settle();
  mark("Up through the opening", "candle-tiers", 352);
  climb(66, 34); mark("West bracket 320", "candle-tiers", 320);
  climb(44, 110); mark("The low landing", "candle-tiers", 288);
  walk(440); mark("Up the second flight, walked", "candle-tiers", 208, 440);
  climb(386, 350); mark("The bridge landing", "candle-tiers", 176);
  walk(40); mark("Up the first flight, walked", "candle-tiers", 96, 40);
  door(() => walk(0), "votive-aisle");
  mark("The aisle from the tiers", "votive-aisle", 248, 928);
  walk(680); mark("Down the wax steps", "votive-aisle", 296, 680);
  walk(52); mark("Up the aisle's stair, walked", "votive-aisle", 256, 52);
  door(enter, "east-walk");
  mark("The East Walk from Lust's arch", "east-walk", 288, 476);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of SANCTUM_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of SANCTUM_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, headroom };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. Lust's arch is the wing's paid gate, its door on the
// arch's own mark: barred in a new story, open in practice.
export function sanctumRooms() {
  const rows = SANCTUM_ROOMS.map(id => {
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
  const walk = buildRoom("east-walk"), arch = walk.doors.find(d => d.to === "votive-aisle");
  assert(arch?.wing === 6 && walk.arches.find(a => a.wing === 6).x === arch.x, "Lust's arch is the Sanctum's paid gate, its door on its mark");
  const story = new Practice(() => {}, "ring");
  story.begin({ ...newCampaign(), checkpoint: { room: "ring", x: null, feet: null } }, () => {});
  assert(gateBarred(story, arch), "In the story Lust's arch is barred until a Relic opens it");
  assert(!gateBarred(new Practice(() => {}, "east-walk"), arch), "In practice it stands open");
  return rows;
}
