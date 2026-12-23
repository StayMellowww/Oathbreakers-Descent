// The four wings' machines (docs/design/QUARRY-REBUILD.md, docs/design/WINGS-REBUILD.md): ore carts on an overhead rail,
// chain hoists, slag and the drop-hammer; the Vault's scales and gold lifts; the Spire's bells; the Cloister's clockwork;
// and the thorns round them. Every walkable top is one pale lip exactly as wide as the deck; nothing drawn here is touched
// by the rules. Everything moves with the deck or the room's age, never on wall-clock time.
import { HAMMER } from "./hazards.js";
import { hash } from "./materials.js";
const GOLD = [0.96, 0.76, 0.32], LIP = [0.72, 0.68, 0.86], HOT = [1.0, 0.56, 0.20], WHITE = [1.0, 0.90, 0.66], RAIL = 74;
const STEEL = { base: [0.21, 0.20, 0.27], light: [0.50, 0.48, 0.60], dark: [0.08, 0.075, 0.11] };
const BRASS = { base: [0.45, 0.33, 0.16], light: [0.88, 0.70, 0.38], dark: [0.19, 0.13, 0.08] };
const WOOD = { base: [0.25, 0.16, 0.12], light: [0.42, 0.28, 0.19], dark: [0.12, 0.07, 0.06] };
const BACK = { z: 0.3, o: 0.6, e: 0.08 }, FRONT = { z: 0.18, o: 1, e: 0.2 };

// A hanging chain: a link seen face on, then one seen edge on.
function links(rect, x, top, bottom, z = 0.22, metal = STEEL) {
  const m = { z, o: 1, e: 0.1 };
  for (let y = top, i = 0; y < bottom; y += 4, i++) {
    const h = Math.min(4, bottom - y);
    if (i % 2) rect(x, y, 1, h, metal.light, m);
    else { rect(x - 1, y, 3, h, metal.base, m); if (h > 2) rect(x, y + 1, 1, h - 2, metal.dark, m); }
  }
}
// A straight bar, one column (or, when steep, one row) at a time.
function bar(rect, x0, y0, x1, y1, c, m, t = 2) {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0), n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), steep ? t : 1, steep ? 1 : t, c, m);
}
// A round plate, lit from above on the left.
function disc(rect, cx, cy, r, metal, m) {
  for (let k = -r; k <= r; k++) {
    const w = Math.round(Math.sqrt(r * r - k * k));
    rect(cx - w, cy + k, w * 2 + 1, 1, metal.base, m);
    rect(cx - w, cy + k, k < 0 ? 2 : 1, 1, metal.light, m); rect(cx + w, cy + k, 1, 1, metal.dark, m);
  }
}
// A spoked wheel, turned by `a`; `teeth` round its rim when it is a gear.
function wheel(rect, cx, cy, r, a, metal, m, { spokes = 4, teeth = 0 } = {}) {
  for (let i = 0; i < teeth; i++) { const t = a + i / teeth * 2 * Math.PI; rect(Math.round(cx + Math.cos(t) * (r + 1)) - 1, Math.round(cy + Math.sin(t) * (r + 1)) - 1, 2, 2, metal.light, m); }
  const n = Math.ceil(r * 6);
  for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI, s = Math.sin(t); rect(Math.round(cx + Math.cos(t) * r), Math.round(cy + s * r), 1, 1, s < -0.2 ? metal.light : metal.base, m); }
  for (let i = 0; i < spokes; i++) { const t = a + i / spokes * 2 * Math.PI; bar(rect, cx, cy, cx + Math.cos(t) * (r - 1), cy + Math.sin(t) * (r - 1), metal.base, m, 1); }
  rect(cx - 1, cy - 1, 3, 3, metal.light, m);
}
const lip = (rect, x, y, w) => { rect(x, y, w, 2, LIP, { ...FRONT, ny: -0.85, e: 0.55 }); };

export function paintMachines(rect, room, tick) {
  const age = room.age ?? 0;
  for (const p of room.pools ?? []) if (p.slag) slag(rect, p, room.height, tick); else if (p.thorns) thorns(rect, p);
  if (room.decks?.length) for (const l of room.ladders) ladder(rect, l);
  for (const d of room.decks ?? []) DRAW[d.kind](rect, d, Math.round(d.x), Math.round(d.y), age);
}

function ladder(rect, l) {
  const m = FRONT;
  for (let y = l.top + 8; y < l.feet - 1; y += 6) { rect(l.x - 5, y, 10, 2, WOOD.light, m); rect(l.x - 5, y + 1, 10, 1, WOOD.dark, m); }
  for (const x of [l.x - 7, l.x + 5]) {
    rect(x, l.top - 8, 2, l.feet - l.top + 8, STEEL.base, m); rect(x, l.top - 8, 1, l.feet - l.top + 8, STEEL.light, m);
    rect(x - 1, l.top - 9, 4, 2, STEEL.light, m);
  }
}

// ---- The Quarry ----------------------------------------------------------------------------------

// An ore cart: a riveted skip under a plank lid, slung by iron hangers from a two-wheeled trolley. The rail is high enough
// that nobody takes it for a ledge.
function cart(rect, d, x, y) {
  const top = y - RAIL, x0 = Math.min(d.from, d.to) - 4, x1 = Math.max(d.from, d.to) + d.w + 4, m = FRONT, turn = d.x / 5;
  rect(x0, top, x1 - x0, 5, STEEL.dark, BACK); rect(x0, top, x1 - x0, 1, STEEL.light, BACK); rect(x0, top + 4, x1 - x0, 1, STEEL.base, BACK);
  for (let k = x0 + 4; k < x1 - 2; k += 12) rect(k, top + 2, 1, 1, STEEL.light, BACK);
  for (const e of [x0, x1 - 5]) { rect(e, top - 5, 5, 12, STEEL.base, BACK); rect(e, top - 5, 5, 1, STEEL.light, BACK); }
  for (let hx = x0 + 8; hx < x1; hx += 60) links(rect, hx, 18, top, 0.31);
  const h = { z: 0.21, o: 1, e: 0.14 };
  for (const cx of [x + 6, x + d.w - 7]) {
    wheel(rect, cx, top - 4, 4, turn, STEEL, h);
    rect(cx - 2, top - 2, 5, 9, STEEL.base, h); rect(cx - 2, top - 2, 1, 9, STEEL.light, h);
    rect(cx, top + 7, 2, y - top - 7, STEEL.base, h); rect(cx, top + 7, 1, y - top - 7, STEEL.light, h);
    rect(cx - 2, y - 6, 6, 3, STEEL.light, h);
  }
  bar(rect, x + 6, top + 9, x + d.w - 7, top + 20, STEEL.dark, h, 1); bar(rect, x + d.w - 7, top + 9, x + 6, top + 20, STEEL.dark, h, 1);
  // The skip narrows to its foot; ore glows through the split seam, and the slag lights it from under.
  for (let k = 5; k < 18; k++) {
    const in_ = 1 + Math.floor((k - 5) * 0.5), w = d.w - 2 * in_;
    rect(x + in_, y + k, w, 1, k === 5 || k === 11 ? STEEL.light : k === 6 || k === 12 ? STEEL.dark : WOOD.base, m);
    rect(x + in_, y + k, 2, 1, STEEL.light, m); rect(x + in_ + w - 2, y + k, 2, 1, STEEL.dark, m);
    for (const s of [0.33, 0.67]) rect(Math.round(x + in_ + w * s) - 1, y + k, 3, 1, k % 6 === 2 ? STEEL.light : STEEL.base, m);
    if (k === 17) rect(x + in_, y + k, w, 1, [0.80, 0.30, 0.10], { ...m, e: 0.6 });
  }
  for (let k = 0; k < d.w / 7; k++) { const v = hash(k, 9); rect(x + 5 + k * 7, y + 8 + Math.floor(v * 2), 2 + Math.floor(v * 3), 1, HOT, { ...m, e: 0.7 + v * 0.5 }); }
  rect(x, y + 2, d.w, 3, WOOD.light, m); rect(x, y + 4, d.w, 1, WOOD.dark, m);
  for (let k = x + 7; k < x + d.w - 2; k += 8) rect(k, y + 2, 1, 3, WOOD.dark, m);
  for (const e of [x, x + d.w - 4]) { rect(e, y + 2, 4, 5, STEEL.light, m); rect(e + 1, y + 3, 2, 3, HOT, { ...m, e: 1.2 }); }
  lip(rect, x, y, d.w);
}

// A chain hoist: a plank cage floor on a four-chain bridle, wound by a drum at the roof.
function hoist(rect, d, x, y) {
  const cx = x + (d.w >> 1), ring = Math.max(32, y - 34), m = FRONT, b = { z: 0.215, o: 1, e: 0.12 };
  for (const s of [-1, 1]) { rect(cx + s * 11 - 1, 12, 3, 20, STEEL.base, BACK); rect(cx + s * 11 - 1, 12, 1, 20, STEEL.light, BACK); }
  wheel(rect, cx, 23, 8, y / 8, STEEL, { ...b, z: 0.225 }, { spokes: 6 });
  links(rect, cx, 31, ring);
  for (const s of [-1, 1]) for (let k = 0; k <= y - ring; k += 2) rect(Math.round(cx + s * (d.w / 2 - 3) * k / (y - ring)), ring + k, 1, 1, k % 4 ? STEEL.base : STEEL.light, b);
  rect(cx - 2, ring - 3, 5, 5, STEEL.light, b); rect(cx, ring - 1, 1, 1, STEEL.dark, b);
  rect(x, y + 2, d.w, 3, WOOD.light, m); rect(x, y + 5, d.w, 2, STEEL.base, m); rect(x, y + 7, d.w, 1, STEEL.dark, m);
  for (let k = x + 7; k < x + d.w - 3; k += 7) { rect(k, y + 2, 1, 3, WOOD.dark, m); rect(k + 3, y + 5, 1, 1, STEEL.light, m); }
  for (const e of [x, x + d.w - 4]) { rect(e, y + 2, 4, 6, STEEL.light, m); rect(e + 1, y + 3, 2, 3, HOT, { ...m, e: 1.2 }); }
  lip(rect, x, y, d.w);
}

// Open slag: a white-hot skin that heaves, plates of cooling crust drifting on it, and a glow that sinks into the pit.
export function slag(rect, p, bottom, tick) {
  const w = p.x1 - p.x0, m = { z: 0.185 }, t = tick / 60;
  rect(p.x0, p.line - 14, w, 14, [0.07, 0.05, 0.08], { z: 0.4 }); // the trench's back wall
  rect(p.x0, p.line - 5, w, 5, [0.34, 0.12, 0.06], { z: 0.39, e: 0.35 });
  const deep = [[0, [0.86, 0.34, 0.07], 0.95], [7, [0.66, 0.20, 0.05], 0.75], [16, [0.46, 0.12, 0.04], 0.55], [30, [0.29, 0.07, 0.04], 0.38], [50, [0.18, 0.05, 0.04], 0.26]];
  for (const [from, c, e] of deep) if (p.line + from < bottom) {
    rect(p.x0, p.line + from, w, bottom - p.line - from, c, { ...m, e });
    // Each depth runs up into the one above in slow tongues, so the glow sinks without a hard line.
    if (from) for (let x = p.x0, i = 0; x < p.x1; x += 3, i++) { const up = Math.round((1 + Math.sin(i * 0.37 + from + t * 0.5) * 0.6 + Math.sin(i * 0.13 - t * 0.3) * 0.4) * from * 0.16); if (up > 0) rect(x, p.line + from - up, Math.min(3, p.x1 - x), up, c, { ...m, e }); }
  }
  for (let x = p.x0, i = 0; x < p.x1; x += 4, i++) {
    const heave = Math.sin(i * 0.55 + t * 1.3) + Math.sin(i * 0.21 - t * 0.8), n = Math.min(4, p.x1 - x);
    rect(x, p.line, n, heave > 0.4 ? 3 : 2, heave > 1.1 ? WHITE : HOT, { ...m, e: 1.1 + heave * 0.12 });
    if (heave < -1.1) rect(x, p.line + 2, n, 2, [0.62, 0.20, 0.05], { ...m, e: 0.7 });
  }
  // Crust plates: dark, cracked through with light, a bright rim where the skin breaks round them.
  for (let k = 0; k < Math.floor(w / 26); k++) {
    const pw = 12 + Math.floor(hash(k, 4) * 16), x = Math.round(p.x0 + 2 + (hash(k, 2) * w + tick * (0.03 + hash(k, 3) * 0.04)) % Math.max(1, w - pw - 4)), y = p.line + 6 + Math.floor(hash(k, 1) * Math.min(34, bottom - p.line - 14));
    rect(x + 2, y, pw - 4, 1, HOT, { ...m, e: 0.8 }); rect(x, y + 1, pw, 2, [0.13, 0.05, 0.05], { ...m, e: 0.12 }); rect(x + 2, y + 3, pw - 5, 1, [0.09, 0.04, 0.05], { ...m, e: 0.1 });
    rect(x + 3 + Math.floor(hash(k, 6) * (pw - 7)), y + 1, 1, 2, HOT, { ...m, e: 0.8 });
  }
  // A bubble swells and bursts; embers lift off the skin.
  for (let k = 0; k < Math.ceil(w / 80); k++) {
    const c = tick + k * 47, turn = Math.floor(c / 130), a = c % 130, x = Math.round(p.x0 + 10 + hash(k, turn, 5) * (w - 20));
    if (a < 34) { const r = 1 + Math.floor(a / 9); rect(x - r, p.line - r + 1, r * 2 + 1, r, HOT, { ...m, e: 1.0 }); rect(x - r + 1, p.line - r + 1, r, 1, WHITE, { ...m, e: 1.2 }); }
    else if (a < 48) for (const s of [-1, 1]) rect(x + s * (a - 31), p.line - 5 + Math.round(((a - 40) / 4) ** 2), 1, 2, WHITE, { ...m, e: 1.3 });
  }
  if (!p.roofed) for (let k = 0; k < w / 22; k++) {
    const a = (tick + hash(k, 7) * 150) % 150, x = p.x0 + hash(k, 8) * w + Math.sin(a / 14 + k) * 4;
    rect(Math.round(x), Math.round(p.line - a * (0.25 + hash(k, 5) * 0.3)), 1, 1, HOT, { z: 0.25, e: 1.2 * (1 - a / 150) });
  }
}

// The drop-hammer: a cast head on a greased shaft between two guides, its face red-hot, white as it is about to fall.
// The seam in the floor marks where it lands.
export function paintHammer(rect, h, age, tick) {
  const s = h.at(age), m = { z: 0.185, o: 1, e: 0.14 }, tell = s.kind === "tell" ? s.t / HAMMER.tell : s.kind === "fall" ? 1 : 0;
  const x = Math.round(h.x) + (s.kind === "tell" ? (tick >> 1) % 2 * 2 - 1 : 0), y = Math.round(h.y), w = HAMMER.w, top = y - HAMMER.h, l = x - w / 2, b = { z: 0.2, o: 1, e: 0.12 };
  for (const gx of [h.x - 15, h.x + 11]) {
    rect(gx, 16, 4, h.feet - 16, STEEL.dark, BACK); rect(gx, 16, 1, h.feet - 16, STEEL.base, BACK);
    for (let k = 26; k < h.feet; k += 16) rect(gx + 1, k, 2, 2, STEEL.light, BACK);
  }
  // The shaft and its ratchet teeth; the pawl at the roof lets go when it falls.
  rect(x - 5, 16, 10, top - 16, STEEL.base, b); rect(x - 5, 16, 2, top - 16, STEEL.light, b); rect(x + 4, 16, 1, top - 16, STEEL.dark, b);
  for (let k = top - 6; k > 16; k -= 6) { rect(x - 1, k, 4, 2, STEEL.dark, b); rect(x - 1, k, 4, 1, STEEL.light, b); }
  wheel(rect, h.x + 20, 26, 9, y / 9, STEEL, b, { spokes: 6, teeth: 12 });
  rect(x - 9, top - 7, 18, 7, STEEL.base, m); rect(x - 9, top - 7, 18, 1, STEEL.light, m); rect(x - 9, top - 7, 2, 7, STEEL.light, m);
  rect(l, top, w, HAMMER.h, STEEL.base, m); rect(l, top, 2, HAMMER.h - 9, STEEL.light, m); rect(l + w - 2, top, 2, HAMMER.h - 9, STEEL.dark, m);
  rect(l, top, w, 2, STEEL.light, { ...m, ny: -0.8, e: 0.35 });
  rect(l, top + 5, w, 1, STEEL.dark, m); rect(l, top + 6, w, 1, STEEL.light, m);
  for (const k of [4, 12, w - 13, w - 5]) rect(l + k, top + 3, 1, 1, LIP, m);
  // A cross cut into the head, filled with the furnace's light.
  rect(x - 1, top + 8, 2, 8, HOT, { ...m, e: 0.5 + tell }); rect(x - 3, top + 10, 6, 2, HOT, { ...m, e: 0.5 + tell });
  for (const [k, c, e] of [[-11, [0.30, 0.11, 0.09], 0.3], [-9, [0.52, 0.16, 0.06], 0.5], [-6, [0.80, 0.29, 0.08], 0.75], [-3, [1, 0.50 + 0.4 * tell, 0.2 + 0.6 * tell], 1]])
    rect(l, y + k, w, k === -11 ? 2 : 3, tell && k > -11 ? c.map(v => Math.min(1, v + tell * 0.25)) : c, { ...m, e: e + 0.7 * tell });
  rect(h.x - w / 2, h.feet - 1, w, 1, HOT, { z: 0.184, e: 0.25 + 0.9 * tell });
  for (const e of [h.x - w / 2, h.x + w / 2 - 3]) rect(e, h.feet - 2, 3, 2, HOT, { z: 0.184, e: 0.4 + 0.9 * tell });
  if (s.kind === "tell") for (let k = 0; k < 6; k++) { const a = (s.t * 2 + k * 11) % 40; rect(Math.round(l + 4 + hash(k, 3) * (w - 8)), y + a, 1, 2, HOT, { z: 0.18, e: 1.2 * (1 - a / 40) }); }
  if (s.kind === "rest" && s.t < 16) for (let k = 0; k < 14; k++) {
    const side = k % 2 ? 1 : -1, v = 1 + hash(k, 2) * 2.2, px = h.x + side * (w / 2 + s.t * v), py = h.feet - 2 - s.t * hash(k, 4) * 2.6 + s.t * s.t * 0.12;
    if (py < h.feet) rect(Math.round(px), Math.round(py), 2, 1, k % 3 ? HOT : WHITE, { z: 0.18, e: 1.4 * (1 - s.t / 16) });
  }
}

// ---- The Vault -----------------------------------------------------------------------------------

// A gilt dish under a flat rim: a scale's pan, or a gold lift's.
function dish(rect, x, y, w, deep) {
  const m = FRONT;
  for (let k = 4; k < deep; k++) {
    const half = Math.round((w / 2 - 2) * Math.sqrt(1 - ((k - 4) / (deep - 3)) ** 2)), l = x + w / 2 - half;
    rect(l, y + k, half * 2, 1, k > deep - 3 ? BRASS.dark : BRASS.base, m);
    rect(l + 1, y + k, Math.max(1, Math.round(half * 0.25)), 1, BRASS.light, { ...m, e: 0.26 }); rect(l + half * 2 - 3, y + k, 3, 1, BRASS.dark, m);
  }
  rect(x, y + 2, w, 3, BRASS.base, m); rect(x, y + 4, w, 1, BRASS.dark, m);
  for (let k = x + 4; k < x + w - 3; k += 6) rect(k, y + 3, 2, 1, GOLD, { ...m, e: 0.5 });
  for (const e of [x, x + w - 3]) rect(e, y + 1, 3, 5, BRASS.light, { ...m, e: 0.35 });
  lip(rect, x, y, w);
}

// A scale's pan and its chains; with the west pan, the beam and its pillar. The chains run over a wheel at each end of the beam.
function pan(rect, d, x, y) {
  const s = d.scale, ends = [s.west + s.w / 2, s.east + s.w / 2], mid = Math.round((ends[0] + ends[1]) / 2), tip = Math.round(d.beam.tilt * 0.3);
  const by = s.beam + d.side * tip, cx = Math.round(x + d.w / 2), b = { ...BACK, e: 0.26 };
  if (d.side > 0) {
    const post = s.post - s.beam;
    rect(mid - 4, s.beam, 9, post, BRASS.base, b); rect(mid - 3, s.beam, 2, post, BRASS.light, b); rect(mid + 1, s.beam, 1, post, BRASS.dark, b); rect(mid + 4, s.beam, 1, post, BRASS.dark, b);
    for (const f of [0.18, 0.55, 0.88]) { const ky = Math.round(s.beam + post * f); rect(mid - 7, ky, 15, 5, BRASS.base, b); rect(mid - 7, ky, 15, 1, BRASS.light, b); rect(mid - 7, ky + 4, 15, 1, BRASS.dark, b); }
    for (const [k, half] of [[14, 9], [9, 14], [4, 19]]) { rect(mid - half, s.post - k, half * 2 + 1, 5, BRASS.base, b); rect(mid - half, s.post - k, half * 2 + 1, 1, BRASS.light, b); rect(mid + half - 2, s.post - k, 3, 5, BRASS.dark, b); }
    // The beam tapers to its ends and is collared twice on each arm.
    const beam = { z: 0.29, o: 0.6, e: 0.36 }, half = ends[1] - mid;
    for (let k = -half; k <= half; k++) {
      const t = Math.abs(k) / half, h = Math.round(7 - 4 * t), ky = Math.round(s.beam - tip * k / half) - (h >> 1), collar = Math.abs(Math.abs(t - 0.5)) < 0.03 || t > 0.94;
      rect(mid + k, ky - (collar ? 1 : 0), 1, h + (collar ? 2 : 0), collar ? BRASS.light : BRASS.base, beam); rect(mid + k, ky - (collar ? 1 : 0), 1, 1, GOLD, beam); rect(mid + k, ky + h - 1, 1, 1, BRASS.dark, beam);
    }
    disc(rect, mid, s.beam, 9, BRASS, { ...beam, z: 0.285 }); disc(rect, mid, s.beam, 5, { base: BRASS.dark, light: GOLD, dark: BRASS.light }, { ...beam, z: 0.284 });
    rect(mid - 1, s.beam - 1, 3, 3, GOLD, { z: 0.283, e: 0.7 });
    // The needle over it leans as the beam does.
    bar(rect, mid, s.beam - 9, mid - tip * 0.6, s.beam - 21, GOLD, beam, 1);
    for (const k of [-10, -5, 0, 5, 10]) rect(mid + k, s.beam - 23 + Math.round(k * k / 25), 1, 2, BRASS.light, beam);
  }
  wheel(rect, cx, by, 5, d.beam.tilt * d.side / 5, BRASS, { z: 0.225, o: 1, e: 0.22 });
  const drop = Math.max(1, y - by - 5);
  for (const f of [-1, 0, 1]) for (let k = 0; k <= drop; k++) rect(Math.round(cx + f * (d.w / 2 - 3) * k / drop), by + 5 + k, 1, 1, k % 4 < 2 ? BRASS.base : BRASS.light, { z: 0.22, o: 1, e: 0.2 });
  dish(rect, x, y, d.w, 14);
}

// A gold lift: its chain runs over two pulleys to a bucket. Strike the sack of gold beside it and the bucket fills.
function goldLift(rect, d, x, y, age) {
  const cx = Math.round(x + d.w / 2), m = { z: 0.22, o: 1, e: 0.18 }, bx = d.sack.x, by = 48 + Math.round((d.low - y) * 0.55), left = Math.min(cx, bx), right = Math.max(cx, bx), turn = y / 6;
  rect(left - 10, 12, right - left + 21, 5, WOOD.base, BACK); rect(left - 10, 12, right - left + 21, 1, WOOD.light, BACK); rect(left - 10, 16, right - left + 21, 1, WOOD.dark, BACK);
  for (const [px, side] of [[cx, 1], [bx, -1]]) { rect(px - 1, 14, 3, 10, BRASS.dark, BACK); wheel(rect, px, 25, 6, turn * side, BRASS, { ...m, z: 0.225 }); }
  const ring = Math.max(33, y - 26);
  links(rect, cx, 31, ring, 0.22, BRASS); links(rect, bx, 31, by - 8, 0.24, BRASS);
  for (const s of [-1, 1]) for (let k = 0; k <= y - ring; k += 2) rect(Math.round(cx + s * (d.w / 2 - 3) * k / (y - ring)), ring + k, 1, 1, k % 4 ? BRASS.base : BRASS.light, m);
  rect(cx - 1, ring - 2, 3, 3, GOLD, m);
  // The bucket, heaped once it is filled.
  const k0 = { z: 0.235, o: 1, e: 0.16 };
  bar(rect, bx, by - 8, bx - 9, by, BRASS.base, k0, 1); bar(rect, bx, by - 8, bx + 9, by, BRASS.base, k0, 1);
  for (let k = 0; k < 15; k++) { const half = 10 - Math.floor(k / 4); rect(bx - half, by + k, half * 2, 1, k === 1 || k === 9 ? BRASS.light : k > 12 ? BRASS.dark : WOOD.base, k0); rect(bx - half, by + k, 2, 1, BRASS.base, k0); }
  if (d.state !== "rest") for (const [k, half] of [[-1, 8], [-3, 5], [-4, 2]]) rect(bx - half, by + k, half * 2, 2, k < -2 ? WHITE : GOLD, { ...k0, z: 0.234, e: 0.6 });
  // The sack: tied at the neck, a coin stitched on it, slack once it has run out.
  const hit = age - d.struckAt < 10 ? (age % 4 < 2 ? 2 : -2) : 0, sx = Math.round(bx + hit), sy = d.sack.y - 11, full = d.state === "rest";
  const CLOTH = { base: [0.34, 0.24, 0.17], light: [0.54, 0.40, 0.27], dark: [0.18, 0.12, 0.10] };
  links(rect, bx, by + 15, sy - 4, 0.245, BRASS);
  rect(sx - 4, sy - 4, 8, 3, CLOTH.light, m); rect(sx - 2, sy - 1, 5, 2, GOLD, { ...m, e: 0.5 });
  const rows = full ? 22 : 16;
  for (let k = 0; k < rows; k++) {
    const t = k / rows, half = Math.round((full ? 9 : 6) * Math.sin(Math.PI * (0.18 + 0.70 * t)) + (full ? 0.5 : 0));
    rect(sx - half, sy + 1 + k, half * 2 + 1, 1, CLOTH.base, m); rect(sx - half, sy + 1 + k, 2, 1, CLOTH.light, m); rect(sx + half - 2, sy + 1 + k, 3, 1, CLOTH.dark, m);
    if (!full && k % 5 === 2) rect(sx - 2, sy + 1 + k, 4, 1, CLOTH.dark, m);
  }
  if (full) { disc(rect, sx, sy + 12, 4, { base: GOLD, light: WHITE, dark: BRASS.base }, { ...m, z: 0.215, e: 0.7 }); rect(sx, sy + 10, 1, 5, BRASS.dark, { ...m, z: 0.214 }); rect(sx - 1, sy + 11, 3, 1, BRASS.dark, { ...m, z: 0.214 }); }
  if (d.state === "pour") for (let k = 0; k < 14; k++) {
    const a = (d.timer + k * 5) % 24, side = (hash(k, 3) - 0.5) * 1.3;
    rect(Math.round(sx + side * a), Math.round(sy + 12 - a * 0.9 + a * a * 0.09), a % 4 < 2 ? 2 : 1, 2, k % 4 ? GOLD : WHITE, { z: 0.21, e: 0.9 });
  }
  dish(rect, x, y, d.w, 8);
}

// ---- The Spire -----------------------------------------------------------------------------------

// A great bell under its oak headstock, which is what the Vessel stands on. It leans the way it swings, its clapper late.
function bell(rect, d, x, y, age) {
  const cx = Math.round(x + d.w / 2), px = d.mid, m = FRONT, far = Math.max(1, y - 18), lean = (cx - px) / far, late = Math.sin((age + d.phase - 16) / d.period * 2 * Math.PI) * d.swing / far;
  rect(px - 12, 14, 25, 5, WOOD.base, BACK); rect(px - 12, 14, 25, 1, WOOD.light, BACK);
  for (const s of [-1, 1]) {
    for (let k = 0; k <= far; k += 1) { const lx = Math.round(px + s * 6 + (cx + s * 9 - px - s * 6) * k / far), face = k % 8 < 4; rect(lx - (face ? 1 : 0), 18 + k, face ? 3 : 1, 1, face ? STEEL.base : STEEL.light, { z: 0.23, o: 1, e: 0.16 }); }
    rect(cx + s * 9 - 2, y - 4, 5, 5, STEEL.light, { ...m, z: 0.19 });
  }
  const at = k => cx + Math.round(lean * k), T = d.h + 1;
  // The clapper first: the bell's mouth hides all but its ball.
  rect(Math.round(cx + (late * 1.6) * d.h) - 2, y + d.h - 1, 5, 6, STEEL.light, { ...m, z: 0.186 }); rect(Math.round(cx + (late * 1.6) * d.h) - 2, y + d.h + 3, 5, 2, STEEL.dark, { ...m, z: 0.186 });
  for (let k = 7; k < T; k++) {
    const t = (k - 7) / (T - 8), half = Math.round(k < 10 ? 7 + (k - 7) * 1.4 : 11 + 1.6 * t + 6.4 * t ** 5), c = at(k), l = c - half, full = half * 2 + 1;
    const band = k === 13 || k === 16 || k === T - 9 || k === T - 6, rim = k > T - 4;
    rect(l, y + k, full, 1, band ? BRASS.light : BRASS.base, { ...m, e: 0.2 });
    if (!band) {
      rect(l, y + k, 2, 1, BRASS.dark, m); rect(l + 3, y + k, Math.round(full * 0.22), 1, BRASS.light, { ...m, e: 0.3 });
      rect(l + Math.round(full * 0.70), y + k, full - Math.round(full * 0.70), 1, BRASS.dark, m);
    }
    if (rim) rect(l, y + k, full, 1, k === T - 1 ? BRASS.dark : BRASS.light, { ...m, e: 0.25 });
  }
  // A saint's cross cast in the waist.
  const w = at(24); rect(w - 1, y + 20, 2, 9, GOLD, { ...m, z: 0.179, e: 0.4 }); rect(w - 3, y + 22, 6, 2, GOLD, { ...m, z: 0.179, e: 0.4 });
  rect(x, y + 2, d.w, 5, WOOD.base, m); rect(x, y + 2, d.w, 1, WOOD.light, m); rect(x, y + 6, d.w, 1, WOOD.dark, m);
  for (const k of [3, d.w - 6, d.w / 2 - 8, d.w / 2 + 5]) { rect(x + k, y + 2, 3, 6, STEEL.light, m); rect(x + k + 1, y + 4, 1, 1, STEEL.dark, m); }
  lip(rect, x, y, d.w);
}

// ---- The Cloister --------------------------------------------------------------------------------

// A clockwork step: a brass plate on a gear that climbs its toothed track. The studs along its edge light one a beat as
// it goes, and go out one by one while it waits, so the last one dark means it is about to rewind.
function clockwork(rect, d, x, y, age) {
  const b = { ...BACK, e: 0.14 }, up = d.x0 === d.tx, x0 = d.x0 + d.w / 2, x1 = d.tx + d.w / 2, y0 = d.y0 + 13, y1 = d.ty + 13, m = FRONT;
  if (up) {
    const t = Math.min(y0, y1) - 12, h = Math.abs(y1 - y0) + 24;
    rect(x0 - 3, t, 7, h, BRASS.dark, b); rect(x0 - 3, t, 1, h, BRASS.base, b); rect(x0 + 3, t, 1, h, BRASS.base, b);
    for (let k = t + 2; k < t + h - 3; k += 5) { rect(x0 - 7, k, 4, 3, BRASS.base, b); rect(x0 - 7, k, 4, 1, BRASS.light, b); }
    for (let i = 0; i <= d.beats; i++) rect(x0 - 1, Math.round(y0 + (y1 - y0) * i / d.beats) - 1, 3, 3, GOLD, { ...b, z: 0.295, e: 0.4 });
    for (const e of [t - 3, t + h - 2]) { rect(x0 - 8, e, 17, 5, BRASS.base, b); rect(x0 - 8, e, 17, 1, BRASS.light, b); }
  } else {
    const l = Math.min(x0, x1) - 12, w = Math.abs(x1 - x0) + 24, ry = y0 + 8;
    rect(l, ry, w, 6, BRASS.dark, b); rect(l, ry + 5, w, 1, BRASS.base, b);
    for (let k = l + 2; k < l + w - 3; k += 5) { rect(k, ry - 3, 3, 4, BRASS.base, b); rect(k, ry - 3, 3, 1, BRASS.light, b); }
    for (let i = 0; i <= d.beats; i++) rect(Math.round(x0 + (x1 - x0) * i / d.beats) - 1, ry + 2, 3, 3, GOLD, { ...b, z: 0.295, e: 0.4 });
    for (const e of [l - 3, l + w - 2]) { links(rect, e + 2, 18, ry - 4, 0.31, BRASS); rect(e, ry - 5, 5, 13, BRASS.base, b); rect(e, ry - 5, 1, 13, BRASS.light, b); }
  }
  const cx = Math.round(x + d.w / 2), cy = y + 14, k = d.along(age), a = k * (up ? Math.abs(d.ty - d.y0) : d.tx - d.x0) / 9;
  wheel(rect, cx, cy, 8, a, BRASS, { z: 0.2, o: 1, e: 0.24 }, { spokes: 6, teeth: 12 });
  disc(rect, cx, cy, 3, BRASS, { z: 0.199, o: 1, e: 0.3 });
  for (const s of [-1, 1]) bar(rect, cx + s * 4, cy, cx + s * (d.w / 2 - 5), y + 9, BRASS.base, { z: 0.198, o: 1, e: 0.18 }, 2);
  rect(x, y + 2, d.w, 7, BRASS.base, m); rect(x, y + 8, d.w, 2, BRASS.dark, m); rect(x + 1, y + 3, d.w - 2, 1, BRASS.light, { ...m, e: 0.3 });
  for (const e of [x, x + d.w - 3]) rect(e, y + 2, 3, 8, BRASS.light, { ...m, e: 0.28 });
  const stop = d.stop(age), waits = k === 1, gap = (d.w - 12) / d.beats;
  const lit = waits ? Math.ceil(stop.left / (HOLD / d.beats)) : Math.ceil(k * d.beats - 0.01);
  for (let i = 0; i < d.beats; i++) {
    const sx = Math.round(x + 6 + gap * (i + 0.5)) - 1, on = i < lit;
    rect(sx, y + 5, 3, 3, on ? HOT : BRASS.dark, { ...m, z: 0.179, e: on ? 1.3 : 0.1 });
    if (on) rect(sx + 1, y + 6, 1, 1, WHITE, { ...m, z: 0.178, e: 1.5 });
  }
  lip(rect, x, y, d.w);
}
const HOLD = 78; // the last stride's pause and the wait together (decks.js STEP)

// ---- Thorns --------------------------------------------------------------------------------------

// Iron thorns out of a black briar, pale at the point: a bed of them on a floor, or a belt round a wall (`foot`), pointing off it.
function thorns(rect, p) {
  const lit = [0.66, 0.62, 0.80], mid = [0.38, 0.34, 0.50], dark = [0.17, 0.15, 0.24], root = [0.50, 0.11, 0.13], vine = [0.20, 0.11, 0.17];
  const m = { z: 0.18, o: 1, e: 0.28 }, tip = { ...m, e: 0.8 };
  if (p.foot) {
    const wall = p.west ? p.x1 : p.x0, out = p.west ? -1 : 1, run = (n, y, h, c, mat, from = 0) => rect(p.west ? wall - from - n : wall + from, y, n, h, c, mat);
    for (let y = p.line - 6; y < p.foot - 6; y += 2) run(3, y, 2, hash(y, 3) > 0.6 ? root : vine, m, Math.round(1 + Math.sin(y / 5)));
    for (let y = p.line - 4, i = 0; y < p.foot - 6; y += 10, i++) {
      const reach = 12 + (i * 5) % 3 - 1;
      for (let k = 0; k < 9; k++) { const n = Math.round(reach * (1 - Math.abs(k - 4) / 5)); run(n, y + k, 1, k < 4 ? lit : k === 4 ? mid : dark, m); }
      rect(wall + out * reach - (p.west ? 0 : 2), y + 4, 2, 1, LIP, tip);
    }
    return;
  }
  const foot = p.line + 14;
  for (let x = p.x0 + 5, i = 0; x < p.x1 - 4; x += 9, i++) {
    const h = 17 + (i * 7) % 6, bend = (hash(i, 5) - 0.5) * 3;
    for (let k = 0; k < h; k++) {
      const t = k / h, w = Math.max(1, Math.round(9 * t)), l = Math.round(x + bend * (1 - t) ** 2) - (w >> 1), y = foot - h + k;
      if (k < 2) { rect(l, y, w, 1, LIP, tip); continue; }
      rect(l, y, w, 1, dark, m); rect(l, y, Math.max(1, Math.round(w * 0.65)), 1, mid, m); rect(l, y, Math.max(1, Math.round(w * 0.35)), 1, lit, { ...m, e: 0.75 - 0.5 * t });
    }
  }
  // The briar they grow from winds along the floor.
  for (let x = p.x0; x < p.x1; x += 2) for (const [f, a, c] of [[9, 0, vine], [7, 2, root]]) rect(x, foot - 4 + Math.round(Math.sin(x / f + a) * 2), 2, 2, c, { ...m, z: 0.179 });
  rect(p.x0, foot - 1, p.x1 - p.x0, 1, root, m);
}

const DRAW = { cart, hoist, pan, lift: goldLift, bell, clock: clockwork };

// The machines' own small lights: just enough to find the next deck in a dark hall. World space.
export const machineLights = room => (room.decks ?? []).map(d =>
  ({ x: d.x + d.w / 2, y: d.y - 6, radius: 58, color: [1.0, 0.72, 0.42], intensity: 0.55, shadow: false }));
