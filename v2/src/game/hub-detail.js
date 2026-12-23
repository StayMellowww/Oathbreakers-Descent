// Detail pass for the lit hub rooms, toward the density of the cathedral anchor (main-ref/):
// frosted moss hanging from every ledge underside, cracked and chipped masonry, rubble in the
// inner corners, cobwebs under overhangs, pale crystal flora clumps, stained glass with tracery,
// candle clusters, drifting dust motes, ceiling stalactites, a layered far skyline and near-black
// foreground foliage. Most of it is derived from the room's collision grid, so it stays aligned
// with the walkable geometry and needs no per-room authoring. Everything is deterministic (hash)
// and animates only on the simulation tick.
import { archSpans, candle, hash, spire, STONE, FLORA } from "./materials.js";

const MOSS = [0.46, 0.41, 0.58], MOSS_DARK = [0.30, 0.26, 0.40], MOSS_PALE = [0.62, 0.58, 0.76];
const IVY_DARK = [0.14, 0.12, 0.20], MASS = [0.075, 0.068, 0.115], MASS_RIM = [0.26, 0.22, 0.34];
const FROST = [0.82, 0.80, 0.96], FROST_DIM = [0.52, 0.50, 0.68];
const WEB = [0.60, 0.58, 0.74], FRAME = [0.035, 0.035, 0.06], CRACK = [0.07, 0.065, 0.12];
const CRYSTAL = [0.80, 0.84, 0.98];

// Collision grid helpers.
function grid(room) {
  if (room.detailGrid) return room.detailGrid;
  const cols = room.width / 8, rows = room.height / 8;
  const solid = (c, r) => c < 0 || c >= cols || r < 0 ? true : r >= rows ? true : room.map.cells.has(c + "," + r);
  return (room.detailGrid = { cols, rows, solid });
}

// Static detail is recorded once (world space) into 64 px buckets and replayed per frame for the
// buckets in view only, so per-pixel work costs nothing off screen and nothing to regenerate.
let viewX0 = -Infinity, viewX1 = Infinity;
export function setDetailView(camX) { viewX0 = camX; viewX1 = camX + 640; waterList = []; }

// Reflective water painted this frame, in world px: [x0, x1, surface line, strength]. The renderer
// mirrors the lit frame into these regions (see reflectWater in renderer.js).
let waterList = [];
export function addWater(x0, x1, line, strength = 0.55) { waterList.push([x0, x1, line, strength]); }
export function waterFor(camX) {
  // The renderer takes 4 regions; the camera never moves vertically, so lines are screen rows.
  if (waterList.length > 4 && !waterFor.warned) { waterFor.warned = true; console.warn(`${waterList.length} water regions; the renderer keeps 4`); }
  return waterList.map(([a, b, l, k]) => [a - camX, b - camX, l, k]).filter(w => w[1] > 0 && w[0] < 640);
}
const BUCKET = 64, caches = new WeakMap(), shared = new Map(), ordered = new Map();
function record(build) {
  const buckets = new Map(), wide = [], items = [];
  let last = null, lastKey = "";
  // Merge each rect into the previous one when they share colour and material and abut.
  build((x, y, w, h, c, m) => {
    if (w <= 0 || h <= 0) return;
    const key = c.join() + JSON.stringify(m ?? 0);
    if (last && key === lastKey) {
      if (y === last[1] && h === last[3] && x === last[0] + last[2]) { last[2] += w; return; }
      if (x === last[0] && w === last[2] && y === last[1] + last[3]) { last[3] += h; return; }
    }
    items.push((last = [x, y, w, h, c, m]));
    lastKey = key;
  });
  for (const [x, y, w, h, c, m] of items) {
    const b = Math.floor(x / BUCKET);
    if (Math.floor((x + w - 1) / BUCKET) !== b) wide.push([x, y, w, h, c, m]);
    else (buckets.get(b) ?? buckets.set(b, []).get(b)).push([x, y, w, h, c, m]);
  }
  return { buckets, wide, items };
}
function replay(rect, store, { buckets, wide }, scale = 1) {
  const x0 = viewX0 * scale, x1 = viewX1 + viewX0 * (scale - 1);
  for (const q of wide) if (q[0] < x1 && q[0] + q[2] > x0) rect(q[0], q[1], q[2], q[3], q[4], q[5]);
  for (let b = Math.floor(x0 / BUCKET); b <= Math.floor(x1 / BUCKET); b++) {
    const list = buckets.get(b);
    if (list) for (const q of list) rect(q[0], q[1], q[2], q[3], q[4], q[5]);
  }
}
function cached(rect, room, key, build, scale = 1) {
  let store = caches.get(room);
  if (!store) caches.set(room, (store = new Map()));
  if (!store.has(key)) store.set(key, record(build));
  replay(rect, store, store.get(key), scale);
}
// Exported for the backdrop: cache a layer per room (scale = the layer's parallax factor).
export const cacheLayer = (rect, room, key, build, scale = 1) => cached(rect, room, key, build, scale);
export const viewLeft = (scale = 1) => viewX0 * scale;
export const cacheShared = (rect, key, build) => cachedShared(rect, key, build);
// As cacheShared, but replayed strictly in the order it was drawn, for work that paints over itself.
export function cacheOrdered(rect, key, build) {
  if (!ordered.has(key)) {
    const { items } = record(build);
    ordered.set(key, items);
  }
  for (const q of ordered.get(key)) if (q[0] < viewX1 && q[0] + q[2] > viewX0) rect(q[0], q[1], q[2], q[3], q[4], q[5]);
}
function cachedShared(rect, key, build) {
  if (!shared.has(key)) shared.set(key, record(build));
  replay(rect, shared, shared.get(key));
}

// Frosted moss hanging from every exposed solid underside: a lumpy pale band that hangs over the
// lip, then clumped mauve drips tapering from a 2-3 px root to a 1 px tail, most tipped with a
// frost bead, as on the anchor's ledges. Decks over water and arcades (y >= 296) keep only short
// drips so the arch openings below stay clear.
import { ROOFS } from "./valley-sky.js";
export function hangingMoss(rect, room) {
  cached(rect, room, "moss", rect => drawHangingMoss(rect, room));
}
function drawHangingMoss(rect, room) {
  const { cols, rows, solid } = grid(room);
  const m = { z: 0.205, ny: 0.3 }, pale = { z: 0.205, ny: 0.5, e: 0.04 };
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
    if (!solid(c, r) || solid(c, r + 1)) continue;
    const y = (r + 1) * 8, low = y >= 296;
    if (ROOFS[room.id] && y <= ROOFS[room.id].depth) continue; // the roof has its own growth
    // A low way kept clear of drips: [x0, x1, underside].
    if (room.dripless?.some(([a, b, under]) => y === under && c * 8 >= a && c * 8 < b)) continue;
    // Over water the fringe breaks into clumps with gaps, so it never reads as a uniform comb.
    if (low && hash(c >> 2, r, 41) < 0.4) continue;
    // The Ring deck meets its arcade flush: no fringe hangs into the arch heads.
    if (low && room.id === "ring") continue;
    // No fringe over the Great Door's facade: the archivolt and medallions stand clear of the vault.
    if (room.greatDoor && Math.abs(c * 8 + 4 - room.greatDoor.x) < 120 && r < 4) continue;
    const open = !low && !solid(c, r + 2) && !solid(c, r + 3);
    rect(c * 8, y, 8, 1, MOSS_PALE, pale);
    const bump = Math.floor(hash(c, r, 38) * 5);
    rect(c * 8 + bump, y + 1, 2 + Math.floor(hash(c, r, 37) * 3), 1, MOSS_PALE, pale);
    if (!low && hash(c, r, 39) > 0.4) rect(c * 8 + Math.floor(hash(c, r, 36) * 4), y + 2, 3, 1, MOSS, m);
    for (let k = 0; k < 2; k++) {
      const v = hash(c, r, k + 40);
      if (v < 0.25) continue;
      const x = c * 8 + Math.floor(hash(c, r, k + 50) * 6);
      const len = low ? 2 + Math.floor(v * 3) : Math.floor(3 + v * v * (open ? 22 : 6));
      const sway = len > 12 && hash(c, k, 41) > 0.5 ? 1 : 0;
      const root = 2 + (v > 0.7 ? 1 : 0);
      const a = Math.ceil(len * 0.3), b = Math.ceil(len * 0.5), d = Math.ceil(len * 0.65);
      rect(x, y, root, a, MOSS, m);
      rect(x, y + a, 2, b - a, MOSS, m);
      rect(x, y + b, 2, d - b, MOSS_DARK, m);
      rect(x + sway, y + d, 1, len - d, MOSS_DARK, m);
      if (low) continue;
      if (v > 0.3) rect(x + sway, y + len, 1, 1, FROST, { z: 0.205, e: 0.22 });
      if (v > 0.75) rect(x, y + a, 1, 1, FROST, { z: 0.205, e: 0.12 });
    }
  }
}

// A frosted crust on every walkable lip: an uneven pale line with bumps and sparkles.
export function frostCrust(rect, room, lips, tick) {
  cached(rect, room, "frost", rect => {
    for (const [i, lip] of lips.entries()) {
      for (let x = lip.x; x < lip.x + lip.w; x++) {
        const v = hash(x, i, 700);
        if (v < 0.35) continue;
        rect(x, lip.y - (v > 0.88 ? 2 : 1), 1, v > 0.88 ? 2 : 1, v > 0.7 ? FROST : FROST_DIM, { z: 0.206, ny: -0.9, e: 0.05 });
      }
    }
  });
  for (const [i, lip] of lips.entries()) {
    if (lip.x > viewX1 || lip.x + lip.w < viewX0) continue;
    for (let x = lip.x; x < lip.x + lip.w; x++) {
      if (hash(x, i, 700) > 0.985 && hash(x, Math.floor(tick / 50)) > 0.6) rect(x, lip.y - 3, 1, 1, [1, 1, 1], { z: 0.206, e: 0.8 });
    }
  }
}

// Moss trailing down the exposed side faces just under each walkable lip.
export function faceMoss(rect, room) {
  cached(rect, room, "face", rect => draw_faceMoss(rect, room));
}
function draw_faceMoss(rect, room) {
  const { cols, rows, solid } = grid(room);
  const m = { z: 0.205 };
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!solid(c, r) || solid(c, r - 1)) continue; // a top cell with open air above
    for (const side of [-1, 1]) {
      if (solid(c + side, r)) continue;
      const len = 4 + Math.floor(hash(c, r, side + 70) * 18);
      const x = side < 0 ? c * 8 : c * 8 + 7;
      for (let j = 0; j < len; j++) {
        if (hash(c, r, j + side * 31) < 0.25) continue;
        rect(x + (j > len * 0.6 && hash(c, j) > 0.5 ? -side : 0), r * 8 + 3 + j, 1, 1, j < 3 ? MOSS : MOSS_DARK, m);
      }
      if (hash(c, r, side + 90) > 0.5) rect(x, r * 8 + 3 + len, 1, 1, FROST, { z: 0.205, e: 0.15 });
    }
  }
}

// Cracks in large masonry blocks and chipped corners where a lip ends.
export function cracksAndChips(rect, room) {
  cached(rect, room, "cracks", rect => draw_cracksAndChips(rect, room));
}
function draw_cracksAndChips(rect, room) {
  const { solid } = grid(room);
  const m = { z: 0.199, o: 1 };
  for (const [i, t] of room.drawSolids.entries()) {
    if (t.w < 24 || t.y + t.h <= (ROOFS[room.id]?.depth ?? 0)) continue;
    const n = Math.floor(t.w / 48) + (hash(i, 3) > 0.5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      let x = t.x + 4 + Math.floor(hash(i, k, 5) * (t.w - 8)), y = t.y + 4 + Math.floor(hash(i, k, 6) * 3);
      const steps = 4 + Math.floor(hash(i, k, 7) * 10);
      for (let s = 0; s < steps && y < t.y + t.h; s++) {
        rect(x, y, 1, 1, CRACK, m);
        y += 1;
        x += hash(i, k, s) < 0.33 ? -1 : hash(i, k, s) > 0.66 ? 1 : 0;
      }
    }
  }
  // Chipped lip corners: a stepped notch at each exposed lip end.
  for (const t of room.drawSolids) {
    const c0 = t.x / 8, c1 = (t.x + t.w) / 8 - 1, r = t.y / 8;
    if (solid(c0, r - 1)) continue;
    for (const [c, side] of [[c0, -1], [c1, 1]]) {
      if (solid(c + side, r)) continue;
      if (hash(c, r, 99) < 0.45) continue;
      const x = side < 0 ? c * 8 : c * 8 + 6;
      rect(x, r * 8, 2, 1, CRACK, m);
      rect(side < 0 ? x : x + 1, r * 8 + 1, 1, 2, CRACK, m);
    }
  }
}

// Rubble heaped where a floor meets a rising wall face.
export function rubble(rect, room) {
  cached(rect, room, "rubble", rect => draw_rubble(rect, room));
}
function draw_rubble(rect, room) {
  const { cols, rows, solid } = grid(room);
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!solid(c, r) || solid(c, r - 1)) continue;
    for (const side of [-1, 1]) {
      if (!solid(c + side, r - 1) || !solid(c + side, r - 2)) continue; // a wall face beside this floor cell
      if (room.doors.some(d => Math.abs(d.x - (c * 8 + 4)) < 16 && d.feet === r * 8)) continue;
      const base = r * 8, edge = side < 0 ? c * 8 : c * 8 + 8;
      for (let k = 0; k < 7; k++) {
        const w = 1 + Math.floor(hash(c, r, k + 11) * 3), h = 1 + Math.floor(hash(c, r, k + 12) * 2);
        const off = Math.floor(hash(c, r, k + 13) * 10);
        const x = side < 0 ? edge + off : edge - off - w;
        const y = base - h - (off < 4 && k % 2 ? 2 : 0);
        rect(x, y, w, h, k % 3 ? STONE.base : STONE.light, { z: 0.198, ny: -0.5 });
        rect(x, y, w, 1, STONE.lipShade, { z: 0.198, ny: -0.8 });
      }
    }
  }
}

// Cobwebs in the upper corners under overhangs.
export function cobwebs(rect, room) {
  cached(rect, room, "webs", rect => draw_cobwebs(rect, room));
}
function draw_cobwebs(rect, room) {
  const { cols, rows, solid } = grid(room);
  const m = { z: 0.207 };
  for (let r = 1; r < rows - 1; r++) for (let c = 1; c < cols - 1; c++) {
    if (solid(c, r) || !solid(c, r - 1)) continue;
    for (const side of [-1, 1]) {
      if (!solid(c + side, r) || hash(c, r, side + 150) < 0.4) continue;
      const cx = side < 0 ? c * 8 : c * 8 + 8, cy = r * 8, size = 8 + Math.floor(hash(c, r, 151) * 8);
      for (let a = 0; a < 4; a++) {
        const t = (a + 0.5) / 4 * Math.PI / 2;
        for (let d = 1; d < size; d += 1) {
          if (hash(a, d, c) < 0.35) continue;
          rect(Math.round(cx - side * Math.cos(t) * d), Math.round(cy + Math.sin(t) * d), 1, 1, WEB, m);
        }
      }
      for (const ring of [size * 0.45, size * 0.8]) {
        for (let k = 0; k < 6; k++) {
          const t = k / 5 * Math.PI / 2;
          rect(Math.round(cx - side * Math.cos(t) * ring), Math.round(cy + Math.sin(t) * ring), 1, 1, WEB, m);
        }
      }
    }
  }
}

// Crystal flora: a few tall branching clumps of glowing white-blue crystal, bunched at ledge ends
// as in the anchor (3-5 per room, at least 120 px apart, clear of doors, stations and arches).
const CRYSTAL_GLOW = [0.62, 0.78, 1.0], CRYSTAL_COOL = [0.60, 0.72, 0.96];
function crystalSpots(room, lips) {
  if (room.crystalSpots) return room.crystalSpots;
  const clear = [...room.doors.map(d => [d.x, 64]), ...room.npcs.map(n => [n.x, 48]), ...room.arches.map(a => [a.x, 48]), ...(room.keepClear ?? [])];
  const cands = [];
  for (const [i, lip] of lips.entries()) {
    if (lip.w < 24 || lip.y < 24) continue;
    for (const side of [-1, 1]) {
      const x = side < 0 ? lip.x + 5 + Math.floor(hash(i, 231) * 6) : lip.x + lip.w - 5 - Math.floor(hash(i, 232) * 6);
      if (clear.some(([cx, d]) => Math.abs(cx - x) < d)) continue;
      cands.push({ x, y: lip.y, s: hash(i, side, 230, room.width), seed: i * 2 + (side > 0 ? 1 : 0) });
    }
  }
  cands.sort((a, b) => b.s - a.s);
  const spots = [];
  for (const c of cands) {
    if (spots.length >= 5) break;
    if (spots.every(p => Math.abs(p.x - c.x) >= 120)) spots.push(c);
  }
  return (room.crystalSpots = spots);
}
export function crystalClumps(rect, room, lips, tick) {
  const spots = crystalSpots(room, lips);
  cached(rect, room, "crystal", rect => { for (const p of spots) crystalClump(rect, p.x, p.y, p.seed); });
  for (const p of spots) {
    if (p.x < viewX0 - 20 || p.x > viewX1 + 20) continue;
    const t = Math.floor(tick / 36);
    for (let k = 0; k < 3; k++) {
      if (hash(p.seed, k, t) < 0.7) continue;
      rect(p.x - 6 + Math.floor(hash(p.seed, k, 9) * 12), p.y - 8 - Math.floor(hash(p.seed, k, 10) * 12), 1, 1, CRYSTAL_GLOW, { z: 0.208, e: 0.6 });
    }
  }
}
export function crystalClump(rect, x, feet, seed) {
  const m = { z: 0.209 };
  // A mound of pale broken stone at the root.
  rect(x - 4, feet - 2, 9, 2, STONE.light, { z: 0.209, ny: -0.6 });
  rect(x - 2, feet - 3, 5, 1, STONE.light, { z: 0.209, ny: -0.8 });
  const branches = 3 + Math.floor(hash(seed, 240) * 3);
  for (let b = 0; b < branches; b++) {
    const dir = b - (branches - 1) / 2, H = 9 + Math.floor(hash(seed, b, 241) * 11) - Math.abs(dir) * 2;
    let px = x + Math.round(dir);
    for (let j = 0; j < H; j++) {
      if (j > 2 && hash(seed, b, j) < Math.abs(dir) * 0.3) px += Math.sign(dir);
      rect(px, feet - 3 - j, 1, 1, FLORA.stem, m);
      if (j > 3 && j < H - 3 && hash(seed, b, j + 50) > 0.8) {
        const side = hash(seed, b, j + 60) > 0.5 ? 1 : -1;
        rect(px + side, feet - 4 - j, 1, 1, FLORA.stem, m);
        rect(px + side * 2, feet - 5 - j, 1, 1, CRYSTAL, { z: 0.209, e: 0.5 });
      }
    }
    // Crystal tip: a 2 px wide shard, 3-4 px tall, bright core.
    const top = feet - 3 - H;
    rect(px, top - 3, 2, 3, CRYSTAL_COOL, { z: 0.208, e: 0.32 });
    rect(px, top - 4, 1, 1, CRYSTAL_GLOW, { z: 0.208, e: 0.55 });
  }
}

// Stained glass inside a pointed opening, read as light through tracery: one tint family with
// soft pane-to-pane variation, a fine low-contrast quarry, and dark stone tracery on top (a centre
// mullion, transoms and a cusped roundel in the head). Brighter toward the sill like lit glass.
// Age has broken it: two or three star-shaped holes (seeded by the window) show the haze behind,
// with a few pale shard glints on their lower edges, cracks running out along the quarry
// diagonals and a came of lead left hanging across some of them.
export function stainedGlass(rect, spec) {
  if (spec.x > viewX1 || spec.x + spec.w < viewX0) return;
  cachedShared(rect, JSON.stringify(spec), rect => drawGlass(rect, spec));
}
function drawGlass(rect, { x, y, w, h, tint = "warm", e = 0.22 }) {
  const tints = {
    warm: [[0.92, 0.60, 0.30], [0.74, 0.30, 0.22], [0.96, 0.78, 0.44]],
    cool: [[0.50, 0.56, 0.88], [0.62, 0.42, 0.76], [0.72, 0.76, 0.96]],
    rose: [[0.78, 0.44, 0.50], [0.56, 0.36, 0.72], [0.80, 0.56, 0.42]],
  }[tint];
  const TRACERY = [0.05, 0.045, 0.07], dark = { z: 0.415 };
  const outer = archSpans(w, h);
  // Two pointed lancets under a rose: frame 1 px, centre mullion 2 px.
  const lw = Math.floor((w - 4) / 2), lx = [1, w - 1 - lw], spring = Math.round(w * 0.62);
  const inner = archSpans(lw, h - spring - 1);
  const rc = [w / 2 - 0.5, Math.round(w * 0.34)], rr = Math.max(3, w * 0.21);
  const seed = x * 7 + y * 13 + w, SHARD = [0.80, 0.82, 0.96];
  // At most one break per light, at varied heights, so they never stack along the mullion.
  const breaks = lx.filter((_, k) => k === 0 || hash(seed, 90) > 0.3).map((l, k) => ({
    x: l + lw * (0.3 + 0.4 * hash(seed, k, 91)), y: h * (0.4 + 0.5 * hash(seed, k, 92)), r: w * (0.16 + 0.1 * hash(seed, k, 93)), k,
  }));
  // Each break is a star polygon: seven shard tips at uneven radii with notches between, edges
  // straight from tip to notch, so the hole reads as glass knocked out rather than a blob.
  const radius = (b, a) => {
    const n = 14, f = ((a + Math.PI) / (Math.PI * 2)) * n, k = Math.floor(f) % n, u = f - Math.floor(f);
    const at = q => q % 2 ? b.r * 0.35 : b.r * (0.6 + 0.4 * hash(seed, b.k, q));
    return at(k) + (at((k + 1) % n) - at(k)) * u;
  };
  const broken = (i, j) => breaks.some(b => Math.hypot(i - b.x, j - b.y) < radius(b, Math.atan2(j - b.y, i - b.x)));
  // Cracks running out from each break along the quarry diagonals.
  const cracked = (i, j) => breaks.some(b => {
    const di = i - b.x, dj = j - b.y, d = Math.hypot(di, dj);
    if (d < b.r * 0.5 || d > b.r * 1.9) return false;
    return (Math.abs(Math.round(di) - Math.round(dj)) === 0 && hash(seed, b.k, Math.sign(di) + 5) > 0.4)
      || (Math.abs(Math.round(di) + Math.round(dj)) === 0 && hash(seed, b.k, Math.sign(di) + 7) > 0.5);
  });
  for (let j = 0; j < h; j++) {
    const span = outer[j];
    if (!span) continue;
    const fall = j / h, lift = (fall > 0.62 ? 1 - (fall - 0.62) * 0.9 : 1) * (0.9 + 0.1 * (1 - fall));
    for (let i = span[0]; i < span[1]; i++) {
      let glass = false, rose = false;
      if (j >= spring) {
        const q = inner[j - spring];
        for (const l of lx) if (q && i >= l + q[0] && i < l + q[1]) glass = true;
      }
      const dx = i - rc[0], dy = j - rc[1], d = Math.hypot(dx, dy);
      if (d < rr - 0.5) { glass = true; rose = true; }
      if (!glass || i === span[0] || i === span[1] - 1) { rect(x + i, y + j, 1, 1, TRACERY, dark); continue; }
      if (broken(i, j)) {
        // A hole: the haze shows through. Its rim is pale shard, and one came may still hang across.
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => !broken(i + di, j + dj))) {
          // The broken edge: dark lead and stone grime, with pale glints where a shard catches light.
          const glint = hash(seed, i, j) > 0.62;
          rect(x + i, y + j, 1, 1, glint ? SHARD : TRACERY, glint ? { z: 0.415, e: e * 0.9 } : dark);
        } else if ((i + j) % 5 === 0 && hash(seed, Math.floor((i + j) / 5), 94) > 0.6) rect(x + i, y + j, 1, 1, TRACERY, dark);
        continue;
      }
      if (cracked(i, j)) { rect(x + i, y + j, 1, 1, TRACERY, dark); continue; }
      let lead, cell;
      if (rose) {
        const t = Math.atan2(dy, dx), petal = Math.abs(Math.sin(t * 2)) * d;
        lead = (d > 1.5 && petal < 0.7) || Math.abs(d - rr * 0.45) < 0.5;
        cell = Math.floor(((t + Math.PI) / (Math.PI / 2))) + (d < rr * 0.45 ? 9 : 0);
      } else {
        const u = i + j, v = i - j;
        lead = u % 5 === 0 || ((v % 5) + 5) % 5 === 0;
        cell = Math.floor(u / 5) * 31 + Math.floor(v / 5);
      }
      const pick = hash(cell, 77, w), hue = rose ? tints[cell % 2 ? 1 : 2] : tints[pick > 0.84 ? 1 : pick > 0.72 ? 2 : 0];
      const k = (lead ? 0.5 : 0.84 + 0.16 * hash(cell, 78)) * lift * (rose ? 0.8 : 1);
      rect(x + i, y + j, 1, 1, hue.map(c => c * k), { z: 0.415, e: e * k });
    }
  }
}

// Candle clusters: a few candles of mixed height around a point, with a wax pool.
export function candleCluster(rect, x, feet, tick, seed = 0, n = 4) {
  rect(x - n * 2, feet - 1, n * 4, 1, [0.80, 0.74, 0.62], { z: 0.221 });
  for (let i = 0; i < n; i++) {
    candle(rect, x - n * 2 + 1 + i * 4 + Math.floor(hash(seed, i) * 2), feet, 2 + Math.floor(hash(seed, i, 1) * 7), tick, seed * 10 + i);
  }
}

// Dust motes drifting through the light, in screen space over a band of the room.
export function motes(rect, x0, x1, y0, y1, tick, count = 36, seed = 0) {
  for (let i = 0; i < count; i++) {
    const speed = 0.04 + hash(i, seed, 1) * 0.08;
    const x = x0 + ((hash(i, seed, 2) * (x1 - x0) + Math.sin(tick * 0.01 + i) * 12 + tick * speed * 0.4) % (x1 - x0));
    const y = y0 + ((hash(i, seed, 3) * (y1 - y0) - tick * speed * 0.25 + (y1 - y0) * 4) % (y1 - y0));
    const twinkle = 0.5 + 0.5 * Math.sin(tick * 0.05 + i * 2.1);
    rect(Math.round(x), Math.round(y), 1, 1, [0.86, 0.84, 1.0], { z: 0.3, e: 0.15 + 0.3 * twinkle });
  }
}

// Falling ash: grey flakes drifting down through the hall and swaying as they fall, most in the
// middle distance and a few large ones in front of the Vessel. Unlit (no emission), unlike the motes.
// Under reduced motion, pass a fixed tick: the flakes hang still.
export function ash(rect, x0, x1, y0, y1, tick, count = 40, seed = 0) {
  const span = x1 - x0, height = y1 - y0;
  for (let i = 0; i < count; i++) {
    const near = hash(i, seed, 11) > 0.85;
    const fall = (near ? 0.32 : 0.16) + hash(i, seed, 12) * 0.14;
    const sway = Math.sin(tick * (0.018 + hash(i, seed, 13) * 0.02) + i * 1.7) * (near ? 9 : 5);
    const x = x0 + (((hash(i, seed, 14) * span + sway + tick * 0.05) % span) + span) % span;
    const y = y0 + (hash(i, seed, 15) * height + tick * fall) % height;
    const tone = near ? [0.30, 0.29, 0.32] : [0.40, 0.38, 0.42];
    const flat = Math.floor(tick * 0.06 + i) % 3 === 0;
    rect(Math.round(x), Math.round(y), near && !flat ? 2 : 1, near && flat ? 2 : 1, tone, { z: near ? 0.12 : 0.32 });
  }
}

// The anchor's dark crown: two or three heavy hanging masses per screen, with long gaps between
// them, each dripping stalactites, frosted moss and sometimes a chain; sparse small teeth between.
export function ceilingMasses(rect, room, seed = 0, base = 0, skip = []) {
  cached(rect, room, "ceiling", rect => drawCeiling(rect, room.width, seed, base, skip));
}
function drawCeiling(rect, width, seed, base, skip) {
  const m = { z: 0.03 };
  // The ceiling's underside is one solid band down to the masses, so no lit masonry course shows
  // through as a dashed row of pixels along the top of the frame.
  rect(0, 0, width, base + 2, MASS, m);
  for (let x = 0, i = 0; x < width; i++) {
    const h = 2 + Math.floor(hash(seed, i, 310) * 7), w = 2 + Math.floor(hash(seed, i, 311) * 3);
    for (let j = 0; j < h; j += 2) rect(x + Math.floor((w - Math.max(1, Math.round(w * (1 - j / h)))) / 2), base + j, Math.max(1, Math.round(w * (1 - j / h))), 2, FRAME, m);
    x += 8 + Math.floor(hash(seed, i, 312) * 24);
  }
  for (let x = 30 + Math.floor(hash(seed, 320) * 140), i = 0; x < width; i++) {
    const mw = 44 + Math.floor(hash(seed, i, 321) * 60), md = 16 + Math.floor(hash(seed, i, 322) * 26);
    if (skip.some(([a, b]) => x < b && x + mw > a)) { x += 40; continue; }
    const lobes = 2 + Math.floor(hash(seed, i, 327) * 3);
    for (let k = 0; k < mw; k += 2) {
      const t = k / mw;
      const lobe = Math.abs(Math.sin(t * Math.PI * lobes + hash(seed, i, 328) * 3));
      const d = Math.round(md * (0.25 + 0.75 * Math.sin(t * Math.PI)) * (0.62 + 0.38 * lobe) + hash(seed, i, k) * 5);
      rect(x + k, base, 2, d, MASS, m);
      rect(x + k, base + d - 1, 2, 1, MASS_RIM, { z: 0.03, ny: 0.6 });
      if (hash(seed, i, k + 900) > 0.8) rect(x + k, base + Math.floor(d * hash(seed, i, k + 901)), 1, 1, hash(seed, k, 902) > 0.5 ? MOSS_PALE : MOSS, m);
      if (hash(seed, i, k + 903) > 0.9) rect(x + k + 1, base + Math.floor(d * 0.7), 1, 1, FROST, { z: 0.03, e: 0.15 });
      const v = hash(seed, i, k + 500);
      if (v > 0.55) {
        const dl = 4 + Math.floor(v * v * 22);
        rect(x + k, base + d, 2, Math.ceil(dl / 2), MASS, m);
        rect(x + k + (v > 0.8 ? 1 : 0), base + d + Math.ceil(dl / 2), 1, Math.floor(dl / 2), MASS, m);
        if (v > 0.7) rect(x + k, base + d + dl, 1, 1, FROST, { z: 0.03, e: 0.2 });
      } else if (v > 0.3) {
        rect(x + k, base + d, 1, 2 + Math.floor(v * 8), MOSS_DARK, m);
      }
    }
    if (hash(seed, i, 323) > 0.5) {
      const cx = x + Math.floor(mw * (0.3 + 0.4 * hash(seed, i, 324))), cl = 24 + Math.floor(hash(seed, i, 325) * 50);
      for (let j = 0; j < cl; j += 4) { rect(cx, base + md + j, 1, 3, FRAME, m); rect(cx - 1, base + md + j + 1, 3, 1, FRAME, m); }
    }
    x += mw + 170 + Math.floor(hash(seed, i, 326) * 170);
  }
}

// A second, nearer cathedral silhouette band with flying buttresses and tracery, between the far
// spires and the mid arcade, so the distance reads in several hazy layers.
export function cathedralBand(rect, width, seed, base, color) {
  const m = { z: 0.85 };
  for (let x = -40, i = 0; x < width + 60; i++) {
    const w = 40 + Math.floor(hash(seed, i, 400) * 50), h = 60 + Math.floor(hash(seed, i, 401) * 70);
    rect(x, base - h, w, h + 120, color, m);
    spire(rect, x + w / 2, base - h, 10 + Math.floor(w / 8), 30 + Math.floor(hash(seed, i, 402) * 40), color, m);
    spire(rect, x + 4, base - h + 6, 4, 14, color, m);
    spire(rect, x + w - 4, base - h + 6, 4, 14, color, m);
    // Flying buttress to the next mass.
    for (let k = 0; k < 18; k++) rect(x + w + k, base - h + 20 + Math.round(Math.sqrt(k) * 6), 2, 2, color, m);
    // A tall lancet window, faintly lit, or a rose on the wider masses.
    const lit = color.map(v => v * 1.22);
    if (w > 70) {
      const cx = x + w / 2, cy = base - h + 30, rr = 9 + Math.floor(w / 14);
      for (let j = -rr; j <= rr; j++) {
        const half = Math.floor(Math.sqrt(rr * rr - j * j));
        rect(Math.round(cx - half), cy + j, half * 2, 1, lit, { z: 0.85, e: 0.04 });
      }
      for (let a = 0; a < 8; a++) {
        const t = a / 8 * Math.PI;
        for (let d = -rr + 1; d < rr; d += 1) rect(Math.round(cx + Math.cos(t) * d), Math.round(cy + Math.sin(t) * d), 1, 1, color, m);
      }
    } else {
      const lw = 8 + Math.floor(w / 10), lx = x + Math.floor(w / 2 - lw / 2);
      archSpans(lw, 34).forEach((span, j) => {
        if (span) rect(lx + span[0], base - h + 26 + j, span[1] - span[0], 1, lit, { z: 0.85, e: 0.04 });
      });
    }
    x += w + 26 + Math.floor(hash(seed, i, 403) * 40);
  }
}

// Near-black foreground on the near (faster) layer: a few leafy vines from the top, irregular
// fronds of different heights along the bottom, and a heavy mass cutting into each bottom corner.
export function foreFoliage(near, room, seed = 0, top = true) {
  cached(near, room, "fore", near => drawFore(near, room, seed, top), 1.25);
}
// ---- The near-black foreground: the crypt's graveyard -------------------------------------------
// After the owner's foreground reference: a low rolling bank of rubble and shrubs along the bottom,
// with headstones, grave crosses, chest tombs, small mausoleums, a broken arcade and dead trees
// standing on it in silhouette. Most pieces stay under 24 px; the tall ones (≤ 56 px) are rare
// and spaced, so the strip stays below the walkways.
function blob(near, cx, cy, r, m) {
  for (let j = -r; j <= r; j++) {
    const half = Math.round(Math.sqrt(r * r - j * j));
    near(cx - half, cy + j, half * 2 + 1, 1, FRAME, m);
  }
}
function graveCross(near, cx, base, h, m) {
  near(cx, base - h, 2, h, FRAME, m);
  near(cx - 2, base - h + Math.round(h * 0.28), 6, 2, FRAME, m);
}
// A headstone: a round, pointed or cross-topped slab, leaning a pixel or so at most.
function headstone(near, x, base, w, h, lean, kind, m) {
  const r = w / 2;
  for (let j = 0; j < h; j++) {
    const fromTop = h - 1 - j, dx = Math.round((lean * j) / h);
    let inset = 0;
    if (kind === 0 && fromTop < r) inset = Math.round(r - Math.sqrt(Math.max(0, r * r - (r - fromTop - 0.5) ** 2)));
    if (kind === 1 && fromTop < r) inset = Math.ceil(r - fromTop - 1);
    if (w - inset * 2 > 0) near(x + inset + dx, base - 1 - j, w - inset * 2, 1, FRAME, m);
  }
  if (kind === 2) graveCross(near, x + Math.round(r) - 1 + lean, base - h, 6, m);
}
function chestTomb(near, x, base, w, h, m, finial) {
  near(x, base - h, w, h, FRAME, m);
  near(x - 1, base - h - 2, w + 2, 2, FRAME, m);
  near(x + 2, base - h - 4, w - 4, 2, FRAME, m);
  if (finial) graveCross(near, x + (w >> 1) - 1, base - h - 4, 9, m);
}
function mausoleum(near, x, base, w, h, m) {
  near(x, base - h, w, h, FRAME, m);
  near(x - 2, base - h, w + 4, 2, FRAME, m);
  const half = w >> 1;
  for (let k = 0; k < half; k++) near(x + k, base - h - 1 - (k >> 1), w - k * 2, 1, FRAME, m);
  const apex = base - h - (half >> 1);
  near(x + half - 2, apex - 4, 4, 4, FRAME, m);
  graveCross(near, x + half - 1, apex - 4, 10, m);
  for (const px of [x - 3, x + w - 1]) { near(px, base - h - 4, 4, h + 4, FRAME, m); near(px + 1, base - h - 7, 2, 3, FRAME, m); }
}
function ruinArch(near, x, base, w, h, m, seed) {
  // A block of arcade wall with one or two pointed openings cut clean through it, a cornice along
  // the standing part, and the top crumbled away in steps toward one side, as in the owner's strip.
  const n = w >= 48 ? 2 : 1, pier = 6, ow = Math.floor((w - pier * (n + 1)) / n), head = Math.round(ow * 0.75) + 1;
  const top = base - h, spring = top + 7 + head, spans = archSpans(ow, head), brokeLeft = hash(seed, 1) > 0.5;
  const drop = u => {
    const t = brokeLeft ? 1 - u / w : u / w;
    return t < 0.5 ? 0 : Math.round(((t - 0.5) * h * 0.8) / 4) * 4 + Math.floor(hash(seed, u >> 2, 5) * 3);
  };
  let standing = 0;
  for (let u = 0; u < w; u++) {
    const yTop = top + drop(u);
    if (drop(u) === 0) standing++;
    let openAt = base;
    for (let k = 0; k < n; k++) {
      const c = u - pier - k * (ow + pier);
      if (c < 0 || c >= ow) continue;
      openAt = spring;
      for (let jj = 0; jj < head; jj++) if (spans[jj] && c >= spans[jj][0] && c < spans[jj][1]) { openAt = spring - head + jj; break; }
    }
    if (openAt > yTop) near(x + u, yTop, 1, openAt - yTop, FRAME, m);
    if (openAt < base) near(x + u, base - 2, 1, 2, FRAME, m);
  }
  near(brokeLeft ? x + w - standing - 1 : x - 1, top, standing + 2, 2, FRAME, m);
  for (let k = 0; k <= n; k++) near(x + k * (ow + pier) - 1, base - 3, pier + 2, 3, FRAME, m);
}
function deadTree(near, x, base, h, seed, m) {
  const branch = (bx, by, dx, len, depth) => {
    let px = bx, py = by;
    for (let t = 0; t < len; t++) {
      py -= 1;
      if (t % 2 === 0) px += dx;
      near(Math.round(px), py, depth > 1 ? 2 : 1, 1, FRAME, m);
      if (depth > 0 && t > 2 && t % 5 === 3) branch(px, py, (hash(seed, t, depth, px) > 0.5 ? 1 : -1) * (0.6 + hash(seed, t, 7) * 0.8), Math.round(len * 0.45), depth - 1);
    }
  };
  near(x, base - Math.round(h * 0.45), 3, Math.round(h * 0.45), FRAME, m);
  near(x - 2, base - 2, 7, 2, FRAME, m);
  branch(x + 1, base - Math.round(h * 0.45), -0.5, Math.round(h * 0.6), 2);
  branch(x + 1, base - Math.round(h * 0.45), 0.7, Math.round(h * 0.5), 2);
}
function drawFore(near, room, seed, top) {
  const m = { z: 0.02 }, width = room.width;
  const span = width * 1.25 - 640 * 0.25;
  // The near layer runs 1.25× the camera, so as the camera crosses the room a piece at layer x
  // passes over world x - shift .. x. Tall pieces stand only where all of that is open below the
  // walkways (water or backdrop), never over a play wall.
  const shift = 0.25 * Math.max(0, width - 640), { solid } = grid(room);
  const open = (x0, x1) => {
    for (let c = Math.floor((x0 - shift) / 8); c <= Math.ceil(x1 / 8); c++) if (solid(c, 38)) return false;
    return true;
  };
  if (top) {
    for (let x = 60 + Math.floor(hash(seed, 499) * 120), i = 0; x < span; i++) {
      const strands = 1 + Math.floor(hash(seed, i, 500) * 3);
      for (let s = 0; s < strands; s++) {
        const sx = x + s * 5, len = 16 + Math.floor(hash(seed, i, s + 9) * 32);
        for (let j = 0; j < len; j++) {
          const wx = sx + Math.round(Math.sin(j * 0.15 + s) * 1.2);
          near(wx, j, 1, 1, FRAME, m);
          if (j > 3 && j % 5 === s % 5) near(j % 10 < 5 ? wx + 1 : wx - 3, j, 3, 2, FRAME, m);
        }
      }
      x += 240 + Math.floor(hash(seed, i, 501) * 260);
    }
  }
  // Graves stand on ground: never where the pool in the Undercroft can show behind them (a hollow down to the last row).
  const wet = (x0, x1) => { for (let c = Math.floor((x0 - shift) / 8); c <= Math.ceil(x1 / 8); c++) if (c > 0 && c < width / 8 && !solid(c, 44)) return true; return false; };
  // The bank: rolling rubble along the bottom. Graves sit on their own low mound, shrubs grow in
  // the gaps between them (never over a grave), as small clusters of two or three round heads.
  const bank = x => Math.round(14 + 3 * Math.sin(x * 0.031 + seed) + 2 * Math.sin(x * 0.077 + seed * 2));
  const pieces = [];
  let lastTall = -999;
  for (let x = 24 + Math.floor(hash(seed, 720) * 40), i = 0; x < span - 24; i++) {
    const px = x, ground = 360 - bank(x) - 3; // the draws run later, after x moves on
    // Over open water or backdrop a tall piece may reach 56 px; over a play wall it stays inside
    // the violet glow at the bottom (top at y 312 or lower), where it still reads in silhouette.
    const cap = open(x - 4, x + 56) ? 56 : ground - 312, tallOk = x - lastTall > 240 && cap >= 26;
    // A tall pick where none may stand becomes headstones or a cross instead.
    const pick0 = hash(seed, i, 721), pick = pick0 >= 0.62 && pick0 < 0.9 && !tallOk ? pick0 - 0.62 : pick0;
    let w = 0, draw = null;
    if (pick < 0.32) {
      const n = 2 + Math.floor(hash(seed, i, 722) * 2), stones = [];
      for (let k = 0, sx = x; k < n; k++) {
        const hw = 6 + 2 * Math.floor(hash(seed, i, k, 723) * 2), hh = 9 + Math.floor(hash(seed, i, k, 724) * 5);
        stones.push([sx, hw, hh, Math.round((hash(seed, i, k, 725) - 0.5) * 2.4), Math.floor(hash(seed, i, k, 726) * 3)]);
        sx += hw + 3 + Math.floor(hash(seed, i, k, 727) * 3);
        w = sx - x - 3;
      }
      draw = g => stones.forEach(([sx, hw, hh, lean, kind]) => headstone(near, sx, g, hw, hh, lean, kind, m));
    } else if (pick < 0.46) {
      const h = 12 + Math.floor(hash(seed, i, 726) * 6);
      w = 6;
      draw = g => graveCross(near, px + 2, g, h, m);
    } else if (pick < 0.62) {
      const tw = 18 + Math.floor(hash(seed, i, 727) * 10), th = 7 + Math.floor(hash(seed, i, 728) * 4), fin = hash(seed, i, 729) > 0.45;
      w = tw;
      draw = g => chestTomb(near, px, g, tw, th, m, fin);
    } else if (pick < 0.72) {
      const mw = 18 + 2 * Math.floor(hash(seed, i, 730) * 3), mh = Math.min(14 + Math.floor(hash(seed, i, 731) * 6), cap - (mw >> 2) - 14);
      w = mw;
      draw = g => mausoleum(near, px, g, mw, mh, m);
      lastTall = x;
    } else if (pick < 0.82) {
      const th = Math.min(34 + Math.floor(hash(seed, i, 732) * 18), cap);
      w = 12;
      draw = g => deadTree(near, px + 5, g, th, seed + i, m);
      lastTall = x;
    } else if (pick < 0.9 && cap >= 46) {
      // A broken arch needs its full piers under the head, so only over open water or backdrop.
      const aw = 38 + 2 * Math.floor(hash(seed, i, 733) * 7), ah = Math.min(40 + Math.floor(hash(seed, i, 734) * 14), cap + 2);
      w = aw;
      draw = g => ruinArch(near, px, g, aw, ah, m, seed + i);
      lastTall = x;
    }
    if (draw && !(room.id === "undercroft" && wet(px - 2, px + w + 2))) pieces.push({ x0: x, x1: x + w, ground, draw });
    x += Math.max(w, 6) + 40 + Math.floor(hash(seed, i, 735) * 32);
  }
  const mound = x => {
    let top = 360 - bank(x);
    for (const p of pieces) {
      const d = Math.max(p.x0 - x, x - p.x1, 0), rise = 3 + Math.round(2 * Math.cos(Math.min(1, d / 8) * Math.PI / 2) - d / 4);
      if (d < 10) top = Math.min(top, p.ground + 3 - Math.max(0, rise));
    }
    return top;
  };
  for (let x = -12; x < span + 12; x += 2) { const t = mound(x); near(x, t, 2, 360 - t, FRAME, m); }
  const clear = x => pieces.every(p => x < p.x0 - 8 || x > p.x1 + 8);
  for (let x = -6, i = 0; x < span + 6; i++) {
    if (clear(x)) {
      const r = 2 + Math.floor(hash(seed, i, 710) * 2), n = 2 + Math.floor(hash(seed, i, 712) * 2), t = mound(x);
      for (let k = 0; k < n; k++) blob(near, x + k * (r + 1) - r, t - r + 1 + (k % 2), k === 1 ? r + 1 : r, m);
    }
    x += 14 + Math.floor(hash(seed, i, 711) * 26);
  }
  for (const p of pieces) p.draw(p.ground);
  // Heavy corner masses with a lumpy top.
  for (const [x0, x1] of [[-12, 96], [span - 96, span + 12]]) {
    for (let x = x0; x < x1; x += 2) {
      const t = (x - x0) / (x1 - x0), edge = x0 < 0 ? 1 - t : t;
      const hgt = Math.round(10 + edge * edge * 64 + hash(seed, x, 610) * 8);
      near(x, 360 - hgt, 2, hgt, FRAME, m);
    }
  }
}

// Ivy and frosted moss trailing down a wall face from a ledge or string course at y, between x0
// and x1, skipping the given openings [x, w].
export function wallIvy(rect, x0, x1, y, seed, skip = []) {
  cachedShared(rect, `ivy:${x0}:${x1}:${y}:${seed}`, rect => {
    const m = { z: 0.405 };
    for (let x = x0 + 2; x < x1 - 2; x += 2 + Math.floor(hash(x, seed, 800) * 5)) {
      if (skip.some(([sx, sw]) => x > sx - 3 && x < sx + sw + 3)) continue;
      const v = hash(x, seed, 801);
      if (v < 0.62) continue;
      const len = 4 + Math.floor(v * v * 34);
      let px = x;
      for (let j = 0; j < len; j++) {
        if (hash(x, j, seed) > 0.85) px += hash(x, j, 802) > 0.5 ? 1 : -1;
        rect(px, y + j, 1, 1, j < len * 0.3 ? MOSS_DARK : IVY_DARK, m);
        if (j % 5 === 2 && hash(x, j, 803) > 0.55) rect(px + (j % 10 < 5 ? 1 : -2), y + j, 2, 1, IVY_DARK, m);
      }
      if (v > 0.6) rect(px, y + len, 1, 1, FROST, { z: 0.405, e: 0.15 });
    }
  });
}

// A long crack running down a wall from (x, y), branching once.
export function wallCrack(rect, x, y, len, seed) {
  cachedShared(rect, `crack:${x}:${y}:${len}:${seed}`, rect => {
    const m = { z: 0.405 };
    let px = x;
    for (let j = 0; j < len; j++) {
      px += hash(seed, j, 810) < 0.3 ? -1 : hash(seed, j, 810) > 0.7 ? 1 : 0;
      rect(px, y + j, 1, 1, CRACK, m);
      if (j === Math.floor(len * 0.4)) {
        let bx = px;
        for (let k = 0; k < len * 0.35; k++) { bx += 1; rect(bx, y + j + k, 1, 1, CRACK, m); }
      }
    }
  });
}

// Lantern reflections on the water: a broken warm streak under each lantern over [x0, x1).
export function waterReflections(rect, lanterns, x0, x1, line, tick) {
  for (const l of lanterns) {
    if (l.x < x0 + 4 || l.x > x1 - 4 || l.x < viewX0 - 10 || l.x > viewX1 + 10) continue;
    for (let y = line + 3, k = 0; y < 352; y += 3, k++) {
      const w = Math.max(2, 11 - k), dx = Math.round(Math.sin(tick * 0.04 + k * 1.7) * 2);
      if (hash(l.x, k, Math.floor(tick / 12)) < 0.2) continue;
      rect(l.x - Math.floor(w / 2) + dx, y, w, 1, [0.98, 0.66, 0.34], { z: 0.49, e: 0.5 * (1 - k / 14) });
    }
  }
}

// A glowing patch of small crystals along a waterline, between bay piers.
export function waterCrystals(rect, x0, x1, line, seed) {
  cachedShared(rect, `wcrys:${x0}:${x1}:${line}:${seed}`, rect => {
    const n = 3 + Math.floor(hash(seed, 830) * 2), span = (x1 - x0) / n;
    for (let c = 0; c < n; c++) {
      const cx = Math.round(x0 + span * (c + 0.25 + hash(seed, c, 831) * 0.5)), k = 4 + Math.floor(hash(seed, c, 832) * 4);
      for (let i = 0; i < k; i++) {
        const x = cx + Math.round((i - k / 2) * 2 + hash(seed, c, i) * 2), h = 2 + Math.floor(hash(seed, c, i + 40) * (i === k >> 1 ? 9 : 6));
        rect(x, line - h, i === k >> 1 ? 2 : 1, h, CRYSTAL_COOL, { z: 0.26, e: 0.4 });
        rect(x, line - h, 1, 1, CRYSTAL_GLOW, { z: 0.26, e: 0.7 });
        for (let j = 0; j < h; j += 2) rect(x + (j % 4 ? 1 : 0), line + 3 + j, 1, 1, CRYSTAL_COOL, { z: 0.49, e: 0.25 * (1 - j / h) });
      }
    }
  });
}
