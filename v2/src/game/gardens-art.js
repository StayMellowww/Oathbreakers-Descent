// The Mirror-Spire Gardens (the Envy wing, Milestone 4.8b), drawn in code against the locked Gardens
// room studies (refs/locked/gardens-*.png and their lock notes): indigo stone (never slate), tall
// cracked mirrors in tarnished silver, pale weeping trees and pale blossom grown through the ruins,
// side-on. Cracks stay dim. The rooms run through the quarry's pipeline (quarry-art.js paintQuarry).
//   Pale Terrace       the garden terrace: a broken balustrade over a still canal, one great mirror
//   Reflecting Stair   (foot and head) two great flights in a shaft, panes leaning off its walls,
//                      one thin fall running the whole height; the broken bridge
//   Mirror Court       the tall arched mirrors, the dry fountain, the breach onto the distance, the
//                      alcove; and the false mirror
//   Silvered Corridor  passage 5-5: mirrors stepping down one long stair
//   Behind the Glass   the mirror-maker's cell behind the false mirror
//   Shattered Hall     the great round mirror, broken off-centre onto the spires
// Every true standing mirror shows a dim reflection of the Vessel as it passes. The false one does
// not: that, its whole glass and the creeper growing out from behind its frame are its cues.
import { shatteredFloor, shatteredStone } from "./hall-art.js";
import { archSpans, hash } from "./materials.js";
import { cacheLayer } from "./hub-detail.js";
import { drawSyrinxInGlass } from "./syrinx-art.js";
import { chevron } from "./hub-art.js";
import { vesselFittings } from "./vessel-rig.js";
import { REST_TICKS } from "./practice.js";

export const GARDENS_STONE = {
  base: [0.165, 0.17, 0.30], light: [0.23, 0.24, 0.40], dark: [0.095, 0.10, 0.185],
  mortar: [0.065, 0.07, 0.135], lip: [0.60, 0.61, 0.76], lipShade: [0.33, 0.34, 0.50],
};
const S = GARDENS_STONE;
const SILVER = { base: [0.40, 0.42, 0.54], light: [0.72, 0.75, 0.88], dark: [0.17, 0.18, 0.28] };
const GLASS = [[0.10, 0.12, 0.21], [0.15, 0.17, 0.28], [0.22, 0.25, 0.38]];
const CRACK = [0.37, 0.40, 0.54], EMPTY = [0.025, 0.025, 0.05];
const IRON = [0.20, 0.21, 0.31], IRON_LIGHT = [0.40, 0.41, 0.55];
const LEAF = [[0.10, 0.14, 0.17], [0.15, 0.20, 0.22], [0.07, 0.10, 0.14]];
const BLOOM = [0.82, 0.80, 0.70], BLOOM_DIM = [0.54, 0.53, 0.54], PISTIL = [0.72, 0.56, 0.34];
const BARK = [[0.17, 0.15, 0.22], [0.26, 0.24, 0.32]], WILLOW = [[0.20, 0.21, 0.32], [0.33, 0.34, 0.45], [0.70, 0.70, 0.68]];
const NEAR = [0.135, 0.14, 0.25], NEAR_DARK = [0.085, 0.09, 0.17];
const CANDLE = [1.0, 0.72, 0.44], DAY = [0.80, 0.80, 0.97], ENVY = [0.52, 0.86, 0.62];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Silver, glass, blossom and pale leaf hold a little of the haze's light: at least `k` of their own.
const held = (rect, k) => (x, y, w, h, c, m) => rect(x, y, w, h, c, { ...m, e: Math.max(m?.e ?? 0, k) });

// ---- Pieces ------------------------------------------------------------------------------------

// Which part of the pane a pixel is: dark glass crossed by slanting bands of dim light.
const glassTone = (u, v, seed) => { const d = (u + v * 0.6 + seed * 13) % 46; return d < 9 ? 2 : d < 16 ? 1 : d > 30 && d < 34 ? 1 : 0; };
// One row of glass from x0 + a to x0 + b, merged into runs of one tone.
function glassRow(rect, x0, a, b, y, v, seed, z) {
  for (let u = a; u < b;) {
    const g = glassTone(u, v, seed); let n = u + 1;
    while (n < b && glassTone(n, v, seed) === g) n++;
    rect(x0 + u, y, n - u, 1, GLASS[g], { z, e: g === 2 ? 0.05 : 0 });
    u = n;
  }
}
// The spans of a pointed arch, drawn as rows.
const archRows = (rect, x, y, w, h, color, m) => archSpans(w, h).forEach((s, j) => s && rect(x + s[0], y + j, s[1] - s[0], 1, color, m));

// Cracks from one blow at (ix, iy), wandering out until `inside` fails, with a few links between.
function cracks(rect, ix, iy, n, reach, seed, inside, z) {
  for (let c = 0; c < n; c++) {
    let a = c * 2 * Math.PI / n + hash(seed, c) * 0.9, x = ix, y = iy;
    for (let k = 0; k < reach; k++) {
      if (hash(seed, c, k) > 0.8) a += (hash(k, seed, c) - 0.5) * 0.9;
      x += Math.cos(a); y += Math.sin(a);
      const px = Math.round(x), py = Math.round(y);
      if (!inside(px, py)) break;
      rect(px, py, 1, 1, CRACK, { z });
      if (k === Math.floor(reach * 0.35)) for (let j = 1; j < 9; j++) {
        const lx = px - Math.round(Math.sin(a) * j), ly = py + Math.round(Math.cos(a) * j);
        if (inside(lx, ly)) rect(lx, ly, 1, 1, CRACK, { z });
      }
    }
  }
}

// A tall pointed mirror standing on y = feet, centred at x. `cracked` breaks it from one blow;
// `empty` is a frame whose glass is gone; `crest` crowns it; `plain` glass carries no light at all.
function archMirror(rect, { x, feet, w, h, seed = 1, cracked = 6, empty = false, crest = false, plain = false, z = 0.405 }) {
  rect = held(rect, 0.2);
  const spans = archSpans(w, h), x0 = x - (w >> 1), top = feet - h - 4, f = 4;
  archSpans(w + f * 2, h + f + 1).forEach((s, j) => {
    if (!s) return;
    const y = top - f + j;
    rect(x0 - f + s[0], y, s[1] - s[0], 1, SILVER.base, { z });
    rect(x0 - f + s[0], y, 1, 1, SILVER.light, { z, e: 0.05 });
    rect(x0 - f + s[1] - 1, y, 1, 1, SILVER.dark, { z });
  });
  spans.forEach((s, j) => {
    if (!s) return;
    const y = top + j;
    rect(x0 + s[0] - 1, y, s[1] - s[0] + 2, 1, SILVER.dark, { z });
    if (empty) { rect(x0 + s[0], y, s[1] - s[0], 1, j % 9 === 8 ? NEAR_DARK : mix(NEAR, NEAR_DARK, 0.35), { z, e: 0.2 }); if (j % 9 < 8) rect(x0 + (j % 18 < 9 ? w >> 1 : w >> 2), y, 1, 1, NEAR_DARK, { z }); }
    else if (plain) { rect(x0 + s[0], y, s[1] - s[0], 1, mix([0.20, 0.23, 0.36], [0.10, 0.12, 0.21], Math.floor(j / 6) * 6 / h), { z }); rect(x0 + s[0], y, 1, 1, SILVER.base, { z }); rect(x0 + s[1] - 1, y, 1, 1, GLASS[2], { z }); }
    else glassRow(rect, x0, s[0], s[1], y, j, seed, z);
  });
  // The frame's beading and its foot.
  for (let y = top + w; y < feet - 6; y += 7) { rect(x0 - 3, y, 2, 2, SILVER.light, { z, e: 0.04 }); rect(x0 + w + 1, y, 2, 2, SILVER.light, { z }); }
  rect(x0 - f - 2, feet - 4, w + f * 2 + 4, 4, SILVER.base, { z });
  rect(x0 - f - 2, feet - 4, w + f * 2 + 4, 1, SILVER.light, { z, e: 0.06 });
  const inside = (px, py) => { const s = spans[py - top]; return Boolean(s) && px >= x0 + s[0] && px < x0 + s[1]; };
  if (empty) {
    // Jagged glass left all round the frame, and the rest of it lying at the foot.
    spans.forEach((s, j) => {
      if (!s) return;
      const a = Math.round((0.15 + hash(seed, Math.floor(j / 7))) * 7 * (1 - (j % 7) / 7)), b = Math.round((0.15 + hash(seed, Math.floor((j + 3) / 8), 2)) * 8 * (1 - ((j + 3) % 8) / 8));
      rect(x0 + s[0], top + j, Math.min(a, s[1] - s[0]), 1, GLASS[2], { z }); rect(x0 + s[1] - b, top + j, b, 1, GLASS[1], { z });
    });
    for (let i = 0; i < 6; i++) { const gx = x0 - 4 + Math.round(hash(seed, i, 7) * (w + 4)), gh = 2 + Math.round(hash(i, seed) * 3); rect(gx, feet - gh, 5, gh, GLASS[2], { z: z - 0.002 }); rect(gx, feet - gh, 5, 1, SILVER.light, { z: z - 0.002 }); }
  } else if (cracked) {
    cracks(rect, x + Math.round((hash(seed, 1) - 0.5) * w * 0.5), top + Math.round(h * (0.35 + 0.3 * hash(seed, 2))), cracked, h * 0.6, seed, inside, z);
  }
  if (crest) {
    const cy = top - f;
    for (const [dx, dy, cw, ch] of [[-2, -9, 5, 12], [-7, -5, 4, 6], [4, -5, 4, 6], [-11, -1, 4, 4], [8, -1, 4, 4]]) {
      rect(x + dx, cy + dy, cw, ch, SILVER.base, { z }); rect(x + dx, cy + dy, cw, 1, SILVER.light, { z, e: 0.08 });
    }
    rect(x - 1, cy - 6, 3, 3, SILVER.dark, { z });
  }
}

// The Vessel's likeness in every true mirror it stands before: whole, beside it and a little higher,
// as a glass set back in the wall shows it, in the mirror's cold silver. It stays inside the frame.
export function reflections(rect, player, mirrors, tick) {
  const rig = player.vesselRig;
  if (!rig?.pose) return;
  for (const m of mirrors) {
    if (m.empty || m.plain || Math.abs(player.x - m.x) > m.w / 2 + 6 || player.feet > m.feet + 12 || player.feet < m.feet - m.h) continue;
    const spans = archSpans(m.w, m.h), x0 = m.x - (m.w >> 1), top = m.feet - m.h - 4, z = (m.z ?? 0.405) - 0.001;
    const dy = -4;
    // It stands on the side the glass has room for: past the middle (by 3 px, so it never flickers) it
    // slides across behind the Vessel to his other side.
    const g = rig.glass?.mirror === m && Math.abs(tick - rig.glass.tick) < 10 ? rig.glass : (rig.glass = { mirror: m, side: player.x <= m.x ? 1 : -1, at: player.x <= m.x ? 12 : -12, tick });
    if ((player.x - m.x) * g.side > 3) g.side = -g.side;
    const step = Math.min(8, Math.max(0, tick - g.tick)) * 3, goal = 12 * g.side;
    g.at += Math.max(-step, Math.min(step, goal - g.at)); g.tick = tick;
    const dx = g.at;
    const dim = (l, t, w, h, c) => {
      for (let y = Math.round(t + dy); y < Math.round(t + dy + h); y++) {
        const s = spans[y - top];
        if (!s) continue;
        const a = Math.max(Math.round(l + dx), x0 + s[0]), b = Math.min(Math.round(l + dx + w), x0 + s[1]);
        if (b > a) rect(a, y, b - a, 1, mix([0.21, 0.25, 0.40], [0.56, 0.66, 0.88], Math.max(...c) ** 1.4), { z, e: 0.42 });
      }
    };
    rig.draw(dim, player, player.action?.face ?? player.b.facing, vesselFittings(player));
  }
}

// A tall pane in a silver frame hung off a wall on iron brackets, leaning by `lean` px at its head.
// The brackets run from the wall plate behind it to its frame.
function leaningPane(rect, { x, y, w, h, lean, seed }) {
  rect = held(rect, 0.2);
  const z = 0.405, at = j => Math.round(lean * (1 - j / h));
  for (const j of [Math.round(h * 0.22), Math.round(h * 0.78)]) {
    const bx = x + at(j);
    for (const side of [-1, 1]) {
      const px = side < 0 ? bx - 13 : bx + w + 3;
      rect(px, y + j, 10, 3, IRON, { z }); rect(px, y + j, 10, 1, IRON_LIGHT, { z });
      rect(side < 0 ? px - 2 : px + 8, y + j - 4, 4, 11, IRON, { z });
    }
  }
  for (let j = -3; j < h + 3; j++) {
    const px = x + at(Math.max(0, Math.min(h, j)));
    rect(px - 3, y + j, w + 6, 1, j < 0 ? SILVER.light : SILVER.base, { z, e: j < 0 ? 0.05 : 0 });
    rect(px - 3, y + j, 1, 1, SILVER.light, { z, e: 0.04 }); rect(px + w + 2, y + j, 1, 1, SILVER.dark, { z });
    if (j >= 0 && j < h) glassRow(rect, px, 0, w, y + j, j, seed, z);
  }
  const inside = (px, py) => py >= y && py < y + h && px >= x + at(py - y) && px < x + at(py - y) + w;
  cracks(rect, x + at(h * 0.6) + (w >> 1) + 3, y + Math.round(h * 0.62), 6, h * 0.7, seed, inside, z);
}

// One pale blossom: a 5 px flower, or a 2 px bud.
function blossom(rect, x, y, big, z, dim = false) {
  const c = dim ? BLOOM_DIM : BLOOM, e = dim ? 0.2 : 0.36;
  if (!big) return rect(x, y, 2, 2, c, { z, e });
  rect(x - 2, y - 1, 5, 2, c, { z, e }); rect(x - 1, y - 2, 3, 4, c, { z, e }); rect(x, y - 1, 1, 1, PISTIL, { z });
}

// A flower bed along a floor: dark leaves with pale blossoms standing out of them, under 16 px.
function flowerBed(rect, x0, x1, feet, seed, z = 0.3) {
  rect = held(rect, 0.16);
  for (let x = x0; x < x1; x += 2) {
    const edge = Math.min(1, (x - x0 + 3) / 14, (x1 - x + 2) / 14), h = Math.round((4 + 8 * hash(seed, x)) * edge);
    rect(x, feet - h, 2, h, LEAF[Math.floor(hash(x, seed, 3) * 3)], { z });
    if (hash(x, seed, 4) > 0.5) rect(x - 1, feet - h, 1, 2, LEAF[1], { z });
  }
  for (let x = x0 + 5; x < x1 - 4; x += 6 + Math.floor(hash(seed, x, 8) * 6)) {
    const h = 6 + Math.floor(hash(seed, x, 7) * 9);
    rect(x, feet - h, 1, h, LEAF[1], { z });
    blossom(rect, x, feet - h - 1, hash(x, seed, 9) > 0.45, z - 0.001, hash(x, 2, seed) > 0.7);
  }
}

// Creepers with pale blossoms trailing from y over [x0, x1), `len` px at most.
function creeper(rect, x0, x1, y, len, seed, z = 0.36) {
  rect = held(rect, 0.1);
  for (let x = x0; x < x1; x += 4) {
    if (hash(seed, x) < 0.35) continue;
    const n = Math.floor(len * (0.25 + 0.75 * hash(x, seed, 5)));
    let cx = x;
    for (let j = 0; j < n; j++) {
      if (hash(seed, x, j) > 0.82) cx += hash(j, x) > 0.5 ? 1 : -1;
      rect(cx, y + j, 1, 1, LEAF[(x + j) % 3], { z });
      if (j % 4 === 1) rect(cx + (j % 8 < 4 ? 1 : -2), y + j, 2, 2, LEAF[j % 3 ? 1 : 0], { z });
      if (j % 13 === 7 && hash(x, j, seed) > 0.55) blossom(rect, cx + 1, y + j, hash(j, x, 3) > 0.6, z - 0.001, hash(j, x) > 0.5);
    }
  }
}

// A root or bough from (x, y) along `angle`, `len` px, thinning as it goes. Returns its points.
function bough(rect, x, y, angle, len, seed, z = 0.3, thick = 4) {
  let a = angle;
  const pts = [];
  for (let k = 0; k < len; k++) {
    a += (hash(seed, k) - 0.5) * 0.22; x += Math.cos(a); y += Math.sin(a);
    const t = Math.max(1, Math.round(thick * (1 - k / len)));
    rect(Math.round(x), Math.round(y), t, t, BARK[0], { z }); rect(Math.round(x), Math.round(y), t, 1, BARK[1], { z });
    pts.push([Math.round(x), Math.round(y)]);
  }
  return pts;
}

// A pale weeping tree standing on y = feet, h px tall, its crown R px to a side: a bent trunk with
// flared roots, boughs arching out of it at different heights, and separate strands of pale leaf
// hanging off them at uneven lengths with the sky between. The strands' tips sway a pixel.
function willow(rect, x, feet, h, R, seed, tick, z = 0.31) {
  rect = held(rect, 0.16);
  const m = { z }, crown = feet - Math.round(h * 0.6);
  let tx = x;
  const trunk = [];
  for (let j = 0; j < feet - crown; j++) {
    if (j % 6 === 5) tx += Math.round((hash(seed, j) - 0.42) * 2);
    const w = Math.max(4, Math.round(9 - j * 0.08));
    rect(tx - (w >> 1), feet - j - 1, w, 1, BARK[1], m); rect(tx - (w >> 1), feet - j - 1, 2, 1, [0.46, 0.44, 0.54], { ...m, e: 0.24 }); rect(tx + (w >> 1) - 1, feet - j - 1, 2, 1, BARK[0], m);
    trunk.push(tx);
  }
  for (const [dx, l] of [[-1, 12], [1, 14]]) for (let k = 0; k < l; k++) { const t = Math.max(1, 5 - (k >> 1)); rect(x + dx * (4 + k), feet - t, 1, t, BARK[0], m); }
  // [reach, rise, start up the trunk]: each bough climbs, then bows over.
  for (const [i, [reach, rise, at]] of [[-1, 0.20, 0.72], [0.92, 0.24, 0.8], [-0.58, 0.34, 0.95], [0.5, 0.38, 1], [-0.3, 0.36, 0.9]].entries()) {
    const sx = trunk[Math.floor((trunk.length - 1) * at)], sy = feet - Math.floor(trunk.length * at), span = Math.abs(reach) * R, dir = Math.sign(reach);
    for (let k = 0; k <= span; k++) {
      const u = k / span, bx = Math.round(sx + dir * k), by = Math.round(sy - Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) * rise * h + u * u * h * 0.06);
      const t = u < 0.3 ? 3 : u < 0.65 ? 2 : 1;
      rect(bx, by, 1, t, BARK[k % 5 ? 0 : 1], m);
      if (k < 5 || hash(seed, i, k) < 0.62) continue;                          // strands, unevenly set
      const len = Math.round(h * (0.10 + 0.34 * hash(seed, k, i + 4)) * (0.6 + 0.6 * u)), pale = hash(k, seed, i) > (dir < 0 ? 0.45 : 0.62);
      for (let j = 0; j < len; j++) {
        const sway = j > len * 0.6 ? Math.round(Math.sin(tick * 0.018 + bx * 0.12)) : 0;
        if (j % 4 < 3) rect(bx + sway, by + t + j, 1, 1, WILLOW[j < 3 ? 0 : 1], m);
        if (j > 2 && j % 4 === 1) rect(bx + sway + (j % 8 < 4 ? 1 : -1), by + t + j, 1, 2, WILLOW[pale ? 2 : 1], m);
      }
    }
    // A thin cap of leaf along the bough's back, broken, so the crown has a soft rounded outline.
    for (let k = 5; k < span - 3; k += 3) if (hash(k, i, seed) > 0.3) { const u = k / span, by = Math.round(sy - Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) * rise * h + u * u * h * 0.06); rect(Math.round(sx + dir * k) - 1, by - 2, 3, 4, WILLOW[hash(i, k) > 0.6 ? 2 : 1], m); }
  }
}

// A carved balustrade from x0 to x1, with a thick post at each end; `broken` px drops its east end.
function balustrade(rect, x0, x1, feet, { h = 20, z = 0.33, broken = 0 } = {}) {
  const m = { z }, end = x1 - broken;
  rect(x0, feet - h, end - x0, 3, S.lipShade, m); rect(x0, feet - h, end - x0, 1, S.lip, m);
  rect(x0, feet - 3, x1 - x0, 3, S.base, m);
  for (let x = x0 + 9; x < end - 8; x += 9) { rect(x, feet - h + 3, 4, h - 6, S.base, m); rect(x - 1, feet - h + 9, 6, 4, S.light, m); rect(x, feet - h + 3, 1, h - 6, S.lipShade, m); }
  for (const px of broken ? [x0] : [x0, x1 - 8]) { rect(px, feet - h - 3, 8, h + 3, S.base, m); rect(px - 1, feet - h - 4, 10, 3, S.lipShade, m); rect(px - 1, feet - h - 4, 10, 1, S.lip, m); }
  for (let k = 0; k < broken; k += 5) { const bh = Math.max(2, Math.round((h - 4) * (1 - k / broken) * hash(x1, k))); rect(end + k, feet - 3 - bh, 4, bh, S.base, m); rect(end + k, feet - 3 - bh, 4, 1, S.lipShade, m); }
}

// An engaged column on the back wall.
function column(rect, x, top, feet, w = 14, z = 0.41) {
  const m = { z };
  rect(x - w / 2 - 3, feet - 8, w + 6, 8, S.lipShade, m);
  rect(x - w / 2, top + 10, w, feet - top - 18, S.base, m);
  rect(x - w / 2, top + 10, 2, feet - top - 18, S.light, m); rect(x + w / 2 - 2, top + 10, 2, feet - top - 18, S.dark, m);
  rect(x - 1, top + 12, 1, feet - top - 22, S.dark, m);
  rect(x - w / 2 - 4, top + 4, w + 8, 6, S.lipShade, m); rect(x - w / 2 - 6, top, w + 12, 4, S.lip, m);
}

// A stretch of back wall fallen open to the sky over [x0, x1): the masonry left standing under a
// stepped skyline from yl at the west edge through yd at its lowest to yr at the east.
function breach(rect, x0, x1, yl, yd, yr, bottom, seed) {
  const n = Math.ceil((x1 - x0) / 10);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), curve = u < 0.55 ? yl + (yd - yl) * Math.sin(u / 0.55 * Math.PI / 2) : yr + (yd - yr) * Math.sin((1 - u) / 0.45 * Math.PI / 2);
    const ragged = (hash(seed, i >> 1) - 0.5) * 44 + (hash(seed, i, 3) - 0.5) * 18;
    const y = Math.max(16, Math.round(curve + ragged * Math.sin(Math.PI * Math.min(1, u * 1.1)))), x = x0 + i * 10, w = Math.min(10, x1 - x);
    rect(x, y, w, bottom - y, NEAR, { z: 0.42 });
    rect(x, y, w, 2, S.lipShade, { z: 0.419 }); rect(x, y + 2, w, 1, NEAR_DARK, { z: 0.419 });
    for (let yy = y + 8 + (i % 2) * 4; yy < bottom; yy += 12) { rect(x, yy, w, 1, NEAR_DARK, { z: 0.419 }); if (hash(i, yy) > 0.5) rect(x + 4, yy - 8, 1, 8, NEAR_DARK, { z: 0.419 }); }
  }
}

// The Gardens' play solids: coursed indigo stone under a pale worn lip, silver bands down every
// climbable face, marble treads for shelves. `walls` are the back-wall spans that carry corbels.
function gardensSolids(rect, room, lips, seed, kit, walls = []) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: S, course: 9 });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, S.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, S.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  // A tarnished silver moulding runs down a climbable face, narrow mirror slips set in it.
  for (const f of kit.faces(room)) {
    const x = f.side < 0 ? f.x + 1 : f.x - 4, m = { z: 0.19, o: 1 };
    rect(x, f.y + 4, 4, f.h - 6, SILVER.dark, m); rect(f.side < 0 ? x : x + 3, f.y + 4, 1, f.h - 6, SILVER.base, m);
    for (let y = f.y + 8; y < f.y + f.h - 12; y += 16) { rect(x + 1, y, 2, 9, GLASS[2], m); rect(x + 1, y, 2, 1, SILVER.light, { ...m, e: 0.05 }); }
  }
  for (const s of kit.shelfRuns(room)) {
    const m = { z: 0.2, o: 1 };
    rect(s.x, s.y, s.w, 2, S.lip, { ...m, ny: -0.85 }); rect(s.x, s.y + 2, s.w, 6, S.base, m); rect(s.x, s.y + 8, s.w, 2, S.dark, m);
    for (let x = s.x + 6; x < s.x + s.w - 3; x += 13) rect(x, s.y + 3, 1, 5, S.dark, m);
    for (let x = s.x + 3; x < s.x + s.w - 2; x += 5) if (hash(x, s.y, seed) > 0.6) for (let j = 0, n = 3 + Math.floor(hash(x, seed) * 8); j < n; j++) rect(x + (j % 3 === 2 ? 1 : 0), s.y + 8 + j, 1, 1, LEAF[j % 3], { z: 0.188, o: 1 });
  }
  kit.stairRubble(rect, room);
  kit.supportShelves(rect, room, (r, x, top, bottom) => kit.chain(r, x, top > 8 ? top - 7 : top, bottom), walls);
}

// A stone arch rib under a shelf run between two piers, so the slab reads as a bridge's span.
function ribArch(rect, x0, x1, y, rise, z) {
  const half = (x1 - x0) / 2;
  for (let x = x0; x < x1; x++) {
    const u = (x - x0 - half) / half, d = Math.round(rise * (1 - Math.sqrt(Math.max(0, 1 - u * u))));
    rect(x, y, 1, d + 4, S.base, { z }); rect(x, y + d + 4, 1, 1, S.dark, { z });
  }
}

// Blind arches cut in a stair's flank, so a great flight stands on arches: [x, w, h] on y = feet.
function blindArches(rect, feet, list) {
  for (const [x, w, h] of list) archSpans(w, h).forEach((s, j) => {
    if (!s) return;
    rect(x + s[0], feet - h + j, s[1] - s[0], 1, S.dark, { z: 0.195, o: 1 });
    rect(x + s[0] - 1, feet - h + j, 2, 1, S.mortar, { z: 0.194, o: 1 }); rect(x + s[1] - 1, feet - h + j, 2, 1, S.lipShade, { z: 0.194, o: 1 });
  });
}

// The silver gate (passage 5-5): a tall mirror hung as a door, an almond eye on its head. Barred from
// the far side its glass is dark behind two crossed iron bars, a lock plate and a chain; open, its
// glass is lit like still water and the eye with it.
export function silverGate(rect, d, barred) {
  const w = 30, h = 50, x0 = d.x - 15, top = d.feet - h, m = { z: 0.25 };
  archRows(rect, x0 - 5, top - 6, w + 10, h + 6, SILVER.base, m);
  archRows(rect, x0 - 2, top - 2, w + 4, h + 2, SILVER.dark, m);
  archSpans(w, h).forEach((s, j) => {
    if (!s) return;
    const c = barred ? [0.05, 0.055, 0.10] : mix([0.20, 0.25, 0.38], [0.62, 0.70, 0.84], Math.abs(((j + 8) % 26) - 13) / 13 * 0.6 + (j / h) * 0.3);
    rect(x0 + s[0], top + j, s[1] - s[0], 1, c, { ...m, e: barred ? 0 : 0.2 });
    if (barred && j > 12) { const g = x0 + 24 - Math.round(j * 0.35); rect(g, top + j, 3, 1, GLASS[2], m); }   // a glint: it is glass
  });
  for (const px of [d.x - 19, d.x + 18]) for (let y = top + 14; y < d.feet - 6; y += 7) rect(px, y, 2, 3, SILVER.light, { ...m, e: 0.05 });
  rect(d.x - 3, top - 7, 7, 4, SILVER.base, m);
  for (const [dy, hw] of [[-15, 4], [-14, 7], [-13, 9], [-12, 10], [-11, 10], [-10, 10], [-9, 9], [-8, 7], [-7, 4]]) rect(d.x - hw, top + dy, hw * 2 + 1, 1, dy < -12 ? SILVER.light : SILVER.base, { ...m, e: 0.06 });
  for (const [dy, hw] of [[-13, 2], [-12, 5], [-11, 7], [-10, 5], [-9, 2]]) rect(d.x - hw, top + dy, hw * 2 + 1, 1, barred ? SILVER.dark : ENVY, { ...m, e: barred ? 0 : 0.4 });
  rect(d.x, top - 13, 1, 5, EMPTY, m); rect(d.x - 1, top - 12, 3, 3, EMPTY, m);
  if (barred) {
    for (const dir of [1, -1]) for (let k = -21; k <= 21; k++) {
      const y = d.feet - 25 + Math.round(k * 0.62) * dir;
      rect(d.x + k, y, 1, 5, [0.14, 0.14, 0.21], m); rect(d.x + k, y, 1, 1, IRON_LIGHT, { ...m, e: 0.1 });
    }
    for (const [sx, sy] of [[-21, -38], [18, -38], [-21, -12], [18, -12]]) { rect(d.x + sx, d.feet + sy - 3, 4, 9, SILVER.light, { ...m, e: 0.05 }); }
    rect(d.x - 5, d.feet - 28, 11, 12, SILVER.base, m); rect(d.x - 5, d.feet - 28, 11, 1, SILVER.light, { ...m, e: 0.08 }); rect(d.x - 1, d.feet - 24, 3, 3, EMPTY, m); rect(d.x, d.feet - 22, 1, 3, EMPTY, m);
    for (let k = 0; k < 11; k++) rect(d.x + 5 - (k % 2), d.feet - 16 + k, 2, 1, k % 3 ? IRON : IRON_LIGHT, m);
  }
  rect(d.x - 22, d.feet - 3, 44, 3, SILVER.base, m); rect(d.x - 22, d.feet - 3, 44, 1, SILVER.light, { ...m, e: 0.06 });
}

// The great round mirror, silver-framed, its glass broken from one blow at (bx, by): a ragged hole
// there, some shards fallen out altogether, the rest dark and cracked. The wall behind it is open,
// so the holes show the spires.
// `burst` (4.8d, phase two) leaves only teeth of glass round the frame.
function roundMirror(rect, cx, cy, r, bx, by, seed, burst = false) {
  rect = held(rect, 0.2);
  const n = 17, z = 0.415, edge = Array.from({ length: n }, (_, i) => -Math.PI + i * 2 * Math.PI / n + hash(seed, i) * 0.2);
  const hole = edge.map((_, i) => r * (0.20 + 0.30 * hash(seed, i, 2))), gone = new Set([2, 5, 6, 10, 14]);
  const kind = (x, y) => {
    const dx = x - bx, dy = y - by, dist = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx), i = 0;
    if (a < edge[0]) a += 2 * Math.PI;
    while (i < n - 1 && a >= edge[i + 1]) i++;
    const wide = (i < n - 1 ? edge[i + 1] : edge[0] + 2 * Math.PI) - edge[i], t = (a - edge[i]) / wide;
    // Each shard is a wedge: its point reaches furthest in at its middle.
    const inner = Math.max(hole[i] * (0.7 + 1.1 * Math.abs(t - 0.5)), gone.has(i) ? r * (0.62 + 0.2 * hash(i, seed)) : 0);
    if (dist < inner) return -1;
    if (burst && Math.hypot(x - cx, y - cy) < r * (0.97 - 0.30 * hash(i, seed, 4) * (1 - Math.abs(t - 0.5) * 1.6))) return -1;
    if (dist < inner + 1.5 || Math.min(t, 1 - t) * wide * dist < 0.8) return 3;
    return glassTone(Math.round(x - cx + 200), Math.round(y - cy + 200), seed + i * 3);
  };
  for (let y = -r; y <= r; y++) {
    const hw = Math.floor(Math.sqrt(r * r - y * y));
    for (let x = -hw; x <= hw;) {
      const k = kind(cx + x, cy + y); let v = x + 1;
      while (v <= hw && kind(cx + v, cy + y) === k) v++;
      if (k >= 0) rect(cx + x, cy + y, v - x, 1, k === 3 ? CRACK : GLASS[k], { z, e: k === 2 ? 0.03 : 0 });
      x = v;
    }
  }
  // The frame: a heavy ring, its inner bevel, beads and scrolled bosses.
  for (let y = -r - 14; y <= r + 14; y++) {
    const ho = Math.round(Math.sqrt(Math.max(0, (r + 14) ** 2 - y * y))), hi = Math.abs(y) < r ? Math.round(Math.sqrt(r * r - y * y)) : -1;
    const c = y < -r * 0.4 ? mix(SILVER.base, SILVER.light, 0.25) : y > r * 0.5 ? mix(SILVER.base, SILVER.dark, 0.4) : SILVER.base;
    if (hi < 0) { rect(cx - ho, cy + y, ho * 2 + 1, 1, c, { z: 0.41 }); continue; }
    rect(cx - ho, cy + y, ho - hi, 1, c, { z: 0.41 }); rect(cx + hi + 1, cy + y, ho - hi, 1, mix(c, SILVER.dark, 0.35), { z: 0.41 });
    rect(cx - hi - 2, cy + y, 2, 1, SILVER.dark, { z: 0.409 }); rect(cx + hi + 1, cy + y, 2, 1, SILVER.light, { z: 0.409 });
  }
  for (let i = 0; i < 64; i++) { const a = i * Math.PI / 32; rect(Math.round(cx + Math.cos(a) * (r + 8)) - 1, Math.round(cy + Math.sin(a) * (r + 8)) - 1, 2, 2, Math.sin(a) < 0 ? SILVER.light : SILVER.dark, { z: 0.408 }); }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + 0.26, ox = cx + Math.cos(a) * (r + 13), oy = cy + Math.sin(a) * (r + 13);
    for (let k = 0; k < 22; k++) { const b = a + k * 0.34, q = 7 - k * 0.28; rect(Math.round(ox + Math.cos(b) * q), Math.round(oy + Math.sin(b) * q), 2, 2, Math.sin(b) < 0 ? SILVER.light : SILVER.base, { z: 0.407 }); }
  }
}

// A flat pane of the fallen glass, leaning at rest against the wall with its upper corner snapped
// off: light bands across it and one bright edge.
function shard(rect, x, feet, w, h, lean, seed, z) {
  rect = held(rect, 0.2);
  const tones = [[0.17, 0.20, 0.32], [0.24, 0.28, 0.42], [0.33, 0.38, 0.54]];
  for (let j = 0; j < h; j++) {
    const t = j / h, px = Math.round(x + lean * t), cut = Math.max(0, Math.round((t - 0.7) / 0.3 * w * 0.7)), n = Math.max(1, w - cut);
    for (let u = lean > 0 ? 0 : cut; u < (lean > 0 ? n : w); u++) rect(px + u, feet - j - 1, 1, 1, tones[glassTone(u * 2, j * 2, seed)], { z });
    rect(lean > 0 ? px : px + w - 1, feet - j - 1, 1, 1, SILVER.light, { z, e: 0.2 }); rect(lean > 0 ? px + n - 1 : px + cut, feet - j - 1, 1, 1, SILVER.base, { z });
  }
  rect(x, feet - 1, w, 1, SILVER.base, { z });
}

// The dry fountain: a coursed basin with a rounded kerb, and on it a pedestal whose bowl's rim is the
// top the Vessel stands on. Both are solid, so both wear the floor's lit edge and lit sides.
function fountain(rect, seed) {
  const m = { z: 0.195, o: 1 };
  for (const [x0, x1, y0, y1] of [[352, 448, 240, 264], [384, 416, 216, 240]]) {
    rect(x0, y0, x1 - x0, y1 - y0, S.base, m);
    for (let y = y0 + 9, i = 0; y < y1; y += 7, i++) { rect(x0, y, x1 - x0, 1, S.mortar, m); for (let x = x0 + (i % 2 ? 14 : 7); x < x1 - 2; x += 14) rect(x, y + 1, 1, Math.min(6, y1 - y - 1), S.mortar, m); }
    rect(x0, y0 + 2, x1 - x0, 5, S.light, m); rect(x0, y0 + 7, x1 - x0, 1, S.dark, m);       // the kerb
    rect(x0, y0, x1 - x0, 2, S.lip, { ...m, ny: -0.85 });
    rect(x0, y0 + 2, 2, y1 - y0 - 2, S.lipShade, { ...m, nx: -0.7 }); rect(x1 - 2, y0 + 2, 2, y1 - y0 - 2, S.lipShade, { ...m, nx: 0.7 });
    if (y0 < 230) {
      // The pedestal: a round bowl under the rim, narrowing in shade to a fluted stem and its foot.
      rect(x0 + 2, y0 + 8, x1 - x0 - 4, y1 - y0 - 8, S.dark, m);
      for (const [y, hw, h] of [[8, 14, 2], [10, 12, 2], [12, 9, 2], [14, 6, 6], [20, 9, 2], [22, 13, 2]]) { rect(400 - hw, y0 + y, hw * 2, h, S.light, m); rect(400 - hw, y0 + y, 1, h, S.lipShade, m); }
      for (const x of [396, 400, 403]) rect(x, y0 + 14, 1, 6, S.dark, m);
      for (let x = x0 + 4; x < x1 - 3; x += 5) rect(x, y0 + 3, 2, 3, S.lipShade, m);
    } else {
      // The basin: carved panels, and two dry spouts with the pale stains their water left.
      for (const x of [356, 378, 402, 424]) { rect(x, y0 + 10, 20, 12, S.dark, m); rect(x + 1, y0 + 11, 18, 10, S.base, m); rect(x + 1, y0 + 11, 18, 1, S.lipShade, m); }
      for (const x of [366, 434]) { rect(x - 3, y0 + 10, 7, 6, S.light, m); rect(x - 3, y0 + 10, 7, 1, S.lip, m); rect(x - 2, y0 + 12, 1, 1, EMPTY, m); rect(x + 2, y0 + 12, 1, 1, EMPTY, m); rect(x - 1, y0 + 14, 3, 2, EMPTY, m); for (let k = -1; k < 2; k++) rect(x + k, y0 + 16, 1, 5 + (k ? 0 : 2), [0.46, 0.47, 0.60], m); }
      for (const [x, dy] of [[358, 6], [392, 5], [415, 7], [443, 6]]) blossom(rect, x, y0 + dy, true, 0.188);
    }
    for (let x = x0 + 5; x < x1 - 5; x += 6) if (hash(seed, x) > 0.62) for (let j = 0; j < 2 + hash(x, seed) * 7; j++) rect(x, y0 + 5 + j, 1, 1, LEAF[j % 3], { z: 0.19, o: 1 });
  }
}

// ---- Rooms -------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.25, 0.26, 0.40], fogTop: [0.42, 0.42, 0.64], fogBottom: [0.20, 0.19, 0.34],
  fogCentre: [0.78, 0.78, 0.97], fogFocus: [0.5, 0.42], fogStrength: 0.85,
  shaft: [0.80, 0.84, 16, 0.14], mist: 0.45, bloom: 0.85, bloomThreshold: 0.78,
};
const SHAFT = { ...LIGHT, ambient: [0.23, 0.24, 0.37], fogTop: [0.37, 0.37, 0.58] };
const glow = list => list.map(([x, y, r = 100, k = 1.0, c = DAY]) => ({ x, y, radius: r, color: c, intensity: k, shadow: false }));
function shrineLight(game, x, feet) {
  const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
  const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
  return lit ? { x, y: feet - 62, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
    : { x, y: feet - 50, radius: 50, color: [0.62, 0.60, 0.86], intensity: 0.5, shadow: false };
}

export const TERRACE_MIRRORS = [{ x: 640, feet: 240, w: 44, h: 96, seed: 4, cracked: 8, z: 0.34 }];
const FALSE_MIRROR = { x: 660, feet: 264, w: 34, h: 98, seed: 1, cracked: 0, plain: true, crest: true, z: 0.3 };
export const COURT_MIRRORS = [
  { x: 60, feet: 264, w: 34, h: 124, seed: 2 }, { x: 180, feet: 264, w: 36, h: 156, seed: 5 },
  { x: 300, feet: 264, w: 42, h: 178, seed: 7, cracked: 8 }, { x: 482, feet: 264, w: 28, h: 44, seed: 9, empty: true },
  { x: 608, feet: 264, w: 36, h: 150, seed: 11 }, FALSE_MIRROR,
  { x: 714, feet: 264, w: 40, h: 172, seed: 14, cracked: 8 }, { x: 886, feet: 216, w: 38, h: 130, seed: 16 },
];
// The corridor's mirrors stand on the stair they line, stepping down with it.
const corridorFloor = x => x < 160 ? 296 : x >= 480 ? 136 : 288 - Math.floor((x - 160) / 16) * 8;
export const CORRIDOR_MIRRORS = [[126, 34, 120], [196, 34, 150], [264, 30, 104], [332, 34, 134], [396, 30, 100], [458, 32, 88], [528, 34, 92]]
  .map(([x, w, h], i) => ({ x, feet: corridorFloor(x), w, h, seed: i * 3 + 2 }));

export const GARDENS_ROOMS = {
  "pale-terrace": {
    sky: [0.41, 0.41, 0.62], seed: 101, light: LIGHT, lanterns: [], furnaces: [],
    lights: () => glow([[260, 130, 170, 1.0], [480, 120, 170, 1.1], [760, 110, 150, 0.9], [640, 190, 70, 0.6], [204, 262, 60, 0.6], [880, 110, 80, 0.5]]),
    paint({ rect, room, tick, kit, game }) {
      // An open arcade: three bays over the canal, then the wall fallen away.
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 8, 580, 16, 288, [{ x: 100, y: 54, w: 70, h: 180 }, { x: 250, y: 40, w: 130, h: 222 }, { x: 430, y: 40, w: 130, h: 200 }], NEAR, { z: 0.42 });
        breach(rect, 580, 770, 60, 196, 16, 240, 101);
        kit.pierced(rect, 770, 952, 16, 160, [{ x: 800, y: 40, w: 46, h: 90, mullion: true }], NEAR, { z: 0.42 });
        for (const x of [235, 405, 575]) column(rect, x, 30, x < 320 ? 288 : 240);
        balustrade(rect, 250, 330, 288, { z: 0.41, h: 26 });
        balustrade(rect, 424, 506, 240, { z: 0.41, h: 24, broken: 26 }); balustrade(rect, 524, 570, 240, { z: 0.41, h: 24 });
        creeper(rect, 250, 380, 40, 60, 3); creeper(rect, 430, 560, 40, 46, 5); creeper(rect, 100, 170, 54, 40, 7); creeper(rect, 566, 586, 34, 130, 9, 0.405); creeper(rect, 744, 796, 18, 90, 12, 0.403);
        bough(rect, 586, 70, 0.5, 90, 11, 0.40, 5); bough(rect, 768, 62, 2.7, 46, 13, 0.40, 5);
      });
      willow(rect, 314, 288, 138, 56, 21, tick, 0.32); willow(rect, 706, 240, 136, 38, 23, tick, 0.33);
      cacheLayer(rect, room, "gardens-mirror", rect => {
        for (const s of [-1, 1]) for (let k = 0; k < 40; k++) rect(640 + s * (27 + Math.round(k * 0.25)) - 1, 200 + k, 3, 1, SILVER.dark, { z: 0.345 }); // its standing legs
        for (const m of TERRACE_MIRRORS) archMirror(rect, m);
        for (const [a, b, f, s] of [[244, 318, 288, 31], [572, 612, 240, 33], [668, 764, 240, 35], [84, 170, 288, 37], [800, 900, 160, 39]]) flowerBed(rect, a, b, f, s);
      });
      reflections(rect, game.player, TERRACE_MIRRORS, tick);
      gardensSolids(rect, room, this.lips, this.seed, kit);
      cacheLayer(rect, room, "gardens-front", rect => {
        balustrade(rect, 800, 900, 160, { z: 0.31, h: 16, broken: 20 });
        creeper(rect, 772, 800, 166, 66, 41, 0.185); creeper(rect, 806, 950, 164, 22, 43, 0.185); creeper(rect, 420, 560, 243, 14, 45, 0.185);
      });
    },
  },
  "reflecting-stair": {
    sky: [0.37, 0.37, 0.59], seed: 103, light: SHAFT, lanterns: [], furnaces: [],
    lights: () => glow([[230, 120, 160, 1.1], [410, 10, 130, 1.0], [60, 130, 60, 0.5, CANDLE], [456, 130, 70, 0.5], [570, 50, 70, 0.5]]),
    paint({ rect, room, kit }) {
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 8, 632, 0, 312, [{ x: 140, y: 26, w: 180, h: 290 }], NEAR, { z: 0.42 });
        column(rect, 132, 20, 312); column(rect, 330, 20, 312);
        // The broken spout the fall comes in by, over the arch.
        for (const [k, w] of [34, 30, 22].entries()) rect(279 - (w >> 1), 34 + k * 6, w, 6, k ? S.base : S.light, { z: 0.404 });
        rect(262, 32, 34, 2, S.lip, { z: 0.404 }); rect(270, 40, 18, 2, S.lip, { z: 0.403, e: 0.1 }); for (let y = 42; y < 60; y++) { rect(273, y, 12, 1, [0.60, 0.62, 0.80], { z: 0.402, e: 0.28 }); rect(277 + (y % 5 ? 0 : 1), y, 3, 1, [0.80, 0.82, 0.96], { z: 0.401, e: 0.3 }); }
        leaningPane(rect, { x: 356, y: 70, w: 32, h: 92, lean: 9, seed: 3 }); leaningPane(rect, { x: 440, y: 74, w: 26, h: 74, lean: -7, seed: 8 });
        leaningPane(rect, { x: 44, y: 34, w: 26, h: 66, lean: 8, seed: 6 });
        creeper(rect, 140, 320, 30, 70, 5); creeper(rect, 322, 338, 22, 200, 7, 0.405); creeper(rect, 124, 140, 22, 150, 9, 0.405);
        bough(rect, 144, 60, 0.9, 70, 15, 0.40, 5); bough(rect, 316, 90, 2.3, 60, 17, 0.40, 4);
      });
      gardensSolids(rect, room, this.lips, this.seed, kit, [[336, 500, 130]]);
      cacheLayer(rect, room, "gardens-front", rect => {
        balustrade(rect, 12, 92, 160, { z: 0.31, h: 14 });
        blindArches(rect, 312, [[256, 26, 44], [306, 28, 66], [360, 28, 92], [424, 28, 100], [472, 24, 100]]);
        flowerBed(rect, 116, 146, 312, 51); flowerBed(rect, 406, 440, 184, 53); flowerBed(rect, 530, 620, 72, 55);
        creeper(rect, 516, 632, 76, 60, 57, 0.185); creeper(rect, 20, 108, 164, 30, 59, 0.185);
      });
    },
  },
  "reflecting-stair-head": {
    sky: [0.39, 0.39, 0.61], seed: 107, light: SHAFT, lanterns: [], furnaces: [],
    lights: () => glow([[160, 80, 140, 1.0], [316, 190, 140, 0.55], [410, 340, 110, 0.7], [560, 70, 90, 0.8], [40, 190, 60, 0.5, CANDLE]]),
    paint({ rect, room, kit }) {
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 8, 632, 16, 320, [{ x: 108, y: 30, w: 84, h: 290 }, { x: 240, y: 30, w: 92, h: 290 }], NEAR, { z: 0.42 });
        for (const x of [99, 216, 342]) column(rect, x, 22, 320, 16);
        for (let y = 320; y < 360; y++) rect(320, y, 176, 1, [0.06, 0.065, 0.12].map(v => v + (360 - y) * 0.0015), { z: 0.41 });
        leaningPane(rect, { x: 410, y: 150, w: 28, h: 104, lean: -7, seed: 4 }); leaningPane(rect, { x: 40, y: 34, w: 24, h: 62, lean: 6, seed: 12 });
        creeper(rect, 108, 192, 34, 60, 5); creeper(rect, 240, 332, 34, 46, 7); creeper(rect, 208, 224, 26, 190, 9, 0.405);
        bough(rect, 334, 54, 2.4, 60, 17, 0.40, 4);
        // The broken bridge's piers and arch ribs, under its three spans.
        for (const [x0, x1] of [[96, 200], [240, 344], [384, 456]]) ribArch(rect, x0, x1, 122, 18, 0.3);
        for (const [x, b] of [[96, 290], [188, 320], [240, 320], [332, 320], [384, 360], [444, 360]]) {
          for (let y = 122; y < b; y += 6) rect(x + 1, y, 10, 6, mix([0.21, 0.21, 0.34], x > 360 ? [0.23, 0.23, 0.37] : [0.34, 0.34, 0.50], Math.min(1, (y - 122) / 190)), { z: 0.4, e: x > 360 ? 0.04 : 0.12 });
          for (let y = 150; y < b; y += 34) rect(x + 1, y, 10, 1, [0.20, 0.20, 0.33], { z: 0.399 });
        }
      });
      gardensSolids(rect, room, this.lips, this.seed, kit, [[8, 72, 160], [90, 460, 130], [320, 500, 360]]);
      cacheLayer(rect, room, "gardens-front", rect => {
        archMirror(rect, { x: 564, feet: 310, w: 44, h: 150, seed: 21, cracked: 8, z: 0.192 }); // the tower's great mirror, set in its face
        balustrade(rect, 560, 600, 112, { z: 0.31, h: 14, broken: 16 });
        flowerBed(rect, 508, 552, 112, 61); flowerBed(rect, 10, 34, 224, 63); flowerBed(rect, 304, 318, 320, 65);
        // The fall's catch pool, flush with the floor, and its spray.
        rect(262, 320, 36, 2, [0.46, 0.52, 0.70], { z: 0.188, o: 1, e: 0.3 }); rect(266, 322, 28, 1, [0.26, 0.31, 0.46], { z: 0.188, o: 1, e: 0.2 });
        for (const [x, w] of [[254, 5], [300, 6]]) rect(x, 318, w, 2, S.base, { z: 0.31 });
        for (let i = 0; i < 22; i++) { const dx = Math.round((hash(i, 5) - 0.5) * 34), dy = Math.round(hash(i, 9) * 12 * (1 - Math.abs(dx) / 20)); rect(279 + dx, 318 - dy, 2, 1, [0.72, 0.74, 0.90], { z: 0.311, e: 0.25 }); }
        creeper(rect, 498, 630, 116, 34, 67, 0.185); creeper(rect, 100, 196, 120, 24, 69, 0.185); creeper(rect, 244, 340, 120, 24, 71, 0.185);
      });
    },
  },
  "mirror-court": {
    sky: [0.41, 0.41, 0.62], seed: 109, light: LIGHT, lanterns: [], furnaces: [],
    gates: [3], // the false mirror draws itself, with no Up chevron
    lights: game => glow([[410, 120, 160, 1.1], [250, 70, 120, 0.8], [780, 110, 130, 1.0], [400, 210, 70, 0.6], [552, 120, 50, 0.4], [300, 190, 60, 0.4], [714, 170, 60, 0.4]]).concat(shrineLight(game, 120, 264)),
    paint({ rect, room, tick, kit, game }) {
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 8, 200, 16, 264, [], NEAR, { z: 0.42 });
        breach(rect, 200, 340, 16, 108, 22, 264, 109);
        kit.pierced(rect, 340, 952, 16, 264, [{ x: 350, y: 34, w: 96, h: 210 }, { x: 744, y: 40, w: 84, h: 196 }], NEAR, { z: 0.42 });
        for (const x of [92, 340, 456, 736, 840]) column(rect, x, 26, 264); // none behind the alcove: the Moth's sign there is a thin upright line
        for (const m of COURT_MIRRORS) if (!m.plain) archMirror(rect, m);
        // Boughs across the open arches, so they never read as glass.
        bough(rect, 204, 30, 0.75, 110, 5, 0.404, 6); bough(rect, 450, 60, 2.7, 100, 8, 0.404, 6); bough(rect, 744, 150, -0.4, 84, 19, 0.404, 5);
        creeper(rect, 8, 120, 18, 60, 11, 0.403); creeper(rect, 350, 446, 36, 44, 13); creeper(rect, 452, 470, 30, 130, 15, 0.403);
        creeper(rect, 744, 828, 42, 60, 17); creeper(rect, 832, 950, 18, 54, 18, 0.403);
        // The alcove: plain dark stone in an arch over the slab, kept quiet for the Moth (4.8c).
        archRows(rect, 522, 74, 60, 78, S.lipShade, { z: 0.402 }); archRows(rect, 526, 78, 52, 74, NEAR_DARK, { z: 0.399 });
      });
      // The false mirror: whole glass that takes no light, and a creeper out from behind its frame.
      cacheLayer(rect, room, "gardens-false", rect => {
        const lit = held(rect, 0.2);
        for (const [x, y, a, l, s] of [[645, 238, -2.05, 92, 1], [675, 206, -1.0, 78, 3]]) {
          const west = x < 660;
          const stem = bough(lit, x, y, a, l, 70 + s, 0.302, 4), mid = stem[Math.round(l * 0.45)];
          const out = stem.find(([px]) => west ? px < 638 : px > 681);
          if (out) rect(west ? 637 : 681, out[1] - 2, 2, 6, EMPTY, { z: 0.3025 });               // its shadow where it comes out
          for (const [pts, n] of [[stem, l], [bough(lit, mid[0], mid[1], west ? -2.9 : -0.15, 30, 80 + s, 0.302, 2), 30]]) for (const [k, [px, py]] of pts.entries()) {
            const big = k < n * 0.6;
            if (k % 5 === 2) { rect(px + (k % 10 < 5 ? 2 : big ? -4 : -2), py - 1, big ? 4 : 2, big ? 3 : 2, [0.22, 0.29, 0.32], { z: 0.301, e: 0.2 }); }
            if (k % 17 === 12) blossom(rect, px + 1, py - 2, big, 0.3005);
          }
        }
        archMirror(rect, FALSE_MIRROR);
        flowerBed(rect, 632, 644, 264, 77, 0.299); flowerBed(rect, 678, 692, 264, 79, 0.299);
      });
      reflections(rect, game.player, COURT_MIRRORS, tick);
      gardensSolids(rect, room, this.lips, this.seed, kit, [[450, 600, 220]]);
      kit.shrine(rect, 120, 264, tick, room.shrineState);
      cacheLayer(rect, room, "gardens-front", rect => {
        fountain(rect, 81);
        // Two stepped corbels carry the alcove's slab.
        for (const x of [524, 560]) for (const [k, w] of [20, 14, 8].entries()) { rect(x + k * 3, 168 + k * 6, w, 6, S.lipShade, { z: 0.19, o: 1 }); rect(x + k * 3, 168 + k * 6, w, 1, S.lip, { z: 0.19, o: 1 }); }
        for (const [a, b, f, s] of [[326, 350, 264, 83], [450, 476, 264, 85], [200, 214, 264, 86], [842, 866, 216, 87], [524, 540, 152, 88]]) flowerBed(rect, a, b, f, s);
        balustrade(rect, 906, 940, 216, { z: 0.31, h: 16 });
        for (const [x, w, h] of [[264, 12, 7], [318, 14, 8]]) { rect(x, 264 - h, w, h, S.base, { z: 0.29 }); rect(x, 264 - h, w, 1, S.lipShade, { z: 0.29 }); }
        creeper(rect, 838, 948, 219, 24, 89, 0.185);
      });
      // A draught behind the glass: now and then a petal drifts along the floor and in under its frame.
      const t = (room.age || tick) % 420;
      for (const [from, dy] of [[0, 0], [34, -5]]) if (t >= from && t < from + 150) {
        const u = (t - from) / 150, x = Math.round(590 + 56 * u);
        rect(x, Math.round(238 + dy + (20 - dy) * u + 3 * Math.sin(u * 9)), 3, 2, BLOOM, { z: x > 637 ? 0.303 : 0.298, e: 0.36 });
      }
    },
  },
  "silvered-corridor": {
    sky: [0.37, 0.37, 0.59], seed: 113, light: SHAFT, lanterns: [{ x: 300, top: 16, at: 70 }], furnaces: [],
    lights: () => glow([[60, 110, 120, 1.0], [264, 190, 70, 0.5], [396, 130, 70, 0.5], [580, 100, 80, 0.7], [68, 268, 60, 0.6]]),
    paint({ rect, room, tick, kit, game }) {
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 8, 632, 16, 296, [{ x: 22, y: 44, w: 72, h: 170 }, { x: 604, y: 30, w: 22, h: 70 }], NEAR, { z: 0.42 });
        for (const x of [158, 230, 298, 366, 426, 490]) column(rect, x, 22, corridorFloor(x) + 8, 10);
        for (const m of CORRIDOR_MIRRORS) { archMirror(rect, m); if (m.x > 160 && m.x < 480) rect(m.x - (m.w >> 1) - 5, m.feet, (m.w >> 1) + 5, 10, S.lipShade, { z: 0.406 }); } // a plinth where the stair falls away
        creeper(rect, 22, 94, 46, 60, 5); creeper(rect, 150, 480, 17, 30, 7, 0.403);
        bough(rect, 20, 90, 0.6, 80, 9, 0.404, 5);
      });
      reflections(rect, game.player, CORRIDOR_MIRRORS, tick);
      gardensSolids(rect, room, this.lips, this.seed, kit);
      cacheLayer(rect, room, "gardens-front", rect => {
        blindArches(rect, 336, [[300, 30, 60], [368, 34, 100], [440, 36, 136], [520, 36, 160], [580, 30, 160]]);
        flowerBed(rect, 12, 40, 296, 91); flowerBed(rect, 98, 116, 296, 92); flowerBed(rect, 606, 628, 136, 93);
      });
    },
  },
  "behind-the-glass": {
    sky: [0.35, 0.35, 0.57], seed: 127, light: { ...SHAFT, ambient: [0.24, 0.24, 0.36] }, lanterns: [], furnaces: [],
    gates: [1],
    lights: () => glow([[220, 240, 80, 1.0], [366, 160, 80, 0.8], [412, 248, 60, 0.8, CANDLE]]),
    paint({ rect, room, tick, kit, game }) {
      cacheLayer(rect, room, "gardens-back", rect => {
        kit.pierced(rect, 96, 544, 72, 288, [{ x: 320, y: 90, w: 76, h: 128, mullion: true }, { x: 120, y: 110, w: 40, h: 84 }], NEAR, { z: 0.42 });
        creeper(rect, 320, 396, 94, 44, 5); creeper(rect, 100, 290, 73, 40, 7, 0.403); creeper(rect, 420, 540, 73, 50, 9, 0.403);
        for (const x of [180, 300, 420]) column(rect, x, 80, 288, 12);
        archMirror(rect, { x: 138, feet: 288, w: 34, h: 84, seed: 23, cracked: 7 }); // the saint (4.8e) has the east end
        // Frames stacked against the wall, and one covered glass.
        for (const [x, w, h] of [[256, 30, 70], [270, 24, 52]]) { rect(x, 288 - h, w, h, SILVER.dark, { z: 0.36 }); rect(x + 3, 291 - h, w - 6, h - 6, NEAR_DARK, { z: 0.36 }); rect(x, 288 - h, w, 1, SILVER.base, { z: 0.36 }); }
        for (let j = 0; j < 64; j++) rect(298 - (j >> 4), 224 + j, 30 + (j >> 3), 1, [0.36, 0.37, 0.48].map(v => v * (0.72 + 0.28 * hash(j >> 4, 3))), { z: 0.35 });
        rect(298, 223, 30, 2, [0.52, 0.53, 0.64], { z: 0.35 });
        for (const x of [304, 313, 322]) rect(x, 228, 1, 58, [0.22, 0.23, 0.34], { z: 0.349 });
        // The false mirror from behind: thin glass the court's light comes through, on a bare timber back.
        archRows(rect, 199, 182, 42, 106, [0.24, 0.19, 0.21], { z: 0.26, e: 0.1 }); archRows(rect, 201, 184, 38, 104, SILVER.dark, { z: 0.259 });
        const back = archSpans(34, 98);
        back.forEach((s, j) => s && rect(203 + s[0], 186 + j, s[1] - s[0], 1, mix([0.22, 0.26, 0.40], [0.48, 0.54, 0.70], j / 98), { z: 0.255, e: 0.16 }));
        // A thin batten down each side and one across the foot (nothing over the lit middle: this is
        // the way out), and the creeper's root coming in round its side.
        for (const x of [204, 233]) rect(x, 212, 3, 74, [0.24, 0.19, 0.21], { z: 0.25, e: 0.1 });
        rect(202, 276, 36, 4, [0.24, 0.19, 0.21], { z: 0.249, e: 0.1 });
        for (const [px, py] of bough(held(rect, 0.2), 243, 284, -1.75, 74, 91, 0.249, 4)) if (py % 6 === 2) rect(px + (py % 12 < 6 ? 2 : -3), py, 4, 2, [0.22, 0.29, 0.32], { z: 0.2485, e: 0.2 });
      });
      gardensSolids(rect, room, this.lips, this.seed, kit, [[370, 444, 290]]);
      // The silvering bench: legs to the floor, a pane half silvered, a dish and a candle.
      const m = { z: 0.28 };
      for (const x of [380, 434]) rect(x, 270, 4, 18, S.lipShade, m);
      rect(386, 258, 20, 6, SILVER.base, m); rect(386, 258, 10, 1, SILVER.light, { ...m, e: 0.1 }); rect(422, 259, 10, 5, SILVER.dark, m); rect(422, 259, 10, 1, SILVER.light, m);
      rect(412, 256, 3, 8, BLOOM, m); rect(412, 253, 2, 3, [1.0, 0.66, 0.30], { z: 0.28, e: 0.9 + 0.1 * Math.sin(tick * 0.2) });
      const d = room.doors[0], p = game.player;
      if (p.b.grounded && Math.abs(p.x - d.x) <= 10) chevron(rect, { x: d.x, mode: "enter" }, 182, tick, true);
    },
  },
  "shattered-hall": {
    sky: [0.39, 0.39, 0.61], seed: 131, light: { ...LIGHT, fogFocus: [0.5, 0.38] }, lanterns: [], furnaces: [],
    lights: () => glow([[350, 110, 150, 1.1], [320, 250, 120, 0.7], [80, 190, 60, 0.5, CANDLE], [560, 190, 60, 0.5]]),
    paint({ rect, room, kit, tick }) {
      const syrinx = room.actors?.find(a => a.kind === "syrinx"), burst = Boolean(syrinx && syrinx.burstAt !== null);
      // When she falls every mirror goes dark but the one she kneels to (syrinx-art.js).
      const dark = Boolean(syrinx && !syrinx.alive && (syrinx.spent || (syrinx.sinkFrom === null && syrinx.timer >= 12)));
      cacheLayer(rect, room, `gardens-back${burst ? "-burst" : ""}${dark ? "-dark" : ""}`, rect => {
        const lit = rect, shade = dark ? (x, y, w, h, c, m) => lit(x, y, w, h, c.map(v => v * 0.34), { ...m, e: 0 }) : lit;
        // The back wall, open behind the great mirror.
        const cx = 312, cy = 144, r = 104, lancets = [[62, 52, 44, 128], [516, 84, 36, 96]];
        for (let y = 16; y < 312; y++) {
          const hw = Math.abs(y - cy) < r ? Math.floor(Math.sqrt(r * r - (y - cy) ** 2)) : -1;
          const holes = lancets.flatMap(([lx, ly, lw, lh]) => { const s = y >= ly && y < ly + lh ? archSpans(lw, lh)[y - ly] : null; return s ? [[lx + s[0], lx + s[1]]] : []; });
          if (hw >= 0) holes.push([cx - hw, cx + hw + 1]);
          let from = 32;
          for (const [a, b] of holes.sort((p, q) => p[0] - q[0])) { rect(from, y, a - from, 1, NEAR, { z: 0.42 }); from = b; }
          rect(from, y, 608 - from, 1, NEAR, { z: 0.42 });
        }
        for (let y = 28; y < 312; y += 14) for (let x = 32 + (y % 28 ? 14 : 0); x < 600; x += 30) {
          if ((x + 15 - cx) ** 2 + (y - cy) ** 2 < (r + 34) ** 2 || lancets.some(([lx, ly, lw, lh]) => x + 30 > lx - 4 && x < lx + lw + 4 && y + 14 > ly && y < ly + lh + 4)) continue;
          const w = Math.min(29, 608 - x);
          rect(x, y, w, 1, NEAR_DARK, { z: 0.419 }); rect(x, y, 1, 14, NEAR_DARK, { z: 0.419 });
          if (hash(x, y) > 0.7) rect(x + 2, y + 2, w - 3, 11, mix(NEAR, S.light, 0.14), { z: 0.419 });
        }
        for (const x of [146, 482]) column(rect, x, 24, 312, 18);
        for (const [lx, ly, lw, lh] of lancets) {
          archSpans(lw, lh).forEach((s, j) => { if (s) { rect(lx + s[0] - 3, ly + j, 3, 1, S.lipShade, { z: 0.415 }); rect(lx + s[1], ly + j, 3, 1, S.light, { z: 0.415 }); } });
          rect(lx + (lw >> 1) - 1, ly + 12, 3, lh - 12, NEAR, { z: 0.415 }); rect(lx - 5, ly + lh, lw + 10, 4, S.lipShade, { z: 0.415 });
        }
        roundMirror(shade, cx, cy, r, 350, 116, 131, burst);
        // Cracks run on out of the frame into the wall.
        for (const [x, y, a, n, s] of [[424, 84, -0.5, 60, 1], [430, 170, 0.35, 54, 2], [200, 70, 3.6, 46, 3]]) {
          let px = x, py = y, b = a;
          for (let k = 0; k < n; k++) { b += (hash(s, k) - 0.5) * 0.7; px += Math.cos(b); py += Math.sin(b); rect(Math.round(px), Math.round(py), 1, 1, NEAR_DARK, { z: 0.413 }); }
        }
        bough(rect, 604, 268, 3.7, 110, 21, 0.404, 6); bough(rect, 600, 60, 2.7, 84, 23, 0.404, 5); bough(rect, 36, 210, -1.1, 70, 25, 0.404, 5);
        creeper(rect, 34, 130, 18, 60, 27, 0.403); creeper(rect, 520, 606, 18, 110, 29, 0.403);
        // The fallen glass, banked on the east side, dim and flat against the wall.
        for (const [x, w, h, l, s] of [[494, 17, 38, 20, 1], [532, 15, 30, 11, 2], [174, 14, 26, 12, 4], [470, 7, 9, 4, 5], [526, 8, 7, -3, 6], [558, 6, 10, 3, 7], [588, 13, 46, 9, 10], [116, 9, 30, -8, 11], [452, 5, 6, 2, 8], [164, 6, 8, -3, 9]]) shard(shade, x, 312, w, h, l, s, 0.40);
        flowerBed(rect, 500, 532, 312, 95, 0.39); flowerBed(rect, 590, 606, 312, 96, 0.39); flowerBed(rect, 34, 80, 312, 97, 0.39); flowerBed(rect, 160, 196, 312, 99, 0.39);
      });
      shatteredStone(rect, dark ? 0.5 : 1);
      // Syrinx (4.8d): seen first in the glass; and a crack of the great mirror lights for each reflection standing.
      if (syrinx) drawSyrinxInGlass(rect, syrinx, tick);
      if (syrinx?.alive && !burst) syrinx.reflections.forEach((q, i) => {
        let px = 350, py = 116, b = [2.5, 0.75, 3.7][i % 3]; const lit = Math.min(1, (tick - q.born) / 30);
        for (let k = 0; k < 92 * lit; k++) { b += (hash(q.born % 89, k >> 2) - 0.5) * 0.12; px += Math.cos(b); py += Math.sin(b); if (Math.hypot(px - 312, py - 144) > 103) break; rect(Math.round(px), Math.round(py), 1, 1, [0.80, 0.86, 1.0], { z: 0.4, e: 0.6 }); }
      });
      // The glass gone, the frame itself keeps the count: an arc of its rim for each one standing.
      if (syrinx?.alive && burst) syrinx.reflections.forEach((q, i) => { const n = 46 * Math.min(1, (tick - q.born) / 30); for (let k = 0; k < n; k++) { const b = [2.2, 0.35, 4.2][i % 3] + k * 0.0125; rect(Math.round(312 + Math.cos(b) * 106), Math.round(144 + Math.sin(b) * 106), 2, 2, [0.80, 0.86, 1.0], { z: 0.4, e: 0.6 }); } });
      gardensSolids(rect, room, this.lips, this.seed, kit, [[32, 104, 260], [552, 608, 260]]);
      shatteredFloor(rect);
      cacheLayer(rect, room, "gardens-front", rect => {
        flowerBed(rect, 36, 60, 232, 101); flowerBed(rect, 574, 604, 232, 103);
        for (const [x, w] of [[214, 5], [262, 3], [408, 6], [430, 4], [470, 5]]) { rect(x, 310, w, 2, GLASS[2], { z: 0.27 }); rect(x, 310, w, 1, SILVER.base, { z: 0.27, e: 0.04 }); } // splinters on the floor
      });
    },
  },
};
