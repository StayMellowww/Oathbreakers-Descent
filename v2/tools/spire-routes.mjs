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
import { WEAPONS } from "../src/game/armory.js";
import { teacherMoves } from "./wrath-routes.mjs";
import { machineMoves } from "./machine-moves.mjs";
import { MOTH, SENTINEL, sentinelBox } from "../src/game/spire-actors.js";
import { arrivalAt } from "../src/game/rooms.js";
import { CLAIM } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { clearAurelia } from "./aurelia-routes.mjs";

export const SPIRE_ROOMS = ["pilgrim-landing", "bell-shaft", "bell-shaft-head", "choir-landing", "choir-archive", "spire-trial"];

// The answers the Spire's enemies teach (4.5c), on a hubDriver.
export function spireMoves(d) {
  const { input, settle } = d, p = () => d.game.player, find = id => d.game.room.actors.find(a => a.id === id);
  const close = (a, near, far) => {
    const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
    if (gap > far) return input(1, dir);
    if (gap < near) return input(1, -dir);
    if (p().b.facing !== dir) return input(1, dir);
    return input(1, 0, p().action ? {} : { command: "attack" });
  };
  // Jump the lunge as the tell ends, then strike while it is bent.
  function sentinel(id) {
    const out = { jumps: 0, start: d.game.tick };
    let idle = 0;                                      // waited out at the end of its beat: step in and draw it
    for (let i = 0; i < 4000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      const gap = Math.abs(a.x - p().x), dir = Math.sign(a.x - p().x) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "tell" && a.timer >= SENTINEL.tell - 4) { out.jumps++; input(1, 0, { jump: true }); continue; }
      if (a.state === "tell") { input(1, gap < 46 ? -dir : 0); continue; }
      if (a.state === "lunge") { input(1, 0); continue; }
      if (a.state === "recover" && a.timer < SENTINEL.recover - 14) { close(a, 22, 32); continue; }
      idle = a.state === "patrol" ? idle + 1 : 0;
      const [near, far] = idle > 240 ? [38, 44] : [52, 62];
      input(1, gap > far ? dir : gap < near ? -dir : 0);
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  // Step off the line the bell points down, then strike while it rings.
  function moth(id, lane) {
    const out = { dodges: 0, start: d.game.tick };
    let state = null, stand = p().x;
    for (let i = 0; i < 4000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "tell" && state !== "tell") { out.dodges++; stand = p().x + (p().x - lane[0] > lane[1] - p().x ? -26 : 26); }
      state = a.state;
      if (state === "tell" || state === "dive") { input(1, Math.abs(stand - p().x) < 3 ? 0 : Math.sign(stand - p().x)); continue; }
      if (state === "ring" && a.timer < MOTH.ring - 12) { close(a, 18, 28); continue; }
      const mid = (lane[0] + lane[1]) / 2;
      input(1, Math.abs(mid - p().x) < 6 ? 0 : Math.sign(mid - p().x));
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  return { sentinel, moth };
}

// Each enemy replayed (4.5c): placed clear of arrivals, the shrine, climbs and ladders; its tell in
// full before it strikes; standing still costs a Ward; its answer costs none and leaves a punish.
export function spireEnemies() {
  const out = {}, run = (id, x, feet) => { const d = hubDriver(new Practice(() => {}, id), { soulFree: true }); d.game.player.place(x, feet); return d; };
  const trace = (g, a, n, act = () => ({ move: 0 })) => {
    const log = { at: {}, ticks: {}, hurt: null }, hp = g.player.hp;
    for (let i = 0; i < n; i++) {
      g.step(act(i)); log.ticks[a.state] = (log.ticks[a.state] ?? 0) + 1; log.at[a.state] ??= i;
      if (log.hurt === null && g.player.hp < hp) log.hurt = i;
    }
    return log;
  };
  // Choir Sentinel.
  {
    const room = buildRoom("choir-landing"), s = room.actorSpecs.find(a => a.kind === "sentinel");
    const reach = SENTINEL.w / 2 + SENTINEL.step * (SENTINEL.steps + 1) + SENTINEL.reach, lo = s.patrol[0] - reach, hi = s.patrol[1] + reach;
    const clear = [...room.doors.map(x => ["door " + x.id, arrivalAt(room, x.id).x]), ["shrine", room.rest.x], ["ladder", 348], ["archive drop", 640]];
    for (const [what, x] of clear) assert(x + 4 < lo || x - 4 > hi, `The Sentinel's reach (${lo}–${hi}) covers the ${what} at ${x}`);
    { const e = buildRoom("pilgrim-landing").actorSpecs.find(a => a.kind === "sentinel"), blade = reach;
      assert(e.patrol[0] - blade > 60 && e.patrol[1] + blade < 360, "The pilgrim floor's Sentinel keeps off the arch door and the steps"); }
    assert(SENTINEL.sense <= reach + 4, "The Sentinel never swings at a Vessel its blade cannot reach");
    const g = run("choir-landing", 432, 272).game, a = g.room.actors[0], log = trace(g, a, 90);
    assert(log.at.lunge - log.at.tell === SENTINEL.tell, "The Sentinel's whole tell comes before its lunge");
    assert(log.hurt !== null && log.hurt > log.at.lunge, "Standing in front of the Sentinel costs a Ward");
    assert(log.ticks.recover >= 40, "The Sentinel stays bent long enough to punish");
    assert(sentinelBox({ ...a, state: "patrol", b: a.b, feet: a.feet }).h > 43.25 && SENTINEL.low < 43.25 - 8, "Upright it cannot be jumped; bent it can be vaulted");
    const d = run("choir-landing", 400, 272), duel = spireMoves(d).sentinel("sentinel-slab");
    assert.equal(d.game.player.hp, 3, "The Sentinel's duel costs no Ward"); assert(duel.jumps > 0);
    // Vaults: begun on any tick of the punish or of its standing up, a jump from 32-40 px lands clean
    // behind it. From nearer a jump can meet the bent body side on; nothing above that body is struck.
    let vaults = 0;
    for (let start = 1; start <= SENTINEL.recover + SENTINEL.rise - 2; start++) for (const gap of [20, 26, 32, 36, 40]) {
      const v = run("choir-landing", 432, 272).game, s2 = v.room.actors[0], since = () => (s2.state === "rise" ? SENTINEL.recover : 0) + s2.timer;
      for (let i = 0; i < 200 && !((s2.state === "recover" || s2.state === "rise") && since() >= start); i++) v.step({ move: 0 });
      v.player.place(s2.x - gap, 272); v.player.hp = 3; v.player.invul = 0;
      let feet = 0;
      v.step({ move: 1, jump: true });
      for (let i = 0; i < 70 && !v.player.b.grounded && v.player.hp === 3; i++) { v.step({ move: v.player.x < s2.x + 30 ? 1 : 0 }); feet = 272 - v.player.feet; }
      if (v.player.hp < 3) assert(gap < 32 && feet < SENTINEL.low, `A vault from ${gap} px at tick ${start} of the punish is struck ${feet.toFixed(0)} px up`);
      else if (gap >= 32) { assert(v.player.x > s2.x, `A vault from ${gap} px at tick ${start} does not cross`); vaults++; }
    }
    assert.equal(vaults, 3 * (SENTINEL.recover + SENTINEL.rise - 2));
    // At the end of its beat it never swings at what it cannot reach.
    {
      const w = run("choir-landing", 360, 272).game, s3 = w.room.actors[0]; let swings = 0, hits = 0, was = "", hp = w.player.hp;
      for (let i = 0; i < 2000; i++) { w.player.hp = 3; w.step({ move: 0 }); if (s3.state === "lunge" && was !== "lunge") swings++; if (w.player.hp < 3) hits++; was = s3.state; }
      assert(swings <= hits + 2, `${swings} lunges for ${hits} hits at the west end of its beat`); void hp;
    }
    // The way round: the archive loop lands east of it without waking it.
    const e = run("choir-landing", 660, 272).game, b = e.room.actors[0], l2 = trace(e, b, 400);
    assert(!l2.at.tell, "The archive's drop lands clear of the Sentinel");
    out.sentinel = { tell: SENTINEL.tell, recover: SENTINEL.recover, reach: [lo, hi], vaults, ...duel };
  }
  // Bell Moth.
  {
    const spec = buildRoom("bell-shaft-head").actorSpecs[0];
    const g = run("bell-shaft-head", 200, 320).game, a = g.room.actors[0], log = trace(g, a, 140);
    assert(log.at.dive - log.at.tell === MOTH.tell, "The Moth's whole tell comes before its dive");
    assert(log.hurt !== null && log.hurt >= log.at.dive, "Standing on its line costs a Ward");
    assert(MOTH.ring >= 40, "The Moth rings long enough to punish");
    const d = run("bell-shaft-head", 200, 320), duel = spireMoves(d).moth("moth-bay", [152, 226]);
    assert.equal(d.game.player.hp, 3, "The Moth's duel costs no Ward"); assert(duel.dodges > 0);
    // Having rung, it never flies home through a Vessel that stands still beside it.
    let homes = 0;
    for (let x = 152; x <= 222; x += 5) for (const off of [-30, -24, -18, 18, 24, 30]) {
      const h = run("bell-shaft-head", x, 320).game, m = h.room.actors[0];
      for (let i = 0; i < 200 && m.state !== "ring"; i++) h.step({ move: 0 });
      const sx = m.x + off; if (m.state !== "ring" || sx < 12 || sx > 232) continue;
      h.player.place(sx, 320); h.player.hp = 3; h.player.invul = 0;
      for (let i = 0; i < 260 && m.state !== "hover"; i++) h.step({ move: 0 });
      assert(h.player.hp === 3 && m.state === "hover", `The Moth, home from ${m.x | 0}, struck a Vessel standing at ${sx | 0}`); homes++;
    }
    assert(homes > 40);
    // Drawn under the bay ledge by a jump (critic round 2), it still finds its way home.
    let ledge = 0;
    for (let x = 12; x <= 56; x += 4) for (let at = 20; at <= 44; at += 2) for (const to of [200, 100, 24]) {
      const h = run("bell-shaft-head", x, 320).game, m = h.room.actors[0]; let told = 0;
      for (let i = 0; i < 700; i++) {
        if (m.state === "tell" && !told) told = i;
        h.player.hp = 3;
        h.step({ move: told && i > told + 18 && Math.abs(to - h.player.x) > 2 ? Math.sign(to - h.player.x) : 0, jump: i === at });
        if (told && m.state === "hover") break;
      }
      if (!told) continue;                                                // out of its sight: nothing to come home from
      assert(m.state === "hover", `The Moth never got home from ${m.x.toFixed(0)},${m.feet.toFixed(0)} (jump at ${x}, tick ${at}, then to ${to})`);
      ledge++;
    }
    assert(ledge > 150, `Only ${ledge} dives were drawn under the ledge`);
    // A Vessel on the main climb never wakes it: the opening's brackets, the east floor, the pier.
    for (const [x, feet] of [[262, 352], [372, 352], [420, 320], [560, 96]]) {
      const q = run("bell-shaft-head", x, feet).game;
      assert(!trace(q, q.room.actors[0], 300).at.tell, `The Moth leaves the climb alone at ${x},${feet}`);
      assert.equal(q.player.hp, 3);
    }
    out.moth = { tell: MOTH.tell, ring: MOTH.ring, bay: spec.patrol, homes: homes + ledge, ...duel };
  }
  return out;
}

// A down-slash bounces off a bell, on its crown or its flank, with every weapon and at any point of its swing; an
// ordinary cut or a cast beside one does nothing to it.
export function spireMachines() {
  let bounced = 0;
  for (const w of WEAPONS.keys()) for (const wait of [0, 40, 80, 120, 160, 200]) for (const [dx, dy] of [[0, -14], [21, 16]]) {
    const g = new Practice(() => {}, "pilgrim-landing"), p = g.player, k = g.room.decks[0];
    p.place(670, 256); p.state.slots = [w, w ? 0 : 1]; p.state.active = 0;
    for (let i = 0; i < wait; i++) g.step({ move: 0 });
    p.place(k.x + k.w / 2 + dx, k.y + dy); p.b.grounded = false; p.b.vy = 1; p.action = null;
    let up = false; g.step({ move: 0, down: true, command: "attack" });
    for (let i = 0; i < 14 && !up; i++) { g.step({ move: 0, down: true }); up = p.b.vy < -1; }
    assert(up, `Weapon ${w} gives no bounce off a bell at ${dx},${dy}, ${wait} ticks in`); bounced++;
    p.place(k.x - 10, 320); for (let i = 0; i < 60; i++) g.step({ move: 0, command: i === 5 ? "attack" : undefined, up: true });
  }
  return { bounced };
}

// `game`: a story run standing at Pride's paid arch (pride-routes.mjs); it stops when the claim has
// brought it to the Great Door and Aurelia's lock is broken.
export function spireRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "choir-gallery"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d), foes = spireMoves(d), duels = {};
  const machines = machineMoves(d), { descend } = d;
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
  if (!story) {
    mark("Choir Gallery floor", "choir-gallery", 288);
    walk(104); wallClimb(1, 160); mark("Pride's tier by wall jumps", "choir-gallery", 160);
  }
  walk(164); mark("Pride's arch", "choir-gallery", 160, 164);
  door(enter, "pilgrim-landing");
  mark("Pilgrim Landing, the arch door", "pilgrim-landing", 288, 52);
  duels.sentinelFloor = foes.sentinel("sentinel-floor"); mark("The pilgrim floor's Sentinel felled", "pilgrim-landing", 288);
  walk(440); mark("The landing, walked up the pilgrim steps", "pilgrim-landing", 256);
  named("Pilgrims' buttress, west face");
  walk(670); mark("The landing east of the buttress", "pilgrim-landing", 256);
  machines.bells(["bell-west", "bell-east"], 850); mark("Over the fallen span on the bells", "pilgrim-landing", 256);
  descend(760, 320); named("The fallen span, west face"); descend(760, 320); named("The fallen span, east face");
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
  duels.moth = foes.moth("moth-bay", [152, 226]); mark("The Bell Moth felled", "bell-shaft-head", 320);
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
  duels.mothArchive = foes.moth("moth-archive", [468, 524]); mark("The archive's Moth felled", "choir-archive", 272); walk(496);
  walk(620); mark("Archive floor east, walked down", "choir-archive", 320, 620);
  drop(680, "choir-landing", 272);
  mark("Choir Landing from the archive", "choir-landing", 272);
  // From the archive's drop, back west to the Sentinel's beat: jump its lunge, strike it bent.
  duels.sentinel = foes.sentinel("sentinel-slab"); mark("The Choir Sentinel felled", "choir-landing", 272);
  door(() => walk(958), "spire-trial");
  mark("The Gilded Spire", "spire-trial", 312, 56);
  duels.aurelia = clearAurelia(d.game);
  // The claim (4.5e): the Vessel held still, then the Great Door, where her lock breaks.
  const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
  until(() => d.game.claim, 400);
  const claimX = p().x;
  until(() => { assert(room().id !== "spire-trial" || p().x === claimX, "Held still through the claim"); return room().id === "door-hall" && d.game.lockBreak; }, CLAIM.ticks + 120);
  assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 1, "At the Great Door, Aurelia's lock breaks");
  until(() => !d.game.lockBreak, 200);
  if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
  // Back in the belfry she kneels spent, and the complete traversal still proves every climb and drop.
  d.game.travel({ to: "spire-trial", door: 1 });
  settle();
  const spent = room().actors.find(a => a.kind === "aurelia");
  assert(spent?.spent && spent.cold && !spent.alive, "Back in the belfry, Aurelia kneels spent");
  walk(140); settle();
  named("Belfry west wall, low corbel");
  walk(140); mark("Belfry floor", "spire-trial", 312);
  named("Belfry east wall, low corbel");
  walk(500); mark("Belfry floor again", "spire-trial", 312);
  for (const side of ["east", "west"]) {
    for (const tier of ["low", "middle", "high"]) named(`Belfry ${side} wall, ${tier} corbel`);
    walk(side === "west" ? 140 : 500); mark(`Down from the ${side} high corbel`, "spire-trial", 312);
  }

  // Back: the belfry to Pride's arch.
  door(() => walk(0), "choir-landing");
  mark("Choir Landing from the belfry", "choir-landing", 272, 928);
  door(() => walk(0), "bell-shaft-head");
  mark("Bell Shaft head, the pier top", "bell-shaft-head", 96, 608);
  walk(470); mark("Off the pier to the head floor", "bell-shaft-head", 320);
  drop(312, "bell-shaft", 312);
  mark("Down the shaft to the foot", "bell-shaft", 312);
  // The bell ladder, a second way up the shaft, and back down to the floor.
  walk(540); leap(572); mark("The ringers' low step", "bell-shaft", 280); leap(602); mark("The ringers' step", "bell-shaft", 256);
  machines.bells(["bell-1", "bell-2", "bell-3", "bell-4"], 384); mark("Up the bell ladder to the brackets", "bell-shaft", 104);
  leap(376); mark("Bracket 72 from the bells", "bell-shaft", 72);
  descend(320, 312);
  named("Bell wall, east face");
  door(() => walk(0), "pilgrim-landing");
  mark("Pilgrim Landing from the Bell Shaft", "pilgrim-landing", 256, 920);
  walk(848); machines.bells(["bell-east", "bell-west"], 668); mark("Back over the fallen span", "pilgrim-landing", 256);
  named("Pilgrims' buttress, east face");
  walk(560); mark("The landing west of the buttress", "pilgrim-landing", 256);
  walk(348); duels.sentinelAgain = foes.sentinel("sentinel-floor"); mark("Its Sentinel, up again after the rest, felled", "pilgrim-landing", 288);
  walk(52); mark("Pilgrim floor, walked down", "pilgrim-landing", 288, 52);
  door(enter, "choir-gallery");
  mark("Choir Gallery from Pride's arch", "choir-gallery", 160, 164);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of SPIRE_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, duels };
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
