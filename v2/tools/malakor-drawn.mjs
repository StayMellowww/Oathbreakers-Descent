// Malakor's second look (4.11), every tick of every move, both ways about, as the game draws it.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { ARENA, M } from "../src/game/malakor.js";
import { drawMalakor, malakorPose } from "../src/game/malakor-art.js";
import { hammerHead, shoulders } from "../src/game/malakor-sculpt.js";

export const MOVES = [["reveal", 1], ["turn", 1], ["sweep", 1], ["slam", 1], ["charge", 1], ["hack", 1], ["kneel", 1], ["roar", 1], ["fall", 1], ["sweep", 2], ["slam", 2], ["leap", 2], ["hack", 2], ["fall", 2]];
// Play one move from standing until he stands again. The game chooses from distance, so his state is set as start() does.
export function staged(move, phase, face, each) {
  const game = new Practice(() => {}, "cinder-anvil"), p = game.player, a = game.room.actors.find(x => x.kind === "malakor"), far = move === "charge" ? 90 : 120;
  const x0 = move === "charge" ? (face < 0 ? 230 : 410) : 320, vx = x0 + (move === "hack" || move === "turn" ? -face * 52 : face * far);
  p.place(vx, ARENA.floor); game.step({ move: 0 }); game.room.sealed = true; game.room.sealedAt = -100;
  Object.assign(a, { state: "ready", timer: 0, revealed: -1000, opener: 3, phase, face }); a.b.x = x0 - M.w / 2;
  if (phase === 2) a.hp = a.maxHp / 2 - 20;
  const go = (state, more = {}) => Object.assign(a, { state, timer: 0, ...more });
  if (move === "reveal") go("reveal", { revealed: 0, face: -face }); else if (move === "turn") go("turn");
  else if (move === "sweep") go("sweepTell", { chain: null, chainSecond: false }); else if (move === "charge") go("chargeTell"); else if (move === "hack") go("hackTell");
  else if (move === "slam" || move === "leap") go("slamTell", { leapCount: move === "leap" ? 2 : 0, tell: M.slam.tell, target: x0 + face * 70 });
  else if (move === "kneel") Object.assign(a, { hits: Array(5).fill(game.tick), staggerFrom: -1 }); else if (move === "roar") a.hp = a.maxHp / 2; else if (move === "fall") a.hp = 0;
  each(a, game, 0);
  for (let i = 1; i < 320; i++) {
    p.hp = 3; p.invul = 9; if (move !== "charge") p.place(vx, ARENA.floor); game.step({ move: 0 }); each(a, game, i);
    if ((a.state === "ready" && a.timer > 5 && i > 8) || (a.state === "defeated" && i > 70)) break;
  }
}

// Each number finite, nothing under the floor, no vanishing or halving but in a turn, his arms from the two
// edges of him and never stretched, the hammer up in the slam's tell and down in the stone after it, low enough
// in the charge, the furnace open only from the roar on, and down when he falls.
export function malakorDrawn() {
  let ticks = 0, most = 0; const seen = new Set();
  for (const [move, phase] of MOVES) for (const face of [-1, 1]) {
    let was = 0, state = null;
    staged(move, phase, face, (a, game) => {
      let area = 0, top = 0, n = 0; const at = `${move} ${phase}: ${a.state} ${a.timer}`; seen.add(a.state); ticks++;
      drawMalakor((x, y, w, h, c, m) => { n++; assert([x, y, w, h, m.z, m.e, ...c].every(Number.isFinite) && w > 0 && h > 0 && y + h <= ARENA.floor, `${at}: drawn at ${x}, ${y}, ${w} x ${h}`); if (m.z !== 0.15) return; area += w * h; top = Math.max(top, a.feet - y); }, a, game.tick);
      most = Math.max(most, n);
      const turning = a.state === "turn" || (a.state === "reveal" && a.timer > 60), struck = state !== a.state && ["charge", "stun"].includes(a.state);
      if (!turning && !struck) { assert(!was || (area > was * 0.68 && area < was * 1.45), `${at} draws ${area} px after ${was}`); was = area; } else was = 0;
      state = a.state;
      const q = malakorPose(a, game.tick), sh = shoulders(q);
      if (!q.ram && (q.twist === 0 || q.twist === 1)) assert(Math.abs(sh.lead[0] - sh.trail[0]) >= 18, `${at}: his shoulders are at the edges of him`);
      for (const arm of ["lead", "trail"]) { const l = Math.hypot(q[arm][0] - sh[arm][0], q[arm][1] - sh[arm][1]); assert(l <= 42, `${at}: the ${arm} arm stretches ${l.toFixed(1)} px`); }
      const head = hammerHead(q.hammer);
      if (a.state === "slamTell" && a.timer > 14) assert(head[1] > 90, `${at}: the hammer is up`);
      if (a.state === "pull" && a.timer < 10) assert(head[1] <= 16 && Math.abs(head[0]) < M.slam.landW, `${at}: the hammer is in the stone`);
      if (a.state === "charge") assert(top <= 44, `${at}: he is ${top} px tall in the charge`);
      assert(a.phase === 2 || q.open === 0, `${at}: the furnace is shut in phase one`);
      if (a.state === "defeated" && a.age - a.defeatAge > 40) assert(top < 88, `Fallen, he is ${top} px`);
      if (a.state === "ready" && a.timer > 4) assert(top > 92 && top < 106, `Standing, he is ${top} px`);
    });
  }
  for (const s of ["reveal", "turn", "sweepTell", "sweep", "gather", "slamTell", "leap", "leapPause", "pull", "chargeTell", "charge", "stun", "hackTell", "hack", "roar", "kneel", "defeated"]) assert(seen.has(s), `${s} was drawn`);
  assert(most < 3600, `${most} rects`);
  return { ticks, most };
}
