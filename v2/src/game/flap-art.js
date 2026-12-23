// Black wings (the owner's playtest, 2026-12-22): the second jump beats them once, wherever the Vessel has it, and
// when the Wings of Pride come home on the Ascent they open wide and beat twice, so that it is plain what is back.
import { hash } from "./materials.js";

const INK = [0.018, 0.015, 0.035], DARK = [0.05, 0.043, 0.085], VANE = [0.12, 0.10, 0.19], EDGE = [0.50, 0.42, 0.78];
export const FLAP = 22, HOME = 104;
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// One wing, as cells about the shoulder, reaching to +x. `lift`: 1 raised, 0 level, -1 swept down. `open`: 0 folded, 1 spread.
const kept = new Map();
function wing(lift, open, size) {
  const key = [Math.round(lift * 10), Math.round(open * 8), size].join(); if (kept.has(key)) return kept.get(key);
  lift = Math.round(lift * 10) / 10; open = Math.round(open * 8) / 8;
  const cells = new Map(), put = (x, y, v) => { const k = `${Math.round(x)},${Math.round(y)}`; cells.set(k, Math.max(cells.get(k) ?? 0, v)); };
  const line = (x, y, ex, ey, w0, w1, v) => { const n = Math.ceil(Math.hypot(ex - x, ey - y) * 1.6); for (let i = 0; i <= n; i++) { const u = i / n, w = mix(w0, w1, u), nx = -(ey - y), ny = ex - x, d = Math.hypot(nx, ny) || 1; for (let q = -w; q <= w; q += 0.6) put(mix(x, ex, u) + nx / d * q, mix(y, ey, u) + ny / d * q, q > w * 0.3 ? v : 1); } };
  // The arm rises to the wrist and goes on out along the hand; feathers hang from both, longest at the tip.
  const a = -0.35 - lift * 0.85, b = a + 0.55 - lift * 0.25, reach = 0.45 + 0.55 * open, wx = Math.cos(a) * 7 * size * reach, wy = Math.sin(a) * 7 * size, hx = wx + Math.cos(b) * 6 * size * reach, hy = wy + Math.sin(b) * 6 * size;
  for (let i = 0; i < 9; i++) {
    const u = i / 8, x = u < 0.5 ? wx * u * 2 : mix(wx, hx, u * 2 - 1), y = u < 0.5 ? wy * u * 2 : mix(wy, hy, u * 2 - 1);
    const g = mix(1.75, b + 0.12, u * open) + (1 - open) * 0.1, len = (5 + 9 * Math.sin(u * 1.75)) * size * (0.7 + 0.3 * open);
    line(x, y, x + Math.cos(g) * len, y + Math.sin(g) * len, 1.25 * size ** 0.7, 0.35, i % 2 ? 2 : 1);
  }
  line(0, 0, wx, wy, 1.4 * size ** 0.6, 1.1 * size ** 0.6, 1); line(wx, wy, hx, hy, 1.1 * size ** 0.6, 0.6, 1);
  const out = [], has = (x, y) => cells.has(`${x},${y}`);
  for (const [k, v] of cells) { const [x, y] = k.split(",").map(Number); out.push([x, y, !has(x, y - 1) ? 3 : v]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(x + dx, y + dy)) out.push([x + dx, y + dy, 0]); }
  out.sort((p, q) => p[1] - q[1] || p[0] - q[0]); const runs = [];
  for (const [x, y, v] of out) { const l = runs.at(-1); if (l && l[1] === y && l[3] === v && l[0] + l[2] === x) l[2]++; else if (!(l && l[1] === y && x < l[0] + l[2])) runs.push([x, y, 1, v]); }
  kept.set(key, runs); return runs;
}
const TONE = [[INK, 0], [DARK, 0], [VANE, 0.05], [EDGE, 0.6]];
function pair(rect, x, y, facing, lift, open, size) {
  for (const s of [-1, 1]) for (const [cx, cy, w, v] of wing(lift, open * (s === facing ? 0.85 : 1), size)) rect(s > 0 ? x + 1 + cx : x - 1 - cx - w, y + cy, w, 1, TONE[v][0], { e: TONE[v][1] });
}
function feathers(rect, x, y, age, n, wide, seed) {
  for (let i = 0; i < n; i++) { const t = age - hash(i, seed, 3) * 8, u = t / 26; if (t < 0 || u > 1 || hash(i, seed, 4) < u - 0.3) continue; const s = i % 2 ? 1 : -1, fx = x + s * (5 + hash(i, seed) * wide) + Math.sin(t / 5 + i) * 2, fy = y - 4 + hash(i, seed, 1) * 12 + t * 0.45; rect(Math.round(fx), Math.round(fy), 3, 1, DARK); rect(Math.round(fx) + (i % 3), Math.round(fy) - 1, 1, 1, EDGE, { e: 0.35 }); }
}

export function drawFlap(rect, player, feet, facing, returned = null, tick = 0) {
  const x = Math.round(player.x), y = Math.round(feet) - 10, home = returned?.id === "wings" ? tick - returned.tick : Infinity, age = player.tick - (player.flapAt ?? -999);
  if (age >= 0 && age < FLAP) {
    // Up as the foot leaves nothing, one hard beat down, and gone.
    const lift = age < 4 ? mix(0.4, 1, ease(age / 4)) : age < 11 ? mix(1, -1, ease((age - 4) / 7)) : -1, open = age < 4 ? 0.5 + age / 8 : age < 13 ? 1 : clamp((FLAP - age) / 9);
    pair(rect, x, y, facing, lift, open, 1.15); if (age > 7) feathers(rect, x, y, age - 7, 6, 12, player.flapAt % 97);
    return;
  }
  if (home < HOME) {
    const t = home, beat = t < 24 ? 1 : t < 84 ? 0.45 + 0.55 * Math.cos((t - 24) / 30 * Math.PI * 2) : 1, open = t < 24 ? ease(t / 24) : t < 84 ? 1 : ease((HOME - t) / 20);
    if (open > 0.05) pair(rect, x, y, facing, beat, open, 1.9); if (t > 34) feathers(rect, x, y, t - 34, 14, 26, 5); if (t > 64) feathers(rect, x, y, t - 64, 14, 26, 8);
  }
}
