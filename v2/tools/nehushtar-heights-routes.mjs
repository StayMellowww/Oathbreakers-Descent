// The second half of Nehushtar's fight (Milestone 5.9b), replayed with the production controller at full strength with
// the Oathblade: the break, six stones, the climb over the void, two stones in the dawn, and the last blow. The bot looks
// a short way ahead with clones of the real Vessel and the real boss, as in nehushtar-routes.mjs, and hops stone to stone.
import assert from "node:assert/strict";
import { bossFrame } from "../src/game/malakor.js";
import { ATTACKS, N, nehushtarHazards, nehushtarStart } from "../src/game/nehushtar.js";
import { H, bandOf, stoneUnder } from "../src/game/nehushtar-heights.js";
import { drawBreaking, drawNehushtar, drawNehushtarEffects } from "../src/game/nehushtar-art.js";
import { Practice } from "../src/game/practice.js";
import { hitsBox } from "../src/engine/physics.js";
import { deep, nehushtarBot, nehushtarOf } from "./nehushtar-routes.mjs";
import { seeded } from "./seeded.mjs";

const AHEAD = 84, FAR = 130;   // the walls are seen from the edge of the frame, long before they arrive
export function simulate(game, plan, ticks) {
  const { room } = game, player = deep(game.player), boss = deep(nehushtarOf(game)); player.cue = () => {}; player.report = () => {};
  const fake = { player, tick: game.tick, cue() {}, camera: { landing: 0 }, safe: { ...game.safe }, room: { sealed: true, actors: [boss], map: room.map, sky: { ...room.sky } }, metNehushtar: true };
  const hp0 = player.hp, bossHp = boss.hp, sim = { player, boss, game: fake }; let lostAt = null, hits = 0;
  for (let k = 0; k < ticks; k++) {
    fake.tick++; const h = boss.hp; player.step(plan(k, sim), room, boss.canTakeHit ? [boss] : []); if (boss.hp < h) hits++; boss.step(fake);
    if (player.hp < hp0 || player.feet > room.sky.line - 2) { lostAt = k; break; }
  }
  return { lost: lostAt !== null, lostAt, hits, x: player.x, feet: player.feet, grounded: player.b.grounded, boss, bossHp };
}
// Stop on x.
const settleOn = (q, x) => { const d = x - q.x, v = q.b.vx; return Math.abs(d) < 1.5 ? 0 : Math.abs(d) < v * v / 0.78 + 0.5 && Math.sign(v) === Math.sign(d) ? 0 : Math.sign(d); };
// Onto stone s, whatever the Vessel is doing: to the edge, a jump, a second jump, and steered down.
export function hopTo(game, s, spot = 0.5) {
  const x = s.x + 8 + (s.w - 16) * spot;
  return (k, sim) => {
    const q = sim.player, on = q.b.grounded && Math.abs(q.feet - s.feet) < 2 && q.x > s.x - 4 && q.x < s.x + s.w + 4;
    if (on) return { move: settleOn(q, x) };
    const dir = Math.sign(x - q.x) || 1;
    if (q.b.grounded) {
      const at = game.room.sky.stones.find(t => !t.shelf.absent && Math.abs(t.feet - q.feet) < 2 && q.x > t.x - 5 && q.x < t.x + t.w + 5), edge = at ? (dir > 0 ? at.x + at.w - q.x : q.x - at.x) : 0;
      return { move: dir, jump: edge < 7 || (q.x > s.x && q.x < s.x + s.w) };
    }
    const over = q.x > s.x + 1 && q.x < s.x + s.w - 1;
    const aim = Math.max(s.x + 7, Math.min(s.x + s.w - 7, q.x));
    return { move: settleOn(q, Math.abs(aim - q.x) < 1 ? q.x : aim), jump: q.b.vy > 0.2 && q.feet > s.feet - 10 && !(over && q.feet <= s.feet) };
  };
}
const neighbours = (game, x, feet) => game.room.sky.stones.filter(s => !s.shelf.absent && Math.abs(s.x + s.w / 2 - x) < 185 && feet - s.feet < 104 && s.feet - feet < 140 && s.feet < game.room.sky.line - 8);
// From a stone within reach of him: to the edge nearest him, turned to him, and cut.
function cutFrom(game, s, canCut) {
  const hop = hopTo(game, s);
  return (k, sim) => {
    const q = sim.player, b = sim.boss, on = q.b.grounded && Math.abs(q.feet - s.feet) < 2 && q.x > s.x - 4 && q.x < s.x + s.w + 4; if (!on) return hop(k, sim);
    const x = Math.max(s.x + 5, Math.min(s.x + s.w - 5, b.x0)), dir = Math.sign(b.x0 - q.x) || 1;
    if (Math.abs(x - q.x) > 4) return { move: settleOn(q, x) };
    if (q.b.facing !== dir) return { move: dir };
    return { move: 0, ...(q.action || !b.canTakeHit || !canCut(sim) ? {} : { command: "attack" }) };
  };
}
export function heightsBot(game, { strike = true, dash = true, canCut = () => true, climb = true } = {}) {
  const stats = { unsafe: [], replans: 0 }; let current = null;
  const decide = () => {
    const a = nehushtarOf(game), p = game.player, real = { player: p, boss: a, game }, sky = game.room.sky;
    const HORIZON = a.spells.some(s => s.kind === "hours") ? FAR : AHEAD;
    if (current) { const age = current.age + 1, on = (k, sim) => current.f(k + age, sim); if (age < 7 && !simulate(game, on, HORIZON - age).lost) { current.age = age; return current.f(age, real); } }
    stats.replans++;
    // With the walls coming, the stones at the next lit height first, as anyone would read them.
    const next = a.spells.find(s => s.kind === "hours")?.walls.find(w => w.x === null || (w.x - p.x) * w.from > -12), level = next ? H.bands.indexOf(next.gap) : -1;
    const list = [], near = neighbours(game, p.x, p.feet).sort((s, r) => (bandOf(r.feet) === level) - (bandOf(s.feet) === level)), here = p.b.grounded ? stoneUnder(game, p.x, p.feet) : null, up = a.phase === 5;
    const add = (f, cost = 0, goal = null) => list.push({ f, cost, goal });
    if (strike && !up) for (const s of near) add(cutFrom(game, s, canCut), s === here ? 0 : 3);
    for (const s of near) for (const spot of [0.5, 0.05, 0.95]) add(hopTo(game, s, spot), (s === here ? 0 : 4) + Math.abs(spot - 0.5), s);
    const plain = list.length;   // cuts and hops first; the rest only when none of them is safe
    for (const dir of [0, -1, 1]) for (const j of [0, 8, 18, 30]) for (const again of [null, 14, 24]) { const back = here && hopTo(game, here); add((k, sim) => (k < j + 26 || !back ? { move: k >= j && k < j + 14 ? dir : 0, jump: k === j || (again !== null && k === j + again) } : back(k, sim)), 5); }
    // The dash: into whatever is coming, and back to a stone.
    if (dash) for (const dir of [-1, 1]) for (const n of [0, 5, 10, 16, 23, 31, 40, 50]) for (const s of near) for (const air of [false, true]) { const back = hopTo(game, s); add((k, sim) => (k < n ? { move: 0, jump: air && k === Math.max(0, n - 10) } : k === n ? { move: dir, command: "dash" } : back(k, sim)), 4); }
    let best = null, worst = null; const goal = up && climb ? near.filter(s => s.feet < p.feet - 8).sort((x, y) => y.feet - x.feet)[0] ?? null : null;
    for (const [i, c] of list.entries()) {
      if (i === plain && best) break;
      const r = simulate(game, c.f, HORIZON); if (r.lost) { if (!worst || r.lostAt > worst.s) worst = { f: c.f, s: r.lostAt }; continue; }
      const s = (up ? (p.feet - r.feet) * (climb ? 1 : 0) : strike ? r.hits * 40 - Math.hypot(r.x - r.boss.x0, (r.feet - r.boss.y0 + 24) * 0.5) * 0.25 : 0) - c.cost - (r.grounded ? 0 : 30);
      if (!best || s > best.s) best = { f: c.f, s };
      if ((!strike && r.grounded && !up) || (goal && c.goal === goal && r.grounded && Math.abs(r.feet - goal.feet) < 2)) { best = { f: c.f, s }; break; }
    }
    if (!best) { stats.unsafe.push(game.tick); best = worst; }
    current = { f: best.f, age: 0 }; return current.f(0, real);
  };
  decide.stats = stats; return decide;
}
// On the six stones, his fourth phase begun, the Vessel on stone `on`.
export function stagedHigh({ on = 2, spot = 0.5, perch = null, phase = 4 } = {}) {
  const game = new Practice(() => {}, "last-climb"), a = nehushtarOf(game); for (let i = 0; i < 3; i++) game.step({ move: 0 });
  const S = game.room.sky.stones, s = phase === 6 ? S.at(on ? -1 : -2) : S[on]; s.form = 1; s.shelf.absent = 0;
  if (phase === 6) { const o = S.at(on ? -2 : -1); o.form = 1; o.shelf.absent = 0; Object.assign(game.room.sky, { shut: false, begun: true, line: H.summit + 60 }); }
  const x = s.x + 8 + (s.w - 16) * spot; game.player.place(x, s.feet); game.player.b.grounded = true; game.safe = { x, feet: s.feet }; game.camera.reset(game.room, game.player);
  const all = phase === 6 ? H.two : H.perches, at = all[perch ?? all.map((q, i) => [Math.abs(q[0] - x), i]).sort((m, n) => m[0] - n[0])[0][1]];
  Object.assign(a, { phase, state: "hang", timer: 0, x0: at[0], y0: at[1], seed: 7, say: null, staggered: phase === 6 }); if (phase === 6) a.hp = a.lastHp = a.seenHp = H.last;
  return { game, a };
}
function play(game, bot, ticks, until = () => false) {
  const log = []; for (let i = 0; i < ticks && !until(); i++) { const a = nehushtarOf(game), hp = game.player.hp, live = a.spells.map(s => s.kind).join("+"), f = game.player.feet, x = game.player.x; game.step(bot(i)); if (game.player.hp < hp) log.push({ tick: game.tick, lost: hp - game.player.hp, live, x: Math.round(x), feet: Math.round(f), phase: a.phase }); }
  return log;
}
export function heightsSpots(only = ATTACKS) {
  let pairs = 0; const failed = [];
  for (const move of only) if (move !== "brands") for (let on = 0; on < 6; on++) for (const spot of [0.05, 0.5, 0.95]) for (const seed of [7, 91]) {
    const { game, a } = stagedHigh({ on, spot }); a.seed = seed; nehushtarStart(a, move, game); a.state = "cast";
    const log = play(game, heightsBot(game, { strike: false, dash: move === "veil" }), 640, () => !a.spells.some(s => s.kind === move));
    pairs++; if (log.length) failed.push(`${move}@${on}/${spot}/${seed} ${JSON.stringify(log[0])}`);
  }
  return { pairs, failed };
}
// A practised player, as nehushtarPace: two cuts each time he appears, ten ticks late, one opening in seven let go.
export function heightsPace(seed) {
  const game = new Practice(() => {}, "last-climb"), a = nehushtarOf(game), marks = {}; let left = 0, was = null, lost = 0, held = 0; a.seed = seed;
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const bot = heightsBot(game, { canCut: sim => sim.boss.state === "held" || (left > 0 && ["stagger", "cast", "hang"].includes(sim.boss.state) && sim.boss.timer >= 10) });
  for (let i = 0; i < 16000 && a.state !== "let"; i++) {
    const key = ["hang", "cast"].includes(a.state) ? `up${a.x0}` : a.state; if (key !== was) { was = key; left = chance() < 0.15 ? 0 : a.state === "stagger" ? 3 : 2; }
    marks[a.phase] ??= game.tick; if (a.state === "held") held ||= game.tick;
    const hp = a.hp, wards = game.player.hp; game.step(bot(i)); if (a.hp < hp) left--; if (game.player.hp < wards) lost += wards - game.player.hp; if (game.player.hp < 3) game.player.hp = 8;
  }
  const s = t => +(t / 60).toFixed(1);
  return { end: a.state, seconds: s(held), stones: s(marks[5]), climb: s(marks[6] - marks[5]), dawn: s(held - marks[6]), lost, unsafe: bot.stats.unsafe.length };
}
// From the six stones to the last cut.
export function heightsWin({ seed = 0, strike = true } = {}) {
  const game = new Practice(() => {}, "last-climb"), a = nehushtarOf(game); a.seed = 1 + seed * 97; const bot = heightsBot(game, { strike }), marks = {}; let last = 0;
  const log = play(game, i => { marks[a.phase] ??= game.tick; if (a.state === "held" && !last) last = game.tick; return bot(i); }, 16000, () => a.state === "let");
  return { end: a.state, wards: game.player.hp, log, marks, total: game.tick, moves: a.moves.length, unsafe: bot.stats.unsafe.length, rays: a.moves.filter(m => m.move === "ray").length };
}
// ---- What the verifier asks ----------------------------------------------------------------------
export function heightsSpotChecks(part) { const s = heightsSpots([["halo", "host"], ["tithe", "hours"], ["veil", "table"]][part]); assert.deepEqual(s.failed, [], "Attacks on the six stones that cost a Ward"); return s.pairs; }
export function heightsFights() { return [0, 13, 21].map(seed => { const w = heightsWin({ seed }); assert(w.end === "let" && w.wards >= 6, `Seed ${seed}: ${JSON.stringify(w)}`); return w; }); }
export function heightsPaceChecks() {
  const runs = seeded("heights", [11, 222, 3333, 44444, 77], seed => ({ runs: [heightsPace(seed)] })).map(r => r.runs?.[0] ?? r), s = runs.map(r => r.seconds), mean = +(s.reduce((n, v) => n + v, 0) / s.length).toFixed(1);
  assert(runs.every(r => r.end === "let") && mean >= 110 && mean <= 190, `Practised: ${JSON.stringify(runs)}`);
  return { mean, range: [Math.min(...s), Math.max(...s)], lost: runs.reduce((n, r) => n + r.lost, 0) };
}
export function heightsChecks() {
  const rects = { n: 0 }, rect = (x, y, w, h, c) => { rects.n++; assert([x, y, w, h].every(Number.isFinite) && w > 0 && h > 0 && c?.every(Number.isFinite), `A bad rectangle: ${[x, y, w, h, c]}`); };
  const draw = (g, a) => { drawNehushtar(rect, a, g.tick); drawNehushtarEffects(rect, a, g.tick, g.camera.y); drawBreaking(rect, a); };
  // The break: four seconds with nothing to hurt, the hands, his line, and the same fight carried up to the six stones.
  const g = new Practice(() => {}, "last-stage"); let a = nehushtarOf(g); const lines = new Set();
  Object.assign(a, { phase: 3, state: "cast", timer: 200, revealed: 1, seed: 99, staggers: 2 }); a.hp = N.floors[2] - 5; a.lastHp = a.seenHp = N.floors[2] + 5; g.room.sealed = true; g.player.place(200, 264); g.player.hp = 5; g.player.soul = 40;
  let quiet = 0; for (let i = 0; i < 400 && g.room.id === "last-stage"; i++) { g.step({ move: 0 }); if (a.state === "broken") { quiet++; assert(!nehushtarHazards(a).length && !a.canTakeHit); if (i % 5 === 0) draw(g, a); } const f = bossFrame(g); if (f?.line) lines.add(f.line); }
  assert(quiet >= 240 && g.room.id === "last-climb" && lines.has("No. You are dead. All of you are dead."), `The break: ${quiet} ${[...lines]}`);
  a = nehushtarOf(g); assert(a.hp === N.floors[2] && a.phase === 4 && a.staggers === 2 && a.seed === 99 && g.player.hp === 5 && g.player.soul === 40 && g.player.b.grounded !== undefined, "Carried up: his health and hers");
  for (let i = 0; i < 60; i++) g.step({ move: 0 }); assert(g.player.b.grounded && g.player.feet === 1352 && g.room.sealed && a.state === "rise", "On the middle stone, and he is still below");
  // The way up is not there while he holds the six.
  const S = g.room.sky.stones; assert(S.filter(s => s.feet < 1170).every(s => s.shelf.absent));
  // What may be alive together, and what is never cast here.
  { const { game, a } = stagedHigh({ on: 3 }), seen = new Set(); let casts = 0; for (let i = 0; i < 9000; i++) { game.player.hp = 8; game.player.invul = 2; const n = a.moves.length; game.step({ move: 0 }); const k = a.spells.map(s => s.kind); k.forEach(x => seen.add(x)); assert(k.length <= 2 && !(k.includes("table") && (k.includes("hours") || k.includes("veil"))) && !(k.includes("tithe") && (k.includes("veil") || k.includes("table"))), `Together: ${k}`); if (a.moves.length > n) casts++; if (["cast", "hang"].includes(a.state)) assert(H.perches.some(q => q[0] === a.x0 && q[1] === a.y0)); if (i % 40 === 0) draw(game, a); } assert(!seen.has("brands") && seen.size === 6 && casts > 25, `Seen ${[...seen]}`); }
  // The teeth take the stone the Vessel is on, never the last footing.
  { const { game, a } = stagedHigh({ on: 0 }); nehushtarStart(a, "table", game); a.state = "cast"; assert.equal(a.spells[0].spans[0][2], 1336); for (let i = 0; i < H.table.tell + 4; i++) { game.player.invul = 2; game.step({ move: 0 }); } assert.equal(game.player.hp, 8); game.player.place(14, 1380); for (let i = 0; i < 60; i++) game.step({ move: 0 }); assert(game.player.feet === 1288 && game.player.hp === 7, `A fall returns the Vessel to a stone without teeth: ${game.player.feet} ${game.player.hp}`); }
  // Wherever he appears he is cut from the stone under him, standing or jumping, from its middle or either edge; and the
  // middle stone is left for resting.
  for (const [i, at] of H.perches.entries()) { const on = S.findIndex(s => at[0] > s.x && at[0] < s.x + s.w && s.feet - at[1] === 28); assert(on >= 0 && on !== 2, `Perch ${i} is over a stone`); for (const spot of [0, 0.5, 1]) for (const jump of [false, true]) { const { game, a } = stagedHigh({ on, spot, perch: i }), hp = a.hp; a.state = "stagger"; for (let k = 0; k < 40; k++) { a.timer = 0; game.step({ move: 0, jump: jump && k === 0, up: !jump, command: k === (jump ? 8 : 2) ? "attack" : undefined }); } assert(a.hp < hp, `Perch ${i} is cut from ${spot}${jump ? " jumping" : ""}`); } }
  // The six are joined by jumps with room for error: the second jump may come early or late, from the last third of the stone.
  for (const [from, to] of [[2, 1], [2, 4], [1, 3], [4, 3], [4, 5], [0, 1]]) { let good = 0, all = 0; for (const edge of [0.7, 0.8, 0.95]) for (const second of [16, 20, 24]) { const { game, a } = stagedHigh({ on: from }), p = S[from], q = S[to], dir = Math.sign(q.x - p.x); game.player.place(p.x + p.w * (dir > 0 ? edge : 1 - edge), p.feet); game.player.b.grounded = true; all++; for (let k = 0; k < 100; k++) { a.spells = []; a.timer = 0; a.state = "hang"; game.step({ move: q.x + q.w / 2 - game.player.x > 6 ? 1 : q.x + q.w / 2 - game.player.x < -6 ? -1 : 0, jump: k === 0 || k === second }); if (k > 3 && game.player.b.grounded) break; } if (Math.abs(game.player.feet - q.feet) < 2) good++; } assert(good >= all - 1, `Stone ${from} to ${to}: ${good} of ${all}`); }
  // Phase 4's end, whatever the blow: the way opens, he sinks out of reach, the void waits and then comes.
  { const { game, a } = stagedHigh({ on: 2 }); a.hp = -40; game.step({ move: 0 }); assert(a.hp === H.last && a.phase === 5 && a.alive && !a.canTakeHit, "A great blow ends the phase and no more"); let begun = 0; for (let i = 0; i < 420; i++) { game.player.hp = 8; game.player.invul = 2; game.step({ move: 0 }); if (game.room.sky.begun) begun ||= i; if (i % 8 === 0) draw(game, a); } assert(begun >= H.climb.wait && !game.room.sky.shut, `The void came at ${begun}`); }
  // One ray at a time, still for half a second before it burns, and never the void's own teeth.
  { const { game, a } = stagedHigh({ on: 2 }); a.hp = 1; for (let i = 0; i < 700; i++) { game.player.hp = 8; game.player.invul = 2; const s = a.spells[0], was = s && { t: s.t, g: s.g, x: s.x, y: s.y }; game.step({ move: i % 60 < 30 ? 1 : -1 }); assert(a.spells.length <= 1); if (was && a.spells[0] === s && was.t > H.climb.ray.aim) assert(s.g === was.g && s.x === was.x && s.y === was.y, "The ray has stopped"); } }
  // The last cut: nothing before it kills him, nothing hurries it, a fall costs nothing, and it is one cut.
  { const { game, a } = stagedHigh({ on: 0, phase: 6 }); a.hp = -500; game.step({ move: 0 }); assert(a.alive && a.state === "held" && !a.spells.length, "Held, not killed"); for (let i = 0; i < 1200; i++) { game.step({ move: 0 }); if (i % 20 === 0) draw(game, a); } assert(a.state === "held" && a.canTakeHit && game.player.hp === 8, "Twenty seconds, and he is still held"); game.player.place(320, 200); for (let i = 0; i < 200; i++) game.step({ move: 0 }); assert(game.player.hp === 8 && game.player.feet === 276, "A fall costs nothing now"); a.hp -= 5; game.step({ move: 0 }); assert(a.state === "let" && !a.canTakeHit); for (let i = 0; i < H.let - 2; i++) { game.step({ move: 0 }); draw(game, a); } assert.equal(game.room.id, "last-climb"); for (let i = 0; i < 200; i++) game.step({ move: 0 }); assert(game.ending?.id === "B" && game.room.id === "door-hall" && game.player.hp === 8, "And Ending B begins (oath-routes.mjs)"); }
  // Dying up here is dying in the fight: the shrine, whole, and the first phase again.
  { const d = new Practice(() => {}, "ascent"); d.player.place(1180, 200); for (let i = 0; i < 5; i++) d.step({ move: 0 }); d.travel(d.room.doors[0]); d.breakStage(); for (let i = 0; i < 120; i++) d.step({ move: 0 }); assert.equal(d.room.id, "last-climb"); d.player.hp = 0; d.step({ move: 0 }); assert(d.room.id === "ascent" && d.player.hp === 8); d.travel(d.room.doors[0]); assert.equal(nehushtarOf(d).phase, 1); }
  assert(rects.n > 50000); return { quiet };
}
