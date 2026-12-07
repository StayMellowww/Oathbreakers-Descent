// Measures how far Malakor's drawn body (his chain and its glow left out) reaches in front of and
// behind his centre, per state, over a full fight, against his body box (M.w / 2 each side).
import assert from "node:assert/strict";
import { hitsBox, rect } from "../src/engine/physics.js";
import { drawMalakor } from "../src/game/malakor-art.js";
import { ARENA, M, malakorBox } from "../src/game/malakor.js";
import { Practice } from "../src/game/practice.js";
import { malakorBot } from "./malakor-routes.mjs";

const CHAINISH = new Set(["0.4,0.4,0.48", "0.74,0.72,0.84", "0.14,0.14,0.18", "0.28,0.18,0.13", "0.46,0.32,0.22", "0.1,0.07,0.05", "0.52,0.5,0.64", "0.18,0.18,0.24", "0.86,0.82,0.94", "1,0.86,0.6", "1,0.96,0.9"]);
export function measureExtent() {
  const game = new Practice(() => {}, "cinder-anvil");
  game.player.place(56, ARENA.floor); game.player.b.facing = 1;
  const boss = game.room.actors.find(a => a.kind === "malakor"), decide = malakorBot(game, { strike: true });
  const by = {};
  for (let i = 0; i < 9000 && boss.state !== "defeated"; i++) {
    game.step(decide());
    if (!boss.revealed || boss.flash > 0) continue;
    let lo = Infinity, hi = -Infinity;
    drawMalakor((x, y, w, h, c, m) => {
      if (CHAINISH.has(c.join()) || (m?.z ?? 0.15) < 0.145) return;
      lo = Math.min(lo, x); hi = Math.max(hi, x + w);
    }, boss, game.tick);
    if (!Number.isFinite(lo)) continue;
    const f = boss.face, frontR = f > 0 ? hi - boss.x : boss.x - lo, backR = f > 0 ? boss.x - lo : hi - boss.x;
    const s = (by[boss.state] ??= { n: 0, back: [Infinity, -Infinity], front: [Infinity, -Infinity] });
    s.n++; s.back = [Math.min(s.back[0], backR), Math.max(s.back[1], backR)]; s.front = [Math.min(s.front[0], frontR), Math.max(s.front[1], frontR)];
  }
  return { half: M.w / 2, by };
}

// Run by the verifier: his body box meets his drawn back and front (within 3 px) wherever he stands
// upright, and a Vessel just behind his back is neither hurt by him nor able to hit him.
export function extentChecks() {
  const { by } = measureExtent();
  for (const s of ["ready", "gather"]) {
    assert(Math.abs(by[s].back[1] - M.body.back) <= 3, `In ${s} his box ends at his drawn back (drawn ${by[s].back[1].toFixed(1)}, box ${M.body.back})`);
    assert(Math.abs(by[s].front[1] - M.body.front) <= 3, `In ${s} his box ends at his drawn front (drawn ${by[s].front[1].toFixed(1)}, box ${M.body.front})`);
  }
  assert(Math.abs(by.charge.back[1] - M.body.charge.back) <= 3 && Math.abs(by.kneel.back[1] - M.body.kneel.back) <= 3, "Charging and kneeling, his box ends at his drawn back");
  for (const face of [1, -1]) {
    const a = { x: 300, face, state: "ready", b: { y: ARENA.floor - M.h, h: M.h } }, box = malakorBox(a);
    const at = gap => { const x = face > 0 ? a.x - M.body.back - gap - 8 : a.x + M.body.back + gap; return rect(x, ARENA.floor - 16, 8, 16); };
    assert(!hitsBox(box, at(2)) && hitsBox(box, at(-1)), `Facing ${face > 0 ? "right" : "left"}, a Vessel 2 px behind his back is clear and one touching it is touched`);
    assert(hitsBox(rect(a.x - 32, a.b.y, 64, M.h), at(8)), "(The old 64 px box would have hurt a Vessel 8 px behind his back)");
  }
  return { back: M.body.back, front: M.body.front, drawnBack: +by.ready.back[1].toFixed(1), drawnFront: +by.ready.front[1].toFixed(1) };
}
