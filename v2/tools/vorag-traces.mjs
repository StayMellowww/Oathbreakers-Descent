// Vorag's per-move windows (his tell, the ticks something of his can hurt, and his punish, in ticks) across
// whole fights, written to docs/reviews/m04/maw/vorag/traces.json beside the V1 baseline (tools/trace-v1-vorag.mjs).
// Five fights: the proof's eager bot on short baits and on long ones (voragWin), and three of the practised
// clears the verifier times (a copy of voragPace's player, so a change there belongs here too).
// Run: node tools/vorag-traces.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { isDry, strandOf, voragHazards } from "../src/game/vorag.js";
import { arena, open, traceMoves, voragBot, voragWin } from "./vorag-routes.mjs";

const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);
function practised(seed) {
  const { game, boss } = arena(), log = [];
  let left = 0, was = null;
  const bot = voragBot(game, { canCut: sim => left > 0 && open(sim.boss) && sim.boss.timer >= (["slide", "sink"].includes(sim.boss.state) ? 0 : 10) });
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
    if (boss.state !== was) {
      if (open(boss) && !["slide", "sink"].includes(boss.state) && !(boss.state === "lie" && was === "crawl")) left = chance() < 0.15 ? 0 : boss.state === "kneel" || (boss.state === "stranded" && strandOf(boss) > 84) || boss.state === "fallen" ? 3 : 2;
      was = boss.state;
    }
    const input = boss.state === "dormant" ? { move: 1 } : bot(), hp = boss.hp, php = game.player.hp;
    game.step(input);
    if (boss.hp < hp) left--;
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, kinds: boss.alive ? voragHazards(boss).map(h => h.kind) : [], lost: php - game.player.hp, dry: isDry(boss) });
  }
  return { log, boss, defeated: boss.state === "defeated", lost: log.reduce((n, l) => n + l.lost, 0), trace: traceMoves(log, boss.moves) };
}
const fights = [], moves = [];
function add(mode, r) {
  const { log, boss } = r, live = log.filter(l => !["dormant", "reveal", "defeated"].includes(l.state)), secs = f => +(live.filter(f).length / 60).toFixed(1);
  let hits = 0; for (let i = 1; i < log.length; i++) if (log[i].hp < log[i - 1].hp) hits++;
  fights.push({ mode, seconds: +((log.at(-1).tick - live[0].tick + 1) / 60).toFixed(1), phaseTwo: secs(l => l.phase === 2), under: secs(l => ["under", "ring"].includes(l.state)), dry: secs(l => l.dry),
    hits, staggers: boss.staggers, drinks: boss.drinks, swallowed: boss.swallowed, moves: boss.moves.length, lost: r.lost, defeated: r.defeated });
  moves.push(...r.trace.map(t => ({ mode, ...t })));
}
add("eager, short baits", voragWin({ bait: "short" }));
add("eager, long baits", voragWin({ bait: "long" }));
for (const seed of [11, 3333, 555555]) add(`practised ${seed}`, practised(seed));
const done = moves.filter(m => m.complete && m.active > 0), rows = {};
for (const m of done) (rows[`${m.move} ${m.dry ? "dry" : m.phase}`] ??= []).push(m);
const table = Object.entries(rows).sort().map(([move, ms]) => ({ move, count: ms.length, tell: span(ms.map(m => m.tell)), active: span(ms.map(m => m.active)), punish: span(ms.map(m => m.punish)) }));
const dir = new URL("../docs/reviews/m04/maw/vorag/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("traces.json", dir), JSON.stringify({ fights, table, moves }, null, 1));
for (const f of fights) console.log(JSON.stringify(f));
console.log(`left out: ${moves.length - done.length} of ${moves.length}`);
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.tell} | ${r.active} | ${r.punish} |`);
