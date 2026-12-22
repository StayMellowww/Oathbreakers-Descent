// Vorag's proof (Milestone 4.10d), replayed with the production controller, zero Relics, zero Soul and the
// Oathblade. Ignis's method (tools/ignis-routes.mjs): a reactive bot that looks a short way ahead with clones
// of the real Vessel and the real boss and takes a plan that loses no Ward. It proves avoidance through both
// phases, every move from every spot, wins on short baits and on long ones, and a practised pace. His own
// rules (the bait, hiding, the Draught, careless play) are checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { drawVorag, drawVoragEffects, voragLights, voragPose } from "../src/game/vorag-art.js";
import { W as SW, grid as sculpted, sculpt } from "../src/game/vorag-sculpt.js";
import { ARENA, V, fitting, isDry, isLying, strandOf, voragHazards, voragHarmless, voragStart, whereIs } from "../src/game/vorag.js";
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
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : k === "moves" || k === "told" ? v[k].slice() : deep(v[k], seen);
  return o;
}
export const voragOf = game => game.room.actors.find(a => a.kind === "vorag");
export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(voragOf(game));
  player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, room: { sealed: true, actors: [boss], map: game.room.map } };
  const hp0 = player.hp, bossHp0 = boss.hp, sim = { player, boss, k: 0 };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    sim.k = k; fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    if (player.hp < hp0) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hits: bossHp0 - boss.hp, x: player.x, feet: player.feet, grounded: player.b.grounded, boss };
}

// His openings: whenever he lies harmless and can be cut.
const OPEN = new Set(["stranded", "slide", "lashed", "cough", "fallen", "sink", "kneel", "lie", "crawl", "swell"]);
export const open = a => OPEN.has(a.state);
const HORIZON = 64;
// How far the Vessel is from the nearest of him, and which way he is.
const gapTo = (b, x) => (x < b.x ? b.x - x : x > b.x + b.w ? x - b.x - b.w : 0);
const towardsOf = (b, x) => (x < b.x + 4 ? 1 : x > b.x + b.w - 4 ? -1 : 0);

export function plans(game, { strike }, canCut = () => true) {
  const out = [], air = !game.player.b.grounded;
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    if (air) {
      for (const wait of [0, 6, 14, 24]) { let down = null; out.push({ name: `again${dir}/${wait}`, f: (k, sim) => { if (k === 0) down = null; if (down === null && sim.player.b.grounded) down = k; return { move: dir, ...(down !== null && k === down + wait ? { jump: true } : {}) }; } }); }
      continue;
    }
    for (const j of [0, 3, 6, 10, 15, 21, 28, 36, 46]) out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
    // The second lash: a jump, and another some time after it lands.
    for (const j of [0, 6, 14]) for (const wait of [0, 8, 16]) {
      let down = null;
      out.push({ name: `twice${dir}@${j}/${wait}`, jump: j, f: (k, sim) => {
        if (k === 0) down = null;
        if (k > j + 4 && sim.player.b.grounded && down === null) down = k;
        return { move: dir, ...(k === j || (down !== null && k === down + wait) ? { jump: true } : {}) };
      } });
    }
  }
  // To a place out from the water, on whichever bank it is on.
  if (!air) for (const d of [10, 40, 80, 120, 150]) out.push({ name: `d${d}`, f: (k, sim) => {
    const p = sim.player, w = whereIs(p), to = w.side < 0 ? ARENA.west - d : ARENA.east + d;
    return { move: Math.abs(to - p.x) < 3 ? 0 : Math.sign(to - p.x), jump: w.pool && p.b.grounded && Math.min(p.x - ARENA.west, ARENA.east - p.x) < 26 };
  } });
  if (strike) for (const after of [0, -1, 1]) out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
    const p = sim.player, b = sim.boss.b, t = towardsOf(b, p.x), gap = gapTo(b, p.x);
    if (k >= 26) return { move: after };
    if (gap > 14) return { move: t };
    if (!p.action && t && p.b.facing !== t) return { move: t };
    return p.action || !canCut(sim) ? { move: 0 } : { move: 0, command: "attack" };
  } });
  return out;
}

function score(game, r, plan, { strike, bait }) {
  const boss = voragOf(game), w = whereIs({ x: r.x, feet: r.feet }), want = bait === "short" ? 34 : bait === "long" ? 108 : [40, 76, 108][boss.moves.length % 3];
  let s = 0;
  if (strike && open(boss)) s += r.hits * 3 - Math.max(0, gapTo(r.boss.b, r.x) - 12) * 0.6;
  else s += r.hits * 1.5 - (w.ledge ? 80 : Math.abs((w.pool ? -40 : w.d) - want) * 0.4);
  if (plan.jump !== undefined) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}

export function voragBot(game, { strike = true, bait = "any", canCut } = {}) {
  const mode = { strike, bait }, stats = { replans: 0, unsafe: [] };
  let current = null;
  function decide() {
    const boss = voragOf(game), real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, mode, canCut)) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost) continue;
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
  const game = new Practice(() => {}, "gullet-vault");
  game.player.place(fromDoor ? arrivalAt(game.room, 1).x : 140, ARENA.floor);
  game.player.b.facing = 1;
  const boss = voragOf(game);
  if (phase === 2) boss.hp = boss.lastHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}
// Mid-fight, his opener over, under the water, the Vessel at vx.
export function staged({ phase = 1, vx = 140, feet = null, dry = false } = {}) {
  const { game, boss } = arena({ fromDoor: false }), p = game.player, side = vx < 320 ? -1 : 1;
  game.room.sealed = true;
  p.place(vx, feet ?? (vx > ARENA.west && vx < ARENA.east ? ARENA.bed : ARENA.floor)); p.b.facing = -side;
  Object.assign(boss, { revealed: 1, opener: 3, phase, state: "under", timer: 0, follow: 30, lip: side < 0 ? ARENA.west : ARENA.east });
  boss.from = boss.lip; boss.face = side; boss.wx = boss.cx = boss.lip - side * V.inset;
  if (phase === 2) { boss.hp = boss.lastHp = boss.maxHp / 2 - 20; boss.level = 1; boss.thirstAt = game.tick + 100000; }
  if (dry) { boss.dryUntil = game.tick + V.draught.dry; boss.level = -1; boss.state = "lie"; }
  return { game, boss };
}

// Every blow goes where the Vessel stood as its tell began, and never moves after.
const aims = new WeakMap(), PLACE = { biteTell: a => a.reach, bite: a => a.reach, retchTell: a => a.marks.map(m => m.x).join(), ring: a => a.from, breach: a => a.from };
function aimed(boss) {
  const at = PLACE[boss.state]?.(boss);
  if (at === undefined) return aims.delete(boss);
  if (aims.has(boss)) assert.equal(at, aims.get(boss), `His mark moved in ${boss.state}`); else aims.set(boss, at);
}
function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = voragOf(game), input = boss?.state === "dormant" ? { move: 1 } : decide(i), hp = game.player.hp;
    game.step(input);
    if (!boss) continue;
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, kinds: boss.alive ? voragHazards(boss).map(h => h.kind) : [], lost: hp - game.player.hp, px: game.player.x, feet: game.player.feet, dry: isDry(boss) });
    aimed(boss);
  }
}
const lostIn = log => log.reduce((n, l) => n + l.lost, 0);
// How long he is out of reach: the longest single stay under the water, and the share of the fight.
function hidden(log) {
  const fight = log.filter(l => !["dormant", "reveal", "defeated"].includes(l.state));
  let run = 0, worst = 0, all = 0;
  for (const l of fight) { if (["under", "ring"].includes(l.state)) { all++; run = l.state === "under" ? run + 1 : run; worst = Math.max(worst, run); } else run = 0; }
  return { worst, share: +(all / fight.length).toFixed(3) };
}

const ATTACKS = ["bite", "lash", "retch", "rising", "draught"];
const TELL = { bite: "biteTell", lash: "lashTell", retch: "retchTell", rising: "ring", draught: "draughtTell" };
const REST = { bite: "stranded", lash: "lashed", retch: "cough", rising: "fallen", draught: "lie" };
export function traceMoves(log, moves) {
  return moves.map((m, i) => {
    const span = log.filter(l => l.tick >= m.tick && l.tick < (moves[i + 1]?.tick ?? Infinity)), n = f => span.filter(f).length;
    return { ...m, tell: n(l => l.state === TELL[m.move]), active: m.move === "draught" ? n(l => l.state === "draught") : n(l => l.kinds.length), punish: n(l => l.state === REST[m.move]),
      complete: Boolean(moves[i + 1]) && !span.some(l => ["kneel", "defeated"].includes(l.state)) };
  });
}

export function voragAvoidance(phase, ticks = 3600, bait = "any") {
  const { game, boss } = arena({ phase }), log = [], bot = voragBot(game, { strike: false, bait });
  run(game, bot, ticks, log);
  return { phase, lost: lostIn(log), moves: boss.moves.length, seen: [...new Set(boss.moves.map(m => m.move))], trace: traceMoves(log, boss.moves), hidden: hidden(log), boss, log, unsafe: bot.stats.unsafe };
}
export function voragWin({ bait = "any", ticks = 16000 } = {}) {
  const { game, boss } = arena(), log = [], bot = voragBot(game, { bait });
  run(game, bot, ticks, log, () => boss.state === "defeated");
  return { bait, ticks: game.tick, lost: lostIn(log), defeated: boss.state === "defeated", staggers: boss.staggers, drinks: boss.drinks, swallowed: boss.swallowed, moves: boss.moves.length,
    trace: traceMoves(log, boss.moves), hidden: hidden(log), boss, game, log, unsafe: bot.stats.unsafe };
}

// A practised player, as Ignis's was measured: late to an opening by 10 ticks, two cuts in each at most (three
// where he lies long), one opening in seven let go by. Reveal to fall.
export function voragPace({ seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888], bait = "any" } = {}) {
  const runs = seeded(`vorag/${bait}`, seeds, seed => {
    const { game, boss } = arena();
    let left = 0, was = null, from = 0, lost = 0, begun = 0;
    const bot = voragBot(game, { bait, canCut: sim => left > 0 && open(sim.boss) && sim.boss.timer >= (["slide", "sink"].includes(sim.boss.state) ? 0 : 10) });
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) {
        if (open(boss) && !["slide", "sink"].includes(boss.state) && !(boss.state === "lie" && was === "crawl")) left = chance() < 0.15 ? 0 : boss.state === "kneel" || (boss.state === "stranded" && strandOf(boss) > 84) || boss.state === "fallen" ? 3 : 2;
        was = boss.state;
      }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
      if (!begun && boss.phase === 2) begun = game.tick;
    }
    return { seconds: +((game.tick - from) / 60).toFixed(1), half: +((begun - from) / 60).toFixed(1), lost, defeated: boss.state === "defeated", staggers: boss.staggers, drinks: boss.drinks };
  });
  return { mean: +(runs.reduce((s, r) => s + r.seconds, 0) / runs.length).toFixed(1), runs };
}

// Every move at a Vessel on every 24 px of floor, hard against both walls, in the pool and on both ledges, in
// both phases, and with the hall dry: answered to its rest with no Ward lost.
export const VORAG_SPOTS = [[36, 312], [604, 312], [40, 216], [64, 216], [90, 216], [558, 240], [580, 240], [602, 240], ...Array.from({ length: 23 }, (_, i) => 56 + i * 24).map(x => [x, x > 216 && x < 424 ? 328 : 312])];
export function voragSpots(only = null) {
  let spots = 0; const lostAt = [];
  for (const [phase, dry] of [[1, false], [2, false], [2, true]]) for (const move of ATTACKS) {
    if (only && !only(phase, dry, move)) continue;
    for (const [x, feet] of VORAG_SPOTS) {
      const { game, boss } = staged({ phase, vx: x, feet, dry });
      if (move === "draught") boss.thirstAt = 0;
      game.step({ move: 0 });
      if (!fitting(boss, game)[move]) continue;
      if (dry) boss.wx0 = boss.wx - boss.face * 60;
      voragStart(boss, move, game);
      const log = [], n = boss.moves.length;
      run(game, voragBot(game, { strike: false }), 400, log, () => boss.state === REST[move] || boss.moves.length > n);
      if (boss.state !== REST[move] || lostIn(log)) lostAt.push(`${phase}${dry ? " dry" : ""} ${move} at ${x},${feet} (${boss.state})`);
      spots++;
    }
  }
  assert.deepEqual(lostAt, [], `Moves that cost a Ward: ${lostAt.join("; ")}`);
  return spots;
}

// The bait: the further from the water he is tempted, the longer he lies; and a Vessel that has only stepped
// back gets more cuts for it.
export function voragBait() {
  const out = [];
  for (const side of [-1, 1]) {
    let was = [0, 0];
    for (const d of [16, 48, 80, 112]) {
      const vx = (side < 0 ? ARENA.west : ARENA.east) + side * d, { game, boss } = staged({ vx });
      voragStart(boss, "bite", game); let cuts = 0, hp = boss.hp;
      for (let i = 0; i < 260 && !(boss.state === "slide" && boss.timer > 2); i++) {
        const p = game.player, b = boss.b, gap = gapTo(b, p.x), t = towardsOf(b, p.x);
        game.step(boss.state !== "stranded" ? { move: Math.abs(p.x - vx) < 34 ? side : 0 } : gap > 14 ? { move: t } : p.b.facing !== t && t && !p.action ? { move: t } : { move: 0, command: p.action ? undefined : "attack" });
        if (boss.hp < hp) { cuts++; hp = boss.hp; }
        if (boss.state === "kneel") break;
      }
      assert.equal(game.player.hp, 3, `Baited at ${d} it costs a Ward`);
      const lay = Math.round(V.bite.base + (d + V.bite.half) * V.bite.per);
      assert(lay > was[0] && cuts >= was[1], `Baited at ${d} he lies ${lay} ticks for ${cuts} cuts, after ${was}`); was = [lay, cuts];
      out.push([side, d, lay, cuts]);
    }
  }
  return out;
}

// Hiding: standing still anywhere, on the ledges and against the walls too, the Vessel is struck.
export function voragHiding() {
  let places = 0, longest = 0;
  for (const phase of [1, 2]) for (const [x, feet] of VORAG_SPOTS) {
    const { game } = staged({ phase, vx: x, feet });
    let n = 0; while (game.player.hp === 3 && n < 1500) { game.step({ move: 0 }); n++; }
    assert(game.player.hp < 3, `Still at ${x},${feet} the Vessel is safe for ever in phase ${phase}`);
    longest = Math.max(longest, n); places++;
  }
  return { places, longest };
}

// Careless play, each kind from six places: hopping and cutting, standing at him and cutting, pogos alone, and a
// blade held at a fixed gap from him or from the lip. A fight won so costs at least one Ward.
export const VORAG_CARELESS = ["hop", "mash", "pogo", "gap8", "gap14", "gap20", "gap26", "lip4", "lip24", "lip60", "lip130", "lip176", "pool"];
export function voragCareless(kinds = VORAG_CARELESS) {
  let runs = 0, won = 0, least = 99; const free = [];
  for (const kind of kinds) for (const x of [100, 200, 440, 560]) for (const beat of [14, 20, 28]) {
    const { game, boss } = staged({ vx: x }); let lost = 0;
    boss.opener = 0;
    for (let i = 0; i < 9000 && boss.alive; i++) {
      const p = game.player, hp = p.hp, b = boss.b, gap = gapTo(b, p.x), t = towardsOf(b, p.x), side = p.x < 320 ? -1 : 1, hold = Number(kind.match(/\d+$/)?.[0]);
      const out = p.b.grounded && p.feet > 320 && Math.min(p.x - 216, 424 - p.x) < 14;   // up out of the pool when pressed to its side
      if (kind === "pogo") game.step(p.b.grounded ? { move: t, jump: i % 2 === 0 } : { move: t, down: true, command: p.b.vy > 0 && !p.action ? "attack" : undefined });
      else {
        const to = kind === "pool" ? 320 : kind.startsWith("lip") ? (side < 0 ? 216 : 424) + side * hold : null;
        const move = to !== null ? (Math.abs(to - p.x) > 3 ? Math.sign(to - p.x) : p.b.facing === side && kind !== "pool" ? -side : 0) : kind.startsWith("gap") ? (gap > hold + 2 ? t : gap < hold - 2 ? -(t || 1) : t && p.b.facing !== t ? t : 0) : gap > 12 ? t : t && p.b.facing !== t ? t : 0;
        game.step({ move, jump: (kind === "hop" && p.b.grounded && i % 2 === 0) || (out && move !== 0), command: i % beat === 0 ? "attack" : undefined });
      }
      if (p.hp < hp) { lost += hp - p.hp; p.hp = 3; }
    }
    runs++; if (!boss.alive) { won++; least = Math.min(least, lost); } if (!lost) free.push(`${kind} from ${x} every ${beat}`);
  }
  assert.deepEqual(free, [], `Careless fights that lost no Ward: ${free.join("; ")}`);
  return { runs, won, least };
}

// The critic's greedy player (round 1): it keeps one distance from the water, answers each tell by a fixed rule
// some ticks late, and cuts whenever he is in reach, tells included. It never looks ahead. However near or far
// it stands it must take 45 seconds at the least, and the nearer the water, or in it, the longer.
export function greedy(game, { home, react = 14, lead = 9 }) {
  const hist = [], OUT = new Set(["stranded", "kneel"]), lip = s => (s < 0 ? ARENA.west : ARENA.east);
  return () => {
    const a = voragOf(game), p = game.player, b = a.b, w = whereIs(p), s = w.side;
    hist.push({ state: a.state, timer: a.timer, reach: a.reach, lip: a.lip, face: a.face });
    const h = hist[Math.max(0, hist.length - 1 - react)], seen = h.state, now = a.state, gap = gapTo(b, p.x), t = towardsOf(b, p.x);
    const walk = (x, tol = 3) => { const move = Math.abs(x - p.x) <= tol ? 0 : Math.sign(x - p.x); return { move, jump: w.pool && p.b.grounded && Math.min(p.x - ARENA.west, ARENA.east - p.x) < 16 && move === (p.x < 320 ? -1 : 1) }; };
    const cut = (reach = 14) => (gap > reach ? { move: t } : p.action ? { move: 0 } : t && p.b.facing !== t ? { move: t } : { move: 0, command: "attack" });
    if (seen === "biteTell" || (seen === "bite" && h.timer <= 11)) {
      if (home <= 16 && seen === "biteTell" && a.timer < 18 && gap <= 16) return cut(16);
      const m = h.lip + h.face * (h.reach - V.bite.half), x0 = m - V.bite.half, x1 = m + V.bite.half;
      if (p.x + 4 < x0 - 1 || p.x - 4 > x1 + 1 || !["biteTell", "bite"].includes(now)) return OUT.has(now) ? cut() : { move: 0 };
      return { move: Math.sign((h.face > 0 ? x1 + 8 : x0 - 8) - p.x) };
    }
    if (seen === "lashTell" || now === "lash") {
      if (now === "lashTell" && a.timer === V.lash.tell - lead) return { move: 0, jump: true };
      if (now === "lash" && a.lashes > 1 && a.timer === V.lash.active + V.lash.again - lead) return { move: 0, jump: true };
      if (now === "lash" && a.lashes <= 1 && a.timer > a.lashFrom + 10) return cut();
      return gap <= 16 && a.canTakeHit ? cut(16) : { move: 0 };
    }
    const marks = seen === "retchTell" || now === "retch" || now === "cough" ? (a.marks ?? []).filter(m => m.t <= 30) : [];
    if (marks.length) {
      if (marks.some(m => p.x + 5 > m.x0 && p.x - 5 < m.x1)) {
        let best = null; for (let x = 38; x <= 602; x += 2) if (!marks.some(m => x + 6 > m.x0 && x - 6 < m.x1) && (x > 216 && x < 424) === w.pool && (best === null || Math.abs(x - p.x) < Math.abs(best - p.x))) best = x;
        return best === null ? { move: 0 } : walk(best, 1);
      }
      return gap <= 16 && a.canTakeHit ? cut(16) : { move: 0 };
    }
    if (seen === "ring" || now === "breach") { const d = p.x - a.from; return { move: Math.abs(d) >= 40 ? 0 : (d || 1) > 0 ? (p.x > 560 ? -1 : 1) : p.x < 80 ? 1 : -1 }; }
    if (seen.startsWith("draught") && now.startsWith("draught")) return { move: a.face };
    if (open(a) && a.canTakeHit) return cut();
    if (a.canTakeHit && gap <= 16) return cut(16);
    const go = walk(lip(s) + s * home); return !go.move && !p.action && p.b.facing !== -s ? { move: -s } : go;
  };
}
export function voragGreedy(homes = [4, 16, 50, 80, 112, 140, -60, -104]) {
  const out = {};
  for (const home of homes) {
    const secs = []; let lost = 0;
    for (const react of [10, 14, 18]) {
      const { game, boss } = arena(), act = greedy(game, { home, react }); let from = 0;
      for (let i = 0; i < 15000 && boss.alive; i++) { const hp = game.player.hp; game.step(boss.state === "dormant" ? { move: 1 } : act()); if (!from && boss.revealed) from = game.tick; lost += hp - game.player.hp; game.player.hp = 3; }
      assert(!boss.alive, `Greedy from ${home} px never brings him down`); secs.push((game.tick - from) / 60);
    }
    out[home] = { mean: +(secs.reduce((a, b) => a + b) / 3).toFixed(1), least: +Math.min(...secs).toFixed(1), lost };
    assert(Math.min(...secs) >= 45, `Greedy from ${home} px takes only ${out[home].least} s`);
  }
  if (homes.length === 8) {
    const far = Math.min(out[80].mean, out[112].mean);
    assert(out[4].mean >= far * 1.12 && out[16].mean >= far * 1.05, `At the lip the greed must be slower than far back: ${JSON.stringify(out)}`);
    assert(out[-60].mean >= far * 1.12 && out[-104].mean >= far * 1.12, `In the pool too: ${JSON.stringify(out)}`);
  }
  return out;
}

// The Great Draught: walked out of from every place on both banks by a Vessel that is 20 ticks late; a Vessel
// that stands is swallowed for one Ward, never more, and set down on dry stone with time to move. Then the
// hall is dry, and he is never under the water for eight seconds.
export function voragDraught() {
  let walked = 0, swallowed = 0, least = 999;
  const begin = (vx, hp = 3) => { const s = staged({ phase: 2, vx }); s.boss.thirstAt = 0; s.game.step({ move: 0 }); voragStart(s.boss, "draught", s.game); s.game.player.hp = hp; return s; };
  for (const side of [-1, 1]) for (let d = 2; d <= 180; d += 14) {
    const vx = (side < 0 ? ARENA.west : ARENA.east) + side * d;
    { const { game, boss } = begin(vx); for (let i = 0; i < 140 && boss.state !== "lie"; i++) game.step({ move: i >= 20 ? side : 0 }); assert(game.player.hp === 3 && boss.state === "lie", `Walking away from ${d} px it costs a Ward`); walked++; }
    if (d > 80) continue;
    const { game, boss } = begin(vx), p = game.player; let held = 0, at = 0;
    for (let i = 0; i < 400 && !at; i++) { game.step({ move: 0, command: i % 9 === 0 ? "attack" : undefined }); if (boss.state === "gulp") held++; if (boss.state === "swell") at = i; }
    assert(boss.swallowed === 1 && p.hp === 2 && !p.swallowed && held >= V.draught.held, `Standing at ${d} it is swallowed once, for one Ward (${p.hp}, ${boss.swallowed})`);
    assert(p.b.grounded && p.feet === ARENA.floor && (p.x - boss.lip) * side > V.draught.mouth, "Set down on the stone");
    let n = 0; while (p.hp === 2 && n < 200) { game.step({ move: 0 }); n++; } least = Math.min(least, n); swallowed++;
  }
  assert(least >= 40, `A Vessel thrown up is struck again after ${least} ticks`);
  // At its last Ward it falls, as from any blow, and the hall is left as it was.
  { const { game } = begin(190, 1); for (let i = 0; i < 600 && game.room.actors.some(a => a.kind === "vorag" && a.state !== "dormant"); i++) game.step({ move: 0 }); assert(!game.player.swallowed && game.player.hp === 3, "Swallowed at the last Ward, it dies and comes back"); }
  { const { game, boss } = begin(80); let dry = 0; for (let i = 0; i < 900; i++) { game.player.hp = 3; game.player.invul = 9; game.step({ move: i < 120 ? -1 : 0 }); if (isDry(boss)) { dry++; assert(!["under", "ring"].includes(boss.state), "Dry, he cannot go under"); } } assert(dry >= V.draught.dry && dry <= V.draught.dry + 260, `The hall stood dry ${dry} ticks`);
    assert(!isDry(boss) && boss.level > 0.9, "Then the tide is back"); }
  return { walked, swallowed, least };
}

// The numbers a player relies on, and the rules of what can be struck.
export function voragRules() {
  assert(V.bite.tell >= 38 && V.lash.tell >= 34 && V.retch.tell >= 40 && V.rising.tell >= 36 && V.draught.tell >= 36, "No tell is shorter than the design's");
  assert(V.under.cap === 90 && V.draught.every === 1320 && V.draught.dry === 480 && V.draught.pull < 1.5 && V.stagger.every === 900, "Under for 90 ticks at most; a Draught every 22 s, dry for 8; a pull weaker than a walk; a stagger every 15 s");
  // Struck in every tell and opening he is harmed.
  for (const [move, state, vx] of [["bite", "biteTell", 212], ["bite", "stranded", 150], ["lash", "lashTell", 213], ["lash", "lashed", 170], ["retch", "retchTell", 212], ["retch", "cough", 170], ["rising", "fallen", 100], ["draught", "draughtTell", 212]]) {
    const { game, boss } = staged({ phase: move === "rising" || move === "draught" ? 2 : 1, vx }); voragStart(boss, move, game);
    for (let i = 0; i < 300 && !(boss.state === state && boss.timer > 12); i++) { game.player.place(vx, ARENA.floor); game.player.hp = 3; game.player.invul = 9; game.step({ move: 0 }); }
    const hp = boss.hp; assert.equal(boss.state, state);
    for (let i = 0; i < 18; i++) { const p = game.player; p.invul = 9; if (i === 0) p.b.facing = towardsOf(boss.b, p.x) || 1; game.step({ move: 0, command: i === 0 ? "attack" : undefined }); }
    assert(boss.hp < hp, `A blow in ${state} harms him`);
  }
  // Turned about in the dry hall, he can be cut anywhere along him; and no blow does more than half in his tells.
  for (const vx of [250, 270, 300, 330]) for (const state of ["lashTell", "lash", "lashed"]) {
    const { game, boss } = staged({ phase: 2, vx: 150, dry: true }), p = game.player; voragStart(boss, "lash", game);
    for (let i = 0; i < 200 && !(boss.state === state && boss.timer > 3); i++) { p.place(150, ARENA.floor); p.invul = 9; game.step({ move: 0 }); }
    p.place(vx, ARENA.bed); const hp = boss.hp; for (let i = 0; i < 16; i++) { p.invul = 9; game.step({ move: 0, command: i === 0 ? "attack" : undefined }); }
    assert.equal(hp - boss.hp, 20, `Cut at ${vx} in a dry ${state}`);
  }
  // A pogo on his neck harms him; on the lids it is turned.
  for (const [back, turned] of [[20, false], [80, true]]) {
    const { game, boss } = staged({ vx: 110 }); voragStart(boss, "bite", game); for (let i = 0; i < 200 && !(boss.state === "stranded" && boss.timer > 4); i++) { game.player.place(110, 216); game.player.invul = 9; game.step({ move: 0 }); }
    const hp = boss.hp; let rung = false; game.player.place(boss.from + boss.face * (boss.reach - back), boss.b.y - 22);
    for (let i = 0; i < 26; i++) { game.player.invul = 9; game.step({ move: 0, down: true, command: game.player.b.vy > 0 && !game.player.action ? "attack" : undefined }); rung ||= boss.ward >= 9; }
    assert(rung === turned && (boss.hp < hp) === !turned, `A pogo ${back} px behind his jaw is ${turned ? "turned" : "felt"}`);
  }
  // Under the water no blow finds him; the tide itself hurts nobody, on the banks or in the pool.
  { const { game, boss } = staged({ vx: 214 }); boss.follow = 9999; const hp = boss.hp; for (let i = 0; i < 80; i++) { boss.timer = 5; boss.wx = 230; game.step({ move: 0, command: i % 20 === 0 ? "attack" : undefined }); } assert.equal(boss.hp, hp, "Out of reach under the water"); }
  for (const x of [100, 260, 320, 540]) { const { game, boss } = staged({ vx: x }); boss.hp = boss.lastHp = boss.maxHp / 2; let n = 0; while (boss.phase === 1 || boss.state === "tide") { game.step({ move: 0 }); assert(++n < 400); } assert(game.player.hp === 3 && boss.level > 0.95, `The tide coming in at ${x}`); }
  // Five quick cuts bring him down, and five more straight after do not.
  { const { game, boss } = staged({ vx: 60 }); voragStart(boss, "bite", game); while (boss.state !== "stranded") { game.player.invul = 9; game.player.place(60, 312); game.step({ move: 0 }); }
    const five = () => { for (let i = 0; i < 5; i++) { boss.hp -= 20; for (let k = 0; k < 14; k++) { boss.state = boss.state === "kneel" ? "kneel" : "stranded"; boss.timer = 0; game.player.invul = 9; game.step({ move: 0 }); if (boss.state === "kneel") return true; } } return false; };
    assert(five(), "Five quick cuts stagger him"); boss.state = "stranded"; assert(!five(), "Not again inside 15 seconds"); }
  return true;
}

// Every tick of every move, drawn: each number finite, nothing out of the hall, few lights; and everything that
// hurts is drawn where and when it hurts.
export function voragDrawn(phases = [1, 2, 3]) {
  let ticks = 0, most = 0, lights = 0, compared = 0;
  // The marks on him belong to him: moved by whole pixels, he is the same picture.
  if (phases.includes(1)) for (const [move, state, at] of [["bite", "biteTell", 30], ["bite", "stranded", 16], ["rising", "breach", 5], ["draught", "draught", 30]]) {
    const { game, boss } = staged({ phase: 2, vx: 130 }); voragStart(boss, move, game);
    for (let i = 0; i < 200 && !(boss.state === state && boss.timer === at); i++) { game.player.hp = 3; game.player.invul = 9; game.step({ move: 0 }); }
    const p = voragPose(boss, 0), by = v => v && [v[0] + 3, v[1] + 2, ...v.slice(2)], snap = v => v && v.map(Math.round);
    const still = { ...p, spine: p.spine.map(snap), head: snap(p.head), near: snap(p.near), far: snap(p.far) };
    sculpt(still); const was = sculpted.slice(); sculpt({ ...still, spine: still.spine.map(by), head: by(still.head), near: by(still.near), far: by(still.far) });
    let all = 0, off = 0; for (let n = 0; n < was.length - 3 - 2 * SW; n++) if (was[n]) { all++; if (sculpted[n + 3 + 2 * SW] !== was[n]) off++; }
    assert(all > 2000 && off < all * 0.03, `${state}: ${off} of ${all} px change when he moves by whole pixels`);
  }
  // In the dry hall all of him is always there: what is drawn never halves from one tick to the next.
  if (phases.includes(3)) for (const move of ["bite", "lash"]) for (const vx of [170, 470]) {
    const { game, boss } = staged({ phase: 2, vx, dry: true }); voragStart(boss, move, game); let was = 0;
    for (let i = 0; i < 260 && isDry(boss); i++) {
      game.player.hp = 3; game.player.invul = 9; game.player.place(vx, ARENA.floor); game.step({ move: 0 });
      let area = 0; drawVorag((x, y, w, h) => { area += w * h; }, boss, game.tick);
      assert(!was || area > was * 0.5, `Dry ${move} at ${vx}: ${boss.state} ${boss.timer} draws ${area} px after ${was}`); was = area;
    }
  }
  for (const ph of phases) for (const move of [...ATTACKS, "fall", "tide"]) for (const vx of [80, 180, 260, 400, 470, 590]) {
    const phase = Math.min(2, ph), dry = ph === 3, { game, boss } = staged({ phase, vx, dry }); boss.thirstAt = 0; game.step({ move: 0 });
    if (move === "fall") boss.hp = 0; else if (move === "tide") { if (ph > 1) continue; boss.hp = boss.lastHp = boss.maxHp / 2; } else if (!fitting(boss, game)[move]) continue; else voragStart(boss, move, game);
    for (let i = 0; i < 260; i++) {
      game.player.hp = 3; game.player.invul = 9; if (!["gulp", "spit"].includes(boss.state)) game.player.place(vx, vx > 216 && vx < 424 ? 328 : 312); game.step({ move: 0 });
      const drawn = []; let n = 0;
      const rect = (x, y, w, h, c, m) => { n++; assert([x, y, w, h, ...c, m.z, m.e ?? 0].every(Number.isFinite), `${move} ${boss.state} ${boss.timer}: ${[x, y, w, h, c, m.z, m.e]}`); assert(w > 0 && h > 0 && y > 0 && y + h <= ARENA.bed + 1 && x >= ARENA.left - 1 && x + w <= ARENA.right + 1, `${move} ${boss.state} ${boss.timer}: drawn at ${x},${y} ${w}x${h}`); drawn.push([x, y, w, h]); };
      drawVorag(rect, boss, game.tick); drawVoragEffects(rect, boss, game.tick);
      const ls = voragLights(boss); assert(ls.every(l => [l.x, l.y, l.radius, l.intensity].every(Number.isFinite))); lights = Math.max(lights, ls.length); most = Math.max(most, n); ticks++;
      const live = voragHazards(boss); if (!voragHarmless(boss) && boss.alive) live.push({ kind: "contact", shape: boss.box });
      for (const { kind, shape } of live) { let on = 0, all = 0; for (let x = shape.x + 2; x < shape.x + shape.w - 1; x += 4) for (let y = shape.y + 2; y < Math.min(shape.y + shape.h, x > 216 && x < 424 ? 316 : 312); y += 3) { all++; if (drawn.some(([a, b, w, h]) => x >= a - 2 && x <= a + w + 2 && y >= b - 2 && y <= b + h + 2)) on++; } if (all) assert(on / all >= (kind === "contact" ? 0.6 : 0.75), `${kind} hurts where nothing is drawn: ${on} of ${all} in ${move} ${boss.state} ${boss.timer} at ${vx}`); compared++; }
    }
  }
  assert(lights <= 6, `${lights} lights of his own`);
  return { ticks, most, lights, compared };
}

// Three parts, so that they can run beside each other.
export function voragChecks() {
  const { game, boss } = arena();
  assert(!boss.canTakeHit && boss.state === "dormant", "Before the seal there is only the pool");
  for (let i = 0; i < 10; i++) game.step({ move: 0 });
  assert(!game.room.sealed && boss.state === "dormant", "He waits until the Vessel is in the hall");
  for (let i = 0; i < 200 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Crossing into the hall drops the seal");
  for (let i = 0; i < 400 && !boss.revealed; i++) game.step({ move: 1, jump: i % 30 === 0 });
  assert(boss.revealed && game.player.hp === 3, "Walked into through the whole reveal, he never hurts the Vessel");

  const bait = voragBait(), hiding = voragHiding(), careless = voragCareless(), draught = voragDraught(), rules = voragRules(), drawn = voragDrawn(), greed = voragGreedy(), spots = voragSpots();
  return { bait, hiding, careless, draught, rules, drawn, spots, greed };
}

// Whole fights: a minute kept away from in each phase, and won on short baits and on long ones.
export function voragFights() {
  const p1 = voragAvoidance(1), p2 = voragAvoidance(2), wins = ["short", "long"].map(bait => voragWin({ bait }));
  for (const r of [p1, p2]) assert.equal(r.lost, 0, `Phase ${r.phase} avoidance lost ${r.lost} Wards`);
  for (const w of wins) { assert(w.defeated, "Each win replay must bring Vorag down"); assert.equal(w.lost, 0, `The win on ${w.bait} baits lost ${w.lost} Wards`); }
  for (const r of [p1, p2, ...wins]) {
    assert.deepEqual(r.unsafe, [], "The bot never stands without a safe plan");
    assert(r.hidden.worst <= V.under.cap && r.hidden.share <= 0.35, `Under the water ${r.hidden.worst} ticks at a time, ${r.hidden.share} of the fight`);
  }
  for (const w of wins) assert.deepEqual(w.boss.moves.slice(0, 2).map(m => m.move), ["bite", "lash"], "He opens with the two lessons of the rooms before him");
  assert(["bite", "lash", "retch"].every(m => p1.seen.includes(m)) && ATTACKS.every(m => p2.seen.includes(m)), `He uses all he has: ${p1.seen}; ${p2.seen}`);
  const all = [...p1.trace, ...p2.trace, ...wins.flatMap(w => w.trace)].filter(t => t.complete);
  for (const t of all) {
    assert(t.tell >= V[t.move].tell - 1, `${t.move} at ${t.tick} told for ${t.tell} ticks`);
    assert(t.punish >= (t.move === "bite" ? 14 : 22), `${t.move} at ${t.tick} leaves a punish of ${t.punish} ticks`);
  }
  // Killed in any state he comes to rest on the stone, the water back in its pool, nothing of his still falling.
  for (const [vx, phase, dry, state] of [[140, 1, false, "under"], [140, 1, false, "biteTell"], [140, 1, false, "stranded"], [300, 1, false, "lash"], [140, 1, false, "retch"], [100, 2, false, "ring"], [100, 2, false, "breach"], [320, 2, false, "fallen"], [540, 2, false, "draught"], [540, 2, true, "crawl"], [140, 2, true, "lie"]]) {
    const { game, boss } = staged({ phase, vx, dry }), move = { biteTell: "bite", stranded: "bite", lash: "lash", retch: "retch", ring: "rising", breach: "rising", fallen: "rising", draught: "draught" }[state];
    if (move) voragStart(boss, move, game);
    for (let i = 0; i < 200 && boss.state !== state; i++) { game.player.hp = 3; game.player.invul = 9; game.player.place(vx, vx > 216 && vx < 424 ? 328 : 312); if (state === "crawl") boss.wx = 320; game.step({ move: 0 }); }
    assert.equal(boss.state, state); boss.hp = 0;
    for (let i = 0; i < 140; i++) game.step({ move: 0 });
    assert(boss.state === "defeated" && !game.room.sealed && !voragHazards(boss).length && !boss.marks && Math.abs(boss.level) < 0.01 && !game.player.swallowed, `Killed in ${state} he comes to rest (${boss.state}, water ${boss.level})`);
  }
  const won = wins[0].game;
  won.rest({ x: 180, feet: ARENA.floor });
  assert(!won.room.actors.some(a => a.kind === "vorag" && a.alive) && !won.room.sealed, "His fall lasts, and the door opens");
  const range = (m, ph, k) => { const ts = all.filter(t => t.move === m && t.phase === ph).map(t => t[k]); return ts.length ? [Math.min(...ts), Math.max(...ts)] : null; };
  return { wins: wins.map(w => ({ bait: w.bait, seconds: +(w.ticks / 60).toFixed(1), staggers: w.staggers, drinks: w.drinks, hidden: w.hidden })),
    avoidance: [p1, p2].map(r => ({ phase: r.phase, moves: r.moves, seen: r.seen, hidden: r.hidden })),
    windows: Object.fromEntries(ATTACKS.map(m => [m, [1, 2].map(ph => ({ tell: range(m, ph, "tell"), punish: range(m, ph, "punish") }))])) };
}

// The practised clears.
export function voragPaceChecks() {
  const pace = voragPace();
  assert(pace.runs.every(r => r.defeated && r.lost === 0), `Every practised clear brings him down with no Ward lost: ${JSON.stringify(pace.runs)}`);
  assert(pace.mean >= 95 && pace.mean <= 115, `A practised clear takes ${pace.mean} s`);
  const s = pace.runs.map(r => r.seconds);
  return { mean: pace.mean, range: [Math.min(...s), Math.max(...s)], outside: s.filter(t => t < 95 || t > 115).length, of: s.length };
}
