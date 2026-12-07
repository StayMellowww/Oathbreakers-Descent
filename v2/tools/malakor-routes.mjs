// Malakor's proof (Milestone 3.6), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade:
//   - a reactive bot that answers each move from what the game shows (the boss's state and tell
//     timer, the marks on the floor), by looking a short way ahead with the real Vessel and the
//     real boss logic (clones of both, stepped with the game's own code) and taking a plan that
//     loses no Ward;
//   - the avoidance replays (the bot never strikes) through phase one and phase two;
//   - the win replay (the bot strikes only in the punish windows) from the door to the kneel;
//   - a trace of every move's tell, active and punish windows as they happened.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { ARENA, M, malakorHazards } from "../src/game/malakor.js";

// ---- Cloning for the lookahead -------------------------------------------------------------------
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

// Step a cloned Vessel and boss together for `ticks`, inputs from plan(k, sim). Returns the Wards
// lost, the hits landed and where the Vessel ended.
export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(game.room.actors.find(a => a.kind === "malakor"));
  player.cue = () => {}; player.report = () => {};
  const fake = {
    player, tick: game.tick, cue() {}, camera: { landing: 0 },
    room: { sealed: true, anvilBroken: game.room.anvilBroken, map: { cells: new Map() }, actors: [boss] },
  };
  const hp0 = player.hp, bossHp0 = boss.hp, sim = { player, boss, k: 0 };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    sim.k = k;
    fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    if (player.hp < hp0 && lostAt === null) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hits: bossHp0 - boss.hp, x: player.x, grounded: player.b.grounded, boss };
}

// ---- The bot ----------------------------------------------------------------------------------
const PUNISH = new Set(["gather", "pull", "stun", "kneel", "hack", "roar"]);
const HORIZON = 64;

// Candidate plans: stand, run either way, run or stand then jump at a delay, jump and pogo off
// the boss when over him, and (when striking is allowed) strike toward him.
export function plans(game, strike) {
  const out = [];
  const towards = sim => Math.sign(sim.boss.x - sim.player.x) || 1;
  const over = sim => { const b = sim.boss.b, p = sim.player; return p.x > b.x - 4 && p.x < b.x + b.w + 4 && p.feet < b.y && p.b.vy > 0; };
  const air = !game.player.b.grounded;
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    out.push({ name: `drift${dir}`, f: (k, sim) => ({ move: dir, ...(over(sim) && !sim.player.action ? { command: "attack", down: true } : {}) }) });
    if (air) continue; // a jump pressed in the air is only buffered; the air plans steer and pogo
    for (const j of [0, 2, 4, 6, 9, 12, 16, 20, 26]) {
      out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
      out.push({ name: `pogo${dir}@${j}`, jump: j, f: (k, sim) => ({ move: dir, ...(k === j ? { jump: true } : {}), ...(k > j && over(sim) && !sim.player.action ? { command: "attack", down: true } : {}) }) });
    }
  }
  if (strike) {
    for (const after of [0, -1, 1]) {
      out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
        const t = towards(sim);
        if (k < 30) {
          const edge = Math.abs(sim.boss.x - sim.player.x) - M.w / 2;
          if (edge > 18) return { move: t };
          if (!sim.player.action && sim.player.b.facing !== t) return { move: t };
          return sim.player.action ? { move: 0 } : { move: 0, command: "attack" };
        }
        return { move: after === 0 ? 0 : after * t };
      } });
    }
  }
  return out;
}

// Where the bot would like to be: in reach when he is open, otherwise a measured distance in
// front of him (far enough to jump a sweep and outrun a slam, short of the charge band).
function score(game, r, plan, strike) {
  const boss = game.room.actors.find(a => a.kind === "malakor");
  const gap = Math.abs(r.boss.x - r.x) - M.w / 2;
  let s = 0;
  if (strike && PUNISH.has(boss.state) && boss.state !== "roar") s += r.hits * 40 - Math.max(0, gap - 16);
  // Every third move it stands off past the charge band, so the Brand Charge comes too.
  else s -= Math.abs(gap - (boss.moves.length % 3 === 2 ? 230 : 120)) * 0.5;
  // Behind him is where the Back-Hack lives; keep to his front.
  if (Math.sign(r.x - r.boss.x) !== r.boss.face && gap < 64) s -= 30;
  s -= Math.max(0, ARENA.left + 24 - r.x, r.x - (ARENA.right - 24)) * 2; // away from the walls (impacts)
  if (plan.jump !== undefined) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function malakorBot(game, { strike = true } = {}) {
  // The plan in hand and how far into it the bot is. It is checked every tick (one lookahead) and
  // kept while it stays safe; every 8 ticks, or the moment it stops being safe, the bot looks again.
  let current = null;
  const stats = { replans: 0, unsafe: [] };
  function decide() {
    const boss = game.room.actors.find(a => a.kind === "malakor");
    const real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, strike)) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost) continue;
      const s = score(game, r, p, strike);
      if (!best || s > best.s) best = { p, s };
    }
    if (!best) {
      // Nothing is safe: take the plan that is hit latest (and record it).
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

// ---- Runs -------------------------------------------------------------------------------------
// One tick of the real game with the bot's input, and a per-tick log of the boss.
function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = game.room.actors.find(a => a.kind === "malakor");
    const input = decide();
    const hp = game.player.hp;
    game.step(input);
    if (boss) log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, hazards: boss.alive ? malakorHazards(boss).map(h => h.kind) : [], lost: hp - game.player.hp, px: game.player.x });
  }
}

// Every move's windows, from the per-tick log: the tell (ticks in its tell state), the active
// window (ticks any of its hurting shapes were out) and the punish (ticks from the last active
// tick until he could act again). A move cut off by a stagger, the roar or the end is not complete.
const TELLS = { sweep: ["sweepTell"], slam: ["slamTell"], leap: ["slamTell"], charge: ["chargeTell"], hack: ["hackTell"] };
const KINDS = { sweep: ["chain"], slam: ["slam", "wave"], leap: ["slam", "wave", "column"], charge: ["impact"], hack: ["hack"] };
const RECOVER = { sweep: "gather", slam: "pull", leap: "pull", charge: "stun", hack: "hack" };
export function traceMoves(log, moves) {
  const out = [];
  for (const [i, m] of moves.entries()) {
    if (m.move === "turn") continue;
    const end = moves[i + 1]?.tick ?? log.at(-1).tick + 1;
    const span = log.filter(l => l.tick >= m.tick && l.tick < end);
    const tell = span.filter(l => TELLS[m.move].includes(l.state)).length;
    const active = span.filter(l => (m.move === "charge" && l.state === "charge") || l.hazards.some(h => KINDS[m.move].includes(h))).length;
    const punish = span.filter(l => l.state === RECOVER[m.move] && !(m.move === "hack" && l.timer <= M.hack.active)).length;
    out.push({ move: m.move, tick: m.tick, phase: m.phase, tell, active, punish, complete: Boolean(moves[i + 1]) && !span.some(l => ["kneel", "roar", "defeated"].includes(l.state)) });
  }
  return out;
}

function arena({ phase = 1 } = {}) {
  const game = new Practice(() => {}, "cinder-anvil");
  game.player.place(56, ARENA.floor);
  game.player.b.facing = 1;
  const boss = game.room.actors.find(a => a.kind === "malakor");
  if (phase === 2) boss.hp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}

// Avoidance: the bot never strikes; every move of the phase comes and goes without a Ward lost.
export function malakorAvoidance(phase, ticks = 2600) {
  const { game, boss } = arena({ phase });
  const log = [];
  run(game, malakorBot(game, { strike: false }), ticks, log);
  const lost = log.reduce((n, l) => n + l.lost, 0);
  const seen = new Set(boss.moves.map(m => m.move));
  return { phase, ticks, lost, moves: boss.moves.length, seen: [...seen], trace: traceMoves(log, boss.moves), boss, game, log };
}

// The win: from the door, the bot walks in, the seal drops, and it fights to the kneel.
export function malakorWin(ticks = 9000) {
  const { game, boss } = arena();
  const log = [];
  run(game, malakorBot(game, { strike: true }), ticks, log, () => boss.state === "defeated");
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { ticks: game.tick, lost, defeated: boss.state === "defeated", hits: log.filter((l, i) => i > 0 && l.hp < log[i - 1].hp).length, staggers: boss.staggers, moves: boss.moves.length, trace: traceMoves(log, boss.moves), boss, game, log };
}

// The Back-Hack, staged: the bot avoids the fight to the first slam's pull, then the Vessel is
// set down 8 px behind his back as he rises from it. He answers with the hack (or turns), and the bot gets clear.
export function malakorHack(phase = 1) {
  const { game, boss } = arena({ phase });
  const log = [], bot = malakorBot(game, { strike: false });
  run(game, bot, 3000, log, () => boss.state === "ready" && log.at(-2)?.state === "pull");
  assert.equal(boss.state, "ready", "The staged hack needs a slam's pull");
  const back = boss.x - boss.face * (M.w / 2 + 8 + 4);
  game.player.place(back, ARENA.floor);
  game.player.b.facing = boss.face;
  const from = boss.moves.length;
  run(game, malakorBot(game, { strike: false }), 200, log, () => boss.moves.length > from + 1 && boss.state === "ready");
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { phase, lost, move: boss.moves[from]?.move, trace: traceMoves(log, boss.moves).filter(t => t.move === "hack"), boss };
}

export function malakorProof() {
  const p1 = malakorAvoidance(1), p2 = malakorAvoidance(2), win = malakorWin(), hack = [malakorHack(1), malakorHack(2)];
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  for (const r of hack) {
    assert.equal(r.move, "hack", `Standing behind him in phase ${r.phase} must draw the Back-Hack`);
    assert.equal(r.lost, 0, `The Back-Hack in phase ${r.phase} must be avoidable`);
  }
  assert(win.defeated, "The win replay must bring Malakor to his knees");
  return { p1, p2, win, hack };
}

// The fight's rules, checked directly, and the replays summed up for the verifier.
export function malakorChecks() {
  // The reveal and the seal: out of reach and the door open while he works; the seal drops when
  // the Vessel is well inside; the turn and glare run their length; the door opens again at the kneel.
  const { game, boss } = arena();
  assert(!boss.canTakeHit, "Malakor kneeling at his work is out of reach");
  game.player.place(100, ARENA.floor);
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant", "The seal waits until the Vessel is past the door's landing");
  for (let i = 0; i < 20 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Stepping in drops the seal and starts the reveal");
  const sealedAt = game.tick;
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 0 });
  assert.equal(boss.revealed - sealedAt, M.reveal.glare, "The reveal runs to the glare before the first move");
  assert(boss.canTakeHit, "He can be struck once he turns");
  game.player.place(40, ARENA.floor);
  for (let i = 0; i < 4; i++) game.step({ move: 0, up: i === 1 });
  assert.equal(game.room.id, "cinder-anvil", "The sealed door does not open");

  const proof = malakorProof();
  const { p1, p2, win, hack } = proof;
  // Every tell is shown in full before its move is active, and every move leaves a punish.
  const all = [...p1.trace, ...p2.trace, ...win.trace, ...hack.flatMap(h => h.trace)].filter(t => t.complete && t.active > 0);
  const tellOf = { sweep: M.sweep.tell, slam: M.slam.tell, leap: M.slam.tell, charge: M.charge.tell, hack: M.hack.tell };
  for (const t of all) {
    assert(t.tell >= tellOf[t.move], `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= 16, `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  // Overheat at half: the roar, then the anvil breaks on the first slam and the rain falls clear.
  const roar = p2.log.find(l => l.state === "roar");
  assert(roar, "At half HP he roars into phase two");
  assert(p2.game.room.anvilBroken, "The first phase-two slam breaks the anvil-altar");
  assert(p2.seen.includes("leap"), "The Brand Leap joins in phase two");
  assert(win.staggers >= 1, "Five quick hits make him kneel");
  assert.equal(win.lost, 0, "The win replay loses no Ward");
  // A boss brought to his knees stays down: resting or dying does not bring him back.
  win.game.rest({ x: 100, feet: ARENA.floor });
  assert(!win.game.room.actors.some(a => a.kind === "malakor" && a.alive), "Resting does not raise a defeated Malakor");
  const moves = ["sweep", "slam", "charge", "hack", "leap"];
  const windows = Object.fromEntries(moves.map(m => {
    const ts = all.filter(t => t.move === m);
    const range = k => [Math.min(...ts.map(t => t[k])), Math.max(...ts.map(t => t[k]))];
    return [m, { count: ts.length, tell: range("tell"), active: range("active"), punish: range("punish") }];
  }));
  return {
    avoidance: [p1, p2].map(r => ({ phase: r.phase, ticks: r.ticks, moves: r.moves, seen: r.seen, lost: r.lost })),
    hack: hack.map(h => ({ phase: h.phase, move: h.move, lost: h.lost })),
    win: { ticks: win.ticks, lost: win.lost, hits: win.log.filter((l, i) => i > 0 && l.hp < win.log[i - 1].hp).length, staggers: win.staggers, moves: win.moves },
    windows,
  };
}
