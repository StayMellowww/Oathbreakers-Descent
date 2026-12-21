// Vorag's body, sculpted: every part lays down a height as well as a material, so one light from above and
// ahead can shade it all in a few clean tones, with ink in the creases and stone, bone and wax cut on top.
const hash = (a = 0, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 7, 668265263) ^ Math.imul((c | 0) + 3, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const W = 400, H = 150, OX = 190, OH = 30, grid = new Uint8Array(W * H);
const Z = new Float32Array(W * H), M = new Uint8Array(W * H), G = new Uint8Array(W * H), D = new Float32Array(W * H);
const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

// Materials, seven tones each, dark to light. Index in the grid: 2 + material * 7 + tone (1 is ink).
export const MATS = ["hide", "belly", "stone", "bone", "wax", "gum", "cloth", "moss", "glow"], TONES = 7;
const ramp = (a, b, c) => Array.from({ length: TONES }, (_, i) => { const t = i / (TONES - 1); return a.map((v, k) => (t < 0.5 ? mix(v, b[k], t * 2) : mix(b[k], c[k], t * 2 - 1))); });
const BASE = {
  hide: ramp([0.055, 0.045, 0.085], [0.21, 0.18, 0.27], [0.55, 0.50, 0.62]), belly: ramp([0.05, 0.035, 0.075], [0.20, 0.155, 0.24], [0.44, 0.37, 0.47]),
  stone: ramp([0.09, 0.09, 0.14], [0.33, 0.33, 0.43], [0.76, 0.76, 0.88]), bone: ramp([0.20, 0.13, 0.13], [0.66, 0.55, 0.40], [1.0, 0.94, 0.78]),
  wax: ramp([0.20, 0.11, 0.06], [0.66, 0.46, 0.15], [1.0, 0.87, 0.45]), gum: ramp([0.06, 0.015, 0.06], [0.26, 0.10, 0.23], [0.55, 0.29, 0.45]),
  cloth: ramp([0.13, 0.11, 0.17], [0.42, 0.38, 0.46], [0.82, 0.78, 0.82]), moss: ramp([0.03, 0.07, 0.08], [0.12, 0.27, 0.24], [0.40, 0.62, 0.46]),
  glow: ramp([0.30, 0.07, 0.04], [0.85, 0.32, 0.08], [1.0, 0.86, 0.48]),
};
export const LOOKS = {
  a: { name: "The Leviathan", fat: 1.1, lids: "row", ribs: 0.62, teeth: "fang", head: "blunt" },
  b: { name: "The Reliquary", fat: 1.0, lids: "skulls", ribs: 1.5, teeth: "fang", head: "skull",
    pal: { hide: ramp([0.045, 0.035, 0.06], [0.16, 0.12, 0.19], [0.44, 0.36, 0.47]), bone: ramp([0.19, 0.15, 0.20], [0.62, 0.56, 0.54], [1.0, 0.96, 0.88]) } },
  c: { name: "The Drowned Graveyard", fat: 1.08, lids: "graves", ribs: 0, teeth: "croc", head: "long", plates: true, moss: true,
    pal: { hide: ramp([0.035, 0.05, 0.075], [0.15, 0.19, 0.235], [0.42, 0.50, 0.55]), belly: ramp([0.04, 0.05, 0.07], [0.19, 0.20, 0.24], [0.44, 0.45, 0.48]), wax: ramp([0.13, 0.10, 0.09], [0.42, 0.34, 0.22], [0.78, 0.68, 0.46]) } },
  d: { name: "The Glutton", fat: 1.24, lids: "sunk", ribs: 0, teeth: "needle", head: "toad", ember: true,
    pal: { hide: ramp([0.10, 0.05, 0.095], [0.35, 0.24, 0.31], [0.74, 0.60, 0.62]), belly: ramp([0.13, 0.06, 0.10], [0.45, 0.31, 0.35], [0.82, 0.68, 0.65]), bone: ramp([0.2, 0.13, 0.13], [0.72, 0.62, 0.48], [1, 0.95, 0.82]) } },
};
export function palette(look) {
  const out = [null, [0.028, 0.02, 0.045]], glow = [0, 0];
  for (const m of MATS) { const r = LOOKS[look].pal?.[m] ?? BASE[m]; r.forEach((c, i) => { out.push(c); glow.push(m === "glow" ? 0.35 + i * 0.09 : m === "bone" || m === "wax" ? 0.03 * i : i > 4 ? 0.05 * (i - 4) : 0.03); }); }
  return { col: out, glow };
}
const id = Object.fromEntries(MATS.map((m, i) => [m, i]));

// ---- Laying material down ------------------------------------------------------------------------
const lay = (px, ph, z, m, g, d = 0) => { if (px < 1 || ph < 1 || px >= W - 1 || ph >= H - 1) return; const n = ph * W + px; if (z > Z[n]) { Z[n] = z; M[n] = m; G[n] = g; D[n] = d; } };
// A tube along points [x, h, radius], standing `z` towards us. skin(u, v, t, r) may cut it: [height, material, tone].
function tube(pts, m, g, z, skin, squash = 1) {
  let run = 0, all = 0; for (let i = 0; i + 1 < pts.length; i++) all += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, h0, r0] = pts[i], [x1, h1, r1] = pts[i + 1], dx = x1 - x0, dh = h1 - h0, l2 = dx * dx + dh * dh || 1e-6, l = Math.sqrt(l2), R = Math.max(r0, r1) + 1;
    for (let ph = Math.floor(Math.min(h0, h1) - R); ph <= Math.max(h0, h1) + R; ph++) for (let px = Math.floor(Math.min(x0, x1) - R); px <= Math.max(x0, x1) + R; px++) {
      const raw = ((px - x0) * dx + (ph - h0) * dh) / l2, t = clamp(raw), qx = px - x0 - dx * t, qh = ph - h0 - dh * t, r = mix(r0, r1, t), d2 = qx * qx + qh * qh;
      if (d2 > r * r) continue;
      const v = (qx * -dh + qh * dx) / l / r, zz = Math.sqrt(r * r - d2) * squash - (skin && r > 6 && (raw < -0.02 || raw > 1.02) ? 1.5 : 0);
      if (!skin) { lay(px + OX, ph + OH, z + zz, m, g); continue; }
      const s = skin(run + t * l, v, (run + t * l) / all, r); if (s) lay(px + OX, ph + OH, z + zz + s[0], s[1] ?? m, g, s[2] ?? 0);
    }
    run += l;
  }
}
function ball(x, h, rx, rh, m, g, z, d = 0, squash = 0.7) { for (let j = -Math.ceil(rh); j <= rh; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const q = 1 - (i / rx) ** 2 - (j / rh) ** 2; if (q > 0) lay(Math.round(x) + i + OX, Math.round(h) + j + OH, z + Math.sqrt(q) * Math.min(rx, rh) * squash, m, g, d); } }
// A hooked spike of bone from (x,h), pointing at angle g, bent by `bend` towards the end.
function spike(x, h, len, r, g, bend, z, grp, m = id.bone) { const p = []; for (let i = 0; i <= 5; i++) { const t = i / 5, a = g + bend * t; p.push([x, h, Math.max(0.55, r * (1 - t * 0.85))]); x += Math.cos(a) * len / 5; h += Math.sin(a) * len / 5; } tube(p, m, grp, z, (u, v, t) => [0, m, t < 0.16 ? -0.24 : 0]); }

const curve = (pts, n = 8) => {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) { const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[i + 1], s = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const t = j / n, f = k => 0.5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t ** 3); out.push([f(0), f(1), Math.max(1, mix(q[2], r[2], t))]); } }
  out.push(pts.at(-1)); return out;
};
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

// ---- Parts ---------------------------------------------------------------------------------------
function slab(x, h, nx, nh, tall, wide, lean, kind, i, z, L) {
  const g = Math.atan2(nx, nh) + lean, ux = Math.sin(g), uh = Math.cos(g), hw = wide / 2, R = Math.ceil(tall + wide);
  for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) {
    const px = Math.round(x) + k, ph = Math.round(h) + j, dx = px - x, dh = ph - h, v = dx * ux + dh * uh, u = dx * uh - dh * ux;
    if (v < -7 || v > tall) continue;
    let half = hw, inside = hw - Math.abs(u);
    if (kind === "round") { half = v > tall - hw ? Math.sqrt(Math.max(0, hw * hw - (v - tall + hw) ** 2)) : hw; inside = Math.min(half - Math.abs(u), tall - v); }
    else if (kind === "gable") { half = v > tall - hw ? tall - v : hw; inside = (half - Math.abs(u)) * 0.75; }
    else if (kind === "cross") { const arm = v > tall * 0.52 && v < tall * 0.52 + 4.4; half = arm ? hw : 2.1; inside = Math.min(half - Math.abs(u), tall - v); }
    else if (kind === "broken") { const top = tall - 5 - 5 * hash(Math.round(u + 20) >> 1, i) + u * 0.5; if (v > top) continue; inside = Math.min(hw - Math.abs(u), top - v); }
    if (Math.abs(u) > half) continue;
    // Bevelled at the edge; a sunk panel with a ring or a line of worn letters; cracks from the rim.
    let zz = Math.min(2.6, inside * 1.3), d = 0; const w = hw * 0.62, face = tall > 11 && kind !== "cross" && kind !== "broken";
    if (face && inside > 2.4) { const c = tall - hw - 0.4; if ((Math.abs(u) < 0.55 && Math.abs(v - c) < hw * 0.52) || (Math.abs(v - c - 1.2) < 0.55 && Math.abs(u) < hw * 0.34)) d = -0.36; if (Math.abs(u) < w && (Math.abs(v - tall * 0.30) < 0.55 || Math.abs(v - tall * 0.12) < 0.55) && hash(Math.round(u + 30), i) > 0.2) d = -0.3; }
    const cr = Math.sin(v * 0.55 + i * 2.1) * 1.7 + (i % 3 - 1) * 1.6; if (tall > 8 && Math.abs(u - cr) < 0.55 && v > tall * (0.35 + 0.3 * hash(i, 3))) d = -0.4;
    d += (noise(px * 0.45 + i * 9, ph * 0.45) - 0.5) * 0.2;
    const green = L.moss && noise(px * 0.28, ph * 0.28 + i) > 0.5 + clamp(v / tall) * 0.5;
    lay(px + OX, ph + OH, z + zz, green ? id.moss : id.stone, 20 + i, d);
  }
}
function deadHead(x, h, r, f, z, g) {   // a small human skull, face to the front
  ball(x, h, r, r * 0.95, id.bone, g, z, 0, 0.8); ball(x + f * r * 0.4, h - r * 0.75, r * 0.55, r * 0.5, id.bone, g, z - 0.5, -0.08);
  for (const [dx, dh] of [[0.05, 0], [0.62, 0]]) for (let k = 0; k < 4; k++) lay(Math.round(x + f * r * dx) + (k & 1) + OX, Math.round(h + r * dh) - (k >> 1) + OH, z + 40, 200, g);
}
function lids(at, L, tail) {
  const n = tail ? 6 : L.lids === "row" ? 13 : 10;
  for (let i = 0; i < n; i++) {
    const t = tail ? 0.1 + i * 0.13 : 0.16 + i * (0.8 / n) + (hash(i, 8) - 0.5) * 0.015, [q, m] = at(t), r = q[2], big = tail ? 0.35 : clamp(Math.sin(clamp((t - 0.02) / 0.96) * Math.PI * 0.72) ** 1.7);
    const x = q[0] + m[0] * r * 0.84, h = q[1] + m[1] * r * 0.84, lean = (hash(i, 5) - 0.5) * 0.4, tall = 4 + big * 17 + hash(i, 6) * 3, wide = 6 + big * 9;
    if (L.lids === "row") slab(x, h, m[0], m[1], tall, wide, lean * 0.7 - 0.05, i === 8 ? "broken" : "round", i, -14 + (i % 2) * 3, L);
    else if (L.lids === "graves") slab(x, h, m[0], m[1], 2 + tall * (0.85 + 0.45 * hash(i, 9)), wide * (i % 4 === 3 ? 1.15 : 0.9), lean * 1.1, ["round", "gable", "broken", "cross"][i % 4], i, -14 + (i % 2) * 3, L);
    else if (L.lids === "sunk") slab(x, h, m[0], m[1], tall * 0.62, wide * 0.85, lean * 2.2, i % 3 === 2 ? "broken" : "round", i, -14 + (i % 2) * 3, L);
    else if (i % 3 === 1 || tail) slab(x, h, m[0], m[1], tall * 0.95, wide * 0.85, lean, i === 7 ? "broken" : "round", i, -15, L);
    else { const s = 2.6 + big * 3.4; deadHead(x + m[0] * s * 0.7, h + m[1] * s * 0.7, s, 1, -12, 20 + i); if (big > 0.6) deadHead(x + m[0] * s * 0.2 - 6, h + m[1] * s * 0.2, s * 0.75, 1, -10, 35 + i); }
  }
}
function arm(sh, hand, near, L, wide) {
  const g = near ? 60 : 3, z = near ? 24 : -26, d = near ? 0 : -0.3, dx = hand[0] - sh[0], dh = hand[1] - sh[1], l = Math.hypot(dx, dh) || 1, out = Math.max(4, 15 - l * 0.12);
  const el = [sh[0] - clamp((34 - l) / 20) * 11 + dx * 0.46 - Math.abs(dh) / l * out * 0.55, Math.max(hand[1] + 9, sh[1] + dh * 0.5 + Math.abs(dx) / l * out * 0.9)], wr = [hand[0] - 5, hand[1] + 4.5];
  const skin = (u, v, t, r) => { const w = Math.abs(((u / 5.5) % 1) - 0.5) < 0.11 && v < 0.25 && hash(Math.floor(u / 5.5), 3) > 0.35; const p = L.plates && v > 0.1 && Math.abs(((u / 6) % 1) - 0.5) > 0.38; return [w || p ? -1.6 : 0, null, d + (w ? -0.14 : 0) + (noise(u * 0.5, v * 4) - 0.5) * 0.16]; };
  if (l < 34) wide *= 0.86;
  tube(curve([[sh[0], sh[1], 11.5 * wide], [mix(sh[0], el[0], 0.5), mix(sh[1], el[1], 0.5) + 1, 11 * wide], [el[0], el[1], 7.6 * wide], [mix(el[0], wr[0], 0.4), mix(el[1], wr[1], 0.4) + 0.5, 8 * wide], [wr[0], wr[1], 5 * wide]], 5), id.hide, g, z, skin, 0.9);
  ball(sh[0] - 1, sh[1] + 1, 11.5 * wide, 11 * wide, id.hide, g, z + 1, d, 0.5);
  ball(hand[0] - 2, hand[1] + 3, 7, 3.9, id.hide, g, z + 3, d);
  for (let i = 0; i < 4; i++) { const x = hand[0] - 5 + i * 4; tube([[x - 1, hand[1] + 3.4, 2.5], [x + 2.5, hand[1] + 1.6, 2]], id.hide, g + 1 + i, z + 5 + i, (u, v, t) => [0, null, d]); spike(x + 3, hand[1] + 1.4, 6.5, 1.7, -0.25, -0.75, z + 6 + i, g + 1 + i); if (!near) for (let k = 0; k < 9; k++) { const n = (Math.round(hand[1]) + OH - 2 + (k % 3)) * W + Math.round(x + 3 + k) + OX; if (M[n] === id.bone) D[n] = -0.28; } }
}
// The head, looking along g from its hinge at (x, h).
const HEADS = {
  blunt: { len: 32, back: 15, high: u => 15.5 * (1 - 0.30 * clamp(u) ** 1.6) , jaw: 10.5, eye: [6.5, 8.6, 3.4], snout: 0.72 },
  skull: { len: 33, back: 14, high: u => 16.5 * (1 - 0.42 * clamp(u) ** 1.1), jaw: 8, eye: [6, 8.4, 4.6], snout: 0.6 },
  long: { len: 39, back: 15, high: u => 14.5 * (1 - 0.52 * clamp(u * 1.5) ** 0.9) + 2.4 * clamp((u - 0.8) / 0.2), jaw: 8.5, eye: [3.5, 9.6, 2.8], snout: 0.45 },
  toad: { len: 28, back: 20, high: u => 16 * (1 - 0.34 * clamp(u) ** 1.5), jaw: 15.5, eye: [3, 12.5, 2.8], snout: 0.85 },
};
function head(x, h, g, gape, L) {
  const B = HEADS[L.head], big = 1.2, S = { ...B, len: B.len * big, back: B.back * big, high: u => B.high(u) * big, jaw: B.jaw * big, eye: B.eye.map(v => v * (big + 0.05)) };
  const up = g + gape * 0.46, low = g - gape * 0.60, open = gape > 0.04, z = 14, bony = L.head === "skull", main = bony ? id.bone : id.hide;
  const local = (r, u0, u1, v0, v1, f) => { const c = Math.cos(r), s = Math.sin(r), R = Math.max(-u0, u1, -v0, v1) + 3; for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) { const px = Math.round(x) + Math.round(k), ph = Math.round(h) + Math.round(j), dx = px - x, dh = ph - h, u = dx * c + dh * s, v = -dx * s + dh * c; if (u >= u0 && u <= u1 && v >= v0 && v <= v1) { const q = f(u, v, px, ph); if (q) lay(px + OX, ph + OH, q[0], q[1], q[2], q[3] ?? 0); } } };
  const at = (r, u, v) => [x + u * Math.cos(r) - v * Math.sin(r), h + u * Math.sin(r) + v * Math.cos(r)];
  const nose = u => Math.sqrt(clamp(1 - clamp((u - S.len * S.snout) / (S.len * (1 - S.snout))) ** 2.4)), nape = u => Math.sqrt(clamp(1 - clamp(-u / S.back) ** 2.2));
  const top = u => S.high(u / S.len) * nose(u) * nape(u) + (Math.abs(u - S.eye[0]) < 7 ? 1.8 * Math.cos((u - S.eye[0]) / 7 * Math.PI / 2) : 0);
  const lip = u => (u < 3 ? (3 - u) * -0.22 : 0.9 * Math.sin(u * 0.36)) - (L.head === "toad" ? 0.05 * u : 0) - (L.head === "long" && u > S.len - 7 ? 1.6 : 0);
  // Inside: black, the gums, a thick tongue.
  if (open) {
    for (let r = low; r <= up; r += 0.018) for (let d = 0; d < S.len - 5; d += 0.6) { const px = Math.round(x + d * Math.cos(r)), ph = Math.round(h + d * Math.sin(r)), deep = d < 9 + 3 * Math.sin(r * 14); lay(px + OX, ph + OH, 2, deep ? id.gum : 201, 40, deep ? (Math.sin(r * 26) > 0.2 ? 0.05 : -0.28) - 0.1 : 0); }
    const p = [0.15, 0.4, 0.65, 0.86].map((t, i) => { const q = at(low, S.len * t - 1, 2.6 + Math.sin(t * 3.2) * (2 + gape * 2.5)); return [q[0], q[1], [3.4, 3.8, 3.4, 2][i]]; }); tube(p, id.gum, 41, 2, (u, v) => [0, null, Math.abs(v) < 0.14 ? -0.18 : 0.08]);
    if (L.ember) for (let i = 0; i < 26; i++) { const q = at(mix(low, up, 0.2 + 0.6 * hash(i, 1)), 2 + 9 * hash(i, 2), 0); lay(Math.round(q[0]) + OX, Math.round(q[1]) + OH, 5.4, id.glow, 42, 0.1 - 0.05 * i / 9); ball(q[0], q[1], 2.2, 2, id.glow, 42, 3.6); }
  }
  // Teeth: the far row dark behind, the near row over the lip.
  const teeth = (near) => {
    const kinds = { fang: [[8, 5.5], [12.5, 7], [17, 6], [21.5, 8], [26, 6.5], [30, 9]], croc: [[6, 4], [10, 5], [14, 6], [18, 4.5], [22, 6], [26, 5], [30, 5.5], [35, 7.5]], needle: Array.from({ length: 10 }, (_, i) => [4 + i * 2.65, 4 + 3.4 * hash(i, 4)]) }[L.teeth];
    kinds.forEach(([u0, len0], i) => {
      const u = u0 * big, len = len0 * big;
      const r = L.teeth === "needle" ? 1.3 : L.teeth === "croc" ? 1.85 : 2.4, o = near ? 0 : 2.2, zz = near ? z + 9 : 5, gg = near ? 62 : 43, short = near ? 1 : 0.8;
      if (open || (i % 2 === 1 && near)) { const q = at(up, u + o, lip(u) + 0.8); spike(q[0], q[1], (open ? len : Math.min(4.5, len * 0.6)) * short, r, up - Math.PI / 2 - 0.12, -0.35, zz, gg); }
      if (open || (i % 3 === 0 && near && L.teeth !== "needle")) { const q = at(low, u + 1.8 + o, open ? 0.6 : -0.2); spike(q[0], q[1], (open ? len * 0.86 : 3.4) * short, r, low + Math.PI / 2 + 0.05, 0.3, zz - 1, gg + 4); }
    });
    if (!near) for (let n = 0; n < W * H; n++) if (G[n] === 43 || G[n] === 47) D[n] = -0.3;
  };
  if (open) teeth(false);
  // The jaw: deep at the hinge, folds under it.
  local(low, -S.back, S.len, -S.jaw - 8, 3, (u, v, px, ph) => {
    const k = (u + S.back * 0.7) / (S.len + S.back * 0.7 - 1.5), sag = (L.head === "toad" ? 5 * Math.exp(-(((u - 4) / 11) ** 2)) : 0), bot = -(S.jaw * (1 - 0.34 * clamp(k)) + sag) * Math.sqrt(clamp(1 - Math.abs(k * 2 - 1) ** 3.4)), t0 = open ? 0.6 : lip(u); if (v < bot || v > t0 || bot > -0.5) return null;
    const c = (t0 + bot) / 2, q = clamp(1 - ((v - c) / ((t0 - bot) / 2)) ** 2), fold = L.head === "toad" && v < -5 ? Math.abs((((v + u * 0.12) / 3.6) % 1) + 0.5) < 0.16 : Math.abs(v - bot * 0.58) < 0.6 && u < 16;
    const lipd = v > t0 - 1.5 ? 0.12 : 0; return [z - 1 + Math.sqrt(q) * 8 - (fold ? 1.4 : 0), bony ? id.bone : v < bot * 0.55 ? id.belly : main, 50, lipd - (fold ? 0.2 : 0) + (noise(px * 0.4, ph * 0.4) - 0.5) * 0.12 - 0.04];
  });
  // The skull.
  local(up, -S.back, S.len, -6, 25, (u, v, px, ph) => {
    const t0 = top(u), b = lip(u) - (u < 0 ? 2 : 0); if (v > t0 || v < b) return null;
    const c = b + (t0 - b) * 0.36, q = clamp(1 - ((v - c) / (v > c ? t0 - c : (c - b) * 1.5)) ** 2); let zz = z + Math.sqrt(q) * 11, d = (noise(px * 0.38, ph * 0.38 + 5) - 0.5) * 0.14, m = main;
    // A heavy brow over a hollow eye, a cheek, a nostril, a furrow along the snout.
    const [eu, ev, er] = S.eye, e = Math.hypot((u - eu) / 1.15, v - ev);
    if (e < er) return [z + 16, 201, 52]; if (e < er + 1.5) { d += v > ev + 0.5 ? 0.3 : -0.24; zz += v > ev ? 1.5 : 0; }
    const nu = S.len - 4.5, nv = t0 - 3.4; if (Math.hypot((u - nu) / 1.6, v - nv) < 1) return [z + 16, 201, 52];
    if (Math.abs(v - (3.4 + 0.8 * Math.sin(u * 0.3))) < 0.6 && u > 3 && u < S.len - 4) { zz -= 1; d -= 0.16; }
    if (v < b + 1.4) d += 0.08;
    if (bony) { const crack = Math.abs(u - 15 - Math.sin(v * 0.9) * 1.6) < 0.5 && v > 4; if (crack || (Math.hypot((u - 17) / 4, (v - 5.4) / 1.5) < 1)) { d -= 0.42; zz -= 1.5; } if (u < -4) m = id.hide; }
    if (L.plates && v > 5.4 && (Math.abs(((u + (v > 9 ? 3 : 0)) % 6)) < 0.8 || Math.abs(v - 9) < 0.5)) { d -= 0.24; zz -= 1; }
    if (L.moss && noise(px * 0.3, ph * 0.3) > 0.66 && v > t0 - 6) m = id.moss;
    if (L.head === "toad") { const w = noise(px * 0.62, ph * 0.62 + 20); if (w > 0.74) { zz += 1.2; d += 0.12; } }
    return [zz, m, 51, d];
  });
  teeth(true);
  if (!open) for (let u = -5; u <= S.len - 1; u += 0.5) { const q = at(g, u, lip(u)); lay(Math.round(q[0]) + OX, Math.round(q[1]) + OH, z + 9.4, 201, 63); }
}
function collar(at, L, p) {
  // Wax, run down in ropes from a band about his neck.
  const [q, m] = at(0.955), [b] = at(0.88), r = q[2], a0 = [q[0] + m[0] * (r + 1), q[1] + m[1] * (r + 1)], a1 = [mix(b[0], q[0], 0.9) - m[0] * r * 0.96 + 2, q[1] - m[1] * r * 0.96], n = 15, rope = [], full = L.lids === "sunk" ? 0.6 : 1;
  for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * Math.PI); rope.push([mix(a0[0], a1[0], t) + s * 3.5 + (hash(i, 31) - 0.5) * 1.4, mix(a0[1], a1[1], t) - s * 5, 1.5 + s * 1.3 + hash(i, 33) * 0.9]); }
  tube(rope, id.wax, 70, 46, (u, v, t) => [0, null, (noise(u * 0.5, v * 2) - 0.5) * 0.3 + (Math.abs(v + 0.1) < 0.2 ? -0.16 : 0)]);
  for (let i = 1; i <= n; i++) { const t = i / n, [x, h] = rope[i], len = (6 + 17 * hash(i, 12) ** 1.4) * (0.45 + 0.55 * t) * full, f = Math.max(1, h - len); tube([[x, h, 1.7], [x + 0.3, mix(h, f, 0.6), 1.15], [x + 0.3, f, 1.6]], id.wax, 70, 45 + (i % 3), (u, v, k) => [0, null, k > 0.86 ? 0.1 : -0.06 - (i % 3 === 0 ? 0.12 : 0)]); }
}
export function sculpt(p, look = "a", { tail = false, tick = 0 } = {}) {
  const L = LOOKS[look]; grid.fill(0); Z.fill(-99); M.fill(255); G.fill(0); D.fill(0);
  const fat = tail ? 1 : L.fat, last = p.spine.length - 1, pts = curve(p.spine.map((s, i) => [s[0], s[1], s[2] * (i === 0 || i === last ? 1 : fat)])), n = pts.length - 1;
  const normal = i => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = t => { const i = Math.round(clamp(t) * n); return [pts[i], normal(i)]; };
  if (!tail && p.far) { const [[x, h]] = at(0.85); arm([x + 7, h - 4], p.far, false, L, 1); }
  lids(at, L, tail);
  // The body: hide over the back, ringed and paler below, folded at the neck.
  const cage = L.lids === "skulls";
  tube(pts, id.hide, 10, 0, (u, v, t, r) => {
    let z = 0, m = id.hide, w = v * r, d = (noise(u * 0.16, w * 0.16 + 40) - 0.5) * 0.30 + (noise(u * 0.42, w * 0.42 + 9) - 0.5) * 0.16;
    if (v < -0.28) { m = id.belly; const k = ((u + v * v * 5) / 6.2) % 1; if (k < 0.2) { z = -2; d = -0.24; } else d = d * 0.3 + (k > 0.72 ? -0.04 : 0.06); }
    else if (t > 0.86 && !tail) { const k = ((u - v * 3) / 5) % 1; if (k < 0.2) { z = -1.6; d -= 0.2; } }
    else if (L.plates) { const row = Math.floor((v + 0.28) / 0.32), k = (u / 7.5 + row * 0.5) % 1, e = ((v + 0.28) / 0.32) % 1; if (k < 0.13 || e < 0.13) { z = -2; d -= 0.24; } else z = 0.8 * k; if (L.moss && noise(u * 0.16, v * 3 + 4) > 0.62) m = id.moss; }
    else if (r > 9) { const i = Math.floor(u / 6), j = Math.floor(w / 6), cu = u / 6 - i - 0.3 - 0.4 * hash(i, j), cv = w / 6 - j - 0.3 - 0.4 * hash(j, i), q = cu * cu + cv * cv; if (hash(i, j, 2) > 0.45 && q < 0.075) { z = 1.2; d += q < 0.02 ? 0.14 : 0.05; } else if (hash(i, j, 2) > 0.45 && q < 0.13 && cv < 0) d -= 0.12; }
    if (L.ember && !tail && t > 0.42 && t < 0.86 && v < 0.12 && v > -0.86) { let k = 9; for (const [a, b, s] of [[0.49, -0.30, 3.6], [0.58, -0.52, 5], [0.63, -0.12, 4], [0.72, -0.40, 5.6], [0.80, -0.10, 3.4]]) k = Math.min(k, Math.hypot((t - a) * 140, (v - b) * r) / s); k += (noise(u * 0.5, w * 0.5) - 0.5) * 0.3 - 0.05 * Math.sin(tick * 0.05 + t * 20); if (k < 1.05) return [0, id.glow, k < 0.45 ? 0.28 : k < 0.75 ? 0.05 : -0.24]; if (k < 1.5) return [0, id.glow, -0.5]; if (k < 2.4) d += 0.14; }
    return [z, m, d];
  }, 0.95);
  // Ribs come through beside the lids, hooked down and back; on the Reliquary they cage him.
  if (L.ribs) for (let i = 0, c = tail ? 7 : cage ? 12 : 16; i < c; i++) {
    const t = tail ? 0.08 + i * 0.12 : 0.17 + i * (0.68 / c), [q, m] = at(t), r = q[2], len = r * (cage ? 1.55 : 0.62 + 0.18 * hash(i, 4)) + 2, b = cage ? 0.86 : 0.8;
    if (cage) { const w = []; for (let j = 0; j <= 8; j++) { const k = j / 8, v = mix(b, b - len / r, k), bow = Math.sin(k * Math.PI) * r * 0.34; w.push([q[0] + m[0] * r * v - m[1] * -bow, q[1] + m[1] * r * v - m[0] * bow * 0.2, mix(1.9, 0.9, k) * (r > 12 ? 1 : 0.7)]); } tube(w, id.bone, 80 + i, 11 + r * 0.55, (u, v, k) => [0, null, k > 0.8 ? -0.14 : 0]); }
    else spike(q[0] + m[0] * r * b, q[1] + m[1] * r * b, len, r > 12 ? 2 : 1.4, Math.atan2(-m[1], -m[0]) + 0.75, -0.95, 9 + r * 0.45, 80 + i);
  }
  if (cage) for (let i = 0; i <= 22; i++) { const [q, m] = at(0.12 + i * 0.036); ball(q[0] + m[0] * q[2] * 0.84, q[1] + m[1] * q[2] * 0.84, 2.4, 2.1, id.bone, 100 + (i % 2), 10 + q[2] * 0.5, i % 2 ? 0 : -0.1); }
  if (!tail) {
    const [[x, h, r]] = at(0.83), neck = at(1)[0];
    // The neck is as thick as the head it carries.
    tube([[neck[0], neck[1], neck[2] * L.fat], [mix(neck[0], p.head[0], 0.8), mix(neck[1], p.head[1] + 2, 0.8), 13 * Math.min(1.1, L.fat)]], id.hide, 10, 1, (u, v) => { const k = (u - v * 3) / 4.6 % 1; return [Math.abs(k) < 0.22 ? -1.6 : 0, v < -0.3 ? id.belly : id.hide, Math.abs(k) < 0.22 ? -0.2 : 0]; }, 0.95);
    head(p.head[0], p.head[1], p.aim, p.gape, L);
    if (p.near) arm([x + 1, h - r * 0.38], p.near, true, L, L.head === "toad" ? 1.12 : 1);
    collar(at, L, p);
    if (L.moss) for (let i = 0; i < 9; i++) { const [q, m] = at(0.3 + i * 0.066), x0 = q[0] - m[0] * -q[2] * 0.35, h0 = q[1] + q[2] * (0.1 + 0.5 * hash(i, 2)), len = 7 + 12 * hash(i, 7); tube([[x0, h0, 1.3], [x0 + Math.sin(tick * 0.04 + i) * 1.2, h0 - len * 0.6, 1], [x0 + Math.sin(tick * 0.04 + i + 0.8) * 2, Math.max(1, h0 - len), 0.7]], id.moss, 90 + i, 22 + q[2] * 0.4); }
  }
  shade(tail);
}
function shade() {
  const LX = 0.34, LH = 0.80, LZ = 0.50, K = 1.0;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const n = j * W + i, m = M[n]; if (m === 255) continue; if (m > 60) { grid[n] = 1; continue; }
    const z = Z[n], g = G[n], near = q => M[q] !== 255 && M[q] < 60 && Math.abs(Z[q] - z) < 6 && (G[q] === g || Math.abs(Z[q] - z) < 1.2);
    const l = near(n - 1), r = near(n + 1), b = near(n - W), t = near(n + W);
    const gx = l && r ? (Z[n + 1] - Z[n - 1]) / 2 : r ? Z[n + 1] - z : l ? z - Z[n - 1] : 0, gh = b && t ? (Z[n + W] - Z[n - W]) / 2 : t ? Z[n + W] - z : b ? z - Z[n - W] : 0;
    let s = (-gx * LX - gh * LH + K * LZ) / Math.sqrt(gx * gx + gh * gh + K * K);
    // Ink where something nearer lies over it; shade cast by what stands above.
    let ink = false; for (const q of [n - 1, n + 1, n - W, n + W]) if (!(m <= id.belly && M[q] === id.hide && G[q] === 60 && Z[q] - z < 13 && q !== n + W) && M[q] !== 255 && M[q] !== id.moss && M[q] !== id.wax && G[q] !== g && Z[q] - z > 2.2) ink = true;
    if (ink && m !== id.bone && m !== id.wax) { grid[n] = 1; continue; }
    for (const [q, w] of [[n + W * 2 + 1, 0.16], [n + W * 4 + 2 < W * H ? n + W * 4 + 2 : n, 0.12]]) if (M[q] !== 255 && Z[q] - z > 4 && G[q] !== g) s -= w;
    const edge = (M[n + W] === 255 ? 0.2 : 0);
    s = 0.15 + s * 0.78 + D[n] + edge; if (m === id.glow) s = 0.55 + D[n];
    grid[n] = 2 + m * TONES + Math.max(0, Math.min(TONES - 1, Math.floor(clamp(s, 0, 0.999) * TONES)));
  }
}
