// The Vault wing review: Midas-Vane's per-move windows (his tell, the ticks something can hurt, and
// his punish, in ticks) across whole fights, written to docs/reviews/m04/vault/package/traces.json
// beside the V1 baseline (tools/trace-v1-midas.mjs). Four fights: the proof's eager bot (midasWin)
// and three of the practised clears the verifier times (midasPace's player: late, two cuts an opening
// at most, about one opening in seven let go), with their seeds.
// Run: node tools/midas-traces.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { midasHazards } from "../src/game/midas.js";
import { arena, midasBot, midasWin, traceMoves } from "./midas-routes.mjs";

const PUNISH = new Set(["stuck", "settle", "stamped", "count", "tally", "drained", "kneel"]);
const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);

function practised(seed) {
  const { game, boss } = arena(), log = [];
  const bot = midasBot(game, { strike: true, canCut: sim => left > 0 && sim.boss.timer >= 10 && PUNISH.has(sim.boss.state) });
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let left = 0, was = null, from = 0, hits = 0;
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
    if (boss.state !== was) { if (PUNISH.has(boss.state)) left = chance() < 0.15 ? 0 : 2; was = boss.state; }
    const input = boss.state === "dormant" ? { move: 1 } : bot();
    if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
    if (!from && boss.revealed) from = game.tick;
    const hp = boss.hp, php = game.player.hp;
    game.step(input);
    if (boss.hp < hp) { left--; hits++; }
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, coins: boss.coins.length,
      hazards: boss.alive ? midasHazards(boss).map(h => h.kind) : [], lost: php - game.player.hp });
  }
  return { seconds: +((game.tick - from) / 60).toFixed(1), defeated: boss.state === "defeated", hits, staggers: boss.staggers,
    moves: boss.moves.length, lost: log.reduce((n, l) => n + l.lost, 0), trace: traceMoves(log, boss.moves) };
}

const fights = [], moves = [];
const win = midasWin();
fights.push({ mode: "eager", seconds: +(win.ticks / 60).toFixed(1), hits: win.hits, staggers: win.staggers, moves: win.moves, lost: win.lost, defeated: win.defeated });
moves.push(...win.trace.map(t => ({ mode: "eager", ...t })));
for (const seed of [11, 3333, 555555]) {
  const r = practised(seed);
  fights.push({ mode: `practised ${seed}`, seconds: r.seconds, hits: r.hits, staggers: r.staggers, moves: r.moves, lost: r.lost, defeated: r.defeated });
  moves.push(...r.trace.map(t => ({ mode: `practised ${seed}`, ...t })));
}
const done = moves.filter(m => m.complete && m.active > 0);
const rows = {};
for (const m of done) (rows[m.move] ??= []).push(m);
const table = Object.entries(rows).map(([move, ms]) => ({ move, count: ms.length, phases: [...new Set(ms.map(m => m.phase))],
  tell: span(ms.map(m => m.tell)), active: span(ms.map(m => m.active)), punish: span(ms.map(m => m.punish)), coins: span(ms.map(m => m.coins)) }));
const dir = new URL("../docs/reviews/m04/vault/package/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("traces.json", dir), JSON.stringify({ fights, table, moves }, null, 1));
console.log(JSON.stringify(fights));
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.phases.join(",")} | ${r.tell} | ${r.active} | ${r.punish} | ${r.coins}`);
