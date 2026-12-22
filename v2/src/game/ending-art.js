// Ending A drawn (5.6): the seven Sins going from the Vessel into the failing seal, and the Vessel left standing in it.
import { GATE, SEALING, sealingAt } from "./ending.js";
import { drawVessel } from "./vessel-rig.js";

// Wrath, Pride, Gluttony, Sloth, Greed, Envy, Lust: each Sin's light, as its altar and lock show it.
const SINS = [[1.0, 0.34, 0.12], [1.0, 0.82, 0.42], [0.62, 0.82, 0.36], [0.46, 0.66, 1.0], [1.0, 0.66, 0.20], [0.66, 0.78, 0.98], [1.0, 0.36, 0.52]];
const ASH = [0.80, 0.78, 0.86], PALE = [0.80, 0.92, 1.0], { x: X, seal: { y: Y, r: R } } = GATE;
const ease = t => t * t * (3 - 2 * t), clamp = v => Math.max(0, Math.min(1, v));
const place = i => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return [X + Math.cos(a) * (R + 5), Y + Math.sin(a) * (R + 5)]; };

function light(rect, x, y, c, e, r = 1) {
  x = Math.round(x); y = Math.round(y);
  rect(x - r, y - r, r * 2 + 1, r * 2 + 1, c, { z: 0.138, e: e * 0.5 }); rect(x - r - 1, y, r * 2 + 3, 1, c, { z: 0.1382, e: e * 0.6 }); rect(x, y - r - 1, 1, r * 2 + 3, c, { z: 0.1382, e: e * 0.6 });
}
// The Vessel in the seal, grey as ash, the seven lights set round it; `k` is how bright they burn.
function sealed(rect, tick, k = 1) {
  // Its own colours, gone to ash: the folds still read.
  drawVessel((x, y, w, h, c, m) => rect(x, y, w, h, c.map((v, i) => Math.min(1, v * 0.9) * 0.6 + ASH[i] * 0.16), { ...m, z: 0.139, e: 0.2 }), X, Y + 8, 1, { id: "idle" }, { wings: false, aegis: false, lantern: false });
  for (let i = 0; i < 7; i++) light(rect, ...place(i), SINS[i], k * (0.75 + 0.2 * Math.sin(tick / 38 + i * 0.9)));
}
export function drawEnding(rect, game) {
  const e = game.ending, { tick } = game; if (!e || game.room.id !== "gate-hall") return;
  if (e.stage !== "sealing") return sealed(rect, tick, e.index ? 0.7 : 1);
  const s = SEALING, at = sealingAt(e), px = at.x, py = at.feet - 9;
  if (at.up > 0 && at.ash < 1) for (let i = 0; i < 10; i++) { const u = ((e.age * 2 + i * 29) % 70) / 70; rect(px - 10 + (i * 8) % 21, at.feet - u * 34, 1, 5, PALE, { z: 0.145, e: 0.6 * (1 - u) * at.up * (1 - at.ash) }); }
  for (let i = 0; i < 7; i++) {
    const t = clamp((e.age - s.sins - i * s.gap) / 34); if (t <= 0) continue;
    const [x, y] = place(i), k = ease(t), side = Math.sin(t * Math.PI) * 20 * (i % 2 ? 1 : -1);
    light(rect, px + (x - px) * k + side, py + (y - py) * k + side * 0.3, SINS[i], 0.9);
  }
  if (at.ash > 0.5) sealed(rect, tick);
  if (at.shut > 0) { const f = 1 - clamp((e.age - s.shut) / 60), r = (R + 5) + (1 - f) * 60; for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2; rect(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 1, PALE, { z: 0.137, e: 1.3 * f }); } }
}
// The Vessel is drawn by the seal, or is not there at all.
export const vesselHidden = game => Boolean(game.ending) && !game.ending.outside && (game.ending.stage !== "sealing" || sealingAt(game.ending).ash > 0.5);
export const endingLights = game => (game.ending && game.room.id === "gate-hall" ? [{ x: X, y: Y, radius: 90, color: PALE, intensity: game.ending.stage === "sealing" ? 0.3 + 0.5 * sealingAt(game.ending).up : 0.3, shadow: false }] : []);
