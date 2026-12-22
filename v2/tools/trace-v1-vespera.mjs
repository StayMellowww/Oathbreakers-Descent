// Baseline trace of V1 Vespera (Milestone 5; Vorag's tool with her class and arena) on the unchanged V1 source (../src), per docs/PORTING.md "Boss baseline gate".
// It runs the V1 boss for one full cycle of each phase against a player who stands still at a fixed spot,
// and records every state change, tell, active window, recovery, hazard extent and contact tick.
// Run: node v2/tools/trace-v1-vespera.mjs  → writes v2/docs/reviews/baselines/vespera-v1.json
import { writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { Vespera } from "../../src/game/bosses/vespera.js";

const ARENA = { left: 624, right: 1032, top: 216 - 128, floor: 216 }; // V1 layout.js, the final arena
const STAND_X = [684, 828, 960]; // left third, centre, right third (arena-local 60, 204, 336)
const out = new URL("../docs/reviews/baselines/", import.meta.url);

function player(x) {
  const b = { x: x - 5, y: ARENA.floor - 20, w: 10, h: 20 }; // V1 body 10×20, standing
  // Every Relic is given by then.
  return { x, b, feet: ARENA.floor, pogoHitId: null, weapon: 0, wornCount: 0, has: () => false };
}

function extent(hazards) {
  if (!hazards.length) return null;
  // Circles, and the Oathblade's sector (its whole circle), count as their bounding boxes.
  const boxes = hazards.flatMap(h => h.shape).map(s => s.kind === "circle" || s.kind === "sector" ? { x: s.x - s.r, y: s.y - s.r, w: 2 * s.r, h: 2 * s.r } : s).filter(s => s.w !== undefined);
  if (!boxes.length) return null;
  const x0 = Math.min(...boxes.map(s => s.x)), x1 = Math.max(...boxes.map(s => s.x + s.w));
  const y0 = Math.min(...boxes.map(s => s.y)), y1 = Math.max(...boxes.map(s => s.y + s.h));
  return [Math.round(x0 - ARENA.left), Math.round(ARENA.floor - y1), Math.round(x1 - ARENA.left), Math.round(ARENA.floor - y0)];
}

function run(standX) {
  const boss = new Vespera(ARENA, () => {});
  const p = player(standX);
  const moves = [], contacts = [];
  let move = null, phaseCycles = { 1: 0, 2: 0 }, lastIndex = -1, tick = 0, transitionAt = null;
  const startCount = { 1: boss.phaseOne.length, 2: boss.phaseTwo.length };
  for (; tick < 6000; tick++) {
    const prev = boss.state;
    const result = boss.step(p);
    for (const hit of result.hits) contacts.push({ tick, id: hit.id, damage: hit.damage, phase: boss.phase });
    if (boss.state === "tell" && prev !== "tell") {
      move = { phase: boss.phase, index: boss.attackIndex, id: boss.currentAttack.id, name: boss.currentAttack.name ?? null,
        tellStart: tick, tell: boss.attackTell, active: boss.attackActive, recovery: boss.attackRecovery,
        firstActive: null, lastActive: null, hazardIds: new Set(), reach: null, bossX: Math.round(boss.x - ARENA.left), airHeight: Math.round(boss.airHeight), face: boss.face };
      moves.push(move);
    }
    if (move && boss.state === "active") {
      move.firstActive ??= tick;
      move.lastActive = tick;
      for (const h of boss.hazards) move.hazardIds.add(h.id.replace(/-\d+(-\d+)?$/, "-n"));
      const e = extent(boss.hazards);
      if (e) move.reach = move.reach ? [Math.min(move.reach[0], e[0]), Math.min(move.reach[1], e[1]), Math.max(move.reach[2], e[2]), Math.max(move.reach[3], e[3])] : e;
    }
    if (boss.attackIndex !== lastIndex && boss.state === "ready") { lastIndex = boss.attackIndex; }
    // After one full phase-one cycle, drop HP to half during a recovery to start phase two.
    if (boss.phase === 1 && moves.filter(m => m.phase === 1).length > startCount[1] && boss.canTakeHit) { boss.hp = boss.maxHp / 2; transitionAt = tick; }
    if (boss.phase === 2 && moves.filter(m => m.phase === 2).length > startCount[2]) break;
  }
  // The last move recorded is the first repeat of phase two; drop it.
  moves.pop();
  const p1Repeat = moves.findIndex((m, i) => m.phase === 1 && i === startCount[1]);
  if (p1Repeat >= 0) moves.splice(p1Repeat, 1);
  return {
    standX: standX - ARENA.left, transitionAt, endTick: tick,
    moves: moves.map(m => ({ ...m, hazardIds: [...m.hazardIds] })),
    contacts,
  };
}

const runs = STAND_X.map(run);
const revision = execSync("git log -1 --format=%h -- src", { cwd: new URL("../../", import.meta.url) }).toString().trim();
const boss = new Vespera(ARENA, () => {});
const trace = {
  name: "Vespera (V1)", source: `src/game/bosses/vespera.js at ${revision}`, tickRate: 60,
  arena: { ...ARENA, width: 408, height: 128, sx: 408 / 384, note: "Arena-local x from the left wall, rise above the floor; V2 scales distances by 4/3" },
  boss: { hp: boss.maxHp, body: [boss.baseBodyWidth, boss.baseBodyHeight], startX: boss.x - ARENA.left, staggerThreshold: boss.staggerThreshold,
    hittable: "only in recovery or stagger", movement: "as traced",
    phaseTwoAt: "50% HP", order: "fixed list, each move's times at least the final rite's; the rite's own hazards as traced" },
  player: { body: [10, 20], stance: "standing still, no input", weapon: "Oathblade", relics: 0 },
  runs,
};
mkdirSync(out, { recursive: true });
writeFileSync(new URL("vespera-v1.json", out), JSON.stringify(trace, null, 1));
const r = runs[1];
console.log(`Traced V1 Vespera at ${revision}: ${r.moves.length} moves over ${r.endTick} ticks per run, ${runs.map(x => x.contacts.length).join("/")} contacts at x ${runs.map(x => x.standX).join("/")}.`);
for (const m of r.moves) console.log(`  P${m.phase} ${m.id.padEnd(14)} tell ${String(m.tell).padStart(3)}  active ${String(m.active).padStart(3)}  recovery ${String(m.recovery).padStart(3)}  reach ${JSON.stringify(m.reach)}`);
