// The Osseous Maw's enemies, drawn in code from their locks (refs/locked/maw-rib-crawler.png and
// maw-cistern-leech.png, with their notes; 4.10c).
//   Rib Crawler    a hunched cage of thick, close ribs on short bone legs, its blunt skull plate on the
//                  ground; no jaw, one hollow. The cage opens forward into two rows of teeth over a black
//                  throat, the plate its upper lip; the bite throws it on them, back legs in the air.
//   Cistern Leech  a soot-dark body in thin pale rings. A hump in the water; a column with its head drawn
//                  back, mouth shut; a long level lunge behind a round, toothed, eyeless mouth.
import { CRAWLER, LEECH, fallAt, leechLength, leechUp } from "./maw-actors.js";
import { canvas, line } from "./foe-kit.js";

const BONE_FAR = [0.30, 0.25, 0.27], BONE_PALE = [1.0, 0.97, 0.84];
const BONE = [0.84, 0.75, 0.54], BONE_LIT = [1.0, 0.93, 0.70], BONE_DARK = [0.50, 0.42, 0.36], HOLLOW = [0.13, 0.09, 0.17], THROAT = [0.05, 0.03, 0.07];
const INK = [0.05, 0.03, 0.07];
const TALLOW = [0.56, 0.44, 0.22], TALLOW_DARK = [0.38, 0.29, 0.18];
const SOOT = [0.19, 0.135, 0.215], SOOT_LIT = [0.58, 0.49, 0.58], SOOT_DARK = [0.10, 0.07, 0.15], RING = [0.96, 0.87, 0.68], RING_DARK = [0.50, 0.44, 0.44];
const RING_MID = [0.80, 0.71, 0.59], LEECH_WET = [0.80, 0.74, 0.86], BELLY = [0.36, 0.28, 0.33], GUM = [0.34, 0.10, 0.15];
const WATER = [0.13, 0.13, 0.26], SHEEN = [0.44, 0.46, 0.68], SPLASH = [0.70, 0.72, 0.90];
const clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const mixAll = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mixAll(v, b[i], t)) : typeof a === "object" ? Object.fromEntries(Object.keys(a).map(k => [k, mixAll(a[k], b[k], t)])) : mix(a, b, t));

// ---- Rib Crawler ---------------------------------------------------------------------------------

// Poses, px ahead and up. spine: rump to neck; rib: how each rib leaves it; bow: its bend; jaw: the breast
// bones the lower teeth stand on; skull: its middle; legs: hip, knee, foot (two behind, two before).
const CRAWL = {
  spine: [[-14, 12], [-11, 16], [-6, 18], [-1, 17], [4, 14], [8, 11]],
  rib: [[-1, -6], [-1, -10], [0, -12], [0, -11], [0, -8], [0, -5]], bow: [-2, -2, -2, -2, -2, -1],
  jaw: [[-13, 6], [-9, 6], [-5, 6], [0, 6], [4, 5], [8, 5]], tooth: [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0, 1]],
  skull: [13, 6], tilt: -0.12, legs: [[[-12, 7], [-15, 5], [-14, 1]], [[-6, 6], [-9, 4], [-7, 1]], [[0, 6], [3, 4], [1, 1]], [[5, 6], [8, 4], [7, 1]]],
};
const OPEN = {
  spine: [[-12, 8], [-14, 14], [-12, 20], [-8, 25], [-2, 28], [4, 29]],
  rib: [[5, -1], [7, -1], [8, -3], [7, -6], [5, -8], [3, -8]], bow: [1, 1, 2, 2, 2, 1],
  jaw: [[-9, 6], [-4, 5], [1, 5], [6, 6], [11, 9], [15, 12]], tooth: [[0, 3], [-1, 5], [-1, 6], [-1, 7], [-1, 6], [0, 5]],
  skull: [10, 28], tilt: 0.35, legs: [[[-10, 7], [-14, 6], [-13, 1]], [[-7, 5], [-9, 4], [-8, 1]], [[-1, 5], [1, 4], [0, 1]], [[4, 6], [7, 4], [6, 1]]],
};
const SHUT = {
  spine: [[-5, 23], [0, 27], [7, 27], [13, 23], [19, 17], [24, 12]],
  rib: [[2, -8], [2, -12], [2, -14], [2, -14], [2, -11], [2, -8]], bow: [-2, -3, -3, -3, -2, -1],
  jaw: [[-1, 14], [4, 12], [10, 9], [16, 5], [22, 3], [28, 2]], tooth: [[1, 3], [1, 4], [1, 5], [1, 5], [1, 5], [1, 4]],
  skull: [29, 6], tilt: -0.5, legs: [[[-4, 19], [-11, 20], [-15, 26]], [[0, 15], [-6, 14], [-11, 17]], [[8, 10], [7, 5], [10, 1]], [[15, 6], [17, 4], [16, 1]]],
};
export function crawlerPose(a) {
  const C = CRAWLER, st = a.state ?? "patrol", t = a.timer ?? 0;
  if (st === "tell") {
    // A crouch over the plate, then the cage springs open and holds, straining wider just before the bite.
    const k = ease(clamp((t - 4) / (C.unsealed - 3))), p = mixAll(CRAWL, OPEN, k * 0.92 + 0.08 * clamp((t - 24) / 10));
    if (t > 14) { const s = Math.sin(t * (t > C.tell - 10 ? 1.6 : 0.5)) * 0.6; p.skull[1] += s; for (const q of p.spine) q[0] += s * 0.4; }
    if (t > C.tell - 6) { for (const q of p.spine) q[0] -= 1.5; p.skull[0] -= 1.5; }
    return p;
  }
  if (st === "snap") return mixAll(OPEN, SHUT, clamp(t / C.fall));
  if (st === "stuck") {
    // Its back legs pedal at the air; near the end it tugs.
    const p = mixAll(SHUT, SHUT, 0), tug = t > C.stuck - 22 ? Math.sin(t * 0.9) * 1.2 : 0;
    for (let i = 0; i < 2; i++) { const s = Math.sin(t * 0.28 + i * 2.4); p.legs[i][2][0] += s * 2.4; p.legs[i][2][1] += Math.cos(t * 0.28 + i * 2.4) * 2; p.legs[i][1][1] += s; }
    for (const q of p.spine.slice(0, 4)) { q[0] -= tug; q[1] += tug * 0.6; }
    return p;
  }
  if (st === "rise") return mixAll(SHUT, CRAWL, ease(clamp(t / C.rise)));
  // The crawl: legs in turn, each lifted as it comes forward; the hump rides them.
  const p = mixAll(CRAWL, CRAWL, 0), g = (a.gait ?? 0) * 0.17, on = a.b.vx !== 0;
  p.legs.forEach((leg, i) => { const w = g + i * 1.9; if (!on) return; leg[2][0] += Math.cos(w) * 2.5; leg[1][0] += Math.cos(w) * 1.2; leg[2][1] += Math.max(0, Math.sin(w)) * 2; });
  const bob = on ? Math.sin(g * 2) * 0.6 : Math.sin(a.age * 0.05) * 0.4;
  for (const q of p.spine.slice(0, 5)) q[1] += bob;
  return p;
}

// The spark of a blow turned, on the side it came from.
function glint(rect, a, out, up, col) {
  const rung = a.ward ?? 0; if (rung <= 2) return;
  const x = Math.round(a.x) + a.face * (a.rung ?? 1) * out, y = Math.round(a.feet) - up, r = 10 - rung;
  rect(x - 1, y - 1, 3, 3, col, { z: 0.145, e: 1 });
  for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) rect(x + u * (2 + r) - (u ? 1 : 0), y + v * (2 + r) - (v ? 1 : 0), u ? 3 : 1, v ? 3 : 1, col, { z: 0.145, e: 0.8 });
}
export function drawRibCrawler(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const p = crawlerPose(a), cv = canvas(), st = a.state ?? "patrol", x0 = Math.round(a.x), F = Math.round(a.feet);
  const at = (q, d) => [q[0] + d[0], q[1] + d[1]];
  // Dark within: the hollow of the cage, black where it stands open.
  const tips = p.spine.map((s, i) => at(s, p.rib[i])), deep = st === "tell" || st === "snap";
  const wall = (from, to, col) => { for (let i = 0; i + 1 < from.length; i++) for (let k = 0; k <= 1; k += 0.12) line(mixAll(from[i], from[i + 1], k), mixAll(to[i], to[i + 1], k), (x, h) => cv.set(x, h, col, 0)); };
  wall(p.spine, tips, deep ? THROAT : HOLLOW);
  if (deep) wall(p.spine.slice(0, 5), p.jaw.slice(0, 5).map((q, i) => mixAll(q, p.spine[i], i / 7)), THROAT);
  else wall(tips, p.jaw, HOLLOW);
  // The far side of the cage, dim through the near ribs.
  p.spine.forEach((s, i) => { const o = [s[0] + 2.6, s[1] - 1], e = [tips[i][0] + 2.6, tips[i][1] + 1], n = [e[1] - o[1], o[0] - e[0]], l = Math.hypot(...n) || 1; line(o, e, (x, h, k) => { const w = Math.sin(k * Math.PI) * p.bow[i] * 0.7; cv.set(x + n[0] / l * w, h + n[1] / l * w, BONE_FAR, 0.06); }); });
  // Legs on the far side are darker.
  p.legs.forEach(([hip, knee, foot], i) => {
    const c = i % 2 ? BONE_DARK : BONE, e = i % 2 ? 0.08 : 0.18;
    line(hip, knee, (x, h) => { cv.set(x, h, c, e); cv.set(x, h - 1, BONE_DARK, 0.08); }); line(knee, foot, (x, h) => cv.set(x, h, c, e)); cv.set(foot[0] + 1, foot[1], c, e);
  });
  // The breast bones and the lower teeth.
  for (let i = 0; i + 1 < p.jaw.length; i++) line(p.jaw[i], p.jaw[i + 1], (x, h) => { cv.set(x, h, BONE, 0.16); cv.set(x, h - 1, BONE_DARK, 0.08); });
  p.jaw.forEach((q, i) => line(q, at(q, p.tooth[i]), (x, h, k) => { cv.set(x, h, k > 0.6 ? BONE_LIT : BONE, 0.2); if (k < 0.75) cv.set(x + 1, h, BONE_DARK, 0.05); }));
  // Six ribs: thick, close, each bowed, light on its leading edge.
  p.spine.forEach((s, i) => {
    const e = tips[i], n = [e[1] - s[1], s[0] - e[0]], l = Math.hypot(...n) || 1, b = p.bow[i];
    line(s, e, (x, h, k) => { const w = Math.sin(k * Math.PI) * b, u = x + n[0] / l * w, v = h + n[1] / l * w; cv.set(u - 1, v, k > 0.75 ? BONE_DARK : BONE, 0.14); cv.set(u, v, k > 0.75 ? BONE : BONE_LIT, k > 0.75 ? 0.16 : 0.24); });
  });
  // The spine: knuckles along the back.
  for (let i = 0; i + 1 < p.spine.length; i++) line(p.spine[i], p.spine[i + 1], (x, h) => cv.set(x, h, BONE, 0.18));
  // Each knuckle is capped with a worn spur raked back along the spine.
  for (const [x, h] of p.spine) { cv.set(x - 1, h + 1, BONE, 0.18); cv.set(x, h + 1, BONE_PALE, 0.32); cv.set(x + 1, h + 1, BONE, 0.16); cv.set(x - 1, h + 2, BONE_LIT, 0.26); cv.set(x - 2, h + 2, BONE_DARK, 0.1); }
  // Old tallow, in rags off the hump.
  for (const [i, len] of [[1, 4], [3, 5]]) { const [x, h] = at(p.spine[i], [p.rib[i][0] * 0.4, p.rib[i][1] * 0.4]); for (let k = 0; k < len; k++) for (let j = 0; j < 2; j++) if (k < len - 1 || j) cv.set(x + j + 1, h - k, j ? TALLOW : TALLOW_DARK, 0.05); }
  // The skull: a long blunt plate, no jaw, one hollow in it.
  const [sx, sh] = p.skull, c = Math.cos(p.tilt), s = Math.sin(p.tilt);
  for (let v = -6; v <= 6; v++) for (let u = -7; u <= 7; u++) {
    const U = u * c + v * s, V = v * c - u * s;
    const top = 4.2 - Math.max(0, U - 1) * 0.45, low = -3.4 + Math.max(0, -U - 2) * 0.8;
    if (U < -5.4 || U > 5.6 || V > top || V < low) continue;
    const eye = Math.abs(U - 0.6) < 1.1 && V > -0.6 && V < 1.6, nose = U > 3.6 && V < -0.8 && V > -2.2;
    const brow = V > 1.5 && V < 2.7 && U > -1.6 && U < 2.6, crack = Math.abs(U + 2.4 - V * 0.35) < 0.5 && V > 0, pit = Math.abs(U - 0.6) < 2 && V > -1.5 && V < 1.7;
    cv.set(sx + u, sh + v, eye || nose ? THROAT : crack ? BONE_DARK : brow || V > top - 1.2 ? (U > 0 ? BONE_PALE : BONE_LIT) : V < low + 1.1 || U < -3.6 ? BONE_DARK : pit ? BONE_DARK : U > 2 ? BONE_LIT : BONE, eye || nose ? 0 : crack || pit ? 0.12 : 0.24);
  }
  cv.outline();
  // Dead, it lies on its back, legs curled over it.
  if (!a.alive) { const flip = (x, y, w, h, col, m) => rect(x, 2 * F - 19 - y, w, h, col, m); return cv.flush(flip, x0, F, a.face, 0.150, a.dying > 24); }
  // A blow turned: the ribs rattle, and the bone rings where it was struck.
  const rung = a.ward ?? 0, rattle = rung > 3 ? (rung % 2 ? 1 : -1) : 0;
  // Its teeth stand in the stone: three of them past the floor's edge, and the crack they made.
  const sunk = (st === "snap" && a.timer >= CRAWLER.fall) || st === "stuck";
  if (sunk) {
    const px = (x, y, w, col, e) => rect(x0 + (a.face > 0 ? x : -x - w + 1), F + y, w, 1, col, { z: 0.149, e });
    for (const [x, y, w] of [[10, 0, 27], [8, 1, 5], [6, 2, 4], [35, 1, 5], [39, 2, 3], [21, 4, 2], [22, 5, 2], [23, 6, 1]]) px(x, y, w, INK, 0);
    for (const [x, d] of [[15, 3], [19, 4], [24, 4], [29, 3], [33, 2]]) for (let y = 0; y < d; y++) { px(x + 1, y, 1, INK, 0); px(x, y, 1, y > d - 2 ? BONE_DARK : BONE_LIT, 0.24); }
  }
  cv.flush(rect, x0 + rattle, F, a.face, 0.150, a.flash > 0);
  glint(rect, a, 18, 12, [1.0, 1.0, 0.96]);
  // Teeth in stone: chips thrown up where they meet.
  if ((st === "snap" && a.timer >= CRAWLER.fall) || (st === "stuck" && a.timer < 12)) {
    const t = st === "snap" ? a.timer - CRAWLER.fall : a.timer + CRAWLER.active;
    for (let i = 0; i < 7; i++) { const x = a.x + a.face * (24 + i * 2 + (i - 3) * 0.6 * t), y = F - 2 - (1.2 + hash(i) * 1.1) * t + 0.12 * t * t; if (y < F) rect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 1, i % 2 ? BONE : [0.36, 0.34, 0.50], { z: 0.147, e: 0.1 }); }
  }
}

// ---- Cistern Leech -------------------------------------------------------------------------------

const catmull = (pts, n = 14) => {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q, r, s] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let j = 0; j < n; j++) { const t = j / n, f = k => 0.5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t ** 3); out.push([f(0), f(1)]); }
  }
  return [...out, pts.at(-1)];
};
const DRAWN = [[1, 0], [3, 7], [1, 14], [-5, 20], [-7, 26], [-2, 30]];   // the column, its head drawn back
const THROWN = [[0, 0], [2, 9], [7, 13], [14, 12], [20, 8], [26, 6]];
// Its centre line, root to head.
export function leechLine(a) {
  const L = LEECH, st = a.state, t = a.timer;
  if (st === "tell") {
    const up = leechUp(a), sway = t > 16 ? Math.sin(t * 0.22) * 1.1 : 0, cock = t > L.tell - 8 ? 2.5 : 0;
    return DRAWN.map(([x, h], i) => [x * up + (sway * i) / 5 - (i > 2 ? cock : 0), -6 + (h + 6) * up - (i > 3 ? cock * 0.6 : 0)]);
  }
  if (st === "lunge" && t < L.fall) { const p = DRAWN.map((p, i) => mixAll(p, THROWN[i], t / L.fall)); p[5] = fallAt(a); p[4] = mixAll(p[3], p[5], 0.6); p[4][1] += 2; return p; }
  const far = leechLength(a), slack = st === "spent" ? 1 : 0;
  // Over its root in a low arch, then level along the stone, heaving a little once it is spent.
  return Array.from({ length: 9 }, (_, i) => { const k = i / 8, x = k * Math.max(8, far - 4); return [x, i === 0 ? 0 : 5 + Math.max(0, 1 - Math.abs(x - 9) / 9) * 4 + slack * Math.max(0, Math.sin(t * 0.16 - i * 0.8)) * (i < 8 ? 1.2 : 0) - (st === "sink" ? Math.max(0, t - L.sink + 6) * 1.6 : 0)]; });
}

export function drawCisternLeech(rect, a, tick = a.age) {
  if (a.hidden || (!a.alive && Math.floor(a.dying / 3) % 2)) return;
  const L = LEECH, st = a.state, t = a.timer, x0 = Math.round(a.x), F = Math.round(a.feet), flash = a.flash > 0 || (!a.alive && a.dying > 24), cv = canvas();
  const ripple = (r, e) => { for (const s of [-1, 1]) rect(Math.round(a.x + s * r - 2), F - L.line, 4, 1, SHEEN, { z: 0.146, e }); };
  // The hump stays while the column comes up through it, and comes back as the last of the body goes under.
  const hump = st === "under" || st === "stir" ? 1 : st === "tell" ? clamp(1 - (t - 4) / 6) : st === "sink" ? clamp((t - L.sink + 6) / 6) : 0;
  const strike = a.splashed === undefined ? 99 : a.age - a.splashed;
  if (strike < 14) for (let i = 0; i < 9; i++) { const y = F - L.line - (1.1 + hash(i + 5) * 0.9) * strike + 0.12 * strike * strike; if (y < F - L.line) rect(Math.round(a.x + (i - 4) * (2 + strike * 0.3)), Math.round(y), i % 3 ? 1 : 2, 1, SPLASH, { z: 0.145, e: 0.4 }); }
  if (hump > 0) {
    // The hump: three rings over it, water parting before it, and a wake.
    const shake = st === "stir" ? Math.sin(t * 1.7) * 1.4 : 0, up = mix(L.line, 11 + Math.sin(tick * 0.06) * 0.8 + (st === "stir" ? t * 0.15 : st === "tell" ? 2 : 0), hump), cv = canvas();
    for (let x = -11; x <= 11; x++) { const top = up * Math.sqrt(1 - (x / 11.8) ** 2); for (let h = L.line - 1; h <= top; h++) { const ring = [-6, 0, 6].some(r => Math.abs(x - r + (h - 6) * 0.12 * Math.sign(r)) < 0.8); cv.set(x + shake, h, ring ? (h < 6 ? RING_DARK : RING) : h > top - 1.4 ? SOOT_LIT : h < 6 ? SOOT_DARK : SOOT, ring ? 0.32 : h > top - 1.4 ? 0.24 : 0.12); } }
    cv.outline(); cv.clip(L.line); cv.flush(rect, x0, F, a.face, 0.150, flash);
    rect(x0 - 14, F - L.line, 28, 1, SHEEN, { z: 0.31, e: 0.4 });
    ripple(16 + (tick * 0.25) % 14, 0.24); if (st === "stir") { ripple(14 + (t * 1.6) % 20, 0.5); for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i * 3) % 9; rect(Math.round(a.x - 10 + i * 4), F - L.line - 1 - Math.round(u * (1 - u / 9) * 2.6), 1, 1, SPLASH, { z: 0.145, e: 0.4 }); } }
  }
  if (st === "under" || st === "stir") return;
  const pts = catmull(leechLine(a)), last = pts.length - 1;
  // A soot body, round, thickest at the shoulder, in thin rings along its length.
  let run = 0;
  const along = pts.map((q, i) => (run += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
  const put = (i, col, r0, r1, by = 1) => {
    const [x, h] = pts[i], [ux, uh] = [pts[Math.min(last, i + by)][0] - pts[Math.max(0, i - by)][0], pts[Math.min(last, i + by)][1] - pts[Math.max(0, i - by)][1]], l = Math.hypot(ux, uh) || 1;
    for (let r = r0; r <= r1; r += 0.5) { const nx = -uh / l * r, nh = ux / l * r; if (h + nh > 0.4) cv.set(x + nx, h + nh, ...col(r, nh)); }
  };
  // Bands swell between the rings; wet along the back, pale and creased under the belly; it breathes down its length.
  const wide = i => 4.5 + 0.55 * Math.sin((along[i] % 6) / 6 * Math.PI) + 0.35 * Math.sin(tick * 0.09 - along[i] * 0.25) + (st === "tell" ? 1.0 * Math.sin(clamp((along[i] - run + 14) / 14) * Math.PI) : 0) - 1.1 * clamp((along[i] - run + 4) / 4);
  pts.forEach((_, i) => { const w = wide(i), wet = (Math.floor(along[i]) + 2) % 6 < 3; put(i, (r, nh) => { const u = nh / w, v = r / w; return u > 0.62 && wet ? [LEECH_WET, 0.45] : u > 0.35 || (Math.abs(nh) < 1 && v > 0.55) ? [SOOT_LIT, 0.22] : u < -0.55 ? [BELLY, 0.12] : u < -0.2 || v < -0.6 ? [SOOT_DARK, 0.05] : [SOOT, 0.12]; }, -w, w); });
  for (let d = 5; d < run - 4; d += st === "tell" ? 8 : 7) { const i = along.findIndex(v => v >= d), w = wide(i) + 0.6; put(i, (r, nh) => [nh > w * 0.45 ? RING : nh < -w * 0.4 ? RING_DARK : RING_MID, nh > w * 0.45 ? 0.42 : 0.3], -w, w, 9); }
  const [hx, hh] = pts[last], bite = st === "lunge" || (st === "spent" && t < 10);
  if (bite) {
    // The mouth in profile: a round lip flared to a flat funnel, two rings of hooked teeth, wet red-black within. No jaw, no eye.
    const wideNow = st === "spent" ? 6 - t * 0.25 : 6;
    for (let x = 0; x <= 5; x++) { const r = 3.4 + (wideNow - 3.4) * (x / 5) ** 0.8; for (let v = -Math.ceil(r); v <= r; v++) if (Math.abs(v) <= r && hh + v > 0.4) { const lip = Math.abs(v) > r - 1.4; cv.set(hx + x, hh + v, x >= 4 ? (lip ? (v > 0 ? LEECH_WET : SOOT_LIT) : x === 4 && Math.abs(v) > r - 3 ? GUM : THROAT) : v > r - 1.5 ? SOOT_LIT : v < -r + 1.5 ? BELLY : SOOT, x >= 4 && lip ? 0.3 : 0.1); } }
    for (let v = -Math.round(wideNow - 2); v <= wideNow - 2; v += 2) if (hh + v > 0.4) { cv.set(hx + 5, hh + v, RING, 0.35); cv.set(hx + 6, hh + v, RING, 0.42); }
    for (const v of [-1, 1]) if (hh + v > 0.4) cv.set(hx + 4, hh + v, RING_DARK, 0.2);
  } else {
    // Shut: the lip gathered to a blunt bud, creased all round.
    const nose = st === "tell" ? [5, -1] : [4, -0.5];
    line([hx, hh], [hx + nose[0], hh + nose[1]], (x, h, k) => { const r = 3.6 * (1 - k * 0.5); for (let v = -r; v <= r; v += 0.5) if (h + v > 0.4) cv.set(x, h + v, v > r * 0.55 ? LEECH_WET : v > 0 ? SOOT_LIT : v < -r * 0.5 ? SOOT_DARK : SOOT, v > r * 0.55 ? 0.35 : 0.1); });
    for (const [dx, dh] of [[1, 0], [0, 2], [0, -2], [-1, 1], [-1, -1]]) cv.set(hx + nose[0] + dx, hh + nose[1] + dh, dx > 0 ? GUM : RING_DARK, 0.2);
  }
  const shiver = (a.ward ?? 0) > 3 ? (a.ward % 2 ? 1 : -1) : 0;
  cv.outline(); cv.clip(1); cv.flush(rect, x0 + shiver, F, a.face, 0.150, flash); glint(rect, a, 6, 16, RING);
  // Its root stays under the water, and water runs over the foot of the rest of it.
  rect(x0 - 9, F - L.line, 18, L.line, WATER, { z: 0.31 }); rect(x0 - 11, F - L.line, 22, 1, SHEEN, { z: 0.31, e: 0.4 });
  const len = Math.round(leechLength(a));
  if (len > 12) rect(a.face > 0 ? x0 + 8 : x0 - len, F - 2, len - 8, 2, WATER, { z: 0.31 });
  if (st === "tell" && t < 18) for (let i = 0; i < 10; i++) { const u = t - hash(i) * 4, y = F - L.line - (1.3 + hash(i + 9)) * u + 0.13 * u * u; if (u > 0 && y < F - L.line) rect(Math.round(a.x + (i - 4.5) * 0.35 * u), Math.round(y), 1, 1, SPLASH, { z: 0.145, e: 0.4 }); }
  if ((st === "lunge" && t >= L.fall) || (st === "spent" && t < 12)) {
    const u = st === "lunge" ? 0 : t;
    for (let i = 0; i < 8; i++) { const lag = i * 5, x = a.x + a.face * Math.max(8, len + 4 - lag * (st === "lunge" ? 1 : 0.3) + (st === "spent" ? (hash(i) - 0.4) * u * 1.6 : 0)), y = F - L.line - (st === "lunge" ? 3 + hash(i + t) * 6 : (1 + hash(i + 4)) * u - 0.13 * u * u); if (y < F - 1) rect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 1, SPLASH, { z: 0.145, e: 0.35 }); }
  }
}

// A cold gleam off the water on whatever of the Leech is out of it.
export function mawActorLights(room) {
  const out = [];
  for (const a of room.actors ?? []) {
    if (!a.alive || a.hidden || a.kind !== "cistern-leech") continue;
    const up = a.state === "tell" ? clamp(a.timer / 12) : a.state === "lunge" || a.state === "spent" ? 1 : a.state === "stir" ? 0.4 : 0.15;
    out.push({ x: a.x + a.face * leechLength(a) * 0.55, y: a.feet - 26, radius: 60, color: [0.74, 0.70, 0.84], intensity: 0.2 + 0.4 * up, shadow: false });
  }
  return out;
}
