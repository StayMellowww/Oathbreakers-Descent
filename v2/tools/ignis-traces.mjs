// The Sanctum wing review: Ignis's per-move windows (her tell, the ticks something of hers can hurt, and
// her punish, in ticks), her Hushes and bells, across whole fights, written to
// docs/reviews/m04/sanctum/package/traces.json beside the V1 baseline (tools/trace-v1-ignis.mjs).
// Five fights: the proof's eager bot ringing her bells and ringing none (ignisWin), and three of the
// practised clears the verifier times (a copy of ignisPace's player, so a change there belongs here too).
// Run: node tools/ignis-traces.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { ignisHazards } from "../src/game/ignis.js";
import { arena, ignisBot, ignisWin, open, traceMoves } from "./ignis-routes.mjs";

const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);

function practised(seed) {
  const { game, boss } = arena(), log = [];
  let left = 0, was = null;
  const bot = ignisBot(game, { strike: true, bells: true, canCut: sim => left > 0 && (sim.boss.timer >= 10 || sim.boss.aim?.from === "bell") && open(sim.boss) });
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
    if (boss.state !== was) { if (open(boss) && !["swing", "burst"].includes(boss.state)) left = chance() < 0.15 ? 0 : boss.state === "weep" ? 4 : 2; was = boss.state; }
    const input = boss.state === "dormant" ? { move: 1 } : bot(), hp = boss.hp, php = game.player.hp;
    game.step(input);
    if (boss.hp < hp) left--;
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, kinds: boss.alive ? ignisHazards(boss).map(h => h.kind) : [], lost: php - game.player.hp });
  }
  return { log, boss, defeated: boss.state === "defeated", lost: log.reduce((n, l) => n + l.lost, 0), trace: traceMoves(log, boss.moves) };
}

const fights = [], moves = [];
function add(mode, r) {
  const { log, boss } = r, live = log.filter(l => !["dormant", "reveal", "defeated"].includes(l.state));
  let hits = 0; for (let i = 1; i < log.length; i++) if (log[i].hp < log[i - 1].hp) hits++;
  const dark = live.filter(l => ["hushTell", "hush", "start", "weep"].includes(l.state)).length;
  fights.push({ mode, seconds: +((log.at(-1).tick - live[0].tick + 1) / 60).toFixed(1), phaseTwo: +(live.filter(l => l.phase === 2).length / 60).toFixed(1), hits, staggers: boss.staggers,
    rung: boss.rung, hushes: boss.hushes, kept: boss.kept, broken: boss.broken, cries: boss.cries, silent: +(dark / 60).toFixed(1),
    moves: boss.moves.filter(m => m.move !== "turn").length, calls: boss.calls, lost: r.lost, defeated: r.defeated });
  moves.push(...r.trace.map(t => ({ mode, ...t })));
}
add("eager, ringing the bells", ignisWin());
add("eager, ringing none", ignisWin({ bells: false }));
for (const seed of [11, 3333, 555555]) add(`practised ${seed}`, practised(seed));
const done = moves.filter(m => m.complete && m.active > 0), rows = {};
for (const m of done) (rows[`${m.move} ${m.phase}`] ??= []).push(m);
const table = Object.entries(rows).map(([move, ms]) => ({ move, count: ms.length, phases: [...new Set(ms.map(m => m.phase))].sort(),
  tell: span(ms.map(m => m.tell)), active: span(ms.map(m => m.active)), punish: span(ms.map(m => m.punish)) }));
const dir = new URL("../docs/reviews/m04/sanctum/package/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("traces.json", dir), JSON.stringify({ fights, table, moves }, null, 1));
for (const f of fights) console.log(JSON.stringify(f));
console.log(`left out: ${moves.length - done.length} of ${moves.length}`);
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.phases.join(", ")} | ${r.tell} | ${r.active} | ${r.punish} |`);
