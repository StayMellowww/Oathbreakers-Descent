// The open sky over the descent (the owner's request, 2026-12-23: no black void over the halls). The Church is built down
// into a deep valley and its roof has fallen in: a moonlit sky with drifting cloud stands behind every backdrop, over the
// valley's own rock walls. The lower a room lies the higher those walls climb, from a wide sky at the Choir Gallery to a
// strip of it over the Undercroft and a crack of it over the Great Door. In the hub what is left of the roof is drawn here too.
//
// All of it stands at the far plane with occluder tag 0.02, which tells the lighting pass that it carries its own colours
// (renderer.js, `air`): it is not hazed again except where it sinks into the fog at its foot.
import { archSpans, hash, IRON, masonry, STONE } from "./materials.js";
import { cacheLayer } from "./hub-detail.js";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v));
const AIR = { z: 1, o: 0.02 };
const MOONLIGHT = [0.93, 0.92, 1.0], AMBER = [1.0, 0.72, 0.38];

// Each region's hour: the top of the sky, the glow at its foot, and the rock's own colour in shade.
const HUES = {
  hub: { hi: [0.17, 0.165, 0.36], lo: [0.60, 0.57, 0.80], rock: [0.17, 0.165, 0.30] },
  quarry: { hi: [0.19, 0.145, 0.29], lo: [0.66, 0.47, 0.54], rock: [0.20, 0.145, 0.24] },
  spire: { hi: [0.25, 0.25, 0.47], lo: [0.80, 0.78, 0.95], rock: [0.30, 0.29, 0.47] },
  vault: { hi: [0.20, 0.175, 0.35], lo: [0.68, 0.61, 0.77], rock: [0.21, 0.185, 0.31] },
  cloister: { hi: [0.17, 0.185, 0.36], lo: [0.60, 0.61, 0.79], rock: [0.17, 0.18, 0.30] },
  gardens: { hi: [0.18, 0.18, 0.39], lo: [0.62, 0.61, 0.86], rock: [0.18, 0.18, 0.32] },
  sanctum: { hi: [0.21, 0.155, 0.37], lo: [0.67, 0.55, 0.83], rock: [0.21, 0.16, 0.32] },
  maw: { hi: [0.17, 0.17, 0.35], lo: [0.57, 0.57, 0.78], rock: [0.17, 0.165, 0.29] },
};
// The valley as a room sees it: `cx` the middle of the opening, `floor` how far down the sky reaches there, `steep` px
// climbed for each px to the side, `wide` the half-width of the opening's floor; the moon; how many stars.
const V = (cx, floor, wide, steep, moon, more = {}) => ({ cx, floor, wide, steep, moon, ...more });
const VIEWS = {
  "choir-gallery": V(330, 176, 120, 0.42, [392, 62, 17]),
  ring: V(318, 168, 56, 1.15, [212, 52, 14]),
  "west-walk": V(420, 150, 70, 0.62, [414, 46, 15]),
  "east-walk": V(410, 150, 70, 0.62, [440, 44, 15]),
  undercroft: V(262, 132, 14, 2.6, [262, 66, 11], { deep: 1 }),
  "door-hall": V(300, 96, 8, 3.1, null, { deep: 1.5 }),
};
const BY_ART = {
  quarry: V(330, 190, 80, 0.8, [402, 66, 14]), spire: V(320, 250, 220, 0.16, [452, 64, 18]), vault: V(330, 206, 110, 0.55, [250, 70, 15]),
  cloister: V(330, 204, 110, 0.55, [300, 66, 15]), gardens: V(330, 210, 120, 0.5, [300, 66, 16]), sanctum: V(320, 198, 90, 0.7, [270, 72, 15]), maw: V(330, 176, 60, 1.05, [336, 60, 13]),
};
const viewOf = room => VIEWS[room.id] ?? BY_ART[room.art];
const hueOf = room => HUES[room.art] ?? HUES.hub;

// A ridge line: the valley's V with rock's own roughness on it, in whole steps so that it reads as cut ledges.
function ridge(view, k, seed) {
  const line = new Float32Array(660);
  const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, seed, s) * (1 - u) + hash(i + 1, seed, s) * u; };
  for (let x = 0; x < 660; x++) {
    const off = Math.max(0, Math.abs(x - 10 - view.cx) - view.wide * (1 - k * 0.22)), rough = (noise(x / 46, 1) - 0.5) * 46 + (noise(x / 17, 2) - 0.5) * 20 + (noise(x / 5, 3) - 0.5) * 7;
    line[x] = view.floor + k * 20 - off * view.steep * (0.62 + k * 0.24) + rough * (0.7 + k * 0.15) * Math.min(1, 0.35 + off / 60);
  }
  for (let x = 0; x < 660; x++) line[x] = Math.round(line[x] / 2) * 2;
  return line;
}

// Rock below a ridge line, down to `below` (the next, nearer ridge): cut faces turned to and from the moon, paler as they sink.
function rock(put, line, hue, near, moonX, seed, below) {
  const air = mix(hue.lo, hue.hi, 0.40), body = mix(hue.rock, air, 0.50 - near * 0.17), lit = mix(body, MOONLIGHT, 0.34 - near * 0.05), mid = mix(body, MOONLIGHT, 0.12), shade = mix(body, hue.rock, 0.5), pine = mix(body, hue.rock.map(v => v * 0.8), 0.72);
  const smooth = f => f * f * (3 - 2 * f), field = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), h = (a, b) => hash(a + seed, b, n); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const foot = x => Math.min(300, (below ? below[x + 10] : 300) + 4), relief = (x, y) => field(x / 21 + y / 60, y / 34, 31) + field(x / 8 + y / 40, y / 15, 32) * 0.45;
  for (let y = 0; y < 300; y += 4) {
    const sink = clamp((y - 110) / 190) * 0.5, tones = [shade, body, mid, mix(body, lit, 0.55)].map(c => mix(c, air, sink)); let from = 0, was = -1;
    for (let x = 0; x <= 640; x += 2) {
      let now = -1;
      if (x < 640 && y >= line[x + 10] - 3 && y < foot(x)) { const g = (relief(x + 4, y) - relief(x - 4, y)) * (x < moonX ? 1 : -1) + (relief(x, y + 4) - relief(x, y - 4)) * 0.35; now = g > 0.17 ? 3 : g > 0.05 ? 2 : g > -0.10 ? 1 : 0; }
      if (now !== was) { if (was >= 0) put(from, y, x - from, 4, tones[was]); from = x; was = now; }
    }
  }
  for (let x = 0; x < 640; x += 2) { const top = line[x + 10], slope = (line[x + 16] - line[x + 4]) * (x < moonX ? 1 : -1); if (top <= 0 || top > 300) continue; put(x, top, 2, Math.max(4, Math.ceil(top / 4) * 4 - top + 4), body); put(x, top, 2, slope > -3 ? 2 : 1, slope > -3 ? lit : mid); if (slope > 3) put(x, top + 2, 2, 4 + hash(x >> 2, seed, 4) * 9, mid); }
  // Ledges: broken level lines with shade under them; clefts running down from them.
  for (let i = 0; i < 74; i++) {
    const x = Math.floor(hash(seed, i, 5) * 630), y = Math.round(hash(seed, i, 6) * 250), w = 8 + Math.floor(hash(seed, i, 7) * 34); let run = 0;
    for (let u = 0; u < w; u += 2) if (y > line[Math.min(659, x + u + 10)] + 8 && y < foot(Math.min(639, x + u)) - 8) run += 2; else break;
    if (run < 6) continue;
    put(x, y, run, 1, mix(body, lit, 0.55)); put(x + 1, y + 1, run - 1, 2 + (i & 1), shade);
    if (hash(seed, i, 8) > 0.45) for (let j = 0, cx = x + (run >> 1); j < 16 + hash(seed, i, 9) * 34; j += 3) { cx += Math.round((hash(seed, i, j) - 0.5) * 2); put(cx, y + 3 + j, 1 + (j < 14 ? 1 : 0), 3, shade); }
    if (hash(seed, i, 10) > 0.6) for (let k = 0; k < run; k += 3) put(x + k, y - 1 - (hash(k, i, seed) > 0.6 ? 1 : 0), 2, 1 + (hash(k, i, seed) > 0.6 ? 1 : 0), pine); // scrub along it
  }
  // On the rim: pines, and here and there a tower of the old city, one window still lit.
  for (let x = 4, i = 0; x < 632; i++) {
    const y = line[x + 10], kind = hash(seed, i, 11);
    if (y > 6) {
      if (kind > 0.90 && near < 2) {
        const w = 5 + Math.round(near * 2), h = 18 + Math.round(hash(seed, i, 12) * 16); put(x, y - h, w, h + 6, pine); put(x, y - h, 1, h, mid);
        for (let j = 0; j < w * 1.6; j++) { const a = w / 2 * (1 - j / (w * 1.6)); put(x + w / 2 - a, y - h - j, Math.max(1, a * 2), 1, pine); }
        put(x + (w >> 1), y - h + 5, 1, 3, mix(pine, AMBER, hash(seed, i, 13) > 0.4 ? 0.75 : 0.1));
      } else if (kind > 0.34) { const h = 5 + Math.round(hash(seed, i, 14) * (5 + near * 3)); for (let j = 0; j < h; j++) { const a = Math.round(j * 0.32 * (j % 3 === 0 ? 0.55 : 1)); put(x - a, y - h + j, a * 2 + 1, 1, pine); } put(x, y, 1, 2, pine); }
    }
    x += 5 + Math.floor(hash(seed, i, 15) * 15);
  }
}

// One shelf of cloud, heaped above, torn below, its top edge catching the moon.
function shelf(seed) {
  const w = 90 + hash(seed, 1) * 170, high = 8 + hash(seed, 2) * 13, out = [];
  for (let u = 0; u < w; u += 2) {
    const e = Math.sin(Math.PI * u / w) ** 0.75, up = Math.round(high * e * (0.4 + 0.6 * Math.abs(Math.sin(u / 15 + seed * 2.3))) * (0.8 + 0.4 * hash(seed, u >> 3, 3)) / 2) * 2, low = Math.round((2 + 4 * hash(seed, u >> 3, 4)) * e);
    if (up < 1) continue;
    const last = out.at(-1); if (last && last.up === up && last.low === low) last.w += 2; else out.push({ x: u, w: 2, up, low });
  }
  return { w, out };
}
const SHELVES = Array.from({ length: 11 }, (_, i) => shelf(i + 1));

export function paintValleySky(at, room, tick) {
  const view = viewOf(room); if (!view) return;
  const S = hueOf(room), rect = at(0), deep = view.deep ?? 0, seed = [...room.id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7) & 1023;
  const tone = y => mix(S.hi, S.lo, clamp(y / 215) ** 1.25), put = (x, y, w, h, c) => { if (x < 640 && x + w > 0 && y < 360 && y + h > 0) rect(x, y, w, h, c, AIR); };
  const moon = view.moon;
  cacheLayer(rect, room, "valley-air", L => {
    const lay = (x, y, w, h, c) => L(x, y, w, h, c, AIR);
    for (let y = 0; y < 360; y += 4) lay(0, y, 640, 4, tone(y));
    for (let i = 0; i < 120; i++) {
      const x = Math.floor(hash(i, 61) * 640), y = Math.floor(hash(i, 62) ** 1.3 * 170), k = (0.3 + 0.6 * hash(i, 63)) * clamp(1.15 - y / 190); if (moon && Math.hypot(x - moon[0], y - moon[1]) < moon[2] * 3) continue;
      lay(x, y, 1, 1, mix(tone(y), MOONLIGHT, k)); if (i % 17 === 0) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) lay(x + a, y + b, 1, 1, mix(tone(y), MOONLIGHT, k * 0.4));
    }
    if (moon) {
      const [mx, my, r] = moon;
      for (const [n, k] of [[5.2, 0.05], [4.2, 0.09], [3.4, 0.14], [2.7, 0.20], [2.1, 0.28], [1.6, 0.38]]) for (let j = -Math.round(r * n); j <= r * n; j += 2) { const a = Math.round(Math.sqrt(Math.max(0, (r * n) ** 2 - j * j))); lay(mx - a, my + j, a * 2, 2, mix(tone(my + j), MOONLIGHT, k)); }
      for (let j = -r; j <= r; j++) { const a = Math.round(Math.sqrt(r * r - j * j)); lay(mx - a, my + j, a * 2, 1, [0.92, 0.91, 0.98]); lay(mx + a - Math.round(a * 0.4), my + j, Math.round(a * 0.4), 1, [0.80, 0.79, 0.92]); }
      for (const [x, y, q] of [[-0.35, -0.3, 0.26], [0.18, 0.1, 0.32], [-0.2, 0.45, 0.2], [0.35, -0.45, 0.16]]) for (let j = -Math.round(q * r); j <= q * r; j++) { const a = Math.round(Math.sqrt(Math.max(0, (q * r) ** 2 - j * j))); lay(Math.round(mx + x * r) - a, Math.round(my + y * r) + j, a * 2, 1, [0.76, 0.75, 0.90]); }
    }
  }, 0);
  // Cloud, adrift: the high shelves thin and dark, the low ones broad and pale, all brighter toward the moon.
  for (const [i, c] of SHELVES.entries()) {
    const y = Math.round(20 + (i * 53 % 11) / 11 * 150), x = Math.round(((hash(i, 68) * 980 + tick * (0.02 + hash(i, 69) * 0.03)) % 980) - 270); if (x > 640 || x + c.w < 0) continue;
    const near = moon ? clamp(1 - Math.hypot(x + c.w / 2 - moon[0], (y - moon[1]) * 1.6) / 260) : 0, body = mix(tone(y), mix(S.lo, S.rock, 0.35), 0.34), top = mix(body, MOONLIGHT, 0.14 + near * 0.34), under = mix(body, S.hi, 0.36);
    for (const q of c.out) { put(x + q.x, y - q.up, q.w, q.up + q.low, body); if (q.low > 0) put(x + q.x, y, q.w, q.low, under); put(x + q.x, y - q.up, q.w, 2, top); if (q.up > 10) put(x + q.x, y - q.up + 2, q.w, 2, mix(body, top, 0.45)); }
  }
  // Birds, a few, far off.
  if (deep < 1) for (let i = 0; i < 4; i++) { const t = tick * 0.16 + i * 13, x = Math.round((t + seed * 3) % 900 - 100), y = Math.round(84 + i * 5 + Math.sin(t / 26 + i) * 5), up = Math.floor(tick / 11 + i * 1.7) % 3; const c = mix(S.rock, tone(y), 0.25); put(x, y, 1, 1, c); for (const s of [-1, 1]) { put(x + s, y - (up ? 1 : 0), 1, 1, c); put(x + s * 2, y - (up === 1 ? 2 : up ? 1 : 0), 1, 1, c); } }
  // The valley's walls, far to near.
  const lines = [0, 1, 2].map(k => LINES.get(room.id + k) ?? (LINES.set(room.id + k, ridge(view, k, seed + k * 37)), LINES.get(room.id + k)));
  cacheLayer(rect, room, "valley-walls", L => { for (const k of [0, 1, 2]) rock((x, y, w, h, c) => L(Math.round(x), Math.round(y), Math.round(w), Math.max(1, Math.round(h)), c, AIR), lines[k], S, k, moon ? moon[0] : view.cx, seed + k * 91, lines[k + 1]); }, 0);
  // Water off the rim: threads that thin to mist as they fall.
  for (let i = 0; i < 5; i++) {
    const k = 1 + i % 2, x = Math.round(view.cx + (i % 2 ? 1 : -1) * (view.wide * 0.6 + 26 + i * (deep ? 11 : 38))), from = lines[k][Math.max(0, Math.min(659, x + 10))]; if (x < 4 || x > 634 || from > 210) continue;
    const y0 = Math.max(0, from) + 3, len = 70 + hash(seed, i, 71) * 60, base = mix(S.rock, tone(y0 + 60), 0.55);
    for (let j = 0; j < len; j += 6) put(x - 1, y0 + j, 3 + (j > len * 0.6 ? 1 : 0), 6, mix(mix(base, MOONLIGHT, 0.34), base, j / len));
    for (let n = 0; n < 4; n++) { const j = (hash(i, n, 72) * len + tick * (0.55 + 0.2 * hash(i, n, 73))) % len; put(x - 1 + n % 3, y0 + j, 1, Math.min(9, len - j), mix(mix(base, MOONLIGHT, 0.75), base, j / len)); }
  }
}
const LINES = new Map();

// ---- What is left of the hub's roof -----------------------------------------------------------
// `depth` px of ceiling across the top of the room (solid, as it always was: only its drawing changes), and the span where
// it has fallen in. Over the halls' own walls it is a coursed vault on a corbel table; over the gap only its ribs still
// stand, and the beams that every chain in the room hangs from, each running back to a wall.
export const ROOFS = {
  ring: { depth: 8, open: [156, 470] }, "west-walk": { depth: 8, open: [300, 760], chains: [320] }, "east-walk": { depth: 8, open: [150, 680] },
  "choir-gallery": { depth: 16, open: [112, 808] }, undercroft: { depth: 32, open: [150, 440], chains: [200] },
  "door-hall": { depth: 8, open: [176, 900], chains: [330, 520, 860] },
};
const IVY = [[0.10, 0.17, 0.16], [0.17, 0.27, 0.22], [0.36, 0.44, 0.44]];

// Where chains hang: the ends of every slab not built into a wall, and the lanterns' own.
export const chainsOf = (room, lanterns) => [...room.map.shelves.filter(s => !s.timber).flatMap(s => [s.x + 3, s.x + s.w - 4]), ...lanterns.filter(l => !l.kind || l.kind === "chain").map(l => l.x), ...(ROOFS[room.id]?.chains ?? [])];
export function paintRoof(rect, room, chains) {
  const roof = ROOFS[room.id]; if (!roof) return;
  cacheLayer(rect, room, "roof", L => drawRoof(L, room, roof, chains));
}
function drawRoof(rect, room, { depth, open: [a, b] }, chains) {
  const W = room.width, deep = depth > 20, m = { z: 0.2, o: 1, e: deep ? 0.34 : 0.16 }, back = { z: 0.36 }, seed = W + depth;
  const ivy = (x, y, len, s) => { for (let j = 0; j < len; j += 2) { const X = x + Math.round(Math.sin(j / 5 + s) * 1.5); rect(X, y + j, j > len * 0.6 ? 1 : 2, 2, IVY[0], m); if (j % 6 === s % 6 || hash(s, j) > 0.7) rect(X - 1 + (j & 2), y + j, 3, 2, IVY[hash(s, j, 2) > 0.7 ? 2 : 1], m); } };
  for (const [x0, x1, end] of [[0, a, 1], [b, W, -1]]) {
    masonry((x, y, w, h, c, k) => rect(x, y, w, h, c, { ...k, e: m.e }), { x: x0, y: 0, w: x1 - x0, h: depth }, { lip: false, seed });
    // The corbel table under it: a moulding and a row of small brackets.
    rect(x0, depth, x1 - x0, 2, STONE.lipShade, { ...m, ny: 0.5 }); rect(x0, depth + 2, x1 - x0, 1, STONE.dark, m);
    for (let x = x0 + 6; x < x1 - 6; x += 12) { rect(x, depth + 3, 5, 2, STONE.base, m); rect(x + 1, depth + 5, 3, 2, STONE.dark, m); }
    for (let x = x0 + 14, i = 0; x < x1 - 8; i++) { ivy(x, depth + 2, 8 + Math.floor(hash(seed, i, 3) ** 2 * 30), i + 3); x += 18 + Math.floor(hash(seed, i, x0) * 70); }
    // Its broken edge, stepping up and out over the gap.
    const e = end > 0 ? x1 : x0; let reach = 0;
    for (let y = depth + 6; y > 0; y -= 4) { reach += 3 + Math.floor(hash(seed, y, 5) * 9); rect(end > 0 ? e : e - reach, y - 4, reach, 4, STONE.base, m); rect(end > 0 ? e + reach - 1 : e - reach, y - 4, 1, 4, STONE.lipShade, m); rect(end > 0 ? e : e - reach, y - 1, reach, 1, STONE.mortar, m); }
    ivy(e + end * 4, depth + 4, 34 + (seed % 17), 9); ivy(e + end * 13, depth, 20, 12);
    // A rib still springing from the wall's head, out over the gap, broken off where the vault went.
    const s = archSpans(150, 84), foot = depth + 84;
    for (let j = 0; j < s.length; j++) { const r = s[j]; if (!r) continue; const y = foot - s.length + j; if (y < 0) continue; const t = Math.round(r[0]); if (t > 58) continue; const x = end > 0 ? e + t - 6 : e - t; rect(x, y, 7, 1, STONE.base, back); rect(end > 0 ? x + 6 : x, y, 1, 1, STONE.lipShade, back); if (y % 9 === 0) rect(x, y, 7, 1, STONE.mortar, back); }
    rect(end > 0 ? e - 8 : e - 2, foot, 10, 3, STONE.lipShade, back); rect(end > 0 ? e - 6 : e, foot + 3, 6, 5, STONE.base, back);
  }
  // The beams: from each side as far as the last chain it carries.
  const held = chains.filter(x => x > a && x < b).sort((p, q) => p - q), mid = held.length > 1 ? held.reduce((best, x, i) => (i && x - held[i - 1] > best[1] - best[0] ? [held[i - 1], x] : best), [0, 0]) : [0, 0];
  for (const x of held) for (let y = 6; y < depth + 2; y += 4) { rect(x - 1, y, 3, 2, IRON.base, m); rect(x, y + 2, 1, 2, IRON.base, m); } // down to where the chain itself begins
  const cut = (mid[0] + mid[1]) / 2 || (a + b) / 2, west = held.filter(x => x <= cut).at(-1), east = held.find(x => x > cut);
  for (const [x0, x1, tip] of [west !== undefined && [a, west + 13, 1], east !== undefined && [east - 13, b, -1]].filter(Boolean)) {
    rect(x0, 0, x1 - x0, 6, STONE.base, m); rect(x0, 5, x1 - x0, 1, STONE.dark, m); rect(x0, 6, x1 - x0, 1, STONE.lipShade, { ...m, ny: 0.5 });
    for (let x = x0 + 9; x < x1 - 4; x += 19) rect(x, 0, 1, 5, STONE.mortar, m);
    const t = tip > 0 ? x1 : x0; for (let k = 0; k < 3; k++) rect(tip > 0 ? t : t - 3 - k * 2, k * 2, 3 + k * 2 - (tip > 0 ? k * 3 : 0), 2, STONE.base, m);
    for (let x = x0 + 20, i = 0; x < x1 - 6; i++) { if (!held.some(h => Math.abs(h - x) < 6)) ivy(x, 6, 6 + Math.floor(hash(seed, i, x0 + 1) ** 2 * 26), i + 5); x += 24 + Math.floor(hash(seed, i, 8) * 60); }
  }
}
