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
import { CLAIM, gateBarred } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { machineMoves, thornChecks } from "./machine-moves.mjs";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";
import { BAILIFF, SCARAB } from "../src/game/vault-actors.js";
import { midasBot } from "./midas-routes.mjs";

// The answers the Vault's enemies teach (4.6c), on a hubDriver.
export function vaultMoves(d) {
  const { input, settle } = d, p = () => d.game.player, find = id => d.game.room.actors.find(a => a.id === id);
  const strike = (a, near, far) => {
    const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
    if (gap > far) return input(1, dir);
    if (gap < near) return input(1, -dir);
    if (p().b.facing !== dir) return input(1, dir);
    return input(1, 0, p().action ? {} : { command: "attack" });
  };
  // Stand off past the flail's reach; when it is stuck in the floor, close and strike.
  function bailiff(id) {
    const out = { slams: 0, warded: 0, start: d.game.tick };
    let was = null;
    for (let i = 0; i < 5000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "slam" && was !== "slam") out.slams++;
      if (a.ward === 10) out.warded++;
      was = a.state;
      const gap = Math.abs(a.x - p().x), dir = Math.sign(a.x - p().x) || 1;
      const lunge = BAILIFF.step * BAILIFF.steps, safe = BAILIFF.w / 2 + lunge + BAILIFF.reach + 14;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "recover" && a.timer < BAILIFF.recover - 12) { strike(a, 18, 28); continue; }
      // The tell: back off past the lurch and the flail.
      if (a.state === "tell" || a.state === "slam") { input(1, gap < safe ? -dir : 0); continue; }
      // Otherwise walk in until it raises the flail.
      input(1, gap > safe - 22 ? dir : 0);
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  // Face it; as its rearing ends, jump the roll; strike while it lies on its back. Between its
  // rolls, keep inside `lane` so the jump lands on the landing, not off its edge.
  function scarab(id, lane = [-Infinity, Infinity]) {
    const out = { jumps: 0, start: d.game.tick };
    for (let i = 0; i < 5000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      const gap = Math.abs(a.x - p().x), dir = Math.sign(a.x - p().x) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "tell" && a.timer >= SCARAB.tell - 3) { out.jumps++; input(1, 0, { jump: true }); continue; }
      if (a.state === "tell" || a.state === "roll") { input(1, p().b.facing !== dir ? dir : 0); continue; }
      if (a.state === "skid" && a.timer < SCARAB.skid - 8) { strike(a, 14, 22); continue; }
      // Back off as it rights itself (it is dangerous again once on its feet), then hold the lane.
      if (gap < 50) { input(1, -dir); continue; }
      if (p().x > lane[1]) { input(1, -1); continue; }
      if (p().x < lane[0]) { input(1, 1); continue; }
      input(1, gap > 70 ? dir : p().b.facing !== dir ? dir : 0);
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  return { bailiff, scarab };
}

export const VAULT_ROOMS = ["counting-hall", "balance-bridge", "ledger-room", "hoard-descent", "hoard-descent-foot", "hoard-chamber"];

// With a story game (4.6e) the Vessel starts on the statue tier by Greed's paid altar, and the route
// ends at the Great Door once Midas-Vane's lock breaks, returning its driver.
export function vaultRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "east-walk"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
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
  if (!story) { descend(300, 288); walk(630); wallClimb(1, 232); walk(696); wallClimb(1, 168); climb(826, 850); }
  walk(920); mark("Greed's arch", "east-walk", 152, 920);
  door(enter, "counting-hall");
  mark("Counting Hall, the arch door", "counting-hall", 288, 52);
  const foes = vaultMoves(d), duels = {};
  walk(160); leap(184); leap(224); descend(400, 288); mark("Over the tally stack", "counting-hall", 288);
  duels.bailiff = foes.bailiff("bailiff-floor"); mark("The Brass Bailiff felled", "counting-hall", 288);
  walk(500); mark("The counting floor", "counting-hall", 288);
  climb(288, 264); leap(224); leap(300); mark("Up the tally stack to the clerks' gallery", "counting-hall", 200);
  duels.scarabGallery = foes.scarab("scarab-gallery", [320, 548]); walk(546); machineMoves(d).scale("scale", 1, 790); mark("Over the thorns on the scale to the dais", "counting-hall", 208);
  walk(836); mark("The flue's hatch on the dais", "counting-hall", 208, 836);
  // The assay flue both ways: through to the Quarry's Assayer's Loft and straight back.
  door(enter, "assayers-loft");
  mark("The Assayer's Loft, through the flue", "assayers-loft", 320, 500);
  input(20); door(enter, "counting-hall");
  mark("Back through the flue to the dais", "counting-hall", 208, 836);
  door(() => walk(958), "balance-bridge");
  mark("Balance Bridge, the west abutment", "balance-bridge", 208, 32);
  walk(164); door(enter, "ledger-room");
  mark("The Ledger Room", "ledger-room", 288, 100);
  climb(214, 250); mark("The press shelf", "ledger-room", 256);
  climb(278, 340); mark("The reading loft", "ledger-room", 224);
  walk(480); descend(560, 288); walk(100); mark("Back down to the door", "ledger-room", 288, 100);
  input(20); door(enter, "balance-bridge");
  mark("Out of the Ledger Room", "balance-bridge", 208, 164);
  walk(372); machineMoves(d).scale("balance", 1, 598); mark("Over the break on the great balance's pans", "balance-bridge", 208);
  // Down into the chasm on the far side and out up the east abutment, then back across.
  walk(840); rest(); mark("Rested at the shrine past the crossing", "balance-bridge", 208, 840);
  door(() => walk(958), "hoard-descent");
  mark("Hoard Descent, the west ledge", "hoard-descent", 208, 32);
  walk(184); machineMoves(d).scale("scale", 1, 430); mark("Over the slope on the scale to the assessors' walk", "hoard-descent", 208);
  walk(404); mark("Off the walk to the shelf under it", "hoard-descent", 232);
  descend(530, 320);
  assert.equal(room().id, "hoard-descent-foot", "Down the shaft into the foot");
  mark("Hoard Descent, the foot", "hoard-descent-foot", 320);
  // West over the strongbox stack to the side landing, and back over it.
  machineMoves(d).lift("lift-east", 602, 476); mark("Over the thorns on the east lift", "hoard-descent-foot", 32);
  walk(400); descend(300, 320); mark("Over the hoard to the west floor", "hoard-descent-foot", 320);
  named("Side landing, east face");
  duels.scarab = foes.scarab("scarab-landing", [40, 196]); mark("The Coin Scarab felled", "hoard-descent-foot", 264);
  walk(120); mark("The side landing", "hoard-descent-foot", 264);
  walk(220); descend(300, 320);
  machineMoves(d).lift("lift-west", 334, 460); mark("And on the west lift", "hoard-descent-foot", 32);
  walk(560); descend(560, 320); mark("Back over the hoard to the east floor", "hoard-descent-foot", 320);
  door(() => walk(638), "hoard-chamber");
  mark("The Hoard Chamber", "hoard-chamber", 312, 56);
  // Midas-Vane (4.6d): the seal drops as the Vessel steps down, and the fight is fought to the kneel
  // by the proof's bot (tools/midas-routes.mjs) without a Ward lost; the door opens again after.
  // Then his claim (4.6e): the Vessel held still, and the Great Door, where his lock breaks. Back in
  // the chamber he kneels spent, and it is walked as before, past him.
  {
    const boss = room().actors.find(a => a.kind === "midas"), bot = midasBot(d.game), from = d.game.tick;
    // Checked every tick: the claim refills the Wards, so a check after it would miss a loss.
    for (let i = 0; i < 16000 && boss.state !== "defeated"; i++) { input(1, 0, boss.state === "dormant" ? { move: 1 } : bot()); assert.equal(p().hp, wards, "A Ward was lost to Midas-Vane"); }
    assert.equal(boss.state, "defeated", "The route must bring Midas-Vane to his knees");
    assert(!room().sealed, "The seal lifts when he kneels");
    duels.midas = { ticks: d.game.tick - from, moves: boss.moves.length, staggers: boss.staggers };
    const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
    until(() => d.game.claim, 400);
    const claimX = p().x;
    until(() => { assert(room().id !== "hoard-chamber" || p().x === claimX, "Held still through the claim"); return room().id === "door-hall" && d.game.lockBreak; }, CLAIM.ticks + 120);
    assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 4, "At the Great Door, Midas-Vane's lock breaks");
    until(() => !d.game.lockBreak, 200);
    if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
    d.game.travel({ to: "hoard-chamber", door: 1 });
    settle();
    const spent = room().actors.find(a => a.kind === "midas");
    assert(spent?.spent && spent.cold && !spent.alive && !room().sealed, "Back in the chamber, Midas-Vane kneels spent");
    mark("The Hoard Chamber, Midas-Vane spent", "hoard-chamber", 312, 56);
  }
  walk(112); mark("Up the west mound", "hoard-chamber", 280);
  leap(64); mark("The west ledge", "hoard-chamber", 248);
  descend(320, 312);
  walk(528); mark("Up the east mound", "hoard-chamber", 280);
  leap(576); mark("The east ledge", "hoard-chamber", 248);
  descend(320, 312); mark("The vault floor", "hoard-chamber", 312);

  // Back: the chamber to Greed's arch.
  door(() => walk(0), "hoard-descent-foot");
  mark("Hoard Descent foot from the chamber", "hoard-descent-foot", 320, 608);
  machineMoves(d).lift("lift-east", 602, 476); mark("Up the hoard by the east lift", "hoard-descent-foot", 32);
  walk(470); leap(424); mark("Up through the mouth to the lowest shelf", "hoard-descent", 352);
  leap(500); mark("The shaft's middle shelf", "hoard-descent", 320);
  leap(410); mark("The shaft's top shelf", "hoard-descent", 288);
  climb(424, 460); mark("The shelf over it", "hoard-descent", 256);
  climb(446, 402); mark("The shelf under the walk", "hoard-descent", 232);
  leap(436); mark("The assessors' walk from the shaft", "hoard-descent", 208);
  walk(422); machineMoves(d).scale("scale", -1, 184); mark("Back over the slope on the scale", "hoard-descent", 208);
  door(() => walk(0), "balance-bridge");
  mark("Balance Bridge from the descent", "balance-bridge", 208, 928);
  walk(598); machineMoves(d).scale("balance", -1, 372); mark("Back over the great balance", "balance-bridge", 208);
  door(() => walk(0), "counting-hall");
  mark("Counting Hall from the bridge", "counting-hall", 208, 928);
  // Rested since, the Bailiff walks its beat again: felled a second time on the way out.
  // The high road home: the scale, the clerks' gallery and its Scarab, then down to the floor.
  walk(786); machineMoves(d).scale("scale", -1, 546); mark("Over the scale to the clerks' gallery", "counting-hall", 200);
  duels.scarabAgain = foes.scarab("scarab-gallery", [320, 548]); mark("The gallery's Scarab felled", "counting-hall", 200);
  descend(262, 224); descend(320, 288);
  duels.bailiffAgain = foes.bailiff("bailiff-floor"); mark("The Bailiff felled again", "counting-hall", 288);
  climb(288, 264); leap(224); descend(52, 288); mark("Off the dais to the arch door", "counting-hall", 288, 52);
  door(enter, "east-walk");
  mark("East Walk from Greed's arch", "east-walk", 152, 924);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of VAULT_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, duels };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. The flue's two hatches name the same passage, one of
// them its latch side.
// The Vault's scales and gold lifts (docs/design/WINGS-REBUILD.md), each used both ways with no Relics and no Ward lost;
// a pan sinks under whoever stands on it, comes level again when left, and a lift comes back down by itself.
export function vaultMachines() {
  const run = (id, x, feet) => { const d = hubDriver(new Practice(() => {}, id), { soulFree: true }); d.game.room.actors.forEach(a => { if (a.kind === "scarab") { a.hp = 0; a.alive = false; } }); d.game.player.place(x, feet); d.settle(); return { d, m: machineMoves(d), p: () => d.game.player }; };
  const at = (r, feet, what) => { assert.equal(r.p().feet, feet, `${what}: at ${r.p().x},${r.p().feet}`); assert.equal(r.p().hp, 3, `${what} cost a Ward`); };
  const out = [];
  for (const [id, scale, west, east] of [["counting-hall", "scale", [548, 200], [790, 208]], ["balance-bridge", "balance", [372, 208], [598, 208]], ["hoard-descent", "scale", [184, 208], [430, 208]]]) {
    for (const [from, to, dir] of [[west, east, 1], [east, west, -1]]) {
      const r = run(id, ...from);
      r.m.scale(scale, dir, to[0]); at(r, to[1], `${id}, the scale ${dir > 0 ? "eastward" : "westward"}`);
      for (let i = 0; i < 260; i++) r.d.input(1, 0);
      const [a, b] = ["west", "east"].map(e => r.m.deck(`${scale}-${e}`));
      assert(a.y === a.level && b.y === b.level, `${id}: the scale comes level once left`);
      out.push(`${id} ${dir}`);
    }
    // Lingering: the pan sinks to its limit and no further, the other rises as far, and neither meets stone.
    const r = run(id, ...west), k = r.m.deck(`${scale}-west`), o = r.m.deck(`${scale}-east`);
    r.d.leap(k.x + k.w / 2);
    for (let i = 0; i < 300; i++) r.d.input(1, 0);
    assert.equal(k.y - k.level, k.beam.range); assert.equal(o.level - o.y, k.beam.range); at(r, k.y, `${id}: riding the pan down`);
    for (const n of [k, o]) for (let y = n.level - k.beam.range - 8; y <= n.level + k.beam.range + 8; y += 4) assert(![...r.d.game.room.map.query(n.x, y, n.w, 4)].some(t => t.x < n.x + n.w && t.x + t.w > n.x && t.y < y + 4 && t.y + t.h > y), `${n.id} meets stone at ${y}`);
  }
  // The counting hall's high road from the floor: up the tally stack to the clerks' gallery.
  { const r = run("counting-hall", 150, 288); r.d.leap(184); at(r, 256, "The stack's step"); r.d.leap(224); at(r, 224, "The stack's top"); r.d.leap(300); at(r, 200, "The clerks' gallery"); }
  { const r = run("hoard-descent-foot", 330, 320); r.m.lift("lift-west", 334, 460); at(r, 32, "The hoard's top by the west lift"); }
  { const r = run("hoard-descent-foot", 610, 320); r.m.lift("lift-east", 602, 476); at(r, 32, "The hoard's top by the east lift"); }
  out.push(...thornChecks(["counting-hall", "balance-bridge", "hoard-descent", "hoard-descent-foot"]));
  return out;
}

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
  record.gates[0] = "censer"; // the Quarry's arch paid: no passage opens into an unpaid wing (4.10b, mawLatch)
  const g = new Practice(() => {}, "ring");
  g.begin(record, r => disk.write(r));
  const hatch = id => buildRoom(id).doors.find(d => d.latch);
  assert(gateBarred(g, hatch("assayers-loft")), "In the story the Loft's hatch starts barred");
  assert(!gateBarred(g, hatch("counting-hall")), "The Vault's hatch is never barred");
  assert(gateBarred(g, buildRoom("east-walk").doors.find(d => d.wing === 4)), "Greed's arch is barred until a Relic opens it");
  g.story.gates[4] = "wings"; // now the Vault's too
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

// Each enemy replayed (4.6c): placed clear of arrivals and climbs; its whole tell before its blow;
// standing still costs a Ward; its answer costs none; its punish long enough to use.
export function vaultEnemies() {
  const out = {}, run = (id, x, feet) => { const d = hubDriver(new Practice(() => {}, id), { soulFree: true }); d.game.player.place(x, feet); return d; };
  const trace = (g, a, n, act = () => ({ move: 0 })) => {
    const log = { at: {}, ticks: {}, hurt: null }, hp = g.player.hp;
    for (let i = 0; i < n; i++) {
      g.step(act(i)); log.ticks[a.state] = (log.ticks[a.state] ?? 0) + 1; log.at[a.state] ??= i;
      if (log.hurt === null && g.player.hp < hp) log.hurt = i;
    }
    return log;
  };
  // Brass Bailiff.
  {
    const room = buildRoom("counting-hall"), s = room.actorSpecs.find(a => a.kind === "bailiff");
    const reach = BAILIFF.w / 2 + BAILIFF.step * BAILIFF.steps + BAILIFF.reach, lo = s.patrol[0] - reach, hi = s.patrol[1] + reach;
    const clear = [...room.doors.filter(x => x.feet === 288).map(x => ["door " + x.id, arrivalAt(room, x.id).x]), ["dais climb", 768 - 6]];
    for (const [what, x] of clear) assert(x + 6 < lo || x - 6 > hi, `The Bailiff's reach (${lo}–${hi}) covers the ${what} at ${x}`);
    const g = run("counting-hall", 490, 288).game, a = g.room.actors[0], log = trace(g, a, 120);
    assert.equal(log.at.slam - log.at.tell, BAILIFF.tell, "The Bailiff's whole tell comes before its slam");
    assert(log.hurt !== null && log.hurt > log.at.slam, "Standing in front of the Bailiff costs a Ward");
    assert(BAILIFF.recover >= 40, "The flail stays in the floor long enough to punish");
    // Anywhere it raises the flail at a Vessel standing still, the flail lands on it.
    let raised = 0;
    for (let x = 420; x <= 540; x += 4) {
      const h = run("counting-hall", x, 288).game, b = h.room.actors[0]; let told = false, hit = false;
      for (let i = 0; i < 400 && !(told && b.state === "recover"); i++) { h.step({ move: 0 }); if (b.state === "tell") told = true; if (h.player.hp < 3) hit = true; }
      if (told) { raised++; assert(hit, `The Bailiff raised its flail at a Vessel standing at ${x} and missed`); }
    }
    assert(raised > 10);
    // From any distance it swings at, a Vessel that starts backing away 8 ticks into the tell is clear.
    let escapes = 0;
    for (let gap = 14; gap <= 74; gap += 4) {
      const h = new Practice(() => {}, "counting-hall"), b = h.room.actors[0];
      b.b.x = 560 - b.b.w / 2; b.face = -1; h.player.place(560 - gap, 288);
      let told = -1;
      for (let i = 0; i < 300; i++) {
        if (b.state === "tell" && told < 0) told = i;
        h.step({ move: told >= 0 && i >= told + 8 && b.state !== "recover" ? -1 : 0 });
        if (b.state === "recover") break;
      }
      assert(told >= 0 && h.player.hp === 3, `Backing off from ${gap} px, 8 ticks into the tell, still costs a Ward`); escapes++;
    }
    // The shield: from the front, on guard, a strike rings off it; from behind, or in the punish, it lands.
    const struck = (x, face, setup = () => {}) => {
      const h = new Practice(() => {}, "counting-hall"), b = h.room.actors[0]; b.patrol = [560, 560]; b.face = -1; setup(h, b);
      h.player.place(x, 288); h.player.b.facing = face; const cues = []; const pc = h.player.cue; h.player.cue = (c, ...r) => { cues.push(c); return pc?.call(h.player, c, ...r); };
      for (let i = 0; i < 16; i++) h.step({ move: 0, command: i === 0 ? "attack" : undefined });
      return { lost: b.maxHp - b.hp, shield: cues.includes("shield") };
    };
    const front = struck(540, 1), back = struck(580, -1);
    assert(front.lost === 0 && front.shield, "A strike from the front rings off the shield");
    assert(back.lost > 0 && !back.shield, "A strike from behind lands");
    const whip = struck(540, 1, h => { h.player.state.slots = [1, 0]; h.player.state.active = 0; });
    assert(whip.lost > 0 && !whip.shield, "The Chain-Whip pierces the shield");
    out.bailiff = { tell: BAILIFF.tell, recover: BAILIFF.recover, reach: [lo, hi], raised, escapes, front, back, whip };
    const d = run("counting-hall", 420, 288), duel = vaultMoves(d).bailiff("bailiff-floor");
    assert.equal(d.game.player.hp, 3, "The Bailiff's duel costs no Ward"); assert(duel.slams > 0);
    out.bailiff.duel = duel;
  }
  // Coin Scarab.
  {
    const room = buildRoom("hoard-descent-foot"), s = room.actorSpecs.find(a => a.kind === "scarab");
    const g = run("hoard-descent-foot", 170, 264).game, a = g.room.actors[0], log = trace(g, a, 120);
    assert.equal(log.at.roll - log.at.tell, SCARAB.tell, "The Scarab's whole tell comes before its roll");
    assert(log.hurt !== null && log.hurt >= log.at.roll, "Standing in its path costs a Ward");
    assert(SCARAB.skid >= 40, "It lies on its back long enough to punish");
    // On its back it is harmless to touch.
    { const h = run("hoard-descent-foot", 200, 264).game, b = h.room.actors[0];
      for (let i = 0; i < 200 && b.state !== "skid"; i++) { h.player.hp = 3; h.player.invul = 0; h.step({ move: 0 }); }
      h.player.hp = 3; h.player.invul = 0; h.player.place(b.x, 264);
      for (let i = 0; i < 10; i++) h.step({ move: 0 });
      assert.equal(h.player.hp, 3, "Touching the Scarab on its back costs nothing");
      // Standing on it through the rest of the skid and as it rights itself: it waits for the Vessel to step off.
      for (let i = 0; i < 160; i++) { h.step({ move: 0 }); assert.equal(h.player.hp, 3, `A Vessel standing on the righting Scarab took a Ward (${b.state})`); }
      assert.equal(b.state, "right", "It stays on its back while the Vessel stands on it");
      for (let i = 0; i < 60 && b.state === "right"; i++) h.step({ move: 1 });
      assert.equal(h.player.hp, 3, "Stepping off it costs nothing"); }
    // It never rolls off its landing, from anywhere it can start.
    let rolls = 0;
    for (let x = 30; x <= 226; x += 14) for (const from of [s.patrol[0], s.x, s.patrol[1]]) {
      const h = run("hoard-descent-foot", x, 264).game, b = h.room.actors[0]; b.b.x = from - b.b.w / 2;
      for (let i = 0; i < 260; i++) { h.player.hp = 3; h.step({ move: 0 }); if (b.state === "skid") { rolls++; break; } }
      assert(Math.abs(b.feet - 264) < 1e-6 && b.x > 8 && b.x < 232, `The Scarab left its landing (${b.x.toFixed(0)}, ${b.feet})`);
    }
    assert(rolls > 20);
    // Anywhere it rears at a Vessel standing still, its roll reaches it.
    let reared = 0;
    for (let x = 30; x <= 226; x += 6) {
      const h = run("hoard-descent-foot", x, 264).game, b = h.room.actors[0]; let told = false, hit = false;
      for (let i = 0; i < 200 && !(told && b.state === "skid"); i++) { h.step({ move: 0 }); if (b.state === "tell") told = true; if (h.player.hp < 3) hit = true; }
      if (told) { reared++; assert(hit, `The Scarab rolled at a Vessel standing at ${x} and missed`); }
    }
    assert(reared > 10);
    const d = run("hoard-descent-foot", 200, 264), duel = vaultMoves(d).scarab("scarab-landing", [40, 196]);
    assert.equal(d.game.player.hp, 3, "The Scarab's duel costs no Ward"); assert(duel.jumps > 0);
    out.scarab = { tell: SCARAB.tell, skid: SCARAB.skid, rolls, reared, duel };
  }
  return out;
}
