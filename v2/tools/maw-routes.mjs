// The Gluttony wing route (Milestone 4.10b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from Gluttony's arch in the Undercroft west along the Rib Walk (and by its four
// ledges), down the cistern's shaft over its broken bridge, across the water to the Offering Table (over the
// table, resting at its shrine) and the Gullet-Vault (its pool and both wall ledges); back to the lever,
// which drains the cistern; down to the low channel, up the bared stair, up the shaft, through the linen
// cartway to the Candle Tiers and back, and out to the arch. Every named climb is used.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { CLAIM, gateBarred } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { voragBot, voragOf } from "./vorag-routes.mjs";
import { LEVER, floodLine } from "../src/game/cistern.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { CRAWLER, LEECH, biteBox, crawlerShut, leechBox, leechUnder, lungeBox } from "../src/game/maw-actors.js";
import { drawCisternLeech, drawRibCrawler } from "../src/game/maw-actors-art.js";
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
      walk(96); mark("Down the west stair, walked", "cistern-steps", 256, 96);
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

// The wing's two enemies, fought on a hubDriver without losing a Ward (4.10c).
export function mawFoes(d) {
  const p = () => d.game.player, act = (move, edge) => d.input(1, move, edge);
  const foe = id => d.game.room.actors.find(a => a.id === id && a.alive);
  // Come up to it from the side its box is on, turned to it, and cut.
  function cut(a, log) {
    const P = p(), dir = Math.sign(a.x - P.x) || 1, box = a.box, gap = dir > 0 ? box.x - P.x : P.x - box.x - box.w;
    if (gap > 12) return act(dir);
    if (P.b.facing !== dir) return act(dir);
    if (!P.action) log.cuts++;
    act(0, P.action ? {} : { command: "attack" });
  }
  return {
    // Stand where it looks, step back out of the open cage, come in while its teeth are stuck.
    crawler(id) {
      const log = { bites: 0, cuts: 0 }; let was = null;
      for (let i = 0; i < 6000; i++) {
        const a = foe(id); if (!a) { d.settle(); return log; }
        const P = p(), side = Math.sign(P.x - a.x) || 1, gap = Math.abs(P.x - a.x) - CRAWLER.w / 2;
        if (a.state === "snap" && was !== "snap") log.bites++; was = a.state;
        if (a.state === "stuck" && a.timer < CRAWLER.stuck - 12) cut(a, log);
        else if (a.state === "patrol") act(gap > 16 ? -side : gap < 10 ? side : 0);
        else act(gap < CRAWLER.reach + 16 ? side : 0);
      }
      throw new Error(`The fight with ${id} did not end`);
    },
    // Come near enough to be hunted, wait for it to stand, jump the lunge, cut it as it lies there.
    leech(id) {
      const log = { lunges: 0, jumps: 0, cuts: 0 }; let was = null;
      for (let i = 0; i < 9000; i++) {
        const a = foe(id); if (!a) { d.settle(); return log; }
        const P = p(), side = Math.sign(P.x - a.x) || 1, gap = Math.abs(P.x - a.x);
        if (a.state === "lunge" && was !== "lunge") log.lunges++; was = a.state;
        if (!P.b.grounded) act(0);
        else if (a.state === "tell" && a.timer >= LEECH.tell - 4) { log.jumps++; act(0, { jump: true }); }
        else if (a.state === "spent" && a.timer < LEECH.spent - 10) cut(a, log);
        else act(a.state === "under" && gap > 60 ? -side : gap < 40 && P.x + side * 20 > 470 && P.x + side * 20 < 730 ? side : 0);
      }
      throw new Error(`The fight with ${id} did not end`);
    },
  };
}

// Given a story's game, the route ends with his claim (4.10e), before the Great Door.
export function mawRoute({ game = null } = {}) {
  const story = Boolean(game), d = hubDriver(game ?? new Practice(() => {}, "undercroft"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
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
  const way = mawMoves({ ...d, walk, marked: mark }), foes = mawFoes(d), duels = {};

  // Out: down the public stair to the arch on the water bridge, and in.
  settle(); if (!story) descend(400, 288); walk(524); mark("Gluttony's arch", "undercroft", 288, 524);
  door(enter, "rib-walk"); mark("Rib Walk, the arch door", "rib-walk", 248, 1004);
  climb(918, 820); mark("East ledge 232", "rib-walk", 232);
  climb(790, 730); mark("East ledge 208", "rib-walk", 208);
  walk(672); mark("Dropped to the floor", "rib-walk", 296, 672);
  duels.crawler = foes.crawler("crawler-ribs"); mark("The Rib Crawler felled", "rib-walk", 296);
  walk(866); mark("Up the east stair, walked", "rib-walk", 272, 866);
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
  // Vorag (4.10d): crossing into the hall seals it. The proof's bot (tools/vorag-routes.mjs) fights him to his
  // fall without a Ward lost, and the door opens again. His claim follows as every Keeper's does.
  {
    const boss = voragOf(d.game), bot = voragBot(d.game), from = d.game.tick;
    for (let i = 0; i < 16000 && boss.state !== "defeated"; i++) { input(1, 0, boss.state === "dormant" ? { move: 1 } : bot()); assert.equal(p().hp, wards, "A Ward was lost to Vorag"); }
    assert.equal(boss.state, "defeated", "The route must bring Vorag down");
    assert(!room().sealed, "His fall opens the door");
    duels.vorag = { ticks: d.game.tick - from, moves: boss.moves.length, drinks: boss.drinks };
    const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
    until(() => { assert(d.game.claim || p().hp === wards, "A Ward was lost between his fall and his claim"); return d.game.claim; }, 400);
    until(() => room().id === "door-hall" && d.game.lockBreak, CLAIM.ticks + 120);
    assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 2, "At the Great Door, Vorag's lock breaks");
    until(() => !d.game.lockBreak, 200);
    if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
    d.game.travel({ to: "gullet-vault", door: 1 });
    settle();
    const spent = voragOf(d.game);
    assert(spent?.spent && spent.cold && !spent.alive && !room().sealed, "Back in the vault, Vorag lies spent");
    mark("The Gullet-Vault, Vorag spent", "gullet-vault", 312, 56);
  }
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
  duels.leech = foes.leech("leech-channel"); mark("The Cistern Leech felled", "cistern-steps-foot", 320);
  walk(700); mark("Through the sluice, along the channel", "cistern-steps-foot", 320, 700);
  door(() => walk(760), "low-channel"); mark("The low channel's mouth", "low-channel", 288, 56);
  walk(270); mark("Its sump", "low-channel", 304, 270);
  walk(550); mark("The carved saint, at its dry end", "low-channel", 272, 550);
  walk(60); door(() => walk(20), "cistern-steps-foot"); mark("The channel again", "cistern-steps-foot", 320, 736);
  walk(420); walk(76); mark("Up the bared stair to the west landing, walked", "cistern-steps-foot", 112, 76);
  way.upShaft();
  door(() => walk(780), "rib-walk"); mark("Rib Walk from the cistern", "rib-walk", 320, 32);
  walk(220); mark("Up to the linen dock, walked", "rib-walk", 272, 220);
  door(enter, "candle-tiers"); mark("Through the linen cartway: the Candle Tiers' high bracket", "candle-tiers", 144, 612); input(20);
  door(enter, "rib-walk"); mark("And back", "rib-walk", 272, 220);
  walk(470); duels.crawlerAgain = foes.crawler("crawler-ribs"); mark("The Rib Crawler felled again, after the rest", "rib-walk", 296);
  walk(700); walk(1004); mark("The east landing, walked", "rib-walk", 248, 1004);
  door(enter, "undercroft"); mark("The Undercroft from Gluttony's arch", "undercroft", 288, 524);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of MAW_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of MAW_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, headroom, duels, driver: d };
}

const story = (room, x, feet, change = () => {}) => {
  const disk = new Saves(memoryStore()), record = newCampaign();
  record.checkpoint = { room, x, feet }; change(record);
  const g = new Practice(() => {}, "ring"); g.begin(record, r => disk.write(r));
  return { g, disk, d: hubDriver(g, { soulFree: true, worn: g.player.wornCount }) };
};

// Someone who fights with no thought for the tells: always cutting, always hopping, or always pogoing.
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

// The Maw's enemies (4.10c): each whole tell before its blow, the answer each teaches, what each can
// reach, what turns or passes a blow, and a fight that costs no Ward.
export function mawEnemies() {
  const out = {}, run = (id, x, feet, dry = false) => {
    const g = new Practice(() => {}, "ring"); if (dry) g.practiceLevers = new Set(["cistern"]);
    g.enter(id); g.player.place(x, feet); return g;
  };
  // Rib Crawler.
  {
    const C = CRAWLER, room = buildRoom("rib-walk"), [p0, p1] = room.actorSpecs[0].patrol;
    const lo = p0 - C.w / 2 - C.reach, hi = p1 + C.w / 2 + C.reach;
    for (const [what, x] of [...room.doors.map(t => ["door " + t.id, arrivalAt(room, t.id).x]), ["the west ledge's drop", 460], ["the east ledge's drop", 692]]) assert(x + 4 < lo || x - 4 > hi, `The Crawler's bite (${lo}-${hi}) reaches ${what} at ${x}`);
    const stage = (gap, face = -1, at = 574) => { const g = run("rib-walk", at + face * (C.w / 2 + gap), 296), a = g.room.actors[0]; a.b.x = at - C.w / 2; a.face = face; g.player.b.facing = -face; return { g, a }; };
    const play = (gap, face, actOn) => {
      const { g, a } = stage(gap, face), log = { tell: -1, snap: -1, hurt: -1 };
      for (let i = 0; i < 160 && a.state !== "stuck"; i++) { const hp = g.player.hp; g.step(actOn?.(i, log, a, g) ?? { move: 0 }); for (const k of ["tell", "snap"]) if (a.state === k && log[k] < 0) log[k] = i; if (g.player.hp < hp && log.hurt < 0) log.hurt = i; }
      return { g, a, log };
    };
    // Whatever stays in the mouth is bitten, after the whole tell; stepping back out up to 14 ticks into it is clear.
    let bites = 0, steps = 0, jumps = 0;
    for (const face of [-1, 1]) for (let gap = 6; gap <= 18; gap += 2) {
      const at = `${gap} px before it, facing ${face}`, { log } = play(gap, face);
      assert.equal(log.snap - log.tell, C.tell, `The Crawler's whole tell comes before its bite (${at})`);
      assert(log.hurt >= log.snap + C.fall, `The bite missed, or came before its teeth, a Vessel that stood in the mouth (${at})`); bites++;
      for (const late of [6, 10, 14]) { assert(play(gap, face, (i, l) => ({ move: l.tell >= 0 && i >= l.tell + late ? face : 0 })).log.hurt < 0, `Stepping back out ${late} ticks into the tell costs a Ward (${at})`); steps++; }
    }
    // Over its back from the mouth, begun early in the tell: behind it nothing is bitten.
    for (const gap of [14, 18]) for (const when of [1, 4]) { const { g } = play(gap, -1, (i, l) => ({ move: l.tell >= 0 && i >= l.tell + when ? 1 : 0, jump: l.tell >= 0 && i === l.tell + when })); if (g.player.hp === 3) jumps++; }
    // It never charges or leaves its beat, and its bite keeps to its floor.
    for (const dir of [1, -1]) { const { g, a } = stage(24, dir); for (let i = 0; i < 2400; i++) { g.player.hp = 3; if (Math.abs(g.player.x - a.x) > 110) g.player.place(a.x + dir * 70, 296); const x = a.x; g.step({ move: Math.sin(i * 0.03) > 0 ? 1 : -1, command: i % 70 === 0 ? "attack" : null }); if (g.room.id !== "rib-walk") break; assert(Math.abs(a.x - x) <= C.speed + 1e-9 && a.x >= p0 - 2 && a.x <= p1 + 2, `The Crawler ran, or left its beat, at ${a.x}`); const b = biteBox(a); if (b) assert(b.x >= lo - 2 && b.x + b.w <= hi + 2, "Its bite stays on its floor"); } }
    // It bites at nobody on the ledges.
    for (const [x, feet] of [[430, 216], [720, 208]]) { const g = run("rib-walk", x, feet), a = g.room.actors[0]; for (let i = 0; i < 700; i++) { g.step({ move: 0 }); assert.equal(a.state, "patrol", `The Crawler bites at a Vessel on the ledge at ${x}`); } }
    // Shut, its ribs turn a cut from before and behind, and a pogo; open or stuck, a blow goes in.
    for (const [state, timer, side, bitesIn] of [["patrol", 0, 1, false], ["patrol", 0, -1, false], ["rise", 2, 1, false], ["tell", C.unsealed + 2, 1, true], ["stuck", 4, 1, true], ["stuck", 4, -1, true]]) {
      const { g, a } = stage(8, 1); g.player.invul = 60; a.cool = 99; a.state = state; a.timer = timer;
      const b = a.box; g.player.place(side > 0 ? b.x + b.w + 9 : b.x - 9, 296); g.player.b.facing = -side; let rang = false;
      for (let i = 0; i < 10; i++) { g.step({ move: 0, command: i === 0 ? "attack" : null }); rang ||= a.ward > 0; }
      assert.equal(a.hp < C.hp, bitesIn, `A cut in ${state} from ${side > 0 ? "before" : "behind"}`); assert.equal(rang, !bitesIn, `The ribs ring in ${state}`);
    }
    for (const open of [false, true]) { const { g, a } = stage(40); a.cool = 99; if (open) { a.state = "stuck"; a.timer = 2; } g.step({ move: 0 }); g.player.place(a.x - 2, a.box.y - 14); g.player.b.grounded = false; g.player.invul = 40; for (let i = 0; i < 20; i++) g.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); assert.equal(a.hp < C.hp, open, open ? "With its teeth stuck a pogo goes in" : "Its shut ribs turn a pogo"); }
    // Its body hurts to touch, until its teeth are in the floor.
    for (const [state, hp, at] of [["patrol", 2, 2], ["stuck", 3, 2], ["rise", 3, 0], ["rise", 2, C.soft]]) { const { g, a } = stage(6); a.state = state; a.timer = at; a.cool = 99; g.player.place(a.x, 296); g.step({ move: 0 }); assert.equal(g.player.hp, hp, `Touching the Crawler in ${state}`); }
    // Bouncing on its open cage (the owner's rule, 2026-12-22: any part of any body) carries the Vessel 50 px over the
    // bite, so that is counted apart: a fair answer, where swinging or hopping blindly must still cost.
    const loud = { runs: 0, free: 0, early: 0, bounced: 0 };
    for (const kind of ["mash", "hop", "pogo"]) for (const face of [-1, 1]) for (const behind of [false, true]) for (let gap = 8; gap <= 48; gap += 5) { const { g, a } = stage(gap, face); if (behind) a.face = -face; const r = mindless(g, kind, "snap"); loud.runs++; if (r.won && !r.hurt) { if (kind === "pogo") loud.bounced++; else loud.free++; } if (r.won && !r.blows) loud.early++; }
    // Held just out of the mouth, or at its lip, a blade that never stops does not win free either.
    for (const face of [-1, 1]) for (let hold = 16; hold <= 34; hold += 1) {
      const { g, a } = stage(hold, face); let hurt = 0, n = 0, was = null;
      for (let i = 0; i < 1500 && a.alive; i++) { g.player.hp = 3; const side = Math.sign(g.player.x - a.x) || 1, gap = Math.abs(g.player.x - a.x) - C.w / 2; g.step({ move: Math.abs(gap - hold) > 1.5 ? (gap > hold ? -side : side) : g.player.b.facing === side ? -side : 0, command: g.player.action ? null : "attack" }); if (g.player.hp < 3) hurt++; if (a.state === "snap" && was !== "snap") n++; was = a.state; }
      loud.runs++; if (!a.alive && !hurt) loud.free++; if (!a.alive && !n) loud.early++;
    }
    const duel = {};
    for (const [from, x] of [["west", 470], ["east", 690]]) { const d = hubDriver(run("rib-walk", x, 296), { soulFree: true }); duel[from] = mawFoes(d).crawler("crawler-ribs"); duel[from].ticks = d.game.tick; assert.equal(d.game.player.hp, 3, `The Crawler's fight from the ${from} costs no Ward`); }
    out.crawler = { tell: C.tell, stuck: C.stuck, reach: [lo, hi], bites, steps, jumps, loud, duel };
    assert.equal(loud.early, 0, `The Crawler is felled before it ever bites in ${loud.early} of ${loud.runs}`);
    assert(loud.free <= loud.runs * 0.1, `A fight that never watches it costs no Ward in ${loud.free} of ${loud.runs}`);
  }
  // Cistern Leech.
  {
    const L = LEECH, home = "cistern-steps-foot", room = buildRoom(home), [p0, p1] = room.actorSpecs[0].patrol, lo = p0 - L.reach, hi = p1 + L.reach;
    for (const [what, x] of [...room.doors.filter(t => t.feet === 320).map(t => ["door " + t.id, arrivalAt(room, t.id).x]), ["the channel's mouth", 464]]) assert(x + 4 < lo || x - 4 > hi, `The Leech's lunge (${lo}-${hi}) reaches ${what} at ${x}`);
    // Nothing of it until the cistern has run out: not in the full water, nor in the rush.
    { const g = run(home, 492, 152), a = g.room.actors[0]; for (let i = 0; i < 60; i++) { g.step({ move: 0 }); assert(a.hidden && leechUnder(a), "The Leech shows in the standing water"); } g.pull(g.room.lever); while (g.room.flood.age !== Infinity) { g.step({ move: 0 }); if (g.room.flood.age !== Infinity) assert(a.hidden, "The Leech shows in the rush"); } g.step({ move: 0 }); g.step({ move: 0 }); assert(!a.hidden && a.state === "under", "Then it is there"); }
    const play = (x, actOn, n = 500) => {
      const g = run(home, x, 320, true), a = g.room.actors[0], log = { stir: -1, tell: -1, lunge: -1, hurt: -1, seen: 0 }; a.cool = 0;
      for (let i = 0; i < n && a.state !== "spent"; i++) { const hp = g.player.hp; if (a.state === "under") log.seen++; g.step(actOn?.(i, log, a, g) ?? { move: 0 }); for (const k of ["stir", "tell", "lunge"]) if (a.state === k && log[k] < 0) log[k] = i; if (g.player.hp < hp && log.hurt < 0) log.hurt = i; }
      return { g, a, log };
    };
    let lunges = 0, answers = 0;
    for (let x = 480; x <= 712; x += 4) {
      const { a, log } = play(x);
      if (log.tell < 0) { assert(Math.abs(x - p0) > L.sense - 4 && x < p0 || x > p1 + L.sense - 4, `The Leech never stands for a Vessel at ${x}`); continue; }
      assert(log.tell - log.stir === L.stir && log.lunge - log.tell === L.tell, `It shakes the water, then stands its whole tell (${x})`);
      if (log.hurt < 0) { assert(Math.abs(x - a.x) + 4 > a.far, `The lunge missed a Vessel at ${x}, ${Math.abs(x - a.x)} px from it`); continue; }
      assert(log.hurt > log.lunge, `It hurt a Vessel at ${x} before its lunge`); lunges++;
      for (const early of [10, 7, 4]) { const q = play(x, (i, l) => ({ move: 0, jump: l.tell >= 0 && i === l.tell + L.tell - early })); for (let i = 0; i < 40; i++) q.g.step({ move: 0 }); assert.equal(q.g.player.hp, 3, `Jumping the lunge at ${x}, ${early} ticks before it, costs a Ward`); answers++; }
    }
    assert(lunges >= 40, `Only ${lunges} places are lunged at`);
    // Under the water nothing touches it, and it touches nobody; walked over, it slips aside.
    { const g = run(home, 560, 320, true), a = g.room.actors[0]; for (let i = 0; i < 400; i++) { a.cool = 99; g.step({ move: Math.sign(a.x - g.player.x), command: i % 30 === 0 ? "attack" : null }); assert(a.x >= p0 - 1e-6 && a.x <= p1 + 1e-6, "It keeps to its water"); } assert(a.hp === L.hp && g.player.hp === 3 && a.state === "under", "Under the water it cannot be cut, and harms nobody"); }
    // Chased for good, it is crowded at the end of its water, and stands: nobody can stop the fight by standing on it.
    for (const x of [500, 560, 600, 640, 700]) { const g = run(home, x, 320, true), a = g.room.actors[0]; a.cool = 0; let stood = -1; for (let i = 0; i < 600 && stood < 0; i++) { g.player.hp = 3; g.step({ move: Math.abs(a.x - g.player.x) > 1 ? Math.sign(a.x - g.player.x) : 0 }); if (a.state === "tell") stood = i; if (a.state === "stir" && a.crowded) assert(a.timer <= L.trodden, "Trodden on, it stirs longer"); } assert(stood > 0 && stood < 200, `Chased from ${x} the Leech never stands (${stood})`); }
    // Stretched out it can be walked through; standing, it hurts to touch.
    for (const [state, timer, hp] of [["spent", 4, 3], ["tell", 20, 2]]) { const g = run(home, 640, 320, true), a = g.room.actors[0]; a.state = state; a.timer = timer; a.face = 1; a.far = 80; g.player.place(a.x + (state === "spent" ? 30 : 0), 320); g.step({ move: 0 }); assert.equal(g.player.hp, hp, `Touching the Leech in ${state}`); }
    // Standing, its tight hide turns a cut; stretched out, a cut goes in.
    for (const [state, cut] of [["tell", false], ["spent", true]]) { const g = run(home, 560, 320, true), a = g.room.actors[0]; Object.assign(a, { state, timer: 14, face: -1, far: 60 }); g.player.place(a.x - 18, 320); g.player.b.facing = 1; g.player.invul = 60; let rang = false; for (let i = 0; i < 10; i++) { g.step({ move: 0, command: i === 0 ? "attack" : null }); rang ||= a.ward > 0; } assert(a.hp < L.hp === cut && rang === !cut, `A cut on the Leech in ${state}`); }
    // A pogo goes in anywhere along its back.
    for (const at of [16, 44, 74]) { const g = run(home, 640, 320, true), a = g.room.actors[0]; Object.assign(a, { state: "spent", timer: 2, face: 1, far: 88 }); g.step({ move: 0 }); g.player.place(a.x + at, 296); g.player.b.grounded = false; for (let i = 0; i < 16; i++) g.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); assert(a.hp < L.hp, `A pogo ${at} px along its back goes in`); }
    // Nobody is trapped: walking straight through the channel, either way, is lunged at but never held.
    const loud = { runs: 0, free: 0, early: 0 };
    for (const kind of ["mash", "hop", "pogo"]) for (let x = 484; x <= 708; x += 16) for (const cool of [0, 20, 40]) { const g = run(home, x, 320, true); g.room.actors[0].cool = cool; const r = mindless(g, kind, "lunge"); loud.runs++; if (r.won && !r.hurt) loud.free++; if (r.won && !r.blows) loud.early++; }
    const duel = {};
    for (const [from, x] of [["west", 440], ["east", 736]]) { const d = hubDriver(run(home, x, 320, true), { soulFree: true }); duel[from] = mawFoes(d).leech("leech-channel"); duel[from].ticks = d.game.tick; assert.equal(d.game.player.hp, 3, `The Leech's fight from the ${from} costs no Ward`); }
    out.leech = { stir: L.stir, tell: L.tell, spent: L.spent, reach: [lo, hi], lunges, answers, loud, duel };
    assert.equal(loud.early, 0, `The Leech is felled before it ever lunges in ${loud.early} of ${loud.runs}`);
    assert(loud.free <= loud.runs * 0.1, `A fight that never watches it costs no Ward in ${loud.free} of ${loud.runs}`);
  }
  // Every tick of whole cycles of both draws: finite, no larger than each should be; and what is drawn of
  // each blow reaches as far as it hurts, no further than a few pixels more.
  out.drawn = {};
  for (const [key, id, x, feet, draw, wide, tall, blow] of [["crawler", "rib-walk", 556, 296, drawRibCrawler, 66, 42, biteBox], ["leech", "cistern-steps-foot", 540, 320, drawCisternLeech, 112, 48, lungeBox]]) {
    const g = run(id, x, feet, true), m = g.room.actors[0]; let most = 0, rects = 0, blows = 0, off = 0;
    for (let i = 0; i < 900; i++) {
      g.player.hp = 3; g.step({ move: 0 });
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, area = 0, n = 0;
      draw((x, y, w, h, c, mat) => { assert([x, y, w, h, ...c, mat.z, mat.e ?? 0].every(Number.isFinite) && w > 0 && h > 0, `${key}: a pixel is not finite in ${m.state} ${m.timer}`); if (mat.z >= 0.1499) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); } area += w * h; n++; }, m, g.tick);
      assert(x1 - x0 <= wide && y1 - y0 <= tall && area < 2600, `${key}: ${x1 - x0}x${y1 - y0}, ${area} px drawn in ${m.state} ${m.timer}`); most = Math.max(most, area); rects = Math.max(rects, n);
      const b = blow(m); if (b) { blows++; const d = m.face > 0 ? x1 - (b.x + b.w) : b.x - x0; off = Math.max(off, Math.abs(d)); assert(d >= -2 && d <= 7 || key === "leech" && m.timer < LEECH.fall, `${key}: drawn ${d} px past its blow in ${m.state} ${m.timer}`); }
    }
    assert(blows > 5, `${key} never struck`); out.drawn[key] = { most, rects, off };
  }
  assert(crawlerShut && leechBox);
  return out;
}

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
