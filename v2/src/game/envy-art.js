// Milestone 4.8e art for the Envy wing's rewards: the altar's open-eye sigil, Syrinx's Remembrance
// (the Back of the Glass), the green slivers of her Envy leaving her in the claim, and the Mirage
// Twin-Spear Cassian forges from it: off the anvil, in the Vessel's hands (vessel-rig.js draws the
// thrust from these parts) and the shadow that repeats the thrust. Drawn in code (AGENTS.md).
import { ECHO_FRAME } from "./armory.js";
import { hash } from "./materials.js";

const OUT = [0.05, 0.05, 0.09], RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];
export const ENVY = [0.52, 0.86, 0.62], ENVY_DEEP = [0.18, 0.52, 0.36], ENVY_HOT = [0.86, 1.0, 0.90], SILVER_GLOW = [0.74, 0.82, 1.0];
// The spear: pale ash wood, a silver binding over the break, steel; and its shadow, black glass with a pale edge.
export const SPEAR = { ash: [0.82, 0.70, 0.54], ashDark: [0.44, 0.34, 0.27], bind: [0.80, 0.84, 0.94], steel: [0.60, 0.64, 0.78], steelLit: [0.95, 0.97, 1.0], black: [0.03, 0.035, 0.07], pale: [0.62, 0.68, 0.90] };

// Envy's sigil, as the Great Door's medallion has it: an open eye.
const EYE = ["....###....", "..##...##..", ".#..###..#.", "#...###...#", ".#..###..#.", "..##...##..", "....###...."];
export const eyeCells = EYE.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 5, j]] : []));

export const ALOFT_CUT = [0.02, 0.02, 0.06]; // the scratched face in the claim (tools/envy-routes.mjs looks for it)

// The Back of the Glass: a snapped piece of mirror seen from behind, its silvering tarnished, with a
// face scratched through it by a pin. No two sittings produced the same mouth, so it keeps changing.
// heat runs 0 to 1 on Cassian's anvil. (x, y) is its middle.
const SHARD = [[-6, -5], [-1, -10], [5, -7], [6, 5], [2, 7], [-2, 11], [-5, 4]];
const inShard = (px, py) => {
  let inside = false;
  for (let i = 0, j = SHARD.length - 1; i < SHARD.length; j = i++) {
    const [ax, ay] = SHARD[i], [bx, by] = SHARD[j];
    if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};
const FACE = [[-1, -6], [0, -6], [1, -6], [-2, -5], [2, -5], [3, -4], [-3, -4], [-3, -3], [3, -3], [3, 0], [3, 1], [-3, 2], [-2, 4], [-1, 5], [0, 5], [1, 5], [2, 4],
  [-2, -2], [-1, -2], [1, -2], [2, -2], [0, 0], [1, 0]];
const MOUTHS = [[[-1, 2], [0, 2], [1, 2]], [[-1, 2], [0, 3], [1, 3], [2, 2]], [[-1, 3], [0, 2], [1, 2], [2, 3]], [[0, 2], [1, 2], [0, 3], [1, 3]]];
export function glassBack(rect, x, y, { heat = 0, tick = 0, aloft = false, gone = 0 } = {}) {
  const C = heat > 0.75 ? { lit: WHITE, body: HOT, tarnish: [0.92, 0.42, 0.18], cut: [0.36, 0.08, 0.05] }
    : heat > 0.35 ? { lit: HOT, body: RED, tarnish: [0.54, 0.15, 0.10], cut: [0.16, 0.05, 0.06] }
    : aloft ? { lit: [0.80, 0.85, 1.0], body: [0.44, 0.47, 0.61], tarnish: [0.31, 0.34, 0.47], cut: ALOFT_CUT }   // in the claim it hangs in its own light
    : { lit: [0.95, 0.97, 1.0], body: [0.62, 0.66, 0.78], tarnish: [0.47, 0.50, 0.62], cut: [0.09, 0.10, 0.18] };
  const e = (aloft ? 0.05 : 0.16) + heat * 0.6, cut = new Set([...FACE, ...MOUTHS[Math.floor(tick / 22) % MOUTHS.length]].map(([i, j]) => `${i},${j}`));
  for (let j = -10; j <= 11; j++) for (let i = -8; i <= 8; i++) {
    if (gone && hash(i + 20, j + 20, 5) < gone) continue;   // taken into the Vessel, it breaks up into it
    const me = inShard(i, j);
    if (!me) { if (inShard(i - 1, j) || inShard(i + 1, j) || inShard(i, j - 1) || inShard(i, j + 1)) rect(x + i, y + j, 1, 1, OUT, { z: 0.1395 }); continue; }
    const edge = !inShard(i - 1, j) || !inShard(i, j - 1), low = !inShard(i + 1, j) || !inShard(i, j + 1);
    if (cut.has(`${i},${j}`)) rect(x + i, y + j, 1, 1, C.cut, { z: 0.139, e: heat * 0.3 });
    else rect(x + i, y + j, 1, 1, edge ? C.lit : low || hash(i >> 1, j >> 1) < 0.2 ? C.tarnish : C.body, { z: 0.139, e: edge ? e + 0.25 : e });
  }
  // The snapped glass catches the light at one corner, then another.
  const [gx, gy] = [[-5, -5], [0, -9], [5, 4], [-2, 10]][Math.floor(tick / 30) % 4], k = Math.sin((tick % 30) / 30 * Math.PI);
  if (!heat && !gone) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) rect(x + gx + i, y + gy + j, 1, 1, WHITE.map((v, n) => n === 2 ? 1 : 0.95), { z: 0.138, e: (i || j ? 0.7 : 1.4) * k });
}

// One sliver of her Envy: a splinter of green glass turning as it flies, flashing when it lies edge on.
export function greenSliver(rect, x, y, turn, e, c = ENVY) {
  const ux = Math.cos(turn), uy = Math.sin(turn), seen = new Set(), flash = Math.abs(uy) > 0.92;
  for (let u = -2; u <= 2; u++) {
    const px = Math.round(x + ux * u), py = Math.round(y + uy * u), key = `${px},${py}`;
    if (seen.has(key)) continue; seen.add(key);
    rect(px, py, 1, 1, flash ? ENVY_HOT : u > 0 ? c : ENVY_DEEP, { z: 0.14, e: flash ? e * 1.5 : u > 0 ? e : e * 0.6 });
  }
}

// The spear along its own axis, as cells [u, v, colour, glow]: u from the butt to the point, v across
// it (negative v toward the light). `head` is the length of its leaf blade.
export function spearCells(from, tip, { hot = false, head = 10 } = {}) {
  const out = [], K = hot ? { ash: HOT, ashDark: RED, bind: WHITE, steel: HOT, steelLit: WHITE } : SPEAR, neck = tip - head, mid = Math.round(from + (neck - from) * 0.45);
  for (let u = from; u < neck; u++) {
    const bound = u >= mid && u < mid + 4, collar = u >= neck - 2;
    out.push([u, 0, bound || collar ? K.bind : K.ash, bound ? 0.7 : 0.6], [u, 1, bound && (u - mid) % 2 === 0 ? K.bind : K.ashDark, 0.3]);
  }
  for (let u = neck; u <= tip; u++) {
    const k = (u - neck) / head, half = k < 0.25 ? 1 + k * 6 : 2.5 * (1 - (k - 0.25) / 0.75);
    for (let v = -2; v <= 3; v++) if (Math.abs(v - 0.5) <= half + 0.5) out.push([u, v, v <= 0 ? K.steelLit : K.steel, v <= 0 ? 0.9 : 0.4]);
  }
  return out;
}
// The same spear as its shadow: black glass inside, a broken pale edge.
export function shadowCells(from, tip, { head = 10, seed = 1, glow = 1, whole = false, flash = false } = {}) {
  const cells = spearCells(from, tip, { head }), own = new Set(cells.map(([u, v]) => `${u},${v}`)), out = cells.map(([u, v]) => flash && u >= tip - head ? [u, v, SPEAR.steel, 1.0] : [u, v, SPEAR.black, 0.02]), edge = new Set();
  for (const [u, v] of cells) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const key = `${u + a},${v + b}`;
    if (own.has(key) || edge.has(key)) continue; edge.add(key);
    if (whole || u + a > tip - head - 1 || hash((u + a) >> 1, (v + b) + 9, seed) > 0.3) out.push([u + a, v + b, SPEAR.pale, 0.7 * glow]);
  }
  return out;
}

// The Mirage Twin-Spear, upright, its shadow standing a step behind it. Off the anvil the spear glows
// hot; its shadow never does.
export function mirageSpear(rect, x, y, spin, glow) {
  const hot = glow > 0.6, far = 6 + Math.round(Math.sin(spin) * 1);
  for (const [u, v, c, e] of shadowCells(-17, 20, { seed: 4, whole: true })) rect(x + far + v, y - u, 1, 1, c, { z: 0.1385, e });
  for (const [u, v, c, e] of spearCells(-17, 20, { hot })) rect(x + v - 1, y - u, 1, 1, c, { z: 0.138, e: e + glow * 0.6 });
}

// The shadow a thrust leaves (kind "echo"): the Vessel's own shape held where it stood, in black glass,
// its spear drawn back; a glint runs up the shaft as the moment comes; then it makes the same thrust
// and breaks. `body` is the Vessel's cells as the thrust began.
export function shadowEcho(rect, e, body) {
  const t = e.age, strike = t >= ECHO_FRAME, gone = Math.max(0, (t - ECHO_FRAME - 2) / 4), ux = Math.round(Math.cos(e.angle)), uy = Math.round(Math.sin(e.angle));
  if (gone >= 1) return;
  const keep = (i, j) => hash(i + 70, j + 70, 3) >= gone;
  const come = Math.max(0, Math.min(1, (t - 7) / 6));                       // it comes as the Vessel's own spear is drawn back
  if (!come) return;
  if (body) for (const [i, j, edge] of body.cells) if (keep(i, j) && (edge || come >= 1 || hash(i + 70, j + 70) < come))
    rect(body.x + i, body.y + j, 1, 1, edge ? SPEAR.pale : SPEAR.black, { z: edge ? 0.158 : 0.1585, e: edge ? 0.4 * come : 0.02 });
  const back = t < ECHO_FRAME - 3 ? 10 * come : 10 * Math.max(0, (ECHO_FRAME - t) / 3), tip = Math.round(40 - 18 * Math.min(1, back / 10));
  const x = Math.round(e.x), y = Math.round(e.y) + (body?.ease ?? 0), at = (u, v) => [x + ux * u + (uy ? v : 0), y + uy * u + (ux ? v : 0)];
  for (const [u, v, c, g] of shadowCells(tip - 40, tip, { seed: 7, glow: strike ? 1.6 : 0.55 * come, whole: strike, flash: strike && t < ECHO_FRAME + 2 })) if (keep(u, v) && (come >= 1 || hash(u + 70, v + 70) < come)) { const [px, py] = at(u, v); rect(px, py, 1, 1, c, { z: 0.157, e: g }); }
  // The tell: a glint running out along the shaft to the point over the last ten ticks.
  if (!strike && t >= ECHO_FRAME - 10) {
    const u = Math.round(tip - 34 + 34 * (t - ECHO_FRAME + 10) / 10);
    for (const d of [-2, -1, 0, 1]) { const [px, py] = at(u + d, 0); rect(px, py, 1, 1, SPEAR.steelLit, { z: 0.156, e: d === 0 ? 1.4 : 0.8 }); }
  }
  // The strike: the whole shape lights, a pale line runs over it, and its point flashes.
  if (strike && t < ECHO_FRAME + 4) {
    for (const v of [-5]) for (let u = 14; u < 37; u++) if (hash(u >> 2, v + 20, t) > 0.35) { const [px, py] = at(u, v); rect(px, py, 1, 1, SILVER_GLOW, { z: 0.156, e: 0.9 * (1 - (t - ECHO_FRAME) / 4) }); }
    if (t < ECHO_FRAME + 2) for (let d = -4; d <= 4; d++) { const [px, py] = at(40, d); rect(px, py, 1, 1, SPEAR.steelLit, { z: 0.156, e: 1.3 * (1 - Math.abs(d) / 5) }); }
  }
}
