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
import { CLAIM, gateBarred } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";
import { machineMoves } from "./machine-moves.mjs";
import { spireMoves } from "./spire-routes.mjs";
import { CUSTODIAN, bellOnFloor, weightBox } from "../src/game/cloister-actors.js";
import { MOTH } from "../src/game/spire-actors.js";
import { obediahBot } from "./obediah-routes.mjs";

export const CLOISTER_ROOMS = ["sundial-court", "counterweight-stair", "counterweight-stair-head", "sleeping-gallery", "keepers-workshop", "dormitory"];

// The answer the Custodian teaches (4.7c), on a hubDriver: as it winds, step in under the arc
// (or, too far to reach in time, back out past it); while the chain lies slack, strike.
export function cloisterMoves(d) {
  const { input, settle } = d, p = () => d.game.player, find = id => d.game.room.actors.find(a => a.id === id);
  const S = CUSTODIAN, under = S.w / 2 + 14, out = S.w / 2 + S.reach + 16;
  const go = (to, a) => { const want = a.x + a.face * to - p().x; return input(1, Math.abs(want) < 2 ? 0 : Math.sign(want)); };
  function custodian(id) {
    const res = { swings: 0, under: 0, out: 0, jumps: 0, start: d.game.tick };
    let was = null, plan = null;
    for (let i = 0; i < 6000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...res, ticks: d.game.tick - res.start }; }
      if (a.state === "swing" && was !== "swing") res.swings++;
      if (a.state === "tell" && was !== "tell") { const gap = Math.abs(a.x - p().x); plan = gap < S.w / 2 + S.reach + 8 ? "under" : "out"; res[plan]++; }
      was = a.state;
      const dir = Math.sign(a.x - p().x) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "tell" || a.state === "swing") { go(plan === "under" ? under : out, a); continue; }
      // The drag home: jump the bell as it comes.
      if (a.state === "rewind" || (a.state === "slack" && a.timer >= S.slack - 10)) {
        const at = bellOnFloor(a), bell = at === null ? null : a.x + a.face * (S.w / 2 + at), ahead = bell === null ? 0 : (bell - p().x) * Math.sign(a.x - p().x);
        if (a.state === "rewind" && bell !== null && Math.abs(bell - p().x) < 30) { res.jumps++; input(1, 0, { jump: true }); continue; }
        input(1, Math.abs(a.x - p().x) < 20 ? -dir : 0); void ahead; continue;
      }
      // Walking again but not yet ready to wind: keep clear of its body.
      // Too close in to be wound at (it walks into the Vessel): step back out to where it winds.
      if (a.state === "patrol") { const gap = Math.abs(a.x - p().x); if (gap < S.w / 2 + S.inner + 6 || (a.cool ?? 0) > 0) { input(1, gap < S.w / 2 + S.inner + 6 ? -dir : 0); continue; } }
      if (a.state === "slack" && a.timer < S.slack - 10) {
        const gap = Math.abs(a.x - p().x);
        if (gap > 26) { input(1, dir); continue; }
        if (gap < 16) { input(1, -dir); continue; }
        if (p().b.facing !== dir) { input(1, dir); continue; }
        input(1, 0, p().action ? {} : { command: "attack" }); continue;
      }
      input(1, dir);
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  return { custodian };
}

export function cloisterRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "undercroft"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, wallClimb, descend, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d), machines = machineMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [];
  const foes = { ...spireMoves(d), ...cloisterMoves(d) }, duels = {};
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
  duels.custodian = foes.custodian("custodian-court"); mark("The Clockwork Custodian felled", "sundial-court", 288);
  named("Cloister wall, west face");
  // The high road over the court, west and back.
  walk(772); machines.steps([["step-east", "from"], ["step-west", "to"]], 330); mark("Over the court on the clockwork, westward", "sundial-court", 264);
  machines.steps([["step-west", "from"], ["step-east", "to"]], 780); mark("And eastward to the cloister wall", "sundial-court", 208);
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
  duels.moth = foes.moth("moth-alcove", [152, 226]); mark("The Bell Moth felled", "counterweight-stair-head", 320);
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
  // In a story run where Pride's arch is unpaid the walk stays barred (4.10b), and the route goes on without it.
  if (gateBarred(d.game, d.game.room.doors.find(o => o.latch === "1-3"))) {
    input(1, 0, { up: true }); input(40, 0); mark("The rope walk, barred until Pride's arch is paid", "counterweight-stair-head", 96, 532);
  } else {
    door(enter, "pilgrim-landing");
    mark("Pilgrim Landing, on the buttress top", "pilgrim-landing", 176, 620);
    input(20); door(enter, "counterweight-stair-head");
    mark("Back across the rope walk", "counterweight-stair-head", 96, 532);
  }
  door(() => walk(640), "sleeping-gallery");
  mark("The Sleeping Gallery", "sleeping-gallery", 256, 32);
  walk(120); rest(); mark("Rested at the shrine", "sleeping-gallery", 256, 120);
  walk(232); machines.steps([["step-west", "from"], ["step-east", "to"]], 450); mark("Over the fallen floor on the clockwork", "sleeping-gallery", 256);
  descend(340, 328); named("The fallen floor, west face"); descend(340, 328); named("The fallen floor, east face");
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
  // Obediah (4.7d): stepping down onto the floor wakes him and drops the seal. The fight is fought to
  // his fall by the proof's bot (tools/obediah-routes.mjs) without a Ward lost, and the door opens
  // again. Then his claim (4.7e): the Vessel held still, and the Great Door, where his lock breaks. Back
  // in the Dormitory he lies spent, and the room is walked as before, past him.
  {
    const boss = room().actors.find(a => a.kind === "obediah"), bot = obediahBot(d.game), from = d.game.tick;
    for (let i = 0; i < 16000 && boss.state !== "defeated"; i++) { input(1, 0, boss.state === "dormant" ? { move: 1 } : bot()); assert.equal(p().hp, wards, "A Ward was lost to Obediah"); }
    assert.equal(boss.state, "defeated", "The route must bring Obediah down");
    assert(!room().sealed, "The seal lifts when he falls");
    duels.obediah = { ticks: d.game.tick - from, moves: boss.moves.length, staggers: boss.staggers, sleeps: boss.sleeps };
    const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
    until(() => d.game.claim, 400);
    const claimX = p().x;
    until(() => { assert(room().id !== "dormitory" || p().x === claimX, "Held still through the claim"); return room().id === "door-hall" && d.game.lockBreak; }, CLAIM.ticks + 120);
    assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 3, "At the Great Door, Obediah's lock breaks");
    until(() => !d.game.lockBreak, 200);
    if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
    d.game.travel({ to: "dormitory", door: 1 });
    settle();
    const spent = room().actors.find(a => a.kind === "obediah");
    assert(spent?.spent && spent.cold && !spent.alive && !room().sealed, "Back in the Dormitory, Obediah lies spent");
    mark("The Dormitory, Obediah spent", "dormitory", 312, 56);
  }
  walk(320); mark("Dormitory floor", "dormitory", 312);
  named("Dormitory east wall, ledge");
  walk(320); mark("Dormitory floor again", "dormitory", 312);

  // Back: the Dormitory to Sloth's arch.
  door(() => walk(0), "sleeping-gallery");
  mark("The gallery from the Dormitory", "sleeping-gallery", 256, 928);
  walk(646); wallClimb(-1, 208); mark("Over the dais, westward", "sleeping-gallery", 208);
  walk(448); machines.steps([["step-east", "from"], ["step-west", "to"]], 230); mark("The gallery's west end", "sleeping-gallery", 256);
  door(() => walk(0), "counterweight-stair-head");
  mark("Counterweight Stair head, the tower top", "counterweight-stair-head", 96, 608);
  walk(420); mark("Off the tower to the head floor", "counterweight-stair-head", 320);
  drop(318, "counterweight-stair", 312);
  mark("Down the shaft to the foot", "counterweight-stair", 312);
  walk(600); mark("Up the stone flight to the weights' landing", "counterweight-stair", 256);
  machines.steps([["step-up", "from"], ["step-over", "from"]], 384); mark("Up the clockwork to the gear brackets", "counterweight-stair", 104);
  leap(376); mark("Gear bracket 72 from the clockwork", "counterweight-stair", 72); descend(300, 312);
  walk(300); mark("Down the flight again", "counterweight-stair", 312);
  named("Counterweight wall, east face");
  walk(130); mark("Over the counterweight wall, westward", "counterweight-stair", 312);
  named("West ledge, east face");
  door(() => walk(0), "sundial-court");
  mark("Sundial Court from the stair", "sundial-court", 208, 920);
  walk(740); mark("Off the cloister wall", "sundial-court", 288);
  duels.custodianAgain = foes.custodian("custodian-court"); mark("The Custodian, up again after the rest, felled", "sundial-court", 288);
  climb(352, 300); mark("Over the sundial's plinth, westward", "sundial-court", 264);
  walk(52); mark("The arch door", "sundial-court", 288, 52);
  door(enter, "undercroft");
  mark("The Undercroft from Sloth's arch", "undercroft", 232, 756);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of CLOISTER_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, duels };
}

// The clockwork over the court with the Custodian awake below: it neither winds at a rider nor touches one.
export function cloisterMachines() {
  const out = [];
  for (const [from, ids, off] of [[[336, 264], [["step-west", "from"], ["step-east", "to"]], 780], [[772, 208], [["step-east", "from"], ["step-west", "to"]], 330]]) for (let late = 0; late < 260; late += 26) {
    const d = hubDriver(new Practice(() => {}, "sundial-court"), { soulFree: true }), foe = d.game.room.actors[0];
    d.game.player.place(...from); d.settle(); d.input(late, 0);
    let woke = false; const step = d.game.step.bind(d.game); d.game.step = (...a) => { const r = step(...a); woke ||= foe.state === "tell"; return r; };
    machineMoves(d).steps(ids, off);
    assert(!woke && d.game.player.hp === 3, `The Custodian troubles a rider ${late} ticks in`);
    out.push(d.game.tick);
  }
  return { rides: out.length, slowest: Math.max(...out) };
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
  record.gates[1] = "censer"; // the Spire's arch paid: no passage opens into an unpaid wing (4.10b, mawLatch)
  const g = new Practice(() => {}, "ring");
  g.begin(record, r => disk.write(r));
  const gate = id => buildRoom(id).doors.find(d => d.latch === "1-3");
  assert(gateBarred(g, gate("pilgrim-landing")), "In the story the Spire's gate starts barred");
  assert(!gateBarred(g, gate("counterweight-stair-head")), "The Cloister's gate is never barred");
  assert(gateBarred(g, buildRoom("undercroft").doors.find(d => d.wing === 3)), "Sloth's arch is barred until a Relic opens it");
  g.story.gates[3] = "wings"; // now the Cloister's too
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

// The Cloister's enemies (4.7c): the Custodian's tell, its landing zone and both answers to it, its
// placement; the Bell Moth's return under the alcove, clear of the main climb.
export function cloisterEnemies() {
  const out = {}, run = (id, x, feet) => { const d = hubDriver(new Practice(() => {}, id), { soulFree: true }); d.game.player.place(x, feet); return d; };
  const trace = (g, a, n, act = () => ({ move: 0 })) => {
    const log = { at: {}, hurt: null }, hp = g.player.hp;
    for (let i = 0; i < n; i++) { g.step(act(i)); log.at[a.state] ??= i; if (log.hurt === null && g.player.hp < hp) log.hurt = i; }
    return log;
  };
  // Clockwork Custodian.
  {
    const S = CUSTODIAN, room = buildRoom("sundial-court"), s = room.actorSpecs.find(a => a.kind === "custodian");
    const lo = s.patrol[0] - S.w / 2 - S.reach, hi = s.patrol[1] + S.w / 2 + S.reach;
    const clear = [...room.doors.map(x => ["door " + x.id, arrivalAt(room, x.id).x]), ["the cloister wall's climb", 768 - 6]];
    for (const [what, x] of clear) assert(x + 6 < lo || x - 6 > hi, `The Custodian's weight (${lo}–${hi}) reaches the ${what} at ${x}`);
    assert(lo > 344, "Its weight never lands on the sundial's plinth");
    const g = run("sundial-court", 470, 288).game, a = g.room.actors[0], log = trace(g, a, 200);
    assert.equal(log.at.swing - log.at.tell, S.tell, "The Custodian's whole tell comes before its swing");
    assert(log.hurt !== null && log.hurt >= log.at.swing + S.arc, "Standing where the weight lands costs a Ward");
    assert(S.slack >= 40, "The chain lies slack long enough to punish");
    // Anywhere it winds at a Vessel standing still, the weight lands on it.
    let wound = 0;
    for (let x = 380; x <= 540; x += 4) {
      const h = run("sundial-court", x, 288).game, b = h.room.actors[0]; let told = false, hit = false;
      for (let i = 0; i < 1400 && !(told && b.state === "slack"); i++) { h.step({ move: 0 }); if (b.state === "tell") told = true; if (h.player.hp < 3) hit = true; }
      if (told) { wound++; assert(hit, `The Custodian wound at a Vessel standing at ${x} and missed`); }
    }
    assert(wound > 10);
    // Both answers, from every distance it winds at: 8 ticks into the tell, step in under the arc,
    // or (from the far half of its reach) back out past it. Neither costs a Ward.
    const answers = { under: 0, out: 0 };
    for (let gap = S.inner + 10; gap <= S.reach + 6; gap += 4) for (const how of ["under", "out"]) {
      if (how === "out" && gap < S.reach / 2 + S.w / 2) continue;
      const h = new Practice(() => {}, "sundial-court"), b = h.room.actors[0];
      b.b.x = 560 - b.b.w / 2; b.face = -1; b.patrol = [560, 560]; h.player.place(560 - gap, 288);
      let told = -1;
      const to = how === "under" ? 560 - S.w / 2 - 14 : 560 - S.w / 2 - S.reach - 16;
      for (let i = 0; i < 300; i++) {
        if (b.state === "tell" && told < 0) told = i;
        const want = to - h.player.x;
        h.step({ move: told >= 0 && i >= told + 8 && b.state !== "slack" && Math.abs(want) > 2 ? Math.sign(want) : 0 });
        if (b.state === "slack") break;
      }
      assert(told >= 0, `It never wound at a Vessel ${gap} px away`);
      assert.equal(h.player.hp, 3, `Stepping ${how} from ${gap} px, 8 ticks into the tell, still costs a Ward`);
      answers[how]++;
    }
    // Dragged home along the floor, the weight strikes a Vessel standing under the arc; a jump clears it.
    for (const jump of [false, true]) {
      const h = new Practice(() => {}, "sundial-court"), b = h.room.actors[0];
      b.b.x = 560 - b.b.w / 2; b.face = -1; b.patrol = [560, 560]; h.player.place(560 - 60, 288);
      let told = -1, jumped = false;
      for (let i = 0; i < 400 && b.state !== "patrol"; i++) {
        if (b.state === "tell" && told < 0) told = i;
        const want = 560 - S.w / 2 - 14 - h.player.x, at = bellOnFloor(b), bell = at === null ? null : b.x - (S.w / 2 + at);
        const hop = jump && b.state === "rewind" && h.player.b.grounded && !jumped && bell !== null && Math.abs(bell - h.player.x) < 30;
        if (hop) jumped = true;
        h.step({ move: told >= 0 && b.state === "tell" && Math.abs(want) > 2 ? Math.sign(want) : 0, jump: hop });
      }
      assert.equal(h.player.hp, jump ? 3 : 2, jump ? "Jumping the weight as it is dragged home costs a Ward" : "Standing under the arc through the drag home costs nothing");
    }
    // The drag is warned: the chain snaps taut with a ratchet `warn` ticks before it moves. From any
    // spot under the arc, a jump started a human reaction (10 ticks) or more after that cue clears it.
    let reactions = 0;
    for (let off = 16; off <= 31; off += 3) {
      let cleared = false;
      for (let late = 10; late <= 30 && !cleared; late++) {
        const h = new Practice(() => {}, "sundial-court"), b = h.room.actors[0];
        b.b.x = 560 - b.b.w / 2; b.face = -1; b.patrol = [560, 560]; h.player.place(500, 288);
        let told = -1, cue = -1;
        for (let i = 0; i < 400 && b.state !== "patrol"; i++) {
          if (b.state === "tell" && told < 0) told = i;
          if (b.state === "slack" && b.timer === S.slack - S.warn && cue < 0) cue = i;
          const want = 560 - off - h.player.x;
          h.step({ move: told >= 0 && b.state === "tell" && Math.abs(want) > 1 ? Math.sign(want) : 0, jump: cue >= 0 && i === cue + late });
        }
        cleared = h.player.hp === 3;
      }
      assert(cleared, `Standing ${off} px from its centre, no jump 10 or more ticks after the warning clears the drag`);
      reactions++;
    }
    // Anywhere between its body and the spent bell, a Vessel that stood there through the slack
    // has at least 14 ticks from the warning to the hit; behind its back the drag never hurts.
    let warned = Infinity;
    for (let off = -30; off <= 76; off += 4) {
      if (Math.abs(off) < 14) continue;                                  // touching its body
      const h = new Practice(() => {}, "sundial-court"), b = h.room.actors[0];
      b.b.x = 560 - b.b.w / 2; b.face = -1; b.patrol = [560, 560]; h.player.place(488, 288);
      let cue = -1, hit = -1;
      for (let i = 0; i < 400 && b.state !== "patrol"; i++) {
        if (b.state === "slack" && b.timer === 1) { h.player.place(560 - off, 288); h.player.hp = 3; h.player.invul = 0; }
        if (b.state === "slack" && b.timer === S.slack - S.warn && cue < 0) cue = i;
        const hp = h.player.hp; h.step({ move: 0 }); if (cue >= 0 && hit < 0 && h.player.hp < hp) hit = i;
      }
      if (off < 0) assert.equal(hit, -1, `The drag struck a Vessel ${-off} px behind its back`);
      else if (hit >= 0) warned = Math.min(warned, hit - cue);
    }
    assert(warned >= 14, `Only ${warned} ticks from the warning to the drag's hit`);
    // Its weight never lands past a wall or off the edge of its floor.
    for (const [x, face] of [[460, -1], [640, 1], [560, -1], [560, 1]]) {
      const h = new Practice(() => {}, "sundial-court"), b = h.room.actors[0]; b.b.x = x - b.b.w / 2; b.face = face; b.patrol = [x, x];
      h.player.place(x + face * 60, 288);
      for (let i = 0; i < 200 && b.state !== "slack"; i++) { h.player.hp = 3; h.step({ move: 0 }); }
      const land = b.x + face * (S.w / 2 + b.lands);
      assert(land > 344 && land < 768, `Its weight landed at ${land.toFixed(0)}, off the court floor`);
    }
    const d = run("sundial-court", 400, 288), duel = cloisterMoves(d).custodian("custodian-court");
    assert.equal(d.game.player.hp, 3, "The Custodian's duel costs no Ward"); assert(duel.swings > 0);
    out.custodian = { tell: S.tell, slack: S.slack, warn: S.warn, reach: [lo, hi], wound, answers, reactions, warned, duel };
  }
  // The Bell Moth, returned under the alcove.
  {
    const spec = buildRoom("counterweight-stair-head").actorSpecs.find(a => a.kind === "moth");
    const g = run("counterweight-stair-head", 200, 320).game, a = g.room.actors[0], log = trace(g, a, 140);
    assert.equal(log.at.dive - log.at.tell, MOTH.tell, "The Moth's whole tell comes before its dive");
    assert(log.hurt !== null && log.hurt >= log.at.dive, "Standing on its line costs a Ward");
    const d = run("counterweight-stair-head", 200, 320), duel = spireMoves(d).moth("moth-alcove", [152, 226]);
    assert.equal(d.game.player.hp, 3, "The Moth's duel costs no Ward"); assert(duel.dodges > 0);
    // A Vessel on the main climb or at the rope walk's gate never wakes it.
    for (const [x, feet] of [[262, 352], [372, 352], [420, 320], [532, 96], [600, 96]]) {
      const q = run("counterweight-stair-head", x, feet).game;
      assert(!trace(q, q.room.actors[0], 300).at.tell, `The Moth leaves the climb alone at ${x},${feet}`);
      assert.equal(q.player.hp, 3);
    }
    // From the alcove it is in reach, but a Vessel coming down off it can still answer it.
    out.moth = { tell: MOTH.tell, bay: spec.patrol, ...duel };
  }
  return out;
}
