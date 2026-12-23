// The sky's platforms (the owner's playtest, 2026-12-22): pieces of the broken cathedral. A wide one is a length of
// cornice on its brackets; a tall one is the top of a column, snapped off below. Only their drawing varies with their
// size, so a platform can be moved or resized and is still finished. Its ends stay straight as far down as they hold.
import { hash } from "./materials.js";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const INK = [0.035, 0.03, 0.065], BASE = [0.225, 0.225, 0.335], LIT = [0.46, 0.47, 0.62], RIM = [0.80, 0.80, 0.94], DEEP = [0.105, 0.10, 0.175], IVY = [[0.08, 0.15, 0.13], [0.16, 0.28, 0.20], [0.30, 0.44, 0.29]];
// What each kind carries in its seams: the Lantern's gold, the Censer's ember where it is failing, the tolling blue.
export const VEIN = { light: [1.0, 0.80, 0.42], fade: [0.98, 0.38, 0.32], beat: [0.46, 0.84, 1.0] };
const kept = new Map();

function build(w, h, kind, seed) {
  const cells = new Map(), tall = h > w * 0.75, put = (x, y, c, e = 0) => cells.set(x + "," + y, [c, e]);
  const vein = VEIN[kind], tone = (x, y, c, k = 0.10) => mix(c, hash(x >> 1, y >> 1, seed) > 0.5 ? LIT : DEEP, k * hash(x, y, seed + 1));
  const box = (x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = f(x, y); if (c) put(x, y, tone(x, y, c)); } };
  // A moulding: lit above, dark below.
  const band = (x0, x1, y, n, c = BASE) => box(x0, y, x1, y + n, (x, yy) => (yy === y ? LIT : yy === y + n - 1 ? DEEP : c));
  if (tall) {
    const cap = Math.min(13, Math.round(h * 0.3)), in0 = 0, in1 = w;
    // The shaft first: rounded, fluted, its joints, and a ragged foot.
    const foot = x => h + Math.round(3 + hash(x >> 2, seed, 5) * 6 - Math.abs(x - w / 2) * 0.22);
    for (let x = in0; x < in1; x++) {
      const u = (x + 0.5) / w, round = Math.sin(u * Math.PI), flute = (x + 1) % 6, side = u < 0.5 ? 0.34 : 0;
      for (let y = cap; y < Math.max(h, foot(x)); y++) {
        let c = mix(DEEP, BASE, 0.25 + 0.75 * round); if (flute === 0) c = mix(c, INK, 0.5); else if (flute === 1) c = mix(c, LIT, 0.16 + side * round);
        if (x < 2) c = mix(LIT, BASE, 0.25); if (x > w - 3) c = mix(BASE, DEEP, 0.55);
        const joint = (y - cap) % 15; if (joint === 13) c = mix(c, INK, 0.6); else if (joint === 14) c = mix(c, LIT, 0.35);
        if (y >= h - 1) c = mix(c, DEEP, 0.5); if (y >= foot(x) - 1) c = mix(c, INK, 0.45);
        put(x, y, tone(x, y, c));
      }
    }
    // The capital: abacus, a bell of leaves, a ring.
    band(0, w, 0, 4); box(0, 4, w, cap - 2, (x, y) => { const leaf = (x + 2) % 8, d = Math.abs(leaf - 3.5), low = (y - 4) / (cap - 6); return d < 3.4 - low * 2.2 ? (leaf < 3 ? LIT : BASE) : mix(DEEP, INK, 0.45); });
    band(0, w, cap - 2, 2);
    // A lancet cut in it, dark, where there is room.
    if (h > 34 && w > 26) { const cx = w >> 1, y0 = cap + 5, y1 = Math.min(h - 6, cap + 24); for (let y = y0; y < y1; y++) { const r = Math.min(4, Math.round(Math.sqrt((y - y0) * 3 + 1))); for (let x = -r; x < r; x++) put(cx + x, y, x === -r ? mix(INK, DEEP, 0.5) : x === r - 1 ? LIT : INK); } if (vein) for (let y = y0 + 4; y < y1 - 1; y++) put(cx - 1, y, vein, 0.5); }
  } else {
    band(0, w, 0, 4); box(0, 4, w, h, (x, y) => (x < 2 ? mix(LIT, BASE, 0.3) : x > w - 3 ? mix(BASE, DEEP, 0.5) : y === 4 ? mix(DEEP, INK, 0.4) : BASE));
    // A row of small arches along its face, and the last course.
    const n = Math.max(2, Math.round((w - 6) / 11)), pitch = (w - 6) / n, y0 = 6, y1 = h - 2;
    if (h >= 11) for (let i = 0; i < n; i++) { const cx = 3 + pitch * (i + 0.5); for (let y = y0; y < y1; y++) { const r = Math.min(pitch * 0.34, 1.2 + (y - y0) * 1.1); for (let x = Math.round(cx - r); x < Math.round(cx + r); x++) put(x, y, y === y0 || x === Math.round(cx - r) ? INK : mix(DEEP, INK, 0.35)); put(Math.round(cx + r), y, LIT); } }
    band(0, w, h - 2, 2, DEEP);
    // Under it: brackets, rubble still hanging, all short, drawn in from the ends.
    for (let x = 3; x < w - 3; x++) { const bracket = Math.min(Math.abs(x - w * 0.2), Math.abs(x - w * 0.8)), d = Math.max(bracket < 5 ? 7 - bracket : 0, Math.round(hash(x >> 2, seed, 7) * 4 * Math.min(1, Math.min(x, w - x) / 10))); for (let y = h; y < h + d; y++) put(x, y, y === h + d - 1 ? INK : mix(DEEP, BASE, bracket < 5 && x % 5 < 2 ? 0.7 : 0.2)); }
  }
  // Cracks, and light in them.
  for (let k = 0; k < (vein ? 3 : 1) + (w > 60 ? 1 : 0); k++) { let x = Math.round(6 + hash(k, seed, 11) * (w - 12)), y = 2; for (let i = 0; i < Math.min(h - 3, 26) && x > 2 && x < w - 3; i++, y++) { if (y > h - 2) break; put(x, y, vein ? mix(vein, INK, 0.1) : INK, vein ? 0.32 : 0); x += Math.round((hash(i, k, seed + 13) - 0.5) * 2.6); } }
  // The step: a pale worn edge, broken here and there, so that it is always plain where the feet go.
  for (let x = 0; x < w; x++) { const chip = hash(x >> 1, seed, 17) > 0.9; put(x, 0, vein ? mix(RIM, vein, 0.45) : RIM, 0.22); if (!chip) put(x, 1, mix(LIT, RIM, 0.35), 0.05); }
  // Ivy, over one end and down it.
  const left = hash(seed, 19) > 0.5, vines = kind === "light" ? 1 : 3;
  for (let k = 0; k < vines; k++) { const from = Math.round((left ? 0.02 : 0.62) * w + hash(k, seed, 21) * w * 0.34), len = Math.round((tall ? 0.4 : 0.9) * h + hash(k, seed, 23) * 14); for (let j = 0; j < len; j++) { const x = from + Math.round(Math.sin(j / 3.4 + k * 2) * 1.6); put(x, 1 + j, IVY[0]); if (j % 3 === 0) { const s = j % 2 ? 1 : -1; put(x + s, 1 + j, IVY[1]); put(x + s * 2, 1 + j, IVY[2]); put(x + s, 2 + j, IVY[1]); } } }
  for (let k = 0; k < w / 7; k++) { const x = Math.round(hash(k, seed, 25) * (w - 2)); put(x, -1, IVY[1]); if (hash(k, seed, 26) > 0.5) put(x, -2, IVY[2]); }
  // An ink line round all of it.
  const out = [...cells].map(([k, [c, e]]) => [...k.split(",").map(Number), c, e]), has = (x, y) => cells.has(x + "," + y);
  const edge = new Set(); for (const [x, y] of out) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (y > -1 && !has(x + dx, y + dy)) edge.add(x + dx + "," + (y + dy));
  for (const k of edge) out.push([...k.split(",").map(Number), INK, 0]);
  out.sort((p, q) => p[1] - q[1] || p[0] - q[0]); const runs = [];
  for (const [x, y, c, e] of out) { const l = runs.at(-1); if (l && l.y === y && l.x + l.w === x && l.e === e && Math.abs(l.c[0] - c[0]) + Math.abs(l.c[1] - c[1]) + Math.abs(l.c[2] - c[2]) < 0.022) l.w++; else runs.push({ x, y, w: 1, c, e }); }
  return runs;
}
export function drawStone(rect, { x, feet, w, h, kind }, { shake = 0, fail = 0, tick = 0 } = {}) {
  const key = [w, h, kind, x % 97].join(); let runs = kept.get(key); if (!runs) kept.set(key, runs = build(w, h, kind, (x * 7 + feet) % 997));
  const vein = VEIN[kind];
  for (const r of runs) {
    // Failing, it darkens and its seams burn; crumbs fall from it.
    const c = !fail ? r.c : r.e > 0.25 && vein ? vein : mix(r.c, INK, 0.4 * fail);
    rect(x + r.x + shake, feet + r.y, r.w, 1, c, { e: r.e * (1 + fail * 1.4) });
  }
  if (fail) for (let i = 0; i < 8; i++) { const u = ((tick + i * 9) % 34) / 34; rect(Math.round(x + hash(i, x) * w), Math.round(feet + h + u * u * 40), 2, 2, i % 3 ? BASE : vein ?? LIT, { e: i % 3 ? 0 : 0.2 }); }
}
