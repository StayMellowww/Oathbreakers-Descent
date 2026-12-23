// The Ruby Sanctum (the Lust wing, Milestone 4.9b), drawn in code against the locked Sanctum room
// studies (refs/locked/sanctum-*.png and their lock notes): indigo stone, white wax run over every
// edge, banks of candles of which only some burn, torn crimson hangings, soot that climbs from each
// flame, all side-on. Flames stay small and on a wick. Painted by quarry-art.js paintQuarry.
//   Votive Aisle    one long lit bank and one broken cold one, the great arch off-centre, candle-wheels
//   Candle Tiers    (head and foot) two flights on raking arches, one thin fall down the whole stack
//   Votive Niche    the watchman's cell in the rock under the tiers
//   Pyre Altar      the altar under its wax, the row of confessional stalls, the trough, the forge's gate
//   Heart-Forge     the iron heart-censer on its chains, the broken round window, dark wall behind the fight
import { forgeFloor, forgeStone, forgeVotives } from "./hall-art.js";
import { hushed } from "./ignis.js";
import { archSpans, hash } from "./materials.js";
import { cacheLayer } from "./hub-detail.js";
import { chevron } from "./hub-art.js";
import { REST_TICKS } from "./practice.js";

export const SANCTUM_STONE = {
  base: [0.175, 0.16, 0.31], light: [0.24, 0.22, 0.41], dark: [0.10, 0.09, 0.185],
  mortar: [0.07, 0.06, 0.135], lip: [0.62, 0.58, 0.77], lipShade: [0.34, 0.31, 0.50],
};
const S = SANCTUM_STONE;
const NEAR = [0.18, 0.16, 0.31], NEAR_DARK = [0.115, 0.10, 0.205], NEAR_LIT = [0.23, 0.205, 0.38], EMPTY = [0.03, 0.025, 0.05];
const WAX = [[0.90, 0.87, 0.82], [0.70, 0.66, 0.69], [0.44, 0.40, 0.52]];
const CLOTH = [[0.28, 0.045, 0.11], [0.48, 0.075, 0.155], [0.68, 0.13, 0.21]], CLOTH_E = 0.17;
const IRON = [0.21, 0.195, 0.30], IRON_DARK = [0.11, 0.10, 0.165], IRON_LIT = [0.56, 0.53, 0.70];
const HEART_IRON = [0.085, 0.075, 0.13], HEART_SHADE = [0.05, 0.045, 0.08];
const WOOD = [[0.17, 0.115, 0.16], [0.30, 0.21, 0.25], [0.48, 0.36, 0.39]];
const ROOT = [[0.15, 0.13, 0.20], [0.27, 0.24, 0.34]], LEAF = [[0.20, 0.19, 0.28], [0.33, 0.31, 0.42], [0.58, 0.55, 0.64]];
const BONE = [0.80, 0.76, 0.74], SOOT = [0.055, 0.045, 0.085], RUBY = [0.46, 0.07, 0.16];
const FLAME = [1.0, 0.57, 0.22], CORE = [1.0, 0.92, 0.68], CANDLE = [1.0, 0.70, 0.42], DUSK = [0.80, 0.72, 0.97];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---- Wax, flame and cloth ----------------------------------------------------------------------

// Candles along y = base over [x0, x1): crowded, uneven, gathered in clusters. `share` of the
// clusters burn; the rest stand cold.
function candles(x0, x1, base, seed, share, tall = 12) {
  const out = [];
  for (let x = x0, i = 0; x < x1 - 2; i++) {
    const w = hash(seed, i, 1) > 0.6 ? 3 : 2, peak = 0.45 + 0.55 * Math.abs(Math.sin(i * 0.55 + seed));
    const h = Math.max(3, Math.round(tall * peak * (0.45 + 0.55 * hash(seed, i, 2))));
    out.push({ x, y: base, w, h, lit: hash(seed, Math.floor(i / 5), 3) < share && hash(seed, i, 4) > 0.25 });
    x += w + 1 + Math.floor(hash(seed, i, 5) ** 2 * 7);
  }
  return out;
}
function waxCandle(rect, c, z, dim = false) {
  const top = c.y - c.h, e = c.lit ? 0.34 : dim ? 0 : 0.1, [a, b] = dim ? [mix(WAX[2], NEAR, 0.25), mix(WAX[2], NEAR, 0.6)] : c.lit ? [WAX[0], WAX[1]] : [WAX[1], WAX[2]];
  rect(c.x, top, c.w, c.h, a, { z, e }); rect(c.x + c.w - 1, top + 1, 1, c.h - 1, b, { z, e: e * 0.6 });
  if (c.lit) rect(c.x, top, c.w, 2, [1.0, 0.86, 0.66], { z, e: 0.5 });
  else rect(c.x + (c.w >> 1), top - 1, 1, 1, EMPTY, { z });
  if (!dim && hash(c.x, c.h) > 0.6) rect(c.x - 1, c.y - Math.max(2, c.h >> 1), 1, Math.max(2, c.h >> 1), WAX[1], { z, e: e * 0.8 });
}
// The flames of a list of candles, live: each leans and dips on its own beat.
function flames(rect, list, tick, camX, z) {
  for (const c of list) {
    if (!c.lit || c.x < camX - 6 || c.x > camX + 646) continue;
    const beat = Math.floor((tick + c.x * 7) / 6), f = 0.82 + 0.18 * hash(c.x, beat), h = 3 + (hash(beat, c.x, 2) > 0.55 ? 1 : 0), x = c.x + (c.w >> 1), y = c.y - c.h;
    rect(x, y - h, 1, h, FLAME, { z, e: 0.95 * f }); rect(x, y - 2, 1, 2, CORE, { z, e: 1.1 * f });
    if (c.w > 2) rect(x - 1, y - 2, 1, 1, FLAME, { z, e: 0.8 * f });
  }
}
// Wax run over an edge at y: a pooled lip, and tongues of uneven length that narrow to a drop.
function waxRun(rect, x0, x1, y, len, seed, { z = 0.185, o = 1, lit = 0.16 } = {}) {
  const m = { z, o, e: lit }, dim = { z, o, e: lit * 0.5 };
  for (let x = x0, i = 0; x < x1; i++) {
    const w = Math.min(x1 - x, 3 + Math.floor(hash(seed, i, 1) * 4)), edge = Math.min(1, (x - x0 + 5) / 16, (x1 - x + 1) / 16);
    const n = Math.max(2, Math.round(len * edge * (hash(seed, i, 2) > 0.45 ? 0.35 + 0.65 * hash(i, seed) : 0.16))), half = Math.max(0, Math.round(n * 0.5) - 3);
    rect(x, y, w, 3, WAX[0], m);
    if (half) { rect(x, y + 3, w, half, WAX[0], m); rect(x + w - 1, y + 3, 1, half, WAX[2], dim); }
    const iw = Math.max(1, w - 2);
    rect(x + 1, y + Math.round(n * 0.5), iw, Math.ceil(n * 0.5), WAX[1], m);
    if (n > 8) { rect(x + 1, y + n, Math.min(2, iw), 2, WAX[0], m); rect(x + iw, y + Math.round(n * 0.6), 1, Math.round(n * 0.4), WAX[2], dim); }
    x += w + (hash(seed, i, 6) > 0.8 ? 2 : 0);
  }
}
// Soot climbing the wall over a flame at (x, y): a narrow dark plume, soft at its sides.
function soot(rect, x, y, w, h, seed, z = 0.4145) {
  // Narrow at the flame's tip, wider and fainter as it climbs.
  for (let j = 0; j < h; j += 3) {
    const u = j / h, half = 1 + w * 0.45 * u ** 0.8, cx = x + Math.sin(j * 0.07 + seed) * 2 * u, c = mix(SOOT, NEAR_DARK, 0.5 + 0.45 * u);
    for (let px = Math.round(cx - half); px < cx + half; px += 2) if (hash(px, j, seed) > u * 0.9) rect(px, y - j - 3, 2, 3, c, { z });
  }
}
// A crimson hanging from a rod at (x, y): folds down its length, a torn foot, a rent or two.
function hanging(rect, x, y, w, len, seed, z = 0.39, rod = true) {
  const m = { z, e: CLOTH_E };
  if (rod) { rect(x - 3, y - 2, w + 6, 2, IRON, m); rect(x - 3, y - 2, w + 6, 1, IRON_LIT, m); rect(x - 4, y - 3, 2, 4, IRON_LIT, m); rect(x + w + 2, y - 3, 2, 4, IRON_LIT, m); }
  for (let u = 0; u < w; u++) {
    const fold = Math.sin(u * 1.05 + seed) + 0.5 * Math.sin(u * 0.43 + seed * 2), c = fold > 0.6 ? CLOTH[2] : fold > -0.5 ? CLOTH[1] : CLOTH[0];
    const tear = Math.round((hash(seed, u >> 2) * 0.26 + hash(seed, u, 9) * 0.05 + (u < 4 || u > w - 4 ? 0.1 : 0)) * len), n = len - tear;
    const rent = hash(seed, u >> 1, 4) > 0.82 ? [Math.round(len * (0.45 + 0.2 * hash(seed, u >> 1))), 5 + Math.round(hash(u >> 1, seed) * 10)] : null;
    if (rent && rent[0] + rent[1] < n - 4) { rect(x + u, y, 1, rent[0], c, m); rect(x + u, y + rent[0] + rent[1], 1, n - rent[0] - rent[1], c, m); }
    else rect(x + u, y, 1, n, c, m);
    rect(x + u, y, 1, 3, CLOTH[0], m); if (n > 12) rect(x + u, y + n - 2, 1, 2, CLOTH[0], m);
  }
}
// A bank of votives: stone steps behind the play line, [left, right] inset per step, candles along
// each. Darker at its edges than the floor, so it never reads as a stair to climb.
function bank(x0, x1, feet, steps, inset, seed, share, cold = false) {
  const tiers = Array.from({ length: steps }, (_, k) => ({ x0: x0 + k * inset[0], x1: x1 - k * inset[1], y: feet - 9 - k * 13 }));
  return { x0, x1, feet, tiers, seed, cold, candles: tiers.flatMap((t, k) => candles(t.x0 + 3, t.x1 - 2, t.y, seed * 10 + k, share, 11 + k * 2)) };
}
function drawBank(rect, b) {
  for (let k = b.tiers.length - 1; k >= 0; k--) {
    const t = b.tiers[k], z = 0.385 - k * 0.0005, m = { z }, face = b.cold ? NEAR_LIT : S.light;
    rect(t.x0, t.y, t.x1 - t.x0, b.feet - t.y, face, m); rect(t.x0, t.y, t.x1 - t.x0, 2, b.cold ? S.lipShade : mix(S.lipShade, S.lip, 0.35), m); rect(t.x0, t.y + 10, t.x1 - t.x0, 3, NEAR_DARK, m);
    rect(t.x0, t.y, 1, b.feet - t.y, S.lipShade, m); rect(t.x1 - 1, t.y, 1, b.feet - t.y, NEAR_DARK, m);
    for (let x = t.x0 + 12; x < t.x1 - 12; x += 19) rect(x + (k % 2) * 8, t.y + 3, 1, 8, NEAR_DARK, m);
    if (!b.cold) waxRun(rect, t.x0 + 14, t.x1 - 14, t.y, 9, b.seed + k, { z: z - 0.001, o: 0, lit: 0.12 });
  }
  for (const c of b.candles) waxCandle(rect, c, 0.38, b.cold);
}

// ---- Stone, roots and iron ---------------------------------------------------------------------

// Faint coursing on a stretch of back wall, kept off its openings ({ x, y, w, h }).
function coursing(rect, x0, x1, y0, y1, skip, seed) {
  const clear = (x, y, w, h) => !skip.some(o => x + w > o.x - 4 && x < o.x + o.w + 4 && y + h > o.y - 2 && y < o.y + o.h + 4);
  for (let y = y0, r = 0; y < y1 - 4; y += 13, r++) for (let x = x0 + (r % 2 ? -12 : 0); x < x1; x += 26) {
    const a = Math.max(x0, x), w = Math.min(x + 26, x1) - a, h = Math.min(13, y1 - y);
    if (w < 3 || !clear(a, y, w, h)) continue;
    const v = hash(seed, x, y);
    if (v > 0.72) rect(a + 1, y + 1, w - 2, h - 2, mix(NEAR, S.light, 0.16), { z: 0.419 }); else if (v < 0.12) rect(a + 1, y + 1, w - 2, h - 2, NEAR_DARK, { z: 0.419 });
    rect(a, y, w, 1, NEAR_DARK, { z: 0.4185 }); rect(a, y, 1, h, NEAR_DARK, { z: 0.4185 });
  }
}
// The back wall over [x0, x1) × [y0, y1) with its arched openings, mouldings round them.
function wall(rect, kit, x0, x1, y0, y1, openings, seed) {
  kit.pierced(rect, x0, x1, y0, y1, openings, NEAR, { z: 0.42 });
  coursing(rect, x0, x1, y0, y1, openings, seed);
  for (const o of openings) {
    const inner = archSpans(o.w, o.h);
    archSpans(o.w + 8, o.h + 4).forEach((s, j) => {
      if (!s) return;
      const y = o.y - 4 + j, left = o.x - 4 + s[0], right = o.x - 4 + s[1], hole = inner[j - 4];
      if (!hole) return rect(left, y, right - left, 1, S.base, { z: 0.415 });
      rect(left, y, o.x + hole[0] - left, 1, S.base, { z: 0.415 }); rect(left, y, 1, 1, S.lipShade, { z: 0.414 });
      rect(o.x + hole[1], y, right - o.x - hole[1], 1, S.light, { z: 0.415 }); rect(right - 1, y, 1, 1, S.dark, { z: 0.414 });
    });
  }
}
// Blind arches in a back wall: [x, w, h, feet].
function blind(rect, list) {
  for (const [x, w, h, f] of list) archSpans(w, h).forEach((s, j) => {
    if (!s) return;
    rect(x + s[0], f - h + j, s[1] - s[0], 1, NEAR_DARK, { z: 0.417 }); rect(x + s[0] - 2, f - h + j, 2, 1, S.base, { z: 0.416 }); rect(x + s[1], f - h + j, 2, 1, S.light, { z: 0.416 });
  });
}
// A slim clustered pier: three shafts, a moulded base and a leafed capital.
function pier(rect, x, top, feet, z = 0.408) {
  const m = { z };
  rect(x - 8, top + 12, 16, feet - top - 20, S.dark, m);
  for (const [dx, w] of [[-8, 4], [-3, 6], [4, 4]]) { rect(x + dx, top + 12, w, feet - top - 20, S.base, m); rect(x + dx, top + 12, 1, feet - top - 20, S.lipShade, m); }
  rect(x - 10, top + 6, 20, 6, S.light, m); rect(x - 12, top, 24, 6, S.base, m); rect(x - 12, top, 24, 1, S.lip, m);
  for (let k = -9; k < 9; k += 5) rect(x + k, top + 8, 3, 3, S.lipShade, m);
  rect(x - 11, feet - 8, 22, 8, S.base, m); rect(x - 11, feet - 8, 22, 1, S.lipShade, m); rect(x - 13, feet - 3, 26, 3, S.light, m);
}
// A root from (x, y), thinning as it goes, with a few rootlets and pale leaves.
function root(rect, x, y, angle, len, seed, z = 0.4, thick = 4, leafy = true) {
  let a = angle;
  for (let k = 0; k < len; k++) {
    a += (hash(seed, k) - 0.5) * 0.26; x += Math.cos(a); y += Math.sin(a);
    const t = Math.max(1, Math.round(thick * (1 - k / len))), px = Math.round(x), py = Math.round(y);
    rect(px, py, t, t, ROOT[0], { z }); rect(px, py, t, 1, ROOT[1], { z });
    if (leafy && k % 7 === 3 && hash(seed, k, 5) > 0.35) { const l = LEAF[hash(k, seed) > 0.6 ? 2 : 1], s = k % 2 ? t + 1 : -3; rect(px + s, py, 3, 2, l, { z, e: 0.08 }); rect(px + s + 1, py - 1, 1, 1, l, { z, e: 0.08 }); }
    if (k % 19 === 12) for (let j = 0, n = 4 + Math.floor(hash(k, seed, 7) * 12); j < n; j++) rect(px + Math.round(Math.sin(j * 0.6 + k)), py + t + j, 1, 1, ROOT[j % 3 ? 0 : 1], { z });
  }
}
// Pale hanging growth under an edge: thin lilac-grey strands with bone flowers.
function strands(rect, x0, x1, y, len, seed, z = 0.36, o = 0, arch = null) {
  const k = o ? 1 : 0, spans = arch?.w && archSpans(arch.w, arch.h); // paler over the floor's own face
  for (let x = x0; x < x1; x += 4) {
    if (hash(seed, x) < 0.42) continue;
    // In an arch each strand hangs from the arch's own edge.
    const from = arch?.top ? arch.top(x) : arch ? arch.y + spans.findIndex(s => s && x - arch.x > s[0] + 1 && x - arch.x < s[1] - 2) : y, off = Math.floor(hash(x, seed, 9) * 14);
    if (arch && from < arch.y) continue;
    for (let j = 0, cx = x, n = Math.floor(len * (0.25 + 0.75 * hash(x, seed, 5))); j < n; j++) {
      if (hash(seed, x, j) > 0.84) cx += hash(j, x) > 0.5 ? 1 : -1;
      rect(cx, from + j, 1, 1, LEAF[(x + j) % 3 ? k : k + 1], { z, o });
      if ((j + off) % 5 === 2) rect(cx + (j % 2 ? 1 : -2), from + j, 2, 1, LEAF[1], { z, o, e: 0.05 });
      if ((j + off) % 14 === 8 && j > 4 && hash(x, j, seed) > 0.7) { rect(cx - 1, from + j, 3, 2, BONE, { z, o, e: 0.22 }); rect(cx, from + j - 1, 1, 1, BONE, { z, o, e: 0.22 }); }
    }
  }
}
function flowers(rect, x0, x1, feet, seed, z = 0.3) {
  for (let x = x0; x < x1; x += 2) { const h = 2 + Math.floor(hash(seed, x) * 6); rect(x, feet - h, 2, h, LEAF[hash(x, seed) > 0.5 ? 1 : 0], { z }); }
  for (let x = x0 + 3; x < x1 - 2; x += 7) {
    const h = 6 + Math.floor(hash(seed, x, 4) * 6), m = { z: z - 0.001, e: 0.28 };
    rect(x, feet - h, 1, h, LEAF[1], { z }); rect(x - 2, feet - h - 2, 5, 2, BONE, m); rect(x - 1, feet - h - 3, 3, 4, BONE, m); rect(x, feet - h - 1, 1, 1, LEAF[0], { z: z - 0.002 });
  }
}
// An arcade of raking arches carrying a flight or a landing: piers at `xs` down to floor(x), each bay
// an arch that follows the underside under(x).
function arcade(rect, xs, under, floor, { z = 0.3, w = 12, rise = 26, edge = S.light } = {}) {
  const body = mix(S.base, NEAR, 0.5);
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i] + w / 2, b = xs[i + 1] - w / 2, half = (b - a) / 2;
    for (let x = a; x < b; x++) {
      const u = (x + 0.5 - a - half) / half, d = 7 + Math.round(rise * (1 - Math.sqrt(Math.max(0, 1 - u * u)))), y = under(x);
      rect(x, y, 1, d, body, { z }); rect(x, y + d - 4, 1, 1, S.dark, { z: z - 0.001 }); rect(x, y + d, 1, 2, u < 0 || edge !== S.light ? edge : S.lipShade, { z: z - 0.001 });
    }
  }
  for (const x of xs) {
    const y = under(x), f = floor(x), m = { z: z - 0.002 };
    rect(x - w / 2, y, w, f - y, body, m); rect(x - w / 2, y, 2, f - y, S.lipShade, m); rect(x + w / 2 - 2, y, 2, f - y, S.dark, m);
    for (let j = y + 14; j < f - 6; j += 13) rect(x - w / 2, j, w, 1, S.mortar, m);
    const cap = Math.min(f - 12, y + 7 + rise);
    rect(x - w / 2 - 3, cap, w + 6, 4, S.light, m); rect(x - w / 2 - 3, cap, w + 6, 1, S.lip, m); rect(x - w / 2 - 3, f - 5, w + 6, 5, S.base, m); rect(x - w / 2 - 3, f - 5, w + 6, 1, S.lipShade, m);
  }
}
// Half an arch springing from a pier at x0 to carry a slab out to x1, y its underside.
function halfArch(rect, x0, x1, y, drop, z = 0.3) {
  const body = mix(S.base, NEAR, 0.5);
  for (let x = x0; x < x1; x++) { const d = 5 + Math.round(drop * (1 - Math.sin((x + 0.5 - x0) / (x1 - x0) * Math.PI / 2))); rect(x, y, 1, d, body, { z }); rect(x, y + d - 4, 1, 1, S.dark, { z: z - 0.001 }); rect(x, y + d, 1, 2, S.lipShade, { z: z - 0.001 }); }
}
// A small censer on a chain, its coals out.
function censer(rect, kit, x, top, y, z = 0.36) {
  litChain(rect, x, top, y, z);
  const m = { z }, rim = { z, e: 0.08 };
  for (const [dy, hw] of [[0, 1], [1, 3], [2, 5], [3, 6], [4, 7], [5, 8], [6, 8], [7, 8], [8, 8], [9, 7], [10, 7], [11, 6], [12, 4], [13, 2]]) { rect(x - hw, y + dy, hw * 2 + 1, 1, HEART_IRON, m); rect(x - hw, y + dy, 2, 1, IRON_LIT, rim); }
  rect(x - 9, y + 6, 19, 2, IRON_LIT, rim); for (const dx of [-4, 0, 4]) rect(x + dx, y + 9, 2, 2, EMPTY, m); rect(x - 1, y + 14, 3, 3, IRON_LIT, rim);
}
// A chain light enough to be seen on the dark wall.
function litChain(rect, x, top, bottom, z) {
  for (let y = top; y < bottom; y += 6) { rect(x - 1, y, 3, Math.min(4, bottom - y), IRON, { z }); rect(x - 1, y, 1, Math.min(4, bottom - y), IRON_LIT, { z, e: 0.06 }); if (y + 4 < bottom) rect(x, y + 4, 1, 2, IRON_LIT, { z }); }
}
// Water down a wall at the play plane, w px wide: pale broken threads, spray where it lands.
function wallFall(rect, x, top, bottom, w, tick, seed, spray, m = { z: 0.404 }) {
  for (let c = 0; c < w; c++) for (let y = top; y < bottom; y += 10) {
    const v = hash(seed, c, Math.floor((y - tick * 1.6) / 10));
    if (v < (c === 0 || c === w - 1 ? 0.5 : 0.16)) continue;
    rect(x + c, y, 1, Math.min(10, bottom - y), v > 0.8 ? [0.82, 0.80, 0.96] : [0.50, 0.50, 0.70], { ...m, e: v > 0.8 ? 0.34 : 0.2 });
  }
  if (spray) for (let i = 0; i < 12; i++) { const u = (hash(i, Math.floor((tick + i * 5) / 9)) - 0.5) * 26; rect(Math.round(x + w / 2 + u), bottom - 1 - Math.round((1 - Math.abs(u) / 14) * 8 * hash(i, seed)), 2, 1, [0.78, 0.76, 0.93], { z: 0.31, e: 0.26 }); }
}

// The Sanctum's play solids: coursed indigo stone under a worn lip. Every climbable face wears an iron
// strip with slips of ruby glass. Shelves are stone slabs with wax run under them, or the iron rims
// of candle-wheels (`wheels`). `plain` faces lead nowhere and wear no strip; `arched` shelves stand on
// an arch of their own.
function solids(rect, room, lips, seed, kit, { walls = [], wheels = false, plain = () => false, arched = () => false } = {}) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: S, course: 9 });
  for (const lip of lips) { rect(lip.x, lip.y, lip.w, 2, S.lip, { z: 0.2, o: 1, ny: -0.85 }); rect(lip.x, lip.y + 2, lip.w, 1, S.lipShade, { z: 0.2, o: 1, ny: -0.4 }); }
  for (const f of kit.faces(room)) {
    if (plain(f)) continue;
    const x = f.side < 0 ? f.x + 1 : f.x - 4, m = { z: 0.19, o: 1 };
    rect(x, f.y + 4, 4, f.h - 6, IRON, m); rect(f.side < 0 ? x : x + 3, f.y + 4, 1, f.h - 6, IRON_LIT, m);
    for (let y = f.y + 9; y < f.y + f.h - 12; y += 16) { rect(x + 1, y, 2, 8, RUBY, { ...m, e: 0.12 }); rect(x + 1, y, 2, 1, [0.86, 0.42, 0.46], { ...m, e: 0.14 }); }
  }
  for (const s of kit.shelfRuns(room)) {
    const m = { z: 0.2, o: 1 };
    if (wheels) {
      // The wheel's great rim, side on; spokes run down from it to a hub and a lesser ring, whose cold
      // stubs stand under the rim, never on the way.
      const cx = s.x + (s.w >> 1), y = s.y, lit = { ...m, e: 0.06 };
      rect(s.x, y, s.w, 2, S.lip, { ...m, e: 0.08, ny: -0.85 }); rect(s.x, y + 2, s.w, 7, IRON, m); rect(s.x, y + 5, s.w, 1, IRON_DARK, m); rect(s.x, y + 8, s.w, 1, IRON_LIT, lit);
      for (let x = s.x + 5; x < s.x + s.w - 4; x += 9) rect(x, y + 3, 2, 2, RUBY, { ...m, e: 0.12 });
      for (const d of [-1, 1]) for (let k = 0; k < 18; k++) rect(cx + d * (20 - k), y + 9 + k, 2, 1, IRON_LIT, { z: 0.21 });
      rect(cx - 1, y + 9, 3, 24, IRON_LIT, { z: 0.21 }); rect(cx - 4, y + 26, 9, 5, IRON, m); rect(cx - 4, y + 26, 9, 1, IRON_LIT, lit);
      rect(cx - 17, y + 22, 35, 3, IRON, m); rect(cx - 17, y + 22, 35, 1, IRON_LIT, lit);
      for (const [dx, h] of [[-15, 6], [-10, 4], [8, 7], [13, 5]]) { rect(cx + dx, y + 22 - h, 3, h, WAX[1], { z: 0.205, e: 0.06 }); rect(cx + dx + 1, y + 21 - h, 1, 1, EMPTY, { z: 0.205 }); rect(cx + dx, y + 24, 1, 3 + (h >> 1), WAX[2], { z: 0.188, o: 1 }); }
      waxRun(rect, s.x + 3, s.x + 15, y + 3, 16, s.x, { z: 0.188 });
    } else {
      rect(s.x, s.y, s.w, 2, S.lip, { ...m, e: 0.12, ny: -0.85 }); rect(s.x, s.y + 2, s.w, 6, S.light, m); rect(s.x, s.y + 8, s.w, 2, S.dark, m);
      for (let x = s.x + 6; x < s.x + s.w - 3; x += 13) rect(x, s.y + 3, 1, 5, S.dark, m);
      waxRun(rect, s.x + 4, s.x + Math.min(s.w - 4, 22), s.y + 2, 14, s.x + s.y, { z: 0.188 });
    }
  }
  kit.stairRubble(rect, room);
  const held = { width: room.width, height: room.height, map: { cells: room.map.cells, shelves: room.map.shelves.filter(s => !arched(s)) } };
  kit.supportShelves(rect, held, (r, x, top, bottom) => kit.chain(r, x, top > 8 ? top - 7 : top, bottom), walls);
}

// ---- The Pyre Altar's and the Heart-Forge's own pieces -------------------------------------------

// The confessional: one long carved piece, gabled stalls side by side, a pierced grille in each door.
// Stall `open` stands smashed: its door hangs by one hinge and the seat inside is empty.
function stalls(rect, x0, feet, n, open) {
  const W = 25, H = 66, z = 0.36, m = { z }, d = { z: z - 0.001 }, f = { z: z - 0.002 }, g = { z: z - 0.004 };
  rect(x0 - 3, feet - H, n * W + 6, H, WOOD[0], m); rect(x0 - 5, feet - 5, n * W + 10, 5, WOOD[1], m); rect(x0 - 5, feet - 5, n * W + 10, 1, WOOD[2], m);
  rect(x0 - 5, feet - H, n * W + 10, 3, WOOD[1], m); rect(x0 - 5, feet - H, n * W + 10, 1, WOOD[2], m);
  for (let i = 0; i <= n; i++) { const x = x0 + i * W - 2; rect(x, feet - H - 6, 4, H + 2, WOOD[1], d); rect(x, feet - H - 6, 1, H + 2, WOOD[2], d); rect(x + 1, feet - H - 12, 2, 6, WOOD[1], d); }
  for (let i = 0; i < n; i++) {
    const x = x0 + i * W + 3, c = x + 9.5;
    for (let j = 0; j < 13; j++) {
      rect(Math.round(c - j * 0.85) - 1, feet - H - 13 + j, 2, 1, WOOD[2], d); rect(Math.round(c + j * 0.85), feet - H - 13 + j, 2, 1, WOOD[1], d);
      if (j > 2) rect(Math.round(c - j * 0.85) + 1, feet - H - 13 + j, Math.round(j * 1.7) - 1, 1, WOOD[0], d);
    }
    rect(Math.round(c) - 1, feet - H - 7, 3, 3, WOOD[2], f);
    archSpans(19, 54).forEach((s, j) => s && rect(x + s[0], feet - 59 + j, s[1] - s[0], 1, i === open ? EMPTY : WOOD[1], d));
    if (i === open) {
      rect(x + 2, feet - 20, 15, 3, WOOD[1], f); rect(x + 2, feet - 20, 15, 1, WOOD[2], f); // the seat
      for (let j = 0; j < 46; j++) { const lean = Math.round(j * 0.3); rect(x + 15 + lean, feet - 48 + j, hash(j >> 2, 5) > 0.2 ? 9 : 6, 1, j % 12 === 0 ? WOOD[0] : WOOD[1], g); rect(x + 15 + lean, feet - 48 + j, 1, 1, WOOD[2], g); }
      for (const [dx, w] of [[-4, 9], [8, 6], [20, 11]]) { rect(x + dx, feet - 3, w, 2, WOOD[1], { z: 0.3 }); rect(x + dx, feet - 3, w, 1, WOOD[2], { z: 0.3 }); }
      continue;
    }
    rect(x + 9, feet - 50, 1, 45, WOOD[0], f);
    for (let j = 0; j < 20; j++) for (let k = 0; k < 13; k++) if (((j + k) % 4 < 2) === ((j - k + 40) % 4 < 2)) rect(x + 3 + k, feet - 48 + j, 1, 1, EMPTY, f);
    rect(x + 2, feet - 27, 15, 1, WOOD[2], f); for (const dx of [3, 11]) { rect(x + dx, feet - 23, 5, 14, WOOD[0], f); rect(x + dx, feet - 23, 5, 1, WOOD[2], f); }
  }
}

const GATE = { x: 916, feet: 304 };
const PYRE = { x: 388, feet: 248, flame: 138 };
// The wax over the altar: a mound of height mound(u) at u in [-1, 1] from its middle. Between 14 and
// 34 px east of the middle the altar's top is bare: the clear place.
const mound = u => Math.max(0, (1 - Math.abs(u) ** 1.25) * 34 + 5 * Math.sin(u * 9) * (1 - Math.abs(u)));
const bare = dx => dx > 14 && dx < 34;
const PYRE_CANDLES = [];
for (let i = 0; i < 44; i++) {
  const u = -0.94 + i * 1.88 / 43 + (hash(i, 61) - 0.5) * 0.03, dx = Math.round(u * 47);
  if (!bare(dx)) PYRE_CANDLES.push({ x: PYRE.x + dx, y: PYRE.feet - 40 - Math.round(mound(u) * 0.86), w: hash(i, 62) > 0.5 ? 3 : 2, h: 4 + Math.round(hash(i, 63) * 8), lit: hash(i >> 2, 64) < 0.62 && hash(i, 65) > 0.2 });
}
// More on a low plinth each side of the altar's foot, clear of the dais's walking line.
for (const [a, b, s, f] of [[318, 340, 71, 0.7], [437, 457, 73, 0.2]]) PYRE_CANDLES.push(...candles(a, b, PYRE.feet - 11, s, f, 15));

function pyre(rect) {
  const { x, feet } = PYRE, z = 0.34, m = { z }, w = 100, x0 = x - 50;
  rect(x0 - 5, feet - 4, w + 10, 4, S.lipShade, m); rect(x0, feet - 34, w, 30, S.base, m); rect(x0, feet - 34, 2, 30, S.light, m); rect(x0 + w - 2, feet - 34, 2, 30, S.dark, m);
  for (const dx of [-38, 38]) archSpans(18, 24).forEach((s, j) => s && rect(x + dx - 9 + s[0], feet - 29 + j, s[1] - s[0], 1, S.dark, { z: z - 0.001 }));
  // A heart in relief on the altar's front, a flame's slit down it.
  for (const [dy, a] of [[0, 4], [1, 7], [2, 8], [3, 8], [4, 8], [6, 7], [8, 6], [10, 5], [12, 4], [14, 3], [16, 2], [18, 1]]) rect(x - a, feet - 28 + dy, a * 2 + 1, 2, S.lipShade, { z: z - 0.001 });
  rect(x, feet - 28, 1, 3, S.dark, { z: z - 0.002 }); rect(x, feet - 23, 1, 10, S.dark, { z: z - 0.002 });
  rect(x0 - 6, feet - 41, w + 12, 7, S.light, m); rect(x0 - 6, feet - 41, w + 12, 2, S.lip, m); rect(x0 - 6, feet - 35, w + 12, 1, S.dark, m);
  for (let dx = -47; dx <= 47; dx++) {
    if (bare(dx)) continue;
    const h = Math.round(mound(dx / 47));
    for (let j = 0; j < h; j += 3) { const c = hash((dx + 60) >> 2, 5) * 0.5 + hash(dx, 6) * 0.25 + j / h * 0.45; rect(x + dx, feet - 41 - h + j, 1, 3, c > 0.72 ? WAX[2] : c > 0.42 ? WAX[1] : WAX[0], { z: z - 0.003, e: 0.04 }); }
    if (h > 1) rect(x + dx, feet - 41 - h, 1, 2, WAX[0], { z: z - 0.003, e: 0.16 });
  }
  waxRun(rect, x0 - 6, x + 14, feet - 41, 30, 81, { z: z - 0.004, o: 0, lit: 0.22 }); waxRun(rect, x + 36, x0 + w + 6, feet - 41, 22, 83, { z: z - 0.004, o: 0, lit: 0.2 });
  for (const c of PYRE_CANDLES) waxCandle(rect, c, z - 0.005);
  // The one tall candle: the room's landmark, its wax thick down its sides.
  const t = PYRE.flame + 6, body = { z: z - 0.006, e: 0.04 }, side = { z: z - 0.006 };
  rect(x - 12, t, 7, feet - 41 - t, WAX[0], body); rect(x - 7, t + 2, 2, feet - 43 - t, WAX[1], side);
  for (const [dx, dy, h] of [[-13, 4, 26], [-5, 9, 38], [-14, 20, 30], [-4, 34, 22]]) rect(x + dx, t + dy, 2, h, WAX[1], side);
  rect(x - 13, t, 9, 2, WAX[0], { z: z - 0.007, e: 0.2 });
}
// The altar's two plinths, on a layer of their own over the wall behind.
function plinths(rect) {
  const { feet } = PYRE, z = 0.335, m = { z };
  for (const [a, b, s] of [[316, 338, 85], [438, 460, 87]]) { rect(a, feet - 11, b - a, 11, mix(S.light, S.lip, 0.75), { z, e: 0.1 }); rect(a, feet - 11, b - a, 2, S.lip, { z, e: 0.08 }); rect(a, feet - 9, 1, 9, S.lip, { z, e: 0.06 }); rect(a, feet - 2, b - a, 2, S.dark, m); rect(a + 12, feet - 9, 1, 7, S.base, m); waxRun(rect, a + 3, a + 10, feet - 11, 11, s + 1, { z: z - 0.005, o: 0, lit: 0.14 }); waxRun(rect, a, b, feet - 11, 8, s, { z: z - 0.004, o: 0, lit: 0.18 }); }
}
function pyreFlame(rect, tick) {
  const x = PYRE.x - 9, b = PYRE.flame + 6, k = Math.floor(tick / 5), f = 0.86 + 0.14 * hash(k, 3), sway = hash(k, 4) > 0.6 ? 1 : 0, m = e => ({ z: 0.333, e: e * f });
  rect(x, b - 2, 1, 2, EMPTY, { z: 0.333 });
  for (const [dy, w, o] of [[-13, 1, sway], [-12, 1, sway], [-11, 2, 0], [-9, 3, 0], [-7, 4, 0], [-5, 4, 0], [-3, 3, 0]]) rect(x - (w >> 1) + o, b + dy, w, 2, [0.86, 0.36, 0.10], m(0.7));
  for (const [dy, w] of [[-8, 1], [-6, 2], [-4, 2]]) rect(x - (w >> 1), b + dy, w, 2, [1.0, 0.74, 0.40], m(0.95));
}

// The great heart-censer, hung by three chains from rings on its crown: two unequal lobes, the great
// vessel bowed over them and cut short, two lesser stumps, an iron hoop, and small round holes with a low
// coal behind them. Its iron is darker than the wall, with one lit edge.
export const HEART = { x: 448, top: 88, h: 106 };
const HEART_L = [[0, 30], [0.12, 35], [0.3, 37], [0.48, 34], [0.66, 26], [0.84, 15], [1, 3]];
const HEART_R = [[0, 32], [0.16, 35], [0.3, 36], [0.48, 31], [0.66, 20], [0.84, 8], [1, -1]];
const along = (list, t) => { let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++; const [a, va] = list[i], [b, vb] = list[i + 1]; return va + (vb - va) * (t - a) / (b - a); };
// How far below the heart's top its edge starts, dx from its middle: the west lobe high, the east low.
const crown = dx => Math.min(34, 19 - Math.sqrt(Math.max(0, 20 ** 2 - (dx + 16) ** 2)) + (Math.abs(dx + 16) > 20 ? 99 : 0), 27 - Math.sqrt(Math.max(0, 18 ** 2 - (dx - 19) ** 2)) + (Math.abs(dx - 19) > 18 ? 99 : 0));
function heartCenser(rect, room, tick, keeper = null) {
  const { x, top, h } = HEART, z = 0.35, rim = { z, e: 0.16 }, m = { z };
  cacheLayer(rect, room, "sanctum-heart", rect => {
    for (const [dx, y] of [[-29, top + 8], [4, top - 22], [43, top + 46]]) litChain(rect, x + dx, 14, y, z + 0.001);
    // Two stumps, then the great vessel: up from between the lobes, over to the east, and cut.
    for (const [dx, lean, n, w] of [[-17, -0.3, 24, 10], [-4, -0.06, 18, 8]]) {
      for (let j = 0; j < n; j++) { const px = Math.round(x + dx + lean * j), y = top + 8 - j; rect(px - (w >> 1), y, w, 1, j % 6 === 4 ? HEART_SHADE : HEART_IRON, m); rect(px - (w >> 1), y, 2, 1, IRON_LIT, rim); }
      const mx = Math.round(x + dx + lean * n), my = top + 8 - n; rect(mx - (w >> 1) - 1, my - 1, w + 2, 3, IRON_LIT, rim); rect(mx - (w >> 1) + 1, my - 1, w - 2, 1, EMPTY, m);
    }
    for (let k = 0; k <= 96; k++) {
      const a = Math.PI + k / 96 * Math.PI * 1.06, c = Math.cos(a), s = Math.sin(a);
      for (let q = 10; q < 21; q++) rect(Math.round(x + 19 + c * q), Math.round(top - 3 + s * q), 1, 1, q > 18 ? IRON_LIT : k % 16 < 2 || q < 12 ? HEART_SHADE : HEART_IRON, q > 18 ? rim : m);
    }
    rect(x - 2, top - 3, 11, 24, HEART_IRON, m); rect(x - 2, top - 3, 2, 22, IRON_LIT, rim);
    rect(x + 28, top - 2, 13, 3, IRON_LIT, rim); rect(x + 30, top - 1, 9, 2, EMPTY, m);
    for (const [dx, y] of [[-29, top + 8], [4, top - 22], [43, top + 46]]) { rect(x + dx - 3, y - 2, 7, 7, IRON_LIT, rim); rect(x + dx - 1, y, 3, 3, EMPTY, m); }
  });
  cacheLayer(rect, room, "sanctum-heart-body", rect => {
    for (let j = 0; j < h; j++) {
      const t = j / h, l = Math.round(along(HEART_L, t)), r = Math.round(along(HEART_R, t)), cx = x - Math.round(t * t * 5);
      for (let px = cx - l, from = null; px <= cx + r; px++) {
        const start = Math.round(crown(px - x));
        if (j < start) { from = null; continue; }
        from ??= px;
        const v = (px - cx + l) / (l + r + 1), edge = px - from < 2 || j - start < 2 && v < 0.75, n = hash(px >> 1, j >> 1, 7);
        const vein = Math.abs(v - 0.44 - 0.1 * Math.sin(t * 5)) * (l + r) < 1.3 || Math.abs(v - 0.74 + 0.2 * t + 0.04 * Math.sin(t * 14)) * (l + r) < 1;
        rect(px, top + j, 1, 1, edge ? IRON_LIT : vein ? IRON : v < 0.26 && n > 0.3 ? mix(HEART_IRON, IRON, 0.7) : v > 0.76 || n > 0.86 ? HEART_SHADE : HEART_IRON, edge ? rim : m);
      }
    }
  });
  // The hoop on its own layer, over the body's small pixels.
  cacheLayer(rect, room, "sanctum-heart-hoop", rect => {
    const hoop = { z: z - 0.001 }, hy = top + 48;
    rect(x - 38, hy, 72, 7, IRON, hoop); rect(x - 38, hy, 72, 2, IRON_LIT, { ...hoop, e: 0.1 }); rect(x - 38, hy + 6, 72, 1, HEART_SHADE, hoop);
    for (let dx = -34; dx < 32; dx += 8) rect(x + dx, hy + 3, 2, 2, IRON_LIT, { z: z - 0.002, e: 0.1 });
    for (const [s, w] of [[-43, 7], [33, 14]]) { rect(x + s, hy - 1, w, 9, IRON, hoop); rect(x + s, hy - 1, w, 2, IRON_LIT, { ...hoop, e: 0.1 }); rect(x + s + 2, hy + 3, 3, 3, EMPTY, { z: z - 0.002 }); }
  });
  // The coal breathes slowly, twice and a rest, like a heart.
  // It beats faster as Ignis fails (4.9d), and stands open from half her HP until she falls.
  const life = keeper?.alive && keeper.revealed ? keeper.hp / keeper.maxHp : 1, period = life > 0.75 ? 150 : life > 0.5 ? 110 : life > 0.25 ? 84 : 64;
  const since = keeper?.alive && keeper.openAt !== null ? Math.max(0, tick - keeper.openAt) : -1, open = since >= 0 ? Math.min(1, since / 24) : 0;
  const b = (tick % period) / period, beat = Math.max(0, Math.sin(Math.min(1, b / 0.16) * Math.PI)) + 0.7 * Math.max(0, Math.sin(Math.min(1, Math.max(0, b - 0.2) / 0.18) * Math.PI));
  for (const [dx, dy] of [[-24, 32], [-12, 26], [1, 36], [15, 30], [26, 38], [-20, 64], [-8, 62], [6, 66], [17, 62], [-12, 78], [1, 82], [-4, 93]]) {
    rect(x + dx - 1, top + dy - 1, 4, 4, EMPTY, { z: z - 0.003 }); rect(x + dx, top + dy, 2, 2, [0.74, 0.34, 0.12], { z: z - 0.004, e: 0.22 + (0.26 + 0.3 * (1 - life)) * beat });
  }
  // Open: the iron parts down its middle and the coals show, red at the edges and gold within.
  if (open) for (let j = 14; j < h - 6; j++) {
    const t = j / h, hw = open * 15 * Math.sin(Math.min(1, (j - 14) / (h - 24)) * Math.PI) ** 0.7 * (0.9 + 0.1 * Math.sin(j * 1.3)), cx = x - Math.round(t * t * 5) + Math.round(Math.sin(j * 0.16) * 3);
    if (hw < 1 || (j >= 48 && j < 55)) continue;
    const lay = (w, c, dz, e) => { const r = Math.round(hw * w); if (r > 0) rect(cx - r, top + j, r * 2 + 1, 1, c, { z: z - dz, e }); };
    lay(1, EMPTY, 0.005, 0); lay(0.86, [0.52, 0.12, 0.10], 0.006, 0.35 + 0.2 * beat); lay(0.6, [0.86, 0.34, 0.12], 0.007, 0.6 + 0.35 * beat); lay(0.28 + 0.1 * hash(j, tick >> 4), [1.0, 0.76, 0.40], 0.008, 0.9 + 0.4 * beat);
  }
}

// The built round window, its ring broken at the lower right, and what is left of its tracery.
const ROSE = { x: 214, y: 112, r: 82 };
function forgeWall(rect, openings) {
  const { x: cx, y: cy, r } = ROSE, fallen = a => a > 0.1 && a < 1.15;
  const broken = (dx, dy) => { const a = Math.atan2(dy, dx); return fallen(a) ? 9 * hash(Math.floor(a * 9), 5) + 6 * Math.sin((a - 0.1) / 1.05 * Math.PI) : 0; };
  for (let y = 16; y < 312; y++) {
    const dy = y - cy, hw = Math.abs(dy) < r ? Math.floor(Math.sqrt(r * r - dy * dy)) : -1, holes = [];
    if (hw >= 0) holes.push([cx - hw, cx + hw + 1 + Math.round(broken(hw, dy))]);
    for (const o of openings) { const s = y >= o.y && y < o.y + o.h ? archSpans(o.w, o.h)[y - o.y] : null; if (s) holes.push([o.x + s[0], o.x + s[1]]); }
    let from = 32;
    for (const [a, b] of holes.sort((p, q) => p[0] - q[0])) { rect(from, y, a - from, 1, NEAR, { z: 0.42 }); from = b; }
    rect(from, y, 608 - from, 1, NEAR, { z: 0.42 });
  }
  coursing(rect, 32, 608, 18, 312, [{ x: cx - r - 8, y: cy - r - 8, w: r * 2 + 18, h: r * 2 + 16 }, ...openings], 7);
  for (let k = 0; k < 720; k++) {
    const a = k * Math.PI / 360, c = Math.cos(a), s = Math.sin(a);
    if (fallen(a)) continue;
    for (let q = 0; q < 11; q++) rect(Math.round(cx + c * (r + q)), Math.round(cy + s * (r + q)), 1, 1, q === 0 ? S.dark : q === 10 ? (s < 0 ? S.lip : S.dark) : k % 45 < 2 ? S.mortar : q < 4 ? S.light : S.base, { z: 0.412 });
  }
  for (let k = 0; k < 300; k++) { const a = Math.PI * 0.9 + k * Math.PI * 1.02 / 300; for (let q = 0; q < 3; q++) rect(Math.round(cx + Math.cos(a) * (34 + q)), Math.round(cy + Math.sin(a) * (34 + q)), 1, 1, q ? S.base : S.lipShade, { z: 0.414 }); }
  for (const [a, from] of [[-Math.PI, 34], [-2.36, 34], [-Math.PI / 2, 34], [-0.79, 34], [2.36, 58], [-0.05, 60]]) for (let q = from; q < r; q++) { const px = Math.round(cx + Math.cos(a) * q), py = Math.round(cy + Math.sin(a) * q); rect(px - 1, py - 1, 3, 3, S.base, { z: 0.414 }); rect(px - 1, py - 1, 1, 1, S.lipShade, { z: 0.413 }); }
}

// The forge's lights. In Ignis's Hush (4.9d) all but the great heart sink away; once it stands open it is
// the brightest thing in the hall.
// Before the fight the hall is dark but for the coal; it comes up as her candles light.
const waiting = a => (!a.alive ? 0 : a.state === "dormant" ? 0.6 : a.state === "reveal" ? 0.6 * Math.max(0, 1 - a.timer / 80) : 0);
function forgeLights(room, list) {
  const keeper = room.actors?.find(a => a.kind === "ignis"), dark = keeper ? Math.max(hushed(keeper), waiting(keeper)) : 0, open = Boolean(keeper?.alive && keeper.openAt !== null);
  return [...glow(list.map(([x, y, r, k, c]) => [x, y, r, k * (1 - 0.82 * dark), c])), ...glow(open || dark ? [[448, 146, 120 + 40 * Number(open), 0.5 * dark + 0.9 * Number(open), [1.0, 0.36, 0.22]]] : []),
    // Once the heart is open its red fills the hall, floor and far wall too.
    ...glow(open ? [[330, 285, 230, 1.0, [1.0, 0.22, 0.16]], [130, 285, 210, 1.0, [1.0, 0.22, 0.16]], [540, 285, 170, 0.8, [1.0, 0.22, 0.16]]] : [])];
}

// ---- Rooms -------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.33, 0.295, 0.48], fogTop: [0.44, 0.38, 0.63], fogBottom: [0.20, 0.16, 0.32],
  fogCentre: [0.80, 0.72, 0.96], fogFocus: [0.5, 0.42], fogStrength: 0.85,
  shaft: [0.80, 0.84, 16, 0.12], mist: 0.4, bloom: 0.85, bloomThreshold: 0.78,
};
const DEEP = { ...LIGHT, ambient: [0.31, 0.275, 0.455], fogTop: [0.39, 0.33, 0.57] };
const glow = list => list.map(([x, y, r = 100, k = 1.0, c = DUSK]) => ({ x, y, radius: r, color: c, intensity: k, shadow: false }));
function shrineLight(game, x, feet) {
  const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
  const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
  return lit ? { x, y: feet - 62, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
    : { x, y: feet - 50, radius: 50, color: [0.62, 0.58, 0.86], intensity: 0.5, shadow: false };
}

// The aisle's banks: the long west one burns in part; the one behind the Penitent's ground is short,
// broken and cold; a third, by the way down, has a few alight.
const AISLE_BANKS = [bank(226, 378, 296, 4, [10, 22], 3, 0.62), bank(576, 690, 296, 2, [26, 12], 5, 0, true), bank(770, 858, 248, 3, [8, 18], 8, 0.42)];
// Shelves of votives on the back walls.
const ledge = (x0, y, seed, share, w = 22) => ({ x0, x1: x0 + w, y, candles: candles(x0 + 1, x0 + w, y, seed, share, 9) });
function drawLedge(rect, l, sooty = true, z = 0.39) {
  if (sooty) for (const c of l.candles) if (c.lit && c.x % 2 === 0) soot(rect, c.x, c.y - c.h - 2, 9, 34, c.x);
  const w = l.x1 - l.x0, mid = l.x0 + (w >> 1);
  rect(l.x0, l.y, w, 3, S.base, { z }); rect(l.x0, l.y, w, 1, S.lipShade, { z });
  for (let j = 0; j < 8; j++) rect(mid - 7 + j, l.y + 3 + j, 14 - j * 2, 1, j === 0 ? S.lipShade : S.light, { z }); // one corbel under it
  waxRun(rect, l.x0 + 3, l.x0 + (w >> 1), l.y, 12, l.x0, { z: z - 0.001, o: 0, lit: 0.06 });
  for (const c of l.candles) waxCandle(rect, c, z - 0.002);
}
const HEAD_LEDGES = [ledge(46, 214, 21, 0.9), ledge(124, 62, 23, 0.9), ledge(408, 120, 25, 0.9), ledge(598, 92, 28, 0.9)];
const FOOT_LEDGES = [ledge(160, 232, 31, 0.9), ledge(320, 244, 33, 0.9), ledge(562, 122, 37, 0.9), ledge(418, 302, 39, 1)];
const FOOT_BANK = bank(62, 118, 312, 2, [6, 10], 12, 0.3);
const NICHE_LEDGES = [ledge(156, 176, 41, 0.9), ledge(156, 214, 43, 0), ledge(336, 190, 45, 0.9), ledge(336, 228, 47, 0)];
const CHAPEL_LEDGES = [ledge(34, 178, 51, 0.9), ledge(58, 164, 52, 0), ledge(526, 170, 53, 0.9), ledge(550, 184, 54, 0.9), ledge(842, 226, 55, 0.9)];
const FORGE_LEDGES = [ledge(50, 176, 57, 0.9), ledge(530, 166, 59, 0.9)];
const all = lists => lists.flatMap(l => l.candles);
// The undersides of the two arcaded flights and the floors beneath them.
const under1 = x => x < 104 ? 120 : x < 264 ? 128 + Math.floor((x - 104) / 16) * 8 : 192;
const floor1 = x => x < 216 ? 288 : x < 376 ? 288 - Math.ceil((x - 216) / 16) * 8 : 208;
const under2 = x => x < 136 ? 96 : x < 360 ? 104 + Math.floor((x - 136) / 16) * 8 : 280;

export const SANCTUM_ROOMS = {
  "votive-aisle": {
    sky: [0.42, 0.37, 0.61], seed: 151, light: LIGHT, lanterns: [], furnaces: [],
    lights: () => glow([[466, 130, 170, 1.1], [730, 130, 100, 0.8], [282, 262, 84, 1.25, CANDLE], [346, 276, 50, 0.7, CANDLE], [812, 218, 70, 1.0, CANDLE], [60, 190, 70, 0.6], [160, 130, 80, 0.5], [620, 220, 90, 0.5]]),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        wall(rect, kit, 8, 952, 16, 296, [{ x: 396, y: 30, w: 146, h: 266 }, { x: 704, y: 70, w: 56, h: 150 }, { x: 130, y: 64, w: 40, h: 110, mullion: true }], 151);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        blind(rect, [[574, 48, 150, 296], [630, 48, 150, 296], [226, 62, 190, 296], [300, 62, 190, 296], [786, 70, 150, 248]]);
        for (const [x, f] of [[206, 296], [384, 296], [554, 296], [692, 296], [880, 248]]) pier(rect, x, 24, f);
        for (const [x, y] of [[254, 238], [282, 226], [306, 228], [350, 258], [792, 206], [826, 214]]) soot(rect, x, y, 15, 74, x);
        hanging(rect, 238, 52, 26, 130, 3); hanging(rect, 326, 46, 20, 118, 5); hanging(rect, 586, 40, 24, 96, 7); hanging(rect, 652, 44, 18, 150, 9); hanging(rect, 40, 40, 22, 120, 11); hanging(rect, 900, 34, 24, 128, 13);
        root(rect, 400, 60, 1.0, 120, 5, 0.404, 6); root(rect, 538, 90, 2.2, 100, 8, 0.404, 6); root(rect, 540, 40, 1.8, 170, 11, 0.403, 5); root(rect, 706, 90, 1.1, 60, 15, 0.404, 4);
        strands(rect, 398, 540, 0, 46, 17, 0.36, 0, { x: 396, y: 30, w: 146, h: 266 }); strands(rect, 706, 758, 0, 34, 19, 0.36, 0, { x: 704, y: 70, w: 56, h: 150 });
        for (const b of AISLE_BANKS) drawBank(rect, b);
        // The broken end of the cold bank: fallen blocks, candles spilled with them.
        for (const [x, w, h] of [[560, 15, 8], [572, 10, 14], [550, 8, 5]]) { rect(x, 296 - h, w, h, S.base, { z: 0.375 }); rect(x, 296 - h, w, 1, S.lipShade, { z: 0.375 }); }
        for (const [x, w] of [[538, 9], [584, 11], [602, 8]]) { rect(x, 293, w, 3, WAX[1], { z: 0.31, e: 0.1 }); rect(x, 295, w, 1, WAX[2], { z: 0.31 }); }
      });
      flames(rect, AISLE_BANKS.flatMap(b => b.candles), tick, game.camera.x, 0.378);
      solids(rect, room, this.lips, this.seed, kit, { wheels: true });
      cacheLayer(rect, room, "sanctum-front", rect => {
        for (const [a, b, y, n, s] of [[236, 352, 296, 40, 61], [600, 640, 296, 16, 63], [706, 750, 272, 20, 65], [764, 846, 248, 44, 67], [84, 138, 256, 20, 69], [478, 500, 296, 18, 71]]) waxRun(rect, a, b, y, n, s);
        flowers(rect, 360, 390, 296, 73); flowers(rect, 506, 534, 296, 75); flowers(rect, 862, 884, 248, 77);
        strands(rect, 400, 468, 299, 26, 79, 0.187, 1);
      });
    },
  },
  "candle-tiers": {
    sky: [0.40, 0.35, 0.59], seed: 157, light: DEEP, lanterns: [], furnaces: [],
    lights: () => glow([[330, 110, 160, 1.1], [506, 110, 120, 0.95], [57, 202, 60, 0.9, CANDLE], [135, 50, 50, 0.8, CANDLE], [419, 108, 46, 0.7, CANDLE], [609, 80, 50, 0.8, CANDLE], [170, 220, 90, 0.5], [50, 330, 90, 0.7]]),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        wall(rect, kit, 8, 632, 16, 360, [{ x: 244, y: 26, w: 144, h: 240 }, { x: 448, y: 44, w: 112, h: 164 }, { x: 126, y: 186, w: 56, h: 102 }], 157);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        blind(rect, [[24, 30, 58, 96], [66, 30, 58, 96], [28, 60, 100, 288]]);
        for (let y = 288; y < 360; y++) rect(8, y, 88, 1, mix(NEAR, EMPTY, (y - 288) / 130), { z: 0.4155 });
        for (const [x, f] of [[232, 270], [400, 208], [436, 208], [574, 208]]) pier(rect, x, 22, f);
        hanging(rect, 184, 18, 18, 112, 15); hanging(rect, 410, 30, 14, 74, 17); hanging(rect, 92, 130, 14, 120, 21);
        root(rect, 250, 56, 1.2, 150, 21, 0.404, 6); root(rect, 384, 70, 2.1, 110, 23, 0.404, 5); root(rect, 450, 60, 1.6, 60, 25, 0.404, 4);
        strands(rect, 246, 386, 0, 50, 27, 0.36, 0, { x: 244, y: 26, w: 144, h: 240 }); strands(rect, 128, 180, 0, 26, 29, 0.36, 0, { x: 126, y: 186, w: 56, h: 102 });
        for (const l of HEAD_LEDGES) drawLedge(rect, l);
        // The spout the stack's fall comes from, in the west wall.
        rect(12, 138, 26, 4, S.lip, { z: 0.405 }); rect(14, 142, 22, 8, S.base, { z: 0.405 }); rect(18, 144, 14, 5, EMPTY, { z: 0.4045 });
        // Raking arches under the first flight, the last pier throwing half an arch out under the bridge, so
        // the way down beneath it stays open; and the side platform's own arch.
        arcade(rect, [112, 186, 258], under1, floor1, { rise: 24 });
        halfArch(rect, 264, 360, 192, 34);
        arcade(rect, [488, 528], () => 186, () => 208, { w: 8, rise: 6 });
      });
      wallFall(rect, 20, 148, 360, 9, tick, 5, false);
      flames(rect, all(HEAD_LEDGES), tick, game.camera.x, 0.387);
      solids(rect, room, this.lips, this.seed, kit, { walls: [[560, 632, 150]], arched: s => s.y === 176 });
      cacheLayer(rect, room, "sanctum-front", rect => {
        for (const [a, b, y, n, s] of [[58, 102, 96, 34, 81], [276, 340, 176, 26, 83], [382, 432, 208, 54, 85], [556, 628, 208, 60, 87], [112, 190, 288, 46, 89], [488, 524, 178, 14, 90]]) waxRun(rect, a, b, y, n, s);
        flowers(rect, 594, 624, 208, 93); flowers(rect, 196, 214, 288, 95);
      });
    },
  },
  "candle-tiers-foot": {
    sky: [0.38, 0.33, 0.56], seed: 163, light: DEEP, lanterns: [], furnaces: [],
    lights: () => glow([[340, 80, 160, 1.1], [574, 220, 110, 0.9], [171, 220, 54, 0.8, CANDLE], [331, 232, 46, 0.7, CANDLE], [573, 110, 60, 0.8, CANDLE], [90, 284, 56, 0.8, CANDLE], [40, 290, 70, 0.7], [244, 280, 60, 0.7, CANDLE], [440, 290, 74, 1.3, CANDLE], [468, 250, 50, 0.4]]),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        wall(rect, kit, 8, 632, 0, 312, [{ x: 236, y: 18, w: 150, h: 190 }, { x: 532, y: 166, w: 78, h: 146 }, { x: 424, y: 40, w: 60, h: 120, mullion: true }], 163);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        // The grotto under the flight: the wall goes back into rock and root.
        for (let x = 8; x < 360; x += 6) { const y = under2(x), d = 34 + Math.round(hash(x, 3) * 26); rect(x, y, 6, d, NEAR, { z: 0.4145 }); rect(x, y + d, 6, 312 - y - d, mix(NEAR_DARK, EMPTY, 0.1 + 0.25 * hash(x, 5)), { z: 0.4145 }); rect(x, y + d, 6, 1, NEAR_LIT, { z: 0.414 }); }
        for (const [x, f] of [[224, 150], [400, 184], [510, 216]]) pier(rect, x, 18, f);
        hanging(rect, 196, 16, 16, 96, 23); hanging(rect, 494, 20, 18, 150, 25); hanging(rect, 614, 20, 12, 110, 27);
        root(rect, 240, 50, 1.2, 110, 31, 0.404, 5); root(rect, 382, 40, 1.9, 130, 33, 0.404, 6); root(rect, 536, 190, 1.2, 90, 35, 0.404, 5); root(rect, 606, 196, 1.9, 80, 37, 0.404, 4);
        for (const [x, y, a, n, s] of [[100, 130, 1.4, 120, 39], [216, 190, 1.7, 100, 41], [290, 220, 1.5, 80, 43], [20, 110, 1.2, 130, 45]]) root(rect, x, y, a, n, s, 0.4, 5, false);
        strands(rect, 238, 384, 0, 44, 47, 0.36, 0, { x: 236, y: 18, w: 150, h: 190 }); strands(rect, 534, 608, 0, 34, 49, 0.36, 0, { x: 532, y: 166, w: 78, h: 146 });
        rect(360, 280, 96, 32, NEAR_DARK, { z: 0.4 });
        for (const l of FOOT_LEDGES) drawLedge(rect, l);
        drawBank(rect, FOOT_BANK);
        arcade(rect, [130, 206, 290, 354], under2, () => 312, { rise: 26 });
        // The passage under the pier: one low arch on a stout jamb at each end.
        arcade(rect, [367, 449], () => 280, () => 312, { w: 14, rise: 12, edge: S.lip });
      });
      wallFall(rect, 20, 0, 312, 9, tick, 5, true);
      const slot = { z: 0.189, o: 1 };
      flames(rect, [...all(FOOT_LEDGES), ...FOOT_BANK.candles], tick, game.camera.x, 0.378);
      solids(rect, room, this.lips, this.seed, kit, { plain: f => f.x === 360 });
      // The fall goes down through a wet slot worn in the landing.
      rect(18, 74, 13, 22, S.mortar, slot); wallFall(rect, 20, 74, 96, 9, tick, 5, false, { z: 0.188, o: 1 });
      cacheLayer(rect, room, "sanctum-front", rect => {
        // The pool the fall keeps, flush with the grotto's floor.
        rect(9, 312, 46, 2, [0.46, 0.46, 0.66], { z: 0.188, o: 1, e: 0.26 }); rect(12, 314, 40, 1, [0.24, 0.23, 0.40], { z: 0.188, o: 1, e: 0.16 });
        for (const [a, b, y, n, s] of [[78, 134, 72, 26, 97], [366, 444, 184, 60, 99], [482, 518, 216, 40, 101], [487, 513, 218, 110, 113], [540, 600, 312, 24, 103]]) waxRun(rect, a, b, y, n, s);
        flowers(rect, 526, 538, 312, 107); flowers(rect, 136, 168, 312, 109);
      });
    },
  },
  "votive-niche": {
    sky: [0.36, 0.31, 0.54], seed: 167, light: { ...DEEP, ambient: [0.31, 0.275, 0.45] }, lanterns: [], furnaces: [],
    lights: () => glow([[260, 170, 80, 0.9], [167, 164, 56, 0.95, CANDLE], [347, 178, 56, 1.0, CANDLE], [196, 260, 60, 0.6], [430, 190, 80, 0.8]]),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        wall(rect, kit, 128, 512, 104, 288, [{ x: 232, y: 126, w: 60, h: 92, mullion: true }, { x: 400, y: 132, w: 56, h: 84 }], 167);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        for (const x of [310, 386]) pier(rect, x, 112, x < 360 ? 288 : 280);
        // The barred squint at the raised end, where the watchman looked out over the candles.
        for (let x = 408; x < 454; x += 10) rect(x, 136, 2, 80, IRON, { z: 0.405 });
        for (const y of [160, 188]) { rect(401, y, 54, 2, IRON, { z: 0.404 }); rect(401, y, 54, 1, IRON_LIT, { z: 0.404 }); }
        rect(396, 216, 64, 5, S.light, { z: 0.4 }); rect(396, 216, 64, 1, S.lip, { z: 0.4 });
        for (const l of NICHE_LEDGES) drawLedge(rect, l);
        // His bench and lantern (out), his long cloak on its peg, his staff against the pier.
        const m = { z: 0.33 };
        for (const x of [246, 296]) rect(x, 274, 4, 14, WOOD[1], m); rect(240, 270, 66, 4, WOOD[1], m); rect(240, 270, 66, 1, WOOD[2], m);
        rect(250, 262, 10, 8, IRON, m); rect(250, 262, 10, 1, IRON_LIT, m); rect(252, 264, 6, 5, EMPTY, m); rect(253, 258, 4, 4, IRON, m); rect(254, 256, 2, 2, IRON_LIT, m);
        rect(214, 190, 15, 2, WOOD[2], { z: 0.39 }); for (let u = 0; u < 13; u++) rect(215 + u, 192, 1, 60 - Math.round(hash(u >> 1, 4) * 8), u % 5 < 2 ? CLOTH[0] : mix(CLOTH[0], EMPTY, 0.5), { z: 0.388 });
        for (let j = 0; j < 104; j++) rect(318 + (j >> 4), 184 + j, 2, 1, j < 12 ? IRON_LIT : WOOD[2], { z: 0.34 });
        root(rect, 480, 112, 1.9, 70, 51, 0.403, 4); root(rect, 140, 108, 1.2, 60, 53, 0.403, 4); strands(rect, 234, 290, 0, 24, 55, 0.36, 0, { x: 232, y: 126, w: 60, h: 92 });
      });
      flames(rect, all(NICHE_LEDGES), tick, game.camera.x, 0.387);
      solids(rect, room, this.lips, this.seed, kit, { plain: () => true });
      cacheLayer(rect, room, "sanctum-front", rect => { waxRun(rect, 140, 176, 288, 18, 111); waxRun(rect, 372, 400, 272, 12, 113); });
    },
  },
  "pyre-altar": {
    sky: [0.42, 0.37, 0.61], seed: 173, light: LIGHT, lanterns: [], furnaces: [],
    gates: [2], // the forge's gate draws itself
    lights: game => glow([[379, 134, 130, 1.0, CANDLE], [380, 226, 110, 0.5, CANDLE], [548, 100, 90, 0.5], [690, 130, 160, 1.1], [550, 162, 60, 0.8, CANDLE], [45, 166, 56, 0.8, CANDLE], [853, 214, 56, 0.9, CANDLE], [234, 200, 100, 0.9, CANDLE], [620, 262, 50, 0.4], [916, 250, 80, 0.9]]).concat(shrineLight(game, 120, 264)),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        wall(rect, kit, 8, 596, 16, 304, [], 173);
        wall(rect, kit, 796, 952, 16, 304, [], 174);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        // The chapel's east wall fallen away over the trough: what stands of it, down to the sill.
        for (let i = 0; i < 20; i++) {
          const x = 596 + i * 10, u = i / 19, y = Math.max(16, Math.round(u < 0.12 ? 16 + u * 900 : u > 0.86 ? 16 + (1 - u) * 780 : 218 + 14 * Math.sin(u * 8) + (hash(i, 7) - 0.5) * 22)), h = 304 - y;
          rect(x, y, 10, h, NEAR, { z: 0.42 }); rect(x, y, 10, 2, S.lipShade, { z: 0.419 }); rect(x + (i % 2) * 5, y + 2, 1, Math.min(h, 12), NEAR_DARK, { z: 0.419 });
          for (let yy = y + 9; yy < 304; yy += 13) rect(x, yy, 10, 1, NEAR_DARK, { z: 0.419 });
        }
        blind(rect, [[176, 112, 190, 264], [322, 136, 216, 264], [490, 86, 190, 264]]);
        for (const [x, f] of [[160, 264], [304, 264], [474, 264], [586, 264], [804, 272]]) pier(rect, x, 24, f);
        soot(rect, 379, 131, 34, 106, 3); for (const [x, y] of [[45, 164], [537, 156], [561, 170], [853, 212]]) soot(rect, x, y, 13, 56, x);
        // The great cloth over the altar: its west end still on its rod, the rest slid down and hanging in
        // a torn tail from a broken hook, gathered to it.
        for (let x = 322; x < 447; x++) {
          const u = (x - 322) / 124, y = 40 + 46 * u ** 1.5 + 5 * Math.sin(u * 7), n = (15 + 9 * u + 3 * hash(x >> 2, 7)) * Math.min(1, 0.2 + (1 - u) * 3.4);
          for (let j = 0; j < n; j += 2) { const f = Math.sin(j * 0.75 + u * 6 + hash(x >> 4, 3)); rect(x, Math.round(y + j), 1, 2, CLOTH[f > 0.5 ? 2 : f > -0.45 ? 1 : 0], { z: 0.395, e: CLOTH_E }); }
        }
        rect(312, 38, 16, 4, IRON_LIT, { z: 0.394 });
        for (let j = 0; j < 27; j++) { const hw = 2 + Math.round(10 * Math.sqrt(Math.min(1, j / 22))); for (let dx = -hw; dx < hw; dx += 2) { const f = Math.sin(dx / hw * 9); rect(446 + dx, 86 + j, 2, 1, CLOTH[f > 0.5 ? 2 : f > -0.45 ? 1 : 0], { z: 0.393, e: CLOTH_E }); } }
        hanging(rect, 434, 108, 24, 92, 31, 0.393, false); rect(443, 82, 8, 3, IRON_LIT, { z: 0.392 }); rect(445, 83, 3, 6, IRON, { z: 0.392 }); rect(443, 78, 2, 5, IRON_LIT, { z: 0.392 }); hanging(rect, 314, 42, 12, 54, 33, 0.393, false); hanging(rect, 20, 36, 20, 104, 35); hanging(rect, 496, 40, 18, 92, 37);
        root(rect, 600, 80, 1.1, 130, 61, 0.404, 6); root(rect, 792, 70, 2.0, 140, 63, 0.404, 6); root(rect, 786, 180, 2.8, 60, 65, 0.404, 4); 
        stalls(rect, 172, 264, 5, 3);
        for (const l of CHAPEL_LEDGES) drawLedge(rect, l, false);
        pyre(rect);
        // The forge's gate, the trial's own door: a deep arch at the stair's foot, its two iron leaves
        // drawn back, a heart cut in its keystone.
        const gw = 54, gh = 96, gx = GATE.x - (gw >> 1), gf = GATE.feet;
        archSpans(gw + 18, gh + 11).forEach((s, j) => { if (s) { rect(gx - 9 + s[0], gf - gh - 11 + j, s[1] - s[0], 1, j % 13 === 0 ? S.mortar : S.light, { z: 0.4 }); rect(gx - 9 + s[0], gf - gh - 11 + j, 2, 1, S.lip, { z: 0.399 }); } });
        archSpans(gw, gh).forEach((s, j) => { if (s) { rect(gx + s[0], gf - gh + j, s[1] - s[0], 1, mix(EMPTY, RUBY, 0.06 + 0.3 * j / gh), { z: 0.398, e: 0.12 * j / gh }); rect(gx + s[0] - 1, gf - gh + j, 1, 1, S.dark, { z: 0.397 }); } });
        for (let k = 0; k < 4; k++) rect(gx + 12 + k * 3, gf - 3 - k * 4, gw - 24 - k * 6, 1, [0.62, 0.30, 0.30], { z: 0.3965, e: 0.22 - k * 0.04 }); // steps going in
        for (const x of [gx + 1, gx + gw - 10]) {
          rect(x, gf - 70, 9, 70, IRON, { z: 0.396 }); rect(x, gf - 70, 1, 70, IRON_LIT, { z: 0.396, e: 0.06 });
          for (let y = gf - 64; y < gf - 4; y += 15) { rect(x, y, 9, 3, IRON_DARK, { z: 0.395 }); rect(x + 2, y + 1, 1, 1, IRON_LIT, { z: 0.394 }); rect(x + 6, y + 1, 1, 1, IRON_LIT, { z: 0.394 }); }
        }
        const ky = gf - gh - 20; rect(GATE.x - 13, ky, 27, 22, S.base, { z: 0.393 }); rect(GATE.x - 13, ky, 27, 2, S.lip, { z: 0.393 }); rect(GATE.x - 13, ky, 2, 22, S.lipShade, { z: 0.393 }); rect(GATE.x - 13, ky + 21, 27, 1, S.dark, { z: 0.393 });
        for (const [dy, a] of [[0, 8], [1, 9], [2, 9], [3, 9], [4, 8], [5, 8], [6, 7], [7, 6], [8, 5], [9, 4], [10, 3], [11, 2], [12, 1], [13, 0]]) { rect(GATE.x - a, ky + 5 + dy, a * 2 + 1, 1, IRON_DARK, { z: 0.392 }); for (const s of [-a, a]) rect(GATE.x + s, ky + 5 + dy, 1, 1, IRON_LIT, { z: 0.3915, e: 0.12 }); }
        rect(GATE.x - 1, ky + 4, 3, 2, S.base, { z: 0.391 }); rect(GATE.x, ky + 8, 1, 8, [0.80, 0.16, 0.26], { z: 0.39, e: 0.4 });
      });
      flames(rect, all(CHAPEL_LEDGES), tick, game.camera.x, 0.387);
      cacheLayer(rect, room, "sanctum-plinths", plinths);
      flames(rect, PYRE_CANDLES, tick, game.camera.x, 0.333); pyreFlame(rect, tick);
      solids(rect, room, this.lips, this.seed, kit);
      kit.shrine(rect, 120, 264, tick, room.shrineState);
      const p = game.player;
      if (p.b.grounded && p.feet === GATE.feet && Math.abs(p.x - GATE.x) <= 10) chevron(rect, { x: GATE.x, mode: "enter" }, GATE.feet - 50, tick, true);
      // The trough: still dark water the Vessel wades, its light broken now and then.
      rect(592, 270, 56, 10, [0.13, 0.13, 0.26], { z: 0.23 }); rect(592, 270, 56, 1, [0.56, 0.54, 0.76], { z: 0.229, e: 0.2 });
      for (let i = 0; i < 7; i++) { const k = Math.floor(tick / 22) + i * 5; rect(594 + Math.floor(hash(i, k) * 44), 271 + Math.floor(hash(k, i) * 7), 4 + Math.floor(hash(k, i, 2) * 7), 1, [0.40, 0.39, 0.60], { z: 0.228, e: 0.12 }); }
      cacheLayer(rect, room, "sanctum-front", rect => {
        for (const [a, b, y, n, s] of [[312, 350, 248, 11, 121], [430, 460, 248, 9, 123], [524, 574, 264, 30, 125], [28, 76, 264, 26, 127]]) waxRun(rect, a, b, y, n, s);
        flowers(rect, 484, 516, 264, 131); flowers(rect, 574, 590, 264, 133); flowers(rect, 652, 690, 264, 135); flowers(rect, 730, 750, 264, 137);
        strands(rect, 652, 750, 267, 30, 139, 0.187, 1);
      });
    },
  },
  "heart-forge": {
    sky: [0.40, 0.35, 0.59], seed: 179, light: { ...LIGHT, fogFocus: [0.34, 0.32] }, lanterns: [], furnaces: [],
    // The Hush (4.9d) takes the hall's own light too, and the light at the window.
    mood({ room }) {
      const keeper = room.actors?.find(a => a.kind === "ignis"), k = keeper ? Math.max(hushed(keeper), waiting(keeper)) : 0;
      return k ? { ambient: LIGHT.ambient.map(v => v * (1 - 0.5 * k)), fogCentre: LIGHT.fogCentre.map(v => v * (1 - 0.55 * k)), fogTop: LIGHT.fogTop.map(v => v * (1 - 0.55 * k)), mist: LIGHT.mist * (1 - 0.6 * k) } : null;
    },
    lights: ({ room }) => forgeLights(room, [[214, 110, 140, 1.05], [214, 250, 120, 0.45], [424, 116, 104, 1.15], [448, 200, 60, 0.7, [0.95, 0.46, 0.24]], [61, 164, 56, 0.9, CANDLE], [541, 154, 50, 0.8, CANDLE], [572, 90, 60, 0.6], [420, 270, 110, 0.4], [320, 290, 130, 0.35]]),
    paint({ rect, room, tick, kit, game }) {
      // The wall on its own layer: a cached layer replays its wide rects before its narrow ones.
      cacheLayer(rect, room, "sanctum-wall", rect => {
        forgeWall(rect, [{ x: 556, y: 46, w: 40, h: 104 }]);
      });
      cacheLayer(rect, room, "sanctum-back", rect => {
        // Solid dark wall behind the fight: a string course and a blind arcade, no light in it.
        rect(110, 227, 390, 3, S.base, { z: 0.411 }); rect(110, 230, 390, 2, NEAR_DARK, { z: 0.4105 });
        for (const x of [122, 170, 218, 266, 346, 394, 442]) archSpans(36, 68).forEach((s, j) => { if (s) { rect(x + s[0], 244 + j, s[1] - s[0], 1, mix(NEAR_DARK, EMPTY, 0.3), { z: 0.413 }); rect(x + s[0] - 2, 244 + j, 2, 1, NEAR_LIT, { z: 0.412 }); rect(x + s[1], 244 + j, 2, 1, NEAR_LIT, { z: 0.412 }); } });
        pier(rect, 322, 20, 312); pier(rect, 510, 20, 312); pier(rect, 98, 206, 312);
        hanging(rect, 344, 34, 20, 140, 41); hanging(rect, 44, 28, 22, 126, 43); hanging(rect, 526, 30, 16, 96, 45);
        root(rect, 296, 60, 2.3, 110, 71, 0.405, 6); root(rect, 142, 70, 0.9, 120, 73, 0.405, 6); root(rect, 280, 176, 3.3, 70, 75, 0.405, 5); root(rect, 206, 30, 1.4, 60, 77, 0.405, 4); root(rect, 558, 70, 1.2, 60, 79, 0.404, 4);
        strands(rect, 150, 278, 0, 34, 81, 0.36, 0, { y: 0, top: x => Math.round(ROSE.y - Math.sqrt(ROSE.r ** 2 - (x - ROSE.x) ** 2)) }); strands(rect, 558, 594, 0, 30, 83, 0.36, 0, { x: 556, y: 46, w: 40, h: 104 });
        for (const l of FORGE_LEDGES) drawLedge(rect, l);
        for (const [x, y] of [[116, 60], [386, 70]]) censer(rect, kit, x, 14, y);
      });
      forgeStone(rect);
      const keeper = room.actors?.find(a => a.kind === "ignis") ?? null;
      forgeVotives(rect, tick, keeper ? 1 - Math.max(hushed(keeper), waiting(keeper)) : 1);
      heartCenser(rect, room, tick, keeper);
      if (!keeper || hushed(keeper) < 0.5) flames(rect, all(FORGE_LEDGES), tick, game.camera.x, 0.387);
      solids(rect, room, this.lips, this.seed, kit);
      forgeFloor(rect);
      cacheLayer(rect, room, "sanctum-front", rect => { for (const [a, b, y, n, s] of [[52, 84, 312, 24, 141], [336, 372, 312, 30, 143], [556, 604, 312, 26, 145]]) waxRun(rect, a, b, y, n, s); });
    },
  },
};

// The dressed stone the Osseous Maw (maw-art.js) is built of too: the same quarry, the same masons.
export const STONEWORK = { S, blind, wall, pier, root, strands, flowers, litChain, wallFall };
