// The Gardens wing review: Syrinx's per-move windows (her tell, the ticks something of hers can hurt,
// and her punish, in ticks) and her reflections, across whole fights, written to
// docs/reviews/m04/gardens/package/traces.json beside the V1 baseline (tools/trace-v1-syrinx.mjs).
// Five fights: the proof's eager bot breaking every reflection and breaking none (syrinxWin), and three
// of the practised clears the verifier times (syrinxPace's player: late, two cuts an opening at most,
// about one opening in seven let go; a copy of that player, so a change there belongs here too).
// Run: node tools/syrinx-traces.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { reflectionBlade, syrinxHazards } from "../src/game/syrinx.js";
import { arena, open, syrinxBot, syrinxWin, traceMoves } from "./syrinx-routes.mjs";

const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);

function practised(seed) {
  const { game, boss } = arena(), log = [];
  const bot = syrinxBot(game, { strike: true, breaking: true, canCut: sim => left > 0 && sim.boss.timer >= 10 && open(sim.boss) });
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let left = 0, was = null, hits = 0;
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) {
    if (boss.state !== was) { if (open(boss) || boss.state === "blades") left = chance() < 0.15 ? 0 : 2; was = boss.state; }
    const input = boss.state === "dormant" ? { move: 1 } : bot();
    if (input.command === "attack" && !input.down && (left <= 0 || boss.timer < 10)) delete input.command;
    const hp = boss.hp, php = game.player.hp;
    game.step(input);
    if (boss.hp < hp) { left--; hits++; }
    log.push({ tick: game.tick, state: boss.state, timer: boss.timer, phase: boss.phase, hp: boss.hp, crowd: boss.reflections.length,
      kinds: boss.alive ? syrinxHazards(boss).map(h => h.kind) : [], cuts: boss.reflections.filter(r => reflectionBlade(r)).map(r => r.id), lost: php - game.player.hp });
  }
  return { log, boss, defeated: boss.state === "defeated", hits, lost: log.reduce((n, l) => n + l.lost, 0), trace: traceMoves(log, boss.moves) };
}

const fights = [], moves = [];
function add(mode, r) {
  const { log, boss } = r, live = log.filter(l => !["dormant", "reveal", "defeated"].includes(l.state));
  let hits = 0; for (let i = 1; i < log.length; i++) if (log[i].hp < log[i - 1].hp) hits++;
  fights.push({ mode, seconds: +((log.at(-1).tick - live[0].tick + 1) / 60).toFixed(1), phaseTwo: +(live.filter(l => l.phase === 2).length / 60).toFixed(1), hits, staggers: boss.staggers, flinches: boss.flinches, splits: boss.splits, breaks: boss.breaks,
    strikes: log.filter((l, i) => l.cuts.length && !log[i - 1]?.cuts.length).length, crowd: Math.max(...log.map(l => l.crowd)),
    moves: boss.moves.filter(m => m.move !== "turn").length, lost: r.lost, defeated: r.defeated });
  moves.push(...r.trace.map(t => ({ mode, ...t })));
}
add("eager, breaking", syrinxWin());
add("eager, breaking none", syrinxWin({ breaking: false }));
for (const seed of [11, 3333, 555555]) add(`practised ${seed}`, practised(seed));
const done = moves.filter(m => m.complete && m.active > 0), rows = {};
for (const m of done) (rows[m.move] ??= []).push(m);
const table = Object.entries(rows).map(([move, ms]) => ({ move, count: ms.length, phases: [...new Set(ms.map(m => m.phase))].sort(),
  tell: span(ms.map(m => m.tell)), active: span(ms.map(m => m.active)), punish: span(ms.map(m => m.punish)) }));
const dir = new URL("../docs/reviews/m04/gardens/package/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("traces.json", dir), JSON.stringify({ fights, table, moves }, null, 1));
for (const f of fights) console.log(JSON.stringify(f));
console.log(`left out: ${moves.length - done.length} of ${moves.length}`);
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.phases.join(", ")} | ${r.tell} | ${r.active} | ${r.punish} |`);
