// Writes Malakor's per-move windows (tell, active, punish, in ticks) across the proof's replays
// (both avoidance phases, the win, the staged Back-Hacks) to docs/reviews/m03/package/traces.json,
// and prints the table the review quotes. Run: node tools/malakor-traces.mjs
import { writeFileSync } from "node:fs";
import { malakorProof } from "./malakor-routes.mjs";

const { p1, p2, win, hack } = malakorProof();
const all = [...p1.trace, ...p2.trace, ...win.trace, ...hack.flatMap(h => h.trace)].filter(t => t.complete);
const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);
const rows = {};
for (const t of all) (rows[t.move] ??= []).push(t);
const table = Object.entries(rows).map(([move, ts]) => ({ move, count: ts.length, tell: span(ts.map(t => t.tell)), active: span(ts.map(t => t.active)), punish: span(ts.map(t => t.punish)) }));
const summary = {
  avoidance: [p1, p2].map(r => ({ phase: r.phase, ticks: r.ticks, moves: r.moves, lost: r.lost, seen: r.seen })),
  win: { ticks: win.ticks, seconds: +(win.ticks / 60).toFixed(1), moves: win.moves, hits: win.hits, staggers: win.staggers, lost: win.lost },
  hack: hack.map(h => ({ phase: h.phase, move: h.move, lost: h.lost })),
  table, moves: all,
};
writeFileSync(new URL("../docs/reviews/m03/package/traces.json", import.meta.url), JSON.stringify(summary, null, 1));
console.log(JSON.stringify({ avoidance: summary.avoidance, win: summary.win, hack: summary.hack }));
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.tell} | ${r.active} | ${r.punish} |`);
