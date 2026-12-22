// Obediah's proof (Milestone 4.7d), replayed with the production controller, zero Relics, zero Soul
// and the Oathblade. Midas-Vane's method (tools/midas-routes.mjs): a reactive bot that looks a short
// way ahead with clones of the real Vessel and the real boss and takes a plan that loses no Ward;
// avoidance through both phases; a win from the door to the fall; a practised pace; a trace of every
// move's tell, active and punish windows; and the clock's rules (tightening, slowing, the sleep, every
// move on a beat) checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { ARENA, V, bob, handLine, obediahHazards, obediahStart } from "../src/game/obediah.js";
import { drawObediah, obediahPose } from "../src/game/obediah-art.js";
import { DIAL } from "../src/game/obediah-sculpt.js";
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
const bossOf = game => game.room.actors.find(a => a.kind === "obediah");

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

// His openings: the Key Sweep's back turned, the wind, the hand stuck, the Stopped Hour spent, the
// stagger and the sleep.
export const open = a => (a.state === "sweep" && a.timer > V.sweep.active) || ["wind", "handStuck", "spent", "kneel", "sleep"].includes(a.state);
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
  // Skipping the lowered pendulum: hold a distance from him and jump each time the bob comes low
  // towards the Vessel, as many times as it takes (once it has started, a plan can jump again).
  const coming = (sim, lead) => {
    const b = sim.boss;
    if (b.phase !== 2 || b.len < V.pendulum.lenTwo - 1) return false;
    const now = bob(b), dir = Math.sign(Math.cos(b.phi)) * Math.sign(b.swing), p = sim.player;
    const ahead = bob({ ...b, phi: b.phi + lead * Math.PI / b.tempo * (b.state === "stopped" ? 2 : 1), len: b.len, swing: b.swing });
    return ahead.y + ahead.r > p.feet - 22 && Math.abs(ahead.x - p.x) < 16 + now.r && dir !== 0;
  };
  // A short hop (released once it is `hop` px up) clears the bob and is down again inside a beat.
  for (const want of [24, 60]) for (const lead of [4, 7, 10]) for (const hop of [16, 99]) out.push({ name: `skip${want}/${lead}/${hop}`, jump: 0, f: (k, sim) => {
    const gap = Math.abs(sim.boss.x - sim.player.x) - V.w / 2, t = towards(sim), p = sim.player;
    const input = { move: p.b.grounded ? (gap > want + 4 ? t : gap < want - 4 ? -t : 0) : 0 };
    if (p.b.grounded && coming(sim, lead)) input.jump = true;
    if (!p.b.grounded && p.b.vy < 0 && ARENA.floor - p.feet >= hop) input.release = true;
    const edge = gap;
    if (strike && !sim.player.b.grounded && edge <= 16 && !sim.player.action && canCut(sim) && sim.player.b.facing === t) input.command = "attack";
    return input;
  } });
  // Close to (or back off to) a distance from his front, then hold there.
  if (!air) for (const want of [24, 60, 130, 220]) out.push({ name: `to${want}`, f: (k, sim) => {
    const gap = Math.abs(sim.boss.x - sim.player.x) - V.w / 2, t = towards(sim);
    return { move: gap > want + 4 ? t : gap < want - 4 ? -t : 0 };
  } });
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
    // Over the lowered pendulum and onto him: jump at j, cut in the air once in reach.
    if (!air) for (const j of [0, 4, 9, 16, 26]) out.push({ name: `leapcut@${j}`, strike: true, jump: j, f: (k, sim) => {
      const t = towards(sim), edge = Math.abs(sim.boss.x - sim.player.x) - V.w / 2;
      const input = { move: edge > 10 ? t : 0, ...(k === j ? { jump: true } : {}) };
      if (k > j && edge <= 16 && !sim.player.action && canCut(sim) && sim.player.b.facing === t) input.command = "attack";
      return input;
    } });
  }
  return out;
}

// Where the bot would like to be: in reach when he is open; otherwise at a distance that varies
// with the move count (close, middle, far), so every move comes; never at a wall.
function score(game, r, plan, strike) {
  const boss = bossOf(game);
  const gap = Math.abs(r.boss.x - r.x) - V.w / 2;
  let s = 0;
  if (strike && open(boss)) s += r.hits * 40 - Math.max(0, gap - 14);
  // Avoiding, it stands close, middling and far in turn so every move comes; fighting, it keeps close.
  else s -= Math.abs(gap - (strike ? [24, 24, 60] : [30, 130, 220])[boss.moves.length % 3]) * 0.5;
  s -= Math.max(0, ARENA.left + 24 - r.x, r.x - ARENA.right + 24) * 0.6;
  if (plan.jump !== undefined) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function obediahBot(game, { strike = true, canCut } = {}) {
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
    // In from the door until he wakes; then the bot fights.
    const input = boss?.state === "dormant" ? { move: 1 } : decide();
    const hp = game.player.hp;
    game.step(input);
    if (boss) log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, tempo: boss.tempo, beat: boss.beat,
      hazards: boss.alive ? obediahHazards(boss).map(h => h.kind) : [], lost: hp - game.player.hp, px: game.player.x, feet: game.player.feet, bx: boss.x, face: boss.face });
  }
}

const TELLS = { sweep: "sweepTell", weight: "weightTell", hand: "handTell", stopped: "stoppedTell" };
const KINDS = { sweep: ["sweep"], weight: ["weight", "drag"], hand: ["hand"], stopped: ["stopped"] };
const RECOVER = { sweep: "sweep", weight: "wind", hand: "handStuck", stopped: "spent" };
export function traceMoves(log, moves) {
  const out = [];
  for (const [i, m] of moves.entries()) {
    if (m.move === "turn") continue;
    const end = moves[i + 1]?.tick ?? log.at(-1).tick + 1;
    const span = log.filter(l => l.tick >= m.tick && l.tick < end);
    const tell = span.filter(l => l.state === TELLS[m.move]).length;
    const active = span.filter(l => l.hazards.some(h => KINDS[m.move].includes(h))).length;
    const punish = span.filter(l => l.state === RECOVER[m.move] && !(m.move === "sweep" && l.timer <= V.sweep.active)).length;
    out.push({ move: m.move, tick: m.tick, phase: m.phase, tempo: m.tempo, tell, active, punish,
      complete: Boolean(moves[i + 1]) && !span.some(l => ["kneel", "sleep", "lowering", "defeated"].includes(l.state)) });
  }
  return out;
}

export function arena({ phase = 1, fromDoor = true } = {}) {
  const game = new Practice(() => {}, "dormitory");
  const at = arrivalAt(game.room, 1);
  game.player.place(fromDoor ? at.x : 180, ARENA.floor);
  game.player.b.facing = 1;
  const boss = bossOf(game);
  if (phase === 2) boss.hp = boss.seenHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}

export function obediahAvoidance(phase, ticks = 3600) {
  const { game, boss } = arena({ phase });
  const log = [];
  const bot = obediahBot(game, { strike: false });
  run(game, bot, ticks, log);
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { phase, ticks, lost, moves: boss.moves.length, seen: [...new Set(boss.moves.map(m => m.move))], trace: traceMoves(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

export function obediahWin(ticks = 16000) {
  const { game, boss } = arena();
  const log = [];
  const bot = obediahBot(game, { strike: true });
  run(game, bot, ticks, log, () => boss.state === "defeated");
  const lost = log.reduce((n, l) => n + l.lost, 0);
  return { ticks: game.tick, lost, defeated: boss.state === "defeated", hits: log.filter((l, i) => i > 0 && l.hp < log[i - 1].hp).length,
    staggers: boss.staggers, sleeps: boss.sleeps, moves: boss.moves.length, trace: traceMoves(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

// The length he is tuned to, measured as Midas-Vane's was: a practised player who reacts late (no
// cut in an opening's first 10 ticks), takes two cuts an opening at most and lets about one opening
// in seven go by. The design asks for 95 to 110 seconds from the reveal to the fall.
export function obediahPace(seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888]) {
  const runs = seeded("obediah", seeds, seed => {
    const { game, boss } = arena();
    const bot = obediahBot(game, { strike: true, canCut: sim => left > 0 && sim.boss.timer >= 10 && open(sim.boss) });
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let left = 0, was = null, from = 0, lost = 0;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) { if (open(boss) || boss.state === "sweep") left = chance() < 0.15 ? 0 : 2; was = boss.state; }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
    }
    return { seconds: (game.tick - from) / 60, lost, defeated: boss.state === "defeated", staggers: boss.staggers, sleeps: boss.sleeps, moves: boss.moves.length };
  });
  const mean = runs.reduce((s, r) => s + r.seconds, 0) / runs.length;
  return { mean: +mean.toFixed(1), runs };
}

// The clock's rules, staged: unhit it tightens 2 a beat-pair of seconds to its floor; each blow
// slows it 3; run down to 72 he sleeps (once per 12 s) and wakes at 56; tells and recoveries keep
// their floors at the fastest tempo; and every move he starts, he starts on a beat.
export function obediahClock() {
  const { game, boss } = arena({ fromDoor: false });
  Object.assign(boss, { revealed: 1, opener: 3, state: "ready", timer: 0, lastHit: game.tick });
  boss.b.x = 400 - V.w / 2; game.room.sealed = true;
  game.player.place(80, ARENA.ledgeFeet);
  const tempos = [];
  for (let i = 0; i < 1800; i++) { game.player.invul = 99; game.player.hp = 3; game.step({ move: 0 }); tempos.push(boss.tempo); }
  assert.equal(Math.min(...tempos), V.tempo.fast, "Left unhit, the clock tightens to its floor");
  assert.equal(tempos[V.tempo.every - 2], V.tempo.start, "The clock holds its tempo for the first two seconds");
  assert.equal(tempos[V.tempo.every + 1], V.tempo.start - V.tempo.tighten, "Two seconds unhit tighten it by 2");
  // Blows slow it; at the slowest he sleeps.
  const s = arena({ fromDoor: false });
  Object.assign(s.boss, { revealed: 1, opener: 3, state: "ready", timer: 0, tempo: 60 });
  s.game.room.sealed = true; s.game.player.place(80, ARENA.ledgeFeet);
  const slowed = [];
  for (let n = 0; n < 4; n++) { s.boss.hp -= 20; s.game.step({ move: 0 }); slowed.push(s.boss.tempo); }
  assert.deepEqual(slowed, [63, 66, 69, 72], "Each blow slows the clock by 3 to 72");
  assert.equal(s.boss.state, "sleep", "Run down to 72, he sleeps standing");
  assert.equal(s.boss.b.h, V.sleep.h, "Asleep, his body is low enough to pogo");
  for (let i = 0; i < V.sleep.ticks + 2; i++) s.game.step({ move: 0 });
  assert.equal(s.boss.tempo, V.tempo.wake, "He wakes with the clock rewound to 56");
  for (let n = 0; n < 6; n++) { s.boss.hp -= 20; s.game.step({ move: 0 }); }
  assert.notEqual(s.boss.state, "sleep", "He sleeps at most once in 12 seconds");
  // The fastest tempo keeps the tells' and recoveries' floors.
  const f = arena({ fromDoor: false });
  Object.assign(f.boss, { revealed: 1, opener: 3, state: "ready", timer: 0, tempo: V.tempo.fastTwo, phase: 2, last: null });
  f.game.room.sealed = true;
  const fast = {};
  for (const [move, tell] of [["sweep", "sweepTell"], ["weight", "weightTell"], ["hand", "handTell"]]) {
    f.boss.b.x = 400 - V.w / 2; f.boss.face = -1; f.game.player.place(330, ARENA.floor);
    obediahStart(f.boss, move, f.game);
    let n = 0;
    while (f.boss.state === tell && n < 200) { f.boss.tempo = V.tempo.fastTwo; f.game.player.invul = 99; f.game.player.hp = 3; f.game.step({ move: 0 }); n++; }
    fast[move] = n;
  }
  assert(fast.sweep >= 18 && fast.weight >= 30 && fast.hand >= 30, `At the fastest tempo the tells keep their floors: ${JSON.stringify(fast)}`);
  return { floor: Math.min(...tempos), slowed, fast };
}

// Every move begins on a beat of the pendulum.
export function onBeat(log, moves) {
  for (const m of moves) {
    const l = log.find(l => l.tick === m.tick);
    if (!l || m.move === "turn") continue;
    assert(l.beat, `${m.move} at ${m.tick} began off the beat`);
  }
}

// Every move, from every floor spot (every 40 px) and both ledges, at the fastest and the slowest
// tempo, in both phases: the bot (no strikes) answers it to its recovery without a Ward lost. In
// phase two he stands in a side band, the lowered pendulum swinging, and the Stopped Hour is tried.
export function obediahSpots() {
  const spots = [];
  for (const phase of [1, 2]) for (const tempo of ["fast", "slow"]) for (const move of phase === 1 ? ["sweep", "weight", "hand"] : ["sweep", "weight", "hand", "stopped"]) {
    const bx = phase === 1 ? 320 : 491;
    const xs = [];
    for (let x = ARENA.left + 12; x <= ARENA.right - 12; x += 40) if (Math.abs(x - bx) >= V.w / 2 + 10) xs.push([x, ARENA.floor]);
    xs.push([64, ARENA.ledgeFeet], [576, ARENA.ledgeFeet]);
    for (const [x, feet] of xs) {
      const { game, boss } = arena({ fromDoor: false });
      const t = tempo === "fast" ? (phase === 2 ? V.tempo.fastTwo : V.tempo.fast) : V.tempo.slow - 1;
      Object.assign(boss, { revealed: 1, opener: 3, phase, state: "ready", timer: 0, tempo: t, lastHit: game.tick, face: Math.sign(x - bx) || -1, side: Math.sign(bx - 320) });
      if (phase === 2) Object.assign(boss, { hp: boss.maxHp / 2 - 20, seenHp: boss.maxHp / 2 - 20, len: V.pendulum.lenTwo, swing: V.pendulum.swingTwo, sleptAt: game.tick });
      else boss.sleptAt = game.tick;
      boss.b.x = bx - V.w / 2; game.room.sealed = true;
      game.player.place(x, feet);
      obediahStart(boss, move, game);
      const recover = { sweep: "turn", weight: "wind", hand: "handStuck", stopped: "spent" }[move];
      const log = [];
      run(game, obediahBot(game, { strike: false }), 400, log, () => boss.state === recover);
      assert.equal(boss.state, recover, `${move} from ${x} reaches its recovery`);
      const lost = log.reduce((n, l) => n + l.lost, 0);
      assert.equal(lost, 0, `Phase ${phase} ${move} at the ${tempo} tempo from x ${x}, feet ${feet}, cost a Ward`);
      spots.push({ phase, tempo, move, x, feet });
    }
  }
  return { spots: spots.length };
}

// Rising from the wind, the kneel and the sleep (Midas-Vane's critic rule): a Vessel just over him
// is never struck as he stands; he rises over 12 ticks, never in one; one left inside him once he
// stands is pushed clear onto open floor, unhurt.
export function obediahRise() {
  const out = [];
  for (const low of ["wind", "kneel", "sleep"]) for (const at of [1, 14, 30]) {
    const { game, boss } = arena({ fromDoor: false });
    const h0 = low === "sleep" ? V.sleep.h : V.weight.kneelH;
    Object.assign(boss, { revealed: 1, opener: 3, state: low, timer: 0, sleptAt: game.tick });
    boss.b.x = 320 - V.w / 2; boss.b.h = h0; boss.b.y = ARENA.floor - h0;
    game.room.sealed = true;
    const hs = [];
    for (let i = 0; i < 200 && boss.state !== "ready"; i++) {
      game.player.place(320, ARENA.floor - h0 - at); game.player.b.vy = 0; game.player.invul = 0;
      const hp = game.player.hp;
      game.step({ move: 0 });
      assert.equal(game.player.hp, hp, `A Vessel ${at} px over him as he rises from the ${low} was struck`);
      if (boss.state === "rise") hs.push(boss.b.h);
    }
    assert.equal(boss.state, "ready", `He stands from the ${low}`);
    assert(hs.length >= V.rise - 1 && hs.every((h, i) => !i || h - hs[i - 1] <= 5), `He rises from the ${low} over ${V.rise} ticks`);
    out.push({ low, at, rose: hs.length });
  }
  for (const [bx, vx] of [[ARENA.walk[0] + V.w / 2, ARENA.walk[0] + 4], [ARENA.walk[1] - V.w / 2, ARENA.walk[1] - 4], [320, 330], [320, 310]]) {
    const { game, boss } = arena({ fromDoor: false });
    Object.assign(boss, { revealed: 1, opener: 3, state: "wind", timer: 0 });
    boss.b.x = bx - V.w / 2; boss.b.h = V.weight.kneelH; boss.b.y = ARENA.floor - V.weight.kneelH;
    game.room.sealed = true;
    // Caught inside him as he rises (as a pogo can leave it); the rise itself is harmless.
    for (let i = 0; i < 200 && boss.state !== "ready"; i++) { if (boss.state === "rise") { game.player.place(vx, ARENA.floor); game.player.invul = 0; } else game.player.place(vx < 320 ? 40 : 600, ARENA.floor); game.step({ move: 0 }); }
    assert(game.room.actors.includes(boss) && boss.state === "ready", "He stands with the Vessel inside him");
    const P = game.player, hp = P.hp;
    assert(P.x >= ARENA.left && P.x <= ARENA.right && Math.abs(P.x - boss.x) >= V.w / 2, `Pushed out at x ${P.x.toFixed(0)}: clear of him`);
    const away = Math.sign(P.x - boss.x);
    for (let i = 0; i < 12; i++) { game.step({ move: away }); assert.equal(P.hp, hp, `Pushed out beside him at ${bx}, the Vessel is struck`); }
  }
  return out;
}

// Phase two's crossing (critic round 3): a Vessel standing anywhere on the floor outside the bob's
// span as he hurries across to its side is never walked into; he stops a body short of it.
export function obediahCrossing() {
  let cases = 0;
  for (const [bx, xs] of [[200, [120, 132, 146, 160, 174, 466, 480, 494, 508, 520]], [440, [120, 132, 146, 160, 174, 466, 480, 494, 508, 520]], [491, [120, 132, 146, 160, 174]], [149, [466, 480, 494, 508, 520]]]) for (const x of xs) {
    const { game, boss } = arena({ fromDoor: false });
    Object.assign(boss, { revealed: 1, opener: 3, phase: 2, state: "ready", timer: 0, hp: boss.maxHp / 2 - 20, seenHp: boss.maxHp / 2 - 20, len: V.pendulum.lenTwo, swing: V.pendulum.swingTwo, side: Math.sign(x - 320), sleptAt: game.tick, stoppedAt: game.tick, lastHit: game.tick });
    boss.b.x = bx - V.w / 2; game.room.sealed = true;
    game.player.place(x, ARENA.floor);
    const hp = game.player.hp;
    // Only his walking is under test: he turns no Hour Hand on the way (as if he had just), the
    // Vessel stands still, and blows from his moves or the bob once he arrives are not counted.
    boss.last = "hand";
    let arrived = -1;
    for (let i = 0; i < 600 && (arrived < 0 || i < arrived + 90); i++) {
      game.player.place(x, ARENA.floor); game.player.invul = 0;
      game.step({ move: 0 });
      const beside = Math.abs(x - boss.x) < V.w / 2 + game.player.b.w / 2 + 6 + V.step * 4 / V.stepTicks + 1;
      if (arrived < 0 && (beside || (boss.x > 320) === (x > 320) && (boss.x <= ARENA.clear[0] || boss.x >= ARENA.clear[1]))) arrived = i;
      if (obediahHazards(boss).length === 0) assert.equal(game.player.hp, hp, `Crossing from ${bx}, he walked into a Vessel standing at ${x}`);
      else game.player.hp = hp;
    }
    assert(arrived >= 0, `Crossing from ${bx} towards a Vessel at ${x}, he reaches its side`);
    assert(Math.abs(game.player.x - boss.x) >= V.w / 2 + game.player.b.w / 2, `He stops a body short of a Vessel at ${x}`);
    cases++;
  }
  return cases;
}

// His second look (4.11), every tick of every move, both ways about: each number finite, nothing under the
// floor; he never vanishes or halves from one tick to the next but in a turn; standing, the Hour Hand is shot from
// the clock's dial; the Key Sweep's key lies in the height that hurts; and he goes down when he falls.
export function obediahDrawn() {
  let ticks = 0, most = 0;
  const drawn = (a, tick) => { let area = 0, top = 0, n = 0; drawObediah((x, y, w, h, c, m) => { n++; area += w * h; top = Math.max(top, ARENA.floor - y); assert([x, y, w, h, m.z, m.e, ...c].every(Number.isFinite) && w > 0 && h > 0 && y + h <= ARENA.floor, `${a.state} ${a.timer}: drawn at ${x}, ${y}, ${w} x ${h}`); }, a, tick); most = Math.max(most, n); return { area, top }; };
  for (const phase of [1, 2]) for (const move of ["sweep", "weight", "hand", "stopped", "kneel", "sleep", "fall"]) for (const side of [-1, 1]) {
    if (move === "stopped" && phase === 1) continue;
    const { game, boss: a } = arena({ phase }), p = game.player, x = 320 - side * (phase === 2 ? 171 : 80);
    Object.assign(a, { phase, revealed: -1000, state: "ready", timer: 0, face: side, lastHit: 1e9, phi: -Math.PI / 2 * side });
    a.b.x = x - V.w / 2; if (phase === 2) { a.len = V.pendulum.lenTwo; a.swing = V.pendulum.swingTwo; }
    if (move === "kneel") { a.hits = Array(5).fill(game.tick); a.staggerFrom = -1; } else if (move === "sleep") { a.tempo = V.tempo.slow - 1; a.hp -= 20; } else if (move === "fall") a.hp = 0; else obediahStart(a, move, game);
    let was = 0, seen = new Set();
    for (let i = 0; i < 200; i++) {
      p.hp = 3; p.invul = 9; p.place(320 + side * 60, ARENA.floor); game.step({ move: 0 }); seen.add(a.state);
      const d = drawn(a, game.tick), turning = a.state === "turn" || a.state === "sweep"; ticks++;
      if (turning) was = 0; else { assert(!was || (d.area > was * 0.7 && d.area < was * 1.45), `${move}: ${a.state} ${a.timer} draws ${d.area} px after ${was}`); was = d.area; }
      if (a.state === "handTell" || a.state === "hand") { const o = handLine(a, 0); assert(Math.hypot((o.x - a.x) * a.face - DIAL[0], ARENA.floor - o.y - DIAL[1]) < 5, `The Hour Hand leaves the dial (${DIAL.map(Math.round)})`); }
      if (a.state === "sweep" && a.timer >= 4 && a.timer < V.sweep.active) { const k = obediahPose(a, game.tick); for (const at of [0, k.shaft]) { const h = k.hand[1] - Math.cos(k.ang) * at; assert(h > 0 && h <= V.sweep.height, `The swept key at ${h} px`); } }
      if (a.state === "defeated" && game.tick - a.defeatedAt > 12) assert(d.top < 90, `Fallen, he stands ${d.top} px`);
      if (a.state === "ready" && a.timer > 2 && move !== "fall") { assert(d.top > 98 && d.top < 112, `Standing, he is ${d.top} px`); break; }
    }
    assert(seen.size > (move === "fall" ? 0 : 1), `${move} was played`);
  }
  assert(most < 3000, `${most} rects`);
  return { ticks, most };
}

export function obediahChecks() {
  const picture = obediahDrawn();
  // The reveal and the seal.
  const { game, boss } = arena();
  assert(!boss.canTakeHit, "Asleep on his key he is out of reach");
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant", "The seal waits until the Vessel crosses the room");
  for (let i = 0; i < 200 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Crossing into the room drops the seal and wakes him");
  const sealedAt = game.tick;
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 0 });
  assert.equal(boss.revealed - sealedAt, V.reveal.glare, "The reveal runs to the glare before the first move");
  assert(boss.canTakeHit, "He can be struck once he wakes");

  const clock = obediahClock();
  const p1 = obediahAvoidance(1), p2 = obediahAvoidance(2), win = obediahWin();
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  assert(win.defeated, "The win replay must bring Obediah down");
  assert.equal(win.lost, 0, "The win replay loses no Ward");
  assert(win.staggers + win.sleeps >= 1, "Quick hits make him kneel, or run the clock down");
  // The opener teaches in order: the Counterweight first wherever the Vessel stands in its band.
  assert.equal(p1.boss.moves.find(m => m.move !== "turn").move, "weight", "He opens with the Counterweight");
  for (const m of ["sweep", "weight", "hand"]) assert(p1.seen.includes(m), `Phase one shows the ${m}`);
  assert(p2.seen.includes("stopped"), "The Stopped Hour joins in phase two");
  assert(p2.log.some(l => l.state === "lowering"), "At half HP he lowers the pendulum");
  assert(p2.log.some(l => l.hazards.includes("bob")), "In phase two the pendulum sweeps the floor");
  for (const r of [p1, p2, win]) onBeat(r.log, r.boss.moves);
  // Every tell shown in full before its move is active, and every move leaves a punish.
  const all = [...p1.trace, ...p2.trace, ...win.trace].filter(t => t.complete && t.active > 0);
  const floor = { sweep: 18, weight: 30, hand: 30, stopped: V.stopped.tell };
  for (const t of all) {
    assert(t.tell >= floor[t.move], `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= 24, `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  // The lowered pendulum: it reaches the floor only inside its sweep, and outside it the floor is safe.
  const lowest = { ...p2.boss }; // a plain copy, to read the bob at the bottom of its swing
  const b0 = bob({ ...lowest, phi: 0, len: V.pendulum.lenTwo, swing: V.pendulum.swingTwo, phase: 2 });
  const b1 = bob({ ...lowest, phi: Math.PI / 2, len: V.pendulum.lenTwo, swing: V.pendulum.swingTwo, phase: 2 });
  // Lowered, the bob fills the 24 px nearest the floor at the bottom of its swing (centre at 300):
  // under any jump, over no standing Vessel.
  assert(b0.y + b0.r >= ARENA.floor - 1 && ARENA.floor - (b0.y - b0.r) <= 26, `The lowered bob runs ${ARENA.floor - (b0.y - b0.r)} px up from the floor`);
  // At the ends of its swing it rises clear of a standing Vessel, and never reaches a ledge.
  assert(b1.y + b1.r < ARENA.floor - 24, "At the ends of its swing the bob clears a standing Vessel");
  assert(b1.x + b1.r < ARENA.ledges[1][0] && ARENA.pivot.x - (b1.x - ARENA.pivot.x) - b1.r > ARENA.ledges[0][1], "The bob never sweeps a ledge");
  const sweep = [Math.round(ARENA.pivot.x - (b1.x - ARENA.pivot.x)), Math.round(b1.x)];
  const spots = obediahSpots(), rise = obediahRise(), crossing = obediahCrossing();
  const pace = obediahPace();
  assert(pace.mean >= 95 && pace.mean <= 110, `A practised clear takes ${pace.mean} s`);
  assert(pace.runs.every(r => r.defeated && r.lost === 0), "Every practised clear brings him down with no Ward lost");
  win.game.rest({ x: 180, feet: ARENA.floor });
  assert(!win.game.room.actors.some(a => a.kind === "obediah" && a.alive), "Resting does not raise a fallen Obediah");
  assert(!win.game.room.sealed, "The door opens at his fall");
  const windows = Object.fromEntries(["sweep", "weight", "hand", "stopped"].map(m => {
    const ts = all.filter(t => t.move === m);
    const range = k => ts.length ? [Math.min(...ts.map(t => t[k])), Math.max(...ts.map(t => t[k]))] : null;
    return [m, { count: ts.length, tell: range("tell"), active: range("active"), punish: range("punish") }];
  }));
  return { picture,
    clock,
    avoidance: [p1, p2].map(r => ({ phase: r.phase, moves: r.moves, seen: r.seen, lost: r.lost })),
    win: { seconds: +((win.ticks) / 60).toFixed(1), lost: win.lost, hits: win.hits, staggers: win.staggers, sleeps: win.sleeps, moves: win.moves },
    pace: { mean: pace.mean, range: [Math.min(...pace.runs.map(r => r.seconds)), Math.max(...pace.runs.map(r => r.seconds))].map(s => +s.toFixed(1)), sleeps: pace.runs.map(r => r.sleeps), staggers: pace.runs.map(r => r.staggers) },
    pendulum: { top: ARENA.floor - (b0.y - b0.r), sweep }, spots, rise: rise.length, crossing,
    windows,
  };
}
