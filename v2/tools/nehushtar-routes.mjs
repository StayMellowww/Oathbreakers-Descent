// Nehushtar's proof (Milestone 5.9a), replayed with the production controller at full strength with the Oathblade: a bot
// that looks a short way ahead with clones of the real Vessel and the real boss (Vespera's method) and takes a plan that
// loses no Ward. The fairness rules, the two-Ward blows, the phases, the tearing-out and its saving are checked directly.
import assert from "node:assert/strict";
import { RELICS } from "../src/game/armory.js";
import { returnRelic } from "../src/game/ascent.js";
import { bossFrame } from "../src/game/malakor.js";
import { ATTACKS, N, STAGE, castable, haloAt, nehushtarHazards, nehushtarStart } from "../src/game/nehushtar.js";
import { Practice } from "../src/game/practice.js";
import { TEAR } from "../src/game/tearing.js";
import { newCampaign, validate } from "../src/engine/storage.js";
import { hitsBox, rect } from "../src/engine/physics.js";
import { seeded } from "./seeded.mjs";
import { drawNehushtar, drawNehushtarEffects, drawTearing } from "../src/game/nehushtar-art.js";

const SHARED = new Set(["spec", "combatMap", "cue", "report"]), LISTS = new Set(["moves", "told"]);
export function deep(v, seen = new Map()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(deep(x, seen)); return a; }
  if (v instanceof Map) { const m = new Map(); seen.set(v, m); for (const [k, x] of v) m.set(k, deep(x, seen)); return m; }
  if (v instanceof Set) { const s = new Set(); seen.set(v, s); for (const x of v) s.add(deep(x, seen)); return s; }
  const o = Object.create(Object.getPrototypeOf(v)); seen.set(v, o);
  for (const k of Object.keys(v)) o[k] = SHARED.has(k) ? v[k] : LISTS.has(k) ? v[k].slice() : deep(v[k], seen);
  return o;
}
export const nehushtarOf = game => game.room.actors.find(a => a.kind === "nehushtar");
const { left: L, right: R, floor: F } = STAGE, HORIZON = 72;
export function simulate(game, plan, ticks) {
  const player = deep(game.player), boss = deep(nehushtarOf(game)); player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, room: { sealed: true, actors: [boss], map: game.room.map }, metNehushtar: true };
  const hp0 = player.hp, bossHp = boss.hp, sim = { player, boss };
  let lostAt = null;
  for (let k = 0; k < ticks; k++) {
    fake.tick++; player.step(plan(k, sim), game.room, [boss]); boss.step(fake);
    if (player.hp < hp0 || player.feet > F + 20) { lostAt = k; break; }
  }
  return { lost: lostAt !== null, lostAt, hits: bossHp - boss.hp, x: player.x, feet: player.feet, grounded: player.b.grounded, boss };
}
function plans(game, { strike, dash, canCut = () => true }) {
  const out = [], p = game.player, air = !p.b.grounded;
  const add = (name, f, cost = 0) => out.push({ name, f, cost });
  for (const dir of [0, -1, 1]) {
    for (const n of [6, 12, 20, 32, 72]) if (dir || n === 72) add(`run${dir}/${n}`, k => ({ move: k < n ? dir : 0 }));
    for (const j of air ? [0, 8, 16] : [0, 4, 9, 15, 22, 30, 40, 52]) for (const again of air ? [null] : [null, 16, 24]) for (const drift of dir ? [72, 18] : [72])
      add(`jump${dir}@${j}+${again}/${drift}`, k => ({ move: k < j + drift ? dir : 0, jump: k === j || (again !== null && k === j + again) }), 3);
    if (dash && dir) for (const n of [0, 4, 8, 12, 16, 21, 27, 34, 42, 51]) add(`dash${dir}@${n}`, k => ({ move: k <= n ? (k === n ? dir : 0) : 0, ...(k === n ? { command: "dash" } : {}) }), 2);
  }
  // Under or beside him, and cut upward: from the floor, or from a jump.
  if (strike) for (const j of [null, 0, 8]) for (const after of [0, -1, 1]) add(`cut${j}>${after}`, (k, sim) => {
    const q = sim.player, dx = sim.boss.x0 - q.x;
    if (k >= 34) return { move: after };
    if (Math.abs(dx) > 16) return { move: Math.sign(dx) };
    return { move: 0, up: true, jump: j !== null && k === j, ...(q.action || !canCut(sim) ? {} : { command: "attack" }) };
  });
  return out;
}
export function nehushtarBot(game, { strike = true, dash = true, canCut } = {}) {
  const stats = { replans: 0, unsafe: [], dashes: 0 }; let current = null;
  const decide = () => {
    const boss = nehushtarOf(game), real = { player: game.player, boss };
    if (current) { const age = current.age + 1, on = (k, sim) => current.p.f(k + age, sim); if (age < 6 && !simulate(game, on, HORIZON - age).lost) { current.age = age; return current.p.f(age, real); } }
    stats.replans++;
    let best = null, worst = null;
    for (const p of plans(game, { strike, dash, canCut })) {
      const r = simulate(game, p.f, HORIZON);
      if (r.lost) { if (!worst || r.lostAt > worst.s) worst = { p, s: r.lostAt }; continue; }
      // Near him, clear of the edges, on its feet.
      const s = r.hits * 2 - Math.abs(r.x - (strike ? boss.next ?? boss.x0 : 320)) * (strike ? 0.25 : 0.05) - Math.max(0, L + 30 - r.x, r.x - R + 30) * 2 - p.cost - (r.grounded ? 0 : 2);
      if (!best || s > best.s) best = { p, s };
      if (!strike && r.grounded && r.x > L + 24 && r.x < R - 24) break;   // only keeping whole: the first safe way will do
    }
    if (!best) { stats.unsafe.push(game.tick); best = worst; }
    current = { p: best.p, age: 0 };
    return current.p.f(0, real);
  };
  decide.stats = stats; return decide;
}
// On his stage at full strength, his name shown, at the start of a phase.
export function staged({ phase = 1, x = 320, x0 = null, opener = 3 } = {}) {
  const game = new Practice(() => {}, "last-stage"), a = nehushtarOf(game);
  game.room.sealed = true; game.metNehushtar = true;
  game.player.place(x, F); game.safe = { x, feet: F };
  Object.assign(a, { phase, opener, revealed: 1, state: "hang", timer: 0, seed: 7, x0: phase === 3 ? 320 : x0 ?? (x < 320 ? 390 : 250) });
  a.hp = a.lastHp = a.seenHp = phase === 1 ? N.hp : N.floors[phase - 2];
  return { game, a };
}
function play(game, bot, ticks, until = () => false) {
  const log = [], a = nehushtarOf(game);
  for (let i = 0; i < ticks && !until(); i++) {
    const hp = game.player.hp, live = a.spells.map(s => s.kind).join("+"); game.step(bot(i));
    if (game.player.hp < hp) log.push({ tick: game.tick, lost: hp - game.player.hp, live, x: Math.round(game.player.x), phase: a.phase });
  }
  return log;
}
// Every attack, from every place on the stage, alone: walking and jumping leave it, and only the curtain asks for the dash.
export function nehushtarSpots(phase, only = ATTACKS) {
  let pairs = 0; const failed = [];
  for (const move of only) {
    if ((move === "table" && phase === 1) || phase > 2) continue;
    for (const x of [150, 185, 220, 262, 300, 320, 345, 380, 420, 455, 490]) for (const seed of [7, 91, 1234]) {
      const { game, a } = staged({ phase, x }); a.seed = seed; nehushtarStart(a, move, game); a.state = "cast";
      const bot = nehushtarBot(game, { strike: false, dash: move === "veil" }), log = play(game, bot, 560, () => !a.spells.some(s => s.kind === move));
      pairs++; if (log.length) failed.push(`${move}@${x}/${seed} ${JSON.stringify(log[0])}`);
    }
  }
  return { pairs, failed };
}
export function nehushtarWin({ seed = 0 } = {}) {
  const game = new Practice(() => {}, "last-stage"), a = nehushtarOf(game);
  for (let i = 0; i < seed; i++) game.step({ move: 0 });
  const bot = nehushtarBot(game), log = play(game, bot, 14000, () => a.state === "broken");
  return { seconds: +((game.tick - a.revealed) / 60).toFixed(1), wards: game.player.hp, log, end: a.state, moves: a.moves.length, seen: [...new Set(a.moves.map(m => m.move))], staggers: a.staggers, unsafe: bot.stats.unsafe.length };
}
// A practised player, as Vespera's was measured: late by 10 ticks, two cuts each time he appears (three where he is
// staggered; in the Sentence, two between one row of brands and the next but one), one opening in seven let go.
export function nehushtarPace(seed) {
  const game = new Practice(() => {}, "last-stage"), a = nehushtarOf(game), marks = {}, first = seed; let left = 0, was = null, lost = 0, from = 0;
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647, key = () => (a.phase === 3 && a.state === "cast" ? `row${Math.floor(a.timer / 88)}` : ["hang", "cast"].includes(a.state) ? `up${a.x0}` : a.state);
  for (let i = 0; i < first % 17; i++) game.step({ move: 0 });
  const bot = nehushtarBot(game, { canCut: sim => left > 0 && (sim.boss.state === "stagger" || sim.boss.state === "cast") && sim.boss.timer >= 10 });
  for (let i = 0; i < 20000 && a.state !== "broken"; i++) {
    if (key() !== was) { was = key(); left = chance() < 0.15 ? 0 : a.state === "stagger" ? 3 : 2; }
    if (!from && a.revealed) from = game.tick;
    marks[a.phase] ??= game.tick;
    const hp = a.hp, wards = game.player.hp; game.step(bot()); if (a.hp < hp) left--; if (game.player.hp < wards) lost += wards - game.player.hp;
  }
  return { seconds: +((game.tick - from) / 60).toFixed(1), two: +((marks[2] - from) / 60).toFixed(1), three: +((marks[3] - from) / 60).toFixed(1), lost, end: a.state, moves: a.moves.length, unsafe: bot.stats.unsafe.length };
}
// ---- What the verifier asks ----------------------------------------------------------------------
export function nehushtarSpotChecks(phase, part) {
  const groups = [["halo", "tithe"], ["host", "brands"], ["hours", "veil", "table"]], s = nehushtarSpots(phase, groups[part]);
  assert.deepEqual(s.failed, [], "Attacks that cost a Ward"); return s.pairs;
}
// Only keeping whole, through the first two phases; then won, without a mistake asked for.
export function nehushtarFights() {
  const game = new Practice(() => {}, "last-stage"), a = nehushtarOf(game), bot = nehushtarBot(game, { strike: false });
  let lost = play(game, bot, 2400).reduce((n, l) => n + l.lost, 0); a.hp = a.lastHp = a.seenHp = N.floors[0];
  lost += play(game, bot, 3000).reduce((n, l) => n + l.lost, 0);
  assert.equal(lost, 0, "Ninety seconds of him cost no Ward"); assert.equal(a.phase, 2);
  assert.equal(new Set(a.moves.map(m => m.move)).size, 7, "All seven attacks were met");
  const wins = [0, 13, 21].map(seed => { const w = nehushtarWin({ seed }); assert(w.end === "broken" && w.wards >= 6, `Seed ${seed}: ${JSON.stringify(w)}`); return w.wards; });
  return { avoid: { seconds: Math.round(5400 / 60), moves: a.moves.length }, wins };
}
export function nehushtarPaceChecks() {
  const runs = seeded("nehushtar", [11, 222, 3333, 44444, 77], seed => ({ runs: [nehushtarPace(seed)] })).map(r => r.runs?.[0] ?? r), s = runs.map(r => r.seconds), mean = +(s.reduce((n, v) => n + v, 0) / s.length).toFixed(1);
  assert(runs.every(r => r.end === "broken") && mean >= 85 && mean <= 140, `Practised clears: ${JSON.stringify(runs)}`);
  return { mean, range: [Math.min(...s), Math.max(...s)], lost: runs.reduce((n, r) => n + r.lost, 0) };
}
const paint = () => { let n = 0; const rect = (x, y, w, h, c) => { n++; assert([x, y, w, h].every(Number.isFinite) && w > 0 && h > 0 && c?.length >= 3 && c.every(Number.isFinite), `A bad rectangle: ${[x, y, w, h, c]}`); }; return { rect, count: () => n }; };
export function nehushtarChecks() {
  // The rules of what may be alive together, over long idle play in both phases.
  let casts = 0;
  for (const phase of [1, 2]) {
    const { game, a } = staged({ phase, x: 200, opener: 0 }), names = new Set();
    for (let i = 0; i < 9000; i++) {
      game.player.hp = 8; game.player.invul = 2; if (game.player.feet > F + 4) game.player.place(320, F);
      const before = a.moves.length; game.step({ move: Math.sin(i / 70) > 0 ? 1 : -1 });
      const kinds = a.spells.map(s => s.kind); names.add(kinds.join("+"));
      assert(kinds.length <= 2, `Three things at once: ${kinds}`);
      if (kinds.includes("table")) assert(!kinds.includes("hours") && !kinds.includes("veil"), `The Table with ${kinds}`);
      if (kinds.includes("tithe")) assert(!kinds.includes("veil"), "The Tithe with the curtain");
      if (a.moves.length > before) { casts++; const on = a.spells.slice(0, -1); assert(on.every(s => s.kind === "tithe" || (s.kind === "table" && s.t >= N.table.tell)), `${a.last} told over ${on.map(s => `${s.kind} at ${s.t}`)}`); if (a.moves.length > 1) assert.notEqual(a.last, a.moves.at(-2).move, "Never the same twice"); }
      if (a.state === "gather" && a.timer === 0) assert(Math.abs(a.x0 - game.player.x) >= N.berth - 5 || (phase === 2 && a.last === "host"), "He gathers clear of the Vessel, unless a ring of blades has already shown where he goes");
    }
    assert.deepEqual(a.moves.slice(0, 3).map(m => m.move), ["halo", "tithe", "brands"], "The opener");
    assert.equal(names.has("table") || [...names].some(n => n.includes("table")), phase === 2, "The Table is laid from phase 2");
  }
  // The rays leave most of the floor safe, wherever he hangs and however they are turned.
  for (const x0 of N.places) for (let d = 0; d < 45; d += 3) for (const burst of [0, 1]) {
    const s = { ...haloAt({ x0 }), v: N.pace.halo[2], t: burst * 40 + 30, turn: d * Math.PI / 180, bursts: 3, kind: "halo" }; let safe = 0, n = 0;
    for (let x = L + 4; x < R - 4; x += 4) { n++; if (!nehushtarHazards({ spells: [s] }).some(h => hitsBox(h.shape, rect(x - 4, F - 16, 8, 16)))) safe++; }
    assert(safe / n >= 0.65, `Rays from ${x0} turned ${d} leave ${(safe / n * 100).toFixed(0)}% of the floor`);
  }
  // Two Wards a blow, once; one from the teeth; a turned blade costs nothing; a shadow dash passes the curtain.
  const one = (move, opts = {}, each = () => ({ move: 0 })) => { const { game, a } = staged(opts); nehushtarStart(a, move, game); a.state = "cast"; const hp = game.player.hp; let first = 0; for (let i = 0; i < 400 && a.spells.length; i++) { const was = game.player.hp; game.step(each(game, a, i)); if (!first && game.player.hp < was) { first = was - game.player.hp; break; } } return { first, game, a, hp }; };
  for (const [move, x] of [["veil", 320], ["tithe", 320]]) assert.equal(one(move, { x }).first, 2, `${move} takes two Wards`);
  { const { first, game } = one("table", { phase: 2, x: 200 }); assert.equal(first, 1, "The teeth take one"); assert(!(game.player.heavyAt >= 0)); }
  { const r = one("veil", { x: 250 }, (g, a) => { const w = a.spells.find(s => s.kind === "veil")?.sheets[0]?.x ?? null, near = w !== null && Math.abs(w - g.player.x) < 26; return near ? { move: Math.sign(w - g.player.x), command: "dash" } : { move: 0 }; }); assert.equal(r.first, 0, "The Veil's dash passes the curtain"); }
  { let turned = 0; for (const x of [200, 250, 420]) { const { game, a } = staged({ x, x0: 320 }); nehushtarStart(a, "host", game); a.state = "cast"; for (let i = 0; i < 160; i++) { const b = nehushtarHazards(a).find(h => h.kind === "host" && Math.abs(h.shape.x + 4 - game.player.x) < 26 && Math.abs(h.shape.y - game.player.centerY) < 22); game.player.b.facing = Math.sign(320 - game.player.x); game.step({ move: 0, command: b ? "guard" : undefined }); if (game.player.action?.caught) turned++; } } assert(turned > 0, "The Aegis turns a blade"); }
  // A coin breaks on the stage, and on any stone above it, and hurts no more.
  { const { game, a } = staged({ x: 200, x0: 390 }); nehushtarStart(a, "tithe", game); a.state = "cast"; const s = a.spells[0]; for (const c of s.coins) { c.x = 320; c.y = F - 30; c.g = Math.PI / 2; } s.t = s.v.tell; game.player.place(320, F); let n = 0; while (s.coins.length && n < 60) { game.player.hp = 8; game.player.invul = 2; if (n < 2) game.player.place(480, F); game.step({ move: 0 }); assert(s.coins.every(c => c.y < F - 3), "Never through the stone"); n++; } assert(n < 45 && !nehushtarHazards(a).some(h => h.kind === "tithe"), `Broken in ${n}`); }
  // Nothing of him hurts to touch, and he is out of reach only when he is not there.
  { const { game, a } = staged({ x: 320, x0: 320 }); a.opener = 0; a.state = "stagger"; game.player.place(320, F - 60); const hp = game.player.hp; for (let i = 0; i < 20; i++) game.step({ move: 0, jump: i === 0 }); assert(game.player.hp === hp && a.canTakeHit, "His touch does no harm"); }
  // Ten cuts in three seconds, once a phase; each phase ends at its own mark whatever the last blow was worth.
  { const { game, a } = staged({ x: 200 }); for (let i = 0; i < 60; i++) { if (i % 5 === 0 && a.state !== "stagger") a.hp -= 5; game.step({ move: 0 }); } assert.equal(a.staggers, 1); a.state = "hang"; a.timer = 0; for (let i = 0; i < 80; i++) { if (i % 5 === 0) a.hp -= 5; game.step({ move: 0 }); } assert.equal(a.staggers, 1, "Once a phase"); }
  { const { game, a } = staged({ x: 200 }), lines = new Set(); for (const [i, floor] of N.floors.entries()) { a.hp = 10; game.step({ move: 0 }); assert(a.hp === floor && a.phase === i + 2 && !a.spells.length && a.alive, `Phase ${i + 1} ends at ${floor}`); for (let k = 0; k < 200 && a.phase < 4; k++) { game.player.hp = 8; game.step({ move: 0 }); const f = bossFrame(game); if (f?.line) lines.add(f.line); if (["beat", "broken"].includes(a.state)) assert(!a.canTakeHit); } } assert(lines.has("You swore.") && [...lines].some(l => l.startsWith("They prayed")), [...lines].join("|")); for (let i = 0; i < 400 && game.room.id === "last-stage"; i++) game.step({ move: 0 }); assert.equal(game.room.id, "last-climb", "The stage gives way to the six stones"); }
  // A death on his stage: the fight from its beginning, his entrance shorter.
  { const game = new Practice(() => {}, "ascent"); for (const r of RELICS) returnRelic(game, r.id); game.player.place(1180, 200); for (let i = 0; i < 5; i++) game.step({ move: 0 }); game.travel(game.room.doors[0]); const met = () => { let n = 0; while (nehushtarOf(game).state !== "hang" && n < 400) { game.step({ move: 0 }); n++; } return n; }, first = met(); nehushtarOf(game).phase = 2; game.player.hp = 1; game.player.place(20, F + 40); for (let i = 0; i < 300 && game.room.id !== "ascent"; i++) game.step({ move: 0 }); assert(game.room.id === "ascent" && game.player.hp === 8, "At the shrine, whole"); game.travel(game.room.doors[0]); assert.equal(nehushtarOf(game).phase, 1); assert(met() < first - 40, "Met again, he is quicker to it"); }
  // Everything of him draws.
  const p = paint();
  for (const phase of [1, 2, 3]) { const { game, a } = staged({ phase, x: 220 }); for (let i = 0; i < 1500; i++) { game.player.hp = 8; game.player.invul = 2; game.step({ move: 0 }); if (i % 7 === 0) { drawNehushtar(p.rect, a, game.tick); drawNehushtarEffects(p.rect, a, game.tick); } } }
  assert(p.count() > 50000);
  return { casts };
}
// The tearing-out in the story: held, played, saved, closed at every beat; the Relics' return and his shrine.
export function tearingChecks() {
  const seven = [0, 1, 2, 3, 4, 5, 6], ids = RELICS.map(r => r.id), store = {}, persist = r => { store.text = JSON.stringify(r); return { ok: true }; };
  const record = more => validate(Object.assign(newCampaign(), { gates: ids.slice(), kills: seven.slice(), locks: seven.slice(), opened: true, pages: seven.slice(), presented: seven.slice(), rolandRedeemed: true, vespera: "freed", shrines: ["door-passage"], checkpoint: { room: "door-passage", x: 712, feet: 296 }, hp: 3, ...more }));
  const open = () => new Practice(() => {}, "ring", { campaign: validate(JSON.parse(store.text)), persist });
  const toHall = g => { g.travel({ to: "gate-hall", door: 1 }); for (let i = 0; i < 400 && !g.tearing; i++) g.step({ move: 1 }); assert(g.tearing, "Walking up to her begins it"); };
  let beats = 0; const p = paint();
  for (const stop of [1, 200, 520, 900, 1100, 1400, TEAR.ticks - 1]) {
    persist(record()); const g = open(); toHall(g); const x = g.player.x;
    for (let i = 0; i < stop; i++) { g.step({ move: 1, jump: i % 9 === 0, command: "attack" }); if (i % 30 === 0 && g.tearing) drawTearing(p.rect, g); }
    assert(g.tearing && g.player.hp === 3, `Held to beat ${stop}, and no press passes it the first time (from ${x})`); g.reset(); assert(g.tearing, "Nor a reset");
    const again = open(); assert(again.room.id === "door-passage" && again.campaign.vespera === "freed" && !again.campaign.torn, `Closed at ${stop}: at the passage's shrine, Vespera free`); beats++;
  }
  persist(record()); const g = open(); toHall(g); const said = []; while (g.tearing) { g.step({ move: 0 }); const f = g.tearing && bossFrame(g); if (f && said.at(-1) !== f.line) said.push(f.line); }
  assert.deepEqual(said, ["Seven. You carried them all. Good.", "That is Dantalion. He never held the Office. He only sat in it.", "So you do remember. Kneel, then."]);
  assert(g.room.id === "ascent" && g.player.hp === 3 && g.player.wornCount === 0, "The Vessel wakes under the night, still stripped");
  { const b = open(); assert(b.room.id === "ascent" && b.player.x === g.player.x && b.campaign.torn, "Saved there"); }
  // Relics come home one by one, each saved; the gates still remember what was given.
  for (let i = 0; i < 40; i++) g.step({ move: 0 });
  returnRelic(g, "lantern"); returnRelic(g, "wings");
  { const b = open(); assert(b.player.has("lantern") && b.player.has("wings") && !b.player.has("veil") && b.campaign.gates.length === 7 && b.campaign.gates.every(Boolean) && b.room.id === "ascent", "Two Relics home, and kept"); }
  for (const id of ids) returnRelic(g, id);
  assert(g.player.hp === 8 && g.player.soul === 100);
  g.player.place(1180, 200); for (let i = 0; i < 5; i++) g.step({ move: 0 });
  { const b = open(); assert(b.room.id === "ascent" && b.player.x === 1180 && b.player.hp === 8 && b.player.wornCount === 7, "The shrine above is kept, and the climb is done with"); b.travel(b.room.doors[0]); assert(b.room.id === "last-stage" && nehushtarOf(b)); b.player.hp = 0; const deaths = b.campaign.deaths; b.step({ move: 0 }); assert(b.room.id === "ascent" && b.player.x === 1180 && b.player.hp === 8 && b.campaign.deaths === deaths + 1, "Dead on his stage: back at the shrine, whole"); }
  // Seen before, any press after its first second passes it by.
  persist(record({ torn: true })); { const s = open(); toHall(s); let n = 0; while (s.tearing && n < 2000) { s.step({ move: 0, jump: n % 4 === 0 }); n++; } assert(n < 80 && s.room.id === "ascent", `Passed by in ${n}`); }
  // Records that could not be.
  for (const more of [{ regained: ["wings"], vespera: null, rolandRedeemed: true }, { regained: ["nothing"] }, { regained: ["wings", "wings"] }, { torn: "yes" }, { checkpoint: { room: "ascent", x: 84, feet: 1080 } }, { torn: true, checkpoint: { room: "last-stage", x: 212, feet: 264 } }]) assert.throws(() => record(more), /could not be validated/, JSON.stringify(more));
  assert.deepEqual([record({}).regained, record({}).torn], [[], false]); { const old = record({}); delete old.regained; delete old.torn; assert.deepEqual(validate(old).regained, []); }
  // The Ascent's blades: two Wards, never the last.
  for (const [wards, left] of [[6, 4], [2, 1], [1, 1]]) { const b = new Practice(() => {}, "ascent"); for (const id of ids) returnRelic(b, id); const s = b.room.sky.stones; b.player.place(1240, 520); b.safe = { x: 1240, feet: 520 }; b.player.hp = wards; for (let i = 0; i < 400 && b.player.hp === wards; i++) b.step({ move: 0 }); assert.equal(b.player.hp, left, `A blade at ${wards} Wards`); }
  assert(p.count() > 3000);
  return { beats };
}
