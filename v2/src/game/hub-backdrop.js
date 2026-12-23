// The descent backdrops. The Vessel is deep in the chasm where the church sealed away its sins:
// cathedral spires, aqueducts and arches rise far above and beyond it. Composition and values
// follow the locked concepts (refs/locked/descent-*.png and their notes); everything is drawn here
// in code.
//
// Five depths sit behind play, far to near:
//   0  ghost spires (f 0.05): flat silhouettes running off the top, no tracery.
//   1  massif (f 0.1): the cathedral, with one whole backlit window where a room has one, and the
//      tower city.
//   2  aqueducts and cliffs (f 0.22): one level of arch and tracery; falls from visible spouts.
//   3  near ruins (f 0.38): full detail, with frosted lilac moss, roots, crystal sprigs, rubble and
//      drains.
// Each depth gets more of the fog's mauve haze (the lighting pass, through z), and its feet
// dissolve into its own fog band, drawn by the lighting pass at the depth's mist line (see
// backdropBands): the owner's layered strips, a pale far skyline stepping down to near-dark ruins,
// each standing against the fog at the foot of the one behind. Amber appears only in near-ruin lanterns and the great window's dimmed
// core. Lines are clean: diagonals step by whole pixels at a fixed run, and nothing hangs loose
// (falls leave spouts, chains end in cages, every span ends in a pier, tower or cliff).
//
// Static depths are recorded once per room and replayed for the view (hub-detail.js); only water
// animates. Light comes from the upper left: rims on left edges and tops. Nothing here is walkable.
import { archSpans, hash } from "./materials.js";
import { cacheLayer, viewLeft } from "./hub-detail.js";
import { paintValleySky, ROOFS } from "./valley-sky.js";

const mul = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const MOSS = [0.70, 0.66, 0.84], FROST = [0.92, 0.92, 1.0], COOL_GLASS = [0.74, 0.76, 0.98];
const AMBER = [1.0, 0.68, 0.36], WATER = [0.62, 0.70, 0.92];

// One depth's palette. z sets how much fog the lighting pass mixes in.
function tone(body, z, f, { near = false, water = null } = {}) {
  return {
    f, z, near, m: { z }, body,
    dark: mul(body, 0.62), deep: mul(body, 0.42), seam: mul(body, 0.8),
    rim: mul(body, 1.5), light: mul(body, 1.26),
    moss: mix(body, MOSS, 0.62), frost: mix(body, FROST, 0.8), root: mul(body, 0.58),
    glow: mix(body, COOL_GLASS, 0.5), lit: mix(body, AMBER, 0.85),
    water: water ?? mix(body, WATER, 0.5),
  };
}

// Value structure behind heavy fog: the lighting pass leaves little of a hazed depth's albedo, so
// rims and voussoirs carry a little sky-lit emissive and shadows sit slightly nearer (less fog,
// darker). Applied to every rect drawn with the depth's own material.
function shaded(L, t, i) {
  const e = [0.05, 0.08, 0.14, 0.12][i], dz = [0.02, 0.03, 0.05, 0.05][i];
  const rimM = { z: t.z, e }, lightM = { z: t.z, e: e * 0.55 }, shadeM = { z: t.z - dz }, deepM = { z: t.z - dz * 1.5 };
  return (x, y, w, h, c, m) => {
    if (m === t.m) m = c === t.rim ? rimM : c === t.light ? lightM : c === t.dark || c === t.root ? shadeM : c === t.deep ? deepM : m;
    L(x, y, w, h, c, m);
  };
}

// ---- Clean pixel primitives -------------------------------------------------------------------

// One row of pixels u0..u1 (exclusive) at (x + u, y), coloured by pick(u) (null skips), merged into
// runs of the same colour.
function row(L, x, y, u0, u1, pick, m) {
  let start = u0, cur = null, curM = null;
  for (let u = u0; u <= u1; u++) {
    const got = u < u1 ? pick(u) : null, c = got?.c ?? got, mm = got?.m ?? m;
    if (c !== cur || mm !== curM) {
      if (cur) L(x + start, y, u - start, 1, cur, curM);
      start = u; cur = c; curM = mm;
    }
  }
}

// A taper (spire, pinnacle, gable) standing on y = base with its centre column at cx. Each step is
// `run` rows tall and 1 px narrower per side, so both edges are straight pixel diagonals. The width
// at the foot is 2 × half + 1; the apex is one pixel at base - (half + 1) × run.
function taper(L, cx, base, half, run, col, m, rim = null) {
  cx = Math.round(cx);
  for (let k = 0; k <= half; k++) {
    const hw = half - k, y = base - (k + 1) * run;
    L(cx - hw, y, hw * 2 + 1, run, col, m);
    if (rim && hw > 0) L(cx - hw, y, 1, run, rim, m);
  }
  return base - (half + 1) * run;
}

function spire(L, cx, base, half, run, t, cross = false) {
  const apex = taper(L, cx, base, half, run, t.body, t.m, t.rim);
  cx = Math.round(cx);
  L(cx, apex - 4, 1, 4, t.body, t.m);
  if (cross) L(cx - 1, apex - 3, 3, 1, t.body, t.m);
  return apex - 4;
}

const pinnacle = (L, cx, base, t, run = 4) => spire(L, cx, base, 1, run, t);

// A pointed opening: rows of open spans (null above the apex). Tall enough to close at the apex.
const pointed = w => archSpans(w, Math.ceil(w * 0.75) + 1);

function lancet(L, x, y, w, h, col, m) {
  const sp = archSpans(w, h);
  sp.forEach((s, j) => { if (s) L(x + s[0], y + j, s[1] - s[0], 1, col, m); });
}

// A lancet window fill: deep, cool-backlit, or (near depths only) amber with a dark lower half.
function windowFill(L, x, y, w, h, t, kind) {
  if (kind === "lit") {
    archSpans(w, h).forEach((s, j) => {
      if (!s) return;
      const warm = j < Math.max(6, h * 0.55);
      L(x + s[0], y + j, s[1] - s[0], 1, warm ? t.lit : t.deep, warm ? { z: t.z, e: 0.35 } : t.m);
    });
  } else lancet(L, x, y, w, h, kind === "glow" ? t.glow : t.deep, kind === "glow" ? { z: t.z, e: 0.1 } : t.m);
  if (w >= 5) L(x + (w >> 1), y + Math.round(w * 0.7), 1, h - Math.round(w * 0.7), t.body, t.m);
}

// A gothic tower on y = base: stepped buttresses with pinnacles, string courses, paired or single
// lancets per tier, corner pinnacles and a spire; or a clean stepped break when `broken`.
function tower(L, cx, base, w, h, t, seed, { half = null, run = 4, tiers = 3, glow = 0.18, lit = 0, broken = false, buttress = true, cross = false } = {}) {
  cx = Math.round(cx); w |= 1;
  const hw = w >> 1, x0 = cx - hw, top = base - h;
  let rightTop = top, cut = 0;
  if (broken) {
    // The left shoulder stands highest, then the wall falls away in 3 px steps.
    const fall = 3 + Math.floor(hash(seed, 1) * 3);
    for (let s = 0, sx = x0; sx < x0 + w; s++, sx += 3) {
      const sw = Math.min(3, x0 + w - sx), drop = s * fall + (s && hash(seed, s, 2) > 0.7 ? 2 : 0);
      L(sx, top + drop, sw, h - drop, t.body, t.m);
      L(sx, top + drop, sw, 1, t.rim, t.m);
      rightTop = top + drop;
    }
    cut = rightTop - top;
  } else L(x0, top, w, h, t.body, t.m);
  L(x0, top + 1, 1, h - 1, t.rim, t.m);
  L(x0 + w - 1, rightTop + 1, 1, base - rightTop - 1, t.dark, t.m);
  if (buttress) for (const side of [-1, 1]) {
    const bh = Math.round(h * 0.58), bx = side < 0 ? x0 - 3 : x0 + w;
    L(bx, base - bh, 3, bh, t.body, t.m);
    L(bx, base - bh, 3, 1, t.rim, t.m);
    L(side < 0 ? bx : bx + 2, base - bh + 1, 1, bh - 1, side < 0 ? t.rim : t.dark, t.m);
    pinnacle(L, bx + 1, base - bh, t, 3);
    const lh = Math.round(h * 0.3), lx = side < 0 ? bx - 2 : bx + 3;
    L(lx, base - lh, 2, lh, t.body, t.m);
    L(lx, base - lh, 2, 1, t.rim, t.m);
  }
  const tierH = Math.floor((h - 8) / tiers);
  for (let k = 0; k < tiers; k++) {
    const ty = top + 8 + k * tierH;
    if (ty < top + cut + 4) continue;
    L(x0 - 1, ty, w + 2, 1, t.rim, t.m);
    L(x0, ty + 1, w, 1, t.dark, t.m);
    const pair = w >= 19, ww = pair ? Math.max(3, Math.round(w * 0.22)) : Math.max(3, Math.round(w * 0.34) | 1);
    const wh = Math.max(6, tierH - 7), off = Math.max(1, Math.round(w * 0.1));
    const xs = pair ? [cx - off - ww, cx + off + 1] : [cx - (ww >> 1)];
    xs.forEach((wx, q) => {
      const r = hash(seed, k, q + 3);
      windowFill(L, wx, ty + 4, ww, wh, t, t.near && r < lit ? "lit" : r < glow ? "glow" : "deep");
    });
  }
  if (!broken) {
    L(x0 - 1, top, w + 2, 2, t.rim, t.m);
    pinnacle(L, x0, top, t);
    pinnacle(L, x0 + w - 1, top, t);
    const sh = half ?? Math.max(1, hw - 2);
    if (sh) spire(L, cx, top, sh, run, t, cross);
  }
}

// A flying buttress from a wall at (x0, y0) down and out to a pier top at x1, falling 1 px every
// 2 px, with a thickened springing at each end, the pier to `foot`, and a pinnacle.
function flyer(L, x0, y0, x1, foot, t) {
  const dir = Math.sign(x1 - x0), n = Math.abs(x1 - x0);
  for (let i = 0; i <= n; i++) {
    const u = i / n, y = y0 + (i >> 1), th = 3 + Math.round(6 * (1 - Math.sin(Math.PI * u)) ** 2);
    L(x0 + dir * i, y, 1, th, t.body, t.m);
    L(x0 + dir * i, y, 1, 1, t.rim, t.m);
  }
  const py = y0 + (n >> 1), px = x1 - 2;
  L(px, py, 5, foot - py, t.body, t.m);
  L(px, py, 1, foot - py, t.rim, t.m);
  L(px + 4, py, 1, foot - py, t.dark, t.m);
  pinnacle(L, px + 2, py, t, 4);
}

// The great window, after the locked Choir guide: geometric tracery in a pointed arch. Two
// sub-arches on a central mullion, each outlined by a dark moulding, hold two or three lancets
// with true pointed heads and a quatrefoil in their own head. Above them the main head carries a
// rose: a dark ring with six cusped foils that touch it and taper in to a small centre light. One
// transom crosses the lancets. Glass is warm at the rose (the dimmed amber core), cooling downward.
// One or two whole panes are broken out, dark inside, with a pale jagged shard on one side and a
// crack running into the next pane.
function greatWindow(L, wx, wy, ww, wh, t) {
  const stone = mul(t.body, 0.55), edge = mul(t.body, 0.9), mould = mul(t.body, 0.34), wz = { z: t.z - 0.2 };
  const hole = { c: mul(t.deep, 0.5), m: wz }, shard = { c: mix(t.body, [0.86, 0.88, 1.0], 0.45), m: { z: t.z - 0.1, e: 0.08 } };
  const warm = [1.0, 0.84, 0.66], cool = [0.62, 0.66, 0.92];
  // Dimmed (owner: "they stand out too much"): the glass leans toward the stone, keeps a low glow,
  // and sits deeper in the haze, so the window is a soft light in the massif, not a lamp.
  const glassAt = k => mix(mix(t.body, cool, 0.38), mix(t.body, warm, 0.55), k);
  const glass = [0, 1, 2, 3, 4].map(q => ({ c: glassAt(q / 4), m: { z: t.z - 0.1, e: (0.1 + 0.14 * q / 4) } }));
  const ribbed = glass.map(g => ({ c: mul(g.c, 0.8), m: g.m }));
  const spans = archSpans(ww, wh), cx = (ww - 1) / 2;
  const mid = ww >= 40 ? 2 : 1, subW = Math.floor((ww - 4 - mid) / 2), subX = [2, ww - 2 - subW];
  const subTop = Math.round(ww * 0.42), sub = archSpans(subW, wh - subTop);
  const per = subW >= 22 ? 3 : 2, lw = Math.floor((subW - 2 - (per - 1)) / per);
  const lsp = (subW - 2 - lw * per) / Math.max(1, per - 1), lanceX = Array.from({ length: per }, (_, k) => 1 + Math.round(k * (lw + lsp)));
  // A true lancet head: two arcs of radius lw struck from the opposite springings.
  const headH = Math.max(2, Math.round(lw * 0.87)), L0 = subTop + Math.round(subW * 0.62) + headH;
  const inLance = (lu, v) => {
    if (lu < 0 || lu >= lw || v < L0 - headH) return false;
    if (v >= L0) return true;
    const px = lu + 0.5, py = L0 - v - 0.5;
    return (px - lw) ** 2 + py ** 2 <= lw * lw && px ** 2 + py ** 2 <= lw * lw;
  };
  const qr = Math.max(2.5, Math.min(subW * 0.24, (L0 - headH - subTop) * 0.42)), qy = subTop + (L0 - headH - subTop) * 0.58;
  const rr = Math.min(ww * 0.25, subTop * 0.52), rcy = subTop * 0.52;
  const transom = L0 + Math.round((wh - L0) * 0.48);
  const inSub = (sx, su, v) => { const r = v >= subTop ? sub[v - subTop] : null; return su >= 0 && su < subW && !!r && su >= r[0] && su < r[1]; };
  // Returns a glass level 0..4, -2 for a dark moulding, -1 for plain stone.
  const lit = (u, v) => {
    const dx = u + 0.5 - (cx + 0.5), dy = v + 0.5 - rcy, d = Math.hypot(dx, dy);
    if (d < rr + 0.5) {
      if (d >= rr - 1) return -2;
      const rc = Math.max(1.2, rr * 0.2);
      if (d < rc) return 4;
      if (d < rc + 1) return -2;
      // Six cusped foils: each widens outward from the centre light and rounds off at the ring.
      const n = 6, sector = Math.PI * 2 / n, a = Math.atan2(dy, dx) + Math.PI / 2;
      const phi = Math.abs(((a % sector) + sector) % sector - sector / 2) / (sector / 2);
      const k = (d - rc - 1) / (rr - rc - 2);
      return phi < 0.15 + 0.7 * Math.sin(Math.PI * Math.min(1, k) * 0.62) && k < 0.98 ? 4 : -1;
    }
    for (const sx of subX) {
      const su = u - sx;
      if (su < 0 || su >= subW || v < subTop - 1) continue;
      if (!inSub(sx, su, v)) return inSub(sx, su, v + 1) || inSub(sx, su - 1, v) || inSub(sx, su + 1, v) ? -2 : -1;
      // The sub-arch moulding runs 1 px inside its outline too.
      if (!inSub(sx, su - 1, v) || !inSub(sx, su + 1, v) || !inSub(sx, su, v - 1)) return -2;
      // A quatrefoil in the sub-arch head: four round lobes on the axes.
      const qx = su - (subW - 1) / 2, qv = v - qy, lr = qr * 0.5;
      if ([[0, -1], [1, 0], [0, 1], [-1, 0]].some(([ax, ay]) => Math.hypot(qx - ax * lr, qv - ay * lr) < lr + 0.2)) return 4;
      if (v === transom) return -1;
      for (const lx of lanceX) if (inLance(su - lx, v)) return v < L0 ? 3 : Math.round(Math.max(0, 1 - (v - L0) / (wh - L0) * 0.8) * 3);
      return -1;
    }
    return -1;
  };
  // Broken panes: whole cells between mullions and ribs, at most two per window.
  const band = v => Math.floor((v - L0 - 5) / 9);
  const lastBand = band(wh - 3);
  const panes = [{ s: 0, k: per - 1, b: 1 }, { s: 1, k: 0, b: lastBand - 1 }].slice(0, ww >= 50 ? 2 : 1);
  const paneAt = (u, v) => {
    if (v <= L0 + 5) return null;
    for (const [s, sx] of subX.entries()) for (const [k, lx] of lanceX.entries()) {
      const lu = u - sx - lx;
      if (lu < 0 || lu >= lw) continue;
      const p = panes.find(p => p.s === s && p.k === k && p.b === band(v));
      return p ? { p, lu } : null;
    }
    return null;
  };
  for (let v = 0; v < wh; v++) {
    const sp = spans[v];
    if (!sp) continue;
    row(L, wx, wy + v, sp[0], sp[1], u => {
      const inFrame = u - sp[0] < 2 || sp[1] - 1 - u < 2 || v < 2;
      const q = inFrame ? -1 : lit(u, v);
      if (q >= 0) {
        const hit = paneAt(u, v);
        // The whole cell is dark, with a jagged shard 1-2 px wide down its left side only.
        if (hit) return hit.lu < (hash(wx, v, 33) > 0.5 ? 2 : 1) ? shard : hole;
        // A crack from the broken pane's lower right corner, running down-left into the pane below.
        const o = (v - L0 - 5) % 9, up = o >= 0 && o < 4 ? paneAt(u, v - o - 1) : null;
        if (up && up.lu === lw - 1 - o) return hole;
        return v > L0 && (v - L0) % 9 === 4 ? ribbed[q] : glass[q];
      }
      if (q === -2) return { c: mould, m: wz };
      return { c: inFrame && (u === sp[0] || u === sp[1] - 1) ? edge : stone, m: wz };
    }, wz);
  }
  // Hood moulding: the band between an arch 3 px larger all round and the window's own head.
  const hood = archSpans(ww + 6, wh + 3), springAt = Math.round((wh + 3) * 0.62);
  for (let j = 0; j < springAt; j++) {
    const o = hood[j];
    if (!o) continue;
    const i = j >= 3 ? spans[j - 3] : null, y = wy - 3 + j;
    if (!i) { L(wx - 3 + o[0], y, o[1] - o[0], 1, edge, wz); continue; }
    L(wx - 3 + o[0], y, 3 + i[0] - o[0], 1, edge, wz);
    L(wx + i[1], y, o[1] - 3 - i[1], 1, edge, wz);
  }
  L(wx - 5, wy - 3 + springAt, 3, 2, edge, wz);
  L(wx + ww + 2, wy - 3 + springAt, 3, 2, edge, wz);
  L(wx - 3, wy + wh, ww + 6, 3, edge, wz);
  L(wx - 3, wy + wh + 3, ww + 6, 1, mul(t.body, 0.5), wz);
}

// A cathedral front: a wall from wallTop to base under a 45-degree gable, the great window (or a
// row of lancets), a gable cross, string courses, flanking towers whose spires leave the frame, and
// flying buttresses.
function facade(L, { cx, w, wallTop, base, win = null, towerTop = -60, flyers = true }, t, seed) {
  w |= 1;
  const hw = w >> 1, x0 = cx - hw;
  L(x0, wallTop, w, base - wallTop, t.body, t.m);
  L(x0, wallTop, 1, base - wallTop, t.rim, t.m);
  L(x0 + w - 1, wallTop, 1, base - wallTop, t.dark, t.m);
  const apex = taper(L, cx, wallTop, hw, 1, t.body, t.m, t.rim);
  spire(L, cx, apex + 1, 2, 3, t, true);
  if (win) greatWindow(L, win.x, win.y, win.w, win.h, t);
  else {
    const lw = Math.max(5, Math.round(w * 0.12) | 1);
    for (const q of [-1, 0, 1]) windowFill(L, cx + q * (lw + 4) - (lw >> 1), wallTop + 10, lw, Math.round(lw * 2.6), t, q ? "deep" : "glow");
  }
  const below = (win ? win.y + win.h + 10 : wallTop + 40);
  // String courses: a moulding (lit top, body, shadowed underside) carried on small corbels, so it
  // reads as part of the wall rather than a loose line of pixels when a lantern lights it.
  for (let y = below; y < base - 10; y += 34) {
    L(x0 - 1, y, w + 2, 1, t.light, t.m);
    L(x0 - 1, y + 1, w + 2, 1, t.body, t.m);
    L(x0, y + 2, w, 1, t.dark, t.m);
    for (let x = x0 + 2; x < x0 + w - 3; x += 6) L(x, y + 3, 2, 2, t.dark, t.m);
  }
  const tw = Math.round(w * 0.3) | 1;
  for (const side of [-1, 1]) {
    const tx = side < 0 ? x0 - (tw >> 1) - 1 : x0 + w + (tw >> 1);
    tower(L, tx, base, tw, base - towerTop, t, seed + (side < 0 ? 1 : 2), { tiers: 6, run: 5, glow: 0.3, cross: true });
    if (flyers) flyer(L, tx + side * ((tw >> 1) + 4), wallTop + 30, tx + side * ((tw >> 1) + 34), base, t);
  }
}

// ---- Aqueducts and arcades ----------------------------------------------------------------------

// One arched bay: spandrel masonry over a pointed opening `aw` wide with its apex at row 0 of the
// head, a 2 px voussoir ring (alternating tones at the near depth), a keystone and imposts.
function archBay(L, ax, y0, aw, t, detail) {
  const sp = pointed(aw), h = sp.length;
  const open = (u, j) => u >= 0 && u < aw && (j >= h || (j >= 0 && sp[j] && u >= sp[j][0] && u < sp[j][1]));
  const ringAt = (u, j) => {
    for (let dj = -2; dj <= 2; dj++) for (let du = -2; du <= 2; du++) if (open(u + du, j + dj)) return true;
    return false;
  };
  const first = sp.findIndex(s => s), cx = (aw - 1) / 2;
  for (let j = 0; j < h; j++) {
    row(L, ax, y0 + j, 0, aw, u => {
      if (open(u, j)) return null;
      if (!ringAt(u, j)) return t.body;
      return Math.floor((Math.atan2(h - j, u - cx) + 0.12) / 0.26) % 2 ? t.light : t.rim;
    }, t.m);
  }
  const kx = ax + Math.floor(cx) - 1, ky = y0 + first - 3;
  L(kx, ky, aw % 2 ? 3 : 4, 3, t.rim, t.m);
  const spring = sp.findIndex(s => s && s[0] === 0 && s[1] === aw);
  const iy = y0 + (spring < 0 ? h : spring) - 1;
  L(ax - 2, iy, 2, 2, t.rim, t.m);
  L(ax + aw, iy, 2, 2, t.rim, t.m);
  return h;
}

function pierShaft(L, x, top, w, bottom, t, detail, plinth) {
  L(x, top, w, bottom - top, t.body, t.m);
  L(x, top, 1, bottom - top, t.rim, t.m);
  L(x + w - 1, top, 1, bottom - top, t.dark, t.m);
  if (detail > 1) for (let y = top + 7; y < bottom - 2; y += 8) L(x + 1, y, w - 2, 1, t.seam, t.m);
  if (plinth && bottom < 360) {
    L(x - 1, bottom - 8, w + 2, 8, t.body, t.m);
    L(x - 1, bottom - 8, w + 2, 1, t.rim, t.m);
    L(x - 2, bottom - 4, w + 4, 4, t.body, t.m);
    L(x - 2, bottom - 4, w + 4, 1, t.rim, t.m);
  }
}

// An aqueduct (or arcade) from x0 to x1: a cornice and channel (or balustrade) on `deck`, an upper
// tier of half-width arches over a string course, and a lower tier of tall piers down to `ground`.
// A collapsed span (`gap`) breaks off in clean steps with a hanging half arch; the channel spills
// at its ends. `spouts` adds outlets under the cornice that falls leave from. Where `ends` is set,
// each end meets a tower that rises above the deck.
function aqueduct(L, x0, x1, deck, ground, t, seed, { bay = 44, pier = 8, tiers = 2, gap = null, channel = true, rail = false, spouts = [], ends = [false, false], detail = 1 } = {}) {
  const inGap = x => gap && x >= gap[0] && x < gap[1];
  const segs = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  const upper = tiers === 2, ub = bay >> 1, up = Math.max(4, pier - 3);
  const uh = upper ? pointed(ub - up).length + 6 : 0;
  const mid = deck + 4 + uh, lowTop = upper ? mid + 3 : deck + 4;
  // Lower tier.
  for (let bx = x0; bx < x1; bx += bay) {
    const pierOk = !inGap(bx) && !inGap(bx + pier - 1);
    if (pierOk) pierShaft(L, bx, lowTop, pier, ground, t, detail, true);
    const ax = bx + pier, aw = Math.min(bay - pier, x1 - ax);
    if (aw < 7) continue;
    if (inGap(ax) || inGap(ax + aw - 1)) {
      // A half arch still hanging from the surviving pier, broken off in steps.
      if (pierOk) {
        const dir = inGap(ax) ? 1 : -1, px = dir > 0 ? ax : ax + aw;
        for (let k = 0; k < 4; k++) L(dir > 0 ? px + k * 2 : px - (k + 1) * 2, lowTop, 2, 12 - k * 3, t.body, t.m);
      }
      continue;
    }
    archBay(L, ax, lowTop, aw, t, detail);
  }
  if (upper) {
    for (let bx = x0; bx < x1; bx += ub) {
      const px = bx + ((pier - up) >> 1);
      if (!inGap(px) && !inGap(px + up - 1)) pierShaft(L, px, deck + 4, up, mid, t, detail, false);
      const ax = px + up, aw = Math.min(ub - up, x1 - ax);
      if (aw >= 5 && !inGap(ax) && !inGap(ax + aw - 1)) archBay(L, ax, deck + 4, aw, t, detail);
    }
    for (const [a, b] of segs) {
      if (b - a < 2) continue;
      L(a, mid, b - a, 2, t.body, t.m);
      L(a, mid, b - a, 1, t.rim, t.m);
      L(a, mid + 2, b - a, 1, t.dark, t.m);
    }
  }
  for (const [a, b] of segs) {
    if (b - a < 2) continue;
    L(a, deck, b - a, 4, t.body, t.m);
    L(a, deck, b - a, 1, t.rim, t.m);
    L(a, deck + 3, b - a, 1, t.dark, t.m);
    if (detail > 1) for (let x = a + 2; x < b - 2; x += 6) L(x, deck + 4, 2, 2, t.body, t.m);
    if (channel) {
      L(a, deck - 5, b - a, 5, t.body, t.m);
      L(a, deck - 5, b - a, 1, t.rim, t.m);
      L(a + 1, deck - 3, b - a - 2, 1, t.water, { z: t.z, e: 0.16 });
    } else if (rail) {
      L(a, deck - 7, b - a, 2, t.body, t.m);
      L(a, deck - 7, b - a, 1, t.rim, t.m);
      for (let x = a + 1; x < b - 1; x += 3) L(x, deck - 5, 1, 5, t.body, t.m);
    }
  }
  if (gap) {
    // Clean stepped breaks at both ends of the collapse, the cornice and channel overhanging.
    for (const [ex, dir] of [[gap[0], 1], [gap[1], -1]]) {
      for (let k = 0; k < 3; k++) {
        const x = dir > 0 ? ex + k * 2 : ex - (k + 1) * 2;
        L(x, deck - (channel ? 5 : 0) + k * 3, 2, 8 - k * 2, t.body, t.m);
        L(x, deck - (channel ? 5 : 0) + k * 3, 2, 1, t.rim, t.m);
      }
    }
  }
  for (const sx of spouts) {
    // A spout under the cornice: a projecting block with a dark mouth the fall leaves from.
    L(sx - 5, deck + 4, 11, 4, t.body, t.m);
    L(sx - 5, deck + 4, 11, 1, t.rim, t.m);
    L(sx - 4, deck + 7, 9, 1, t.deep, t.m);
  }
  ends.forEach((on, k) => {
    if (!on) return;
    const ex = k ? x1 + 9 : x0 - 9;
    tower(L, ex, ground, 21, ground - deck + 40, t, seed + k * 13, { tiers: 4, run: 4, glow: 0.2, lit: 0.3 });
  });
}

// ---- Cliffs, chapels, niches and growth ---------------------------------------------------------

// Frosted lilac moss on a ledge top at y from x0 to x1: low lumps, a paler crown, white crystal
// sprigs standing on the lumps, and short drips under the edge.
function frostMoss(L, x0, x1, y, t, seed, drips = true) {
  for (let x = x0; x < x1;) {
    const w = Math.min(x1 - x, 3 + Math.floor(hash(seed, x, 1) * 9));
    if (hash(seed, x, 2) > 0.25) {
      L(x, y - 1, w, 1, t.moss, t.m);
      if (w > 4) L(x + 1, y - 2, w - 2, 1, mix(t.moss, t.frost, 0.4), t.m);
      if (hash(seed, x, 3) > 0.62 && w > 3) {
        const cx = x + 1 + Math.floor(hash(seed, x, 4) * (w - 2)), top = y - (w > 4 ? 2 : 1);
        L(cx, top - 3, 1, 3, t.frost, { z: t.z, e: 0.22 });
        L(cx - 1, top - 2, 1, 1, t.frost, { z: t.z, e: 0.18 });
        L(cx + 1, top - 1, 1, 1, t.frost, { z: t.z, e: 0.18 });
      }
      if (drips) for (let i = 0; i < w; i += 2) {
        const v = hash(seed, x + i, 5);
        if (v > 0.6) L(x + i, y + 1, 1, 1 + Math.floor((v - 0.6) * 10), t.moss, t.m);
      }
    }
    x += w + 1 + Math.floor(hash(seed, x, 6) * 6);
  }
}

// A root hanging from (x, y): 2 px thick for its upper part, stepping sideways 1 px at a time,
// with a short side root.
function root(L, x, y, len, t, seed) {
  let cx = x, j = 0;
  while (j < len) {
    const seg = Math.min(len - j, 5 + Math.floor(hash(seed, j, 1) * 7));
    L(cx, y + j, j < len * 0.45 ? 2 : 1, seg, t.root, t.m);
    j += seg;
    cx += hash(seed, j, 2) > 0.5 ? 1 : -1;
    if (hash(seed, j, 3) > 0.8 && j < len - 6) L(cx + 2, y + j, 1, 3 + Math.floor(hash(seed, j, 4) * 5), t.root, t.m);
  }
}

function roots(L, x0, x1, y, maxLen, t, seed) {
  for (let x = x0; x < x1; x += 3 + Math.floor(hash(seed, x, 7) * 6)) {
    const v = hash(seed, x, 8);
    if (v > 0.35) root(L, x, y, Math.round(maxLen * (0.3 + 0.7 * v * v)), t, seed + x);
  }
}

// An uneven hill or cliff top through the points [x, y]: many small drops at unequal widths, broken
// seams in its face, and roots hung over its own edge.
function bluff(L, pts, t, seed, { rootLen = 26 } = {}) {
  const at = x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, ya] = pts[i], [b, yb] = pts[i + 1]; return ya + (yb - ya) * Math.min(1, Math.max(0, (x - a) / (b - a))); };
  for (let x = pts[0][0], end = pts[pts.length - 1][0]; x < end;) {
    const w = 3 + Math.floor(hash(seed, x, 1) * 6), y = Math.round(at(x + w / 2) + (hash(seed, x, 2) - 0.5) * 4), v = hash(seed, x, 3);
    L(x, y, w, 360 - y, t.body, t.m); L(x, y, w, 1, t.rim, t.m);
    if (v > 0.45) L(x, y + 10 + Math.floor(v * 40), w + 3, 1, t.seam, t.m);
    if (v < 0.3) root(L, x + 1, y + 1, Math.round(rootLen * (0.4 + 2 * v)), t, seed + x);
    x += w;
  }
}

// Fallen blocks at a wall foot: stacked rectangles with lit tops.
function rubble(L, x0, x1, base, t, seed) {
  for (let x = x0; x < x1;) {
    const w = 3 + Math.floor(hash(seed, x, 1) * 6), h = 2 + Math.floor(hash(seed, x, 2) * 4);
    L(x, base - h, w, h, t.body, t.m);
    L(x, base - h, w, 1, t.rim, t.m);
    if (w > 4 && hash(seed, x, 3) > 0.5) { L(x + 1, base - h - 2, w - 3, 2, t.body, t.m); L(x + 1, base - h - 2, w - 3, 1, t.rim, t.m); }
    x += w + Math.floor(hash(seed, x, 4) * 4);
  }
}

// A drain or culvert mouth on a wall face where a fall leaves the masonry: a hooded opening with a
// keystone, a dark throat and a sill the water spills over.
function drain(L, cx, y, w, t) {
  const ow = (w + 4) | 1, x = Math.round(cx - ow / 2), h = Math.max(7, Math.round(ow * 0.9));
  archSpans(ow + 4, h + 3).forEach((s, j) => { if (s) L(x - 2 + s[0], y - h - 3 + j, s[1] - s[0], 1, t.rim, t.m); });
  archSpans(ow, h).forEach((s, j) => { if (s) L(x + s[0], y - h + j, s[1] - s[0], 1, mul(t.deep, 0.6), t.m); });
  L(x + (ow >> 1) - 1, y - h - 4, 3, 3, t.rim, t.m);
  // A thin sill no wider than the hood, so the outlet never reads as a column capital.
  L(x - 1, y, ow + 2, 1, t.rim, t.m);
  L(x - 1, y + 1, ow + 2, 1, t.dark, t.m);
}

// A rock wall of the chasm. `edge` lists [y, x] steps: from each y down to the next, the face stands
// at x. side -1 puts the rock on the left (face toward +x, in shadow); side 1 on the right (face
// lit). Ledges that step out get a lit top and frosted moss; overhangs get roots underneath.
function cliff(L, side, edge, t, seed, { moss = true, rootLen = 30 } = {}) {
  const far = side < 0 ? -40 : 820;
  for (let k = 0; k < edge.length; k++) {
    const [ya, ex] = edge[k], yb = edge[k + 1]?.[0] ?? 360;
    const a = side < 0 ? far : ex, w = side < 0 ? ex - far : far - ex;
    L(a, ya, w, yb - ya, t.body, t.m);
    if (side < 0) L(ex - 2, ya, 2, yb - ya, t.dark, t.m);
    else L(ex, ya, 1, yb - ya, t.rim, t.m);
    for (let y = ya + 9; y < yb - 3; y += 11 + Math.floor(hash(seed, y, 1) * 9)) {
      const len = 8 + Math.floor(hash(seed, y, 2) * 22), from = side < 0 ? ex - 4 - len : ex + 3;
      L(from, y, len, 1, t.seam, t.m);
    }
    const next = edge[k + 1];
    if (!next) continue;
    const out = side < 0 ? next[1] > ex : next[1] < ex;
    const lo = Math.min(ex, next[1]), hi = Math.max(ex, next[1]);
    if (out) {
      L(lo, yb, hi - lo, 1, t.rim, t.m);
      if (moss) frostMoss(L, lo, hi, yb, t, seed + yb);
    } else if (rootLen) roots(L, lo + 1, hi - 1, yb, rootLen, t, seed + yb);
  }
}

// A carved niche in a wall or cliff face: a recess with a moulded surround and sill, empty, with a
// lantern hanging inside at the near depth.
function niche(L, cx, base, w, h, t, lantern = false) {
  w |= 1;
  const x = cx - (w >> 1);
  lancet(L, x - 2, base - h - 2, w + 4, h + 2, t.rim, t.m);
  lancet(L, x, base - h, w, h, t.deep, t.m);
  L(x - 3, base, w + 6, 2, t.rim, t.m);
  L(x - 3, base + 2, w + 6, 1, t.dark, t.m);
  if (lantern) {
    const top = base - h + Math.round(w * 0.7);
    L(cx, top, 1, 6, t.dark, t.m);
    L(cx - 1, top + 6, 3, 1, t.dark, t.m);
    L(cx - 1, top + 7, 3, 3, t.lit, { z: t.z, e: 0.6 });
    L(cx - 1, top + 10, 3, 1, t.dark, t.m);
  }
}

// A ruined church on y = base: a bell tower in three stages with set-back buttresses, its spire whole
// or snapped, and a roofless nave whose traceried windows stand open to whatever is behind them, with
// the last rafters over it and its far bay fallen in steps. The seed says which end the tower is.
function chapel(L, x0, w, base, h, t, seed, { lit = 0.4, door = true } = {}) {
  w |= 1;
  const flip = hash(seed, 1) < 0.5, tw = Math.max(11, Math.round(w * 0.38)) | 1, nave = w - tw;
  // Everything is placed from the tower's end; edges are lit and shaded by where they fall on screen.
  const P = (u, y, ww, hh, c, m = t.m) => { if (ww > 0 && hh > 0) L(flip ? x0 + w - u - ww : x0 + u, y, ww, hh, c, m); };
  const block = (u, y, ww, hh) => { P(u, y, ww, hh, t.body); L(flip ? x0 + w - u - ww : x0 + u, y, 1, hh, t.rim, t.m); L((flip ? x0 + w - u - ww : x0 + u) + ww - 1, y, 1, hh, t.dark, t.m); };
  const ledge = (u, y, ww) => { P(u, y, ww, 1, t.rim); P(u, y + 1, ww, 1, t.dark); };
  const ivy = (u, y, n, k) => { for (let q = 0; q < n; q += 2) P(u + (hash(seed, k, q) > 0.6 ? 1 : 0), y + q, 1, 2, t.root); };
  // How far down from its point a pointed opening of half-width r is cut, at dx from its middle.
  const drop = (dx, r) => Math.round(r * 1.73 - Math.sqrt(Math.max(0, 4 * r * r - (r + Math.abs(dx)) ** 2)));

  // The nave: eaves at about half the tower's height, walled column by column round its windows.
  const nh = Math.round(h * 0.52), eaves = base - nh, bays = Math.max(1, Math.round(nave / 15)), bw = nave / bays;
  const sill = base - Math.round(nh * 0.30), head = eaves + Math.max(4, Math.round(nh * 0.12)), r = Math.max(2, Math.floor((bw - 6) / 2));
  const crown = u => { // the wall's ragged top, falling away over the last bay
    const over = u - tw - nave + bw * 0.9;
    return eaves + (over <= 0 ? 0 : Math.round(Math.floor(over / 3) * nh * 0.14 + hash(seed, Math.floor(over / 3), 11) * 4));
  };
  let fell = -1; // the bay whose arch has broken: nothing hangs on past the break
  for (let u = tw; u < w; u++) {
    const bay = Math.min(bays - 1, Math.floor((u - tw) / bw)), dx = u - Math.round(tw + (bay + 0.5) * bw), top = crown(u);
    if (Math.abs(dx) <= r) {
      const arch = fell === bay ? -1 : head + drop(dx, r);
      if (arch <= top) fell = bay;
      if (arch > top) P(u, top, 1, arch - top, t.body);
      P(u, Math.max(top, sill), 1, base - Math.max(top, sill), t.body);
      if (arch > top) P(u, arch, 1, 1, t.dark);
      if (bay < bays - 1 || bays === 1) { // tracery: a mullion, and an eye where the lights part
        if (dx === 0) P(u, head + r + 1, 1, sill - head - r - 1, t.body);
        else if (r > 3 && arch > top) { const eye = q => head + r + 1 + Math.round(Math.abs(q - r / 2)), y0 = eye(Math.abs(dx)), y1 = eye(Math.abs(dx) + 1); P(u, Math.min(y0, y1), 1, Math.abs(y0 - y1) + 1, t.body); }
      }
    } else P(u, top, 1, base - top, t.body);
    if (Math.abs(dx) > r || fell !== bay) P(u, top, 1, 1, u % 5 > 1 ? t.rim : t.moss);
  }
  ledge(tw, sill, Math.round(nave - bw * 0.35));
  for (let y = sill + 6; y < base - 2; y += 6) for (let u = tw + 3 + (y % 4) * 2; u < w - 5; u += 11) P(u, y, 5, 1, t.seam);
  // Buttresses between the bays, stepped twice, each with a small pinnacle.
  for (let b = 1; b < bays; b++) {
    const u = Math.round(tw + b * bw) - 1;
    block(u, eaves - 3, 3, 3 + nh); block(u - 1, eaves + Math.round(nh * 0.42), 5, base - eaves - Math.round(nh * 0.42));
    P(u - 1, eaves + Math.round(nh * 0.42), 5, 1, t.rim); P(u + 1, eaves - 8, 1, 5, t.body); P(u, eaves - 4, 3, 1, t.rim);
  }
  // What is left of the roof: slates against the tower, then bare rafters under a sagging ridge.
  const rh = Math.round(nh * 0.42), held = Math.round(bw * 0.7);
  for (let y = 0; y < rh; y++) {
    const ww = Math.round(held * (0.55 + 0.45 * y / rh)) + Math.floor(hash(seed, y >> 1, 21) * 4);
    P(tw, eaves - rh + y, ww, 1, y % 4 === 3 ? t.seam : t.dark); if (y === 0) P(tw, eaves - rh, ww, 1, t.rim);
  }
  // Every rafter stands on the wall; the ridge runs from the slates to the last one still whole.
  const span = nave - bw * 0.95, ridge = u => eaves - rh + 1 + Math.round(u * 0.09), posts = [];
  for (let u = held + 3; u < span; u += 5) posts.push(u);
  const whole = posts.length > 1 ? posts.at(-2) : -1;
  for (const u of posts) { const y = u <= whole ? ridge(u) : eaves - Math.round(rh * (0.3 + hash(seed, u, 23) * 0.4)); P(tw + u, y, 1, crown(tw + u) - y + 1, t.dark); }
  for (let u = Math.round(held * 0.5); u <= whole; u++) P(tw + u, ridge(u), 1, 1, t.body);
  if (nave > 16) ivy(tw + 1, eaves + 1, Math.round(nh * 0.4), 31);

  // The tower, each stage a little narrower than the one under it.
  const top = base - h, s1 = base - Math.round(h * 0.40), s2 = base - Math.round(h * 0.68), mid = tw >> 1;
  block(0, top, tw, h); block(-1, s2, tw + 2, base - s2); block(-3, s1, tw + 6, base - s1);
  ledge(-4, s1, tw + 8); ledge(-2, s2, tw + 4); ledge(-1, top, tw + 2);
  for (const u of [0, tw - 3]) { block(u, s2 - Math.round(h * 0.16), 3, Math.round(h * 0.16)); block(u - (u ? -1 : 1), s1 - Math.round(h * 0.14), 3, Math.round(h * 0.14)); }
  const opening = (u, y, ww, hh, c, m) => archSpans(ww, hh).forEach((s, k) => s && P(u + s[0], y + k, s[1] - s[0], 1, c, m));
  // The belfry's louvred pair, a tall light in the middle stage (lamplit near to), and the west door.
  const lw = Math.max(3, Math.floor((tw - 7) / 2)) | 1, lh = Math.round(h * 0.21);
  if (tw >= 13) for (const u of [mid - lw, mid + 1]) { opening(u, top + 5, lw, lh, t.deep, t.m); for (let y = top + 5 + lw; y < top + 4 + lh; y += 3) P(u, y, lw, 1, t.seam); }
  else opening(mid - 2, top + 5, 5, lh, t.deep, t.m);
  const mw = Math.max(3, Math.round(tw * 0.3)) | 1, mh = Math.round(h * 0.17), on = t.near && hash(seed, 0, 2) < lit + 0.25;
  opening(mid - (mw >> 1), s2 + 6, mw, mh, on ? t.lit : t.deep, on ? { z: t.z, e: 0.35 } : t.m);
  P(mid, s2 + 6 + mw, 1, mh - mw, t.body); P(mid - (mw >> 1) - 1, s2 + 6 + mh, mw + 2, 1, t.rim);
  if (door) {
    const dw = Math.max(7, Math.round(tw * 0.5)) | 1, dh = Math.min(20, Math.round(h * 0.26));
    opening(mid - (dw >> 1) - 1, base - dh - 2, dw + 2, dh + 2, t.rim, t.m); opening(mid - (dw >> 1), base - dh, dw, dh, t.deep, t.m);
  }
  // Pinnacles at the corners, then the spire: whole, or snapped off with its stones showing.
  for (const u of [-1, tw - 2]) { block(u, top - 5, 3, 5); P(u + 1, top - 9, 1, 4, t.body); }
  const sh = Math.round(tw * 1.25), stump = hash(seed, 41) < 0.55 ? 0.42 + hash(seed, 42) * 0.2 : 1;
  for (let y = 0; y < Math.round(sh * stump); y++) {
    const half = Math.round((mid - 2) * (1 - y / sh)), gap = stump < 1 && y > sh * stump - 5 ? Math.round((y - sh * stump + 5) * half * 0.3) : 0;
    P(mid - half, top - 1 - y, half * 2 + 1 - gap, 1, y % 5 === 4 ? t.seam : t.body); L((flip ? x0 + w - 1 - mid : x0 + mid) - half + (flip ? gap : 0), top - 1 - y, 1, 1, t.rim, t.m);
  }
  if (stump === 1) { P(mid, top - sh - 6, 1, 7, t.body); P(mid - 1, top - sh - 4, 3, 1, t.body); }
  ivy(1, s2 + 2, Math.round(h * 0.18), 33); ivy(tw - 2, top + 3, Math.round(h * 0.16), 34);
  // Fallen stones at the foot of the open end.
  for (let k = 0; k < 6; k++) { const ww = 2 + Math.floor(hash(seed, k, 51) * 4), hh = 1 + Math.floor(hash(seed, k, 52) * 3); P(w - 7 + Math.floor(hash(seed, k, 53) * 13), base - hh, ww, hh, t.body); P(w - 7 + Math.floor(hash(seed, k, 53) * 13), base - hh, ww, 1, t.rim); }
}

// A tree grown in from the ruins: a visible trunk stepping 1 px at a time, flared roots and two
// forks, under a canopy of five overlapping stepped lumps (back ones first). Each lump has a shaded
// underside, a frosted crown that follows its outline, a lit band on the upper left and a crystal
// speck or two; strands of 6-14 px hang from the lowest lumps. No green: dark lilac-grey.
function tree(L, x, base, h, t, seed) {
  const leaf = mix(t.dark, [0.34, 0.32, 0.46], 0.3), shade = mix(leaf, t.deep, 0.45);
  const mid = mix(leaf, t.frost, 0.42), crown = mix(t.frost, [1, 1, 1], 0.2), fm = { z: t.z, e: 0.3 }, litLeaf = mix(leaf, t.frost, 0.24);
  const th = Math.round(h * 0.6), top = base - th;
  let tx = x;
  for (let j = 0; j < th; j += 3) {
    if (j && hash(seed, j, 1) > 0.65) tx += hash(seed, j, 2) > 0.5 ? 1 : -1;
    L(tx - 1, base - j - 3, j < th * 0.5 ? 3 : 2, 3, t.root, t.m);
  }
  L(x - 4, base - 1, 9, 1, t.root, t.m);
  L(x - 3, base - 2, 2, 1, t.root, t.m);
  L(x + 2, base - 2, 2, 1, t.root, t.m);
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) L(tx + s * (1 + k), top + 8 - (k >> 1), 1, 2, t.root, t.m);
  const R = Math.max(7, Math.round(h * 0.17));
  const lumps = [[-1.15, 0.35, 0.7], [1.1, 0.3, 0.72], [-0.55, -0.45, 0.8], [0.6, -0.4, 0.78], [0, 0.05, 1]];
  for (const [i, [ux, uy, us]] of lumps.entries()) {
    const r = Math.round(R * us * (0.9 + 0.2 * hash(seed, i, 3))), ry = Math.max(4, Math.round(r * 1.05));
    const bx = tx + Math.round(ux * R), by = top + Math.round(uy * R);
    const halves = [];
    for (let j = -ry; j <= ry; j++) halves.push(2 * Math.round(Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2)) * r / 2));
    halves.forEach((half, k) => {
      if (half <= 0) return;
      const j = k - ry;
      L(bx - half, by + j, half * 2 + 1, 1, j > ry * 0.35 ? shade : leaf, t.m);
      if (j < 0) L(bx - half, by + j, Math.max(1, Math.round(half * 0.9)), 1, litLeaf, t.m);
    });
    for (let u = -r; u <= r; u++) {
      const k = halves.findIndex(hh => hh >= Math.abs(u));
      if (k < 0) continue;
      const yy = by - ry + k;
      // A 2 px frost crown along the top edge only (not down the sides), a lit band under it.
      const edge = Math.abs(u) < r * 0.7;
      L(bx + u, yy, 1, edge ? 2 : 1, edge ? crown : mid, edge ? fm : t.m);
      if (edge && u < r * 0.3) L(bx + u, yy + 2, 1, 1, mid, t.m);
      if (edge && i >= 2 && hash(seed, i, u + 60) > 0.9) L(bx + u, yy - 1, 1, 1, FOAM, { z: t.z, e: 0.5 });
    }
    if (uy > 0.2) {
      for (let s = 0; s < 2; s++) {
        const sx = bx + Math.round((hash(seed, i, s + 80) - 0.5) * r * 1.2), len = 6 + Math.floor(hash(seed, i, s + 90) * 9);
        L(sx, by + ry, 1, len, leaf, t.m);
        L(sx, by + ry + len, 1, 1, crown, fm);
      }
    }
  }
}

// A depth's mist line: where its feet dissolve into fog. The fog itself is the lighting pass's
// band for the depth (backdropBands), so this only records the line while the depth is built.
let mistSink = null;
function mist(L, x0, x1, y) { mistSink?.push(y); }

// The farthest depth: colossal tower slabs whose spires run off the top, flat and nearly the fog's
// colour, with lower flanking spires.
function ghostSpires(L, t, list) {
  for (const [cx, w, top] of list) {
    const hw = w >> 1, sh = Math.max(2, hw - 1), slab = top + (sh + 1) * 6;
    L(cx - hw, slab, hw * 2 + 1, 360 - slab, t.body, t.m);
    L(cx - hw, slab, 1, 360 - slab, t.rim, t.m);
    taper(L, cx, slab, sh, 6, t.body, t.m, t.rim);
    for (const side of [-1, 1]) {
      const fx = cx + side * (hw + 5), fy = slab + 40 + ((cx * 7) % 30);
      L(fx - 3, fy, 7, 360 - fy, t.body, t.m);
      if (side < 0) L(fx - 3, fy, 1, 360 - fy, t.rim, t.m);
      taper(L, fx, fy, 3, 5, t.body, t.m, side < 0 ? t.rim : null);
    }
  }
}

// The tower city rising out of the mist below: towers and broken towers with their tops at `top`.
function towerCity(L, t, seed, list, base = 300) {
  for (const [i, [x, w, top, broken]] of list.entries()) tower(L, x, base, w, base - top, t, seed + i * 7, { broken: !!broken, tiers: 4, glow: 0.25, run: 3 });
}

// Long chains from the vault at the aqueduct depth, each ending in a cage or a censer.
function hangings(L, t, list) {
  for (const [x, len, kind] of list) {
    L(x, 0, 1, len, t.dark, t.m);
    for (let y = 3; y < len; y += 6) L(x - 1, y, 3, 1, t.dark, t.m);
    if (kind === "cage") {
      const y = len;
      L(x - 5, y, 11, 2, t.dark, t.m);
      archSpans(11, 8).forEach((sp, j) => { if (sp) { L(x - 5 + sp[0], y - 8 + j, 1, 1, t.dark, t.m); L(x - 5 + sp[1] - 1, y - 8 + j, 1, 1, t.dark, t.m); } });
      for (const bx of [-5, -2, 1, 4]) L(x + bx, y + 2, 1, 16, t.dark, t.m);
      L(x - 5, y + 18, 11, 2, t.dark, t.m);
      L(x - 1, y + 20, 3, 3, t.dark, t.m);
    } else {
      L(x - 3, len, 1, 4, t.dark, t.m); L(x + 3, len, 1, 4, t.dark, t.m);
      L(x - 4, len + 4, 9, 2, t.dark, t.m);
      L(x - 3, len + 6, 7, 1, t.dark, t.m);
      L(x - 1, len + 7, 3, 1, t.dark, t.m);
    }
  }
}

// ---- The quarry (Milestone 3.4) ----------------------------------------------------------------

// A cut quarry face: benches stepping down toward `dir` from (x0, top), each `bench` px tall and
// `tread` px deep, with a pale cut lip, drill seams down each riser and frosted moss on the treads.
function quarryFace(L, x0, x1, top, base, t, seed, { dir = 1, bench = 24, tread = 30 } = {}) {
  const steps = Math.ceil((base - top) / bench);
  for (let k = 0; k < steps; k++) {
    const y = top + k * bench, a = dir > 0 ? x0 + k * tread : x0, b = dir > 0 ? x1 : x1 - k * tread;
    if (b - a < 4) break;
    L(a, y, b - a, base - y, t.body, t.m);
    L(a, y, b - a, 1, t.rim, t.m);
    const face = dir > 0 ? a : b - 1;
    L(face, y, 1, bench, dir > 0 ? t.rim : t.dark, t.m);
    // Cut blocks: two or three courses per bench, joints staggered, a few blocks lit or shaded,
    // and the drill lines left down the face where the stone was split.
    const courses = bench >= 26 ? 3 : 2, ch = Math.floor(bench / courses);
    for (let c = 0; c < courses; c++) {
      const cy = y + 1 + c * ch;
      if (c) L(a, cy, b - a, 1, t.seam, t.m);
      for (let sx = a + ((c + k) % 2) * 9, j = 0; sx < b; sx += 14 + Math.floor(hash(seed, k * 7 + c, j) * 12), j++) {
        if (sx > a) L(sx, cy + 1, 1, ch - 1, t.seam, t.m);
        const v = hash(seed + c, k, j), bw = Math.min(b, sx + 12) - Math.max(a, sx + 2);
        if (v > 0.78 && bw > 3) L(Math.max(a, sx + 2), cy + 1, bw, 1, t.light, t.m);
        else if (v < 0.14 && bw > 3) L(Math.max(a, sx + 2), cy + 2, bw, ch - 3, t.dark, t.m);
      }
    }
    for (let sx = a + 7 + Math.floor(hash(seed, k) * 9); sx < b - 3; sx += 31 + Math.floor(hash(seed, k, sx) * 30)) {
      for (let dy = 2; dy < bench - 2; dy += 3) L(sx, y + dy, 1, 1, t.deep, t.m);
    }
    L(a, y + bench - 1, b - a, 1, t.dark, t.m);
    if (k % 2 === 0) frostMoss(L, a + 2, Math.min(b - 2, a + 28 + Math.floor(hash(seed, k, 3) * 30)), y, t, seed + k);
  }
}

// A timber derrick on a bench: mast, a jib leaning out, its stays, and a chain with a block.
function crane(L, x, base, h, t, seed, dir = 1) {
  const top = base - h, jib = Math.round(h * 0.7);
  L(x - 1, top, 3, h, t.dark, t.m);
  L(x - 1, top, 1, h, t.rim, t.m);
  for (let i = 0; i < jib; i++) L(x + dir * i, top + 6 + (i >> 2), 1, 2, t.dark, t.m);
  for (let i = 0; i < h - 10; i += 2) L(x - dir * (i >> 2), top + 4 + i, 1, 1, t.dark, t.m);
  const ex = x + dir * (jib - 1), ey = top + 6 + (jib >> 2);
  L(ex, ey, 1, 26 + Math.floor(hash(seed, 1) * 20), t.dark, t.m);
  const by = ey + 26 + Math.floor(hash(seed, 1) * 20);
  L(ex - 4, by, 9, 7, t.dark, t.m);
  L(ex - 4, by, 9, 1, t.rim, t.m);
  L(x - 6, base - 4, 13, 4, t.dark, t.m);
}

// A long stair cut up a far quarry wall, switching back as it climbs: each flight a run of 2 px
// steps, landings at the turns, a pale rim on each tread.
function farStair(L, x, base, top, t, flights = 4) {
  let cx = x, y = base, dir = 1;
  const rise = Math.round((base - top) / flights);
  for (let f = 0; f < flights; f++) {
    for (let s = 0; s < rise; s += 2) {
      L(cx, y - s - 2, 4, 2 + s, t.body, t.m);
      L(cx, y - s - 2, 4, 1, t.rim, t.m);
      cx += dir * 3;
    }
    y -= rise;
    L(cx - (dir > 0 ? 0 : 8), y - 2, 12, 4, t.body, t.m);
    L(cx - (dir > 0 ? 0 : 8), y - 2, 12, 1, t.rim, t.m);
    dir = -dir;
  }
}

// ---- Water (animated) -------------------------------------------------------------------------

const FALL_WATER = [0.68, 0.70, 0.90], FOAM_WATER = [0.92, 0.92, 1.0], FOAM = FOAM_WATER;
// Molten slag: dark at the edges, amber in the body, a hot core. Lit by emissive, so kept dim.
export const SLAG = { fall: [0.62, 0.22, 0.06], foam: [1.0, 0.62, 0.26] };

// A waterfall from (x, top) to (x, bottom), in three straight tones: dark edge columns, the body,
// and one highlight column a third of the way in. Only the streaks move, and only vertically, in
// fixed columns, so the edges never jog. A foam lip at the spout, a rounded mist puff at the foot,
// a foam band and spreading ripples.
// `pal` swaps the colours: the quarry pours molten slag ({ fall: SLAG, foam: SLAG_HOT }).
function waterfall(L, x, top, bottom, w, tick, z, seed, e = 0.3, { fall: FALL = FALL_WATER, foam: FOAM = FOAM_WATER } = {}, soft = false) {
  const foam = mix(FALL, FOAM, 0.7), cx = Math.round(x + w / 2), span = bottom - top;
  if (soft) return sheetFall(L, x, top, bottom, w, tick, z, seed, e, FALL, FOAM, soft);
  L(x, top, w, span, mul(FALL, 0.62), { z, e: e * 0.35 });
  L(x + 1, top, w - 2, span, mul(FALL, 0.88), { z, e: e * 0.75 });
  const hx = x + Math.max(1, Math.round(w * 0.33)), hw = w >= 10 ? 2 : 1;
  L(hx, top, hw, span, mix(FALL, FOAM, 0.12), { z, e: e * 0.9 });
  // Streaks: fixed columns, each dash its own length, start and speed, so they never line up
  // like a painted road line. Only their vertical offset moves.
  const cols = [...new Set(soft ? [x + 2, hx, cx + 1, x + w - 3] : [hx, x + w - 3])].filter(c => c > x && c < x + w - 1);
  cols.forEach((c, i) => {
    const n = Math.ceil(span / (soft ? 9 : 14));
    for (let k = 0; k < n; k++) {
      const len = 3 + Math.floor(hash(seed, i, k) ** 2 * 16), speed = 1.6 + hash(seed, i, k + 30) * 1.2;
      const y = Math.round((hash(seed, i, k + 9) * span + tick * speed) % span);
      if (hash(seed, i, k + 50) < (soft ? 0.15 : 0.3)) continue;
      L(c, top + y, 1, Math.min(len, span - y), FOAM, { z, e: e * 1.3 });
    }
  });
  // White water at the spout: no wider than the fall, in the brightest tone.
  L(x, top - 2, w, 2, FOAM, { z, e: e * 1.3 });
  L(x + 1, top, w - 2, 1, foam, { z, e });
  // The mist cloud at the foot: low, wide (three to four times the fall) and off-centre, built from
  // 2 px columns whose tops wave, fainter toward the top so it has no hard outline.
  const W = Math.round(w * 1.8 + 6), shift = Math.round((hash(seed, 7) - 0.5) * w * 1.4);
  for (let px = -W; px < W; px += 2) {
    const u = (px - shift) / W;
    if (Math.abs(u) >= 1) continue;
    const hgt = Math.round(7 * (1 - Math.abs(u)) ** 0.7 + Math.sin(px * 0.45 + tick * 0.04 + seed) * 1.4);
    if (hgt < 2) continue;
    const low = Math.ceil(hgt / 2);
    L(cx + px, bottom - hgt, 2, hgt - low, mul(FALL, 0.82), { z, e: e * 0.3 });
    L(cx + px, bottom - low, 2, low, mul(FALL, 0.9), { z, e: e * 0.5 });
  }
  // Foam where it lands, and one splash ring spreading on the surface.
  L(x, bottom - 1, w, 1, FOAM, { z, e });
  const p = (tick * 0.15) % 21, rr = Math.round(w / 2 + 5 + p), fade = { z, e: e * 0.6 * (1 - p / 21) };
  L(cx - rr, bottom + 2, 4, 1, foam, fade);
  L(cx + rr - 4, bottom + 2, 4, 1, foam, fade);
}

// A spilled fall (the Door hall's): water leaving a broken channel lip as a sheet that curves out and
// down, widens as it drops (about 1 px every 30), and wobbles at its edges row by row. Streaks start
// staggered so no two columns line up. A mist puff breaks over the near deck at `soft` (a y), and
// the water runs on to a cold pool at the bottom.
function sheetFall(L, x, top, bottom, w, tick, z, seed, e, FALL, FOAM, mistY) {
  const span = bottom - top, w0 = w - 2;
  const edge = (y, side) => Math.round((hash(seed, y >> 1, side, Math.floor(tick / 6)) - 0.5) * 2);
  for (let j = 0; j < span; j++) {
    const y = top + j, curl = j < 6 ? Math.round((6 - j) * 0.5) : 0;
    const half = (w0 + Math.floor(j / 30)) / 2, cx = x + w / 2 - curl;
    const l = Math.round(cx - half) + edge(y, 0), r = Math.round(cx + half) + edge(y, 1);
    L(l, y, r - l, 1, mul(FALL, 0.8), { z, e: e * 0.6 });
    L(l, y, 1, 1, mul(FALL, 0.55), { z, e: e * 0.3 });
    L(r - 1, y, 1, 1, mul(FALL, 0.55), { z, e: e * 0.3 });
    L(Math.round(cx - 1), y, 2, 1, mix(FALL, FOAM, 0.25), { z, e: e * 0.9 });
  }
  // Streaks: four columns, each with its own phase and speed.
  for (let c = 0; c < 4; c++) {
    const n = Math.ceil(span / 11), speed = 1.4 + c * 0.35, phase = hash(seed, c, 81) * span;
    for (let k = 0; k < n; k++) {
      if (hash(seed, c, k, 82) < 0.2) continue;
      const yy = Math.round((phase + k * 11 + hash(seed, c, k, 83) * 6 + tick * speed) % span), j = yy;
      const half = (w0 + Math.floor(j / 30)) / 2, sx = Math.round(x + w / 2 - half + 2 + c * (half * 2 - 4) / 3);
      L(sx, top + yy, 1, Math.min(3 + Math.floor(hash(seed, c, k, 84) * 8), span - yy), FOAM, { z, e: e * 1.2 });
    }
  }
  // The lip's dark mouth over the water's head.
  L(x - 2, top - 1, w + 2, 1, [0.06, 0.06, 0.10], { z, e: 0 });
  // Mist breaking over the near deck, then the pool.
  if (mistY !== true) for (let px = -14; px < 14; px += 2) {
    const hgt = Math.round(6 * (1 - Math.abs(px) / 14) + Math.sin(px * 0.6 + tick * 0.05) * 1.5);
    if (hgt > 1) L(x + w / 2 + px, mistY - hgt, 2, hgt, mul(FALL, 0.85), { z, e: e * 0.35 });
  }
  L(x + w / 2 - w * 2, bottom, w * 4, 3, [0.36, 0.48, 0.62], { z, e: e * 0.5 });
  L(x + w / 2 - w, bottom, w * 2, 1, FOAM, { z, e });
}

// A still pool or river band with glints drifting along it.
function riverBed(L, x0, x1, y, t) {
  L(x0, y, x1 - x0, 360 - y, mul(t.water, 0.55), t.m);
  L(x0, y, x1 - x0, 1, t.water, { z: t.z, e: 0.1 });
}
function river(L, x0, x1, y, tick, t, seed, dir = 1) {
  const n = Math.ceil((x1 - x0) / 14);
  for (let k = 0; k < n; k++) {
    const r = y + 2 + Math.floor(hash(seed, k, 1) * (356 - y));
    const speed = (0.25 + hash(seed, k, 2) * 0.35) * (1 + (r - y) / 60);
    const x = x0 + ((hash(seed, k, 3) * (x1 - x0) + dir * tick * speed) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    L(Math.round(x), r, 2 + Math.floor(hash(seed, k, 4) * 7), 1, mul(t.water, 1.25), { z: t.z, e: 0.12 });
  }
}

// ---- Room compositions ------------------------------------------------------------------------

// Depth palettes and parallax, far to near. Hub rooms scroll 320 px, so a depth at f is drawn over
// 640 + 320 × f px of layer space. Window rects are layer coordinates on the massif depth.
// The values step evenly from the pale far spires to the near ruins, as in the owner's layer
// references (refs/owner-concepts/layers-strips-*.webp): each nearer skyline darker, standing
// against the fog band at the foot of the one behind it.
const DEPTH = [
  { f: 0.05, z: 0.86, k: 0.80 },
  { f: 0.1, z: 0.82, k: 0.72 },
  { f: 0.22, z: 0.68, k: 0.48 },
  { f: 0.38, z: 0.55, k: 0.3 },
];
// The finale's two halls have no valley behind them, so their far spires stay as pale as they were.
const FAR = { f: 0.05, z: 0.93, k: 0.95 };
const FINALE = { "door-passage": FAR, "gate-hall": FAR };
// Each depth's fog band: billow height, opacity, colour scale, billow width scale, graded depth.
const BAND = [[16, 0.85, 1.0, 1.0, 26], [18, 0.88, 0.88, 0.9, 30], [20, 0.85, 0.76, 0.8, 30], [14, 0.7, 0.64, 0.7, 24]];
const FEET = new Map();
// Every rect of depth i carries occluder (i + 1) × 0.08, below the occluder threshold, so the
// lighting pass knows which band it belongs to.
const TAGS = [0, 1, 2, 3].map(() => new WeakMap());
function tagged(L, i) {
  const o = (i + 1) * 0.08, memo = TAGS[i];
  return (x, y, w, h, c, m) => {
    let tm = m && memo.get(m);
    if (m && !tm) memo.set(m, tm = { ...m, o });
    L(x, y, w, h, c, tm ?? { z: DEPTH[i].z, o });
  };
}
const BODY = [0.44, 0.43, 0.64];
// The quarry's depths: indigo stone warmed toward copper, its fog bands copper, the sky darker.
const QUARRY_BODY = [0.46, 0.40, 0.58], QUARRY_BAND = [0.62, 0.46, 0.50], QUARRY_SKY = [0.7, 0.02, 0.55, 0.66];
// The Gilded Spire (4.5b): high above the descent, pale and cold. Lilac-white haze over indigo stone,
// the fog bands a cloud sea that the far towers stand in; gold only in the far spire's lit glass.
const SPIRE_BODY = [0.52, 0.50, 0.70], SPIRE_BAND = [0.82, 0.80, 0.96], SPIRE_SKY = [0.9, 0.02, 0.42, 0.8];
const spirePal = { body: SPIRE_BODY, bandColour: SPIRE_BAND, skyBand: SPIRE_SKY };

// The far gilded spire (4.5b): a tall cathedral spire on its tower, lit gold from inside its
// lancets, standing up out of the cloud sea at the massif depth. Pinnacles at its shoulders.
function giltSpire(L, cx, base, t, seed, h = 330, fade = 212) {
  tower(L, cx, base, 25, h, t, seed, { tiers: 8, run: 7, glow: 0.7, lit: 0.6, cross: true });
  for (const side of [-1, 1]) tower(L, cx + side * 22, base, 9, h * 0.55, t, seed + side, { tiers: 4, run: 4, glow: 0.3, buttress: false });
  // The gilding: gold up the spire's lit edge and cross, and lancets lit gold from inside.
  const gold = { z: t.z - 0.1, e: 0.5 }, glass = { z: t.z - 0.1, e: 0.7 }, GOLD = [0.92, 0.70, 0.32], top = base - h;
  for (let y = 0; y < 77; y++) L(cx - Math.round(11 * y / 77) - 1, top - 77 + y, 1, 1, GOLD, gold);
  L(cx, top - 84, 1, 9, GOLD, gold); L(cx - 2, top - 81, 5, 1, GOLD, gold);
  L(cx - 13, top, 27, 1, GOLD, gold);
  // Inside the tower's own paired lancets (tower(): 8 tiers, 25 px wide), and only above `fade`,
  // where its foot goes into the cloud.
  const tier = Math.floor((h - 8) / 8), wh = Math.max(6, tier - 7);
  for (let k = 0; k < 8; k++) {
    const y = top + 12 + k * tier;
    if (y + wh > fade) break;
    for (const wx of [cx - 9, cx + 4]) { L(wx + 2, y + 1, 2, 1, GOLD, glass); L(wx + 1, y + 2, 4, wh - 3, GOLD, glass); }
  }
}

const RECIPES = {
  // The Reliquary Ring: one fixed screen; the near walls leave x 160-470 open. The great window
  // stands high over the Ring between the chains; spouted towers pour falls on both sides of it, and
  // an arcade crosses under the facade, seen through the Ring.
  ring: {
    window: { x: 286, y: 54, w: 69, h: 98 },
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[180, 30, -40], [236, 38, -90], [404, 40, -80], [458, 30, -30], [300, 24, 30], [352, 22, 10]]),
      L => {
        facade(L.L, { cx: 320, w: 121, wallTop: 74, base: 300, win: RECIPES.ring.window, towerTop: -80 }, L.t, 201);
        mist(L.L, 0, 640, 262, mul(L.t.body, 1.05), L.t.z, 23);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[92, 158], [101, 166], [108, 172], [118, 181], [128, 190], [176, 204], [240, 222]], t, 2101, { rootLen: 24 });
        cliff(L.L, 1, [[84, 471], [92, 464], [103, 458], [110, 451], [118, 446], [168, 430], [232, 412]], t, 2102, { rootLen: 24 });
        tower(L.L, 238, 300, 21, 340, t, 2106, { tiers: 7, run: 4, glow: 0.3 });
        tower(L.L, 402, 300, 21, 340, t, 2107, { tiers: 7, run: 4, glow: 0.3 });
        drain(L.L, 238, 62, 7, t);
        drain(L.L, 402, 70, 7, t);
        aqueduct(L.L, 222, 412, 196, 360, t, 2105, { bay: 38, tiers: 1, channel: false, rail: true });
        mist(L.L, 0, 640, 292, mul(t.body, 1.15), t.z, 25);
      },
    ],
    hang: [[232, 30, "cage"], [404, 26, "lamp"]],
    water: [{ depth: 2, falls: [[234, 63, 300, 9], [398, 71, 300, 9]] }],
  },
  // West Walk: a two-tier aqueduct high over the walk between towers that rise out of frame, its
  // middle span collapsed, the channel pouring through the break; the cathedral's lit spire stands
  // in the gap. Near ruins with a grown-in tree fill the opening left of the forge.
  "west-walk": {
    bandColour: [0.45, 0.44, 0.62],
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[40, 34, -30], [130, 44, -70], [220, 30, 0], [318, 48, -90], [420, 34, -20], [500, 46, -60], [590, 32, -10], [660, 40, -50]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 480, w: 81, wallTop: 120, base: 300, towerTop: -70 }, t, 31);
        towerCity(L.L, t, 300, [[70, 23, 120], [140, 19, 160, 1], [220, 25, 104], [290, 19, 150], [600, 23, 116], [660, 19, 150, 1]]);
        tower(L.L, 372, 300, 27, 330, t, 309, { tiers: 7, run: 6, glow: 0.55, cross: true });
        mist(L.L, 0, 700, 236, mul(t.body, 1.05), t.z, 3);
      },
      L => {
        const { t } = L;
        tower(L.L, 250, 360, 27, 420, t, 52, { tiers: 8, run: 5, glow: 0.2 });
        tower(L.L, 520, 360, 27, 420, t, 53, { tiers: 8, run: 5, glow: 0.2 });
        aqueduct(L.L, 0, 740, 76, 360, t, 51, { bay: 48, pier: 9, gap: [346, 398], detail: 1 });
        mist(L.L, 0, 740, 262, mul(t.body, 1.12), t.z, 5);
      },
      L => {
        const { t } = L;
        chapel(L.L, 168, 61, 300, 118, t, 62, { lit: 0.5 });
        tree(L.L, 264, 300, 110, t, 66);
        rubble(L.L, 150, 300, 300, t, 64);
        roots(L.L, 420, 470, 0, 70, t, 63);
        cliff(L.L, 1, [[0, 700], [86, 692], [140, 682], [200, 674], [260, 666]], t, 65, { rootLen: 30 });
        niche(L.L, 722, 180, 13, 30, t, true);
        mist(L.L, 0, 780, 300, mul(t.body, 1.25), t.z, 7);
      },
    ],
    hang: [[80, 40, "cage"], [600, 34, "lamp"]],
    water: [{ depth: 2, falls: [[346, 73, 262, 12]] }],
  },
  // East Walk: a tall aqueduct on the right with falls from three parapet spouts, a smaller far
  // aqueduct on the left for recession, the cathedral front with a whole rose window high in the
  // open sky, and its towers climbing out of frame. Asymmetric: a cliff with an empty lantern niche
  // on the left of the opening, a broken lower arcade tier and a grown-in tree on the right.
  "east-walk": {
    window: { x: 248, y: 74, w: 37, h: 60 },
    key: 60,
    depths: [
      L => ghostSpires(L.L, L.t, [[60, 40, -60], [150, 30, -20], [340, 44, -90], [420, 32, -30], [540, 48, -70], [640, 34, -40]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 266, w: 63, wallTop: 82, base: 300, win: RECIPES["east-walk"].window, towerTop: -90 }, t, 71);
        towerCity(L.L, t, 700, [[40, 21, 130], [110, 17, 170, 1], [390, 23, 120], [460, 19, 160, 1], [560, 25, 110], [640, 19, 150]]);
        aqueduct(L.L, 0, 190, 186, 360, t, 72, { bay: 30, pier: 6, tiers: 1, ends: [false, true] });
        mist(L.L, 0, 700, 232, mul(t.body, 1.05), t.z, 9);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 380, 760, 92, 360, t, 81, { bay: 46, pier: 9, spouts: [407, 499, 591], ends: [true, false] });
        mist(L.L, 0, 760, 270, mul(t.body, 1.12), t.z, 11);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 172], [64, 180], [118, 190], [180, 196], [240, 204]], t, 91, { rootLen: 34 });
        niche(L.L, 150, 168, 15, 34, t, true);
        drain(L.L, 186, 236, 6, t);
        tree(L.L, 238, 302, 104, t, 96);
        chapel(L.L, 520, 51, 300, 110, t, 92, { lit: 0.5 });
        aqueduct(L.L, 600, 800, 206, 360, t, 93, { bay: 40, pier: 8, tiers: 1, channel: false, rail: true, gap: [680, 730], detail: 2 });
        frostMoss(L.L, 600, 680, 199, t, 94);
        frostMoss(L.L, 730, 800, 199, t, 95);
        riverBed(L.L, 0, 800, 304, t);
        mist(L.L, 0, 800, 336, mul(t.body, 1.3), t.z, 13);
      },
    ],
    hang: [[200, 44, "lamp"], [330, 56, "cage"]],
    water: [
      { depth: 2, falls: [[403, 100, 270, 9], [495, 100, 270, 9], [587, 100, 270, 9]] },
      { depth: 3, falls: [[183, 237, 304, 7]], river: [0, 800, 304, 1] },
    ],
  },
  // Choir Gallery: the drowned cathedral front, its great window whole above the bridge; arcaded
  // galleries on the cliffs to either side, each ending in a spouted tower; broken flying-buttress
  // spans and pier stubs lying in the water at the near depth, one stub grown over by a tree.
  "choir-gallery": {
    window: { x: 233, y: 35, w: 55, h: 70 },
    key: 120,
    depths: [
      L => ghostSpires(L.L, L.t, [[40, 40, -70], [130, 30, -20], [470, 44, -90], [560, 32, -40], [660, 46, -60]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 260, w: 101, wallTop: 52, base: 300, win: RECIPES["choir-gallery"].window, towerTop: -90 }, t, 111);
        towerCity(L.L, t, 1100, [[60, 21, 140], [130, 17, 176, 1], [500, 23, 130], [580, 19, 170, 1], [660, 23, 120]]);
        mist(L.L, 0, 720, 244, mul(t.body, 1.05), t.z, 15);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 54], [130, 62], [200, 70]], t, 121, { rootLen: 26 });
        aqueduct(L.L, 60, 214, 140, 300, t, 122, { bay: 36, pier: 7, tiers: 1, channel: false, rail: true, ends: [false, true] });
        cliff(L.L, 1, [[0, 690], [150, 682], [214, 674]], t, 123, { rootLen: 26 });
        aqueduct(L.L, 456, 680, 168, 300, t, 124, { bay: 36, pier: 7, tiers: 1, channel: false, rail: true, ends: [true, false] });
        drain(L.L, 223, 150, 7, t);
        drain(L.L, 447, 166, 7, t);
        mist(L.L, 0, 760, 278, mul(t.body, 1.12), t.z, 17);
      },
      L => {
        const { t } = L;
        // Broken flying-buttress spans fallen into the water: each leans from the water up onto a
        // pier stub, rising 1 px every 2 px, with its arched underside and frosted top.
        for (const [x, w, dir, s] of [[110, 70, 1, 1], [540, 76, -1, 2], [330, 90, 1, 3]]) {
          for (let i = 0; i < w; i++) {
            const u = i / w, yy = 300 - ((dir > 0 ? i : w - i) >> (s === 3 ? 3 : 1));
            const th = Math.min(300 - yy, 4 + Math.round(6 * (1 - Math.sin(Math.PI * u)) ** 2));
            L.L(x + i, yy, 1, Math.max(1, th), t.body, t.m);
            L.L(x + i, yy, 1, 1, t.rim, t.m);
            if (i % 9 === 4) L.L(x + i, yy + 1, 1, Math.max(1, th - 2), t.seam, t.m);
            if (hash(130 + s, i, 1) > 0.45) L.L(x + i, yy - 1, 1, 1, t.moss, t.m);
          }
        }
        for (const [x, top, s] of [[176, 262, 1], [250, 270, 2], [420, 272, 3], [534, 260, 4], [700, 256, 5]]) {
          pierShaft(L.L, x, top, 9, 300, t, 2, false);
          for (let k = 0; k < 3; k++) L.L(x + k * 3, top - (k === 1 ? 3 : k === 2 ? 1 : 0), 3, 3, t.body, t.m);
          L.L(x, top - 3, 9, 1, t.rim, t.m);
          frostMoss(L.L, x, x + 9, top - 3, t, 140 + s, false);
        }
        tree(L.L, 704, 253, 90, t, 145);
        roots(L.L, 300, 420, 0, 60, t, 146);
        riverBed(L.L, 0, 780, 300, t);
        mist(L.L, 0, 780, 330, mul(t.body, 1.28), t.z, 19);
      },
    ],
    hang: [[120, 50, "cage"], [600, 40, "lamp"]],
    water: [{ depth: 2, falls: [[220, 151, 278, 8], [444, 167, 278, 8]] }],
  },
  // Undercroft: a rift in the crypt rock opening on the far spires above; crypt fronts carved into
  // the rift walls, one spilling a fall from under its balcony; a hanging cage; near crypt walls
  // with long root curtains and frosted ledges; a pale fall from a chapel drain into the teal pool.
  undercroft: {
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[160, 30, 10], [212, 40, -30], [262, 30, 20], [312, 36, -10], [362, 28, 30]]),
      L => {
        const { t } = L;
        for (const [x, w, top, s] of [[184, 19, 80, 1], [236, 25, 56, 2], [290, 21, 76, 3], [338, 17, 100, 4]]) tower(L.L, x, 260, w, 260 - top, t, 1600 + s, { tiers: 4, run: 4, glow: 0.4 });
        mist(L.L, 0, 700, 222, mul(t.body, 1.1), t.z, 21);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 150], [70, 160], [128, 156], [180, 168], [232, 176]], t, 141, { rootLen: 40 });
        cliff(L.L, 1, [[0, 352], [60, 344], [116, 354], [176, 342], [236, 334]], t, 142, { rootLen: 40 });
        // High in the east wall over the bridge, a chapel front cut in the rock: a great blind arch with its rose, two
        // tiers of lancets beside it, a few still lit, and a ledge under each tier.
        for (const [pad, c] of [[8, t.rim], [7, t.body], [2, t.rim], [0, t.deep]]) lancet(L.L, 374 - pad, 24 - pad, 58 + pad * 2, 84 + pad, c, t.m);
        for (let q = -17; q <= 17; q++) { const w = Math.round(Math.sqrt(17 * 17 - q * q)), v = Math.abs(q) < 12 ? Math.round(Math.sqrt(12 * 12 - q * q)) : 0; L.L(403 - w, 62 + q, w * 2, 1, t.rim, t.m); if (v) L.L(403 - v, 62 + q, v * 2, 1, t.glow, { z: t.z, e: 0.1 }); }
        for (let k = 0; k < 8; k++) for (let q = 3; q < 14; q++) L.L(Math.round(403 + Math.cos(k * Math.PI / 4) * q), Math.round(62 + Math.sin(k * Math.PI / 4) * q), 1, 1, t.deep, t.m);
        for (const x of [386, 400, 414]) lancet(L.L, x, 84, 9, 24, t.body, t.m);
        for (const [x0, n] of [[448, 8]]) for (const y of [38, 76]) {
          for (let k = 0; k < n; k++) { const on = hash(x0 + k, y) > 0.62; lancet(L.L, x0 + k * 15, y - 1, 11, 28, t.rim, t.m); lancet(L.L, x0 + k * 15 + 1, y, 9, 27, on ? t.glow : t.deep, on ? { z: t.z, e: 0.1 } : t.m); }
          L.L(x0 - 4, y + 28, n * 15 + 4, 3, t.body, t.m); L.L(x0 - 4, y + 28, n * 15 + 4, 1, t.rim, t.m); frostMoss(L.L, x0 - 4, x0 + n * 15, y + 31, t, 170 + y);
        }
        // Crypt fronts carved into the rift walls: arcaded balconies with a dark doorway.
        for (const [x, y, n, s] of [[40, 128, 3, 1], [420, 116, 4, 2], [560, 176, 3, 3]]) {
          L.L(x - 4, y, n * 22 + 6, 4, t.body, t.m);
          L.L(x - 4, y, n * 22 + 6, 1, t.rim, t.m);
          for (let k = 0; k < n; k++) {
            pierShaft(L.L, x + k * 22, y + 4, 5, y + 44, t, 1, false);
            lancet(L.L, x + k * 22 + 5, y + 6, 17, 38, k === 1 ? t.glow : t.deep, k === 1 ? { z: t.z, e: 0.1 } : t.m);
          }
          pierShaft(L.L, x + n * 22, y + 4, 5, y + 44, t, 1, false);
          L.L(x - 4, y + 44, n * 22 + 14, 3, t.body, t.m);
          L.L(x - 4, y + 44, n * 22 + 14, 1, t.rim, t.m);
          frostMoss(L.L, x - 4, x + n * 22 + 10, y + 44, t, 150 + s);
        }
        L.L(462, 163, 11, 3, t.body, t.m);
        L.L(462, 163, 11, 1, t.rim, t.m);
        L.L(463, 165, 9, 1, t.deep, t.m);
        mist(L.L, 0, 760, 284, mul(t.body, 1.15), t.z, 23);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 70], [90, 82], [150, 76], [210, 92]], t, 161, { rootLen: 56 });
        cliff(L.L, 1, [[0, 700], [80, 688], [140, 696], [196, 680], [250, 672]], t, 162, { rootLen: 56 });
        roots(L.L, 100, 330, 0, 130, t, 163);
        roots(L.L, 430, 640, 0, 110, t, 164);
        chapel(L.L, 470, 61, 300, 92, t, 165, { lit: 0.6 });
        riverBed(L.L, 0, 780, 316, t);
      },
    ],
    hang: [[250, 96, "cage"], [440, 70, "lamp"]],
    water: [
      { depth: 2, falls: [[463, 166, 284, 9]] },
      { depth: 3, falls: [], river: [0, 780, 316, -1] },
    ],
    pool: [0.30, 0.50, 0.56],
  },
  // The Great Door hall (4.2, refs/locked/door-hall.png): a cavern at the foot of the lift, opening
  // west of the Door onto the abyss. Far spires above; a drowned city of towers in the deep haze; the
  // rift's cliff walls carved with crypt fronts, an aqueduct across the rift with its middle span
  // broken and a pale fall pouring through the break; near ruins, a grown-in tree, hanging roots and
  // a river far below. Indigo and mauve haze, not the studies' cyan; the fall is pale lilac.
  "door-hall": {
    body: [0.36, 0.34, 0.54],
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[60, 30, -40], [150, 40, -80], [250, 26, 10], [330, 44, -90], [430, 30, -20], [520, 38, -60], [610, 30, 0], [670, 26, -30]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 5100, [[90, 19, 128], [150, 25, 96], [215, 21, 136, 1], [300, 27, 76], [380, 19, 146], [450, 23, 104, 1], [530, 25, 88], [620, 21, 124], [690, 17, 150, 1]], 280);
        mist(L.L, 0, 720, 232);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 150], [90, 166], [160, 158], [232, 178]], t, 5201, { rootLen: 40 });
        cliff(L.L, 1, [[0, 612], [80, 598], [150, 606], [230, 592]], t, 5202, { rootLen: 40 });
        // Crypt fronts carved into both rift walls, one lit.
        for (const [x, y, n, s] of [[92, 104, 2, 1], [618, 124, 3, 2]]) {
          L.L(x - 4, y, n * 22 + 6, 4, t.body, t.m);
          L.L(x - 4, y, n * 22 + 6, 1, t.rim, t.m);
          for (let k = 0; k < n; k++) {
            pierShaft(L.L, x + k * 22, y + 4, 5, y + 44, t, 1, false);
            lancet(L.L, x + k * 22 + 5, y + 6, 17, 38, k === 0 && s === 2 ? t.glow : t.deep, k === 0 && s === 2 ? { z: t.z, e: 0.1 } : t.m);
          }
          pierShaft(L.L, x + n * 22, y + 4, 5, y + 44, t, 1, false);
          L.L(x - 4, y + 44, n * 22 + 14, 3, t.body, t.m);
          L.L(x - 4, y + 44, n * 22 + 14, 1, t.rim, t.m);
          frostMoss(L.L, x - 4, x + n * 22 + 10, y + 44, t, 5210 + s);
        }
        // The aqueduct across the rift, its middle span fallen; the fall pours through the break.
        aqueduct(L.L, 176, 592, 150, 360, t, 5203, { bay: 46, pier: 9, tiers: 1, gap: [360, 404], ends: [true, true] });
        // The channel's broken end juts over the gap as a lip the water spills from.
        L.L(358, 143, 16, 4, t.body, t.m);
        L.L(358, 143, 16, 1, t.rim, t.m);
        L.L(371, 147, 3, 2, t.body, t.m);
        L.L(360, 146, 13, 1, t.deep, t.m);
        roots(L.L, 186, 356, 158, 34, t, 5204);
        roots(L.L, 408, 584, 158, 30, t, 5205);
        mist(L.L, 0, 800, 292);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 96], [110, 116], [190, 102], [262, 126]], t, 5301, { rootLen: 56 });
        roots(L.L, 140, 560, 0, 110, t, 5302);
        // The island the chapel and tree stand on: a rock bank from under their feet down into the
        // river, its face darkening toward the water, roots hanging over the waterline.
        for (let x = 226; x < 490; x += 2) {
          const edge = Math.min(x - 226, 490 - x), top = 303 + Math.round(Math.sin(x * 0.09) * 1.5) + Math.max(0, 8 - edge / 2);
          L.L(x, top, 2, 322 - top, t.body, t.m);
          L.L(x, 312 + Math.round(Math.sin(x * 0.21) * 2), 2, 10, t.deep, t.m);
          if (hash(x, 5306) < 0.12) L.L(x, 314, 1, 6 + Math.floor(hash(x, 5307) * 6), t.deep, t.m);
          // A broken lighter lip where the stone meets the river.
          if (hash(x >> 2, 5308) < 0.7) L.L(x, 317, 2, 1, t.rim, t.m);
        }
        // Small ledges stepping the bank's ends down, so neither end is a sheer wall.
        for (const [x, y, w] of [[218, 309, 8], [212, 314, 6], [490, 309, 8], [498, 314, 6]]) {
          L.L(x, y, w, 322 - y, t.body, t.m);
          L.L(x, y, w, 1, t.rim, t.m);
        }
        chapel(L.L, 404, 61, 306, 96, t, 5303, { lit: 0.5 });
        tree(L.L, 300, 306, 92, t, 5304);
        rubble(L.L, 250, 400, 306, t, 5305);
        riverBed(L.L, 0, 900, 318, t);
      },
    ],
    hang: [[290, 84, "cage"], [470, 64, "lamp"]],
    water: [
      { depth: 2, falls: [[362, 148, 320, 12, 280]] },
      { depth: 3, falls: [], river: [0, 900, 318, 1] },
    ],
  },
  // ---- The Iron Cinder-Quarry (Milestone 3.4): indigo quarry stone under copper haze. The
  // cathedral still stands far above the cut; quarry benches step down both sides, timber
  // derricks lean over them, aqueducts carry water across the cut and slag pours from channels.
  "furnace-walk": {
    body: QUARRY_BODY, bandColour: QUARRY_BAND, skyBand: QUARRY_SKY,
    window: { x: 400, y: 70, w: 41, h: 64 },
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[60, 36, -50], [170, 44, -80], [300, 30, -10], [520, 40, -70], [610, 32, -20], [680, 44, -60]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 420, w: 85, wallTop: 96, base: 300, win: RECIPES["furnace-walk"].window, towerTop: -80 }, t, 401);
        towerCity(L.L, t, 4100, [[60, 21, 130], [130, 17, 160, 1], [230, 23, 120], [600, 21, 126], [670, 17, 160, 1]]);
        mist(L.L, 0, 720, 240);
      },
      L => {
        const { t } = L;
        quarryFace(L.L, -40, 300, 130, 360, t, 411, { dir: 1, bench: 26, tread: 34 });
        quarryFace(L.L, 500, 800, 116, 360, t, 412, { dir: -1, bench: 26, tread: 34 });
        // The old aqueduct across the cut, its middle span fallen: water pours through the break.
        aqueduct(L.L, 280, 520, 104, 360, t, 413, { bay: 46, pier: 9, tiers: 1, gap: [380, 430], ends: [true, true] });
        roots(L.L, 290, 378, 112, 40, t, 415);
        roots(L.L, 432, 512, 112, 34, t, 416);
        tree(L.L, 150, 182, 64, t, 417);
        crane(L.L, 650, 168, 70, t, 414, -1);
        mist(L.L, 0, 800, 270);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 60], [120, 84], [170, 100], [230, 120]], t, 421, { rootLen: 34 });
        chapel(L.L, 250, 51, 300, 104, t, 422, { lit: 0.4 });
        tree(L.L, 344, 302, 100, t, 423);
        rubble(L.L, 230, 380, 300, t, 424);
        quarryFace(L.L, 640, 900, 196, 360, t, 425, { dir: -1, bench: 22, tread: 26 });
        drain(L.L, 700, 214, 6, t);
        roots(L.L, 420, 560, 0, 60, t, 426);
        mist(L.L, 0, 900, 308);
      },
    ],
    hang: [[180, 40, "lamp"], [520, 52, "cage"]],
    water: [
      { depth: 2, falls: [[398, 106, 270, 14]] },
      { depth: 3, slag: true, falls: [[697, 216, 308, 5]] },
    ],
  },
  // Slag Stairs: the cut opens into a deep chasm; a switchback stair climbs its far wall into
  // the haze, quarry benches stand on both sides, and slag spills from a channel on the left.
  "slag-stairs": {
    body: QUARRY_BODY, bandColour: QUARRY_BAND, skyBand: QUARRY_SKY,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[200, 30, -30], [262, 40, -70], [380, 36, -50], [440, 28, -10]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4200, [[230, 19, 120], [300, 23, 96], [360, 17, 130, 1], [420, 21, 110]]);
        farStair(L.L, 300, 250, 150, t, 4);
        mist(L.L, 0, 640, 236);
      },
      L => {
        const { t } = L;
        quarryFace(L.L, -40, 230, 96, 360, t, 431, { dir: 1, bench: 30, tread: 30 });
        quarryFace(L.L, 400, 680, 80, 360, t, 432, { dir: -1, bench: 30, tread: 30 });
        crane(L.L, 120, 126, 60, t, 433, 1);
        tree(L.L, 470, 110, 56, t, 434);
        drain(L.L, 586, 92, 7, t);
        mist(L.L, 0, 680, 272);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 40], [110, 64], [190, 90], [260, 110]], t, 441, { rootLen: 44 });
        cliff(L.L, 1, [[0, 610], [90, 596], [170, 584], [240, 560]], t, 442, { rootLen: 44 });
        tree(L.L, 92, 112, 70, t, 443);
        drain(L.L, 54, 118, 5, t);
        mist(L.L, 0, 680, 312);
      },
    ],
    hang: [[250, 60, "cage"], [400, 44, "lamp"]],
    water: [
      { depth: 2, falls: [[582, 95, 230, 10]] },
      { depth: 3, slag: true, falls: [[52, 120, 190, 5]] },
    ],
  },
  // Slag Stairs foot: the chasm floor; a river of slag runs along the bottom past cut benches,
  // the cathedral's far towers barely seen through the haze above.
  "slag-stairs-foot": {
    body: QUARRY_BODY, bandColour: QUARRY_BAND, skyBand: QUARRY_SKY, under: true,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[240, 30, -20], [320, 36, -40], [400, 28, 0]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4300, [[260, 19, 110], [330, 23, 90, 1], [400, 17, 120]]);
        mist(L.L, 0, 640, 228);
      },
      L => {
        const { t } = L;
        quarryFace(L.L, -40, 260, 60, 360, t, 451, { dir: 1, bench: 34, tread: 28 });
        quarryFace(L.L, 380, 680, 50, 360, t, 452, { dir: -1, bench: 34, tread: 28 });
        crane(L.L, 520, 118, 64, t, 453, -1);
        drain(L.L, 444, 90, 8, t);
        tree(L.L, 90, 94, 50, t, 454);
        mist(L.L, 0, 680, 268);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 20], [140, 48], [220, 70]], t, 461, { rootLen: 50 });
        cliff(L.L, 1, [[0, 620], [120, 600], [210, 580]], t, 462, { rootLen: 50 });
        chapel(L.L, 470, 51, 300, 92, t, 463, { lit: 0.5 });
        riverBed(L.L, 0, 680, 318, { ...t, water: [0.40, 0.14, 0.05] });
      },
    ],
    hang: [[300, 70, "lamp"]],
    water: [
      { depth: 2, falls: [[440, 93, 268, 10]] },
      { depth: 3, slag: true, falls: [], river: [0, 680, 318, 1] },
    ],
  },
  // The Assayer's Loft: high on the quarry wall, its windows look out across the cut to the
  // cathedral and down onto the derricks.
  "assayers-loft": {
    body: QUARRY_BODY, bandColour: QUARRY_BAND, skyBand: QUARRY_SKY,
    window: { x: 300, y: 64, w: 41, h: 64 },
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[80, 40, -60], [190, 34, -30], [460, 44, -80], [570, 32, -20]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 320, w: 91, wallTop: 90, base: 300, win: RECIPES["assayers-loft"].window, towerTop: -90 }, t, 471);
        towerCity(L.L, t, 4700, [[80, 21, 140], [170, 17, 170, 1], [480, 23, 130], [560, 19, 170]]);
        mist(L.L, 0, 640, 246);
      },
      L => {
        const { t } = L;
        quarryFace(L.L, -40, 220, 220, 360, t, 481, { dir: 1, bench: 22, tread: 30 });
        quarryFace(L.L, 430, 680, 210, 360, t, 482, { dir: -1, bench: 22, tread: 30 });
        aqueduct(L.L, 160, 480, 170, 360, t, 483, { bay: 40, pier: 8, tiers: 1, spouts: [262], ends: [true, true] });
        crane(L.L, 520, 232, 60, t, 484, -1);
        mist(L.L, 0, 680, 290);
      },
      L => {
        const { t } = L;
        tree(L.L, 600, 330, 80, t, 491);
        mist(L.L, 0, 680, 330);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[258, 176, 290, 8]] }],
  },
  // Offering Floor: a crypt hall cut into the quarry; through its broken bays the aqueduct pours
  // into the cut and a grown-in chapel stands on a bench.
  "offering-floor": {
    body: QUARRY_BODY, bandColour: QUARRY_BAND, skyBand: QUARRY_SKY,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[90, 40, -60], [210, 30, -20], [400, 44, -80], [560, 34, -40], [670, 40, -50]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 5100, [[80, 21, 130], [160, 17, 160, 1], [330, 25, 110], [430, 19, 150, 1], [600, 23, 120]]);
        mist(L.L, 0, 720, 236);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 60, 640, 96, 360, t, 511, { bay: 48, pier: 9, spouts: [178, 418], gap: [500, 556], detail: 1 });
        quarryFace(L.L, 600, 800, 150, 360, t, 512, { dir: -1, bench: 26, tread: 30 });
        mist(L.L, 0, 800, 266);
      },
      L => {
        const { t } = L;
        chapel(L.L, 160, 61, 300, 110, t, 521, { lit: 0.45 });
        tree(L.L, 268, 300, 104, t, 522);
        cliff(L.L, 1, [[0, 820], [96, 800], [160, 784]], t, 523, { rootLen: 40 });
        rubble(L.L, 120, 320, 300, t, 524);
        mist(L.L, 0, 900, 306);
      },
    ],
    hang: [[340, 50, "cage"], [700, 40, "lamp"]],
    water: [{ depth: 2, falls: [[174, 102, 266, 9], [414, 102, 266, 9], [500, 104, 266, 12]] }],
  },
  // Cinder-Anvil: the great smelting crucible. Vaulted arcades rise into the haze; crucible
  // spouts pour slag at the far depth, a pale fall drops behind the far arcade.
  "cinder-anvil": {
    body: QUARRY_BODY, bandColour: [0.52, 0.40, 0.46], skyBand: QUARRY_SKY, under: true,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[260, 36, -40], [380, 36, -40]]),
      L => {
        const { t } = L;
        aqueduct(L.L, 60, 580, 60, 360, t, 531, { bay: 74, pier: 13, tiers: 2, channel: false, ends: [true, true] });
        mist(L.L, 0, 640, 240);
      },
      L => {
        const { t } = L;
        for (const [x, s] of [[140, 1], [500, 2]]) tower(L.L, x, 360, 31, 400, t, 540 + s, { tiers: 9, run: 5, glow: 0.12 });
        drain(L.L, 140, 150, 9, t);
        drain(L.L, 500, 150, 9, t);
        mist(L.L, 0, 680, 280);
      },
      L => {
        const { t } = L;
        cliff(L.L, -1, [[0, 30], [160, 46], [250, 60]], t, 551, { rootLen: 40, moss: false });
        cliff(L.L, 1, [[0, 610], [160, 594], [250, 580]], t, 552, { rootLen: 40, moss: false });
      },
    ],
    hang: [],
    water: [
      { depth: 2, slag: true, falls: [[137, 152, 280, 6], [497, 152, 280, 6]] },
    ],
  },
};

// ---- The Gilded Spire (Milestone 4.5b) -------------------------------------------------------
Object.assign(RECIPES, {
  // Pilgrim Landing: through the arcade, the cloud sea far below; the far gilded spire stands up out
  // of it with the tower city's tops; an aqueduct on the crags pours into the cloud through its
  // broken span; a broken chapel and a frosted tree on the near crag.
  "pilgrim-landing": {
    ...spirePal,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[70, 36, -40], [290, 24, 64], [560, 26, 48], [690, 24, 70]]),
      L => {
        const { t } = L;
        giltSpire(L.L, 470, 300, t, 4501, 140); // its cross just below the middle arch's glass
        towerCity(L.L, t, 4510, [[110, 19, 214], [190, 15, 236, 1], [300, 21, 206], [610, 19, 220, 1], [680, 23, 200]]);
        mist(L.L, 0, 760, 226);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 552, 900, 160, 360, t, 4522, { bay: 44, pier: 9, tiers: 1, spouts: [579, 667], ends: [true, false] });
        aqueduct(L.L, 60, 250, 150, 360, t, 4523, { bay: 44, pier: 9, tiers: 1, spouts: [219], ends: [false, true] });
        // The rope walk (4.7b) leaving the Pilgrims' buttress for the Clockwork Cloister.
        ropeSpan(L.L, 300, 150, 470, 140, 14, t, 4524);
        mist(L.L, 0, 900, 258);
      },
      L => {
        const { t } = L;
        // Standing just below the arches' sills (y 240), so each shows whole from its foot up.
        chapel(L.L, 146, 45, 262, 92, t, 4531, { lit: 0.35 });
        tree(L.L, 268, 262, 92, t, 4536);
        tree(L.L, 424, 262, 78, t, 4537);
        chapel(L.L, 590, 51, 262, 88, t, 4532, { lit: 0.35 });
        tree(L.L, 520, 262, 96, t, 4533);
        rubble(L.L, 120, 760, 262, t, 4535);
        mist(L.L, 0, 1000, 264);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[575, 168, 258, 9], [663, 168, 258, 9], [215, 158, 258, 9]] }],
  },
  // Bell Shaft: seen through the shaft's lancets, the spire's own flank and the far towers, a
  // flank aqueduct pouring past into the cloud.
  "bell-shaft": {
    ...spirePal,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[140, 40, -70], [500, 44, -80]]),
      L => {
        const { t } = L;
        giltSpire(L.L, 338, 300, t, 4541, 360);
        towerCity(L.L, t, 4545, [[120, 17, 220], [520, 21, 210, 1]]);
        mist(L.L, 0, 700, 232);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 200, 600, 140, 360, t, 4551, { bay: 46, pier: 9, tiers: 1, spouts: [305], ends: [true, true] });
        mist(L.L, 0, 700, 262);
      },
      L => {
        const { t } = L;
        tree(L.L, 538, 252, 84, t, 4561);
        tree(L.L, 338, 290, 80, t, 4563);
        rubble(L.L, 280, 360, 290, t, 4562);
        mist(L.L, 0, 700, 302);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[301, 148, 262, 9]] }],
  },
  "bell-shaft-head": {
    ...spirePal,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[160, 36, -60], [420, 40, -80]]),
      L => {
        const { t } = L;
        giltSpire(L.L, 338, 360, t, 4571, 300, 194);
        mist(L.L, 0, 700, 214);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 200, 440, 180, 360, t, 4581, { bay: 46, pier: 8, tiers: 1, spouts: [305], ends: [true, true] });
        mist(L.L, 0, 700, 248);
      },
      L => {
        const { t } = L;
        tree(L.L, 36, 232, 66, t, 4591);
        mist(L.L, 0, 700, 296);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[301, 188, 300, 9]] }],
  },
  // Choir Landing: behind the rose window and the clerestory, the cathedral's far front with its
  // great window whole over the cloud sea; towers and a pouring aqueduct beyond the choir.
  "choir-landing": {
    ...spirePal,
    window: { x: 296, y: 60, w: 41, h: 64 },
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[60, 34, -40], [200, 44, -90], [460, 30, -20], [640, 42, -70]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 316, w: 91, wallTop: 86, base: 300, win: RECIPES["choir-landing"].window, towerTop: -80 }, t, 4601);
        towerCity(L.L, t, 4605, [[90, 19, 210], [170, 15, 230, 1], [540, 21, 200], [620, 17, 224]]);
        mist(L.L, 0, 760, 230);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 400, 860, 118, 360, t, 4611, { bay: 46, pier: 9, tiers: 1, spouts: [441, 591], ends: [true, true] });
        giltSpire(L.L, 150, 300, t, 4612, 260);
        mist(L.L, 0, 900, 260);
      },
      L => {
        const { t } = L;
        tree(L.L, 132, 200, 84, t, 4622);
        chapel(L.L, 206, 45, 200, 78, t, 4623, { lit: 0.35 });
        tree(L.L, 318, 200, 84, t, 4625);
        tree(L.L, 400, 200, 70, t, 4626);
        tree(L.L, 652, 200, 88, t, 4627);
        rubble(L.L, 100, 760, 200, t, 4624);
        mist(L.L, 0, 1000, 202);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[437, 126, 250, 9], [587, 126, 250, 9]] }],
  },
  // The Choir Archive: its tall windows look across to the spire and down onto the cloud sea.
  "choir-archive": {
    ...spirePal,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[120, 40, -60], [380, 34, -30], [600, 44, -80]]),
      L => {
        const { t } = L;
        giltSpire(L.L, 420, 300, t, 4631, 340);
        towerCity(L.L, t, 4635, [[150, 21, 206], [250, 15, 232, 1], [600, 19, 214]]);
        mist(L.L, 0, 760, 228);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 120, 640, 124, 360, t, 4641, { bay: 44, pier: 9, tiers: 1, spouts: [205, 268, 430, 545], ends: [true, true] });
        mist(L.L, 0, 900, 262);
      },
      L => {
        const { t } = L;
        tree(L.L, 292, 210, 88, t, 4651);
        tree(L.L, 240, 210, 80, t, 4655);
        chapel(L.L, 376, 41, 210, 80, t, 4653, { lit: 0.35 });
        tree(L.L, 416, 210, 84, t, 4656);
        chapel(L.L, 622, 41, 210, 84, t, 4657, { lit: 0.35 });
        tree(L.L, 500, 210, 92, t, 4654);
        rubble(L.L, 200, 620, 210, t, 4652);
        mist(L.L, 0, 1000, 212);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[201, 132, 256, 9], [264, 132, 256, 9], [426, 132, 256, 9], [541, 132, 256, 9]] }],
  },
  // The Gilded Spire: the belfry stands open at the top of the spire. Through its upper arches, the
  // far towers' heads standing up into the sky; through the lower ones, the cloud sea far below, the
  // tower city's tips and one far spire; an aqueduct on a crag spills into the cloud.
  "spire-trial": {
    ...spirePal,
    key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[226, 30, -60], [420, 34, -70], [112, 30, 10], [556, 28, -10]]),
      L => {
        const { t } = L;
        giltSpire(L.L, 520, 300, t, 4661, 236);
        tower(L.L, 150, 300, 21, 236, t, 4667, { tiers: 7, run: 4, glow: 0.3, lit: 0.25 });
        towerCity(L.L, t, 4665, [[96, 15, 250], [160, 19, 226, 1], [296, 17, 236], [344, 21, 214]]);
        mist(L.L, 0, 700, 250);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 40, 320, 222, 360, t, 4671, { bay: 40, pier: 8, tiers: 1, spouts: [112], ends: [true, true] });
        mist(L.L, 0, 700, 280);
      },
      L => {
        const { t } = L;
        tree(L.L, 160, 318, 64, t, 4681);
        chapel(L.L, 466, 45, 318, 74, t, 4682, { lit: 0.35 });
        rubble(L.L, 60, 580, 318, t, 4683);
        mist(L.L, 0, 700, 320);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[108, 230, 280, 9]] }],
  },
});

// ---- The Vault of Gilded Sorrow (Milestone 4.6b) ----------------------------------------------
// A sunken treasury: deeper and warmer than the Spire's sky, the far vaults hazed lilac-gold, roots
// grown through the ruined arcades and water falling from broken aqueducts into the mist.
const VAULT_BODY = [0.42, 0.38, 0.54], VAULT_BAND = [0.74, 0.66, 0.74], VAULT_SKY = [0.7, 0.02, 0.5, 0.7];
const vaultPal = { body: VAULT_BODY, bandColour: VAULT_BAND, skyBand: VAULT_SKY };
Object.assign(RECIPES, {
  // Counting Hall: through the great broken arch, the treasury's far vaults, an aqueduct pouring
  // into the mist, a ruined chapel and roots on the near bank.
  "counting-hall": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[120, 40, -40], [300, 30, 10], [460, 44, -60], [640, 34, -20]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4801, [[200, 19, 150, 1], [330, 23, 120], [470, 17, 160, 1], [600, 21, 130]]);
        mist(L.L, 0, 900, 240);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 300, 640, 150, 360, t, 4811, { bay: 44, pier: 9, tiers: 1, spouts: [430], ends: [true, true] });
        mist(L.L, 0, 900, 262);
      },
      L => {
        const { t } = L;
        chapel(L.L, 340, 45, 250, 82, t, 4821, { lit: 0.4 });
        tree(L.L, 486, 250, 80, t, 4822);
        roots(L.L, 380, 500, 150, 40, t, 4824);
        rubble(L.L, 300, 560, 250, t, 4823);
        mist(L.L, 0, 900, 254);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[426, 158, 262, 9]] }],
  },
  // Balance Bridge: the chasm's far side, tiers of ruined vaults on the crags, two falls.
  "balance-bridge": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[180, 40, -60], [420, 30, -10], [640, 44, -80]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4831, [[200, 21, 140, 1], [300, 17, 170], [560, 23, 120, 1], [660, 19, 160]]);
        mist(L.L, 0, 960, 236);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 160, 420, 132, 360, t, 4841, { bay: 44, pier: 9, tiers: 2, spouts: [220], ends: [true, false] });
        aqueduct(L.L, 520, 820, 150, 360, t, 4842, { bay: 44, pier: 9, tiers: 1, spouts: [780], ends: [false, true] });
        roots(L.L, 160, 420, 136, 50, t, 4843); roots(L.L, 520, 820, 154, 40, t, 4844);
        mist(L.L, 0, 960, 268);
      },
      L => {
        const { t } = L;
        tree(L.L, 300, 300, 90, t, 4851); tree(L.L, 640, 296, 84, t, 4852);
        chapel(L.L, 560, 41, 300, 80, t, 4853, { lit: 0.35 });
        rubble(L.L, 240, 720, 300, t, 4854);
        mist(L.L, 0, 960, 304);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[216, 140, 268, 9], [776, 158, 268, 9]] }],
  },
  "ledger-room": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 40, -50], [520, 30, 0]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4861, [[470, 19, 150, 1], [540, 15, 180]]);
        mist(L.L, 0, 700, 236);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 340, 640, 150, 360, t, 4871, { bay: 40, pier: 8, tiers: 1, spouts: [430], ends: [true, true] });
        roots(L.L, 340, 520, 154, 40, t, 4872);
        mist(L.L, 0, 700, 270);
      },
      L => {
        const { t } = L;
        tree(L.L, 470, 290, 70, t, 4881);
        chapel(L.L, 400, 41, 290, 76, t, 4882, { lit: 0.35 });
        mist(L.L, 0, 700, 296);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[426, 158, 270, 8]] }],
  },
  // Hoard Descent: down the shaft, the far vaults sink into the haze; a thin fall runs down it.
  "hoard-descent": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[420, 40, -60], [520, 30, 0]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4891, [[420, 21, 120, 1], [500, 17, 160]], 380);
        mist(L.L, 0, 700, 300);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 380, 600, 60, 420, t, 4901, { bay: 40, pier: 8, tiers: 1, spouts: [460], ends: [true, true] });
        mist(L.L, 0, 700, 330);
      },
      L => {
        const { t } = L;
        mist(L.L, 0, 700, 360);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[456, 68, 360, 8]] }],
  },
  "hoard-descent-foot": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 40, -40]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4921, [[270, 19, 150, 1], [330, 15, 190]]);
        mist(L.L, 0, 700, 240);
      },
      L => {
        const { t } = L;
        chapel(L.L, 250, 45, 280, 90, t, 4931, { lit: 0.35 });
        mist(L.L, 0, 700, 276);
      },
      L => {
        const { t } = L;
        tree(L.L, 330, 290, 70, t, 4941);
        rubble(L.L, 240, 400, 290, t, 4942);
        mist(L.L, 0, 700, 296);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[456, 0, 300, 8]] }],
  },
  // The Hoard Chamber: through its two broken windows, the deepest vaults and their falls.
  "hoard-chamber": {
    ...vaultPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[130, 34, -20], [510, 40, -40]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 4951, [[110, 19, 170, 1], [160, 15, 200], [490, 21, 160], [540, 17, 190, 1]]);
        mist(L.L, 0, 700, 250);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 60, 220, 150, 360, t, 4961, { bay: 40, pier: 8, tiers: 1, spouts: [124], ends: [true, true] });
        aqueduct(L.L, 440, 600, 156, 360, t, 4962, { bay: 40, pier: 8, tiers: 1, spouts: [540], ends: [true, true] });
        roots(L.L, 60, 220, 154, 40, t, 4963); roots(L.L, 440, 600, 160, 40, t, 4964);
        mist(L.L, 0, 700, 280);
      },
      L => {
        const { t } = L;
        tree(L.L, 160, 300, 70, t, 4971); tree(L.L, 500, 300, 64, t, 4972);
        mist(L.L, 0, 700, 304);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[120, 158, 280, 8], [536, 164, 280, 8]] }],
  },
});

// ---- The Clockwork Cloister (Milestone 4.7b) ---------------------------------------------------
// A drowned cloister high in the ruins: cooler and greyer-violet than the Vault's sky, clock towers
// standing in the haze with pale tick-marked faces, arcades of the far cloisters, trees grown
// through them and falls pouring from the broken aqueducts.
const CLOISTER_BODY = [0.42, 0.42, 0.56], CLOISTER_BAND = [0.74, 0.74, 0.84], CLOISTER_SKY = [0.7, 0.02, 0.5, 0.7];
const cloisterPal = { body: CLOISTER_BODY, bandColour: CLOISTER_BAND, skyBand: CLOISTER_SKY };
// The rope walk (4.7b) seen in the haze: a sagging span of planks under a hand-rope with hangers,
// tied to a tower at each end, from (x0, y0) to (x1, y1).
function ropeSpan(L, x0, y0, x1, y1, sag, t, seed) {
  for (const [ex, ey] of [[x0, y0], [x1, y1]]) tower(L, ex, 360, 15, 360 - ey + 18, t, seed + ex, { tiers: 4, run: 3, glow: 0.15 });
  for (let x = x0 + 8; x <= x1 - 8; x++) {
    const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + sag * Math.sin(Math.PI * u));
    if (x % 3) L(x, y, 1, 2, t.dark, t.m);
    L(x, y - 7 + Math.round(sag * 0.15 * Math.sin(Math.PI * u)), 1, 1, t.rim, t.m);
    if (x % 9 === 0) L(x, y - 6, 1, 6, t.dark, t.m);
  }
}
// A clock tower: a tower whose upper storey carries a pale face with tick marks, stopped.
function clockTower(L, x, base, w, h, t, seed) {
  tower(L, x, base, w, h, t, seed, { broken: false, tiers: 3, glow: 0.2, run: 3 });
  const r = Math.max(3, Math.round(w * 0.32)), cy = base - h + Math.round(h * 0.22), face = mix(t.body, t.frost, 0.55);
  for (let j = -r; j <= r; j++) { const hw = Math.round(Math.sqrt(r * r - j * j)); L(x - hw, cy + j, hw * 2 + 1, 1, face, t.m); }
  for (let i = 0; i < 12; i += 3) { const a = i * Math.PI / 6; L(Math.round(x + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), 1, 1, t.dark, t.m); }
  for (let k = 0; k < r - 1; k++) L(x, cy - k, 1, 1, t.dark, t.m);
  for (let k = 0; k < Math.round(r * 0.6); k++) L(x + k, cy + (k >> 1), 1, 1, t.dark, t.m);
}
Object.assign(RECIPES, {
  // Sundial Court: through the arcade, the far cloister's arches and two clock towers, a fall
  // pouring from the aqueduct on the east, trees grown through the ruins.
  "sundial-court": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[180, 40, -60], [470, 34, -20], [720, 44, -70]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 7101, [[120, 17, 160, 1], [560, 19, 150, 1], [760, 15, 170]]);
        clockTower(L.L, 330, 300, 23, 210, t, 7105); clockTower(L.L, 650, 300, 21, 190, t, 7106);
        mist(L.L, 0, 960, 236);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 80, 760, 170, 360, t, 7111, { bay: 40, pier: 8, tiers: 1, rail: true, spouts: [544], ends: [true, true] });
        roots(L.L, 200, 520, 174, 50, t, 7112);
        mist(L.L, 0, 960, 266);
      },
      L => {
        const { t } = L;
        tree(L.L, 150, 290, 84, t, 7121); tree(L.L, 660, 296, 76, t, 7122);
        chapel(L.L, 390, 45, 290, 80, t, 7123, { lit: 0.3 });
        rubble(L.L, 60, 760, 290, t, 7124);
        mist(L.L, 0, 960, 296);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[538, 176, 266, 12, 250]] }],
  },
  // Counterweight Stair: up the shaft's gap, the far spires and a thin fall down the ravine.
  "counterweight-stair": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 40, -60], [360, 30, -10]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 7131, [[290, 19, 130, 1], [350, 15, 170]], 380);
        mist(L.L, 0, 700, 280);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 250, 400, 120, 420, t, 7141, { bay: 36, pier: 8, tiers: 2, spouts: [372], ends: [true, true] });
        mist(L.L, 0, 700, 320);
      },
      L => { mist(L.L, 0, 700, 360); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[366, 128, 320, 11, 300]] }],
  },
  "counterweight-stair-head": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[320, 40, -80], [540, 30, -40]]),
      L => {
        const { t } = L;
        clockTower(L.L, 300, 320, 21, 240, t, 7151); towerCity(L.L, t, 7152, [[360, 15, 140, 1], [550, 17, 110]], 320);
        mist(L.L, 0, 700, 250);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 250, 600, 150, 360, t, 7161, { bay: 36, pier: 8, tiers: 1, spouts: [], ends: [true, true] });
        roots(L.L, 250, 400, 154, 50, t, 7162);
        ropeSpan(L.L, 470, 40, 640, 46, 10, t, 7163);
        mist(L.L, 0, 700, 280);
      },
      L => { const { t } = L; tree(L.L, 360, 300, 70, t, 7171); mist(L.L, 0, 700, 300); },
    ],
    hang: [],
    water: [],
  },
  // The Sleeping Gallery: through its tall windows, a clock tower in the haze and a far fall.
  "sleeping-gallery": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[400, 40, -50], [740, 34, -30]]),
      L => {
        const { t } = L;
        clockTower(L.L, 400, 300, 23, 220, t, 7181); towerCity(L.L, t, 7182, [[720, 19, 140, 1], [770, 15, 170]]);
        mist(L.L, 0, 960, 230);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 340, 800, 150, 360, t, 7191, { bay: 40, pier: 8, tiers: 1, spouts: [740], ends: [true, true] });
        roots(L.L, 340, 480, 154, 40, t, 7192);
        mist(L.L, 0, 960, 260);
      },
      L => { const { t } = L; tree(L.L, 420, 290, 64, t, 7201); mist(L.L, 0, 960, 290); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[735, 156, 260, 11, 244]] }],
  },
  "keepers-workshop": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 40, -50], [560, 30, -10]]),
      L => {
        const { t } = L;
        clockTower(L.L, 300, 300, 21, 200, t, 7211); towerCity(L.L, t, 7212, [[560, 17, 150, 1]]);
        mist(L.L, 0, 700, 236);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 240, 620, 150, 360, t, 7221, { bay: 40, pier: 8, tiers: 1, spouts: [330], ends: [true, true] });
        mist(L.L, 0, 700, 270);
      },
      L => { mist(L.L, 0, 700, 296); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[325, 156, 270, 11, 254]] }],
  },
  // The Dormitory: under the broken clock, the deepest ravine and its fall.
  "dormitory": {
    ...cloisterPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[96, 30, -20], [320, 44, -60], [546, 30, -20]]),
      L => {
        const { t } = L;
        towerCity(L.L, t, 7231, [[280, 17, 220, 1], [360, 19, 210]]);
        mist(L.L, 0, 700, 270);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 230, 420, 220, 360, t, 7241, { bay: 36, pier: 8, tiers: 1, spouts: [322], ends: [true, true] });
        roots(L.L, 230, 420, 224, 40, t, 7242);
        mist(L.L, 0, 700, 290);
      },
      L => { mist(L.L, 0, 700, 312); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[317, 226, 290, 11, 276]] }],
  },
});

// ---- The Mirror-Spire Gardens (Milestone 4.8b) -------------------------------------------------
// A drowned garden city of glass: paler and bluer than the Cloister, spires with tall panes still
// catching light, falls off broken aqueducts, weeping trees grown through the ruins.
const gardensPal = { body: [0.40, 0.40, 0.62], bandColour: [0.71, 0.71, 0.92], skyBand: [0.72, 0.02, 0.5, 0.7], veil: true };
// The Gardens' falls: thin veils of pale water with no dark edge. The body is uneven columns of three
// tones, its outer ones broken, with long streaks running down it; it widens as it drops and breaks
// into loose puffs of mist at `mistY`, always paler than the haze behind.
function veilFall(L, x, top, bottom, w, tick, z, seed, mistY = bottom - 8) {
  const cx = x + w / 2, span = bottom - top, half = w / 2 - 1;
  const tones = [[mul(FALL_WATER, 0.92), 0.26], [FALL_WATER, 0.36], [mix(FALL_WATER, FOAM_WATER, 0.5), 0.38]];
  for (let c = Math.ceil(-half); c <= half; c++) {
    const rim = Math.abs(c) > half - 2, [color, e] = tones[rim ? 0 : Math.floor(hash(seed, c + 40) * 3)];
    const drift = c / Math.max(1, half);
    for (let y = 0; y < span; y += 8) {
      // Breaks in the sheet fall with it: the rims are ragged, the body opens now and then.
      if (hash(seed, c + 40, Math.floor((y - tick * 1.5) / 8)) < (rim ? 0.38 : 0.07)) continue;
      L(Math.round(cx + c + drift * y / 90), top + y, 1, Math.min(8, span - y), color, { z, e });
    }
  }
  for (let c = 0, n = Math.max(2, Math.round(w / 3)); c < n; c++) for (let k = 0, m = Math.ceil(span / 26); k < m; k++) {
    const y = Math.round((hash(seed, c, k) * span + tick * (1.5 + hash(c, seed) * 0.8)) % span), len = Math.min(8 + Math.floor(hash(seed, c, k + 40) * 24), span - y);
    L(Math.round(cx - half + 1 + (c + hash(seed, c, 3)) * (w - 3) / n), top + y, 1, len, FOAM_WATER, { z, e: 0.4 });
  }
  for (let k = 0; k < w * 2; k++) {
    const u = hash(seed, k, 61) * 2 - 1, rise = hash(seed, k, 62), px = Math.round(cx + u * w * 1.6 + Math.sin(tick * 0.02 + k) * 1.5);
    const y = Math.round(mistY + 2 - rise * 13 * (1 - Math.abs(u) * 0.6)), pw = 2 + Math.floor(hash(seed, k, 63) * 3);
    L(px, y, pw, 2, mix(FALL_WATER, FOAM_WATER, 0.3), { z, e: 0.30 + 0.16 * (1 - rise) });
  }
}
// A mirror spire: a tower whose face is one tall lancet of panes, some gone, some still bright.
function mirrorSpire(L, x, base, w, h, t, seed) {
  tower(L, x, base, w, h, t, seed, { tiers: 3, glow: 0, run: 4 });
  const ww = Math.max(5, Math.round(w * 0.5)) | 1, wh = Math.round(h * 0.4), y0 = base - h + Math.round(h * 0.16), x0 = x - (ww >> 1);
  const bright = mix(t.body, t.frost, 0.75), mid = mix(t.body, t.frost, 0.4);
  archSpans(ww, wh).forEach((s, j) => {
    if (!s) return;
    L(x0 + s[0] - 1, y0 + j, s[1] - s[0] + 2, 1, t.rim, t.m);
    for (let u = s[0]; u < s[1]; u++) {
      const p = hash(seed, u >> 1, (j + u) >> 2);
      L(x0 + u, y0 + j, 1, 1, u === ww >> 1 ? t.dark : p > 0.72 ? bright : p > 0.4 ? mid : t.deep, t.m);
    }
  });
}
// A pale weeping tree in the haze: a thin bent trunk under a dome of hanging strands.
function farWillow(L, x, base, h, t, seed) {
  const R = Math.round(h * 0.42), top = base - Math.round(h * 0.6), pale = mix(t.body, t.frost, 0.6), mid = mix(t.body, t.frost, 0.32);
  for (let j = 0; j < base - top; j++) L(x + Math.round(2 * Math.sin(j * 0.12 + seed)), base - j - 1, j < 8 ? 4 : 3, 1, t.root, t.m);
  for (let s = -R; s <= R; s += 2) {
    const u = s / R, clump = hash(seed, Math.floor((s + R) / 7), 6);
    if (clump < 0.12) continue;
    const lobe = Math.max(...[[-0.6, 0.42, 0.18], [-0.05, 0.5, 0.34], [0.58, 0.44, 0.25]].map(([c, w, k]) => k * Math.sqrt(Math.max(0, 1 - ((u - c) / w) ** 2))));
    const y = Math.round(top - lobe * h + hash(seed, s) * 4), len = Math.round(h * (0.12 + 0.36 * clump) * (0.8 + 0.3 * Math.abs(u)));
    L(x + s, y, 2, len, hash(seed, s, 2) > 0.55 ? pale : mid, t.m); L(x + s, y + len, 1, 3, mid, t.m);
  }
}
Object.assign(RECIPES, {
  // Pale Terrace: the glass spires in the haze, the broken aqueduct pouring, a still canal behind
  // the balustrade.
  "pale-terrace": {
    ...gardensPal, key: 160, pool: [0.40, 0.50, 0.62],
    depths: [
      L => ghostSpires(L.L, L.t, [[150, 40, -50], [420, 48, -90], [650, 36, -30]]),
      L => {
        const { t } = L;
        mirrorSpire(L.L, 300, 310, 31, 230, t, 8101); mirrorSpire(L.L, 356, 310, 25, 180, t, 8102); mirrorSpire(L.L, 500, 310, 27, 206, t, 8103); mirrorSpire(L.L, 690, 310, 25, 220, t, 8104);
        towerCity(L.L, t, 8105, [[150, 19, 150, 1], [596, 17, 160, 1]]);
        mist(L.L, 0, 960, 232);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 120, 520, 156, 360, t, 8111, { bay: 42, pier: 8, tiers: 1, rail: true, spouts: [506], ends: [true, true] });
        aqueduct(L.L, 586, 860, 150, 360, t, 8112, { bay: 42, pier: 8, tiers: 1, rail: true, spouts: [], ends: [true, true] });
        roots(L.L, 130, 480, 160, 54, t, 8113); roots(L.L, 600, 840, 154, 60, t, 8114);
        mist(L.L, 0, 960, 256);
      },
      L => {
        const { t } = L;
        farWillow(L.L, 210, 262, 92, t, 8121); farWillow(L.L, 560, 250, 84, t, 8122);
        rubble(L.L, 40, 900, 262, t, 8123); riverBed(L.L, 0, 1000, 262, t);
        mist(L.L, 0, 960, 292);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[500, 162, 256, 14, 244]] }, { depth: 3, river: [0, 1000, 262] }],
  },
  // Reflecting Stair: one thin fall down the whole stack, over the glass city.
  "reflecting-stair": {
    ...gardensPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[190, 40, -80], [280, 34, -20]]),
      L => { const { t } = L; mirrorSpire(L.L, 180, 330, 27, 220, t, 8131); mirrorSpire(L.L, 262, 330, 23, 170, t, 8132); mist(L.L, 0, 700, 250); },
      L => {
        const { t } = L;
        aqueduct(L.L, 120, 340, 150, 400, t, 8141, { bay: 38, pier: 8, tiers: 2, spouts: [], ends: [true, true] });
        roots(L.L, 130, 330, 154, 60, t, 8142);
        mist(L.L, 0, 700, 280);
      },
      L => { const { t } = L; farWillow(L.L, 176, 300, 76, t, 8151); mist(L.L, 0, 700, 300); },
    ],
    hang: [],
    water: [{ depth: 3, falls: [[272, 50, 292, 14, 270]] }],
  },
  "reflecting-stair-head": {
    ...gardensPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[150, 38, -60], [300, 44, -90]]),
      L => { const { t } = L; mirrorSpire(L.L, 146, 330, 27, 250, t, 8161); mirrorSpire(L.L, 306, 330, 25, 200, t, 8162); mist(L.L, 0, 700, 236); },
      L => {
        const { t } = L;
        aqueduct(L.L, 90, 350, 190, 400, t, 8171, { bay: 38, pier: 8, tiers: 1, rail: true, spouts: [], ends: [true, true] });
        roots(L.L, 100, 330, 194, 50, t, 8172);
        mist(L.L, 0, 700, 280);
      },
      L => { const { t } = L; drain(L.L, 276, 44, 26, t); farWillow(L.L, 150, 310, 80, t, 8181); mist(L.L, 0, 700, 330); },
    ],
    hang: [],
    water: [{ depth: 3, falls: [[272, 50, 320, 14, 306]] }],
  },
  // Mirror Court: the far spires, the aqueduct's falls and the pool through the arches and breach.
  "mirror-court": {
    ...gardensPal, key: 100, pool: [0.40, 0.50, 0.62],
    depths: [
      L => ghostSpires(L.L, L.t, [[200, 40, -60], [390, 48, -90], [700, 40, -50]]),
      L => {
        const { t } = L;
        mirrorSpire(L.L, 396, 310, 33, 250, t, 8201); mirrorSpire(L.L, 226, 310, 25, 210, t, 8202); mirrorSpire(L.L, 504, 310, 29, 214, t, 8203);
        towerCity(L.L, t, 8204, [[190, 17, 110, 1], [430, 15, 160], [472, 15, 150, 1]]);
        mist(L.L, 0, 960, 220);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 160, 372, 136, 360, t, 8211, { bay: 40, pier: 8, tiers: 1, rail: true, spouts: [360], ends: [true, true] });
        aqueduct(L.L, 470, 640, 158, 360, t, 8212, { bay: 40, pier: 8, tiers: 1, spouts: [556], ends: [true, true] });
        roots(L.L, 170, 350, 140, 50, t, 8213); roots(L.L, 480, 630, 162, 44, t, 8214);
        mist(L.L, 0, 960, 244);
      },
      L => {
        const { t } = L;
        farWillow(L.L, 246, 240, 70, t, 8221); farWillow(L.L, 600, 246, 70, t, 8222);
        riverBed(L.L, 0, 1100, 244, t); rubble(L.L, 100, 900, 244, t, 8223);
        mist(L.L, 0, 960, 280);
      },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[354, 142, 246, 13, 236], [550, 164, 246, 12, 236]] }, { depth: 3, river: [0, 1100, 244] }],
  },
  "silvered-corridor": {
    ...gardensPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[60, 34, -40], [600, 30, -60]]),
      L => { const { t } = L; mirrorSpire(L.L, 50, 300, 25, 220, t, 8231); mirrorSpire(L.L, 610, 300, 17, 250, t, 8232); mist(L.L, 0, 700, 200); },
      L => { const { t } = L; aqueduct(L.L, 10, 160, 130, 360, t, 8241, { bay: 36, pier: 8, tiers: 1, spouts: [78], ends: [true, true] }); mist(L.L, 0, 700, 226); },
      L => { const { t } = L; farWillow(L.L, 36, 224, 60, t, 8251); mist(L.L, 0, 700, 240); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[73, 136, 220, 10, 210]] }],
  },
  "behind-the-glass": {
    ...gardensPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[366, 34, 60]]),
      L => { const { t } = L; mirrorSpire(L.L, 358, 280, 19, 140, t, 8261); mist(L.L, 0, 700, 200); },
      L => { const { t } = L; aqueduct(L.L, 330, 400, 116, 360, t, 8265, { bay: 36, pier: 8, tiers: 1, spouts: [380], ends: [true, true] }); mist(L.L, 0, 700, 214); },
      L => { mist(L.L, 0, 700, 222); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[376, 122, 214, 7, 204]] }],
  },
  // The Shattered Hall: ruined spires, roots and a fall through the broken round glass.
  "shattered-hall": {
    ...gardensPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[270, 40, -40], [370, 44, -70]]),
      L => {
        const { t } = L;
        mirrorSpire(L.L, 382, 300, 27, 250, t, 8271); mirrorSpire(L.L, 296, 300, 23, 210, t, 8272);
        towerCity(L.L, t, 8273, [[244, 17, 110, 1], [336, 13, 130]]);
        mist(L.L, 0, 700, 196);
      },
      L => {
        const { t } = L;
        aqueduct(L.L, 200, 356, 136, 360, t, 8281, { bay: 36, pier: 8, tiers: 1, spouts: [344], ends: [true, true] });
        roots(L.L, 210, 350, 140, 40, t, 8282);
        mist(L.L, 0, 700, 220);
      },
      L => { const { t } = L; farWillow(L.L, 250, 250, 70, t, 8291); mist(L.L, 0, 700, 244); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[339, 142, 226, 11, 214]] }],
  },
});

// ---- The Ruby Sanctum (Milestone 4.9b) ---------------------------------------------------------
// A drowned cathedral quarter in a dusk-violet haze: broken church fronts standing on root-hung cliffs,
// water falling between them, dead trees grown through the walls.
const sanctumPal = { body: [0.43, 0.37, 0.60], bandColour: [0.73, 0.64, 0.88], skyBand: [0.74, 0.02, 0.5, 0.7], veil: true };
Object.assign(RECIPES, {
  // Votive Aisle: the cathedral front through the great arch, a fall off the cliff east of it.
  "votive-aisle": {
    ...sanctumPal, key: 160, pool: [0.44, 0.44, 0.62],
    depths: [
      L => ghostSpires(L.L, L.t, [[210, 44, -70], [330, 38, -30], [470, 40, -60]]),
      L => {
        const { t } = L;
        facade(L.L, { cx: 296, w: 61, wallTop: 130, base: 320, towerTop: -10 }, t, 9011);
        towerCity(L.L, t, 9012, [[196, 21, 120, 1], [372, 19, 100], [440, 23, 70, 1], [484, 17, 130]]);
        mist(L.L, 0, 960, 226);
      },
      L => {
        const { t } = L;
        bluff(L.L, [[-40, 196], [150, 204], [200, 221], [246, 224], [268, 246], [288, 290]], t, 9021); bluff(L.L, [[334, 262], [346, 206], [366, 187], [400, 186], [424, 170], [470, 168], [500, 154], [600, 150], [700, 160], [980, 150]], t, 9022, { rootLen: 44 });
        chapel(L.L, 222, 23, 222, 40, t, 9023); tree(L.L, 384, 186, 60, t, 9024); chapel(L.L, 442, 25, 168, 38, t, 9025); tree(L.L, 528, 150, 52, t, 9026); chapel(L.L, 566, 27, 150, 44, t, 9027);
        mist(L.L, 0, 960, 216); mist(L.L, 0, 960, 252);
      },
      L => { const { t } = L; rubble(L.L, 60, 940, 272, t, 9031); riverBed(L.L, 0, 1000, 272, t); mist(L.L, 0, 960, 300); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[345, 188, 268, 12, 256]] }, { depth: 3, river: [0, 1000, 272] }],
  },
  "candle-tiers": {
    ...sanctumPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 42, -90], [510, 38, -40]]),
      L => { const { t } = L; facade(L.L, { cx: 338, w: 51, wallTop: 110, base: 330, towerTop: -30 }, t, 9041); towerCity(L.L, t, 9042, [[270, 17, 120, 1], [486, 21, 70], [534, 17, 110, 1]]); mist(L.L, 0, 700, 220); },
      L => {
        const { t } = L;
        aqueduct(L.L, 420, 600, 150, 360, t, 9051, { bay: 40, pier: 8, tiers: 1, rail: true, spouts: [516], ends: [true, true] });
        cliff(L.L, -1, [[180, 236], [188, 250], [196, 264], [206, 274], [230, 284], [270, 292]], t, 9052); tree(L.L, 256, 196, 56, t, 9053); roots(L.L, 430, 590, 154, 46, t, 9054);
        bluff(L.L, [[80, 226], [146, 234], [172, 250], [196, 262], [214, 292]], t, 9061); tree(L.L, 150, 236, 46, { ...t, frost: mix(t.frost, t.body, 0.65) }, 9062);
        mist(L.L, 0, 700, 248);
      },
      L => mist(L.L, 0, 700, 300),
    ],
    hang: [],
    water: [{ depth: 2, falls: [[510, 156, 250, 12, 238], [290, 200, 280, 9, 260]] }],
  },
  "candle-tiers-foot": {
    ...sanctumPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[290, 40, -60], [450, 36, -80], [580, 36, 40]]),
      L => { const { t } = L; facade(L.L, { cx: 326, w: 45, wallTop: 96, base: 300, towerTop: -50 }, t, 9071); towerCity(L.L, t, 9072, [[260, 15, 90, 1], [456, 19, 30], [562, 17, 170, 1], [596, 15, 200]]); mist(L.L, 0, 700, 200); },
      L => {
        const { t } = L;
        aqueduct(L.L, 200, 500, 126, 360, t, 9081, { bay: 40, pier: 8, tiers: 1, rail: true, spouts: [366], ends: [true, true] });
        roots(L.L, 210, 490, 130, 50, t, 9082); cliff(L.L, 1, [[214, 618], [224, 608], [236, 596], [262, 584]], t, 9083);
        mist(L.L, 0, 700, 250);
      },
      L => { const { t } = L; cliff(L.L, 1, [[284, 590], [290, 566], [296, 520]], t, 9092); tree(L.L, 572, 291, 52, t, 9091); mist(L.L, 0, 700, 306); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[360, 132, 224, 11, 206], [582, 240, 306, 9, 296]] }],
  },
  "votive-niche": {
    ...sanctumPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[256, 30, 20], [450, 30, 40]]),
      L => { const { t } = L; towerCity(L.L, t, 9101, [[250, 17, 140], [276, 13, 160, 1], [440, 19, 130, 1], [468, 13, 156]]); mist(L.L, 0, 700, 210); },
      L => { const { t } = L; aqueduct(L.L, 390, 500, 170, 360, t, 9105, { bay: 34, pier: 7, tiers: 1, spouts: [456], ends: [true, true] }); mist(L.L, 0, 700, 222); },
      L => { mist(L.L, 0, 700, 230); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[451, 176, 220, 8, 210]] }],
  },
  // The Pyre Altar: through the fallen wall, a great church on the far cliff, a broken bridge, a fall.
  "pyre-altar": {
    ...sanctumPal, key: 320, pool: [0.44, 0.44, 0.62],
    depths: [
      L => ghostSpires(L.L, L.t, [[330, 40, -80], [420, 34, -30], [500, 36, -60]]),
      L => { const { t } = L; facade(L.L, { cx: 404, w: 59, wallTop: 96, base: 320, towerTop: -50 }, t, 9111); towerCity(L.L, t, 9112, [[326, 19, 110, 1], [478, 21, 90, 1], [516, 15, 130]]); mist(L.L, 0, 960, 206); },
      L => {
        const { t } = L;
        aqueduct(L.L, 300, 420, 158, 360, t, 9121, { bay: 40, pier: 8, tiers: 1, spouts: [], ends: [true, true] }); aqueduct(L.L, 462, 590, 158, 360, t, 9122, { bay: 40, pier: 8, tiers: 1, spouts: [478], ends: [true, true] });
        roots(L.L, 306, 416, 162, 46, t, 9123); roots(L.L, 466, 580, 162, 50, t, 9124);
        mist(L.L, 0, 960, 228);
      },
      L => { const { t } = L; tree(L.L, 410, 236, 62, t, 9131); rubble(L.L, 600, 960, 238, t, 9132); mist(L.L, 0, 960, 262); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[472, 164, 240, 12, 228]] }],
  },
  // The Heart-Forge: only through the round window and the small broken light by the east ledge.
  "heart-forge": {
    ...sanctumPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[180, 38, -50], [262, 34, -20], [578, 30, -40]]),
      L => { const { t } = L; facade(L.L, { cx: 208, w: 47, wallTop: 92, base: 300, towerTop: -20 }, t, 9141); towerCity(L.L, t, 9142, [[148, 15, 100, 1], [276, 17, 84, 1], [572, 15, 60]]); mist(L.L, 0, 700, 170); },
      L => { const { t } = L; cliff(L.L, -1, [[140, 146], [150, 166], [160, 174], [172, 182]], t, 9151); cliff(L.L, 1, [[108, 590], [116, 560], [124, 296], [130, 284], [138, 270], [150, 260], [166, 250]], t, 9152, { rootLen: 16 }); tree(L.L, 160, 150, 40, t, 9153); mist(L.L, 0, 700, 188); },
      L => { mist(L.L, 0, 700, 206); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[246, 142, 200, 10, 190]] }],
  },
});

// ---- The Osseous Maw (Milestone 4.10b) -----------------------------------------------------------
// Under the city: its drained waterworks in a cold blue haze. Broken aqueducts tier over tier, root-hung
// cliffs, falls coming down from the streets above, chapels of the drowned quarter with trees grown through.
// A dead tree: a leaning trunk that forks and forks again, no crown. dir is the way it leans.
function snag(L, x, base, h, t, seed, dir = 1) {
  const limb = (x0, y0, a, len, w) => {
    let px = x0, py = y0;
    for (let k = 0; k < len; k++) { a += (hash(seed, Math.round(x0), k) - 0.5) * 0.24; px += Math.cos(a); py += Math.sin(a); L(Math.round(px), Math.round(py), Math.max(1, Math.round(w * (1 - 0.5 * k / len))), 1, t.root, t.m); }
    if (w > 1 && len > 6) for (const s of [-1, 1]) limb(px, py, a + s * (0.42 + 0.35 * hash(seed, len, s + 2)), Math.round(len * (0.55 + 0.2 * hash(seed, s + 5, len))), w - 1);
  };
  L(x - 4, base - 2, 9, 2, t.root, t.m);
  limb(x, base, -Math.PI / 2 + dir * 0.22, Math.round(h * 0.45), 4);
}
// A weeping tree: a crooked trunk under one lopsided crown, its strands hanging unevenly nearly to the ground.
function weeper(L, x, base, h, t, seed) {
  const leaf = mix(t.dark, [0.34, 0.32, 0.46], 0.3), pale = mix(leaf, t.frost, 0.3), top = base - Math.round(h * 0.72);
  for (let y = top; y < base; y++) L(x + Math.round(3 * Math.sin((y - top) * 0.11)), y, y > base - 5 ? 4 : 2, 1, t.root, t.m);
  const n = Math.round(h * 0.42);
  for (let u = -n; u <= Math.round(n * 0.75); u++) {
    const v = u < 0 ? -u / n : u / (n * 0.75), y = top - Math.round(h * 0.24 * Math.sqrt(1 - v * v)) + Math.round(2 * hash(seed, u >> 2)), len = Math.round(h * (0.18 + 0.34 * hash(seed, u >> 1, 3)) * (0.55 + 0.45 * v));
    L(x + u, y, 1, Math.max(3, Math.round((top - y) * 0.9) + 4), leaf, t.m); L(x + u, y, 1, 1, pale, t.m);
    if (hash(seed, u, 7) > 0.35) L(x + u, y + 3, 1, len, hash(seed, u, 9) > 0.7 ? pale : leaf, t.m);
  }
}
const mawPal = { body: [0.35, 0.37, 0.54], bandColour: [0.64, 0.69, 0.84], skyBand: [0.72, 0.02, 0.5, 0.7], veil: true };
Object.assign(RECIPES, {
  // Rib Walk: through the breach under the ribs, a great double aqueduct broken at one bay, its fall.
  "rib-walk": {
    ...mawPal, key: 208, pool: [0.36, 0.42, 0.56],
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 38, -40], [386, 46, -80], [470, 36, -30]]),
      L => { const { t } = L; towerCity(L.L, t, 9211, [[288, 19, 110, 1], [330, 23, 60], [372, 17, 120, 1], [430, 25, 84, 1], [478, 17, 132], [520, 21, 96, 1]]); mist(L.L, 0, 1100, 222); },
      L => {
        const { t } = L;
        aqueduct(L.L, 268, 420, 118, 360, t, 9221, { bay: 38, pier: 8, tiers: 2, spouts: [402], ends: [true, false] }); aqueduct(L.L, 470, 640, 118, 360, t, 9222, { bay: 38, pier: 8, tiers: 2, spouts: [], ends: [false, true] });
        roots(L.L, 280, 414, 122, 40, t, 9223); roots(L.L, 474, 560, 122, 52, t, 9224); tree(L.L, 492, 116, 44, t, 9225);
        mist(L.L, 0, 1100, 238);
      },
      L => { const { t } = L; bluff(L.L, [[260, 300], [330, 262], [384, 250], [420, 262], [452, 290]], t, 9231); chapel(L.L, 352, 31, 256, 50, t, 9232); bluff(L.L, [[500, 292], [540, 268], [600, 258], [700, 264], [1000, 280]], t, 9233); weeper(L.L, 556, 266, 62, t, 9234); riverBed(L.L, 0, 1100, 286, t); mist(L.L, 0, 1100, 300); },
    ],
    hang: [],
    water: [{ depth: 2, falls: [[397, 124, 280, 12, 262]] }, { depth: 3, river: [0, 1100, 286] }],
  },
  // Cistern Steps: the shaft's open side, two broken bridges one under another, a long fall past them.
  "cistern-steps": {
    ...mawPal, key: 60,
    depths: [
      L => ghostSpires(L.L, L.t, [[300, 40, -90], [392, 36, -40]]),
      L => { const { t } = L; facade(L.L, { cx: 352, w: 47, wallTop: 104, base: 330, towerTop: -20 }, t, 9241); towerCity(L.L, t, 9242, [[268, 17, 96, 1], [420, 19, 76, 1]]); mist(L.L, 0, 800, 232); },
      L => {
        const { t } = L;
        aqueduct(L.L, 240, 330, 84, 360, t, 9251, { bay: 34, pier: 7, tiers: 1, spouts: [318], ends: [true, false] }); aqueduct(L.L, 372, 470, 146, 360, t, 9252, { bay: 34, pier: 7, tiers: 1, rail: true, spouts: [], ends: [false, true] });
        roots(L.L, 244, 326, 88, 60, t, 9253); roots(L.L, 376, 440, 150, 40, t, 9254); mist(L.L, 0, 800, 252);
      },
      L => { const { t } = L; bluff(L.L, [[180, 288], [250, 272], [300, 262], [340, 276], [400, 288], [480, 280]], t, 9261); snag(L.L, 292, 270, 62, t, 9262, 1); mist(L.L, 0, 800, 300); },
    ],
    hang: [], water: [{ depth: 2, falls: [[313, 90, 286, 11, 262]] }],
  },
  "cistern-steps-foot": {
    ...mawPal, key: 110,
    depths: [
      L => ghostSpires(L.L, L.t, [[510, 38, -70], [590, 34, -20]]),
      L => { const { t } = L; towerCity(L.L, t, 9271, [[492, 19, 70, 1], [530, 25, 30], [574, 17, 84, 1], [606, 21, 52, 1]]); mist(L.L, 0, 800, 150); },
      L => {
        const { t } = L;
        aqueduct(L.L, 440, 640, 78, 300, t, 9281, { bay: 40, pier: 8, tiers: 1, rail: true, spouts: [468, 556], gap: [476, 506], ends: [true, true] });
        roots(L.L, 508, 630, 82, 40, t, 9282); mist(L.L, 0, 800, 140);
      },
      L => { const { t } = L; bluff(L.L, [[440, 150], [500, 138], [560, 146], [620, 126], [700, 118]], t, 9291); weeper(L.L, 608, 131, 54, t, 9292); mist(L.L, 0, 800, 156); },
    ],
    hang: [], water: [{ depth: 2, falls: [[464, 84, 156, 8, 142], [551, 84, 156, 10, 142]] }],
  },
  "low-channel": {
    ...mawPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[322, 26, 120], [352, 20, 150]]),
      L => { const { t } = L; towerCity(L.L, t, 9301, [[314, 13, 214, 1], [340, 11, 224]]); mist(L.L, 0, 700, 262); },
      L => { const { t } = L; aqueduct(L.L, 280, 390, 236, 360, t, 9305, { bay: 30, pier: 6, tiers: 1, spouts: [334], ends: [true, true] }); mist(L.L, 0, 700, 270); },
      L => { mist(L.L, 0, 700, 280); },
    ],
    hang: [], water: [{ depth: 2, falls: [[330, 242, 290, 7, 272]] }],
  },
  // The Offering Table: past the breach, a cliff church hung with roots, and the widest fall in the wing.
  "offering-table": {
    ...mawPal, key: 300, pool: [0.36, 0.42, 0.56],
    depths: [
      L => ghostSpires(L.L, L.t, [[540, 40, -70], [612, 34, -20], [470, 32, -40]]),
      L => { const { t } = L; facade(L.L, { cx: 552, w: 51, wallTop: 92, base: 300, towerTop: -40 }, t, 9311); towerCity(L.L, t, 9312, [[352, 21, 64, 1], [418, 17, 96, 1], [486, 17, 90, 1], [612, 21, 70, 1], [642, 15, 110]]); mist(L.L, 0, 960, 200); },
      L => {
        const { t } = L;
        aqueduct(L.L, 326, 436, 92, 300, t, 9325, { bay: 36, pier: 8, tiers: 1, spouts: [398], ends: [true, true] }); roots(L.L, 332, 430, 96, 34, t, 9326);
        cliff(L.L, 1, [[54, 620], [70, 600], [96, 586], [124, 574], [168, 566]], t, 9321, { rootLen: 40 }); bluff(L.L, [[380, 180], [440, 172], [486, 186], [520, 204], [544, 240]], t, 9322); chapel(L.L, 452, 27, 178, 46, t, 9323); tree(L.L, 500, 188, 48, t, 9324);
        mist(L.L, 0, 960, 212);
      },
      L => { const { t } = L; bluff(L.L, [[300, 236], [420, 226], [520, 232], [640, 222], [900, 232]], t, 9331); mist(L.L, 0, 960, 236); },
    ],
    hang: [], water: [{ depth: 2, falls: [[393, 98, 236, 12, 216], [596, 74, 236, 15, 216]] }],
  },
  // The Gullet-Vault: down the throat of ribs, a dead street of arches going away under the haze.
  "gullet-vault": {
    ...mawPal, key: 0,
    depths: [
      L => ghostSpires(L.L, L.t, [[340, 34, -20], [418, 40, -80]]),
      L => { const { t } = L; towerCity(L.L, t, 9341, [[316, 21, 96, 1], [356, 17, 128], [398, 25, 70, 1], [440, 17, 118]]); mist(L.L, 0, 700, 214); },
      L => { const { t } = L; aqueduct(L.L, 280, 470, 168, 360, t, 9351, { bay: 42, pier: 8, tiers: 1, rail: true, spouts: [418], ends: [true, true] }); roots(L.L, 286, 466, 172, 44, t, 9352); mist(L.L, 0, 700, 240); },
      L => { const { t } = L; bluff(L.L, [[280, 286], [330, 268], [370, 282], [420, 290], [470, 276]], t, 9361); snag(L.L, 330, 272, 66, t, 9362, -1); mist(L.L, 0, 700, 286); },
    ],
    hang: [], water: [{ depth: 2, falls: [[413, 174, 292, 11, 262]] }],
  },
});

// ---- Beyond the Great Door (Milestone 5.4) ----------------------------------------------------------
// The drowned city under the Door: lavender haze, taller and emptier than the Maw's, aqueducts stepping down into
// open water (refs/locked/door-passage.png, door-gate-hall.png).
const beyondPal = { body: [0.37, 0.36, 0.56], bandColour: [0.68, 0.67, 0.88], skyBand: [0.72, 0.02, 0.5, 0.72], veil: true };
Object.assign(RECIPES, {
  "door-passage": {
    ...beyondPal, key: 80, pool: [0.40, 0.42, 0.60],
    depths: [
      L => ghostSpires(L.L, L.t, [[210, 38, -30], [300, 48, -90], [392, 34, 10], [470, 46, -60], [600, 40, -40]]),
      L => { const { t } = L; facade(L.L, { cx: 452, w: 61, wallTop: 96, base: 310, towerTop: -50 }, t, 9401); towerCity(L.L, t, 9402, [[206, 19, 96, 1], [246, 23, 60], [292, 17, 118, 1], [352, 21, 84, 1], [540, 19, 96], [590, 25, 60, 1], [640, 17, 120]]); mist(L.L, 0, 1000, 216); },
      L => {
        const { t } = L;
        aqueduct(L.L, 180, 420, 128, 360, t, 9411, { bay: 42, pier: 8, tiers: 1, rail: true, spouts: [262], ends: [true, false] });
        aqueduct(L.L, 470, 720, 152, 360, t, 9412, { bay: 46, pier: 9, tiers: 1, spouts: [592], ends: [false, true] });
        roots(L.L, 186, 414, 132, 50, t, 9413); roots(L.L, 474, 700, 156, 44, t, 9414); tree(L.L, 500, 150, 46, t, 9415);
        mist(L.L, 0, 1000, 236);
      },
      L => { const { t } = L; bluff(L.L, [[180, 236], [250, 222], [320, 246], [372, 262]], t, 9421); snag(L.L, 262, 224, 70, t, 9422, 1); bluff(L.L, [[520, 262], [570, 246], [640, 232], [760, 226], [980, 240]], t, 9423); weeper(L.L, 634, 234, 60, t, 9424); riverBed(L.L, 0, 1000, 254, t); mist(L.L, 0, 1000, 268); },
    ],
    hang: [], water: [{ depth: 2, falls: [[257, 134, 256, 11, 238], [587, 158, 256, 13, 238]] }, { depth: 3, river: [0, 1000, 254] }],
  },
  "gate-hall": {
    ...beyondPal, key: 0, pool: [0.40, 0.42, 0.60],
    depths: [
      L => ghostSpires(L.L, L.t, [[186, 36, -20], [262, 42, -80], [360, 38, -50], [440, 44, -100]]),
      L => { const { t } = L; towerCity(L.L, t, 9431, [[190, 21, 110, 1], [236, 17, 140], [292, 27, 58], [338, 19, 112, 1], [380, 23, 82, 1], [438, 21, 96], [474, 17, 130, 1]]); mist(L.L, 0, 700, 214); },
      L => {
        const { t } = L;
        aqueduct(L.L, 160, 500, 160, 360, t, 9441, { bay: 44, pier: 9, tiers: 1, rail: true, spouts: [214, 442], gap: [312, 356], ends: [true, true] });
        roots(L.L, 166, 308, 164, 46, t, 9442); roots(L.L, 360, 494, 164, 52, t, 9443); mist(L.L, 0, 700, 240);
      },
      L => { const { t } = L; bluff(L.L, [[160, 268], [220, 252], [270, 270], [300, 286]], t, 9451); chapel(L.L, 204, 25, 260, 44, t, 9452); bluff(L.L, [[360, 284], [410, 262], [470, 250], [560, 262]], t, 9453); snag(L.L, 424, 262, 62, t, 9454, -1); riverBed(L.L, 0, 700, 276, t); mist(L.L, 0, 700, 290); },
    ],
    hang: [], water: [{ depth: 2, falls: [[209, 166, 280, 10, 262], [437, 166, 280, 12, 262]] }, { depth: 3, river: [0, 700, 276] }],
  },
});

// Paint the room's backdrop: each depth from its cache, then its animated water, with the chains
// after the aqueduct depth.
export function paintBackdrop(at, room, tick) {
  const recipe = RECIPES[room.id];
  if (!recipe) return;
  const base = recipe.body ?? (room.id === "undercroft" ? [0.22, 0.25, 0.36] : BODY);
  const feet = FEET.get(room.id) ?? [];
  FEET.set(room.id, feet);
  paintValleySky(at, room, tick);
  recipe.depths.forEach((build, i) => {
    if (i === 0 && ROOFS[room.id]) return; // the hub's halls look on the valley's own walls instead
    const d = i === 0 && room.id in FINALE ? FINALE[room.id] : DEPTH[i];
    const t = tone(mul(base, d.k), d.z, d.f, { near: i === 3, water: i === 3 && recipe.pool ? recipe.pool : null });
    const L = tagged(at(d.f), i);
    cacheLayer(L, room, `descent${i}`, L => {
      mistSink = [];
      build({ L: shaded(L, t, i), t });
      feet[i] = mistSink[0];
      mistSink = null;
    }, d.f);
    const x0 = viewLeft(d.f) - 20, x1 = x0 + 680;
    for (const w of recipe.water.filter(w => w.depth === i)) {
      for (const [k, [x, top, bottom, width, soft]] of (w.falls ?? []).entries()) {
        if (x + width < x0 || x > x1) continue;
        if (recipe.veil) veilFall(L, x, top, bottom, width, tick, Math.max(0.5, t.z - 0.16), room.width + k * 7 + i, soft);
        else if (w.slag) waterfall(L, x, top, bottom, width, tick, Math.max(0.5, t.z - 0.12), room.width + k * 7 + i, 0.5, SLAG);
        else waterfall(L, x, top, bottom, width, tick, Math.max(0.5, t.z - 0.16), room.width + k * 7 + i, 0.3, undefined, soft);
      }
      if (w.river) river(L, w.river[0], w.river[1], w.river[2], tick, w.slag ? { ...t, water: SLAG.foam } : t, room.width + i, w.river[3]);
    }
    if (i === 2) {
      const M = tagged(at(d.f), i);
      cacheLayer(M, room, "hangings", M => hangings(shaded(M, t, i), t, recipe.hang ?? []), d.f);
    }
  });
}

// The lighting record's fog bands for a room at camera x: one per depth, its line at the depth's
// mist line (the far spires sit 36 px above the massif's; a near depth without one at 330), plus
// the heavy cloud in the open sky.
export function backdropBands(id, camX = 0) {
  const recipe = RECIPES[id];
  if (!recipe) return {};
  const feet = FEET.get(id) ?? [], under = id === "undercroft" || recipe.under;
  const bands = DEPTH.map((d, i) => {
    const line = feet[i] ?? (i === 0 ? (feet[1] ?? 240) - 36 : 330), [h, a, c, wscale, body] = BAND[i];
    return { a: [line, h, d.f, a], b: [c, wscale, i + 1 + recipe.depths.length * 0.13, body] };
  });
  return {
    bands, camX,
    bandColour: recipe.bandColour ?? (under ? [0.26, 0.31, 0.40] : [0.50, 0.49, 0.69]),
    sky: recipe.skyBand ?? (under ? [0.5, 0.02, 0.6, 0.6] : [0.8, 0.02, 0.5, 0.72]),
  };
}

// The great window's screen rect at camera x (massif depth f 0.1), for the cut-off check.
export function greatWindowRect(id, camX = 0) {
  const w = RECIPES[id]?.window;
  return w && { x: w.x - camX * DEPTH[1].f - 3, y: w.y - 3, w: w.w + 6, h: w.h + 7 };
}

// Every fall's screen rect at camera x, and the room's key camera, for the visibility check.
export function fallRects(id, camX = RECIPES[id]?.key ?? 0) {
  const recipe = RECIPES[id];
  if (!recipe) return [];
  return recipe.water.flatMap(w => (w.falls ?? []).map(([x, top, bottom, width]) => ({ x: x - camX * DEPTH[w.depth].f, y: top, w: width, h: bottom - top, camX })));
}
export const backdropKey = id => RECIPES[id]?.key ?? 0;

export const BACKDROP_ROOMS = Object.keys(RECIPES);
