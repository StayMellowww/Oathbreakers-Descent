// The Cloister wing review: Obediah's per-move windows (his tell, the ticks something can hurt, and
// his punish, in ticks) and his clock's tempo, across whole fights, written to
// docs/reviews/m04/cloister/package/traces.json beside the V1 baseline (tools/trace-v1-obediah.mjs).
// Four fights: the proof's eager bot (obediahWin) and three of the practised clears the verifier times
// (obediahPace's player: late, two cuts an opening at most, about one opening in seven let go).
// Run: node tools/obediah-traces.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { obediahHazards } from "../src/game/obediah.js";
import { arena, obediahBot, obediahWin, open, traceMoves } from "./obediah-routes.mjs";

const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);
const tempoOf = log => { const t = log.filter(l => !["dormant", "reveal", "defeated"].includes(l.state)).map(l => l.tempo); return span(t); };

function practised(seed) {
  const { game, boss } = arena(), log = [];
  const bot = obediahBot(game, { strike: true, canCut: sim => left > 0 && sim.boss.timer >= 10 && open(sim.boss) });
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let left = 0, was = null, from = 0, hits = 0;
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
    if (boss.state !== was) { if (open(boss) || boss.state === "sweep") left = chance() < 0.15 ? 0 : 2; was = boss.state; }
    const input = boss.state === "dormant" ? { move: 1 } : bot();
    if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
    if (!from && boss.revealed) from = game.tick;
    const hp = boss.hp, php = game.player.hp;
    game.step(input);
    if (boss.hp < hp) { left--; hits++; }
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, tempo: boss.tempo,
      hazards: boss.alive ? obediahHazards(boss).map(h => h.kind) : [], lost: php - game.player.hp });
  }
  return { seconds: +((game.tick - from) / 60).toFixed(1), defeated: boss.state === "defeated", hits, staggers: boss.staggers, sleeps: boss.sleeps,
    tempo: tempoOf(log), moves: boss.moves.length, lost: log.reduce((n, l) => n + l.lost, 0), trace: traceMoves(log, boss.moves) };
}

const fights = [], moves = [];
const add = (mode, seconds, r) => {
  fights.push({ mode, seconds, hits: r.hits, staggers: r.staggers, sleeps: r.sleeps, tempo: r.tempo, moves: r.moves, lost: r.lost, defeated: r.defeated });
  moves.push(...r.trace.map(t => ({ mode, ...t })));
};
const win = obediahWin();
add("eager", +(win.ticks / 60).toFixed(1), { ...win, tempo: tempoOf(win.log) });
for (const seed of [11, 3333, 555555]) { const r = practised(seed); add(`practised ${seed}`, r.seconds, r); }
const done = moves.filter(m => m.complete && m.active > 0);
const rows = {};
for (const m of done) (rows[m.move] ??= []).push(m);
const table = Object.entries(rows).map(([move, ms]) => ({ move, count: ms.length, phases: [...new Set(ms.map(m => m.phase))].sort(),
  tempo: span(ms.map(m => m.tempo)), tell: span(ms.map(m => m.tell)), active: span(ms.map(m => m.active)), punish: span(ms.map(m => m.punish)) }));
const dir = new URL("../docs/reviews/m04/cloister/package/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("traces.json", dir), JSON.stringify({ fights, table, moves }, null, 1));
console.log(JSON.stringify(fights), `left out: ${moves.length - done.length}`);
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.phases.join(", ")} | ${r.tempo} | ${r.tell} | ${r.active} | ${r.punish} |`);
