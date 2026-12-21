// The Gluttony wing route (Milestone 4.10b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from Gluttony's arch in the Undercroft west along the Rib Walk (and by its four
// ledges), down the cistern's shaft over its broken bridge, across the water to the Offering Table (over the
// table, resting at its shrine) and the Gullet-Vault (its pool and both wall ledges); back to the lever,
// which drains the cistern; down to the low channel, up the bared stair, up the shaft, through the linen
// cartway to the Candle Tiers and back, and out to the arch. Every named climb is used.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { gateBarred } from "../src/game/altar.js";
import { LEVER, floodLine } from "../src/game/cistern.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const MAW_ROOMS = ["rib-walk", "cistern-steps", "cistern-steps-foot", "low-channel", "offering-table", "gullet-vault"];

// The pieces of the way through the cistern, on a hubDriver: each both ways.
export function mawMoves(d) {
  const { leap, climb, walk, door, settle } = d;
  const mark = d.marked ?? d.mark;
  return {
    downShaft() {
      mark("Cistern Steps, the east landing", "cistern-steps", 104, 736);
      walk(560); mark("Down the first stair to the corbelled slab, walked", "cistern-steps", 144, 560);
      climb(532, 484); mark("The bracketed ledge", "cistern-steps", 168);
      climb(460, 410); mark("The broken bridge, east half", "cistern-steps", 192);
      climb(348, 300); mark("Over the break", "cistern-steps", 192);
      walk(210); mark("The west landing", "cistern-steps", 200, 210);
      walk(100); mark("Down the west stair, walked", "cistern-steps", 256, 100);
      walk(76); settle(); mark("The opening's first bracket", "cistern-steps", 288);
      walk(30); settle(); mark("Its second bracket", "cistern-steps", 320);
      walk(76); settle(); mark("Its last bracket", "cistern-steps", 352);
      door(() => walk(30), "cistern-steps-foot"); settle(); mark("Down through the opening", "cistern-steps-foot", 24);
      walk(76); settle(); mark("The foot's second bracket", "cistern-steps-foot", 56);
      walk(30); settle(); mark("The foot's last bracket", "cistern-steps-foot", 88);
      walk(76); settle(); mark("The west landing over the water", "cistern-steps-foot", 112, 76);
    },
    upShaft() {
      climb(52, 30); mark("Up to the foot's last bracket", "cistern-steps-foot", 88);
      climb(44, 76); mark("Up to its second", "cistern-steps-foot", 56);
      climb(60, 30); mark("Up to its first", "cistern-steps-foot", 24);
      door(() => leap(72), "cistern-steps"); settle(); mark("Up through the opening", "cistern-steps", 352);
      climb(60, 30); mark("Bracket 320", "cistern-steps", 320);
      climb(44, 76); mark("Bracket 288", "cistern-steps", 288);
      climb(88, 99); mark("The west stair's foot", "cistern-steps", 256);
      walk(210); mark("Up the west stair, walked", "cistern-steps", 200, 210);
      walk(300); mark("Onto the bridge, walked", "cistern-steps", 192, 300);
      climb(314, 360); mark("Back over the break", "cistern-steps", 192);
      climb(426, 474); mark("Up to the bracketed ledge", "cistern-steps", 168);
      climb(498, 545); mark("Up to the slab", "cistern-steps", 144);
      walk(736); mark("Up the first stair, walked", "cistern-steps", 104, 736);
    },
    overWater() {
      walk(150); mark("Down the stair as far as the water lets it", "cistern-steps-foot", 144, 150);
      climb(156, 232); mark("The first ledge over the water", "cistern-steps-foot", 136);
      climb(258, 322); mark("The second", "cistern-steps-foot", 152);
      climb(346, 404); mark("The third", "cistern-steps-foot", 136);
      climb(426, 480); mark("The sluice wall", "cistern-steps-foot", 152);
    },
    backOverWater() {
      climb(468, 420); mark("Back to the third ledge", "cistern-steps-foot", 136);
      climb(388, 344); mark("Back to the second", "cistern-steps-foot", 152);
      climb(300, 250); mark("Back to the first", "cistern-steps-foot", 136);
      climb(212, 150); mark("Back to the stair", "cistern-steps-foot", 144);
      walk(76); mark("Up to the west landing, walked", "cistern-steps-foot", 112, 76);
    },
    // Up at the lever, and wait until the cistern is dry.
    pull() {
      walk(492); d.input(1, 0, { up: true }); assert.equal(d.game.room.flood.age, 0, "Up at the lever pulls it");
      for (let i = 0; i < 400 && d.game.room.flood.age !== Infinity; i++) d.input(1, 0);
      assert.equal(floodLine(d.game.room.flood), null, "The cistern runs dry"); assert.equal(d.game.room.pools.length, 0);
    },
  };
}

export function mawRoute({ game = null } = {}) {
  const d = hubDriver(game ?? new Practice(() => {}, "undercroft"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { climb, descend, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player, used = [], wards = p().hp;
  // Wherever the Vessel stands in the wing, at both edges of its body, there are at least 24 px from its feet to any stone above.
  const step = d.game.step.bind(d.game); let headroom = Infinity;
  d.game.step = input => {
    const out = step(input), r = room();
    if (r.art === "maw" && p().b.grounded) for (let y = p().feet - 12; y > p().feet - 64; y -= 4) if ([-4, 3].some(dx => r.map.cells.has(`${Math.floor((p().x + dx) / 8)},${Math.floor(y / 8)}`))) {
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
    const kicks = d.wallJumps; wallClimb(c.side, c.to); mark(name, room().id, c.to);
    used.push({ room: room().id, name, kicks: d.wallJumps - kicks });
  }
  const way = mawMoves({ ...d, walk, marked: mark });

  // Out: down the public stair to the arch on the water bridge, and in.
  settle(); descend(400, 288); walk(524); mark("Gluttony's arch", "undercroft", 288, 524);
  door(enter, "rib-walk"); mark("Rib Walk, the arch door", "rib-walk", 248, 1004);
  climb(918, 820); mark("East ledge 232", "rib-walk", 232);
  climb(790, 730); mark("East ledge 208", "rib-walk", 208);
  walk(660); mark("Dropped to the floor", "rib-walk", 296, 660);
  walk(860); mark("Up the east stair, walked", "rib-walk", 272, 860);
  walk(500); mark("Along the ribs", "rib-walk", 296, 500);
  climb(282, 240); mark("The linen dock", "rib-walk", 272);
  climb(266, 330); mark("West ledge 240", "rib-walk", 240);
  climb(362, 420); mark("West ledge 216", "rib-walk", 216);
  walk(490); mark("Dropped to the floor again", "rib-walk", 296, 490);
  climb(282, 240); walk(60); mark("Down the west stair, walked", "rib-walk", 320, 60);
  door(() => walk(0), "cistern-steps");
  // A fall from the slab lands on the shaft's floor; three ledges climb back out.
  mark("Into the cistern", "cistern-steps", 104, 736);
  walk(560); walk(515); settle(); walk(480); settle(); walk(380); settle(); walk(334); settle();
  mark("Fallen through the bridge's break", "cistern-steps", 296, 334);
  climb(520, 560); mark("Ledge 264", "cistern-steps", 264);
  climb(540, 495); mark("Ledge 232", "cistern-steps", 232);
  climb(508, 540); mark("Ledge 200", "cistern-steps", 200);
  climb(524, 480); mark("Back to the bracketed ledge", "cistern-steps", 168);
  climb(500, 545); mark("Back to the slab", "cistern-steps", 144); walk(736);
  way.downShaft(); way.overWater();
  door(() => walk(760), "offering-table"); mark("The Offering Table's hall", "offering-table", 264, 32);
  walk(116); rest(); mark("Rested at the shrine", "offering-table", 264, 116);
  climb(180, 210); mark("The west bench", "offering-table", 232);
  climb(226, 262); mark("The table's top", "offering-table", 200);
  walk(470); mark("Along the table", "offering-table", 200, 470);
  walk(506); settle(); mark("The east bench", "offering-table", 232); walk(560); mark("Down to the hall", "offering-table", 264, 560);
  walk(800); mark("Up the stair under the jaw, walked", "offering-table", 232, 800);
  door(() => walk(960), "gullet-vault"); mark("The Gullet-Vault", "gullet-vault", 312, 56);
  named("Gullet-Vault west wall, ledge"); walk(140); mark("The vault's floor", "gullet-vault", 312);
  for (const x of [230, 320, 410]) { walk(x); mark(`In the pool at ${x}`, "gullet-vault", 328, x); climb(224, 200); mark("Out of it, west", "gullet-vault", 312); walk(x); climb(416, 440); mark("Out of it, east", "gullet-vault", 312); }
  named("Gullet-Vault east wall, ledge"); walk(500); mark("The floor again", "gullet-vault", 312);

  // Back: the pool, the hall, then the lever and what it opens.
  walk(400); climb(224, 200); door(() => walk(0), "offering-table"); mark("The hall from the vault", "offering-table", 232, 928);
  walk(600); mark("Down from the terrace, walked", "offering-table", 264, 600);
  climb(538, 508); mark("The east bench again", "offering-table", 232); climb(492, 460); mark("The table again", "offering-table", 200);
  walk(100); mark("Over it to the west door", "offering-table", 264, 100);
  door(() => walk(0), "cistern-steps-foot"); mark("The sluice wall's floor", "cistern-steps-foot", 152, 736);
  way.pull(); mark("The lever pulled, the cistern dry", "cistern-steps-foot", 152, 492);
  walk(440); settle(); mark("Down to the cistern's bed", "cistern-steps-foot", 320, 440);
  walk(700); mark("Through the sluice, along the channel", "cistern-steps-foot", 320, 700);
  door(() => walk(760), "low-channel"); mark("The low channel's mouth", "low-channel", 288, 56);
  walk(270); mark("Its sump", "low-channel", 304, 270);
  walk(540); mark("Its dry end", "low-channel", 272, 540);
  walk(60); door(() => walk(20), "cistern-steps-foot"); mark("The channel again", "cistern-steps-foot", 320, 736);
  walk(420); walk(76); mark("Up the bared stair to the west landing, walked", "cistern-steps-foot", 112, 76);
  way.upShaft();
  door(() => walk(780), "rib-walk"); mark("Rib Walk from the cistern", "rib-walk", 320, 32);
  walk(220); mark("Up to the linen dock, walked", "rib-walk", 272, 220);
  door(enter, "candle-tiers"); mark("Through the linen cartway: the Candle Tiers' high bracket", "candle-tiers", 144, 612); input(20);
  door(enter, "rib-walk"); mark("And back", "rib-walk", 272, 220);
  walk(700); walk(1004); mark("The east landing, walked", "rib-walk", 248, 1004);
  door(enter, "undercroft"); mark("The Undercroft from Gluttony's arch", "undercroft", 288, 524);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of MAW_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of MAW_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, headroom, driver: d };
}

const story = (room, x, feet, change = () => {}) => {
  const disk = new Saves(memoryStore()), record = newCampaign();
  record.checkpoint = { room, x, feet }; change(record);
  const g = new Practice(() => {}, "ring"); g.begin(record, r => disk.write(r));
  return { g, disk, d: hubDriver(g, { soulFree: true, worn: g.player.wornCount }) };
};

// The cistern (4.10b): deep water drowns and gives the Vessel back; the way over it works both ways with
// the lever untouched; Up pulls it once, saved on that tick; the water falls without jumping; dry, the
// stair and the bed can be walked; it stays dry after a reload, and nobody is shut behind it.
export function mawCistern() {
  const paid = r => { r.gates[2] = "censer"; };
  const { g, disk, d } = story("cistern-steps-foot", 76, 112, paid), way = mawMoves(d), full = buildRoom("cistern-steps-foot").flood;
  const wards = g.player.hp;
  assert.deepEqual(g.room.pools, [{ x0: full.x0, x1: full.x1, line: full.line }], "The cistern starts full");
  way.overWater(); way.backOverWater(); way.overWater();
  assert.equal(g.player.hp, wards, "Over the water both ways, the lever untouched, and no Ward lost");
  for (let i = 0; i < 200 && !g.lastDrown; i++) d.input(1, -1);
  d.input(120);
  assert(g.lastDrown && g.player.hp === wards - 1 && g.player.b.grounded && g.player.feet <= 152, "A fall into it costs one Ward and gives the Vessel back");
  assert.equal(g.room.flood.age, null); assert.deepEqual(disk.load()?.levers ?? [], [], "Nothing is pulled yet");
  if (g.player.x < 464) d.climb(426, 480);
  d.walk(492); d.input(1, 0, { up: true });
  assert.deepEqual(disk.load().levers, ["cistern"], "The pull is saved on its own tick");
  const lines = []; let held = 0;
  for (let i = 0; i < 400 && g.room.flood.age !== Infinity; i++) { const x = g.player.x; d.input(1, -1); if (g.player.x === x && i < LEVER.lock) held++; lines.push(floodLine(g.room.flood)); if (i > LEVER.lock - 2 && i < LEVER.lock + 2) d.input(1, 1); }
  const live = lines.filter(l => l !== null);
  assert(held >= LEVER.lock - 4, `The Vessel is held at the lever (${held})`);
  assert(live.every((l, i) => !i || (l >= live[i - 1] && l - live[i - 1] < 3)), "The water falls smoothly, never up");
  assert(floodLine(g.room.flood) === null && !g.room.pools.length, "Then it is gone");
  const age = g.room.flood.age; d.settle(); if (g.player.feet === 152) { d.walk(492); d.input(1, 0, { up: true }); }
  assert.equal(g.room.flood.age, age, "A pulled lever does nothing more"); assert.deepEqual(disk.load().levers, ["cistern"]);
  // Dry: the bed and the whole stair, walked without a jump.
  if (g.player.feet === 152) { d.walk(440); d.settle(); }
  d.walk(420); assert.equal(g.player.feet, 320); d.walk(76); assert.equal(g.player.feet, 112, "The bared stair is walked from the bed to the landing");
  const again = new Practice(() => {}, "ring"); again.begin(disk.load(), r => disk.write(r));
  again.travel({ to: "cistern-steps-foot", door: 2 });
  assert(again.room.flood.age === Infinity && !again.room.pools.length, "After a reload it is still dry");
  // Practice, begun inside the low channel: coming out finds the bed dry.
  const inside = new Practice(() => {}, "low-channel"); inside.travel(inside.room.doors[0]);
  assert(!inside.room.pools.length && inside.leversPulled.includes("cistern"), "Out of the low channel the cistern is dry");
  const other = new Practice(() => {}, "cistern-steps-foot"); assert.equal(other.room.pools.length, 1, "Each practice session starts with it full");
  const old = newCampaign(); delete old.levers;
  assert.deepEqual(validate(old).levers, [], "A record from before 4.10b loads with no lever pulled");
  assert.throws(() => validate({ ...newCampaign(), levers: ["pump"] }), /levers/, "An unknown lever is refused");
  return { ticks: lines.length, held, drownedTo: g.lastDrown.at };
}

// The linen cartway (passage 2-6): the Sanctum's gate is barred until the Vessel comes through from the
// Rib Walk, then open for good. And every paired passage (4.10b): neither end opens into a wing whose own
// arch is unpaid, so a Keeper can never fall behind an unpaid arch, which the record refuses.
export function mawLatch() {
  const both = r => { r.gates[2] = "censer"; r.gates[6] = "lantern"; };
  const { g, disk, d } = story("candle-tiers", 612, 144, both);
  const gate = id => buildRoom(id).doors.find(d => d.latch === "2-6");
  const up = () => { d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0); };
  assert(gateBarred(g, gate("candle-tiers")) && !gateBarred(g, gate("rib-walk")), "Both arches paid: barred at the Tiers, open at the Rib Walk");
  up(); assert.equal(g.room.id, "candle-tiers", "The barred gate does not open");
  g.travel({ to: "rib-walk", door: 3 }); up();
  assert.equal(g.room.id, "candle-tiers", "The cartway comes out on the Tiers' high bracket");
  assert.deepEqual(disk.load().latches, ["2-6"], "Coming through unbars it, saved at once");
  up(); assert.equal(g.room.id, "rib-walk", "And it opens from the Tiers");
  const again = new Practice(() => {}, "ring"); again.begin(disk.load(), r => disk.write(r));
  assert(!gateBarred(again, gate("candle-tiers")), "It stays open after a reload");
  const rows = [];
  for (const id of ["counting-hall", "assayers-loft", "counterweight-stair-head", "pilgrim-landing", "rib-walk", "candle-tiers"]) {
    const door = buildRoom(id).doors.find(d => d.latch), own = buildRoom(id).wing, far = buildRoom(door.to).wing;
    assert(own !== far && door.into === far, `${id}: the passage names the wing it comes out in`);
    const { g: one, d: h } = story(id, door.x, door.feet, r => { r.gates[own] = "censer"; r.latches = [door.latch]; });
    assert(gateBarred(one, door), `${id}: barred while wing ${far} is unpaid, even unlatched`);
    h.input(20); h.input(1, 0, { up: true }); h.input(40, 0);
    assert.equal(one.room.id, id, `${id}: Up does not go through`);
    one.story.gates[far] = "wings"; assert(!gateBarred(one, door), `${id}: open once wing ${far} is paid`);
    rows.push(`${door.latch} ${own}→${far}`);
  }
  return { latched: disk.load().latches, passages: rows };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared edge, and
// the rest of each edge is sealed. Gluttony's arch is the wing's paid gate, its door on the arch's own mark.
export function mawRooms() {
  const rows = MAW_ROOMS.map(id => {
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
    } else assert.equal(open(room, 0).length, 0, `${id}'s ceiling must be sealed`);
    if (!room.below) assert.equal(open(room, room.height / 8 - 1).length, 0, `${id}'s floor must be sealed`);
    assert(room.height <= 360, `${id} is at most 45 rows`);
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
  const under = buildRoom("undercroft"), arch = under.doors.find(d => d.to === "rib-walk");
  assert(arch?.wing === 2 && under.arches.find(a => a.wing === 2).x === arch.x, "Gluttony's arch is the Maw's paid gate, its door on its mark");
  const { g } = story("ring", null, null);
  assert(gateBarred(g, arch), "In the story Gluttony's arch is barred until a Relic opens it");
  assert(!gateBarred(new Practice(() => {}, "undercroft"), arch), "In practice it stands open");
  return rows;
}
