// Black angel's wings (the owner's playtest and reference, 2026-12-22): the second jump throws them open over the
// Vessel's head, beats them down once, and they close at its sides and are gone, no longer than the push itself.
// When the Wings of Pride come home on the Ascent the same wings, larger, open and beat twice.
import { hash } from "./materials.js";

const INK = [0.016, 0.014, 0.030], DARK = [0.045, 0.042, 0.075], VANE = [0.10, 0.095, 0.155], SHEEN = [0.24, 0.23, 0.35], EDGE = [0.60, 0.59, 0.78];
export const FLAP = 16, HOME = 72;
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// One wing, as cells about the shoulder, reaching to +x. `turn`: the wing's lie in tenths, -8 overhead to 8 down the
// side. `fan`: 0 closed, 10 spread. `bend`: how far the tips trail the stroke. Long rounded feathers lie over one
// another without a gap, two rows of short ones over their roots, and a full, curved leading edge.
const kept = new Map();
function wing(turn, fan, bend, size) {
  const key = [turn, fan, bend, size].join(); if (kept.has(key)) return kept.get(key);
  const cells = new Map(), put = (x, y, v) => cells.set(`${Math.round(x)},${Math.round(y)}`, v);
  const at = turn / 10 * 1.5, spread = fan / 10, lag = -bend / 10;
  const feather = (x, y, g, len, w, body, edge) => {
    const n = Math.ceil(len * 1.7);
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = g + lag * u * 0.9, px = x + Math.cos(g + lag * u * 0.45) * len * u, py = y + Math.sin(g + lag * u * 0.45) * len * u;
      const r = w * (u > 0.72 ? Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.28) ** 2)) : 0.8 + 0.28 * u);
      for (let q = -r; q <= r; q += 0.5) put(px - Math.sin(a) * q, py + Math.cos(a) * q, q > r - 0.9 ? edge : body);
    }
  };
  // The arm: up from the shoulder to the wrist, then along the hand; its knuckle is the high round of the wing.
  const a1 = at - 0.5 * spread, a2 = at + 0.12, wx = Math.cos(a1) * 6 * size, wy = Math.sin(a1) * 6 * size, hx = wx + Math.cos(a2) * 5 * size, hy = wy + Math.sin(a2) * 5 * size;
  const along = u => u < 0.55 ? [wx * u / 0.55, wy * u / 0.55] : [mix(wx, hx, (u - 0.55) / 0.45), mix(wy, hy, (u - 0.55) / 0.45)];
  const row = (n, from, to, lens, w, body, edge) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), [x, y] = along(mix(from, to, u)), g = at + mix(1.55, 0.06, u ** 0.85) * (0.22 + 0.78 * spread); feather(x, y, g, (lens[0] + (lens[1] - lens[0]) * Math.sin(u * 1.45)) * size, w * size ** 0.6, body, edge); } };
  row(9, 0.1, 1, [6, 15], 1.9, 1, 3);      // the long feathers
  row(7, 0.1, 0.95, [4.5, 8.5], 1.7, 2, 3); // over their roots
  row(6, 0.1, 0.9, [2.4, 4.4], 1.6, 1, 2);
  for (let i = 0; i <= 26; i++) { const [x, y] = along(i / 26), r = 1.25 * size ** 0.6 * (1 - 0.35 * i / 26); for (let q = -r; q <= r; q += 0.5) for (let p = -r; p <= r; p += 0.5) if (q * q + p * p <= r * r) put(x + p, y + q, 2); }
  const out = [], has = (x, y) => cells.has(`${x},${y}`);
  for (const [k, v] of cells) { const [x, y] = k.split(",").map(Number); out.push([x, y, !has(x, y - 1) ? 4 : v]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(x + dx, y + dy)) out.push([x + dx, y + dy, 0]); }
  out.sort((p, q) => p[1] - q[1] || p[0] - q[0]); const runs = [];
  for (const [x, y, v] of out) { const l = runs.at(-1); if (l && l[1] === y && l[3] === v && l[0] + l[2] === x) l[2]++; else if (!(l && l[1] === y && x < l[0] + l[2])) runs.push([x, y, 1, v]); }
  kept.set(key, runs); return runs;
}
const TONE = [[INK, 0], [DARK, 0.004], [VANE, 0.02], [SHEEN, 0.06], [EDGE, 0.42]];
function pair(rect, x, y, turn, fan, bend, size) {
  const cells = wing(Math.round(turn * 10), Math.round(clamp(fan) * 10), Math.round(bend * 10), Math.round(size * 8) / 8);
  for (const s of [-1, 1]) for (const [cx, cy, w, v] of cells) rect(s > 0 ? x + 1 + cx : x - 1 - cx - w, y + cy, w, 1, TONE[v][0], { e: TONE[v][1] });
}
function feathers(rect, x, y, age, n, wide, seed) {
  for (let i = 0; i < n; i++) { const t = age - hash(i, seed, 3) * 6, u = t / 24; if (t < 0 || u > 1 || hash(i, seed, 4) < u - 0.3) continue; const s = i % 2 ? 1 : -1, fx = Math.round(x + s * (6 + hash(i, seed) * wide) + Math.sin(t / 5 + i) * 2), fy = Math.round(y - 4 + hash(i, seed, 1) * 12 + t * 0.4); rect(fx - 1, fy, 4, 2, INK); rect(fx, fy, 3, 1, VANE, { e: 0.02 }); rect(fx + (i % 3), fy, 1, 1, EDGE, { e: 0.3 }); }
}
const SIDE = 0.66; // closed: along the Vessel's sides, tips by its feet
// A beat, 0 to 1: held high for a breath, driven down hard, the tips trailing.
const stroke = (u, low = 0.5) => { const d = ease(clamp(u)); return { turn: mix(-0.86, low, d), bend: Math.sin(clamp(u) * Math.PI) * 0.55 }; };

export function drawFlap(rect, player, feet, facing, returned = null, tick = 0) {
  const x = Math.round(player.x), y = Math.round(feet) - 11, home = returned?.id === "wings" ? tick - returned.tick : Infinity, age = player.tick - (player.flapAt ?? -999);
  if (age >= 0 && age < FLAP + 14) {
    if (age < FLAP) { const { turn, bend } = stroke((age - 2) / 8), shut = clamp((age - 9) / 6); pair(rect, x, y, mix(turn, SIDE, shut), age < 2 ? 0.7 + age * 0.15 : mix(1, 0.2, shut), bend, age < 1 ? 1 : mix(1.25, 0.5, shut)); }
    if (age > 6) feathers(rect, x, y, age - 6, 4, 13, player.flapAt % 97);
    return;
  }
  if (home < HOME) {
    const beat = home < 12 ? { turn: -0.86, bend: 0 } : home < 26 ? stroke((home - 12) / 13, 0.2) : home < 38 ? { turn: mix(0.2, -0.86, ease((home - 26) / 12)), bend: -Math.sin((home - 26) / 12 * Math.PI) * 0.6 } : stroke((home - 38) / 13, 0.2), shut = ease(clamp((home - 50) / 14)), fan = home < 12 ? ease(home / 12) : mix(1, 0.1, shut);
    if (home < 66) pair(rect, x, y, mix(beat.turn, SIDE, shut), fan, beat.bend, home < 12 ? mix(0.8, 1.9, ease(home / 12)) : mix(1.9, 0.5, shut)); if (home > 18) feathers(rect, x, y, home - 18, 10, 24, 5); if (home > 44) feathers(rect, x, y, home - 44, 10, 24, 8);
  }
}
