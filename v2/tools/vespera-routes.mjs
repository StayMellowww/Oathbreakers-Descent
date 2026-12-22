// Vespera's proof (Milestone 5.5), replayed with the production controller, zero Relics, zero Soul and the
// Oathblade. Vorag's method (tools/vorag-routes.mjs): a bot that looks a short way ahead with clones of the real
// Vessel and the real boss and takes a plan that loses no Ward. Her own rules (the leash, the seal, the freeing, her
// death, careless play) are checked directly.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { arrivalAt } from "../src/game/rooms.js";
import { newCampaign, validate } from "../src/engine/storage.js";
import { ARENA, OPEN, V, canFree, fitting, isTight, vesperaHazards, vesperaStart } from "../src/game/vespera.js";
import { drawVespera, drawVesperaEffects, vesperaLights } from "../src/game/vespera-art.js";
import { seeded } from "./seeded.mjs";

const SHARED = new Set(["spec", "combatMap", "cue", "report"]), LISTS = new Set(["moves", "told", "said"]);
function deep(v, seen = new Map()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(deep(x, seen)); return a; }
  if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, x] of v) m.set(k, deep(x, seen)); return m; }
  if (v instanceof Set) { const s = new Set(); seen.set(v, s); for (const x of v) s.add(deep(x, seen)); return s; }
  const o = Object.create(Object.getPrototypeOf(v));
  seen.set(v, o);
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : LISTS.has(k) ? v[k].slice() : deep(v[k], seen);
  return o;
}
export const vesperaOf = game => game.room.actors.find(a => a.kind === "vespera");
export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(vesperaOf(game));
  player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, campaign: game.campaign, camera: { landing: 0 }, room: { sealed: true, actors: [boss], map: game.room.map } };
  const hp0 = player.hp, bossHp0 = boss.hp, sim = { player, boss, k: 0 };
  let lostAt = null, hauled = false;
  for (let k = 0; k < ticks; k++) {
    sim.k = k; fake.tick++;
    player.step(plan(k, sim), game.room, boss.alive ? [boss] : []);
    boss.step(fake);
    hauled ||= boss.state === "haul";
    if (player.hp < hp0) { lostAt = k; break; }
  }
  return { lost: hp0 - player.hp, lostAt, hauled, hits: bossHp0 - boss.hp, x: player.x, grounded: player.b.grounded, boss };
}
const open = a => OPEN.has(a.state), HORIZON = 64;
const gapTo = (b, x) => (x < b.x ? b.x - x : x > b.x + b.w ? x - b.x - b.w : 0);
const towardsOf = (b, x) => (x < b.x + 4 ? 1 : x > b.x + b.w - 4 ? -1 : 0);

export function plans(game, { strike, leash }, canCut = () => true) {
  const out = [], air = !game.player.b.grounded;
  for (const dir of [0, -1, 1]) {
    out.push({ name: `run${dir}`, f: () => ({ move: dir }) });
    if (air) {
      for (const wait of [0, 6, 14, 24]) { let down = null; out.push({ name: `again${dir}/${wait}`, f: (k, sim) => { if (k === 0) down = null; if (down === null && sim.player.b.grounded) down = k; return { move: dir, ...(down !== null && k === down + wait ? { jump: true } : {}) }; } }); }
      continue;
    }
    for (const j of [0, 3, 6, 10, 15, 21, 28, 36, 46]) out.push({ name: `jump${dir}@${j}`, jump: j, f: k => ({ move: dir, ...(k === j ? { jump: true } : {}) }) });
    for (const n of [6, 14, 24]) out.push({ name: `step${dir}/${n}`, f: k => ({ move: k < n ? dir : 0 }) }, { name: `dash${dir}@${n}`, f: k => ({ move: dir, ...(k === n - 6 ? { command: "dash" } : {}) }) });
    for (const j of [0, 6, 14]) for (const wait of [0, 8, 16]) {
      let down = null;
      out.push({ name: `twice${dir}@${j}/${wait}`, jump: j, f: (k, sim) => {
        if (k === 0) down = null;
        if (k > j + 4 && sim.player.b.grounded && down === null) down = k;
        return { move: dir, ...(k === j || (down !== null && k === down + wait) ? { jump: true } : {}) };
      } });
    }
  }
  if (!air && leash === "always") out.push({ name: "gate", f: (k, sim) => ({ move: sim.player.x < 556 ? 1 : 0, ...(k % 40 === 1 && sim.player.x < 480 ? { command: "dash" } : {}) }) });
  if (strike) for (const after of [0, -1, 1]) out.push({ name: `strike>${after}`, strike: true, f: (k, sim) => {
    const p = sim.player, b = sim.boss.b, t = towardsOf(b, p.x), gap = gapTo(b, p.x);
    if (k >= 26) return { move: after };
    if (gap > 14) return { move: t };
    if (!p.action && t && p.b.facing !== t) return { move: t };
    return p.action || !canCut(sim) ? { move: 0 } : { move: 0, command: "attack" };
  } });
  return out;
}
function score(game, r, plan, { strike, leash }) {
  const boss = vesperaOf(game), b = r.boss;
  let s = r.hits * 1.5;
  if (strike && open(boss)) s = r.hits * 3 - Math.max(0, gapTo(b.b, r.x) - 12) * 0.6;
  else s -= Math.abs(Math.abs(r.x - b.x0) - [70, 100, 130][boss.moves.length % 3]) * 0.3;
  if (leash === "never" && r.x > ARENA.step - 24) s -= 90;
  // The run for the gate: whenever she is spent, or nothing of hers is in the way.
  if (leash === "always" && !boss.wary && !isTight(boss) && !["dormant", "reveal"].includes(boss.state)) s += (r.hauled ? 150 : 0) - Math.abs(556 - r.x) * 0.5;
  if (boss.wary && r.x > ARENA.step - 10) s -= 60;
  if (plan.jump !== undefined) s -= 2 + (12 - Math.min(12, plan.jump)) * 0.1;
  if (!r.grounded) s -= 1;
  return s;
}
export function vesperaBot(game, { strike = true, leash = "any", canCut } = {}) {
  const mode = { strike, leash }, stats = { replans: 0, unsafe: [] };
  let current = null;
  function decide() {
    const boss = vesperaOf(game), real = { player: game.player, boss, k: 0 };
    if (!boss?.alive) return { move: 0 };
    if (current) {
      const age = current.age + 1, shifted = (k, sim) => current.p.f(k + age, sim);
      if (age < 8 && !simulate(game, shifted, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); }
    }
    stats.replans++;
    let best = null;
    for (const p of plans(game, mode, canCut)) {
      const r = simulate(game, p.f, HORIZON); if (r.lost) continue;
      const s = score(game, r, p, mode); if (!best || s > best.s) best = { p, s };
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
export function arena({ phase = 1, signed = false } = {}) {
  const game = new Practice(() => {}, "gate-hall", { signed });
  game.player.place(arrivalAt(game.room, 1).x, ARENA.floor); game.player.b.facing = 1;
  const boss = vesperaOf(game);
  if (phase === 2) boss.hp = boss.lastHp = Math.floor(boss.maxHp / 2);
  return { game, boss };
}
// Mid-fight, her opener over, on guard at x0, the Vessel at vx.
export function staged({ phase = 1, vx = 200, x0 = null, wary = 0, signed = false } = {}) {
  const { game, boss } = arena({ signed }), p = game.player;
  game.room.sealed = true; game.room.sealedAt = -100;
  x0 ??= vx < 460 ? Math.min(500, Math.max(240, vx + V.keep)) : vx - 90;
  p.place(vx, ARENA.floor); p.b.facing = Math.sign(x0 - vx) || 1;
  Object.assign(boss, { revealed: 1, opener: 3, phase, state: "guard", timer: 0, wait: 999, x0, face: Math.sign(vx - x0) || 1, up: phase === 2 ? V.hover : 0, wary, spoke: Infinity, told2: true });
  if (phase === 2) boss.hp = boss.lastHp = boss.maxHp / 2 - 20;
  return { game, boss };
}
function run(game, decide, ticks, log, until = () => false) {
  for (let i = 0; i < ticks && !until(); i++) {
    const boss = vesperaOf(game), input = boss.state === "dormant" ? { move: 1 } : decide(i), hp = game.player.hp, aim = boss.state === "leap" ? boss.aim : null;
    game.step(input);
    if (aim !== null && boss.state === "leap") assert.equal(boss.aim, aim, "Her leap's mark moved");
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, kinds: vesperaHazards(boss).map(h => h.kind), lost: hp - game.player.hp, px: game.player.x, x0: boss.x0, say: boss.say, tight: isTight(boss) });
  }
}
const lostIn = log => log.reduce((n, l) => n + l.lost, 0);
const hurtBy = log => log.filter(l => l.lost).map(l => `${l.state}:${l.kinds.join("+") || "body"}@${Math.round(l.px)}/${Math.round(l.x0)}p${l.phase}`);

export function vesperaAvoidance(phase, ticks = 3600, leash = "any") {
  const { game, boss } = arena({ phase }), log = [], bot = vesperaBot(game, { strike: false, leash });
  run(game, bot, ticks, log);
  return { phase, leash, lost: lostIn(log), by: hurtBy(log), hauls: boss.hauls, seen: [...new Set(boss.moves.map(m => m.move))], moves: boss.moves.length, log, boss };
}
export function vesperaWin({ leash = "any", signed = false, ticks = 16000 } = {}) {
  const { game, boss } = arena({ signed }), log = [], bot = vesperaBot(game, { leash });
  run(game, bot, ticks, log, () => ["defeated", "held"].includes(boss.state));
  return { leash, seconds: +((game.tick - boss.revealed) / 60).toFixed(1), lost: lostIn(log), by: hurtBy(log), end: boss.state, hauls: boss.hauls, staggers: boss.staggers, moves: boss.moves.length, said: boss.said, log, game, boss };
}
// A practised player, as Vorag's was measured: late by 10 ticks, two cuts to an opening (three where she kneels), one opening in seven let go.
export function vesperaPace({ seeds = [11, 222, 3333, 44444, 555555, 6666, 77, 888], leash = "any" } = {}) {
  const runs = seeded(`vespera/${leash}`, seeds, seed => {
    const { game, boss } = arena(); let left = 0, was = null, from = 0, lost = 0, begun = 0;
    const bot = vesperaBot(game, { leash, canCut: sim => left > 0 && open(sim.boss) && sim.boss.timer >= 10 }), chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
      if (boss.state !== was) { if (open(boss)) left = chance() < 0.15 ? 0 : ["kneel", "stagger"].includes(boss.state) ? 3 : 2; was = boss.state; }
      const input = boss.state === "dormant" ? { move: 1 } : bot();
      if (!from && boss.revealed) from = game.tick;
      const hp = boss.hp, php = game.player.hp;
      game.step(input);
      if (boss.hp < hp) left--;
      lost += php - game.player.hp;
      if (!begun && boss.phase === 2) begun = game.tick;
    }
    return { seconds: +((game.tick - from) / 60).toFixed(1), half: +((begun - from) / 60).toFixed(1), lost, defeated: boss.state === "defeated", staggers: boss.staggers, hauls: boss.hauls };
  });
  return { mean: +(runs.reduce((s, r) => s + r.seconds, 0) / runs.length).toFixed(1), runs };
}
// Every move at a Vessel on every 40 px of floor and at both walls, on both sides of her, in both phases.
const REST = { lance: "spent", vow: "stuck", bar: "folded", burn: "knee" };
export function vesperaSpots(phases = [1, 2]) {
  let spots = 0; const lostAt = [];
  for (const phase of phases) for (const move of Object.keys(REST)) for (const vx of [36, ...Array.from({ length: 14 }, (_, i) => 60 + i * 40), 604]) for (const side of [1, -1]) {
    const x0 = side > 0 ? Math.min(500, Math.max(240, vx + V.keep)) : vx - 80;
    if (x0 < 200 || (side > 0 && x0 - vx < 30)) continue;
    const { game, boss } = staged({ phase, vx, x0, wary: 2 });
    if (!fitting({ ...boss, wary: 0 }, game)[move]) continue;
    vesperaStart(boss, move, game); boss.wary = 2;
    const log = []; run(game, vesperaBot(game, { strike: false }), 420, log, () => boss.state === REST[move]);
    if (boss.state !== REST[move] || lostIn(log)) lostAt.push(`${phase} ${move} at ${vx} from ${Math.round(x0)}: ${hurtBy(log).join() || boss.state}`);
    spots++;
  }
  return { spots, lostAt };
}
// The leash from every distance: jumped, and she kneels the longer the further she was drawn.
export function vesperaLeash() {
  const out = [], bad = [];
  for (const phase of [1, 2]) for (const vx of [532, 556, 580, 604]) for (const x0 of [456, 400, 340, 280, 240]) {
    const { game, boss } = staged({ phase, vx, x0 }), log = [];
    game.step({ move: 0 }); assert.equal(boss.state, "tight", `She is called back from ${x0}`);
    run(game, vesperaBot(game, { strike: false }), 200, log, () => boss.state === "kneel");
    if (boss.state !== "kneel" || lostIn(log)) bad.push(`${phase} step ${vx} from ${x0}: ${hurtBy(log).join() || boss.state}`);
    if (vx === 556 && phase === 1) out.push(boss.kneelFor);
  }
  return { kneels: out, bad };
}
// Careless: runs at the gate, or at her, swinging, and never looks.
export function vesperaCareless(kind) {
  const { game, boss } = arena(); let i = 0, lost = 0;
  for (; i < 14400 && boss.state !== "defeated"; i++) {
    const p = game.player, to = kind === "gate" ? 556 - p.x : boss.x0 - p.x, near = Math.abs(boss.x0 - p.x) < 34;
    const hp = p.hp;
    game.step(near && !p.action ? { move: Math.sign(boss.x0 - p.x) * (p.b.facing === Math.sign(boss.x0 - p.x) ? 0 : 1), command: p.b.facing === Math.sign(boss.x0 - p.x) ? "attack" : undefined } : { move: Math.abs(to) < 6 ? 0 : Math.sign(to) });
    lost += Math.max(0, hp - p.hp);
    if (p.hp <= 0 || game.player !== p || vesperaOf(game) !== boss) break;
  }
  return { kind, won: boss.state === "defeated", left: boss.hp, seconds: +(i / 60).toFixed(0), lost };
}

// ---- The checks -------------------------------------------------------------------------------
const seven = Array.from({ length: 7 }, (_, i) => i);
function story(more = {}) {
  let disk = null; const record = Object.assign(newCampaign(), { gates: ["wings", "censer", "chalice", "aegis", "crown", "veil", "lantern"], kills: seven.slice(), locks: seven.slice(), opened: true }, more);
  record.checkpoint = { room: "door-passage", x: 712, feet: 296 };
  const persist = r => { validate(structuredClone(r)); disk = structuredClone(r); }, load = () => new Practice(() => {}, "ring", { campaign: structuredClone(disk), persist });
  persist(record);
  return { load, disk: () => disk, enter: (g = load()) => { for (let i = 0; i < 400 && g.room.id !== "gate-hall"; i++) g.step({ move: 1 }); assert.equal(g.room.id, "gate-hall"); return g; } };
}
const TESTIFIED = { pages: seven.slice(), presented: seven.slice(), rolandRedeemed: true };
const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
// Mid-fight in a story: called to the gate, the Vessel on its step.
function called(g, hp = null) {
  const a = vesperaOf(g); g.room.sealed = true; g.room.sealedAt = g.tick; g.player.place(556, ARENA.floor); g.player.invul = 0;
  Object.assign(a, { revealed: 1, opener: 3, phase: 1, state: "guard", timer: 0, wait: 999, x0: 340, face: 1, wary: 0, spoke: Infinity, told2: true }); if (hp) a.hp = a.lastHp = hp;
  still(g, 1); return a;
}
export function vesperaChecks() {
  // The waking: she waits at the bars, asks, and never hurts a Vessel that walks into her through all of it.
  const { game, boss } = arena(); still(game, 10);
  assert(boss.state === "dormant" && !game.room.sealed && !boss.canTakeHit, "She waits until the Vessel is in the hall");
  for (let i = 0; i < 200 && boss.state === "dormant"; i++) game.step({ move: 1 });
  assert(game.room.sealed && boss.state === "reveal", "Crossing into the hall seals it");
  for (let i = 0; i < 300 && !boss.revealed; i++) game.step({ move: 1, jump: i % 30 === 0 });
  assert(boss.revealed && game.player.hp === 3 && boss.hp === boss.maxHp, "The reveal hurts nobody");
  // The leash: two moves must pass before she can be called again, and until then the seal burns whoever waits there.
  { const { game: g, boss: a } = staged({ vx: 556, x0: 340 }); still(g, 1); assert.equal(a.state, "tight");
    for (let i = 0; i < 300 && a.state !== "guard"; i++) { g.player.hp = 3; g.player.place(556, ARENA.floor); still(g, 1); }
    assert(a.wary === V.leash.wary && a.hauls === 1, "Wary after a haul"); a.x0 = 420; a.wait = 999; g.player.hp = 3; g.player.invul = 0; g.player.place(556, ARENA.floor);
    const warned = a.seal; let burnt = 0; for (let i = 0; i < V.seal.warn + 20 && !burnt; i++) { still(g, 1); if (g.player.hp < 3) burnt = i + 1; }
    assert(a.hauls === 1 && burnt + warned >= V.seal.warn, `Wary, she is not called back, and the step burns after ${burnt + warned} ticks`); }
  // Every line she speaks is spoken clear of a tell, at least ten seconds from the last.
  const talk = vesperaAvoidance(1, 2400), spoken = talk.log.filter((l, i) => l.say && l.say !== talk.log[i - 1]?.say && l.state !== "reveal");
  assert(spoken.length >= 2 && spoken.every((l, i) => !i || l.tick - spoken[i - 1].tick >= V.say.every), "She speaks no oftener than every ten seconds");
  assert(talk.log.every(l => !l.say || ["reveal", "guard"].includes(l.state)), "Never while a blow is coming");
  // Her death: saved as she falls, and still true after a reload; what is left of her cannot be fought or touched.
  const dead = story(), d = dead.enter(), a = called(d); a.hp = 0; still(d, 1);
  assert(a.state === "defeated" && dead.disk().vespera === "dead" && !d.room.sealed, "Her death is saved at once, and the hall opens");
  still(d, V.die.gone + 60); assert.equal(d.player.hp > 0, true);
  const after = dead.enter(), left = vesperaOf(after); assert(left.spent && !left.alive && !left.canTakeHit, "Reloaded, she is gone");
  for (let i = 0; i < 300; i++) after.step({ move: 1 }); assert(!after.room.sealed && after.player.hp === 3, "Her fight does not come back");
  // The freeing: only with all seven pages signed, at any tight chain; before it is done a reload loses it, after it never.
  for (const record of [{}, { pages: seven.slice(), presented: seven.slice(0, 6) }]) { const g = story(record).enter(), m = called(g); let offered = 0; for (let i = 0; i < 200 && m.state !== "rise"; i++) { g.player.hp = 3; g.player.place(556, ARENA.floor); offered += canFree(m, g.player); g.step({ move: 0, up: i % 2 === 0 }); } assert(m.hauls === 1 && !offered && m.state !== "freeing", "Unsigned pages free nobody"); }
  const beats = { tight: 0, kneel: 0, held: 0 };
  for (const beat of Object.keys(beats)) {
    const s = story(TESTIFIED), g = s.enter(), m = called(g, beat === "held" ? V.hp * V.floor : null);
    for (let i = 0; i < 300 && m.state !== beat; i++) { g.player.hp = 3; g.player.place(556, ARENA.floor); still(g, 1); }
    assert.equal(m.state, beat); g.player.place(540, ARENA.floor); still(g, 2);
    if (beat === "held") { still(g, 400); assert(m.state === "held" && !m.canTakeHit, "At the last of her health the chain holds her until the pages are shown"); }
    g.step({ move: 0, up: true }); assert.equal(m.state, "freeing", `Freed by hand at ${beat}`);
    still(g, V.free.snap - 2); assert.equal(s.disk().vespera, null);
    assert.equal(vesperaOf(s.enter()).state, "dormant", "A reload before the chain breaks starts the fight again");
    still(g, 4); assert.equal(s.disk().vespera, "freed"); still(g, V.free.ticks);
    assert(m.state === "freed" && !g.room.sealed && m.alive && g.player.hp === 3, "She stands free");
    const again = s.enter(), v = vesperaOf(again); assert(v.state === "freed" && v.alive && !v.canTakeHit, "Freed for good");
    for (let i = 0; i < 300 && !again.tearing; i++) { assert(!again.room.sealed && v.state === "freed"); again.step({ move: 1 }); } assert(again.tearing && again.player.hp === 3, "And no longer an enemy: walking up to her begins the tearing-out (5.9a)");
    beats[beat]++;
  }
  // With the signed pages she cannot be killed by mistake.
  { const { game: g, boss: m } = staged({ signed: true, vx: 300 }); m.hp = V.hp * V.floor + 5; still(g, 1); g.player.place(m.x0 - 30, ARENA.floor); g.player.b.facing = 1;
    for (let i = 0; i < 400 && m.state !== "held"; i++) { g.player.hp = 3; g.player.invul = 9; g.step({ move: 0, command: i % 20 ? undefined : "attack" }); } assert(m.state === "held" && m.hp > 0, "She cannot be killed with the pages in hand"); }
  for (const bad of [{ vespera: "gone" }, { vespera: "dead", opened: false }, { vespera: "freed" }]) assert.throws(() => validate(Object.assign(newCampaign(), { gates: ["wings", "censer", "chalice", "aegis", "crown", "veil", "lantern"], kills: seven.slice(), locks: seven.slice(), opened: true }, bad)), `A record of ${JSON.stringify(bad)}`);
  { const old = newCampaign(); delete old.vespera; validate(old); assert.equal(old.vespera, null, "A save from before her fight still loads"); }
  // Her hub perch is empty once the seventh lock has broken.
  for (const n of [6, 7]) { const g = new Practice(() => {}, "ring", { campaign: Object.assign(newCampaign(), { kills: seven.slice(0, n), locks: seven.slice(0, n) }) }); assert.equal(g.build("choir-gallery").npcs.find(p => p.id === "vespera").away, n === 7); }
  const careless = ["gate", "her"].map(vesperaCareless); for (const c of careless) assert(!c.won, `Careless (${c.kind}) wins`);
  return { spoken: spoken.length, beats, careless, drawn: vesperaDrawn() };
}
// Every state drawn at every tick, with no hole in the numbers and nothing vanishing from one tick to the next.
export function vesperaDrawn() {
  let ticks = 0, most = 0; const states = new Set();
  const draw = (a, tick, was) => {
    let area = 0; const rect = (x, y, w, h, c, m) => { assert([x, y, w, h, ...c, m.z, m.e ?? 0].every(Number.isFinite), `Drawn in ${a.state} at ${a.timer}`); area += w * h; most++; };
    drawVespera(rect, a, tick); if (a.state !== "defeated") assert(area > 1500 && (!was || area > was * 0.45), `${a.was} ${a.wasAt} -> ${a.state} ${a.timer} (phase ${a.phase}, turning ${a.turning}, x ${a.x0}) draws ${area} px after ${was}`);
    const hers = area; drawVesperaEffects(rect, a, tick); for (const l of vesperaLights(a)) assert([l.x, l.y, l.radius, l.intensity].every(Number.isFinite)); ticks++; states.add(a.state); return hers;
  };
  for (const phase of [1, 2]) for (const move of ["lance", "vow", "bar", "burn", "leash", "die", "free", "beat", "wake"]) {
    if (phase === 1 && move === "burn") continue;
    const signed = move === "free", { game, boss } = move === "wake" ? arena({ phase }) : staged({ phase, signed, vx: ["leash", "free"].includes(move) ? 556 : 300, x0: 380 }); let was = 0;
    if (REST[move]) vesperaStart(boss, move, game); if (move === "beat") { boss.phase = 1; boss.hp = boss.lastHp = V.hp / 2; } if (move === "die") boss.hp = 0;
    for (let i = 0; i < 420; i++) { game.player.hp = 3; game.player.invul = 9; if (move === "wake") game.player.place(200, ARENA.floor); game.step({ move: 0, up: signed && boss.state === "kneel" && boss.timer === 20 }); if (vesperaOf(game) !== boss) break; was = draw(boss, game.tick, was); }
  }
  return { ticks, states: states.size };
}
export function vesperaFights() {
  const avoid = [1, 2].map(phase => vesperaAvoidance(phase)), wins = ["never", "always"].map(leash => vesperaWin({ leash })), leash = vesperaLeash();
  for (const a of avoid) assert(!a.lost && a.seen.length === (a.phase === 2 ? 4 : 3), `Phase ${a.phase}: ${a.by.join() || a.seen}`);
  for (const w of wins) assert(!w.lost && w.end === "defeated" && (w.leash === "never") === !w.hauls, `A win with the leash ${w.leash}: ${w.by.join()} ${w.end} ${w.hauls}`);
  assert.deepEqual(leash.bad, []); assert(leash.kneels.every((k, i) => !i || k >= leash.kneels[i - 1]) && leash.kneels[0] < leash.kneels.at(-1), "The further she is drawn, the longer she kneels");
  return { avoid: avoid.map(a => a.moves), wins: wins.map(w => ({ leash: w.leash, seconds: w.seconds, hauls: w.hauls })), kneels: leash.kneels };
}
export const vesperaSpotChecks = phase => { const s = vesperaSpots([phase]); assert.deepEqual(s.lostAt, [], "Moves that cost a Ward"); return s.spots; };
export function vesperaPaceChecks() {
  const out = {}; for (const leash of ["always", "any"]) { const p = vesperaPace({ leash }), s = p.runs.map(r => r.seconds); assert(p.runs.every(r => r.defeated), "Every practised clear ends"); out[leash] = { mean: p.mean, range: [Math.min(...s), Math.max(...s)], lost: p.runs.reduce((n, r) => n + r.lost, 0), of: s.length }; }
  assert(out.always.mean >= 80 && out.always.mean <= 120 && out.any.mean <= 155 && out.always.mean < out.any.mean, `Practised clears: ${JSON.stringify(out)}`);
  return out;
}
