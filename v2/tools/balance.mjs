// Milestone 5.1: careless play measured over every Keeper with every weapon.
// Run from the repository root: node v2/tools/balance.mjs [--out file]
// Two players, both without Relics and reading no tell. "careless" (gluttony-routes.mjs) runs in, cuts to a rhythm and
// Focuses the moment it is hurt. "backs off" is the same but walks away from the Keeper before it Focuses.
// "none" never heals. Wins of 20: five rhythms, four starts each.
import assert from "node:assert/strict";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { CONFIG } from "../src/config.js";
import { FOCUS } from "../src/game/player.js";
import { Practice } from "../src/game/practice.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";

const KEEPERS = ["malakor", "aurelia", "midas", "obediah", "syrinx", "ignis", "vorag"];
const RHYTHMS = [[0, 0], [24, 10], [30, 14], [40, 16], [60, 14]], STARTS = 4;

export function fight(kind, weapon, how, [every, hold], s) {
  const room = ROOM_IDS.find(r => buildRoom(r).actorSpecs?.some(a => a.kind === kind)), boss = g => g.room.actors.find(a => a.spec.boss);
  const g = new Practice(() => {}, "ring");
  Object.assign(g.player.state, { gates: RELICS.map(r => r.id), spent: weapon ? { [weapon - 1]: "weapon" } : {}, slots: weapon ? [0, weapon] : [0, null] });
  g.player.active = weapon ? 1 : 0; g.travel({ to: room, door: 1 });
  const p = g.player, a = boss(g);
  if (p.weapon !== weapon || p.wornCount) throw new Error("Wrong loadout");
  let heals = 0, graced = 0, hp = p.hp, hits = 0;
  for (let i = 0; i < 9000; i++) {
    if (p.hp <= 0 || g.player !== p || g.room.id !== room || boss(g) !== a) return { win: false, heals, graced, hits, ticks: i };
    if (a.state === "defeated") return { win: true, heals, graced, hits, ticks: i };
    const dx = a.x - p.x, dir = Math.sign(dx) || 1, near = Math.abs(dx) < a.b.w / 2 + 30;
    const want = how !== "none" && p.hp < 3 && p.soul >= FOCUS.cost && p.tick - p.hurtAt >= FOCUS.wait && (p.b.grounded || !p.hung), focusing = p.action?.kind === "focus";
    const away = how === "backs" && want && !focusing && Math.abs(dx) < 170 && p.b.x > 60 && p.b.x < g.room.map.width - 68;
    const focus = want && !away;
    const jump = every ? (i + s * 7) % every < hold : (i + s * 7) % 53 === 0 && !near;
    const began = focusing ? p.action : null;
    g.step({ move: focusing ? 0 : away ? -dir : focus && how === "backs" ? 0 : near ? (p.b.facing !== dir ? dir : 0) : (i + s * 37) % 211 < 12 ? 0 : dir,
      jump: jump && !focus && !away, focus, command: p.action || away ? null : focus ? null : near ? "attack" : null });
    if (began?.age === 48 && p.hp > hp) { heals++; if (p.invul) graced++; }
    if (p.hp < hp) hits++;
    hp = p.hp;
  }
  return { win: false, heals, graced, hits, ticks: 9000 };
}

const KEY = "balance.mjs";
export const wins = (kind, weapon, how) => RHYTHMS.flatMap(r => Array.from({ length: STARTS }, (_, s) => fight(kind, weapon, how, r, s))).filter(r => r.win).length;

// Run by the verifier. Focus waits out the ticks after a blow, begins on its own if held, and gives its Ward; and
// careless play does not creep back up: the limits sit a little over what was measured (58 of 140 with the Spear, 21 the most with any other).
export function focusWait() {
  const g = new Practice(() => {}, "chamber"), p = g.player; g.room.actors = [];
  const still = (n, input) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...input }); };
  still(5); p.soul = 60; p.hp = 3; p.invul = 0;
  assert(p.hurt(5, p.x + 10), "Struck"); const at = p.tick; let began = 0, healed = 0;
  for (let i = 0; i < 200 && !healed; i++) { still(1, { focus: true }); if (!began && p.action?.kind === "focus") began = p.tick - at; if (p.hp === 3) healed = p.tick - at; }
  assert.equal(began, FOCUS.wait, "Held after a blow, Focus begins as the wait ends");
  assert(healed > CONFIG.hurtTicks + 48, `The Ward comes well after the grace is over (${healed})`);
  assert.equal(p.soul, 60 - FOCUS.cost, "for its price in Soul");
  p.action = null; p.hp = 2; p.soul = 60; still(1, { focus: true }); assert.equal(p.action?.kind, "focus", "Not struck lately, it begins at once");
  // In the air: from a jump the Vessel hangs where it is until the Ward is given, then falls.
  const open = () => { p.place(p.x, p.feet); still(30); p.action = null; p.hp = 2; p.soul = 60; g.step({ move: 0, jump: true }); still(8); assert(!p.b.grounded && !p.action, "In the air"); };
  const floor = p.feet, x = p.x;
  open(); still(1, { focus: true }); const y = p.feet; assert(p.action?.kind === "focus" && y < floor, "Focus begins in the air");
  for (let i = 0; i < 58; i++) { still(1, { focus: true }); assert(p.feet === y && Math.abs(p.x - x) < 1e-6 && !p.b.grounded, `It hangs still (${p.feet}, ${y})`); }
  assert(p.hp === 3 && p.soul === 60 - FOCUS.cost, "and is given its Ward for the same price");
  p.hp = 2; still(3, { focus: true }); assert(p.feet > y && p.action?.kind !== "focus", "Then it falls, and cannot hang again");
  for (let i = 0; i < 120 && !p.b.grounded; i++) still(1); assert(p.b.grounded && p.feet === floor); still(1, { focus: true }); assert.equal(p.action?.kind, "focus", "until it has landed");
  // Tapped over and over it falls as it would have, but for the one tick's hang; it never climbs.
  const fall = tap => { open(); let n = 0, top = p.feet; while (!p.b.grounded && n < 300) { still(1, { focus: tap && n % 2 === 0 }); top = Math.min(top, p.feet); n++; } return { n, top }; };
  const plain = fall(false), tapped = fall(true); assert(tapped.top >= plain.top && tapped.n <= plain.n + 3, `Tapping is not flight (${tapped.n} ticks down, ${plain.n} without)`);
  // Moving, jumping or being struck breaks it, at no cost.
  for (const input of [{ move: 1, focus: true }, { jump: true, focus: true }, { focus: false }]) { open(); still(20, { focus: true }); g.step({ move: 0, ...input }); assert(p.action?.kind !== "focus" && p.soul === 60 && p.hp === 2, "Broken off, it costs and gives nothing"); }
  open(); still(20, { focus: true }); p.invul = 0; p.hurt(5, p.x + 10); assert(p.action.kind === "stagger" && p.soul === 60, "A blow breaks it");
  return { began, healed, hung: floor - y };
}
export function carelessWeapon(weapon) {
  const by = Object.fromEntries(KEEPERS.map(k => [k, wins(k, weapon, "careless")])), total = Object.values(by).reduce((a, b) => a + b);
  assert(total <= (weapon === 6 ? 65 : 30), `Careless with the ${WEAPONS[weapon].name}: ${total} of 140 (${JSON.stringify(by)})`);
  return { total, by };
}

if (!isMainThread && workerData === KEY) {
  parentPort.on("message", job => parentPort.postMessage({ ...job, wins: wins(job.kind, job.weapon, job.how) }));
} else if (isMainThread && process.argv[1]?.endsWith(KEY)) {
  const { values } = parseArgs({ options: { out: { type: "string" } } }), hows = ["careless", "backs", "none"];
  const queue = hows.flatMap(how => WEAPONS.flatMap((_, weapon) => KEEPERS.map(kind => ({ how, weapon, kind })))), results = [];
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 4) }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: KEY }), next = () => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate().then(done); };
    w.on("message", r => { results.push(r); next(); }); w.on("error", fail); next();
  })));
  const table = hows.map(how => ({ how, rows: WEAPONS.map((w, i) => ({ weapon: w.name, wins: KEEPERS.map(k => results.find(r => r.how === how && r.weapon === i && r.kind === k).wins) })) }));
  for (const { how, rows } of table) {
    console.log(`\n${how}`.padEnd(25) + KEEPERS.map(k => k.padStart(9)).join("") + "   of 140");
    for (const r of rows) console.log(r.weapon.slice(0, 23).padEnd(24) + r.wins.map(n => String(n).padStart(9)).join("") + String(r.wins.reduce((a, b) => a + b)).padStart(9));
  }
  if (values.out) writeFileSync(values.out, JSON.stringify({ keepers: KEEPERS, table }, null, 1) + "\n");
}
