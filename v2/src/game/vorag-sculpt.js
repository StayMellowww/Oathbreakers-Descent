// Vorag's body, sculpted (4.10d, look A, the owner's pick): every part lays down a height as well as a
// material, so one light from above and ahead shades all of him in a few clean tones, with ink where one part
// stands over another. Hide with folds and warts, a pale ringed belly, a crest of tomb lids and stone crosses,
// hooked ribs beside it, fangs, claws, and wax run down in ropes from a band about his neck.
// Heights are px above the floor, x px ahead of his origin; vorag-art.js poses him and lays the grid down.
import { hash } from "./materials.js";

export const W = 400, H = 150, OX = 190, OH = 30;
export let grid = new Uint8Array(W * H);
const Z = new Float32Array(W * H), M = new Uint8Array(W * H), G = new Uint8Array(W * H), D = new Float32Array(W * H);
const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t)), mix = (a, b, t) => a + (b - a) * t;

// ---- Tones ---------------------------------------------------------------------------------------
// Six materials, seven tones each, dark to light. In the grid: 0 nothing, 1 ink, then 2 + material * 7 + tone.
const TONES = 7, HIDE = 0, BELLY = 1, STONE = 2, BONE = 3, WAX = 4, GUM = 5, INK = 200, NONE = 255;
const ramp = (a, b, c) => Array.from({ length: TONES }, (_, i) => { const t = i / (TONES - 1); return a.map((v, k) => (t < 0.5 ? mix(v, b[k], t * 2) : mix(b[k], c[k], t * 2 - 1))); });
const RAMPS = [
  ramp([0.07, 0.05, 0.08], [0.275, 0.215, 0.275], [0.68, 0.58, 0.62]), ramp([0.07, 0.045, 0.07], [0.29, 0.21, 0.255], [0.60, 0.48, 0.50]),
  ramp([0.09, 0.09, 0.14], [0.33, 0.33, 0.43], [0.76, 0.76, 0.88]), ramp([0.20, 0.13, 0.13], [0.66, 0.55, 0.40], [1.0, 0.94, 0.78]),
  ramp([0.20, 0.11, 0.06], [0.66, 0.46, 0.15], [1.0, 0.87, 0.45]), ramp([0.06, 0.015, 0.06], [0.26, 0.10, 0.23], [0.55, 0.29, 0.45])];
export const PALETTE = [null, [0.028, 0.02, 0.045], ...RAMPS.flat()];
export const GLOW = [0, 0, ...RAMPS.flatMap((r, m) => r.map((_, i) => (m === BONE || m === WAX ? 0.03 * i : i > 4 ? 0.05 * (i - 4) : 0.03)))];

// Soft noise from a small table: the hide asks for it at every pixel.
const N = 64, table = Float32Array.from({ length: N * N }, (_, i) => hash((i % N) * 31 + 7, Math.floor(i / N) * 57 + 3, i % 13));
const grain = (x, y) => table[(Math.floor(y) & (N - 1)) * N + (Math.floor(x) & (N - 1))];
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = i & (N - 1), b = (i + 1) & (N - 1), c = (j & (N - 1)) * N, d = ((j + 1) & (N - 1)) * N, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v);
  const s = table[c + a], t = table[d + a]; return (s + (table[c + b] - s) * p) * (1 - q) + (t + (table[d + b] - t) * p) * q;
};

// ---- Laying it on --------------------------------------------------------------------------------
let x0 = W, x1 = 0, y0 = H, y1 = 0;   // what has been touched, so only that is cleared and shaded
const lay = (px, ph, z, m, g, d = 0) => {
  px += OX; ph += OH; if (px < 1 || ph < 1 || px >= W - 1 || ph >= H - 1) return;
  const n = ph * W + px; if (z <= Z[n]) return;
  Z[n] = z; M[n] = m; G[n] = g; D[n] = d; if (px < x0) x0 = px; if (px > x1) x1 = px; if (ph < y0) y0 = ph; if (ph > y1) y1 = ph;
};
const over = (px, ph, z) => { px += OX; ph += OH; return px > 0 && ph > 0 && px < W - 1 && ph < H - 1 && z > Z[ph * W + px]; };
// A tube along points [x, h, radius], `z` nearer to us. skin(u, v, t, r, out) may cut it: u px along it, v from
// -1 (under) to 1 (over), t its share of the length; out = [height, material, tone].
const out = [0, 0, 0];
function tube(pts, m, g, z, skin = null, squash = 1, tone = 0) {
  let run = 0, all = 0; for (let i = 0; i + 1 < pts.length; i++) all += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ah, ar] = pts[i], [bx, bh, br] = pts[i + 1], dx = bx - ax, dh = bh - ah, l2 = dx * dx + dh * dh || 1e-6, l = Math.sqrt(l2), R = Math.max(ar, br);
    const lo = Math.max(1 - OX, Math.ceil(Math.min(ax, bx) - R)), hi = Math.min(W - 2 - OX, Math.floor(Math.max(ax, bx) + R)), low = Math.max(1 - OH, Math.ceil(Math.min(ah, bh) - R)), high = Math.min(H - 2 - OH, Math.floor(Math.max(ah, bh) + R));
    // Within a long tube each stretch keeps to its own part, and a little over for the bends.
    const from = skin && i > 0 ? -2.5 / l : -99, to = skin && i + 2 < pts.length ? 1 + 2.5 / l : 99;
    for (let ph = low; ph <= high; ph++) for (let px = lo, raw = ((lo - ax) * dx + (ph - ah) * dh) / l2; px <= hi; px++, raw += dx / l2) {
      if (raw < from || raw > to) continue;
      const t = raw < 0 ? 0 : raw > 1 ? 1 : raw, qx = px - ax - dx * t, qh = ph - ah - dh * t, r = ar + (br - ar) * t, d2 = qx * qx + qh * qh;
      if (d2 > r * r) continue;
      // Past its own ends a stretch gives way to its neighbour, or the marks on the hide would smear.
      const zz = z + Math.sqrt(r * r - d2) * squash - (skin && r > 6 && (raw < -0.02 || raw > 1.02) ? 1.5 : 0);
      if (!over(px, ph, zz + 1.3)) continue;
      if (!skin) { lay(px, ph, zz, m, g, tone); continue; }
      out[0] = 0; out[1] = m; out[2] = tone; skin(run + t * l, (qh * dx - qx * dh) / l / r, (run + t * l) / all, r, out); lay(px, ph, zz + out[0], out[1], g, out[2]);
    }
    run += l;
  }
}
function ball(x, h, rx, rh, m, g, z, d = 0, squash = 0.7) {
  x = Math.round(x); h = Math.round(h); const s = Math.min(rx, rh) * squash;
  for (let j = -Math.ceil(rh); j <= rh; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const q = 1 - (i / rx) ** 2 - (j / rh) ** 2; if (q > 0) lay(x + i, h + j, z + Math.sqrt(q) * s, m, g, d); }
}
// A hooked spike of bone from (x, h) along angle g, bending as it goes; dark at the root.
const root = (u, v, t, r, o) => { if (t < 0.16) o[2] -= 0.24; };
function spike(x, h, len, r, g, bend, z, grp, tone = 0) {
  const p = []; for (let i = 0; i <= 4; i++) { const t = i / 4, a = g + bend * t; p.push([x, h, Math.max(0.55, r * (1 - t * 0.85))]); x += Math.cos(a) * len / 4; h += Math.sin(a) * len / 4; }
  tube(p, BONE, grp, z, root, 1, tone);
}
const curve = (pts, n) => {
  const o = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[i + 1], s = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const t = j / n, f = k => 0.5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t ** 3); o.push([f(0), f(1), Math.max(1, mix(q[2], r[2], t))]); }
  }
  o.push(pts.at(-1)); return o;
};

// ---- The crest -----------------------------------------------------------------------------------
// From the tail to the nape: round lids, one broken off, and three stone crosses standing over them, one short
// of an arm. The lids beside a cross are low, so it shows against the dark. [kind, lean, size]
const CREST = [["lid", 0.1, 1], ["lid", -0.12, 1], ["lid", 0.08, 1], ["cross", 0.10, 1.45], ["lid", 0.02, 0.85], ["lid", -0.08, 1], ["broken", 0.05, 1], ["lid", 0.08, 0.86], ["cross", 0, 1.3], ["lid", -0.06, 0.86], ["lid", 0.06, 0.8], ["maimed", -0.04, 1.35], ["lid", 0.04, 0.7]], STAY = [1, 4, 8, 10, 12];
const TAILS = [["lid", 0.1, 1.1], ["lid", 0, 0.9], ["cross", 0.05, 1.55], ["lid", -0.1, 0.9]];
function stone(x, h, nx, nh, tall, wide, [kind, lean], i, z) {
  const g = Math.atan2(nx, nh) + lean, ux = Math.sin(g), uh = Math.cos(g), cross = kind === "cross" || kind === "maimed", hw = wide / 2, ex = Math.abs(uh) * (hw + 2), eh = Math.abs(ux) * (hw + 2);
  const stem = Math.max(1.4, wide * 0.155), beam = Math.max(1.3, wide * 0.14), cx = Math.round(x), ch = Math.round(h), mid = tall * 0.68, arm = Math.max(3.6, hw * 0.98);
  for (let j = Math.floor(Math.min(-7 * uh, tall * uh) - eh); j <= Math.max(-7 * uh, tall * uh) + eh; j++) for (let k = Math.floor(Math.min(-7 * ux, tall * ux) - ex); k <= Math.max(-7 * ux, tall * ux) + ex; k++) {
    const px = cx + k, ph = ch + j, dx = px - x, dh = ph - h, v = dx * ux + dh * uh, u = dx * uh - dh * ux;
    if (v < -7 || v > tall) continue;
    let inside, d = (noise(u * 0.45 + i * 9, v * 0.45) - 0.5) * 0.2;
    if (cross) {
      // Stem and beam, both a little wider at their ends; a boss where they meet.
      const s = stem + 0.9 * clamp((v - tall + 4) / 4) + 0.8 * clamp((4 - v) / 6), b = beam + 0.8 * clamp((Math.abs(u) - arm + 3) / 3), end = kind === "maimed" && u > 0 ? stem + 1.6 : arm;
      inside = Math.max(Math.min(s - Math.abs(u), tall - v), Math.min(b - Math.abs(v - mid), end - Math.abs(u)));
      if (tall > 14 && Math.hypot(u, v - mid) < 1.1) d -= 0.34;
    } else {
      const top = kind === "broken" ? tall - 5 - 5 * hash(Math.round(u + 20) >> 1, i) + u * 0.5 : tall, half = kind !== "broken" && v > tall - hw ? Math.sqrt(Math.max(0, hw * hw - (v - tall + hw) ** 2)) : hw;
      inside = Math.min(half - Math.abs(u), top - v);
      // Two worn lines of a name, and a mark over them.
      const c = tall - hw - 0.4;
      if (kind === "lid" && tall > 11 && inside > 2.2) { if (Math.hypot(u, v - c) < hw * 0.42 && Math.hypot(u, v - c) > hw * 0.42 - 1.1 && v > c - 0.6) d = -0.32; if (Math.abs(u) < hw * 0.62 && (Math.abs(v - tall * 0.34) < 0.55 || Math.abs(v - tall * 0.14) < 0.55) && hash(Math.round(u + 30), i) > 0.2) d = -0.3; }
    }
    if (inside < 0) continue;
    const crack = Math.sin(v * 0.55 + i * 2.1) * 1.7 + (i % 3 - 1) * 1.6; if (!cross && tall > 8 && Math.abs(u - crack) < 0.55 && v > tall * (0.4 + 0.3 * hash(i, 3))) d = -0.4;
    lay(px, ph, z + Math.min(2.6, inside * 1.3), STONE, 20 + i, d);
  }
}
// On a short back (reared straight up, or turning) there is room for five: the rest sink as it shortens.
function crest(at, tail, room) {
  const set = tail ? TAILS : CREST;
  set.forEach((s, i) => {
    const t = tail ? 0.1 + i * 0.13 : 0.16 + i * 0.0625, [q, m] = at(t), r = q[2], big = tail ? 0.04 * r : Math.sin(clamp((t - 0.02) / 0.96) * Math.PI * 0.72) ** 1.7;
    const fit = tail ? 1 : STAY.includes(i) ? mix(0.62, 1, room) : room; if (fit < 0.25) return;
    stone(Math.round(q[0] + m[0] * r * 0.84), Math.round(q[1] + m[1] * r * 0.84), m[0], m[1], (4 + big * 17 + hash(i, 6) * 3) * s[2] * fit, ((tail ? 5.5 : 6) + big * 9) * mix(0.8, 1, fit), s, i, s[0] === "lid" || s[0] === "broken" ? -16 + (i % 2) * 3 : -9);
  });
}

// ---- Arms and head -------------------------------------------------------------------------------
function arm(sh, hand, near) {
  const g = near ? 60 : 3, z = near ? 24 : -26, d = near ? 0 : -0.26, dx = hand[0] - sh[0], dh = hand[1] - sh[1], l = Math.hypot(dx, dh) || 1, bend = Math.max(4, 15 - l * 0.12), w = l < 34 ? 0.86 : 1;
  const el = [sh[0] - clamp((34 - l) / 20) * 11 + dx * 0.46 - Math.abs(dh) / l * bend * 0.55, Math.max(hand[1] + 9, sh[1] + dh * 0.5 + Math.abs(dx) / l * bend * 0.9)], wr = [hand[0] - 5, hand[1] + 4.5];
  tube(curve([[sh[0], sh[1], 11.5 * w], [mix(sh[0], el[0], 0.5), mix(sh[1], el[1], 0.5) + 1, 11 * w], [el[0], el[1], 7.6 * w], [mix(el[0], wr[0], 0.4), mix(el[1], wr[1], 0.4) + 0.5, 8 * w], [wr[0], wr[1], 5 * w]], 4), HIDE, g, z, (u, v, t, r, o) => {
    const k = Math.floor(u / 5.5), fold = Math.abs(u / 5.5 - k - 0.5) < 0.11 && v < 0.25 && hash(k, 3) > 0.35 && l >= 34;
    if (fold) o[0] = -1.6; o[2] = d - (fold ? 0.14 : 0) + (noise(u * 0.4, v * r * 0.4) - 0.5) * 0.2;
  }, 0.9);
  ball(sh[0] - 1, sh[1] + 1, 11.5 * w, 11 * w, HIDE, g, z + 1, d, 0.5);
  ball(hand[0] - 2, hand[1] + 3, 7, 3.9, HIDE, g, z + 3, d);
  for (let i = 0; i < 4; i++) { const x = hand[0] - 5 + i * 4; tube([[x - 1, hand[1] + 3.4, 2.5], [x + 2.5, hand[1] + 1.6, 2]], HIDE, g + 1 + i, z + 5 + i, null, 1, d); spike(x + 3, hand[1] + 1.4, 6.5, 1.8, -0.25, -0.75, z + 6 + i, g + 1 + i, near ? 0.06 : -0.26); }
}
// The head: a deep blunt skull and a heavy jaw, hung from the hinge at (x, h), looking along g.
const LONG = 38.4, BACK = 18, JAW = 12.6, EYE = [8, 10.6, 4.1], FANGS = [[9.6, 6.6], [15, 8.4], [20.4, 7.2], [25.8, 9.6], [31.2, 7.8], [35.4, 9.6]];
const high = u => { const a = clamp((u / LONG - 0.72) / 0.28), b = clamp(-u / BACK); return 18.6 * (1 - 0.30 * clamp(u / LONG) ** 1.6) * Math.sqrt(1 - a ** 2.4) * Math.sqrt(1 - b ** 2.2) + (Math.abs(u - EYE[0]) < 8 ? 2 * Math.cos((u - EYE[0]) / 16 * Math.PI) : 0); };
const lip = u => (u < 3 ? (u - 3) * 0.22 : 0.9 * Math.sin(u * 0.36));
function head(x, h, g, gape) {
  const up = g + gape * 0.46, low = g - gape * 0.60, open = gape > 0, z = 14, at = (r, u, v) => [x + u * Math.cos(r) - v * Math.sin(r), h + u * Math.sin(r) + v * Math.cos(r)];
  const each = (r, u0, u1, v0, v1, f) => {
    const c = Math.cos(r), s = Math.sin(r), q = [at(r, u0, v0), at(r, u1, v0), at(r, u0, v1), at(r, u1, v1)], xs = q.map(p => p[0]), hs = q.map(p => p[1]);
    for (let ph = Math.floor(Math.min(...hs)); ph <= Math.max(...hs); ph++) for (let px = Math.floor(Math.min(...xs)); px <= Math.max(...xs); px++) { const dx = px - x, dh = ph - h, u = dx * c + dh * s, v = dh * c - dx * s; if (u >= u0 && u <= u1 && v >= v0 && v <= v1) f(u, v, px, ph); }
  };
  if (open) {
    // Black between the jaws, the throat ringed at the back of it, a thick tongue.
    const c = Math.cos(g), s = Math.sin(g), R = Math.ceil(LONG);
    for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) { const d = Math.hypot(k, j); if (d > LONG - 6) continue; const r = Math.atan2(j * c - k * s, k * c + j * s) + g; if (r < low || r > up) continue; const deep = d < 10 + 3 * Math.sin(r * 14); lay(Math.round(x) + k, Math.round(h) + j, 2, deep ? GUM : INK, 40, deep ? (Math.sin(r * 26) > 0.2 ? -0.05 : -0.34) : 0); }
    tube([0.15, 0.4, 0.65, 0.86].map((t, i) => { const q = at(low, LONG * t - 1, 2.6 + Math.sin(t * 3.2) * (2 + gape * 2.5)); return [q[0], q[1], [3.6, 4, 3.6, 2.2][i]]; }), GUM, 41, 2, (u, v, t, r, o) => { o[2] = Math.abs(v) < 0.14 ? -0.18 : 0.08; });
  }
  // Fangs: the far row in shadow behind, the near row out over the lip. Shut, only a few show.
  // They come out from behind the lip as the jaw opens, not all at once.
  const show = Math.min(1, gape * 2.4);
  const fangs = near => FANGS.forEach(([u, len], i) => {
    const off = near ? 0 : 2.4, zz = near ? z + 9 : 5, gg = near ? 62 : 43, k = near ? 1 : 0.8, d = near ? (open ? 0.04 : 0.14) : -0.3;
    if ((open && len * show > 1.5) || (i % 2 === 1 && near)) { const q = at(up, u + off, lip(u) + 0.8); spike(q[0], q[1], (open ? Math.max(i % 2 ? Math.min(5.4, len * 0.6) : 0, len * show) : Math.min(5.4, len * 0.6)) * k, 2.4, up - Math.PI / 2 - 0.12, -0.35, zz, gg, d); }
    if ((open && len * show > 1.5) || (i % 3 === 0 && near)) { const q = at(low, u + 2.2 + off, open ? 0.6 : -0.2); spike(q[0], q[1], (open ? Math.max(i % 3 ? 0 : 4, len * 0.86 * show) : 4) * k, 2.4, low + Math.PI / 2 + 0.05, 0.3, zz - 1, gg + 4, d); }
  });
  if (open) fangs(false);
  each(low, -BACK, LONG, -JAW - 2, 3, (u, v, px, ph) => {
    const k = (u + BACK * 0.7) / (LONG + BACK * 0.7 - 1.5), bot = -JAW * (1 - 0.34 * clamp(k)) * Math.sqrt(clamp(1 - Math.abs(k * 2 - 1) ** 3.4)), top = open ? 0.6 : lip(u); if (v < bot || v > top || bot > -0.5) return;
    const q = clamp(1 - ((v - (top + bot) / 2) / ((top - bot) / 2)) ** 2), fold = Math.abs(v - bot * 0.58) < 0.6 && u < 18;
    lay(px, ph, z - 1 + Math.sqrt(q) * 8 - (fold ? 1.4 : 0), v < bot * 0.55 ? BELLY : HIDE, 50, (v > top - 1.5 ? 0.08 : -0.04) - (fold ? 0.2 : 0) + (noise(u * 0.4, v * 0.4) - 0.5) * 0.12);
  });
  each(up, -BACK, LONG, -6, 22, (u, v, px, ph) => {
    const top = high(u), b = lip(u) - (u < 0 ? 2 : 0); if (v > top || v < b) return;
    const c = b + (top - b) * 0.36, q = clamp(1 - ((v - c) / (v > c ? top - c : (c - b) * 1.5)) ** 2); let zz = z + Math.sqrt(q) * 11, d = (noise(u * 0.38, v * 0.38 + 5) - 0.5) * 0.16;
    // An empty eye under a heavy brow, a nostril, a furrow along the snout.
    const e = Math.hypot((u - EYE[0]) / 1.15, v - EYE[1]), nose = Math.hypot((u - LONG + 5.4) / 1.6, v - top + 4);
    if (e < EYE[2] || nose < 1.1) { lay(px, ph, z + 16, INK, 52); return; }
    if (e < EYE[2] + 1.5) { d += v > EYE[1] + 0.5 ? 0.3 : -0.24; if (v > EYE[1]) zz += 1.5; }
    if (Math.abs(v - (4 + Math.sin(u * 0.3))) < 0.6 && u > 3.5 && u < LONG - 5) { zz -= 1; d -= 0.16; }
    lay(px, ph, zz, HIDE, 51, d + (v < b + 1.4 ? 0.08 : 0));
  });
  fangs(true);
  if (!open) for (let u = -5; u <= LONG - 1; u += 0.5) { const q = at(g, u, lip(u)); lay(Math.round(q[0]), Math.round(q[1]), z + 9.4, INK, 63); }
}
function collar(at) {
  const [q, m] = at(0.955), [b] = at(0.88), r = q[2], a = [q[0] + m[0] * (r + 1), q[1] + m[1] * (r + 1)], c = [mix(b[0], q[0], 0.9) - m[0] * r * 0.96 + 2, q[1] - m[1] * r * 0.96], n = 15, rope = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * Math.PI); rope.push([mix(a[0], c[0], t) + s * 3.5 + (hash(i, 31) - 0.5) * 1.4, mix(a[1], c[1], t) - s * 5, 1.5 + s * 1.3 + hash(i, 33) * 0.9]); }
  tube(rope, WAX, 70, 46, (u, v, t, r, o) => { o[2] = (noise(u * 0.5, v * 2) - 0.5) * 0.3 - (Math.abs(v + 0.1) < 0.2 ? 0.16 : 0); });
  for (let i = 1; i <= n; i++) { const t = i / n, [x, h] = rope[i], f = Math.max(1, h - (6 + 17 * hash(i, 12) ** 1.4) * (0.45 + 0.55 * t)); if (f < h) tube([[x, h, 1.7], [x + 0.3, mix(h, f, 0.6), 1.15], [x + 0.3, f, 1.6]], WAX, 70, 45 + (i % 3), (u, v, k, r, o) => { o[2] = k > 0.86 ? 0.1 : -0.06 - (i % 3 === 0 ? 0.12 : 0); }); }
}

// ---- All of him ----------------------------------------------------------------------------------
const hide = tail => (u, v, t, r, o) => {
  const w = v * r; if (!tail) u = t * 140; let d = (noise(u * 0.16, w * 0.16 + 40) - 0.5) * 0.30 + (grain(u * 0.5, w * 0.5 + 9) - 0.5) * 0.05;
  if (v < -0.28) { o[1] = BELLY; const k = (u + v * v * 5) / 6.2 % 1; if (k < 0.2) { o[0] = -2; d = -0.24; } else d = d * 0.3 + (k > 0.72 ? -0.04 : 0.06); }
  else if (t > 0.86 && !tail) { if ((u - v * 3) / 5 % 1 < 0.2) { o[0] = -1.6; d -= 0.2; } }
  else if (r > 9) {
    // Warts, each with its own small shadow.
    const i = Math.floor(u / 6), j = Math.floor(w / 6); if (hash(i, j, 2) > 0.45) { const a = u / 6 - i - 0.3 - 0.4 * hash(i, j), b = w / 6 - j - 0.3 - 0.4 * hash(j, i), q = a * a + b * b; if (q < 0.075) { o[0] = 1.2; d += q < 0.02 ? 0.14 : 0.05; } else if (q < 0.13 && b < 0) d -= 0.12; }
  }
  o[2] = d;
};
const BODY = hide(false), TAIL = hide(true), NECK = (u, v, t, r, o) => { if (v < -0.3) o[1] = BELLY; if (Math.abs((u - v * 3) / 4.6 % 1) < 0.22) { o[0] = -1.6; o[2] = -0.2; } };
// Two pictures are kept, him and his tail, each with the pose it was made from.
const kept = [{ grid, box: [W, 0, H, 0] }, { grid: new Uint8Array(W * H), box: [W, 0, H, 0] }], snap = v => v && v.map(Math.round);
export function sculpt(p, { tail = false } = {}) {
  // He moves by whole pixels, so nothing on him shivers, and a slow breath is not sculpted again every tick.
  p = { spine: p.spine.map(snap), head: snap(p.head), aim: Math.round((p.aim ?? 0) * 40) / 40, gape: Math.round((p.gape ?? 0) * 30) / 30, near: snap(p.near), far: snap(p.far) };
  const old = kept[tail ? 1 : 0], key = JSON.stringify(p);
  grid = old.grid; if (key === old.key) return; old.key = key;
  if (x1 >= x0) for (let j = y0; j <= y1; j++) { const a = j * W + x0, b = j * W + x1 + 1; Z.fill(-99, a, b); M.fill(NONE, a, b); G.fill(0, a, b); D.fill(0, a, b); }
  const [a0, a1, b0, b1] = old.box; for (let j = b0; j <= b1; j++) grid.fill(0, j * W + a0, j * W + a1 + 1);
  x0 = W; x1 = 0; y0 = H; y1 = 0;
  const end = p.spine.length - 1, pts = curve(tail ? p.spine : p.spine.map((s, i) => [s[0], s[1], s[2] * (i === 0 || i === end ? 1 : 1.1)]), 5), n = pts.length - 1;
  const at = t => { const i = Math.round(clamp(t) * n), a = pts[Math.max(0, i - 2)], b = pts[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [pts[i], [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]]; };
  tube(pts, HIDE, 10, 0, tail ? TAIL : BODY, 0.95);
  const back = tail ? 0 : Math.hypot(p.spine[1][0] - p.spine[5][0], p.spine[1][1] - p.spine[5][1]), room = clamp((back - 60) / 22);
  crest(at, tail, room);
  for (let i = 0, c = tail ? 7 : 16; i < c; i++) {
    const fit = tail || i % 2 === 0 ? 1 : room; if (fit < 0.2) continue; const [q, m] = at(tail ? 0.08 + i * 0.12 : 0.17 + i * 0.0425), r = q[2]; spike(Math.round(q[0] + m[0] * r * 0.8), Math.round(q[1] + m[1] * r * 0.8), (r * (0.62 + 0.18 * hash(i, 4)) + 2) * fit, r > 12 ? 2 : 1.4, Math.atan2(-m[1], -m[0]) + 0.75, -0.95, 9 + r * 0.45, 80 + i); }
  if (!tail) {
    const [[x, h, r]] = at(0.83), [fx, fh] = at(0.85)[0], k = pts[n];
    tube([[k[0], k[1], k[2] * 1.1], [mix(k[0], p.head[0], 0.8), mix(k[1], p.head[1] + 2, 0.8), 14.3]], HIDE, 10, 1, NECK, 0.95);
    head(p.head[0], p.head[1], p.aim, p.gape);
    if (p.far) arm([fx + 7, fh - 4], p.far, false);
    if (p.near) arm([x + 1, h - r * 0.38], p.near, true);
    collar(at);
  }
  shade(); old.box = [x0, x1, y0, y1];
}
Z.fill(-99); M.fill(NONE);
function shade() {
  const near = (q, g, z) => { const d = Z[q] - z; return M[q] < INK && d < 6 && d > -6 && (G[q] === g || (d < 1.2 && d > -1.2)); };
  // Ink on what lies under something nearer; but a shoulder grows out of the back without a line.
  const inked = (q, m, g, z, above) => { const k = M[q]; return k !== NONE && k !== WAX && G[q] !== g && Z[q] - z > 2.2 && !(m <= BELLY && k === HIDE && G[q] === 60 && Z[q] - z < 13 && !above); };
  const cast = (q, g, z) => q < W * H && M[q] !== NONE && M[q] !== WAX && G[q] !== g && Z[q] - z > 4;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const n = j * W + i, m = M[n]; if (m === NONE) continue; if (m === INK) { grid[n] = 1; continue; }
    const z = Z[n], g = G[n];
    if (m !== BONE && m !== WAX && (inked(n - 1, m, g, z) || inked(n + 1, m, g, z) || inked(n - W, m, g, z) || inked(n + W, m, g, z, true))) { grid[n] = 1; continue; }
    const l = near(n - 1, g, z), r = near(n + 1, g, z), b = near(n - W, g, z), t = near(n + W, g, z);
    const gx = l && r ? (Z[n + 1] - Z[n - 1]) / 2 : r ? Z[n + 1] - z : l ? z - Z[n - 1] : 0, gh = b && t ? (Z[n + W] - Z[n - W]) / 2 : t ? Z[n + W] - z : b ? z - Z[n - W] : 0;
    let s = (0.5 - gx * 0.34 - gh * 0.8) / Math.sqrt(gx * gx + gh * gh + 1);
    if (cast(n + W * 2 + 1, g, z)) s -= 0.16; if (cast(n + W * 4 + 2, g, z)) s -= 0.12;
    s = 0.17 + s * 0.78 + D[n] + (M[n + W] === NONE ? 0.2 : 0);
    grid[n] = 2 + m * TONES + Math.floor(clamp(s, m === HIDE ? 0.15 : 0, 0.999) * TONES);
  }
}
