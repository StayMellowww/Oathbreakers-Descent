// The Greed wing route (Milestone 4.6b), replayed with the production controller, zero Relics,
// zero Soul and the Oathblade: from the East Walk's Greed arch through the Counting Hall, across the
// Balance Bridge (resting at its shrine, into the Ledger Room and back, down into the chasm and out
// both sides), down the Hoard Descent (top and foot, with the side landing) to the Hoard Chamber,
// then all the way back up and out to the arch. The assay flue (passage 0-4) is walked both ways
// between the Counting Hall's dais and the Assayer's Loft in the Quarry. Every rise beyond a base
// jump is a wall climb from the room's `climbs` sidecar (rooms.js), and every named climb is used.
// The wing's teachers and Midas-Vane come in later steps of 4.6.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { gateBarred } from "../src/game/altar.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const VAULT_ROOMS = ["counting-hall", "balance-bridge", "ledger-room", "hoard-descent", "hoard-descent-foot", "hoard-chamber"];

export function vaultRoute() {
  const d = hubDriver(new Practice(() => {}, "east-walk"), { soulFree: true });
  const { leap, climb, wallClimb, enter, door, settle, input, descend } = d;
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

  // Out: up the East Walk to Greed's arch (the hub route's own climbs).
  descend(300, 288); walk(630); wallClimb(1, 232); walk(696); wallClimb(1, 168);
  climb(826, 850); walk(920); mark("Greed's arch", "east-walk", 152, 920);
  door(enter, "counting-hall");
  mark("Counting Hall, the arch door", "counting-hall", 288, 52);
  walk(500); mark("The counting floor", "counting-hall", 288);
  named("Auditors' dais, west face");
  walk(836); mark("The flue's hatch on the dais", "counting-hall", 208, 836);
  // The assay flue both ways: through to the Quarry's Assayer's Loft and straight back.
  door(enter, "assayers-loft");
  mark("The Assayer's Loft, through the flue", "assayers-loft", 320, 500);
  input(20); door(enter, "counting-hall");
  mark("Back through the flue to the dais", "counting-hall", 208, 836);
  door(() => walk(958), "balance-bridge");
  mark("Balance Bridge, the west abutment", "balance-bridge", 208, 32);
  walk(100); rest(); mark("Rested at the shrine", "balance-bridge", 208, 100);
  walk(164); door(enter, "ledger-room");
  mark("The Ledger Room", "ledger-room", 288, 100);
  climb(214, 250); mark("The press shelf", "ledger-room", 256);
  climb(278, 340); mark("The reading loft", "ledger-room", 224);
  walk(480); descend(560, 288); walk(100); mark("Back down to the door", "ledger-room", 288, 100);
  input(20); door(enter, "balance-bridge");
  mark("Out of the Ledger Room", "balance-bridge", 208, 164);
  walk(440); climb(454, 514); mark("Across the deck's break", "balance-bridge", 208);
  // Down into the chasm on the far side and out up the east abutment, then back across.
  walk(600); mark("The east span", "balance-bridge", 208);
  descend(484, 344); mark("Down through the break to the chasm floor", "balance-bridge", 344);
  named("Chasm, east break pier");
  walk(600);
  door(() => walk(958), "hoard-descent");
  mark("Hoard Descent, the west ledge", "hoard-descent", 208, 32);
  walk(180); descend(300, 264); mark("Down onto the coin slope", "hoard-descent", 264);
  descend(530, 320);
  assert.equal(room().id, "hoard-descent-foot", "Down the shaft into the foot");
  mark("Hoard Descent, the foot", "hoard-descent-foot", 320);
  // West over the strongbox stack to the side landing, and back over it.
  named("Strongbox stack, east face");
  walk(400); descend(300, 320); mark("Over the hoard to the west floor", "hoard-descent-foot", 320);
  named("Side landing, east face");
  walk(120); mark("The side landing", "hoard-descent-foot", 264);
  walk(220); descend(300, 320);
  named("Strongbox stack, west face");
  walk(560); descend(560, 320); mark("Back over the hoard to the east floor", "hoard-descent-foot", 320);
  door(() => walk(638), "hoard-chamber");
  mark("The Hoard Chamber", "hoard-chamber", 312, 56);
  walk(112); mark("Up the west mound", "hoard-chamber", 280);
  leap(64); mark("The west ledge", "hoard-chamber", 248);
  descend(320, 312);
  walk(528); mark("Up the east mound", "hoard-chamber", 280);
  leap(576); mark("The east ledge", "hoard-chamber", 248);
  descend(320, 312); mark("The vault floor", "hoard-chamber", 312);

  // Back: the chamber to Greed's arch.
  door(() => walk(0), "hoard-descent-foot");
  mark("Hoard Descent foot from the chamber", "hoard-descent-foot", 320, 608);
  named("Strongbox stack, east face");
  walk(470); leap(424); mark("Up through the mouth to the lowest shelf", "hoard-descent", 352);
  leap(500); mark("The shaft's middle shelf", "hoard-descent", 320);
  leap(410); mark("The shaft's top shelf", "hoard-descent", 288);
  leap(350); mark("The coin slope", "hoard-descent", 264);
  named("West ledge, east face");
  door(() => walk(0), "balance-bridge");
  mark("Balance Bridge from the descent", "balance-bridge", 208, 928);
  walk(520); descend(484, 344); mark("Into the chasm from the east span", "balance-bridge", 344);
  named("Chasm, west break pier");
  door(() => walk(0), "counting-hall");
  mark("Counting Hall from the bridge", "counting-hall", 208, 928);
  walk(700); descend(600, 288); walk(52); mark("Off the dais to the arch door", "counting-hall", 288, 52);
  door(enter, "east-walk");
  mark("East Walk from Greed's arch", "east-walk", 152, 924);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of VAULT_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. The flue's two hatches name the same passage, one of
// them its latch side.
export function vaultRooms() {
  const rows = VAULT_ROOMS.map(id => {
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
  const hatches = [buildRoom("counting-hall"), buildRoom("assayers-loft")].map(r => r.doors.find(d => d.latch));
  assert(hatches.every(h => h?.latch === "0-4") && hatches.filter(h => h.latchSide).length === 1, "The assay flue has one hatch at each end, latched from the Vault");
  const east = buildRoom("east-walk").doors.find(d => d.to === "counting-hall");
  assert(east?.wing === 4, "Greed's arch is the Vault's paid gate");
  return rows;
}

// The flue's latch in the story: the Loft's hatch is barred until the Vessel first comes through
// from the Counting Hall; that crossing is saved at once and survives a reload; Greed's arch stays
// a paid gate. A record from before 4.6b loads with no passage open, and a record naming a
// passage that does not exist is refused.
export function vaultLatch() {
  const disk = new Saves(memoryStore());
  const record = newCampaign();
  record.checkpoint = { room: "ring", x: null, feet: null };
  const g = new Practice(() => {}, "ring");
  g.begin(record, r => disk.write(r));
  const hatch = id => buildRoom(id).doors.find(d => d.latch);
  assert(gateBarred(g, hatch("assayers-loft")), "In the story the Loft's hatch starts barred");
  assert(!gateBarred(g, hatch("counting-hall")), "The Vault's hatch is never barred");
  assert(gateBarred(g, buildRoom("east-walk").doors.find(d => d.wing === 4)), "Greed's arch is barred until a Relic opens it");
  // Standing at the barred Loft hatch, Up does nothing.
  g.travel({ to: "assayers-loft", door: 1 });
  const d = hubDriver(g, { soulFree: true });
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "assayers-loft", "The barred hatch does not open");
  // Through from the Vault side: the latch is saved with the arrival.
  g.travel({ to: "counting-hall", door: 3 });
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "assayers-loft", "The Vault's hatch opens into the Loft");
  assert.deepEqual(disk.load().latches, ["0-4"], "Coming through from the Vault unbars the flue, saved at once");
  assert(!gateBarred(g, hatch("assayers-loft")), "The Loft's hatch is now open");
  d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0);
  assert.equal(g.room.id, "counting-hall", "And it opens from the Loft");
  const again = new Practice(() => {}, "ring");
  again.begin(disk.load(), r => disk.write(r));
  assert(!gateBarred(again, hatch("assayers-loft")), "The flue stays open after a reload");
  const old = newCampaign(); delete old.latches;
  assert.deepEqual(validate(old).latches, [], "A record from before 4.6b loads with no passage open");
  assert.throws(() => validate({ ...newCampaign(), latches: ["9-9"] }), /latches/, "An unknown passage is refused");
  return { latched: disk.load().latches, arrival: arrivalAt(buildRoom("assayers-loft"), 1) };
}
