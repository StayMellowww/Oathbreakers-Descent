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

// The broad floors: a length of the nave, torn out with its vaulting still under it. The paving and the arcade on its face
// fill the solid exactly; what hangs below is darker, drawn in from the ends, and cannot be stood on. `hang` 0 is a flat
// underside, for a floor that is also a ceiling.
function buildFloor(w, h, hang, seed) {
  const W = w, H = h + hang, at = new Array(W * H).fill(null), put = (x, y, c, e = 0) => { if (x >= 0 && x < W && y >= 0 && y < H) at[y * W + x] = [c, e]; };
  const rough = (x, y) => hash(x >> 1, y >> 1, seed);
  // What hangs: ribs springing from five or so corbels, meeting in broken points, rubble between.
  if (hang) {
    const n = Math.max(2, Math.round(w / 74)), pitch = w / n;
    for (let x = 0; x < W; x++) {
      const i = Math.floor(x / pitch), u = (x - i * pitch) / pitch, spring = Math.min(u, 1 - u) * pitch, near = Math.min(x, W - 1 - x), long = 0.62 + 0.38 * hash(Math.round(x / pitch), seed, 31);
      const pier = Math.max(0, 1 - spring / (pitch * 0.36)) ** 1.5 * hang * long, d = Math.round(Math.min(near * 0.8 + 2, 4 + pier + hash(x >> 2, seed, 33) * 4));
      for (let y = h; y < h + d && y < H; y++) { const deep = (y - h) / hang; let c = mix(mix(DEEP, BASE, 0.42), INK, deep * 0.55); if (spring < 2) c = mix(c, LIT, 0.32); else if (Math.abs(spring - 5 - (y - h) * 0.2) < 1) c = mix(c, INK, 0.5); if ((y - h) % 9 === 8) c = mix(c, INK, 0.4); if (y > h + d - 3) c = mix(c, INK, 0.5); put(x, y, mix(c, DEEP, rough(x, y) * 0.3)); }
    }
  }
  // The body: coursed ashlar, each block its own tone.
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const r = Math.floor((y - 10) / 11), bx = x + (r & 1 ? 12 : 0), b = Math.floor(bx / 25), jy = (y - 10) % 11, jx = bx % 25; let c = mix(mix(DEEP, BASE, 0.62), LIT, hash(b, r, seed) * 0.13);
    if (jy === 10 || jx === 24) c = mix(c, INK, 0.5); else if (jy === 0 || jx === 0) c = mix(c, LIT, 0.16);
    if (x < 2) c = mix(LIT, BASE, 0.4); else if (x > W - 3) c = mix(DEEP, INK, 0.3);
    put(x, y, mix(c, DEEP, rough(x, y) > 0.72 ? 0.16 : 0));
  }
  // The arcade on its face: paired lancets under round heads, some with a dim lamp still in them.
  const y0 = 13, y1 = Math.min(h - 6, 40);
  if (y1 - y0 >= 8) { const n = Math.floor((W - 16) / 30), pitch = (W - 16) / n; for (let i = 0; i < n; i++) {
    const cx = 8 + pitch * (i + 0.5), lost = hash(i, seed, 41) > 0.84, lamp = !lost && hash(i, seed, 43) > 0.8;
    if (lost) continue;
    for (const side of [-1, 1]) { const mx = Math.round(cx + side * 5.5); for (let y = y0; y < y1; y++) { const r = Math.min(4, Math.round(Math.sqrt((y - y0) * 2.6 + 0.6))); put(mx - r - 1, y, mix(BASE, INK, 0.35)); put(mx + r, y, mix(LIT, BASE, 0.35)); for (let x = -r; x < r; x++) put(mx + x, y, x === -r ? INK : mix(DEEP, INK, 0.45)); if (lamp && side === 1 && y > y1 - 6) { put(mx - 1, y, [1, 0.72, 0.38], 0.55); put(mx, y, [0.9, 0.5, 0.26], 0.3); } } for (let x = -5; x < 5; x++) { put(mx + x, y1, LIT); put(mx + x, y1 + 1, DEEP); } }
  } }
  // Its cornice under the paving, dentilled, and a plain last course.
  for (let x = 0; x < W; x++) {
    for (const [y, c] of [[2, BASE], [3, BASE], [4, mix(BASE, DEEP, 0.3)], [5, INK], [6, x % 6 < 3 ? BASE : mix(DEEP, INK, 0.4)], [7, x % 6 < 3 ? mix(BASE, DEEP, 0.4) : mix(DEEP, INK, 0.4)], [8, mix(LIT, BASE, 0.5)], [9, DEEP]]) put(x, y, y < 5 && (x + 9) % 23 === 0 ? INK : mix(c, DEEP, rough(x, y) * 0.16));
    put(x, h - 3, mix(LIT, BASE, 0.55)); put(x, h - 2, BASE); put(x, h - 1, INK);
  }
  // Cracks running down from the paving.
  for (let k = 0; k < Math.round(W / 64); k++) { let x = Math.round(8 + hash(k, seed, 45) * (W - 16)); const n = Math.round(h * (0.4 + hash(k, seed, 47) * 0.6)); for (let y = 2; y < n; y++) { put(x, y, INK); if (hash(y, k, seed) > 0.6) put(x + 1, y, mix(LIT, BASE, 0.5)); x += Math.round((hash(y, k, seed + 5) - 0.5) * 2.8); } }
  // The step's worn edge, as on every platform here.
  for (let x = 0; x < W; x++) { put(x, 0, RIM, 0.22); put(x, 1, hash(x >> 1, seed, 17) > 0.88 ? BASE : mix(LIT, RIM, 0.35), 0.05); }
  // Ivy in curtains, heavier at one end.
  const left = hash(seed, 19) > 0.5;
  for (let k = 0; k < Math.round(W / 15); k++) { const u = hash(k, seed, 51) ** 1.7, from = Math.round((left ? u : 1 - u) * (W - 6)) + 3, n = Math.round((0.25 + hash(k, seed, 53) * 0.75 * (1 - u * 0.7)) * h * 0.95); for (let j = 0; j < n; j++) { const x = from + Math.round(Math.sin(j / 3.6 + k * 2) * 1.7), s = j % 2 ? 1 : -1; put(x, 2 + j, IVY[0]); if (j % 3 === 0) { put(x + s, 2 + j, IVY[1]); put(x + s * 2, 2 + j, IVY[2]); put(x + s, 3 + j, IVY[0]); } } }
  // Runs of one tone, joined downward where they repeat.
  const runs = [], open = new Map(), like = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.05;
  for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) { const v = at[y * W + x]; if (!v) continue; const l = row.at(-1); if (l && l.x + l.w === x && l.e === v[1] && like(l.c, v[0])) l.w++; else row.push({ x, y, w: 1, h: 1, c: v[0], e: v[1] }); }
    const next = new Map(); for (const r of row) { const key = r.x * 1000 + r.w, up = open.get(key); if (up && up.e === r.e && like(up.c, r.c)) { up.h++; next.set(key, up); } else { runs.push(r); next.set(key, r); } } open.clear(); for (const [k, v] of next) open.set(k, v); }
  // Grass and small flowers along the top, above the step.
  for (let x = 0; x < W; x++) if (hash(x, seed, 55) > 0.72) { const n = 1 + Math.round(hash(x, seed, 57) * 2.4); runs.push({ x, y: -n, w: 1, h: n, c: IVY[n > 2 ? 2 : 1], e: 0 }); if (n > 2 && hash(x, seed, 59) > 0.6) runs.push({ x, y: -n - 1, w: 1, h: 1, c: [0.86, 0.84, 0.96], e: 0.08 }); }
  return runs;
}
// The floors of a room, whole: its solid rows joined back into the pieces they were laid as.
export function floorsOf(room) {
  if (room.floors) return room.floors;
  const rows = []; for (const t of [...room.drawSolids].sort((a, b) => a.y - b.y || a.x - b.x)) { const l = rows.at(-1); if (l && l.y === t.y && l.x + l.w === t.x && l.h === t.h) l.w += t.w; else rows.push({ x: t.x, y: t.y, w: t.w, h: t.h }); }
  const out = []; for (const r of rows) { const up = out.find(f => f.x === r.x && f.w === r.w && f.y + f.h === r.y); if (up) up.h += r.h; else out.push({ ...r }); }
  for (const f of out) f.hang = out.some(g => g !== f && g.y >= f.y + f.h && g.y - f.y - f.h < 64 && g.x < f.x + f.w && g.x + g.w > f.x) ? 0 : Math.min(26, Math.round(f.w / 8));
  return room.floors = out;
}
export function drawFloor(rect, f, view) {
  if (f.x > view.x + 660 || f.x + f.w < view.x - 20 || f.y > view.y + 380 || f.y + f.h + f.hang < view.y - 20) return;
  f.runs ??= buildFloor(f.w, f.h, f.hang, (f.x * 7 + f.y) % 997);
  const a = view.x - f.x - 24, b = view.x - f.x + 664;
  for (const r of f.runs) if (r.x < b && r.x + r.w > a) rect(f.x + r.x, f.y + r.y, r.w, r.h, r.c, { e: r.e });
}
