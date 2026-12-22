// Four looks for Malakor (4.11 options), sculpted in the Keepers' clay from the game's own poses.
import { clay, ramp, INK, TONES, mix } from "./keeper-clay.js";
import { hash } from "./materials.js";
export const LOOK = "A";
const PLATE = 0, HOOD = 1, CLOTH = 2, MAIL = 3, IRON = 4, WOOD = 5, EMBER = 6, SKIN = 7, CHAIN = 8;
const C = clay({ W: 260, H: 190, OX: 130, OH: 6, thin: [CHAIN, EMBER] });
const { lay, tube, line, ball, ring } = C;
const steel = ramp([0.07, 0.07, 0.11], [0.30, 0.30, 0.41], [0.74, 0.72, 0.86]);
const mats = {
  A: [steel, ramp([0.06, 0.06, 0.09], [0.24, 0.23, 0.33], [0.62, 0.60, 0.74])],
  B: [ramp([0.08, 0.06, 0.07], [0.31, 0.26, 0.28], [0.78, 0.66, 0.60]), ramp([0.07, 0.05, 0.06], [0.26, 0.21, 0.23], [0.68, 0.56, 0.52])],
  C: [steel, ramp([0.13, 0.02, 0.04], [0.42, 0.09, 0.11], [0.80, 0.30, 0.25])],
  D: [ramp([0.05, 0.05, 0.09], [0.22, 0.22, 0.33], [0.64, 0.64, 0.84]), ramp([0.05, 0.05, 0.08], [0.19, 0.19, 0.29], [0.56, 0.56, 0.74])],
}[LOOK];
const RAMPS = [...mats, ramp([0.15, 0.03, 0.05], [0.46, 0.11, 0.13], [0.78, 0.30, 0.25]), ramp([0.06, 0.06, 0.09], [0.21, 0.21, 0.29], [0.48, 0.47, 0.60]),
  ramp([0.11, 0.11, 0.15], [0.45, 0.44, 0.54], [0.92, 0.90, 1.0]), ramp([0.08, 0.05, 0.04], [0.30, 0.19, 0.13], [0.58, 0.41, 0.28]),
  ramp([0.62, 0.20, 0.05], [1.0, 0.58, 0.18], [1.0, 0.90, 0.66]), ramp([0.16, 0.10, 0.11], [0.46, 0.35, 0.35], [0.80, 0.68, 0.64]), ramp([0.12, 0.12, 0.17], [0.42, 0.41, 0.52], [0.86, 0.84, 0.96])];
const palette = [null, [0.018, 0.015, 0.028], ...RAMPS.flat()], glow = palette.map((_, i) => i < 2 ? 0 : Math.floor((i - 2) / TONES) === EMBER ? 1.1 : 0.05);

const REACH = 37;
const rot = (x, h, a) => [x * Math.cos(a) + h * Math.sin(a), h * Math.cos(a) - x * Math.sin(a)];   // a tips him forward
const toward = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, REACH / l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
// The joint between a and b, bones l each, bent to side q of the line.
function joint(a, b, l, q) { const dx = b[0] - a[0], dh = b[1] - a[1], d = Math.hypot(dx, dh) || 1, up = Math.sqrt(Math.max(0, l * l - d * d / 4)) * q; return [(a[0] + b[0]) / 2 - dh / d * up, (a[1] + b[1]) / 2 + dx / d * up]; }

function chain(pts, hot, z) {
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ah] = pts[i], [bx, bh] = pts[i + 1], l = Math.hypot(bx - ax, bh - ah), n = Math.max(1, Math.round(l / 4)), ux = (bx - ax) / (l || 1), uh = (bh - ah) / (l || 1), m = hot ? EMBER : CHAIN;
    for (let j = 0; j < n; j++, k++) {
      const x = mix(ax, bx, j / n), h = Math.max(1, mix(ah, bh, j / n)), g = 130 + k % 60;
      if (k % 2) line([x - ux * 2, h - uh * 2], [x + ux * 2, h + uh * 2], 0.9, m, g, z + 1.5, 0.1);
      else for (const q of [-1.7, 1.7]) line([x - ux * 1.6 - uh * q, h - uh * 1.6 + ux * q], [x + ux * 1.6 - uh * q, h + uh * 1.6 + ux * q], 0.7, m, g, z, q > 0 ? 0.1 : -0.1);
    }
  }
}
function hammer(hand, ang, z, flat) {
  let d = [Math.cos(ang), -Math.sin(ang)], head = [hand[0] + d[0] * 36, hand[1] + d[1] * 36];
  if (flat) { head = [hand[0] + 38, 11]; d = [1, 0]; hand = [hand[0], 5]; }
  if (head[1] < 13) { head[1] = 13; const l = Math.hypot(head[0] - hand[0], head[1] - hand[1]); d = [(head[0] - hand[0]) / l, (head[1] - hand[1]) / l]; }
  const butt = [hand[0] - d[0] * 13, hand[1] - d[1] * 13];
  tube([[...butt, 2.1], [...head, 2.1]], WOOD, 60, z - 2);
  for (const k of [0.04, 0.5, 0.64]) { const x = mix(butt[0], head[0], k), h = mix(butt[1], head[1], k); line([x - d[0] * 1.5, h - d[1] * 1.5], [x + d[0] * 1.5, h + d[1] * 1.5], 3, IRON, 61, z - 2); }
  // The head: a square block, its faces across the haft, bevelled at the edge.
  const U = 10, V = 14;
  for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
    const u = i * d[0] + j * d[1], v = -i * d[1] + j * d[0]; if (Math.abs(u) > U || Math.abs(v) > V) continue;
    const e = Math.min(U - Math.abs(u), V - Math.abs(v)), face = Math.abs(v) > V - 4, pit = hash(Math.round(u) * 3, Math.round(v) * 5) > 0.93 && e > 3;
    const crack = LOOK === "B" && Math.abs(u - 2.5 * Math.sin(v * 0.6)) < 0.8 && Math.abs(v) < 10;
    lay(head[0] + i, head[1] + j, z + Math.min(3, e) + (face ? 1.6 : 0) + (crack ? 3 : 0), crack ? EMBER : IRON, 62, (face ? 0.08 : 0) - (pit ? 0.22 : 0) + (Math.abs(Math.abs(v) - (V - 4.5)) < 0.6 ? -0.2 : 0));
  }
  for (const [u, v] of [[-6, -7], [6, -7], [-6, 7], [6, 7]]) lay(head[0] + u * d[0] - v * d[1], head[1] + u * d[1] + v * d[0], z + 8, IRON, 63, 0.4);
}

export function sculptMalakor(rect, x, f, floor, p, heat, tick) {
  C.clear();
  const T = (u, h) => { const [a, b] = rot(u, h, p.lean); return [a, p.hip + b]; }, bare = LOOK === "C", big = LOOK === "B" ? 2 : 0;
  // His shoulders are at the two edges of him, under the pauldrons.
  const lead = T(16 + big, 23), trail = T(-16 - big, 23), neck = T(1, 27);
  let hh = toward(lead, [p.front[0], -p.front[1]]), ch = toward(trail, [p.back[0], -p.back[1]]);
  if (p.front[0] === 17 && p.front[1] === -42) hh = toward(lead, [25, 34]); if (p.back[0] === -13 && p.back[1] === -42) ch = toward(trail, [-23, 31]);   // at rest the arms hang outside him
  if (p.kneel) { hh = toward(lead, [31, 21]); ch = toward(trail, [-19, 14]); }
  const over = p.hammer < -1.8 && !p.brandHand;
  if (over) { ch = [-22, 83]; hh = [-12, 78]; }   // both fists on the haft, over and behind the hood
  // Legs
  const leg = (foot, lift, far) => {
    const hip = T(far ? -7 : 7, -1); let ft = [foot, lift + 3], knee;
    if (p.kneel && far) { knee = [-9, 6]; ft = [-25, 4]; } else if (p.kneel) { ft = [18, 3]; knee = [17, 24]; } else { knee = joint(hip, ft, 21, 1); knee[1] = Math.max(knee[1], 7); }
    const z = far ? -14 : -2, g = far ? 10 : 20, d = far ? -0.12 : 0, s = p.kneel && far ? -1 : 1;
    tube([[...hip, 7.5], [...knee, 6.2]], bare ? WOOD : MAIL, g, z, d); tube([[...knee, 5.4], [ft[0], ft[1] + 2, 6]], PLATE, g + 1, z + 1, d); ball(knee[0] + 1, knee[1], 6, 5.5, PLATE, g + 2, z + 5, d + 0.05);
    for (let k = 0; k <= 13; k++) { const u = -6 + k, top = u < 1 ? 6 : 6 - (u - 1) * 0.55; for (let j = 0; j <= top; j++) lay(ft[0] + u * s, Math.max(0, ft[1] - 3) + j, z + 6 + Math.min(2, top - j), PLATE, g + 3, d - (j < 1 ? 0.2 : 0) - (k === 8 ? 0.18 : 0)); }
  };
  leg(p.feet[1], p.lift[1], true); leg(p.feet[0], p.lift[0], false);
  // Torso
  const barrel = LOOK === "B" ? 3 : 0;
  tube([[...T(0, 2), 12 + barrel], [...T(0, 11), 13.5 + barrel], [...T(0, 20), 16 + barrel / 2]], bare ? SKIN : PLATE, 30, 2, 0, 0.62, bare ? (r, s) => (Math.abs(s) < 0.06 ? -0.2 : 0) - (Math.abs(r - 9) < 1 || Math.abs(r - 4) < 0.8 ? 0.1 : 0) : r => (r < 13 && r % 5 < 1.2 ? -0.25 : r < 13 && r % 5 > 4 ? 0.14 : 0));
  const crack = pts => pts.slice(1).forEach((q, i) => line(T(...pts[i]), T(...q), 0.5, EMBER, 90, 17, heat * 0.3 - 0.05));
  if (LOOK === "A") { crack([[4, 24], [6, 19], [3, 14], [7, 9]]); crack([[6, 19], [11, 17], [13, 12]]); crack([[3, 14], [-5, 12], [-8, 7]]); crack([[-6, 21], [-4, 17]]); }
  if (LOOK === "B") {   // the furnace door
    for (let j = -8; j <= 8; j++) for (let i = -9; i <= 9; i++) { const q = Math.hypot(i / 9, j / 8); if (q > 1) continue; const bar = (i + 10) % 5 === 0 || q > 0.8, [a, b] = T(1 + i, 11 + j); lay(a, b, bar ? 18 : 15, bar ? IRON : EMBER, bar ? 91 : 92, bar ? -0.08 : -j * 0.045 + 0.12 * Math.sin(tick * 0.15 + i)); }
    for (const [u, h] of [[-20, 40], [-13, 44]]) { tube([[...T(u + 4, 24), 3.6], [...T(u, h), 3.6]], PLATE, 93 + h, -8); ball(...T(u, h), 4.5, 1.8, IRON, 95 + h, -4); ball(...T(u, h + 1), 2.6, 1, EMBER, 96 + h, -1); }
  }
  if (bare) {
    for (const [a, b] of [[[-13, 24], [12, 5]], [[13, 24], [-12, 5]]]) line(T(...a), T(...b), 2, WOOD, 94, 13);
    ring(...T(0, 15), 3, 5, IRON, 95, 16, 0.1); crack([[-9, 14], [-9, 9]]); crack([[-11, 12], [-6, 12]]); crack([[8, 18], [8, 22]]);
  }
  if (LOOK === "D") {
    for (const [a, b] of [[[-15, 20], [14, 4]], [[15, 21], [-14, 5]], [[-14, 12], [15, 13]]]) chain([T(...a), T(...b)], false, 15);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const [a, b] = T(1 + i, 12 + j); lay(a, b, 21 + Math.min(1.5, 4 - Math.max(Math.abs(i), Math.abs(j))), Math.abs(i) < 1 && j < 2 ? EMBER : IRON, 97); } ring(...T(1, 18), 2, 3.4, IRON, 98, 20);
  }
  // Belt and the torn skirt
  for (let u = -14 - barrel; u <= 14 + barrel; u++) for (let j = -3; j <= 2; j++) { const [a, b] = T(u, j); lay(a, b, 13 - Math.abs(u) * 0.2, Math.abs(u) < 4 ? IRON : WOOD, Math.abs(u) < 4 ? 41 : 40, j === 2 ? 0.1 : 0); }
  const swing = Math.sin(tick * 0.06) * 1.5 - p.lean * 8;
  for (let u = -15 - barrel; u <= 15 + barrel; u++) {
    const strip = Math.floor((u + 40) / 4), torn = hash(strip, 3) * 9 + ((u + 40) % 4 === 0 ? 5 : (u + 40) % 4 === 3 ? 2 : 0), len = (bare ? 28 : 25) - torn + (LOOK === "D" ? 3 : 0), [a, b] = T(u, -3);
    for (let j = 0; j < len && b - j > 3; j += 0.7) lay(a * (1 + j * 0.006) + swing * j / 25, b - j, 9 + 1.7 * Math.sin(u * 0.75 + j * 0.05) - Math.abs(u) * 0.12, bare ? WOOD : CLOTH, 42, j > len - 3 ? -0.14 : 0);
  }
  if (LOOK === "D" || LOOK === "A") {   // the cloth down his back; D's is a whole cloak
    const L = LOOK === "D" ? p.hip + 18 : p.hip + 4, w0 = LOOK === "D" ? 13 : 7;
    for (let u = 0; u <= w0 + 8; u++) for (let j = 0; j < L - hash(u >> 2, 8) * 10; j += 0.7) { const t = j / L; if (u > w0 + 8 * t) continue; const [a, b] = T(-7 - u, 24); lay(a - t * (LOOK === "D" ? 9 : 3) + swing * t, Math.max(1, b - j), -9 + 1.8 * Math.sin(u * 0.8 + j * 0.03), CLOTH, 43, -0.04); }
  }
  // Arms, each out from under its own pauldron
  const arm = (sh, hand, z, g, q) => {
    const el = joint(sh, hand, 18.5, q), w = [mix(el[0], hand[0], 0.82), mix(el[1], hand[1], 0.82)];
    tube([[...sh, 6.6], [...el, 5.6]], bare ? SKIN : MAIL, g, z); tube([[...el, 5.6], [...w, 5]], bare ? SKIN : PLATE, g + 1, z + 1.5, 0, 0.9, bare ? r => (r > 7 ? r % 3 < 1 ? -0.3 : -0.08 : 0) : r => (r > 11 && r < 13 ? -0.25 : 0));
    if (!bare) ball(...el, 5.2, 5.2, PLATE, g + 2, z + 5); else line([w[0] - 3, w[1]], [w[0] + 3, w[1]], 2.4, WOOD, g + 2, z + 5);
    ball(...hand, 5.6, 5, bare ? SKIN : PLATE, g + 3, z + 7); for (let k = -1; k <= 1; k++) lay(hand[0] + k * 3 + 1, hand[1] - 1, z + 12, bare ? SKIN : PLATE, g + 3, -0.3);
    if (LOOK === "D" && g > 105) chain([[...sh], [...el], [...hand]].map(v => [v[0] + 2, v[1]]), false, z + 8);
  };
  arm(trail, ch, over ? 0 : 6, 110, ch[1] > trail[1] + 6 ? 1 : -1); arm(lead, hh, over ? -6 : 20, 100, 1);
  // Pauldrons
  const plate = ([a, h], z, g, r, up) => {
    for (const [k, w, dz] of [[-9, r - 3, -3], [-5, r - 1.5, -1.5]]) for (let i = -w; i <= w; i++) for (let j = 0; j < 5; j++) lay(a + i + up * (k + 9) * 0.1, h + k + j - Math.abs(i) * 0.12, z + dz + Math.sqrt(Math.max(0, 1 - (i / w) ** 2)) * 4 - j * 0.35, PLATE, g + (k < -6 ? 0 : 1), j === 4 ? -0.16 : j === 0 ? 0.12 : 0);
    for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) { const q = 1 - (i / r) ** 2 - (j / (r - 1)) ** 2; if (q < 0) continue; const crest = Math.abs(i - up * 2) < 1; lay(a + i, h - 1 + j, z + Math.sqrt(q) * 7 + (crest ? 1.4 : 0) + (j < 2 ? 1.2 : 0), PLATE, g + 2, j < 2 ? 0.1 : j === 2 ? -0.22 : crest ? 0.14 : 0); }
    for (let k = -3; k <= 3; k++) lay(a + k * (r - 1) / 3.6, h - 1, z + 12, IRON, g + 3, 0.45);
    if (LOOK === "B") for (const k of [-3, 1, 5]) line([a + k - 1, h + 2], [a + k + 1, h + 6], 0.6, EMBER, g + 4, z + 9);
    if (LOOK === "D") tube([[a + up * 3, h + 7, 3], [a + up * 9, h + 14, 0.8]], IRON, g + 4, z + 2);
  };
  const S = 11;
  if (!bare) plate([trail[0] - 2, trail[1] + 2], ch[1] > trail[1] + 6 && !over ? 15 : 13, 120, S - 1, -1); plate([lead[0] + 1, lead[1] + 2], over ? 14 : 27, 125, S, 1);
  // The hood
  const ha = Math.max(-0.5, Math.min(0.5, p.lean + p.bow)), H = (u, h) => { const [a, b] = rot(u, h, ha); return [neck[0] + a, neck[1] + b]; };
  const tall = LOOK === "D" ? 7 : LOOK === "C" ? -5 : 0, fold = r => (r > 14 && r % 6 < 1 ? -0.14 : 0);
  ball(...T(0, 27), bare ? 17 : 12, bare ? 7 : 5, bare ? HOOD : PLATE, 50, 24);
  tube([[...H(0, 3), 10.5], [...H(0, 12), 11], [...H(-3, 22), 7.5], [...H(-8 - tall / 3, 33 + tall), LOOK === "C" ? 3 : 1.3]], HOOD, 51, 26, 0, 0.85, fold);
  for (let j = -9; j <= 11; j++) for (let i = -8; i <= 8; i++) { const q = j > 0 ? Math.abs(i) / 7.5 + (j / 10.5) ** 1.6 : Math.hypot(i / 7.5, j / 8.5); if (q > 1.05) continue; const [a, b] = H(4 + i, 9 + j); if (q > 0.76) lay(a, b, 41, HOOD, 52, 0.16); else lay(a, b, 42, INK, 53); }
  const sl = H(4, 11); for (let i = -4; i <= 4; i++) for (let j = 0; j < 2; j++) lay(sl[0] + i, sl[1] + j, 48, EMBER, 54, p.dim ? -0.4 : i > 1 ? 0.3 : 0.05);
  if (LOOK === "A" || LOOK === "D") for (let k = 0; k < 4; k++) lay(...H(-8 + k * 0.8, 7 + k * 5), 40, IRON, 55, 0.4);
  if (LOOK === "B") for (let k = 0; k < 3; k++) line(H(-7, 5 + k * 4), H(-2.5, 5 + k * 4), 0.5, EMBER, 56, 39);
  // What he holds
  if (over) { const d = [Math.cos(-2.4), -Math.sin(-2.4)]; hammer([ch[0], ch[1]], p.hammer, 2, false); } else hammer(p.hammerFlat ? [10, 4] : hh, p.hammer, 24, p.hammerFlat);
  if (p.chain === "loop") { const pts = [ch]; for (let i = 0; i <= 18; i++) { const e = i / 18 * 2 * Math.PI + tick * 0.25; pts.push([ch[0] - 14 + Math.cos(e) * 14, ch[1] + 4 + Math.sin(e) * 12]); } chain(pts, p.glow > 0.4, 26); chain([[ch[0] - 4, ch[1] - 4], [ch[0] - 14, ch[1] - 40], [-46, 2], [-60, 2]], false, -20); }
  else if (over) chain([ch, [-34, 58], [-38, 24], [-44, 3], [-66, 2]], false, -22);
  else chain(p.chain === "coil" ? [ch, [ch[0] + 2, 4], [-10, 2], [-28, 3], [-18, 5], [-36, 2]] : [ch, [ch[0] - 6, ch[1] * 0.45], [ch[0] - 13, 3], [-40, 2], [-58, 2]], false, 18);
  C.shade(); C.emit(rect, x, f, floor, palette, glow, 0.15, p.squash);
}
