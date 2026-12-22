// Midas-Vane's proof (Milestone 4.6d), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade. Malakor's method (tools/malakor-routes.mjs): a reactive bot that looks a
// short way ahead with clones of the real Vessel and the real boss and takes a plan that loses no
// Ward; avoidance replays through both phases; a win replay from the door to the kneel; a trace
// of every move's tell, active and punish windows; and the coin rules checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { ARENA, V, midasHazards, midasStart } from "../src/game/midas.js";
import { drawMidas, midasPose } from "../src/game/midas-art.js";
import { shoulders } from "../src/game/midas-sculpt.js";
import { seeded } from "./seeded.mjs";

const SHARED = new Set(["spec", "combatMap", "cue", "report"]);
function deep(v, seen = new Map()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(deep(x, seen)); return a; }
  if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, x] of v) m.set(k, deep(x, seen)); return m; }
  if (v instanceof Set) { const s = new Set(); seen.set(v, s); for (const x of v) s.add(deep(x, seen)); return s; }
  const o = Object.create(Object.getPrototypeOf(v));
  seen.set(v, o);
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : deep(v[k], seen);
  return o;
}
const bossOf = game => game.room.actors.find(a => a.kind === "midas");

export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(bossOf(game));
  player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, room: { sealed: true, actors: [boss] } };
  const hp0 = player.hp, bossHp0 = boss.hp, sim = { player, boss, k: 0 };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    sim.k = k;
    fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    if (player.hp < hp0 && lostAt === null) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hits: bossHp0 - boss.hp, x: player.x, feet: player.feet, grounded: player.b.grounded, boss };
}

const PUNISH = new Set(["stuck", "settle", "stamped", "count", "tally", "drained", "kneel"]);
const HORIZON = 72;

export function plans(game, strike, canCut = () => true) {
  const out = [];
  const towards = sim => Math.sign(sim.boss.x - sim.player.x) || 1;
  const over = sim => { const b = sim.boss.b, p = sim.player; return p.x > b.x - 4 && p.x < b.x + b.w + 4 && p.feet < b.y && p.b.vy > 0; };
  const air = !game.player.b.grounded;
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    out.push({ name: `drift${dir}`, f: (k, sim) => ({ move: dir, ...(over(sim) && !sim.player.action ? { command: "attack", down: true } : {}) }) });
    if (air) continue;
    for (const j of [0, 2, 4, 6, 9, 12, 16, 20, 26, 34]) {
      out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
      out.push({ name: `pogo${dir}@${j}`, jump: j, f: (k, sim) => ({ move: dir, ...(k === j ? { jump: true } : {}), ...(k > j && over(sim) && !sim.player.action ? { command: "attack", down: true } : {}) }) });
    }
  }
  if (strike) {
    for (const after of [0, -1, 1]) {
      out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
        const t = towards(sim);
        if (k < 30) {
          const edge = Math.abs(sim.boss.x - sim.player.x) - V.w / 2;
          if (edge > 16) return { move: t };
          if (!sim.player.action && sim.player.b.facing !== t) return { move: t };
          return sim.player.action || !canCut(sim) ? { move: 0 } : { move: 0, command: "attack" };
        }
        return { move: after === 0 ? 0 : after * t };
      } });
    }
  }
  return out;
}

// Where the bot would like to be: in reach when he is open; otherwise at a distance that varies
// with the move count (close, middle, far), so every move comes; never on his back, never at a wall.
function score(game, r, plan, strike) {
  const boss = bossOf(game);
  const gap = Math.abs(r.boss.x - r.x) - V.w / 2;
  let s = 0;
  if (strike && PUNISH.has(boss.state) && !(boss.state === "tally" && boss.timer <= V.tally.active)) s += r.hits * 40 - Math.max(0, gap - 14);
  else s -= Math.abs(gap - [40, 130, 240][boss.moves.length % 3]) * 0.5;
  if (Math.sign(r.x - r.boss.x) !== r.boss.face && gap < 56 && !PUNISH.has(boss.state)) s -= 30;
  s -= Math.max(0, ARENA.walk[0] - r.x, r.x - ARENA.walk[1]) * 0.6; // stay on the flat floor
  if (plan.jump !== undefined) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function midasBot(game, { strike = true, canCut } = {}) {
  let current = null;
  const stats = { replans: 0, unsafe: [] };
  function decide() {
    const boss = bossOf(game);
    const real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, strike, canCut)) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost) continue;
      const s = score(game, r, p, strike);
      if (!best || s > best.s) best = { p, s };
    }
    if (!best) {
      stats.unsafe.push(game.tick);
      for (const p of plans(game, false)) {
        const r = simulate(game, p.f, HORIZON);
        const s = r.lostAt ?? HORIZON;
        if (!best || s > best.s) best = { p, s };
      }
    }
    current = { p: best.p, age: 0 };
    return current.p.f(0, real);
  }
  decide.stats = stats;
  return decide;
}

function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = bossOf(game);
    // Down off the door's mound until the seal drops; then the bot fights.
    const input = boss?.state === "dormant" ? { move: 1 } : decide();
    const hp = game.player.hp;
    game.step(input);
    if (boss) log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, coins: boss.coins.length,
      hazards: boss.alive ? midasHazards(boss).map(h => h.kind) : [], lost: hp - game.player.hp, px: game.player.x, feet: game.player.feet });
  }
}

const TELLS = { slam: ["slamTell"], weigh: ["weighTell"], audit: ["auditTell"], collect: ["collectTell"], tally: ["tallyTell"], dividend: ["dividendTell"] };
const KINDS = { slam: ["slam"], weigh: ["pan"], audit: ["stamp"], collect: ["coin"], tally: ["tally"], dividend: ["pour"] };
const RECOVER = { slam: "stuck", weigh: "settle", audit: "stamped", collect: "count", tally: "tally", dividend: "drained" };
export function traceMoves(log, moves) {
  const out = [];
  for (const [i, m] of moves.entries()) {
    if (m.move === "turn") continue;
    const end = moves[i + 1]?.tick ?? log.at(-1).tick + 1;
    const span = log.filter(l => l.tick >= m.tick && l.tick < end);
    // The Audit's tell is counted once (the first mark); a second mark has its own shorter retell.
    const tellTicks = span.filter(l => TELLS[m.move].includes(l.state));
    const tell = m.move === "audit" ? (() => { let n = 0; for (const l of span) { if (l.state === "auditTell") n++; else if (n) break; } return n; })() : tellTicks.length;
    const active = span.filter(l => l.hazards.some(h => KINDS[m.move].includes(h)) || (m.move === "audit" && l.state === "glide")).length;
    const punish = span.filter(l => l.state === RECOVER[m.move] && !(m.move === "tally" && l.timer <= V.tally.active)).length;
    out.push({ move: m.move, tick: m.tick, phase: m.phase, tell, active, punish, coins: span[0]?.coins ?? 0,
      complete: Boolean(moves[i + 1]) && !span.some(l => ["kneel", "burst", "defeated"].includes(l.state)) });
  }
  return out;
}

export function arena({ phase = 1, fromDoor = true } = {}) {
  const game = new Practice(() => {}, "hoard-chamber");
  const at = arrivalAt(game.room, 1);
  game.player.place(fromDoor ? at.x : 180, ARENA.floor);
  game.player.b.facing = 1;
  const boss = bossOf(game);
  if (phase === 2) boss.hp = boss.seenHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}

export function midasAvoidance(phase, ticks = 3000) {
  const { game, boss } = arena({ phase });
  const log = [];
  const bot = midasBot(game, { strike: false });
  run(game, bot, ticks, log);
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { phase, ticks, lost, moves: boss.moves.length, seen: [...new Set(boss.moves.map(m => m.move))], trace: traceMoves(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

export function midasWin(ticks = 14000) {
  const { game, boss } = arena();
  const log = [];
  const bot = midasBot(game, { strike: true });
  run(game, bot, ticks, log, () => boss.state === "defeated");
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { ticks: game.tick, lost, defeated: boss.state === "defeated", hits: log.filter((l, i) => i > 0 && l.hp < log[i - 1].hp).length,
    staggers: boss.staggers, moves: boss.moves.length, trace: traceMoves(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

// The length he is tuned to, measured as Aurelia's was: a practised player who reacts late (no cut
// in an opening's first 10 ticks), takes two cuts an opening at most and lets about one opening in
// seven go by. The design asks for 95 to 110 seconds from the reveal to the kneel.
export function midasPace(seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888]) {
  const runs = seeded("midas", seeds, seed => {
    const { game, boss } = arena();
    // The cut limit is part of the plan the bot looks ahead with, so what it tests is what it plays.
    const bot = midasBot(game, { strike: true, canCut: sim => left > 0 && sim.boss.timer >= 10 && PUNISH.has(sim.boss.state) });
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let left = 0, was = null, from = 0, lost = 0;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) { if (PUNISH.has(boss.state)) left = chance() < 0.15 ? 0 : 2; was = boss.state; }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
    }
    return { seconds: (game.tick - from) / 60, lost, defeated: boss.state === "defeated", staggers: boss.staggers, moves: boss.moves.length };
  });
  const mean = runs.reduce((s, r) => s + r.seconds, 0) / runs.length;
  return { mean: +mean.toFixed(1), runs };
}

// The Back Tally, staged: the bot avoids to the first Ledger Slam's punish, then the Vessel is set
// down 8 px behind his back as he rises from it. He answers with the tally, and the bot gets clear.
export function midasTally(phase = 1) {
  const { game, boss } = arena({ phase });
  const log = [];
  run(game, midasBot(game, { strike: false }), 6000, log, () => boss.opener >= 3 && boss.coins.length < V.collect.always && boss.state === "ready" && ["stuck", "settle", "stamped"].includes(log.at(-2)?.state));
  assert.equal(boss.state, "ready", "The staged tally needs a punish after the opener");
  game.player.place(boss.x - boss.face * (V.w / 2 + 8 + 4), ARENA.floor);
  game.player.b.facing = boss.face;
  const from = boss.moves.length;
  // The Vessel waits there until he answers, then the bot gets clear.
  const bot = midasBot(game, { strike: false });
  run(game, () => (boss.moves.length > from ? bot() : { move: 0 }), 200, log, () => boss.moves.length > from + 1 && boss.state === "ready");
  return { phase, lost: log.reduce((n, l) => n + l.lost, 0), move: boss.moves[from]?.move, trace: traceMoves(log, boss.moves).filter(t => t.move === "tally") };
}

// A full Collection (the phase-two cap, 16 coins spread over the floor) answered from every spot:
// on the floor by the bot (jump each coin, or step to his side), and on either ledge standing still.
export function midasCollection() {
  const spots = [];
  const coinsAt = Array.from({ length: V.coins.capTwo }, (_, i) => ARENA.walk[0] + 8 + i * ((ARENA.walk[1] - ARENA.walk[0] - 16) / (V.coins.capTwo - 1)));
  const staged = (x, feet, bx) => {
    const { game, boss } = arena({ phase: 2 });
    Object.assign(boss, { phase: 2, revealed: 1, opener: 3, last: "audit" });
    boss.b.x = bx - V.w / 2;
    boss.coins = coinsAt.map((cx, id) => ({ x: cx, x0: cx, rise0: 0, t: 99, id }));
    game.room.sealed = true;
    game.player.place(x, feet);
    boss.state = "collectTell"; boss.timer = 0; boss.counted = 0; boss.moves.push({ move: "collect", tick: game.tick, phase: 2 });
    return { game, boss };
  };
  for (const bx of [200, 320, 440]) {
    for (let x = ARENA.walk[0] + 6; x <= ARENA.walk[1] - 6; x += 12) {
      if (Math.abs(x - bx) < V.w / 2 + 8) continue;
      const { game, boss } = staged(x, ARENA.floor, bx), log = [];
      run(game, midasBot(game, { strike: false }), 140, log, () => boss.state === "count");
      assert.equal(boss.state, "count", "The Collection ends in the count");
      const lost = log.reduce((n, l) => n + l.lost, 0);
      assert.equal(lost, 0, `A full Collection from x ${x} (Midas at ${bx}) cost a Ward`);
      spots.push({ x, bx, jumps: log.filter((l, i) => i && l.feet < ARENA.floor - 1 && log[i - 1].feet >= ARENA.floor - 1).length });
    }
    for (const x of [64, 576]) {
      const { game, boss } = staged(x, ARENA.ledgeFeet, bx), log = [];
      run(game, () => ({ move: 0 }), 140, log, () => boss.state === "count");
      assert(boss.state === "count" && log.every(l => !l.lost), `Standing on the ledge at ${x} through a full Collection must be safe`);
    }
  }
  return { spots: spots.length, ledges: 2, kneel: V.collect.most };
}

// Where knocked coins come to rest: on the flat floor between the mounds, never on a shaft's lit
// patch, never inside the Vessel. Tried from every side and every Vessel spot.
export function midasCoinRests() {
  let tried = 0;
  for (let bx = 170; bx <= 470; bx += 20) for (let px = 60; px <= 590; px += 10) {
    const { game, boss } = arena({ fromDoor: false });
    Object.assign(boss, { revealed: 1, state: "ready", timer: 0 });
    boss.b.x = bx - V.w / 2; game.player.place(px, px < 96 || px > 544 ? ARENA.ledgeFeet : ARENA.floor);
    boss.hp -= 20; game.step({ move: 0 });
    for (const c of boss.coins) {
      tried++;
      assert(c.x >= ARENA.walk[0] && c.x <= ARENA.walk[1], `A coin came to rest off the flat floor at ${c.x}`);
      for (const s of ARENA.shafts) assert(Math.abs(c.x - s) >= V.coins.shaftClear - 1e-6, `A coin came to rest under the shaft at ${s}`);
      const p = game.player; assert(!(Math.abs(c.x - p.x) < p.b.w / 2 && p.feet >= ARENA.floor - 1), `A coin came to rest inside the Vessel at ${c.x}`);
    }
  }
  return { tried };
}

// Rising from a kneel (critic round 1): a Vessel over or in his kneeling body (pogoing his crown)
// is never struck as he stands; he rises over 12 ticks whatever the Vessel does (no hold to exploit),
// and a Vessel still inside him once he stands is pushed clear, unhurt. And the blow that takes him
// past half during the count lets the count finish before the burst.
export function midasRise() {
  const out = [];
  for (const kneel of ["count", "stamped", "kneel"]) for (const at of [1, 14, 30]) {
    const { game, boss } = arena({ fromDoor: false });
    Object.assign(boss, { revealed: 1, opener: 3 });
    boss.b.x = 320 - V.w / 2;
    boss.state = kneel; boss.timer = 0; boss.countFor = 30;
    const h0 = kneel === "count" ? V.collect.kneelH : V.audit.kneelH;
    boss.b.h = h0; boss.b.y = ARENA.floor - h0;
    game.room.sealed = true;
    const hs = [];
    for (let i = 0; i < 140 && boss.state !== "ready"; i++) {
      // Held just over his top (1, 14, 30 px up): as a pogo leaves the Vessel at the moment he stands.
      if (boss.state !== "ready") { game.player.place(320, ARENA.floor - h0 - at); game.player.b.vy = 0; game.player.invul = 0; }
      const hp = game.player.hp;
      game.step({ move: 0 });
      assert.equal(game.player.hp, hp, `A Vessel at ${at} over him as he rises from the ${kneel} was struck`);
      if (boss.state === "rise") hs.push(boss.b.h);
    }
    assert.equal(boss.state, "ready", `He stands from the ${kneel}`);
    assert(hs.length >= V.rise - 1 && hs.every((h, i) => !i || h - hs[i - 1] <= 4), `He rises from the ${kneel} over ${V.rise} ticks, never in one`);
    assert(!(Math.abs(game.player.x - boss.x) < V.w / 2 + game.player.b.w / 2 && game.player.feet > boss.b.y), "A Vessel left inside him is pushed clear");
    const hp = game.player.hp; game.step({ move: 0 }); assert.equal(game.player.hp, hp, "Pushed clear, the Vessel is unhurt");
    out.push({ kneel, at, rose: hs.length });
  }
  // Inside him as he stands, at either edge of the walk (critic round 3): pushed out onto the open
  // floor, never into a coin mound, and free to walk away either way unhurt.
  for (const [bx, vx] of [[ARENA.walk[0] + V.w / 2, ARENA.walk[0] + 4], [ARENA.walk[1] - V.w / 2, ARENA.walk[1] - 4], [320, 330], [320, 310]]) {
    for (const dir of [1, -1]) {
      const { game, boss } = arena({ fromDoor: false });
      Object.assign(boss, { revealed: 1, opener: 3 });
      boss.b.x = bx - V.w / 2; boss.state = "stamped"; boss.timer = 0;
      boss.b.h = V.audit.kneelH; boss.b.y = ARENA.floor - V.audit.kneelH;
      game.room.sealed = true;
      for (let i = 0; i < 200 && boss.state !== "ready"; i++) { game.player.place(vx, ARENA.floor); game.player.invul = 0; game.step({ move: 0 }); }
      const P = game.player, hp = P.hp, x0 = P.x;
      assert(P.x >= ARENA.walk[0] && P.x <= ARENA.walk[1], `Pushed out at x ${P.x.toFixed(0)}: onto the open walk`);
      // Walk away from him (whichever side the push left it on), then the other way back to him.
      const away = Math.sign(P.x - boss.x);
      for (let i = 0; i < 12; i++) { game.step({ move: dir === 1 ? away : 0 }); assert.equal(P.hp, hp, `Pushed out beside him at ${bx}, the Vessel is struck`); }
      if (dir === 1) assert(Math.abs(P.x - x0) > 6, `Pushed out at ${bx}, the Vessel can walk away`);
    }
  }
  // The burst waits for the count.
  const { game, boss } = arena({ fromDoor: false });
  Object.assign(boss, { revealed: 1, opener: 3, state: "count", timer: 0, countFor: 60 });
  boss.hp = boss.maxHp / 2 + 5;
  game.player.place(200, ARENA.floor);
  boss.hp -= 20; game.step({ move: 0 });
  assert.equal(boss.state, "count", "A blow past half during the count does not cut it short");
  for (let i = 0; i < 120 && boss.state !== "burst"; i++) game.step({ move: 0 });
  assert.equal(boss.state, "burst", "He bursts once he is up");
  return out;
}

// His second look (4.11), every tick of every move, both ways about: each number finite, nothing under the floor;
// he never vanishes or halves from one tick to the next but in a turn; his arms start at the two edges of him and
// never stretch; the slammed ledger lands inside its reach; and he goes down when he falls.
export function midasDrawn() {
  let ticks = 0, most = 0;
  for (const phase of [1, 2]) for (const move of ["slam", "weigh", "audit", "collect", "tally", "dividend", "kneel", "burst", "fall"]) for (const side of [-1, 1]) {
    if ((move === "dividend" && phase === 1) || (move === "burst" && phase === 2)) continue;
    const { game, boss: a } = arena(), p = game.player, vx = 320 + (move === "tally" ? -side * 50 : side * 90); let was = 0, seen = new Set();
    Object.assign(a, { revealed: -1000, opener: 3, phase, face: side, state: "ready", timer: 0 }); if (phase === 2) a.hp = a.seenHp = a.maxHp / 2 - 20;
    a.b.x = 320 - V.w / 2; p.place(vx, ARENA.floor);
    if (move === "kneel") { a.hits = Array(5).fill(game.tick); a.staggerFrom = -1; } else if (move === "burst") a.hp = a.maxHp / 2; else if (move === "fall") a.hp = 0;
    else { if (move === "collect") a.coins = Array.from({ length: 5 }, (_, i) => ({ x: 200 + i * 60, x0: 0, rise0: 0, t: 99, id: i })); midasStart(a, move, game); }
    for (let i = 0; i < 240; i++) {
      p.hp = 3; p.invul = 9; p.place(vx, ARENA.floor); game.step({ move: 0 }); seen.add(a.state); ticks++;
      let area = 0, top = 0, n = 0; const at = `${move}: ${a.state} ${a.timer}`;
      drawMidas((x, y, w, h, c, m) => { n++; area += w * h; top = Math.max(top, ARENA.floor - y); assert([x, y, w, h, m.z, m.e, ...c].every(Number.isFinite) && w > 0 && h > 0 && y + h <= ARENA.floor, `${at}: drawn at ${x}, ${y}, ${w} x ${h}`); }, a, game.tick);
      most = Math.max(most, n);
      if (a.state === "turn") was = 0; else { assert(!was || (area > was * 0.65 && area < was * 1.5), `${at} draws ${area} px after ${was}`); was = area; }
      const q = midasPose(a, game.tick), sh = shoulders(q), mid = (sh.near[0] + sh.far[0]) / 2;
      assert(sh.near[0] <= mid - 9 && sh.far[0] >= mid + 9, `${at}: his shoulders are at the edges of him`);
      for (const arm of ["near", "far"]) { const l = Math.hypot(q[arm][0] - sh[arm][0], q[arm][1] - sh[arm][1]); assert(l <= 41, `${at}: the ${arm} arm stretches ${l.toFixed(1)} px`); }
      if (a.state === "stuck" && a.timer < 10) assert(q.book.h <= 3 && q.book.dx + 9 <= V.w / 2 + V.slam.reach, `${at}: the ledger is on the floor, in reach`);
      if (a.state === "defeated" && game.tick - a.defeatedAt > 12) assert(top < 66, `Fallen, he stands ${top} px`);
      if (a.state === "ready" && a.timer > 4) { assert(top > 78 && top < 92, `Standing, he is ${top} px`); break; }
    }
    assert(move === "fall" || seen.size > 1, `${move} was played`);
  }
  assert(most < 3600, `${most} rects`);
  return { ticks, most };
}

export function midasChecks() {
  const picture = midasDrawn();
  // The reveal and the seal.
  const { game, boss } = arena();
  assert(!boss.canTakeHit, "Weighing at the scale he is out of reach");
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant", "The seal waits until the Vessel steps down");
  for (let i = 0; i < 120 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Stepping down drops the seal and starts the reveal");
  const sealedAt = game.tick;
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 0 });
  assert.equal(boss.revealed - sealedAt, V.reveal.glare, "The reveal runs to the glare before the first move");
  assert.equal(boss.coins.length, V.coins.reveal, "The reveal scatters the first coins");
  assert(boss.canTakeHit, "He can be struck once he turns");

  const p1 = midasAvoidance(1), p2 = midasAvoidance(2), win = midasWin(), tally = [midasTally(1), midasTally(2)];
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  for (const r of tally) { assert.equal(r.move, "tally", `Standing behind him in phase ${r.phase} must draw the Back Tally`); assert.equal(r.lost, 0); }
  assert(win.defeated, "The win replay must bring Midas-Vane to his knees");
  assert.equal(win.lost, 0, "The win replay loses no Ward");
  assert(win.staggers >= 1, "Five quick hits make him kneel");
  assert(p2.log.some(l => l.state === "burst"), "At half HP his placket bursts");
  for (const m of ["audit", "slam", "collect", "weigh"]) assert(p1.seen.includes(m), `Phase one shows the ${m}`);
  assert(p2.seen.includes("dividend"), "Dividend joins in phase two");
  // Every tell shown in full before its move is active, and every move leaves a punish.
  const all = [...p1.trace, ...p2.trace, ...win.trace, ...tally.flatMap(t => t.trace)].filter(t => t.complete && t.active > 0);
  const tellOf = { slam: V.slam.tell, weigh: V.weigh.tell, audit: V.audit.tell, collect: V.collect.tell, tally: V.tally.tell, dividend: V.dividend.tell };
  for (const t of all) {
    assert(t.tell >= tellOf[t.move], `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= 16, `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  // The count grows with the coins it took back.
  for (const t of all.filter(t => t.move === "collect")) assert(t.punish >= Math.min(V.collect.most, V.collect.base + V.collect.per * t.coins) - 1, `A Collection of ${t.coins} coins left a count of ${t.punish}`);
  const collection = midasCollection(), rests = midasCoinRests(), pace = midasPace(), rise = midasRise();
  assert(pace.mean >= 95 && pace.mean <= 110, `A practised clear takes ${pace.mean} s`);
  assert(pace.runs.every(r => r.defeated && r.lost === 0), "Every practised clear brings him down with no Ward lost");
  // A Keeper brought to his knees stays down: resting does not bring him back.
  win.game.rest({ x: 180, feet: ARENA.floor });
  assert(!win.game.room.actors.some(a => a.kind === "midas" && a.alive), "Resting does not raise a defeated Midas-Vane");
  assert(!win.game.room.sealed, "The door opens at the kneel");
  const moves = ["slam", "weigh", "audit", "collect", "tally", "dividend"];
  const windows = Object.fromEntries(moves.map(m => {
    const ts = all.filter(t => t.move === m);
    const range = k => ts.length ? [Math.min(...ts.map(t => t[k])), Math.max(...ts.map(t => t[k]))] : null;
    return [m, { count: ts.length, tell: range("tell"), active: range("active"), punish: range("punish") }];
  }));
  return { picture,
    avoidance: [p1, p2].map(r => ({ phase: r.phase, moves: r.moves, seen: r.seen, lost: r.lost })),
    tally: tally.map(t => ({ phase: t.phase, move: t.move, lost: t.lost })),
    win: { seconds: +((win.ticks) / 60).toFixed(1), lost: win.lost, hits: win.hits, staggers: win.staggers, moves: win.moves },
    pace: { mean: pace.mean, range: [Math.min(...pace.runs.map(r => r.seconds)), Math.max(...pace.runs.map(r => r.seconds))].map(s => +s.toFixed(1)) },
    collection, rests, rise, windows,
  };
}
