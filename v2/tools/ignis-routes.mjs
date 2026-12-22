// Ignis's proof (Milestone 4.9d), replayed with the production controller, zero Relics, zero Soul and
// the Oathblade. Syrinx's method (tools/syrinx-routes.mjs): a reactive bot that looks a short way ahead
// with clones of the real Vessel and the real boss and takes a plan that loses no Ward. It proves
// avoidance through both phases, every move from every spot, a win that rings her bells and a win that
// never touches one, and a practised pace. Her own rules (what she hears, hiding, the bells, the Hush,
// thoughtless noise) are checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { drawIgnis, drawIgnisEffects, ignisLights } from "../src/game/ignis-art.js";
import { ARENA, V, beamDir, deaf, ignisHazards, ignisStart } from "../src/game/ignis.js";
import { seeded } from "./seeded.mjs";

const SHARED = new Set(["spec", "combatMap", "cue", "report", "heard", "aim"]);
function deep(v, seen = new Map()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(deep(x, seen)); return a; }
  if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, x] of v) m.set(k, deep(x, seen)); return m; }
  if (v instanceof Set) { const s = new Set(); seen.set(v, s); for (const x of v) s.add(deep(x, seen)); return s; }
  const o = Object.create(Object.getPrototypeOf(v));
  seen.set(v, o);
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : k === "moves" ? v[k].slice() : deep(v[k], seen);
  return o;
}
export const ignisOf = game => game.room.actors.find(a => a.kind === "ignis");

export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(ignisOf(game));
  player.cue = () => {}; player.report = () => {};
  // The blow she has already heard is the same blow in the copy, not a new one.
  if (ignisOf(game).lastAct === game.player.action) boss.lastAct = player.action;
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, room: { sealed: true, actors: [boss], map: game.room.map } };
  const hp0 = player.hp, bossHp0 = boss.hp, rung0 = boss.rung, broken0 = boss.broken, sim = { player, boss, k: 0 };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    sim.k = k; fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    if (player.hp < hp0) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hits: bossHp0 - boss.hp, rung: boss.rung - rung0, broken: boss.broken - broken0, x: player.x, feet: player.feet, grounded: player.b.grounded, boss };
}

// Her openings: the dragged arm, the cooling lid, the stuck hands, the weeping, the stagger; and any
// move she makes at a bell.
export const open = a => ["dragged", "cool", "stuck", "weep", "kneel"].includes(a.state)
  || (a.aim?.from === "bell" && ["swingTell", "swing", "handsTell", "burst", "lightTell"].includes(a.state));
const HORIZON = 64;
const edge = sim => Math.abs(sim.boss.x - sim.player.x) - sim.boss.b.w / 2;

export function plans(game, { strike, bells }, canCut = () => true) {
  const out = [], air = !game.player.b.grounded, boss = ignisOf(game);
  const towards = sim => Math.sign(sim.boss.x - sim.player.x) || 1;
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    if (air) {
      for (const wait of [0, 6, 14, 24]) { let down = null; out.push({ name: `again${dir}/${wait}`, f: (k, sim) => { if (k === 0) down = null; if (down === null && sim.player.b.grounded) down = k; return { move: dir, ...(down !== null && k === down + wait ? { jump: true } : {}) }; } }); }
      continue;
    }
    for (const j of [0, 3, 6, 10, 15, 21, 28, 36, 46]) out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
    // The Long Light and its return: a jump, and another as soon as it lands (or a little later).
    for (const j of [0, 6, 14]) for (const wait of [0, 8]) {
      let down = null;
      out.push({ name: `twice${dir}@${j}/${wait}`, jump: j, f: (k, sim) => {
        if (k === 0) down = null;
        if (k > j + 4 && sim.player.b.grounded && down === null) down = k;
        return { move: dir, ...(k === j || (down !== null && k === down + wait) ? { jump: true } : {}) };
      } });
    }
  }
  if (!air) for (const want of [8, 30, 70, 130, 220]) out.push({ name: `to${want}`, f: (k, sim) => { const g = edge(sim), t = towards(sim); return { move: g > want + 4 ? t : g < want - 4 ? -t : 0 }; } });
  if (strike) for (const after of [0, -1, 1]) out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
    const t = towards(sim), p = sim.player;
    if (k >= 26) return { move: after === 0 ? 0 : after * t };
    if (edge(sim) > 16 || (!p.action && p.b.facing !== t)) return { move: t };
    return p.action || !canCut(sim) ? { move: 0 } : { move: 0, command: "attack" };
  } });
  // Ring a bell: run up to it, jump, and cut on the way up, facing it. It reads only where the Vessel is.
  if (bells && strike) for (const b of boss.bells) if (b.ready <= game.tick) for (const after of [0, -1, 1]) out.push({ name: `bell${b.x}>${after}`, jump: 0, f: (k, sim) => {
    const p = sim.player, dx = b.x - p.x, to = Math.sign(dx) || 1, rung = sim.boss.bells.find(q => q.x === b.x).ready > game.tick;
    if (rung) return { move: after };
    if (p.b.grounded) return Math.abs(dx) > 18 ? { move: to } : p.b.facing !== to || Math.abs(dx) < 4 ? { move: Math.abs(dx) < 4 ? -p.b.facing : to } : { move: 0, jump: true };
    return { move: Math.abs(dx) > 12 ? to : 0, ...(!p.action && p.b.vy < 0 && p.feet < ARENA.floor - 24 ? { command: "attack" } : {}) };
  } });
  return out;
}

function score(game, r, plan, { strike, bells }) {
  const boss = ignisOf(game), gap = Math.abs(r.boss.x - r.x) - r.boss.b.w / 2;
  let s = -r.broken * 40;
  if (bells) s += r.rung * (open(boss) ? 0 : 26);
  if (strike && open(boss)) s += r.hits * 3 - Math.max(0, gap - 14) * 0.6;
  else if (strike && ["hushTell", "hush"].includes(boss.state)) s -= Math.abs(gap - 14) * 0.5;
  else s -= Math.abs(gap - (strike ? [36, 60, 100] : [30, 110, 200])[boss.moves.length % 3]) * 0.4;
  s -= Math.max(0, ARENA.left + 30 - r.x, r.x - ARENA.right + 30) * 0.6;
  if (plan.jump !== undefined && !r.rung) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function ignisBot(game, { strike = true, bells = strike, canCut } = {}) {
  const mode = { strike, bells }, stats = { replans: 0, unsafe: [] };
  let current = null;
  function decide() {
    const boss = ignisOf(game), real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, mode, canCut)) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost || (!bells && r.rung)) continue;           // sworn to ring none, it does not strike one by chance
      const s = score(game, r, p, mode);
      if (!best || s > best.s) best = { p, s };
    }
    if (!best) {
      stats.unsafe.push(game.tick);
      for (const p of plans(game, { strike: false })) { const s = simulate(game, p.f, HORIZON).lostAt ?? HORIZON; if (!best || s > best.s) best = { p, s }; }
    }
    current = { p: best.p, age: 0 };
    return current.p.f(0, real);
  }
  decide.stats = stats;
  return decide;
}

export function arena({ phase = 1, fromDoor = true } = {}) {
  const game = new Practice(() => {}, "heart-forge");
  game.player.place(fromDoor ? arrivalAt(game.room, 1).x : 180, ARENA.floor);
  game.player.b.facing = 1;
  const boss = ignisOf(game);
  if (phase === 2) boss.hp = boss.lastHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}
// Mid-fight, her opener over, standing at x, having heard the Vessel at vx.
export function staged({ phase = 1, x = 320, vx = 180, feet = ARENA.floor, heard = true } = {}) {
  const { game, boss } = arena({ fromDoor: false });
  boss.b.x = x - V.w / 2; game.room.sealed = true;
  game.player.place(vx, feet); game.player.b.facing = Math.sign(x - vx) || 1;
  Object.assign(boss, { revealed: 1, opener: 3, phase, state: "ready", timer: 0, face: Math.sign(vx - x) || -1, hushAt: game.tick });
  if (phase === 2) { boss.hp = boss.lastHp = boss.maxHp / 2 - 20; boss.openAt = 0; }
  const ledge = ARENA.ledges.find(l => l.feet === feet) ?? null;
  boss.heard = { x: vx, feet, ledge, tick: game.tick, from: "staged" }; boss.fresh = heard;
  return { game, boss };
}

// Every blow goes to a place she heard, shown through its whole tell and never moved after it begins.
const aims = new WeakMap();
function aimed(boss) {
  const told = ["swingTell", "lightTell", "handsTell"].includes(boss.state);
  if (told && boss.timer === 0) { assert(boss.aim.from && boss.aim.tick <= boss.heard.tick, "She aims at a sound"); aims.set(boss, boss.aim); }
  else if (aims.has(boss) && (told || ["swing", "light", "burst"].includes(boss.state))) assert(boss.aim === aims.get(boss), `Her aim moved in ${boss.state}`);
}
function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = ignisOf(game), input = boss?.state === "dormant" ? { move: 1 } : decide(i), hp = game.player.hp;
    game.step(input);
    if (!boss) continue;
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, kinds: boss.alive ? ignisHazards(boss).map(h => h.kind) : [], lost: hp - game.player.hp, px: game.player.x, bx: boss.x, rung: boss.rung });
    aimed(boss);
  }
}
// The longest she goes in a fight without beginning a move of her own.
function idle(log, moves) {
  let from = moves[0].tick, worst = 0;
  for (const t of [...moves.filter(m => m.move !== "turn").map(m => m.tick), ...log.filter(l => l.state === "open").map(l => l.tick), log.at(-1).tick].sort((a, b) => a - b)) { worst = Math.max(worst, t - from); from = t; }
  return worst;
}
const lostIn = log => log.reduce((n, l) => n + l.lost, 0);

const ATTACKS = ["swing", "light", "hands"];
const REST = { swing: "dragged", light: "cool", hands: "stuck", hush: "weep" };
const TELL = { swing: "swingTell", light: "lightTell", hands: "handsTell", hush: "hushTell" };
export function traceMoves(log, moves) {
  const out = [];
  for (const [i, m] of moves.entries()) {
    if (!REST[m.move]) continue;
    const end = moves[i + 1]?.tick ?? Infinity, span = log.filter(l => l.tick >= m.tick && l.tick < end);
    out.push({ move: m.move, tick: m.tick, phase: m.phase, tell: span.filter(l => l.state === TELL[m.move]).length,
      active: m.move === "hush" ? span.filter(l => l.state === "hush").length : span.filter(l => l.kinds.some(k => k !== "fire")).length, punish: span.filter(l => l.state === REST[m.move]).length,
      complete: Boolean(moves[i + 1]) && span.some(l => l.state === REST[m.move]) && !span.some(l => ["kneel", "open", "defeated"].includes(l.state)) });
  }
  return out;
}

export function ignisAvoidance(phase, ticks = 3600) {
  const { game, boss } = arena({ phase }), log = [], bot = ignisBot(game, { strike: false });
  run(game, bot, ticks, log);
  return { phase, lost: lostIn(log), moves: boss.moves.length, seen: [...new Set(boss.moves.map(m => m.move))], trace: traceMoves(log, boss.moves), idle: idle(log, boss.moves), boss, log, unsafe: bot.stats.unsafe };
}
export function ignisWin({ bells = true, ticks = 16000 } = {}) {
  const { game, boss } = arena(), log = [], bot = ignisBot(game, { strike: true, bells });
  run(game, bot, ticks, log, () => boss.state === "defeated");
  return { bells, ticks: game.tick, lost: lostIn(log), defeated: boss.state === "defeated", rung: boss.rung, staggers: boss.staggers, hushes: boss.hushes, kept: boss.kept, broken: boss.broken,
    moves: boss.moves.length, trace: traceMoves(log, boss.moves), idle: idle(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

// A practised player, as Syrinx's was measured: late to an opening by 10 ticks, two cuts in each at
// most (four while she weeps), one opening in seven let go by. Reveal to fall.
export function ignisPace({ seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888], bells = true } = {}) {
  const runs = seeded(`ignis/${bells}`, seeds, seed => {
    const { game, boss } = arena();
    let left = 0, was = null, from = 0, lost = 0;
    const bot = ignisBot(game, { strike: true, bells, canCut: sim => left > 0 && (sim.boss.timer >= 10 || sim.boss.aim?.from === "bell") && open(sim.boss) });
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) { if (open(boss) && !["swing", "burst"].includes(boss.state)) left = chance() < 0.15 ? 0 : boss.state === "weep" ? 4 : 2; was = boss.state; }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
    }
    return { seconds: +((game.tick - from) / 60).toFixed(1), lost, defeated: boss.state === "defeated", rung: boss.rung, kept: boss.kept, broken: boss.broken, staggers: boss.staggers };
  });
  return { mean: +(runs.reduce((s, r) => s + r.seconds, 0) / runs.length).toFixed(1), runs };
}

// Every move, at a sound from every 40 px of floor, hard against both walls, and both ledges, in both
// phases, with her in the middle and near each wall: answered to its rest with no Ward lost.
export function ignisSpots() {
  let spots = 0; const lostAt = [];
  for (const phase of [1, 2]) for (const move of ATTACKS) for (const bx of [320, 120, 60, 580]) {
    const at = [[ARENA.left + 4, ARENA.floor], [ARENA.right - 4, ARENA.floor], [64, 232], [40, 232], [576, 216], [600, 216]];
    for (let x = ARENA.left + 20; x <= ARENA.right - 16; x += 40) at.push([x, ARENA.floor]);
    for (const [x, feet] of at) {
      if (feet === ARENA.floor && Math.abs(x - bx) < V.w / 2 + 8) continue;
      const { game, boss } = staged({ phase, x: bx, vx: x, feet });
      ignisStart(boss, move, game);
      const log = [];
      run(game, ignisBot(game, { strike: false }), 400, log, () => boss.state === REST[move] && boss.timer > (phase === 2 && move === "hands" ? 30 : 0));
      if (boss.state !== REST[move] || lostIn(log)) lostAt.push(`${phase} ${move} from ${bx} at ${x},${feet} (${boss.state})`);
      spots++;
    }
  }
  assert.deepEqual(lostAt, [], `Moves that cost a Ward: ${lostAt.join("; ")}`);
  return spots;
}

// What she hears. A step, a fall from nothing and hanging still are silent; a blow, a dash and a
// landing are heard from end to end of the hall, at the place they were made.
export function ignisHearing() {
  const listenTo = (vx, input, n = 60, feet = ARENA.floor) => {
    const { game, boss } = staged({ x: 320, vx, feet, heard: false }), heard = []; boss.heard = null;
    for (let i = 0; i < 4; i++) game.step({ move: 0 });
    boss.heard = null; boss.fresh = false;
    for (let i = 0; i < n; i++) { boss.state = "ready"; boss.timer = 0; boss.quiet = 0; game.step(input(i)); if (boss.heard && boss.heard.tick === game.tick) heard.push({ from: boss.heard.from, off: Math.abs(boss.heard.x - game.player.x) }); }
    return heard;
  };
  let cases = 0;
  for (const x of [40, 120, 240, 420, 540, 600]) {
    assert.deepEqual(listenTo(x, i => ({ move: i % 30 < 15 ? 1 : -1 }), 60), [], `She heard a step at ${x}`);
    for (const [from, input] of [["slash", i => ({ move: 0, command: i === 2 ? "attack" : undefined })], ["dash", i => ({ move: 0, command: i === 2 ? "dash" : undefined })], ["landing", i => ({ move: 0, jump: i === 2 })]]) {
      const h = listenTo(x, input);
      assert(h.length >= 1 && h[0].from === from && h.every(e => e.off < 5), `A ${from} at ${x} is heard where it was made (${JSON.stringify(h)})`); cases++;
    }
  }
  return cases;
}

// Hiding: standing silent anywhere, ledges too, she sings, finds the Vessel and strikes at it. Nowhere is safe.
export function ignisHiding() {
  let places = 0, longest = 0;
  const at = [[64, 232], [36, 232], [84, 232], [548, 216], [576, 216], [604, 216]];
  for (let x = 40; x <= 600; x += 16) at.push([x, ARENA.floor]);
  for (const [x, feet] of at) {
    const { game, boss } = staged({ x: x < 320 ? 420 : 220, vx: x, feet, heard: false });
    let n = 0; while (game.player.hp === 3 && n < 1500) { game.step({ move: 0 }); n++; }
    assert(game.player.hp < 3, `Silent at ${x},${feet} the Vessel is safe for ever`);
    assert(boss.calls >= 1, "The note found it");
    longest = Math.max(longest, n); places++;
  }
  return { places, longest };
}

// Noise without thought: hopping and cutting, standing and cutting, and pogos alone. A fight won that
// way costs at least one Ward.
export function ignisLoud() {
  let runs = 0, free = 0, won = 0;
  for (const kind of ["hop", "mash", "pogo"]) for (const x of [120, 240, 400, 540]) for (const beat of [14, 18, 22, 30]) {
    const { game, boss } = staged({ x: 320, vx: x });
    let lost = 0;
    for (let i = 0; i < 9000 && boss.alive; i++) {
      const p = game.player, dx = boss.x - p.x, dir = Math.sign(dx) || 1, hp = p.hp, far = Math.abs(dx);
      if (kind === "pogo") game.step(p.b.grounded ? { move: far > 2 ? dir : 0, jump: i % 2 === 0 } : { move: far > 2 ? dir : 0, down: true, command: p.b.vy > 0 && !p.action ? "attack" : undefined });
      else game.step({ move: far > 26 ? dir : p.b.facing !== dir ? dir : 0, jump: kind === "hop" && p.b.grounded && i % 2 === 0, command: i % beat === 0 ? "attack" : undefined });
      if (p.hp < hp) { lost += hp - p.hp; p.hp = 3; }
    }
    runs++; if (!boss.alive) won++; if (!lost) free++;
  }
  assert.equal(free, 0, `${free} of ${runs} thoughtless fights lost no Ward`);
  return { runs, won, free };
}

// The bells: struck from a jump, never from the floor; each draws her next move to itself, deafens her
// for its whole ring, and then hangs spent. Ringing them in turn never leaves her helpless.
export function ignisBells() {
  let rung = 0;
  const { game: h, boss: hb } = staged({ x: 420, vx: ARENA.bells[0], heard: false });
  for (let i = 0; i < 40; i++) { hb.state = "cool"; hb.timer = 0; h.step({ move: 0, command: i % 20 === 2 ? "attack" : undefined, up: i > 20 }); }
  assert.equal(hb.rung, 0, "A blow from the floor rings no bell");
  for (const bell of ARENA.bells) for (const off of [-20, -10, 0, 10]) for (const cut of [8, 12, 16]) {
    const x = bell + off, bx = bell === ARENA.bells[0] ? 400 : 240, { game, boss } = staged({ x: bx, vx: x, heard: false });
    game.player.b.facing = off > 0 ? -1 : 1;
    for (let i = 0; i < 44; i++) { boss.state = "cool"; boss.timer = 0; game.step({ move: 0, jump: i === 2, command: i === cut ? "attack" : undefined }); if (boss.rung) break; }
    assert.equal(boss.rung, 1, `A jumping cut from ${off} at tick ${cut} rings the bell at ${bell}`);
    assert(boss.heard.x === bell && boss.lure && deaf(boss, game.tick), "She hears the bell and nothing else");
    // The Vessel strikes air beside it, loudly: she still goes for the bell.
    boss.state = "ready"; boss.timer = V.ready; const n = boss.moves.length;
    for (let i = 0; i < 60 && !boss.moves.slice(n).some(m => ATTACKS.includes(m.move)); i++) { game.player.hp = 3; game.step({ move: x < 320 ? -1 : 1, command: i % 18 === 0 ? "attack" : undefined }); }
    assert(boss.aim?.from === "bell" && boss.aim.x === bell, "Her next move goes to the bell");
    const b = boss.bells.find(b => b.x === bell); assert(b.ready > game.tick, "A rung bell hangs spent"); rung++;
  }
  return rung;
}

// The Hush: kept by standing still or walking anywhere in the hall, it ends in her weeping; a sound
// breaks it and draws the light and the hands, each with its whole tell; a bell draws both to itself.
export function ignisHush() {
  let kept = 0, broken = 0;
  const begin = (x, vx, feet) => { const s = staged({ phase: 2, x, vx, feet, heard: false }); ignisStart(s.boss, "hush", s.game); return s; };
  for (const [x, feet] of [[40, 312], [140, 312], [240, 312], [400, 312], [500, 312], [600, 312], [64, 232], [576, 216]]) for (const step of [0, 1]) {
    const { game, boss } = begin(320, x, feet);
    const room = feet < 312 ? 10 : 24;
    for (let i = 0; i < 400 && boss.state !== "weep"; i++) { const on = Math.floor(i / room) % 2 ? -1 : 1; game.step({ move: step ? on * (x < 320 ? 1 : -1) : 0 }); assert(!["start", "ready"].includes(boss.state), `At ${x},${feet} walking quietly breaks the Hush`); }
    assert(boss.state === "weep" && game.player.hp === 3 && boss.kept === 1, `The Hush is kept at ${x},${feet}`); kept++;
  }
  // A landing in its tell does not count.
  { const { game, boss } = begin(320, 180); for (let i = 0; i < 400 && boss.state !== "weep"; i++) { game.step({ move: 0, jump: i === 0 }); if (game.player.landedAt === game.player.tick) assert(boss.state !== "hush", "The jump ends inside the tell"); } assert.equal(boss.kept, 0 + Number(boss.state === "weep")); }
  for (const x of [60, 160, 260, 380, 480, 580]) for (const at of [44, 80, 110]) for (const how of ["attack", "dash", "jump"]) {
    const { game, boss } = begin(320, x), log = [], bot = ignisBot(game, { strike: false });
    game.player.b.facing = x < 320 ? -1 : 1;                        // a dash away from her, never into her
    run(game, i => (i < at + (how === "jump" ? 44 : 8) ? { move: 0, ...(i === at ? how === "jump" ? { jump: true } : { command: how } : {}) } : bot()), 420, log, () => boss.moves.filter(m => ATTACKS.includes(m.move)).length >= 2 && ["stuck", "kneel"].includes(boss.state));
    const after = boss.moves.filter(m => ATTACKS.includes(m.move)).map(m => m.move);
    assert.deepEqual(after.slice(0, 2), ["light", "hands"], `Broken at ${x} by ${how} it draws the light, then the hands (${after})`);
    for (const t of traceMoves(log, boss.moves).filter(t => ATTACKS.includes(t.move)).slice(0, 2)) assert(t.tell >= V[t.move].tell - 1, `After the Hush ${t.move} tells for ${t.tell}`);
    assert.equal(lostIn(log), 0, `Broken at ${x} by ${how} (tick ${at}) it costs a Ward that can't be saved`); broken++;
  }
  // A bell rung inside it draws both.
  for (const bell of ARENA.bells) {
    const { game, boss } = begin(320, bell); game.player.b.facing = 1;
    for (let i = 0; i < 400 && boss.moves.filter(m => ATTACKS.includes(m.move)).length < 2; i++) { game.player.hp = 3; game.step({ move: 0, jump: i === 60, command: i === 70 ? "attack" : undefined }); if (boss.state.endsWith("Tell") && boss.state !== "hushTell") assert.equal(boss.aim.x, bell, "The bell draws both blows"); }
    assert.equal(boss.rung, 1);
  }
  return { kept, broken };
}

// Rising, she never strikes a Vessel over her, and one left inside her is set outside, unhurt.
export function ignisRise() {
  let cases = 0;
  for (const low of ["cool", "stuck", "weep", "kneel"]) for (const [dx, up] of [[0, 1], [0, 20], [6, 0], [-6, 0]]) for (const x of [320, ARENA.left + 20, ARENA.right - 20]) {
    const { game, boss } = staged({ x, vx: x < 320 ? 560 : 80, heard: false });
    boss.state = low; boss.timer = 200; boss.b.h = V.low; boss.b.y = ARENA.floor - V.low;
    for (let i = 0; i < 40 && boss.state !== "ready"; i++) {
      if (boss.state === "rise") { game.player.place(x + dx, up ? boss.b.y - up : ARENA.floor); game.player.b.vy = 0; } else game.player.place(x < 320 ? 560 : 80, ARENA.floor);
      const hp = game.player.hp; game.step({ move: 0 });
      assert.equal(game.player.hp, hp, `Rising from ${low} at ${x} she struck a Vessel`);
    }
    assert.equal(boss.state, "ready", `She stands from ${low}`);
    const away = Math.sign(game.player.x - boss.x) || 1;
    for (let i = 0; i < 8; i++) { const hp = game.player.hp; game.step({ move: away }); if (!up) assert.equal(game.player.hp, hp, `Set outside her at ${x}, the Vessel is struck`); }
    cases++;
  }
  // Left where it was set down, still, with her last sound far off on its side: she gives it time to step away.
  for (const state of ["rise", "open"]) for (const x of [120, 320, 520]) for (const side of [-1, 1]) {
    const { game, boss } = staged({ phase: 2, x, vx: x + side * 4, heard: false });
    boss.heard = { x: side < 0 ? 40 : 600, feet: ARENA.floor, ledge: null, tick: game.tick, from: "staged" }; boss.face = side; boss.state = state; boss.riseFrom = V.low; boss.timer = state === "open" ? V.open.ticks - 4 : 0;
    let n = 0; for (; n < 80 && game.player.hp === 3; n++) game.step({ move: 0 });
    assert(n >= 35, `Set outside her after ${state} at ${x}, a still Vessel is struck after ${n} ticks`); cases++;
  }
  return cases;
}

// The beam runs the way its thread showed, from her hand to the wall, and in phase two comes back after 44 ticks.
export function ignisBeam() {
  let runs = 0;
  for (const phase of [1, 2]) for (const x of [60, 200, 320, 440, 580]) for (const side of [-1, 1]) {
    const vx = side < 0 ? 40 : 600; if (Math.abs(vx - x) < 30) continue;
    const { game, boss } = staged({ phase, x, vx }); ignisStart(boss, "light", game);
    const on = [];
    for (let i = 0; i < 160 && boss.state !== "cool"; i++) { game.player.hp = 3; game.player.invul = 9; game.step({ move: 0 }); const d = beamDir(boss); if (d) on.push([game.tick, d]); }
    assert.equal(on[0][1], side, "The light goes to the sound first");
    const turns = on.filter(([t, d], i) => i && d !== on[i - 1][1]);
    assert.equal(turns.length, phase - 1, "It comes back only in phase two");
    if (phase === 2) assert.equal(turns[0][0] - on[0][0], V.light.back, "44 ticks behind"); runs++;
  }
  return runs;
}

// Every tick of every move and state, drawn: each number finite, nothing far from her or out of the hall, few lights.
export function ignisDrawn() {
  let most = 0, ticks = 0, lights = 0;
  for (const phase of [1, 2]) for (const move of [...ATTACKS, "hush", "call", "fall", "burst"]) for (const vx of [60, 250, 560]) {
    const { game, boss } = staged({ phase, x: 320, vx });
    if (move === "fall") boss.hp = 0; else if (move === "burst") { boss.phase = 1; boss.hp = boss.lastHp = boss.maxHp / 2; } else ignisStart(boss, move, game);
    for (let i = 0; i < 330; i++) {
      game.player.hp = 3; game.player.place(vx, ARENA.floor); game.step({ move: 0 }); let n = 0;
      const rect = (x, y, w, h, c, m) => { n++; assert([x, y, w, h, ...c, m.z, m.e ?? 0].every(Number.isFinite), `${move} ${boss.state} ${boss.timer}: ${[x, y, w, h, c, m.z, m.e]}`); assert(w >= 0 && h >= 0 && y > 0 && y + h <= ARENA.floor + 4 && x >= ARENA.left - 2 && x + w <= ARENA.right + 2, `${move} ${boss.state} ${boss.timer}: drawn at ${x},${y} ${w}x${h}`); };
      drawIgnis(rect, boss, game.tick); drawIgnisEffects(rect, boss, game.tick);
      const ls = ignisLights(boss); assert(ls.every(l => [l.x, l.y, l.radius, l.intensity].every(Number.isFinite)), "A light out of range"); lights = Math.max(lights, ls.length); most = Math.max(most, n); ticks++;
    }
  }
  assert(lights <= 12, `${lights} lights of her own`);
  return { ticks, most, lights };
}

// The numbers a player relies on, as plain figures: a change to V must be meant.
export function ignisRules() {
  assert(V.swing.tell >= 30 && V.light.tell >= 36 && V.hands.tell >= 34 && V.hush.tell >= 40, "No tell is shorter than the design's");
  assert(V.bell.spent === 720 && V.hush.every === 1080 && V.light.over - V.light.under === 6, "A bell rests 12 s, the Hush 18 s, the beam is 6 px");
  assert(V.hands.burn === 90 && V.hands.out === 12 && V.bell.deaf === 70 && V.light.back === 44 && V.stagger.every === 900, "Fire burns 90 ticks and is out for the last 12, a bell deafens for 70, the beam is back in 44, a stagger every 15 s");
  // Five quick cuts bring her to her knees, and five more straight after do not.
  { const { game, boss } = staged({ x: 320, vx: 292 }); const five = () => { for (let i = 0; i < 5; i++) { boss.hp -= 20; boss.state = "dragged"; boss.timer = 0; for (let k = 0; k < 14; k++) { game.player.hp = 3; game.step({ move: 0 }); if (boss.state === "kneel") return true; } } return false; };
    assert(five(), "Five quick cuts stagger her"); boss.state = "dragged"; assert(!five(), "Not again inside 15 seconds"); }
  { const { game, boss } = staged({ x: 320, vx: 292 }); for (let i = 0; i < 4; i++) { boss.hp -= 20; for (let k = 0; k < 14; k++) { boss.state = "dragged"; boss.timer = 0; game.player.hp = 3; game.step({ move: 0 }); assert(!boss.staggers, "Four cuts do not"); } } }
  // Three close blows together draw her cry; the same three spread past two seconds do not.
  for (const [gap, want] of [[30, 1], [70, 0]]) {
    const { game, boss } = staged({ x: 320, vx: 284 }); game.player.b.facing = -1;        // cutting air, so nothing staggers her
    for (let i = 0; i < gap * 3 - 10; i++) { boss.state = "called"; boss.timer = 0; game.player.invul = 9; game.step({ move: 0, command: i % gap === 0 ? "attack" : undefined }); }
    boss.state = "ready"; boss.timer = 0; for (let i = 0; i < 3; i++) game.step({ move: 0 });
    assert.equal(boss.cries, want, `Three close blows ${gap} ticks apart`);
  }
  // Fires go out as the Hush falls.
  { const { game, boss } = staged({ phase: 2 }); boss.fires = [{ x0: 200, x1: 256, feet: 312, left: 60 }]; ignisStart(boss, "hush", game); assert(!boss.fires.length, "The Hush puts out her fires"); }
  // A blow as the Hush falls, or as it breaks, is turned: no harm, and the ring that says so.
  for (const state of ["hushTell", "start"]) {
    const { game, boss } = staged({ phase: 2, x: 320, vx: 292 }), hp = boss.hp; let rung = false; game.player.b.facing = 1;
    for (let i = 0; i < 16; i++) { boss.state = state; boss.timer = 1; game.step({ move: 0, command: i === 0 ? "attack" : undefined }); rung ||= boss.ward >= 9; }
    assert(rung && boss.hp === hp, `A blow in ${state} is turned`);
  }
  // After a bell she hears nothing for its whole ring, even once the move it drew has begun.
  { const { game, boss } = staged({ x: 320, vx: 100 }); boss.rungAt = game.tick; let n = 0; for (; n < 100; n++) { boss.state = "called"; boss.timer = 0; const was = boss.heard; game.step({ move: 0, command: n % 20 === 0 ? "attack" : undefined }); if (boss.heard !== was) break; } assert(n >= 69 && n < 100, `Deaf for ${n} ticks`); }
  // Struck in every tell and every move she is harmed; her crown turns a pogo.
  for (const [move, state] of [["swing", "swingTell"], ["light", "lightTell"], ["hands", "handsTell"], ["swing", "dragged"], ["light", "cool"], ["hands", "stuck"]]) {
    const { game, boss } = staged({ x: 320, vx: 292 }); ignisStart(boss, move, game); const hp = boss.hp;
    for (let i = 0; i < 200 && boss.state !== state; i++) { game.player.hp = 3; game.player.invul = 9; game.player.place(292, ARENA.floor); game.step({ move: 0 }); }
    game.player.b.facing = 1; for (let i = 0; i < 16; i++) { game.player.invul = 9; game.step({ move: 0, command: i === 0 ? "attack" : undefined }); }
    assert(boss.hp < hp, `A blow in ${state} harms her`);
  }
  { const { game, boss } = staged({ x: 320, vx: 320 }), hp = boss.hp; let turned = 0;
    game.player.place(320, boss.b.y - 24); for (let i = 0; i < 50; i++) { boss.state = "called"; boss.timer = 0; game.player.invul = 9; game.step({ move: 0, down: true, command: game.player.b.vy > 0 && !game.player.action ? "attack" : undefined }); if (boss.ward >= 9) turned++; }
    assert(turned >= 1 && boss.hp === hp, "Her crown turns a pogo"); }
  // The Hush waits for its time, and for the Vessel to be on the ground.
  for (const [since, grounded, want] of [[1079 - 30, true, false], [1080, true, true], [1080, false, false]]) {
    const { game, boss } = staged({ phase: 2, x: 320, vx: 120, heard: false }); boss.hushAt = game.tick - since; boss.timer = V.ready;
    if (!grounded) { game.player.place(120, 240); } game.step({ move: 0 });
    assert.equal(boss.state === "hushTell", want, `The Hush ${since} ticks on, the Vessel ${grounded ? "down" : "in the air"}`);
  }
  // Fire hurts where it is drawn, and as high, on every tick; nothing of hers hurts that is not drawn.
  let compared = 0;
  for (const phase of [1, 2]) for (const move of ATTACKS) for (const vx of [60, 240]) {
    const { game, boss } = staged({ phase, x: 320, vx }); ignisStart(boss, move, game);
    for (let i = 0; i < 260; i++) {
      game.player.hp = 3; game.player.invul = 9; game.player.place(vx, ARENA.floor); game.step({ move: 0 });
      const hz = ignisHazards(boss); if (!hz.length) continue; const drawn = [], put = (x, y, w, h) => drawn.push([x, y, w, h]);
      drawIgnis(put, boss, game.tick); drawIgnisEffects(put, boss, game.tick);
      for (const { kind, shape } of hz) { let on = 0, n = 0; for (let x = shape.x + 2; x < shape.x + shape.w - 1; x += 5) for (let y = shape.y + 2; y < shape.y + shape.h; y += 3) { n++; if (drawn.some(([a, b, w, h]) => x >= a - 2 && x <= a + w + 2 && y >= b - 2 && y <= b + h + 2)) on++; } assert(on / n >= 0.8, `${kind} hurts where nothing is drawn: ${on} of ${n} at ${boss.timer}`); compared++; }
    }
  }
  return compared;
}

// Her outcry: after three blows at arm's length, from any place, it throws the Vessel clear and harms nothing.
export function ignisCries() {
  let cries = 0;
  for (const x of [ARENA.left + 14, 100, 320, 540, ARENA.right - 14]) for (const side of [-1, 1]) for (const gap of [14, 30]) {
    const vx = x + side * (V.w / 2 + gap); if (vx < ARENA.left + 4 || vx > ARENA.right - 4) continue;
    const { game, boss } = staged({ phase: 2, x, vx }); boss.close = Array(V.cry.cuts).fill(game.tick); boss.fires = [{ x0: vx - 60, x1: vx - 20, feet: ARENA.floor, left: 60 }, { x0: vx + 20, x1: vx + 60, feet: ARENA.floor, left: 60 }];
    for (let i = 0; i < 60 && !(boss.cries && boss.state !== "cry"); i++) game.step({ move: 0 });
    assert(boss.cries === 1 && game.player.hp === 3, `Crying out at ${x} she harms nothing`);
    assert(Math.abs(game.player.x - boss.x) >= V.cry.clear - 8, `At ${x} the Vessel is thrown clear (${Math.abs(game.player.x - boss.x).toFixed(0)} px)`); cries++;
  }
  return cries;
}

// The player critic round 1 found: stay beside her, cut without pause, answer each tell by one
// fixed rule, and (round 2) dash back in while she recovers. It may win, but not in a hurry.
export function ignisHugger() {
  const out = [];
  for (const dash of [0, 1]) for (const gap of [14, 18, 22]) for (const leave of [4, 10]) {
    const { game, boss } = arena(); let n = 0, from = 0;
    for (; n < 20000 && boss.alive; n++) {
      const p = game.player, d = Math.sign(boss.x - p.x) || 1, e = Math.abs(boss.x - p.x) - V.w / 2, s = boss.state, f = boss.fires[0];
      if (!from && boss.revealed) from = n;
      let i = { move: e > gap || p.b.facing !== d ? d : 0, command: e < 30 ? "attack" : undefined };
      if (s === "dormant" || s === "reveal") i = { move: Number(s === "dormant") };
      else if (s === "handsTell" && boss.timer >= leave || s === "burst") i = { move: Math.abs(p.x - boss.aim.x) > 34 ? 0 : -d };
      else if (s === "swingTell" && boss.timer >= 24 || s === "lightTell" && boss.timer >= 30 || s === "light" && boss.twice && boss.timer >= 38 && boss.timer < 46) i = { move: 0, jump: p.b.grounded };
      else if (f && p.x > f.x0 - 8 && p.x < f.x1 + 8) i = { move: p.x < (f.x0 + f.x1) / 2 ? -1 : 1 };
      else if (dash && e > 70 && p.b.grounded && p.b.facing === d && ["dragged", "cool", "stuck", "kneel"].includes(s)) i = { move: d, command: "dash" };
      game.step(i); p.hp = 3;
    }
    out.push(+((n - from) / 60).toFixed(1));
  }
  assert(Math.min(...out) >= 42, `Staying beside her and cutting wins in ${Math.min(...out)} s`);
  return [Math.min(...out), Math.max(...out)];
}

// Keeping the Hush pays better than breaking it, 290, 420 and 600 ticks on.
export function ignisHushPay() {
  const dealt = {};
  for (const ticks of [290, 420, 600]) {
    const [kept, broken] = ["kept", "broken"].map(mode => {
      const { game, boss } = staged({ phase: 2, x: 320, vx: 292 }), hp = boss.hp; ignisStart(boss, "hush", game); const bot = ignisBot(game, { strike: true, bells: false });
      for (let i = 0; i < ticks && boss.alive; i++) {
        const p = game.player, d = Math.sign(boss.x - p.x) || 1, e = Math.abs(boss.x - p.x) - V.w / 2, s = boss.state, hold = ["hushTell", "hush", "start", "weep"].includes(s);
        const cut = mode === "kept" ? s === "weep" : s !== "weep";
        game.step(hold ? { move: e > 14 && s !== "hush" ? d : 0, command: cut && e < 26 ? "attack" : undefined } : bot());
      }
      return hp - boss.hp;
    });
    assert(kept > broken, `${ticks} ticks on, the Hush kept has dealt ${kept} and broken ${broken}`); dealt[ticks] = [kept, broken];
  }
  return dealt;
}

export function ignisChecks() {
  const { game, boss } = arena();
  assert(!boss.canTakeHit, "Singing, before the seal, she is out of reach");
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant" && boss.face === 1, "Her back to the door, she sings until the Vessel crosses");
  for (let i = 0; i < 200 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Crossing into the hall drops the seal");
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 1, command: i % 30 === 0 ? "dash" : undefined });
  assert(boss.revealed && boss.canTakeHit && game.player.hp === 3, "Run at through the whole reveal, she never hurts the Vessel");

  const hearing = ignisHearing(), hiding = ignisHiding(), loud = ignisLoud(), bells = ignisBells(), hush = ignisHush(), rise = ignisRise(), beam = ignisBeam(), drawn = ignisDrawn(), rules = ignisRules(), cries = ignisCries(), hugger = ignisHugger(), hushPay = ignisHushPay(), spots = ignisSpots();
  const p1 = ignisAvoidance(1), p2 = ignisAvoidance(2), wins = [ignisWin({ bells: true }), ignisWin({ bells: false })];
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  for (const w of wins) { assert(w.defeated, "Each win replay must bring Ignis down"); assert.equal(w.lost, 0, `The win ${w.bells ? "with" : "without"} the bells lost ${w.lost} Wards`); }
  for (const r of [p1, p2, ...wins]) { assert.deepEqual(r.unsafe, [], "The bot never stands without a safe plan"); assert(r.idle <= 420, `She went ${r.idle} ticks without a move`); }
  assert(wins[0].rung >= 3 && wins[1].rung === 0, `One win rings the bells (${wins[0].rung}), the other never (${wins[1].rung})`);
  assert(wins.every(w => w.hushes >= 1 && w.kept >= 1), "Both wins meet the Hush and keep it");
  // Fought, she opens with the three lessons in order; kept away from, she passes over the Swing it would not reach.
  for (const w of wins) assert.deepEqual(w.boss.moves.filter(m => ATTACKS.includes(m.move)).slice(0, 3).map(m => m.move), ["hands", "swing", "light"], "She opens with the three lessons in order");
  assert(p1.boss.moves.find(m => ATTACKS.includes(m.move)).move === "hands" && ATTACKS.every(m => p1.seen.includes(m)), "Kept away from, she still opens with the hands and uses all three");
  assert(p2.seen.includes("hush") && p2.log.some(l => l.kinds.includes("fire")) && p2.log.some(l => l.state === "open"), "Phase two opens the heart, leaves fire and keeps the Hush");
  const all = [...p1.trace, ...p2.trace, ...wins.flatMap(w => w.trace)].filter(t => t.complete);
  for (const t of all) {
    assert(t.tell >= V[t.move].tell - 1, `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= 26, `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  for (const w of wins) { const blows = w.boss.moves.filter(m => ATTACKS.includes(m.move)).map(m => m.move), same = blows.filter((m, i) => i && m === blows[i - 1]).length; assert(new Set(blows).size === 3 && same <= blows.length / 4, `All three moves, seldom one twice (${blows})`); }
  const pace = ignisPace(), plain = ignisPace({ seeds: [11, 222, 3333, 44444, 77], bells: false });
  assert([...pace.runs, ...plain.runs].every(r => r.defeated && r.lost === 0), `Every practised clear brings her down with no Ward lost: ${JSON.stringify([...pace.runs, ...plain.runs])}`);
  assert(pace.mean >= 95 && pace.mean <= 115, `A practised clear takes ${pace.mean} s`);
  assert(plain.mean <= 165, `Without the bells a practised clear takes ${plain.mean} s`);
  // Killed in any state she comes down to her knees where she is, the fire and the dark gone with her.
  for (const [x, state] of [[320, "ready"], [60, "handsTell"], [580, "light"], [200, "hush"], [400, "weep"], [320, "stuck"], [440, "swing"]]) {
    const { game, boss } = staged({ phase: 2, x, vx: 260 });
    boss.state = state; boss.aim = { ...boss.heard }; boss.fires = [{ x0: 200, x1: 256, feet: 312, left: 60 }]; boss.hp = 0;
    for (let i = 0; i < 60; i++) game.step({ move: 0 });
    assert(boss.state === "defeated" && boss.feet === ARENA.floor && !game.room.sealed && !boss.fires.length && !ignisHazards(boss).length, `Killed in ${state} she kneels and nothing burns on`);
  }
  const won = wins[0].game;
  won.rest({ x: 180, feet: ARENA.floor });
  assert(!won.room.actors.some(a => a.kind === "ignis" && a.alive) && !won.room.sealed, "Her fall lasts, and the door opens");
  const range = (m, k) => { const ts = all.filter(t => t.move === m).map(t => t[k]); return [Math.min(...ts), Math.max(...ts)]; };
  const paced = p => ({ mean: p.mean, range: [Math.min(...p.runs.map(r => r.seconds)), Math.max(...p.runs.map(r => r.seconds))], outside: p.runs.filter(r => r.seconds < 95 || r.seconds > 115).length, of: p.runs.length });
  return { hearing, hiding, loud, bells, hush, rise, beam, drawn, rules, cries, hugger, hushPay, spots, idle: Math.max(...[p1, p2, ...wins].map(r => r.idle)), pace: paced(pace), plain: paced(plain),
    wins: wins.map(w => ({ bells: w.bells, seconds: +(w.ticks / 60).toFixed(1), rung: w.rung, staggers: w.staggers, hushes: w.hushes, kept: w.kept, broken: w.broken })),
    avoidance: [p1, p2].map(r => ({ phase: r.phase, moves: r.moves, seen: r.seen })),
    windows: Object.fromEntries(Object.keys(REST).map(m => [m, { tell: range(m, "tell"), active: range(m, "active"), punish: range(m, "punish") }])) };
}
