// Syrinx's second look (4.11), every tick of every move, both ways about, as the game draws her.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { ARENA, V, syrinxStart } from "../src/game/syrinx.js";
import { drawSyrinx, poseOf } from "../src/game/syrinx-art.js";
import { PALETTE, sculpt } from "../src/game/syrinx-sculpt.js";

export const MOVES = [["reveal", 1], ["turn", 1], ["thrust", 1], ["vault", 1], ["blades", 1], ["flinch", 1], ["kneel", 1], ["slip", 1], ["burst", 1], ["thrust", 2], ["vault", 2], ["glass", 2], ["fall", 2]];
// Play one move from standing until she stands again; the Vessel is held where it began, whole.
export function staged(move, phase, face, each) {
  const game = new Practice(() => {}, "shattered-hall"), p = game.player, a = game.room.actors.find(x => x.kind === "syrinx"), x0 = move === "reveal" ? a.x : 320, vx = move === "reveal" ? 200 : x0 + face * (move === "turn" ? -90 : 110);
  const hold = () => { p.place(vx, ARENA.floor); p.hp = 3; p.invul = 9; };
  hold(); game.step({ move: 0 });
  if (move === "reveal") for (let i = 0; i < 60 && a.state === "dormant"; i++) { hold(); game.step({ move: 0 }); }
  else {
    game.room.sealed = true; game.room.sealedAt = -100;
    Object.assign(a, { state: "ready", timer: 0, revealed: 1, opener: 3, phase, face, glassAt: game.tick, burstAt: phase === 2 ? -1000 : null }); a.b.x = x0 - V.w / 2;
    if (phase === 2) a.hp = a.seenHp = a.lastHp = a.maxHp / 2 - 20;
    if (move === "flinch") a.flinchDue = true; else if (move === "kneel") a.hits = Array(5).fill(game.tick); else if (move === "slip") Object.assign(a, { state: "slip", timer: 0, slipDir: -face });
    else if (move === "burst") a.hp = a.seenHp = a.lastHp = a.maxHp / 2; else if (move === "fall") a.hp = 0; else syrinxStart(a, move, game);
  }
  each(a, game, 0); let left = false;
  for (let i = 1; i < 420; i++) {
    hold(); game.step({ move: 0 }); each(a, game, i); left ||= a.state !== "ready";
    if ((left && a.state === "ready" && a.timer > 5) || (a.state === "defeated" && a.timer > 130)) break;
  }
}

// Each number finite and nothing of her under the floor; no vanishing or halving while she is in sight; her body
// lit in at least four tones; her shards bright beside it; and her height as 4.8d settled it.
export function syrinxDrawn() {
  let ticks = 0, most = 0; const seen = new Set();
  for (const [move, phase] of MOVES) for (const face of [-1, 1]) {
    let was = 0;
    staged(move, phase, face, (a, game) => {
      let area = 0, top = 0, n = 0; const at = `${move} ${phase}: ${a.state} ${a.timer}`; seen.add(a.state); ticks++;
      drawSyrinx((x, y, w, h, c, m) => {
        n++; assert([x, y, w, h, m.z, m.e ?? 0, ...c].every(Number.isFinite) && w > 0 && h > 0 && y + h <= ARENA.floor, `${at}: drawn at ${x}, ${y}, ${w} x ${h}`);
        if (m.z === 0.15) { area += w * h; top = Math.max(top, a.feet - y); }
      }, a, game.tick);
      most = Math.max(most, n);
      assert(!was || !area || (area > was * 0.6 && area < was * 1.6), `${at} draws ${area} px after ${was}`); was = area;
      if (!area) return;
      const tones = new Set(), grid = sculpt(poseOf(a, game.tick)); let bright = 0;
      for (const k of grid) if (k > 1) { if (k < 9) tones.add(k); if (PALETTE[k][2] > 0.8) bright++; }
      assert(tones.size >= 4, `${at}: her leathers show ${tones.size} tones`);
      assert(bright > 40, `${at}: her silver is ${bright} px`);
      if (a.state === "ready" && a.timer > 4) assert(top >= 62 && top <= 74, `Standing, she is ${top} px`);
    });
  }
  for (const s of ["reveal", "turn", "thrustTell", "thrust", "skid", "vaultTell", "vault", "land", "stuck", "bladesTell", "blades", "flinch", "kneel", "slip", "burst", "gone", "shown", "knee", "rise", "defeated"]) assert(seen.has(s), `${s} was drawn`);
  assert(most < 3200, `${most} rects`);
  return { ticks, most };
}
