// The Lust wing route (Milestone 4.9b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from the East Walk's Lust arch along the Votive Aisle (and over it, by its
// candle-wheels), down the Candle Tiers (both the head's flights and the foot's long one), up the wax buttress and
// down the cleft behind it to the grotto and the Votive Niche, to the Pyre Altar (resting at its
// shrine), through its trough to the Heart-Forge and up both its walls, then all the way back up and
// out to the arch. Every rise beyond a base jump is a wall climb from the room's `climbs` sidecar
// (rooms.js), and every named climb is used. The Wax Penitent and the Censer Moth (4.9c) are felled on
// the way in, and the Penitent again on the way out, after the rest.
import { ignisBot, ignisOf } from "./ignis-routes.mjs";
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { CLAIM, gateBarred } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { newCampaign } from "../src/engine/storage.js";
import { CENSER_MOTH, PENITENT, armBox, censerStation, handBox, sweepAt } from "../src/game/sanctum-actors.js";
import { drawCenserMoth, drawPenitent } from "../src/game/sanctum-actors-art.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const SANCTUM_ROOMS = ["votive-aisle", "candle-tiers", "candle-tiers-foot", "votive-niche", "pyre-altar", "heart-forge"];

// The answers the Sanctum's enemies teach (4.9c), on a hubDriver.
export function sanctumMoves(d) {
  const { input, settle } = d, p = () => d.game.player, find = id => d.game.room.actors.find(a => a.id === id);
  // Walk up quietly and strike; step back out of the place the blow was heard; strike again while the
  // hand is stuck, then get clear before it is up.
  function penitent(id) {
    const out = { blows: 0, strikes: 0, start: d.game.tick };
    let was = null;
    for (let i = 0; i < 6000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "slam" && was !== "slam") out.blows++;
      was = a.state;
      const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "hear" || a.state === "tell" || a.state === "slam") { input(1, p().action ? 0 : gap < PENITENT.w / 2 + (a.aim ?? 40) + 26 ? -dir : 0); continue; }
      const open = (a.state === "recover" && a.timer < PENITENT.recover - 16) || ((a.state === "patrol" || a.state === "seek") && !a.cool);
      if (!open) { input(1, gap < 44 ? -dir : 0); continue; }
      if (gap > 32) input(1, dir); else if (gap < 22) input(1, -dir);
      else if (p().b.facing !== dir) input(1, dir); else { if (!p().action) out.strikes++; input(1, 0, p().action ? {} : { command: "attack" }); }
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  // Stand on the platform, jump the censer as it comes, strike while the weight has the Moth down.
  function moth(id, stand) {
    const out = { sweeps: 0, start: d.game.tick };
    let was = null;
    for (let i = 0; i < 6000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "swing" && was !== "swing") out.sweeps++;
      was = a.state;
      const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "haul" && a.timer === CENSER_MOTH.tell - 4) { input(1, 0, { jump: true }); continue; }
      if (a.state === "spent" && a.timer < CENSER_MOTH.spent - 12) {
        if (gap > 30 && p().x + dir * 4 > 484 && p().x + dir * 4 < 540) input(1, dir);
        else if (p().b.facing !== dir) input(1, dir); else input(1, 0, p().action ? {} : { command: "attack" });
        continue;
      }
      input(1, a.state !== "hover" || Math.abs(stand - p().x) < 3 ? 0 : Math.sign(stand - p().x));
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  return { penitent, moth };
}

// Given a story's game, the route ends with her claim (4.9e), before the Great Door.
export function sanctumRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "east-walk"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, descend, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [], wards = p().hp, foes = sanctumMoves(d), duels = {};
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
    // With the Wings worn (the story run) a held climb sails over a narrow top: steer back onto it.
    if (story) {
      const on = c.x + c.side * 16; input(1, c.side, { jump: true });
      for (let i = 0; i < 600 && !(p().b.grounded && Math.abs(p().feet - c.to) < 1e-6); i++) {
        const b = p().b, below = p().feet > c.to, kick = !b.grounded && below && b.vy > -0.5 && room().map.wallAt(b, c.side);
        input(1, below ? c.side : Math.abs(on - p().x) < 3 ? 0 : Math.sign(on - p().x), kick || (b.grounded && below) ? { jump: true } : {});
      }
      settle();
    } else wallClimb(c.side, c.to);
    mark(name, room().id, c.to);
    used.push({ room: room().id, name, kicks: d.wallJumps - kicks });
  }

  // Out: down to the arch on the East Walk's bridge, and in.
  settle(); if (!story) descend(300, 288); walk(476); mark("Lust's arch", "east-walk", 288, 476);
  door(enter, "votive-aisle");
  mark("Votive Aisle, the arch door", "votive-aisle", 256, 52);
  walk(240); mark("Down the aisle's stair, walked", "votive-aisle", 296, 240);
  walk(400); duels.penitent = foes.penitent("penitent-aisle"); mark("The Wax Penitent felled", "votive-aisle", 296);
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
  duels.moth = foes.moth("moth-tiers", 512); mark("The Censer Moth felled", "candle-tiers", 176); walk(512);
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
  walk(490); mark("The carved saint, at the niche's grille end", "votive-niche", 272, 490);
  walk(196); input(20); door(enter, "candle-tiers-foot");
  mark("Back in the grotto", "candle-tiers-foot", 312, 244);
  named("Wax buttress, west face");
  walk(600);
  door(() => walk(638), "pyre-altar");
  mark("The Pyre Altar", "pyre-altar", 264, 32);
  walk(120); assert.equal(p().hp, wards, "A Ward was lost before the rest could heal it"); rest(); mark("Rested at the shrine", "pyre-altar", 264, 120);
  walk(380); mark("Up onto the altar's dais, walked", "pyre-altar", 248, 380);
  walk(560); mark("Down off it", "pyre-altar", 264, 560);
  walk(620); mark("In the trough", "pyre-altar", 280, 620);
  climb(640, 680); mark("Out of it, east", "pyre-altar", 264, 680);
  walk(900); mark("Down to the trial's door, walked", "pyre-altar", 304, 900);
  walk(916); door(enter, "heart-forge");
  mark("The Heart-Forge", "heart-forge", 312, 56);
  // Ignis (4.9d): crossing into the hall seals it. The proof's bot (tools/ignis-routes.mjs) fights her to
  // her fall without a Ward lost, and the door opens again.
  {
    const boss = ignisOf(d.game), bot = ignisBot(d.game), from = d.game.tick;
    for (let i = 0; i < 16000 && boss.state !== "defeated"; i++) { input(1, 0, boss.state === "dormant" ? { move: 1 } : bot()); assert.equal(p().hp, wards, "A Ward was lost to Ignis"); }
    assert.equal(boss.state, "defeated", "The route must bring Ignis down");
    assert(!room().sealed, "Her fall opens the door");
    duels.ignis = { ticks: d.game.tick - from, moves: boss.moves.length, rung: boss.rung, kept: boss.kept };
    // Her claim (4.9e): the Vessel held still, then the Great Door, where her lock breaks. Back in the
    // hall she kneels spent, and the room is walked as before.
    const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
    // Her claim refills the Wards, so every tick before it begins is checked too.
    until(() => { assert(d.game.claim || p().hp === wards, "A Ward was lost between her fall and her claim"); return d.game.claim; }, 400);
    const claimX = p().x;
    until(() => { assert(room().id !== "heart-forge" || p().x === claimX, "Held still through the claim"); return room().id === "door-hall" && d.game.lockBreak; }, CLAIM.ticks + 120);
    assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 6, "At the Great Door, Ignis's lock breaks");
    until(() => !d.game.lockBreak, 200);
    if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
    d.game.travel({ to: "heart-forge", door: 1 });
    settle();
    const spent = ignisOf(d.game);
    assert(spent?.spent && spent.cold && !spent.alive && !room().sealed, "Back in the hall, Ignis kneels spent");
    mark("The Heart-Forge, Ignis spent", "heart-forge", 312, 56);
  }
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
  walk(700); duels.penitentAgain = foes.penitent("penitent-aisle"); mark("The Wax Penitent felled again, after the rest", "votive-aisle", 296);
  walk(680); mark("Down the wax steps", "votive-aisle", 296, 680);
  walk(52); mark("Up the aisle's stair, walked", "votive-aisle", 256, 52);
  door(enter, "east-walk");
  mark("The East Walk from Lust's arch", "east-walk", 288, 476);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of SANCTUM_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of SANCTUM_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, headroom, duels };
}

// Fights that never watch the enemy: `hop` jumps whenever it lands and cuts whenever it can, closing to
// 24 px; `mash` stands close and cuts; `pogo` jumps at it and only ever strikes down. What each costs, and how often it had to face the blow.
function mindless(g, kind, live, ticks = 2400) {
  const a = g.room.actors[0], out = { blows: 0, hurt: 0, won: false, ticks: 0 };
  let was = null;
  for (let i = 0; i < ticks && a.alive; i++) {
    const hp = g.player.hp, dx = a.x - g.player.x, dir = Math.sign(dx) || 1, b = g.player.b;
    if (kind === "pogo") g.step(b.grounded ? { move: Math.abs(dx) > 2 ? dir : 0, jump: i % 2 === 0 } : { move: Math.abs(dx) > 2 ? dir : 0, down: true, command: b.vy > 0 && !g.player.action ? "attack" : undefined });
    else g.step({ move: Math.abs(dx) > 24 ? dir : b.facing !== dir ? dir : 0, jump: kind === "hop" && b.grounded, command: g.player.action ? null : "attack" });
    if (g.player.hp < hp) { out.hurt++; g.player.hp = 3; }
    if (a.state === live && was !== live) out.blows++;
    was = a.state; out.ticks = i;
  }
  return { ...out, won: !a.alive };
}

// The Sanctum's enemies (4.9c): each whole tell before its blow, every answer it teaches, what each
// can reach, what the Penitent can and cannot hear, and a duel that costs no Ward.
export function sanctumEnemies() {
  const out = {}, run = (id, x, feet) => { const g = new Practice(() => {}, id); g.player.place(x, feet); return g; };
  // Wax Penitent.
  {
    const S = PENITENT, room = buildRoom("votive-aisle"), spec = room.actorSpecs.find(a => a.kind === "penitent"), [p0, p1] = spec.patrol;
    const lo = p0 - S.w / 2 - S.reach - S.over, hi = p1 + S.w / 2 + S.reach + S.over;
    for (const [what, x] of [...room.doors.map(t => ["door " + t.id, arrivalAt(room, t.id).x]), ["the aisle stair's foot", 216], ["the last wheel's drop", 376], ["the first wax step", 692]]) assert(x + 4 < lo || x - 4 > hi, `The Penitent's arm (${lo}-${hi}) reaches ${what} at ${x}`);
    const stage = (gap, face = -1, at = 530) => { const g = run("votive-aisle", at + face * (S.w / 2 + gap), 296), a = g.room.actors[0]; a.b.x = at - S.w / 2; a.face = face; g.player.b.facing = -face; return { g, a }; };
    // A blow heard anywhere in its reach, before it or behind it: the whole tell, then the arm lands on
    // the place. Standing there costs a Ward; stepping back out 14 ticks into the tell, or jumping
    // 6 to 14 ticks before it falls, does not. (Later, the falling hand meets the jump.)
    let blows = 0, steps = 0, jumps = 0;
    const play = (gap, face, turned, act) => {
      const { g, a } = stage(gap, face), log = { hear: -1, tell: -1, slam: -1, hurt: -1 }; if (turned) a.face = -face;
      for (let i = 0; i < 160 && a.state !== "recover"; i++) { const hp = g.player.hp; g.step(act?.(i, log, a, g) ?? { move: 0, command: i === 1 ? "attack" : null }); for (const k of ["hear", "tell", "slam"]) if (a.state === k && log[k] < 0) log[k] = i; if (g.player.hp < hp && log.hurt < 0) log.hurt = i; }
      return { g, a, log };
    };
    for (const face of [-1, 1]) for (const turned of [false, true]) for (let gap = 16; gap <= 56; gap += 4) {
      const at = `${gap} px ${turned ? "behind" : "before"} it, facing ${face}`, { log } = play(gap, face, turned);
      assert(log.tell - log.hear === S.hear && log.slam - log.tell === S.tell, `The Penitent's whole tell comes before its blow (${at})`);
      assert(log.hurt > log.slam, `The arm missed a Vessel that stood where it struck (${at})`); blows++;
      assert(play(gap, face, turned, (i, l) => ({ move: l.tell >= 0 && i >= l.tell + 14 ? face : 0, command: i === 1 ? "attack" : null })).log.hurt < 0, `Stepping back out costs a Ward (${at})`); steps++;
      for (const early of [14, 10, 6]) { assert(play(gap, face, turned, (i, l) => ({ move: 0, jump: l.tell >= 0 && i === l.tell + S.tell - early, command: i === 1 ? "attack" : null })).log.hurt < 0, `Jumping the arm ${early} ticks before it falls costs a Ward (${at})`); jumps++; }
    }
    // It is blind. Walking about near it is never heard; a landing and a dash are.
    for (const face of [-1, 1]) { const { g, a } = stage(60, face); for (let i = 0; i < 70; i++) { a.b.x = 530 - S.w / 2; g.step({ move: i < 30 ? face : -face }); assert(a.state === "patrol" && a.heard === undefined, "The Penitent heard a step"); } }
    for (const [what, act] of [["landing", i => ({ move: 0, jump: i === 2 })], ["dash", i => ({ move: 0, command: i === 2 ? "dash" : null })]]) { const { g, a } = stage(50); g.player.b.facing = -1; let heard = false; for (let i = 0; i < 90; i++) { g.step(act(i)); heard ||= a.state === "hear" || a.state === "seek"; } assert(heard, `The Penitent never heard a ${what}`); }
    // Nothing on the candle-wheels over its head is heard.
    for (const x of [430, 510, 610]) { const w = x === 510 || x === 430 ? (x === 430 ? 208 : 216) : 208, g = run("votive-aisle", x, w), a = g.room.actors[0]; for (let i = 0; i < 200; i++) { g.step({ move: 0, command: i % 40 === 5 ? "attack" : null }); assert(a.heard === undefined, `The Penitent heard a Vessel on the wheel at ${x}`); } }
    // A new sound early in the tell moves the blow; one in its last ticks does not.
    for (const [late, moves] of [[8, true], [S.tell - 10, false]]) { const { g, a } = stage(46); let first = null, t = -1; for (let i = 0; i < 120 && a.state !== "slam"; i++) { if (a.state === "tell" && t < 0) { t = i; first = a.aim; } g.player.hp = 3; if (t >= 0 && i === t + late - 1) { g.player.place(a.x - S.w / 2 - 24, 296); g.player.b.facing = 1; } g.step({ move: 0, command: i === 1 || t >= 0 && i === t + late ? "attack" : null }); } assert.equal(Math.abs(a.aim - first) > 8, moves, `A sound ${late} ticks into the tell ${moves ? "moves" : "does not move"} the blow`); }
    // Off its reach it goes to the sound, and never leaves its beat.
    { const { g, a } = stage(90, -1, 590); let sought = false; for (let i = 0; i < 160; i++) { g.player.hp = 3; g.step({ move: 0, command: i === 1 ? "attack" : null }); sought ||= a.state === "seek"; } assert(sought && a.x < 560, "It goes to a sound it cannot reach"); }
    for (const dir of [1, -1]) { const { g, a } = stage(40, dir); for (let i = 0; i < 1500; i++) { g.player.hp = 3; if (Math.abs(g.player.x - a.x) > 110) g.player.place(a.x + dir * 70, 296); g.step({ move: Math.sin(i * 0.03) > 0 ? 1 : -1, command: i % 70 === 0 ? "attack" : null }); if (g.room.id !== "votive-aisle") break; assert(a.x >= p0 - 2 && a.x <= p1 + 2, `The Penitent left its beat at ${a.x}`); const b = armBox(a); if (b) assert(b.x >= lo - 2 && b.x + b.w <= hi + 2, "Its arm stays over its floor"); } }
    // Its waxed hood turns a pogo, which it hears; with its hand stuck a pogo bites.
    for (const open of [false, true]) { const { g, a } = stage(30); g.step({ move: 0 }); if (open) { a.state = "recover"; a.timer = 2; a.aim = 20; } g.player.place(a.x, a.box.y - 20); g.player.b.grounded = false; for (let i = 0; i < 24; i++) g.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); assert.equal(a.hp < S.hp, open, open ? "With its hand stuck a pogo bites" : "The wax turns a pogo"); }
    // Pogos alone never win it in one exchange.
    let pogoed = Infinity;
    for (const gap of [16, 30, 50]) { const { g, a } = stage(gap); let n = 0, was = null; for (let i = 0; i < 2000 && a.alive; i++) { const b = g.player.b, to = Math.abs(a.x - g.player.x) > 2 ? Math.sign(a.x - g.player.x) : 0; g.player.hp = 3; g.step(b.grounded ? { move: to, jump: i % 2 === 0 } : { move: to, down: true, command: b.vy > 0 && !g.player.action ? "attack" : undefined }); if (a.state === "slam" && was !== "slam") n++; was = a.state; } assert(a.alive || n >= 2, `Pogos alone from ${gap} px fell the Penitent in ${n} blow(s)`); if (!a.alive) pogoed = Math.min(pogoed, n); }
    // Noise costs: no fight that never goes quiet is won in one exchange without a Ward lost, and few are won free at all.
    const loud = { runs: 0, free: 0, quick: 0 };
    for (const kind of ["hop", "mash", "pogo"]) for (const face of [-1, 1]) for (const turned of [false, true]) for (let gap = 16; gap <= 52; gap += 4) { const { g, a } = stage(gap, face); if (turned) a.face = -face; const r = mindless(g, kind, "slam"); loud.runs++; if (r.won && !r.hurt) loud.free++; if (r.won && !r.hurt && r.blows < 2) loud.quick++; }
    assert.equal(loud.quick, 0, `A fight that never goes quiet beats the Penitent in one exchange, ${loud.quick} of ${loud.runs}`);
    assert(loud.free <= loud.runs * 0.1, `A fight that never goes quiet costs no Ward in ${loud.free} of ${loud.runs}`);
    // The grab is only for a blow on its hood: a quiet vault over it, begun as the arm goes up, is clear.
    let vaults = 0;
    for (const gap of [18, 30]) for (const when of [2, 8, 14, 18]) { const { g, a } = stage(gap); let from = 0; for (let i = 0; i < 160 && a.state !== "recover"; i++) { const go = from > 0 || a.state === "tell" && a.timer >= when; if (go && !from) from = i; g.step({ move: go ? 1 : 0, jump: go && i === from, command: i === 1 ? "attack" : null }); } assert.equal(g.player.hp, 3, `Vaulting it from ${gap} px at tell ${when} costs a Ward`); vaults++; }
    // Once it has heard, its wax turns a cut, which hurries the arm but always leaves the last 16 ticks.
    for (const gap of [18, 26]) { const { g, a } = stage(gap); let hp0 = null, at = -1, live = -1; for (let i = 0; i < 120 && a.state !== "recover"; i++) { const cut = a.state === "tell" && a.timer === 8 && at < 0; if (cut) { g.player.place(a.x - S.w / 2 - gap, 296); g.player.b.facing = 1; } g.step({ move: at >= 0 && !g.player.action ? -1 : 0, command: i === 1 || cut ? "attack" : null }); if (a.state === "tell" && hp0 === null) hp0 = a.hp; if (a.ward === 9 && at < 0) at = i; if (a.state === "slam" && live < 0) live = i; } assert(at >= 0 && a.hp === hp0, "Its set wax turns a cut"); assert(live - at >= S.hurried - 1 && live - at <= S.hurried + 1, `A turned cut leaves ${live - at} ticks`); const late = g.player.hp; assert.equal(late, 3, `Stepping out once the cut that hurried the arm is done costs a Ward (from ${gap} px)`); }
    // Its body hurts to touch; bent over its hand it is low enough to vault; stuck at the end of its beat it waits, turned to the sound.
    { const { g, a } = stage(6); g.player.place(a.x, 296); g.step({ move: 0 }); assert.equal(g.player.hp, 2, "Its body hurts to touch"); }
    { const { g, a } = stage(30); for (let i = 0; i < 120; i++) { g.player.invul = 2; g.step({ move: 0, command: i === 1 ? "attack" : null }); if (a.state === "slam" || a.state === "recover") assert.equal(a.box.h, S.low, "Bent over its hand it is low"); if (a.state === "tell") assert.equal(a.box.h, S.h); } }
    for (const [at, from, way] of [[p0 + 2, p0 - 75, -1], [p1 - 2, p1 + 78, 1]]) { const g = run("votive-aisle", from, 296), a = g.room.actors[0]; a.b.x = at - S.w / 2; a.face = way; g.player.b.facing = -way; let turns = 0, f = a.face; for (let i = 0; i < 240; i++) { g.step({ move: 0, command: i % 40 === 1 ? "attack" : null }); if (a.face !== f) { turns++; f = a.face; } } assert(turns === 0, `At the end of its beat it turned ${turns} times from a sound`); }
    const duel = {};
    for (const [from, x] of [["west", 400], ["east", 680]]) { const d = hubDriver(run("votive-aisle", x, 296), { soulFree: true }); duel[from] = sanctumMoves(d).penitent("penitent-aisle"); assert.equal(d.game.player.hp, 3, `The Penitent's duel from the ${from} costs no Ward`); assert(duel[from].blows > 0); }
    out.penitent = { tell: S.hear + S.tell, recover: S.recover, reach: [lo, hi], blows, steps, jumps, vaults, pogoed, loud, duel };
  }
  // Censer Moth.
  {
    const K = CENSER_MOTH, [lo, hi] = buildRoom("candle-tiers").actorSpecs.find(a => a.kind === "censer-moth").patrol, map = buildRoom("candle-tiers").map;
    const play = (x, feet, act, n = 400) => {
      const g = run("candle-tiers", x, feet), a = g.room.actors[0], log = { told: -1, live: -1, hurt: -1, way: 0 };
      for (let i = 0; i < n && a.state !== "spent"; i++) { if (a.state === "haul" && log.told < 0) log.told = i; if (a.state === "swing" && log.live < 0) log.live = i; const hp = g.player.hp; g.step(act?.(i, log, a) ?? { move: 0 }); if (g.player.hp < hp && log.hurt < 0) log.hurt = i; }
      return { g, a, log };
    };
    let woke = 0, answers = 0;
    for (let x = 480; x <= 544; x += 2) {
      const { a, log } = play(x, 176);
      assert(log.told >= 0, `The Censer Moth never wakes for a Vessel at ${x}`); woke++;
      assert.equal(log.live - log.told, K.tell, "The Moth's whole tell comes before its sweep");
      assert(log.hurt >= log.live, `The censer missed a Vessel standing at ${x}`);
      // A jump begun from 10 ticks before the sweep to 4 ticks into it clears it, and its landing too.
      for (const late of [-10, -6, -2, 2, 4]) { const q = play(x, 176, (i, l) => ({ move: 0, jump: l.told >= 0 && i === l.told + K.tell + late })); for (let i = 0; i < 60; i++) q.g.step({ move: 0 }); assert.equal(q.g.player.hp, 3, `Jumping the censer at ${x}, ${late} ticks from the sweep, costs a Ward`); answers++; }
      // Its body and its censer stay clear of stone all the way.
      const s = a.station; for (let i = 0; i <= 60; i++) { const [u, v] = sweepAt(i / 60), q = { x: s.x + s.way * u, y: s.y + v }; for (const t of map.query(q.x - 6, q.y - 6, 12, 12)) assert(!(q.x - 6 < t.x + t.w && q.x + 6 > t.x && q.y - 6 < t.y + t.h && q.y + 6 > t.y), `The censer passes through stone at ${q.x | 0},${q.y | 0}`); }
    }
    // It wakes for nobody on the way through: the flights, the landings, the gallery, the high bracket.
    for (const [x, feet] of [[340, 176], [386, 208], [440, 208], [470, 208], [512, 208], [600, 208], [600, 144], [150, 288]]) assert(play(x, feet, null, 300).log.told < 0, `The Censer Moth wakes for a Vessel at ${x},${feet}`);
    // Dragged down it harms nobody, and it always comes home.
    { const g = run("candle-tiers", 512, 176), a = g.room.actors[0]; let homes = 0, was = null; for (let i = 0; i < 1600; i++) { g.player.invul = 2; g.step({ move: 0 }); if (a.state === "hover" && was === "rise") homes++; was = a.state; } assert(homes >= 6, `The Moth came home only ${homes} times`); }
    // Laid over the Vessel: hovering it hurts, dragged down or climbing home it does not.
    for (const [state, hurts] of [["hover", true], ["spent", false], ["rise", false]]) { const g = run("candle-tiers", 512, 176), a = g.room.actors[0]; for (let i = 0; i < 900 && !(a.state === state && a.timer > 2); i++) { g.player.invul = 2; g.step({ move: 0 }); } g.player.invul = 0; g.player.hp = 3; g.player.b.x = a.x - 4; g.player.b.y = a.b.y; g.step({ move: 0 }); assert.equal(g.player.hp, hurts ? 2 : 3, `Touching the Moth in ${state}`); }
    // The chain wound round it turns a cut as it hauls; nobody who never watches it fells it before it sweeps.
    const loud = { runs: 0, early: 0, free: 0 };
    for (const [from, xs, feet] of [["platform", [484, 496, 508, 520, 532, 540], 176], ["gallery", [440, 456, 470], 208]]) for (const x of xs) for (const kind of ["hop", "mash"]) for (const wait of [0, 12, 24, 36]) { const g = run("candle-tiers", x, feet); for (let i = 0; i < wait; i++) g.step({ move: 0 }); const r = mindless(g, kind, "swing"); loud.runs++; if (r.won && !r.blows) loud.early++; if (r.won && !r.hurt) loud.free++; void from; }
    assert.equal(loud.early, 0, `The Moth is felled before it ever sweeps in ${loud.early} of ${loud.runs} fights`);
    { const g = run("candle-tiers", 512, 176), a = g.room.actors[0]; for (let i = 0; i < 200 && !(a.state === "haul" && a.timer >= 24); i++) g.step({ move: 0 }); g.player.place(a.x, a.box.y - 18); g.player.b.grounded = false; let rang = false; for (let i = 0; i < 18; i++) { g.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); rang ||= a.ward > 0; } assert(rang && a.hp === K.hp, "Its wound chain turns a pogo"); }
    const duel = {};
    for (const x of [488, 512, 536]) { const d = hubDriver(run("candle-tiers", x, 176), { soulFree: true }); duel[x] = sanctumMoves(d).moth("moth-tiers", x); assert.equal(d.game.player.hp, 3, `The Censer Moth's duel at ${x} costs no Ward`); assert(duel[x].sweeps > 0); }
    out.moth = { tell: K.tell, spent: K.spent, woke, answers, loud, duel };
    assert(censerStation(map, { x: 512, y: 87 }, 512, 176));
  }
  // Every tick of whole cycles of both draws: finite, and no larger than each should be.
  out.drawn = {};
  for (const [key, id, x, feet, draw, wide, tall] of [["penitent", "votive-aisle", 510, 296, drawPenitent, 130, 62], ["moth", "candle-tiers", 512, 176, drawCenserMoth, 120, 96]]) {
    const g = run(id, x, feet), m = g.room.actors[0]; let most = 0, rects = 0;
    for (let i = 0; i < 600; i++) {
      g.player.hp = 3; g.step({ move: 0, command: i % 150 === 5 ? "attack" : null });
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, area = 0, n = 0;
      draw((x, y, w, h, c, mat) => { assert([x, y, w, h, ...c, mat.z, mat.e ?? 0].every(Number.isFinite) && w > 0 && h > 0, `${key}: a pixel is not finite in ${m.state} ${m.timer}`); x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); area += w * h; n++; }, m);
      assert(x1 - x0 <= wide && y1 - y0 <= tall && area < 2600, `${key}: ${x1 - x0}x${y1 - y0}, ${area} px drawn in ${m.state} ${m.timer}`); most = Math.max(most, area); rects = Math.max(rects, n);
    }
    out.drawn[key] = { most, rects };
  }
  // The Penitent's grab is seen: rung on its hood, the raised hand shuts on the very ticks it grabs, and on no other.
  {
    const g = run("votive-aisle", 510, 296), a = g.room.actors[0], S = PENITENT;
    // What is drawn, how far the raised hand reaches forward, and how much of it there is.
    const look = (state, timer, face, felt) => {
      Object.assign(a, { state, timer, face, felt, from: null, aim: 20, heard: a.x + face * 40 });
      const px = []; let reach = -1e9, area = 0;
      drawPenitent((x, y, w, h, c) => { px.push([x - a.x, y, w, h, ...c].join()); if (y < a.feet - 34) { reach = Math.max(reach, (x + w / 2 - a.x) * face); area += w * h; } }, a);
      return { px: px.join(";"), reach, area, grabs: state === "tell" && Boolean(handBox(a)) };
    };
    const spans = { hear: S.hear, tell: S.tell, slam: S.fall + S.active, recover: S.recover, rise: S.rise, patrol: 20, seek: 20, wait: S.wait };
    for (const face of [-1, 1]) for (const [state, span] of Object.entries(spans)) for (let t = 0; t < span; t++) {
      const rung = look(state, t, face, true), plain = look(state, t, face, false), where = `${state} ${t}, facing ${face}`;
      assert.equal(rung.grabs, state === "tell" && t >= S.tell - S.grab, `The grab is the tell's last ticks: ${where}`);
      if (!rung.grabs) assert.equal(rung.px, plain.px, `Its hand stays open: ${where}`);
      else assert(plain.reach - rung.reach >= 2 && rung.area >= plain.area * 0.63, `Its hand shuts, and is still there: ${where} (${plain.reach - rung.reach} px shorter, ${rung.area} of ${plain.area} px)`);
    }
  }
  return out;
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
