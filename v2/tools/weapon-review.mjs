// Milestone 5.4b: all eight weapons compared, and trial numbers for any of them.
// node tools/weapon-review.mjs [--trials file.json] [--out file] [--weapons 0,6]
// A trial: { "name": "...", "changes": { "6": { "range": 44 } } } laid over WEAPONS for that run only.
// Per weapon: `bench` against a still target (damage a second, cuts and technique; farthest gap at which a cut lands), and careless
// fights with every Keeper. The player closes to nine tenths of the weapon's own reach ("own") or to the fixed 30 px
// of balance.mjs ("fixed"), at three Wards without Relics ("worn") or whole ("full", 8 Wards and every Relic, using no Relic's skill).
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { FOCUS, Player } from "../src/game/player.js";
import { Practice } from "../src/game/practice.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { newCampaign } from "../src/engine/storage.js";

export const KEEPERS = ["malakor", "aurelia", "midas", "obediah", "syrinx", "ignis", "vorag"];
const RHYTHMS = [[0, 0], [24, 10], [30, 14], [40, 16], [60, 14]], STARTS = 4;
const ORIGINAL = WEAPONS.map(w => ({ ...w }));
export const lay = changes => WEAPONS.forEach((w, i) => { for (const k of Object.keys(w)) if (!(k in ORIGINAL[i])) delete w[k]; Object.assign(w, ORIGINAL[i], changes?.[i]); });
const load = weapon => ({ spent: weapon ? { [weapon - 1]: "weapon" } : {}, slots: weapon ? [0, weapon] : [0, null], active: weapon ? 1 : 0 });

function dummyGame(weapon, gap) {
  const g = new Practice(() => {}, "chamber"), p = g.player;
  g.room.actors = [];
  Object.assign(p.state, load(weapon)); p.active = weapon ? 1 : 0;
  for (let i = 0; i < 5; i++) g.step({ move: 0 });
  p.b.facing = 1;
  const box = { x: p.x + gap, y: p.feet - 40, w: 40, h: 40 }, t = { box, hp: 1e9, get x() { return box.x + 20; } };
  const step = input => p.step({ move: 0, ...input }, g.room, t);
  return { p, t, step, hold: () => { p.pushX = 0; } };
}
const memo = new Map();
export function reach(weapon) {
  const key = weapon + JSON.stringify(WEAPONS[weapon]);
  if (!memo.has(key)) {
    let far = 0;
    for (let gap = 4; gap < 110; gap++) { const { p, t, step } = dummyGame(weapon, gap); step({ command: "attack" }); while (p.action?.kind === "slash") step({}); if (t.hp < 1e9) far = gap; }
    memo.set(key, far);
  }
  return memo.get(key);
}
export function bench(weapon) {
  const run = technique => {
    const { p, t, step } = dummyGame(weapon, 16), x = p.b.x; let soul = 0;
    for (let i = 0; i < 1200; i++) { p.soul = 12; step({ command: p.action ? null : technique ? "technique" : "attack" }); soul += Math.max(0, p.soul - 12); p.b.x = x; p.pushX = 0; }
    return { damage: (1e9 - t.hp) / 20, soul: soul / 20 };
  };
  const cut = run(false);
  return { reach: reach(weapon), cut: cut.damage, soul: cut.soul, technique: run(true).damage };
}

export function careless(kind, weapon, { stand = "own", state = "worn", heal = true } = {}, [every, hold], s) {
  const room = ROOM_IDS.find(r => buildRoom(r).actorSpecs?.some(a => a.kind === kind)), boss = g => g.room.actors.find(a => a.spec.boss);
  const g = new Practice(() => {}, "ring"), full = state === "full";
  g.player = new Player({ gates: full ? Array(7).fill(null) : RELICS.map(r => r.id), ...load(weapon), hp: full ? 8 : 3, soul: 0 }, () => {});
  g.travel({ to: room, door: 1 });
  const p = g.player, a = boss(g), most = full ? 8 : 3, gap = stand === "own" ? reach(weapon) * 0.9 : 30;
  let lost = 0, hp = p.hp;
  const end = (win, i) => ({ win, ticks: i, lost, left: p.hp, share: Math.max(0, Math.min(1, 1 - a.hp / a.maxHp || 0)) });
  for (let i = 0; i < 9000; i++) {
    if (p.hp <= 0 || g.player !== p || g.room.id !== room || boss(g) !== a) return end(false, i);
    if (a.state === "defeated") return end(true, i);
    const dx = a.x - p.x, dir = Math.sign(dx) || 1, near = Math.abs(dx) < a.b.w / 2 + gap;
    const focusing = p.action?.kind === "focus", focus = heal && p.hp < most && p.soul >= FOCUS.cost && p.tick - p.hurtAt >= FOCUS.wait && (p.b.grounded || !p.hung);
    const jump = every ? (i + s * 7) % every < hold : (i + s * 7) % 53 === 0 && !near;
    g.step({ move: focusing ? 0 : near ? (p.b.facing !== dir ? dir : 0) : (i + s * 37) % 211 < 12 ? 0 : dir, jump: jump && !focus, focus, command: p.action || focus ? null : near ? "attack" : null });
    if (p.hp < hp) lost += hp - p.hp;
    hp = p.hp;
  }
  return end(false, 9000);
}
const group = job => RHYTHMS.flatMap(r => Array.from({ length: STARTS }, (_, s) => careless(job.kind, job.weapon, job, r, s)));

const KEY = "weapon-review";
if (!isMainThread && workerData === KEY) {
  parentPort.on("message", job => { lay(job.changes); parentPort.postMessage({ ...job, fights: group(job) }); });
} else if (isMainThread && process.argv[1]?.endsWith("weapon-review.mjs")) {
  const { values: v } = parseArgs({ options: { trials: { type: "string" }, out: { type: "string" }, weapons: { type: "string" }, stands: { type: "string", default: "own,fixed" }, states: { type: "string", default: "worn,full" } } });
  const trials = v.trials ? JSON.parse(readFileSync(v.trials, "utf8")) : [{ name: "today" }], pick = v.weapons ? v.weapons.split(",").map(Number) : WEAPONS.map((_, i) => i);
  const queue = [], results = [];
  for (const [ti, t] of trials.entries()) for (const weapon of t.weapons ?? pick) for (const state of v.states.split(",")) for (const stand of v.stands.split(",")) for (const kind of KEEPERS) queue.push({ trial: ti, changes: t.changes, weapon, state, stand, kind });
  await Promise.all(Array.from({ length: Math.max(1, Math.min(14, availableParallelism() - 4)) }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: KEY }), next = () => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate().then(done); };
    w.on("message", r => { results.push(r); next(); }); w.on("error", fail); next();
  })));
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), out = [];
  for (const [ti, t] of trials.entries()) {
    lay(t.changes);
    console.log(`\n${t.name}\n${"".padEnd(14)}reach  cut/s soul/s tech/s  | state stand  ${KEEPERS.map(k => k.slice(0, 7).padStart(7)).join("")}   wins  boss HP taken  s to win`);
    for (const weapon of t.weapons ?? pick) {
      const b = bench(weapon); let first = true;
      for (const state of v.states.split(",")) for (const stand of v.stands.split(",")) {
        const mine = KEEPERS.map(k => results.find(r => r.trial === ti && r.weapon === weapon && r.state === state && r.stand === stand && r.kind === k).fights), all = mine.flat(), won = all.filter(f => f.win);
        const wins = mine.map(f => f.filter(x => x.win).length), share = mean(all.map(f => f.win ? 1 : f.share)), secs = mean(won.map(f => f.ticks / 60));
        console.log((first ? WEAPONS[weapon].name.split(" ").pop().padEnd(14) + [String(b.reach).padStart(5), ...[b.cut, b.soul, b.technique].map(n => n.toFixed(1).padStart(6))].join(" ") : "".padEnd(40)).padEnd(41) + `| ${state.padEnd(5)} ${stand.padEnd(6)}` + wins.map(n => String(n).padStart(7)).join("") + String(won.length).padStart(7) + `${Math.round(share * 100)}%`.padStart(12) + secs.toFixed(0).padStart(11));
        out.push({ trial: t.name, weapon: WEAPONS[weapon].name, ...b, state, stand, wins, total: won.length, share: +share.toFixed(3), seconds: +secs.toFixed(1) }); first = false;
      }
    }
  }
  if (v.out) writeFileSync(v.out, JSON.stringify({ keepers: KEEPERS, rows: out }, null, 1) + "\n");
}
