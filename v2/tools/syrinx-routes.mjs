// Syrinx's proof (Milestone 4.8d), replayed with the production controller, zero Relics, zero Soul
// and the Oathblade. Obediah's method (tools/obediah-routes.mjs): a reactive bot that looks a short
// way ahead with clones of the real Vessel and the real boss and takes a plan that loses no Ward.
// It proves avoidance through both phases, every move from every spot, a win that breaks every
// reflection and a win that never breaks one, a practised pace, every move's tell and punish, and
// the reflections' own rules (what they copy, when they strike, what breaks them) checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { syrinxDrawn } from "./syrinx-drawn.mjs";
import { ARENA, V, arcAt, frameOf, reflectionBlade, reflectionGlint, reflectionLive, strikeIn, syrinxHazards, syrinxStart } from "../src/game/syrinx.js";
import { seeded } from "./seeded.mjs";

const SHARED = new Set(["spec", "combatMap", "cue", "report", "first", "frames", "blows"]);
function deep(v, seen = new Map()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(deep(x, seen)); return a; }
  if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, x] of v) m.set(k, deep(x, seen)); return m; }
  if (v instanceof Set) { const s = new Set(); seen.set(v, s); for (const x of v) s.add(deep(x, seen)); return s; }
  const o = Object.create(Object.getPrototypeOf(v));
  seen.set(v, o);
  // A remembered tick never changes, so the trail is copied by its list only.
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : k === "trail" ? v[k].slice() : deep(v[k], seen);
  return o;
}
const bossOf = game => game.room.actors.find(a => a.kind === "syrinx");

export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(bossOf(game));
  player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, room: { sealed: true, actors: [boss] } };
  const hp0 = player.hp, bossHp0 = boss.hp, breaks0 = boss.breaks, sim = { player, boss, k: 0 };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    sim.k = k; fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    if (player.hp < hp0) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hits: bossHp0 - boss.hp, breaks: boss.breaks - breaks0, x: player.x, feet: player.feet, grounded: player.b.grounded, boss };
}

// Her openings: the skid, the stuck spear, the spun-out stop, the knee, the stagger and the flinch.
export const open = a => ["skid", "stuck", "knee", "kneel", "flinch"].includes(a.state) || (a.state === "blades" && a.timer > V.blades.active);
const HORIZON = 64;
const edge = sim => Math.abs(sim.boss.x - sim.player.x) - sim.boss.b.w / 2;

export function plans(game, { strike, breaking }, canCut = () => true) {
  const out = [], air = !game.player.b.grounded, boss = bossOf(game);
  const towards = sim => Math.sign(sim.boss.x - sim.player.x) || 1;
  const over = sim => { const b = sim.boss.b, p = sim.player; return p.x > b.x - 4 && p.x < b.x + b.w + 4 && p.feet < b.y && p.b.vy > 0; };
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    if (air) { out.push({ name: `drift${dir}`, f: (k, sim) => ({ move: dir, ...(strike && over(sim) && !sim.player.action ? { command: "attack", down: true } : {}) }) });
      // In the air: down, then up again for what follows (the thrust's echo).
      for (const wait of [0, 6, 14, 24]) { let down = null; out.push({ name: `again${dir}/${wait}`, f: (k, sim) => { if (k === 0) down = null; if (down === null && sim.player.b.grounded) down = k; return { move: dir, ...(down !== null && k === down + wait ? { jump: true } : {}) }; } }); }
      continue; }
    for (const j of [0, 3, 6, 10, 15, 21, 28, 36]) out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
    // The thrust and its echo: a jump, and another as soon as it lands (or a little later).
    for (const j of [0, 6, 14]) for (const wait of [0, 8]) {
      let down = null;
      out.push({ name: `twice${dir}@${j}/${wait}`, jump: j, f: (k, sim) => {
        if (k === 0) down = null;
        if (k > j + 4 && sim.player.b.grounded && down === null) down = k;
        return { move: dir, ...(k === j || (down !== null && k === down + wait) ? { jump: true } : {}) };
      } });
    }
  }
  if (!air) for (const want of [30, 70, 130, 220]) out.push({ name: `to${want}`, f: (k, sim) => { const g = edge(sim), t = towards(sim); return { move: g > want + 4 ? t : g < want - 4 ? -t : 0 }; } });
  if (strike) for (const after of [0, -1, 1]) out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
    const t = towards(sim), p = sim.player;
    if (k >= 26) return { move: after === 0 ? 0 : after * t };
    if (edge(sim) > 16 || (!p.action && p.b.facing !== t)) return { move: t };
    return p.action || !canCut(sim) ? { move: 0 } : { move: 0, command: "attack" };
  } });
  // Onto a reflection's head: run under it, jump, and strike down as the Vessel falls past it.
  if (breaking) for (const r of boss.reflections) for (const j of air ? [-1] : [0, 8, 18]) out.push({ name: `break:${r.id}@${j}`, jump: Math.max(0, j), f: (k, sim) => {
    const q = sim.boss.reflections.find(x => x.id === r.id), p = sim.player;
    if (!q) return { move: 0 };
    const dx = q.x - p.x, move = Math.abs(dx) > 2 ? Math.sign(dx) : 0;
    return { move, ...(k >= j && p.b.grounded && Math.abs(dx) < 50 && q.state !== "form" ? { jump: true } : {}),
      ...(!p.b.grounded && p.b.vy > 0 && p.feet < q.feet - 14 && Math.abs(dx) < 14 && !p.action ? { command: "attack", down: true } : {}) };
  } });
  return out;
}

function score(game, r, plan, { strike, breaking }) {
  const boss = bossOf(game), gap = Math.abs(r.boss.x - r.x) - r.boss.b.w / 2;
  let s = 0;
  if (breaking) {
    s += r.breaks * 60;
    if (boss.reflections.length && !open(boss) && !r.breaks) s -= Math.min(...boss.reflections.map(q => Math.abs(q.x - r.x))) * 0.25;
  }
  if (strike && open(boss)) s += r.hits * 3 - Math.max(0, gap - 14) * 0.6;
  else s -= Math.abs(gap - (strike ? [40, 70, 110] : [30, 110, 200])[boss.moves.length % 3]) * 0.4;
  s -= Math.max(0, ARENA.left + 30 - r.x, r.x - ARENA.right + 30) * 0.6;
  if (plan.jump !== undefined && !r.breaks) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function syrinxBot(game, { strike = true, breaking = strike, canCut } = {}) {
  const mode = { strike, breaking }, stats = { replans: 0, unsafe: [] };
  let current = null;
  function decide() {
    const boss = bossOf(game), real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, mode, canCut)) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost || (!breaking && r.breaks)) continue;      // sworn to break none, it does not land on one by chance
      const s = score(game, r, p, mode);
      if (!best || s > best.s) best = { p, s };
    }
    if (!best) {
      stats.unsafe.push(game.tick);
      for (const p of plans(game, { strike: false, breaking })) { const s = simulate(game, p.f, HORIZON).lostAt ?? HORIZON; if (!best || s > best.s) best = { p, s }; }
    }
    current = { p: best.p, age: 0 };
    return current.p.f(0, real);
  }
  decide.stats = stats;
  return decide;
}

export function arena({ phase = 1, fromDoor = true } = {}) {
  const game = new Practice(() => {}, "shattered-hall");
  game.player.place(fromDoor ? arrivalAt(game.room, 1).x : 180, ARENA.floor);
  game.player.b.facing = 1;
  const boss = bossOf(game);
  if (phase === 2) boss.hp = boss.seenHp = boss.lastHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}
// Mid-fight, her opener over, standing at x.
export function staged({ phase = 1, x = 320, vx = 180, feet = ARENA.floor } = {}) {
  const { game, boss } = arena({ fromDoor: false });
  Object.assign(boss, { revealed: 1, opener: 3, phase, state: "ready", timer: 0, face: Math.sign(vx - x) || -1, glassAt: game.tick });
  if (phase === 2) boss.hp = boss.seenHp = boss.lastHp = boss.maxHp / 2 - 20;
  boss.b.x = x - V.w / 2; game.room.sealed = true;
  game.player.place(vx, feet); game.player.b.facing = Math.sign(x - vx) || 1;
  return { game, boss };
}

// Every swing, whole glint: 20 ticks of it, free, since it was last held. The later cuts of a copied
// combo are warned of by its first.
const glints = new WeakMap();
function free(r, tick) {
  const g = glints.get(r) ?? { n: 0, live: false, since: 999 }; glints.set(r, g);
  const live = reflectionLive(r);
  if (live && !g.live) assert(g.n >= V.split.glint - 1 || g.since < V.split.glint + 6, `At ${tick} ${r.id} struck after ${g.n} ticks of glint`);
  g.since = live ? 0 : g.since + 1;
  g.n = reflectionGlint(r) > 0 ? g.n + 1 : 0; g.live = live;
}

function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = bossOf(game), input = boss?.state === "dormant" ? { move: 1 } : decide(), hp = game.player.hp, cuts = [];
    game.step(input);
    if (!boss) continue;
    const kinds = boss.alive ? syrinxHazards(boss).map(h => h.kind) : [];
    for (const r of boss.reflections) if (reflectionBlade(r)) cuts.push(r.id);
    // The rule the crowd is built on: her blade and theirs are never out together.
    assert(!(cuts.length && kinds.length), `At ${game.tick} a reflection strikes while her own ${kinds} is out`);
    for (const r of boss.reflections) free(r, game.tick);
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, kinds, cuts, crowd: boss.reflections.length, lost: hp - game.player.hp, px: game.player.x, bx: boss.x });
  }
}
// Between a reflection's blade and hers there is always room: at least 14 ticks, either order.
function apart(log) {
  let mine = -999, theirs = -999, least = Infinity;
  for (const l of log) {
    if (l.cuts.length) { least = Math.min(least, l.tick - mine); theirs = l.tick; }
    if (l.kinds.length) { least = Math.min(least, l.tick - theirs); mine = l.tick; }
  }
  return least;
}
// The longest she goes in a fight without beginning a move of her own: no loop keeps her from acting.
function idle(log, moves) {
  let from = moves[0].tick, worst = 0;
  for (const t of [...moves.filter(m => m.move !== "turn").map(m => m.tick), ...log.filter(l => l.state === "burst").map(l => l.tick), log.at(-1).tick].sort((a, b) => a - b)) { worst = Math.max(worst, t - from); from = t; }
  return worst;
}
const lostIn = log => log.reduce((n, l) => n + l.lost, 0);

const TELLS = { thrust: ["thrustTell"], vault: ["vaultTell"], blades: ["bladesTell"], glass: ["gone", "shown"] };
const REST = { thrust: "skid", vault: "stuck", blades: "blades", glass: "knee" };
export function traceMoves(log, moves) {
  const out = [];
  for (const [i, m] of moves.entries()) {
    if (m.move === "turn") continue;
    const end = moves[i + 1]?.tick ?? Infinity, span = log.filter(l => l.tick >= m.tick && l.tick < end);
    out.push({ move: m.move, tick: m.tick, phase: m.phase, tell: span.filter(l => TELLS[m.move].includes(l.state)).length,
      active: span.filter(l => l.kinds.some(k => k !== "echo")).length, punish: span.filter(l => l.state === REST[m.move] && !(m.move === "blades" && l.timer <= V.blades.active)).length,
      complete: Boolean(moves[i + 1]) && !span.some(l => ["kneel", "flinch", "burst", "defeated"].includes(l.state)) });
  }
  return out;
}

export function syrinxAvoidance(phase, ticks = 3600) {
  const { game, boss } = arena({ phase }), log = [], bot = syrinxBot(game, { strike: false });
  run(game, bot, ticks, log);
  return { phase, lost: lostIn(log), moves: boss.moves.length, seen: [...new Set(boss.moves.map(m => m.move))], trace: traceMoves(log, boss.moves), apart: apart(log), idle: idle(log, boss.moves), boss, log, unsafe: bot.stats.unsafe };
}
export function syrinxWin({ breaking = true, ticks = 16000 } = {}) {
  const { game, boss } = arena(), log = [], bot = syrinxBot(game, { strike: true, breaking });
  run(game, bot, ticks, log, () => boss.state === "defeated");
  return { breaking, ticks: game.tick, lost: lostIn(log), defeated: boss.state === "defeated", splits: boss.splits, breaks: boss.breaks, flinches: boss.flinches, staggers: boss.staggers,
    crowd: Math.max(...log.map(l => l.crowd)), strikes: log.filter((l, i) => l.cuts.length && !log[i - 1]?.cuts.length).length, moves: boss.moves.length, trace: traceMoves(log, boss.moves), apart: apart(log), idle: idle(log, boss.moves), boss, game, log, unsafe: bot.stats.unsafe };
}

// A practised player, as Obediah's was measured: late to an opening by 10 ticks, two cuts in each at
// most, one opening in seven let go by, and breaking the reflections as the fight teaches. The design
// asks for 95 to 115 seconds, reveal to fall. Refusing to break any is slower, and is measured beside it.
export function syrinxPace({ seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888], breaking = true } = {}) {
  const runs = seeded(`syrinx/${breaking}`, seeds, seed => {
    const { game, boss } = arena();
    let left = 0, was = null, from = 0, lost = 0;
    const bot = syrinxBot(game, { strike: true, breaking, canCut: sim => left > 0 && sim.boss.timer >= 10 && open(sim.boss) });
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) { if (open(boss) || boss.state === "blades") left = chance() < 0.15 ? 0 : 2; was = boss.state; }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
    }
    return { seconds: +((game.tick - from) / 60).toFixed(1), lost, defeated: boss.state === "defeated", breaks: boss.breaks, splits: boss.splits, staggers: boss.staggers };
  });
  return { mean: +(runs.reduce((s, r) => s + r.seconds, 0) / runs.length).toFixed(1), runs };
}

// Every move, from every 40 px of floor, hard against both walls, and both ledges, in both phases,
// with her in the middle and near a wall: answered to its recovery (and its echo) with no Ward lost.
export function syrinxSpots() {
  let spots = 0; const lostAt = [];
  for (const phase of [1, 2]) for (const move of phase === 1 ? ["thrust", "vault", "blades"] : ["thrust", "vault", "blades", "glass-west", "glass-east", "glass-high"]) for (const bx of [320, 120, 60, 580]) {
    const at = [[ARENA.left + 4, ARENA.floor], [ARENA.right - 4, ARENA.floor], [64, ARENA.ledgeFeet], [580, ARENA.ledgeFeet]];
    for (let x = ARENA.left + 20; x <= ARENA.right - 16; x += 40) at.push([x, ARENA.floor]);
    for (const [x, feet] of at) {
      if (feet === ARENA.floor && Math.abs(x - bx) < V.w / 2 + 10) continue;
      const { game, boss } = staged({ phase, x: bx, vx: x, feet }), [kind, mask] = move.split("-");
      if (mask && mask !== "high" && Math.abs(ARENA.glass[mask].x - x) < V.glass.clear) continue;   // she never comes out beside the Vessel
      syrinxStart(boss, kind, game);
      if (mask) boss.mask = mask;
      const log = [], end = REST[kind];
      run(game, syrinxBot(game, { strike: false }), 400, log, () => boss.state === end && !boss.echo && (kind !== "blades" || boss.timer > V.blades.active));
      if (boss.state !== end) lostAt.push(`${phase} ${move} from ${bx} at ${x},${feet}: never reached its rest (${boss.state})`);
      else if (lostIn(log)) lostAt.push(`${phase} ${move} from ${bx} at ${x},${feet}`);
      spots++;
    }
  }
  assert.deepEqual(lostAt, [], `Moves that cost a Ward: ${lostAt.join("; ")}`);
  return spots;
}

// The reflections' rules, staged with her held still and harmless.
export function syrinxReflections() {
  const still = { vx: 180, x: 420 };
  const quiet = boss => { boss.state = "flinch"; boss.timer = 0; };            // she stands, and starts nothing
  const hitHer = (game, boss) => { boss.hp -= 20; };
  // What it copies: walk, jump, strike, then a hit. It retraces that path to the pixel, after the hit.
  const { game, boss } = staged(still), mine = [];
  const go = (input, n) => { for (let i = 0; i < n; i++) { quiet(boss); game.player.hp = 3; game.step(input(i)); mine.push([game.player.x, game.player.feet]); } };
  go(() => ({ move: 1 }), 60); go(i => ({ move: 1, jump: i === 0 }), 44); go(i => ({ move: 0, command: i === 0 ? "attack" : undefined }), 8);
  hitHer(game, boss); go(() => ({ move: 0 }), 1);
  assert.equal(boss.reflections.length, 1, "A hit throws off one reflection");
  const r = boss.reflections[0];
  hitHer(game, boss); go(() => ({ move: 0 }), 20); hitHer(game, boss); go(() => ({ move: 0 }), 5);
  assert.equal(boss.reflections.length, 1, "Later hits of the same exchange add no more");
  assert.equal(r.frames.length, V.split.trail, "It remembers two seconds");
  const from = mine.findIndex((m, i) => r.frames.every((f, k) => mine[i + k]?.[0] === f.x && mine[i + k]?.[1] === f.feet));
  assert(from >= 0, "It retraces the Vessel's own path");
  assert(r.blows.length >= 4, "And remembers the strike");
  // It glints for 20 ticks before its blade is live, every time round; only its blade hurts.
  game.player.place(60, ARENA.floor);
  let glint = 0, strikes = 0, wasLive = false;
  for (let i = 0; i < 420; i++) {
    quiet(boss); game.step({ move: 0 });
    const live = reflectionLive(r);
    if (live && !wasLive) { assert(glint >= V.split.glint - 1, `It glinted only ${glint} ticks before its strike`); strikes++; }
    if (live) assert(reflectionBlade(r), "A live reflection has a blade");
    glint = reflectionGlint(r) > 0 ? glint + 1 : live ? glint : 0; wasLive = live;
  }
  assert(strikes >= 2, "It strikes again every time round");
  assert.equal(game.player.hp, 3, "Out of its reach nothing hurts");
  const until = (ok, each = () => {}) => { for (let i = 0; i < 600; i++) { if (ok()) return; each(); quiet(boss); game.step({ move: 0 }); } assert.fail(`The staged reflection never got there: ${JSON.stringify({ state: r.state, at: r.at, held: r.held, blows: r.blows, next: strikeIn(r), here: boss.reflections.includes(r), boss: boss.state })}`); };
  until(() => !reflectionLive(r) && strikeIn(r) >= 40);
  game.player.place(frameOf(r).x, frameOf(r).feet); for (let i = 0; i < 6; i++) { quiet(boss); game.step({ move: 0 }); }
  assert.equal(game.player.hp, 3, "Its body is harmless");
  until(() => game.player.hp < 3, () => { const f = r.frames[r.blows[0]]; game.player.place(f.x + f.action.face * 18, f.feet); });
  assert.equal(game.player.hp, 2, "Its blade costs a Ward");
  // A blade rings off it; a pogo breaks it, and breaking the last makes her flinch.
  const s = staged(still); s.boss.trail = []; quiet(s.boss); s.game.step({ move: 0 }); hitHer(s.game, s.boss);
  for (let i = 0; i < V.split.form + 4; i++) { quiet(s.boss); s.game.step({ move: 0 }); }
  const q = s.boss.reflections[0]; let rang = false;
  s.game.player.place(q.x - 14, ARENA.floor); s.game.player.b.facing = 1;
  for (let i = 0; i < 18; i++) { quiet(s.boss); s.game.step({ move: 0, command: i === 0 ? "attack" : undefined }); rang ||= q.ward > 0; }
  assert(rang && s.boss.reflections.length === 1, "A blade rings off the glass");
  s.boss.state = "ready"; s.boss.timer = -200; s.game.player.hp = 3;
  s.game.player.place(q.x, ARENA.floor - 40); s.game.player.b.grounded = false;
  let up = false;
  for (let i = 0; i < 24 && !up; i++) { s.game.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); up = s.game.player.b.vy < 0; }
  assert(up && !s.boss.reflections.length && s.boss.breaks === 1, "A pogo bounces off its head and breaks it");
  assert(s.boss.state === "flinch", `Breaking the last one makes her flinch (${s.boss.state})`);
  // The cap: past it the oldest is remade.
  for (const phase of [1, 2]) {
    const c = staged({ ...still, phase }), cap = phase === 2 ? V.split.capTwo : V.split.cap;
    for (let n = 0; n < cap + 2; n++) { hitHer(c.game, c.boss); for (let i = 0; i < V.split.every + 1; i++) { quiet(c.boss); c.game.player.hp = 3; c.game.step({ move: 0 }); } }
    assert.equal(c.boss.reflections.length, cap, `At most ${cap} stand in phase ${phase}`);
    assert.equal(c.boss.reflections.at(-1).id, `mirror-${cap + 2}`, "The oldest is remade");
  }
  return { path: V.split.trail, strikes };
}

// Rising, she never strikes a Vessel over her, and one left inside her is set outside, unhurt.
export function syrinxRise() {
  let cases = 0;
  for (const [low, dx, up] of ["skid", "stuck", "knee", "kneel"].flatMap(s => [[s, 0, 1], [s, 0, 20], [s, 6, 0], [s, -6, 0]])) for (const x of [320, ARENA.left + 24, ARENA.right - 24]) {
    const { game, boss } = staged({ x, vx: x });
    boss.state = low; boss.timer = 200; boss.b.h = low === "skid" ? V.low : V.kneelH; boss.b.y = ARENA.floor - boss.b.h;
    for (let i = 0; i < 40 && boss.state !== "ready"; i++) {
      if (boss.state === "rise") { game.player.place(x + dx, up ? boss.b.y - up : ARENA.floor); game.player.b.vy = 0; } else game.player.place(x < 320 ? 560 : 80, ARENA.floor);
      const hp = game.player.hp; game.step({ move: 0 });
      assert.equal(game.player.hp, hp, `Rising from the ${low} at ${x} she struck a Vessel`);
    }
    assert.equal(boss.state, "ready", `She stands from the ${low}`);
    const away = Math.sign(game.player.x - boss.x) || 1;
    for (let i = 0; i < 8; i++) { const hp = game.player.hp; game.step({ move: away }); if (!up) assert.equal(game.player.hp, hp, `Set outside her at ${x}, the Vessel is struck`); }
    cases++;
  }
    // The burst over, a Vessel that walked into her is set outside, unhurt.
  for (const side of [-1, 1]) {
    const { game, boss } = staged({ x: 320, vx: 320 - side * 60 });
    boss.hp = boss.seenHp = boss.lastHp = boss.maxHp / 2;
    for (let i = 0; i < V.burst.ticks + 8; i++) { game.step({ move: boss.state === "ready" && boss.phase === 2 ? Math.sign(game.player.x - boss.x) : Math.sign(boss.x - game.player.x) }); assert.equal(game.player.hp, 3, "The burst ends and she strikes nobody"); }
    assert.equal(boss.phase, 2); cases++;
  }
  return cases;
}

// The echo (phase two), from every 10 px of floor, both ways, at a Vessel near and far: it strikes only
// inside the line drawn for it (from its start to its tip), and stops short of where she stands.
export function syrinxEcho() {
  let runs = 0, none = 0;
  for (let x = ARENA.left + 20; x <= ARENA.right - 20; x += 10) for (const dx of [-170, -90, 90, 170]) {
    const vx = x + dx; if (vx < ARENA.left + 4 || vx > ARENA.right - 4) continue;
    const { game, boss } = staged({ phase: 2, x, vx });
    syrinxStart(boss, "thrust", game);
    let e = null, seen = 0;
    for (let i = 0; i < 140; i++) {
      game.player.hp = 3; game.player.place(vx, ARENA.floor); game.step({ move: 0 });
      if (boss.echo) e = { ...boss.echo, rest: boss.run.x1 };
      for (const h of syrinxHazards(boss)) if (h.kind === "echo") {
        seen++;
        const tip = e.x1 + e.dir * V.thrust.blade, lo = Math.min(e.x0, tip), hi = Math.max(e.x0, tip);
        assert(h.shape.x >= lo - 0.01 && h.shape.x + h.shape.w <= hi + 0.01, `From ${x} the echo strikes outside its line`);
        assert((e.rest - tip) * e.dir >= V.echo.stop - 0.01, `From ${x} the echo does not stop short of her`);
      }
    }
    if (e) { assert(seen > 0, `From ${x} an echo was marked and never ran`); runs++; } else none++;
  }
  return { runs, none };
}

// Riding her head: from a dodged vault the Vessel mounts her stuck and pogoes for as long as it can.
export function syrinxRide() {
  let most = 0, slips = 0;
  for (const phase of [1, 2]) for (const off of [0, 40, -120, 180]) for (const delay of [0, 4, 8]) {
    const { game, boss } = staged({ phase, x: 320 + off, vx: 200 });
    syrinxStart(boss, "vault", game);
    const p = game.player, hp = boss.hp; let mounted = false, from = 0, on = 0;
    for (let i = 0; i < 900; i++) {
      const dx = boss.x - p.x; let input;
      if (!mounted) {
        if (["vaultTell", "vault", "land"].includes(boss.state)) input = { move: p.x < 252 ? 1 : 0 };
        else {
          from ||= i; const s = Math.sign(dx);
          input = { move: Math.abs(dx) > 24 ? s : i - from >= delay && !p.b.grounded && p.feet < boss.b.y - 1 ? s : 0 };
          if (i - from >= delay && p.b.grounded && Math.abs(dx) <= 30 && boss.state === "stuck") input.jump = true;
          if (!p.b.grounded && p.b.vy > 0 && p.feet < boss.b.y + 2 && Math.abs(dx) < 18 && !p.action) Object.assign(input, { command: "attack", down: true, move: s });
        }
        mounted = boss.hp < hp;
      } else { input = { move: Math.abs(dx) > 3 ? Math.sign(dx) : 0 }; if (!p.b.grounded && !p.action && p.b.vy > 0) Object.assign(input, { command: "attack", down: true }); on++; }
      const was = boss.state;
      game.step(input);
      if (boss.state === "slip" && was !== "slip") { slips++; assert(p.hp === 3, "Slipping out from under, she never strikes the rider"); }
      if (mounted && (p.b.grounded || p.hp < 3)) break;
    }
    assert(mounted, "The rider gets on");
    most = Math.max(most, (hp - boss.hp) / 20);
  }
  assert(slips > 0 && most <= 4, `One ride is worth ${most} hits`);
  return { most, slips };
}

// Whatever it copied, it can be broken: five remembered paths, with her on the floor and starting nothing.
export function syrinxBreakable() {
  const paths = {
    "a run and a jump": [180, 312, i => ({ move: 1, jump: i === 60 })],
    "a jump as it ends": [180, 312, i => ({ move: 1, jump: i === 112 })],
    "standing still": [180, 312, () => ({ move: 0 })],
    "off the west ledge": [60, 232, i => ({ move: i > 70 ? 1 : 0 })],
    "on the west ledge": [60, 232, i => ({ move: i % 40 < 20 ? 1 : -1 })],
    "a leap from the east ledge": [590, 232, i => ({ move: i > 50 ? -1 : 0, jump: i === 60 })],
  };
  const took = {};
  for (const [name, [x, feet, f]] of Object.entries(paths)) {
    const { game, boss } = staged({ phase: 1, x: 400, vx: x, feet }), idleEcho = { x0: 0, x1: 0, dir: 1, speed: 6, age: -1e6 };   // an echo that never comes keeps her from choosing
    boss.echo = idleEcho;
    for (let i = 0; i < 130; i++) { game.player.hp = 3; game.step(f(i)); if (i === 116) boss.hp -= 20; }
    assert.equal(boss.reflections.length, 1, `${name}: one reflection stands`);
    // One that waits on a ledge is answered from that ledge (the Gardens route proves both climbs).
    game.player.hp = 3; game.player.place(...({ "on the west ledge": [92, 232], "a leap from the east ledge": [560, 232] }[name] ?? [200, 312]));
    const bot = syrinxBot(game, { strike: false, breaking: true }); let n = 0;
    while (!boss.breaks && n < 1500) { game.step(bot()); n++; }
    assert(boss.breaks === 1 && game.player.hp === 3, `A reflection of ${name} can be broken unhurt (${n} ticks, ${3 - game.player.hp} lost)`);
    took[name] = n;
  }
  return took;
}

export function syrinxChecks() {
  const { game, boss } = arena();
  assert(!boss.canTakeHit, "Unseen, she is out of reach");
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant", "The seal waits until the Vessel crosses the room");
  for (let i = 0; i < 200 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Crossing into the hall drops the seal and shows her");
  // Run at her through the whole reveal: she never steps out onto the Vessel.
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 1, command: i % 30 === 0 ? "dash" : undefined });
  assert(boss.revealed && boss.canTakeHit && game.player.hp === 3, "She steps out clear of the Vessel and can be struck");

  const reflections = syrinxReflections(), rise = syrinxRise(), echo = syrinxEcho(), ride = syrinxRide(), breakable = syrinxBreakable(), spots = syrinxSpots();
  const p1 = syrinxAvoidance(1), p2 = syrinxAvoidance(2), wins = [syrinxWin({ breaking: true }), syrinxWin({ breaking: false })];
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  for (const w of wins) { assert(w.defeated, "Each win replay must bring Syrinx down"); assert.equal(w.lost, 0, `The win ${w.breaking ? "breaking every reflection" : "never breaking one"} lost ${w.lost} Wards`); }
  for (const r of [p1, p2, ...wins]) { assert.deepEqual(r.unsafe, [], "The bot never stands without a safe plan"); assert(r.apart >= 14, `Her blade and theirs came within ${r.apart} ticks`); assert(r.idle <= 480, `She went ${r.idle} ticks without a move`); }
  assert(wins[0].breaks >= 3 && wins[0].flinches >= 1, "One win breaks reflections and makes her flinch");
  assert(wins[1].breaks === 0 && wins[1].crowd === V.split.capTwo && wins[1].strikes >= 10, "The other never breaks one, through a full crowd that strikes");
  assert.deepEqual(p1.boss.moves.filter(m => m.move !== "turn").slice(0, 3).map(m => m.move), ["thrust", "vault", "blades"], "She opens with the three lessons in order");
  assert(p2.seen.includes("glass") && p2.log.some(l => l.kinds.includes("echo")) && p2.log.some(l => l.state === "burst"), "Phase two bursts the mirror, echoes the thrust and goes Through the Glass");
  const all = [...p1.trace, ...p2.trace, ...wins.flatMap(w => w.trace)].filter(t => t.complete && t.active > 0);
  const tells = { thrust: V.thrust.tell, vault: V.vault.tell, blades: V.blades.tell, glass: V.glass.gone + V.glass.shown };
  for (const t of all) {
    assert(t.tell >= tells[t.move] - 1, `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= 18, `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  const pace = syrinxPace(), stubborn = syrinxPace({ seeds: [11, 222, 3333, 44444, 77], breaking: false });
  assert([...pace.runs, ...stubborn.runs].every(r => r.defeated && r.lost === 0), `Every practised clear brings her down with no Ward lost: ${JSON.stringify(pace.runs)}`);
  assert(pace.mean >= 95 && pace.mean <= 115, `A practised clear takes ${pace.mean} s`);
  // Never breaking one is the slow way: a full crowd closes more of her openings. It must stay a way.
  assert(stubborn.mean <= 165 && stubborn.runs.every(r => r.seconds <= 210), `Never breaking a reflection takes ${stubborn.mean} s`);
  // Killed in any state, high or low, she comes down whole to the floor, never through a ledge.
  for (const [x, feet, state] of [[68, 232, "land"], [572, 232, "land"], [320, 210, "vault"], [70, 232, "drop"], [126, 260, "drop"], [320, 312, "ready"], [40, 312, "skid"], [600, 312, "stuck"]]) {
    const { game, boss } = staged({ phase: 2, x: 320, vx: 200 });
    boss.state = state; boss.arc = { x0: x, f0: feet, x1: x, f1: feet, ledge: null }; boss.run = { x0: x, x1: x, speed: 6 }; boss.fall = { x0: x, x1: 126 }; boss.b.x = x - boss.b.w / 2; boss.b.y = feet - boss.b.h; boss.hp = 0;
    for (let i = 0; i < 90; i++) { game.step({ move: 0 }); const b = boss.b; assert(!ARENA.ledges.some(([l, r]) => b.x + 1 < r && b.x + b.w - 1 > l && b.y + b.h > ARENA.ledgeFeet + 1 && b.y < ARENA.ledgeFeet + 8), `Killed in ${state} at ${x} she falls through a ledge`); }
    assert(boss.state === "defeated" && boss.feet === ARENA.floor && !game.room.sealed, `Killed in ${state} at ${x} she comes down to the floor (${boss.feet})`);
  }
  // Alive, she comes off a ledge the same way: clear of the lip, then down.
  for (const lx of [40, 68, 100, 560, 600]) {
    const { game, boss } = staged({ x: 320, vx: lx, feet: ARENA.ledgeFeet }); syrinxStart(boss, "vault", game);
    for (let i = 0; i < 90; i++) { game.player.hp = 3; game.step({ move: 0 }); const b = boss.b; assert(boss.state !== "drop" || !ARENA.ledges.some(([l, r]) => b.x + 1 < r && b.x + b.w - 1 > l && b.y + b.h > ARENA.ledgeFeet + 1 && b.y < ARENA.ledgeFeet + 8), `Dropping from the ledge at ${lx} she passes through it`); }
    assert(["stuck", "rise"].includes(boss.state) || boss.moves.length > 1, "And is stuck on the floor");
  }
  const won = wins[0].game;
  won.rest({ x: 180, feet: ARENA.floor });
  assert(!won.room.actors.some(a => a.kind === "syrinx" && a.alive) && !won.room.sealed, "Her fall lasts, and the door opens");
  const range = (m, k) => { const ts = all.filter(t => t.move === m).map(t => t[k]); return [Math.min(...ts), Math.max(...ts)]; };
  const picture = syrinxDrawn();   // her second look (4.11), every tick of every move
  return { picture, reflections, rise, echo, ride, breakable, spots, apart: Math.min(...[p1, p2, ...wins].map(r => r.apart)), idle: Math.max(...[p1, p2, ...wins].map(r => r.idle)), pace: { mean: pace.mean, stubborn: stubborn.mean, outside: pace.runs.filter(r => r.seconds < 95 || r.seconds > 115).length, of: pace.runs.length, range: [Math.min(...pace.runs.map(r => r.seconds)), Math.max(...pace.runs.map(r => r.seconds))] },
    wins: wins.map(w => ({ breaking: w.breaking, seconds: +(w.ticks / 60).toFixed(1), splits: w.splits, breaks: w.breaks, flinches: w.flinches, staggers: w.staggers, crowd: w.crowd, strikes: w.strikes })),
    avoidance: [p1, p2].map(r => ({ phase: r.phase, moves: r.moves, seen: r.seen })),
    windows: Object.fromEntries(Object.keys(tells).map(m => [m, { tell: range(m, "tell"), active: range(m, "active"), punish: range(m, "punish") }])) };
}
