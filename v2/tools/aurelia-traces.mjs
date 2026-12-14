// The Gilded Spire wing review: Aurelia's per-move windows (her tell, the ticks something can hurt,
// and her recovery, in ticks) across the proof's three whole fights, written to
// docs/reviews/m04/spire/package/traces.json beside the V1 baseline (tools/trace-v1-aurelia.mjs).
// Run: node tools/aurelia-traces.mjs
import { writeFileSync } from "node:fs";
import { Practice } from "../src/game/practice.js";
import { clearAurelia } from "./aurelia-routes.mjs";

const span = xs => (Math.min(...xs) === Math.max(...xs) ? `${xs[0]}` : `${Math.min(...xs)}–${Math.max(...xs)}`);
const fights = [], moves = [];
for (const mode of ["recovery", "single", "pursuit"]) {
  const g = new Practice(() => {}, "spire-trial");
  let cur = null;
  const close = () => { if (cur) moves.push(cur); cur = null; };
  const result = clearAurelia(g, mode, t => {
    if (t.state === "tell" && t.timer === 1) { close(); cur = { mode, move: t.move, phase: t.phase, start: t.tick, ticks: {}, danger: 0 }; }
    if (!cur) return;
    if (["phase", "stagger", "defeated"].includes(t.state)) { cur.cut = t.state; close(); return; }
    if (t.move !== cur.move || !["tell", "build", "active", "ascent", "recover"].includes(t.state)) { close(); return; }
    cur.ticks[t.state] = (cur.ticks[t.state] ?? 0) + 1;
    if (t.hazards.length) cur.danger++;
  });
  close();
  // clearAurelia asserts on every tick that no Ward is lost, so a fight that ends lost none.
  fights.push({ mode, seconds: result.seconds, ticks: result.ticks, hits: Object.values(result.hits).reduce((a, b) => a + b, 0), staggers: result.staggers, uses: result.uses, lost: 0 });
}
const done = moves.filter(m => !m.cut);
const rows = {};
for (const m of done) (rows[m.move] ??= []).push(m);
const table = Object.entries(rows).map(([move, ms]) => ({ move, count: ms.length,
  tell: span(ms.map(m => m.ticks.tell ?? 0)), danger: span(ms.map(m => m.danger)), recover: span(ms.map(m => m.ticks.recover ?? 0)),
  states: [...new Set(ms.flatMap(m => Object.keys(m.ticks)))] }));
writeFileSync(new URL("../docs/reviews/m04/spire/package/traces.json", import.meta.url), JSON.stringify({ fights, table, moves }, null, 1));
console.log(JSON.stringify(fights));
for (const r of table) console.log(`| ${r.move} | ${r.count} | ${r.tell} | ${r.danger} | ${r.recover} | ${r.states.join(" ")}`);
