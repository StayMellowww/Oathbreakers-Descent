// The Great Door, drawn in code (Milestone 4.2) against the locks in refs/locked/: door-ring.png (the
// Ring across the seam, its seven locks spaced round it, the medallion arc), door-leaves.png (two flat
// plank leaves with iron straps and a hard seam, a chain from each lock to a leaf), door-lit.png (the
// lit medallions' blaze) and door-hall.png (the hall). Critic notes: docs/reviews/m04/refs/critic-r1.md.
// The Ring, its sockets and locks are the crossing's own art (ring-art.js) at the Door's centre; the
// locks are the game's dark iron padlocks, never gold. Everything shown comes from the save (door.js).
import { RELICS } from "./armory.js";
import { GREAT_DOOR, OPENING, doorState, medallionPosition, openingPhase } from "./door.js";
import { LOCK, RELIC_GLOW, RING, lockPosition, ringBand, ringIron, ringLocks, socketPosition } from "./ring-art.js";
import { arch, archSpans, banner, chain, hash, IRON, STONE } from "./materials.js";
import { ringAt } from "./ending-road.js";
import { cacheOrdered, candleCluster } from "./hub-detail.js";

const WOOD = [0.17, 0.10, 0.11], WOOD_DARK = [0.09, 0.055, 0.07], WOOD_LIGHT = [0.25, 0.15, 0.16];
const WALL = [0.12, 0.115, 0.20], WALL_DARK = [0.075, 0.07, 0.13], WALL_LIGHT = [0.19, 0.18, 0.30];
const STATUE = [0.40, 0.41, 0.50], STATUE_DARK = [0.22, 0.23, 0.31], STATUE_LIGHT = [0.62, 0.64, 0.75];
const AMBER = [1.0, 0.62, 0.26], AMBER_DEEP = [0.50, 0.22, 0.07], GLYPH_LIT = [1.0, 0.92, 0.74];
const LINK = [0.40, 0.40, 0.52], LINK_LIGHT = [0.62, 0.60, 0.76];
// The colours the verifier looks for (tools/door-routes.mjs).
export const DOOR_INK = { glyphLit: GLYPH_LIT, glyphDark: null, link: LINK, linkLight: LINK_LIGHT };
const DARK_DISC = [0.12, 0.11, 0.19], GLYPH_DARK = [0.56, 0.50, 0.74], FRAME_LIT = [0.58, 0.55, 0.80];
DOOR_INK.glyphDark = GLYPH_DARK;

// The seven Sins' glyphs, 7×7, in wing order: Wrath's flame, Pride's wings, Gluttony's chalice,
// Sloth's hourglass, Greed's crown, Envy's eye, Lust's heart.
const GLYPHS = [
  ["...#...", "..##...", "..###..", ".#####.", ".##.##.", ".#...#.", "..###.."],
  [".......", "#.....#", "##...##", "###.###", ".#####.", "..###..", "...#..."],
  ["#######", "#.....#", ".#...#.", "..###..", "...#...", "...#...", ".#####."],
  ["#######", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#####.", "#######"],
  [".......", "#..#..#", "##.#.##", "#######", "#.###.#", "#######", "......."],
  [".......", "..###..", ".#...#.", "#..#..#", ".#...#.", "..###..", "......."],
  [".......", ".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."],
];

// ---- The facade the Door is set in ----------------------------------------------------------------

// A dark wall from the vault to the dais, coursed, with a pointed gable rising off the frame top,
// a pinnacled buttress at each end, and a tall niche behind each guardian.
function facade(rect) {
  const { x, feet } = GREAT_DOOR, x0 = x - 164, x1 = x + 164, m = { z: 0.3 }, lit = { ...m, nx: -0.6 };
  rect(x0, 0, x1 - x0, feet, WALL, m);
  for (let y = 7, row = 0; y < feet; y += 8, row++) {
    rect(x0, y, x1 - x0, 1, WALL_DARK, m);
    for (let bx = x0 + (row % 2) * 11; bx < x1; bx += 22) rect(bx, y - 7, 1, 7, WALL_DARK, m);
  }
  // Buttresses: stepped piers at both ends, each topped by a pinnacle that runs off the top.
  for (const bx of [x0 - 14, x1 - 2]) {
    rect(bx, 0, 16, feet, WALL_LIGHT, m);
    rect(bx, 0, 1, feet, STONE.lipShade, lit);
    rect(bx + 14, 0, 2, feet, WALL_DARK, m);
    for (const y of [70, 150]) { rect(bx - 3, y, 22, 4, WALL_LIGHT, m); rect(bx - 3, y, 22, 1, STONE.lipShade, { ...m, ny: -0.8 }); }
  }
  // The gable: two raking copings meeting off the frame top, with a blind tracery row under them.
  for (let j = 0; j < 150; j++) {
    const y = 120 - j, dx = Math.round(j * 1.05);
    if (y < -4) break;
    for (const s of [-1, 1]) { rect(x + s * (150 - dx) - (s > 0 ? 3 : 0), y, 4, 1, WALL_LIGHT, m); rect(x + s * (150 - dx) - (s > 0 ? 0 : -3), y, 1, 1, STONE.lipShade, lit); }
  }
  // Guardian niches: pointed recesses, darker inside, with a lit rim.
  for (const s of [-1, 1]) {
    const nx = x + s * 150 - 26;
    arch(rect, nx - 3, 78, 58, 162, WALL_LIGHT, m);
    arch(rect, nx, 81, 52, 159, WALL_DARK, { z: 0.31 });
    rect(nx + 2, 120, 1, 120, STONE.lipShade, { ...m, nx: 0.5 });
  }
}

// The archivolt round the leaves: stepped pointed rings, jamb shafts with capitals, a keystone.
function archivolt(rect) {
  const { x, feet, half, height } = GREAT_DOOR, m = { z: 0.29 };
  const w = half * 2, top = feet - height;
  for (const [grow, c] of [[22, STONE.dark], [18, STONE.base], [12, STONE.lipShade], [8, STONE.dark], [5, STONE.base], [2, IRON.dark]]) {
    arch(rect, x - half - grow, top - grow, w + grow * 2, height + grow, c, m);
  }
  // Jamb shafts: a lit roll on each side from the dais to the springing, capped.
  const spring = feet - height + Math.round(Math.sqrt((w * 0.8) ** 2 - (w * 0.8 - w / 2) ** 2));
  for (const s of [-1, 1]) {
    const jx = x + s * (half + 12) - 2;
    rect(jx, spring, 4, feet - spring, STONE.lipShade, { ...m, nx: -0.5 * s });
    rect(jx + (s < 0 ? 0 : 3), spring, 1, feet - spring, STONE.lip, { ...m, nx: -0.7 * s });
    rect(jx - 3, spring - 4, 10, 4, STONE.base, m);
    rect(jx - 3, spring - 4, 10, 1, STONE.lip, { ...m, ny: -0.8 });
    rect(jx - 3, feet - 6, 10, 6, STONE.base, m);
  }
  rect(x - 4, top - 24, 9, 8, STONE.base, m);
  rect(x - 4, top - 24, 9, 1, STONE.lip, { ...m, ny: -0.8 });
  // The threshold: a worn sill across the dais.
  rect(x - half - 6, feet - 3, w + 12, 3, STONE.base, m);
  rect(x - half - 6, feet - 3, w + 12, 1, STONE.lip, { ...m, ny: -0.85 });
}

// The two leaves: vertical planks inside the pointed head, a hard dark seam, iron straps with rivets,
// strap hinges at the outer edges, and a ring pull on each leaf below the Ring.
function leaves(rect) {
  const { x, feet, half, height } = GREAT_DOOR, w = half * 2, x0 = x - half, top = feet - height, m = { z: 0.25 };
  archSpans(w, height).forEach((span, j) => {
    if (!span) return;
    const y = top + j;
    for (let px = span[0]; px < span[1]; px += 1) {
      const plank = Math.floor(px / 8), edge = px % 8 === 0, seam = px === half - 1 || px === half;
      if (seam) { rect(x0 + px, y, 1, 1, [0.02, 0.015, 0.03], m); continue; }
      if (edge) { rect(x0 + px, y, 1, 1, WOOD_DARK, m); continue; }
      const grain = hash(plank, Math.floor(j / 5)) > 0.82 && px % 8 === 4;
      const c = grain ? WOOD_DARK : hash(plank, 7) > 0.5 ? WOOD : WOOD_LIGHT.map((v, i) => (v + WOOD[i]) / 2);
      rect(x0 + px, y, 1, 1, c, px % 8 === 1 ? { ...m, nx: -0.4 } : m);
    }
  });
  // Iron straps across both leaves, broken at the seam, with rivets.
  const spans = archSpans(w, height);
  for (const y of [feet - 20, feet - 62, top + 70, top + 38]) {
    const span = spans[y - top];
    if (!span) continue;
    for (const [a, b] of [[span[0] + 1, half - 2], [half + 2, span[1] - 1]]) {
      rect(x0 + a, y, b - a, 4, IRON.base, m);
      rect(x0 + a, y, b - a, 1, IRON.light, { ...m, ny: -0.6 });
      for (let rx = a + 3; rx < b - 1; rx += 7) rect(x0 + rx, y + 2, 1, 1, IRON.light, m);
    }
  }
  // Strap hinges: long iron tongues from the outer edges, ending in a split curl.
  for (const y of [feet - 46, top + 58]) {
    const span = spans[y - top];
    if (!span) continue;
    for (const s of [-1, 1]) {
      const from = s < 0 ? x0 + span[0] : x0 + span[1] - 34;
      rect(from, y, 34, 3, IRON.dark, m);
      rect(from, y, 34, 1, IRON.light, m);
      const tip = s < 0 ? from + 34 : from - 3;
      rect(tip, y - 2, 3, 2, IRON.base, m); rect(tip, y + 3, 3, 2, IRON.base, m);
    }
  }
  // Ring pulls, hanging from bosses low on each leaf.
  for (const s of [-1, 1]) {
    const px = x + s * 30, py = feet - 34;
    rect(px - 2, py - 2, 5, 5, IRON.base, m);
    rect(px - 2, py - 2, 5, 1, IRON.light, m);
    for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; rect(Math.round(px + Math.cos(t) * 5), Math.round(py + 7 + Math.sin(t) * 5), 1, 1, IRON.light, m); }
  }
}

// Where each lock's chain is stapled: on the stone jamb shaft on its side, at about the lock's own
// height, or (the top lock) on the archivolt's inner ring above the head. The chains run 25-55 px
// out from the Ring to the frame, so the seven of them visibly hold the leaves shut.
const STAPLES = [[0, 64], [1, 122], [1, 196], [1, 226], [-1, 226], [-1, 196], [-1, 122]];
export function stapleFor(i) {
  const { x, half } = GREAT_DOOR, [side, y] = STAPLES[i];
  return { x: side ? x + side * (half + 12) : x, y };
}

// A taut chain of 2 px links from (x0, y0) to (x1, y1): open links face-on, the next edge-on.
function linkLine(rect, x0, y0, x1, y1, m) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 3));
  for (let k = 0; k <= n; k++) {
    const u = k / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u);
    if (k % 2) { rect(x - 1, y - 1, 2, 2, LINK, m); rect(x - 1, y - 1, 1, 1, LINK_LIGHT, m); }
    else { rect(x - 1, y - 1, 3, 3, IRON.dark, m); rect(x - 1, y - 1, 2, 1, LINK_LIGHT, m); rect(x, y, 1, 1, LINK, m); }
  }
}

// The chains that hold the leaves. An intact lock is chained taut to its staple on the frame. A
// broken lock's chain has fallen: a short end still hangs from the staple, and the rest lies coiled
// on the dais below it.
// A lock breaking (game.lockBreak) keeps its chain taut until the snap, then the chain drops from the
// Ring to the dais over FALL ticks before it lies in its heap.
const FALL = 16;
function lockChains(rect, locks, tick, breaking = null) {
  const { ring, feet, x } = GREAT_DOOR, m = { z: 0.24 };
  for (let i = 0; i < 7; i++) {
    const s = stapleFor(i), p = lockPosition(i, ring);
    const since = breaking?.wing === i ? breaking.age - LOCK.shake : null;
    if (since !== null && since >= 0 && since < FALL) {
      // Falling: torn from the staple and the Ring at once, the whole length drops under gravity to the
      // dais, where it lands in its heap.
      const u = (since + 1) / FALL, low = Math.max(s.y, p.y - 8), dy = Math.round((feet - 4 - low) * u * u);
      rect(s.x - 3, s.y - 3, 7, 6, IRON.dark, m);
      rect(s.x - 2, s.y - 2, 5, 4, IRON.base, m);
      linkLine(rect, s.x, s.y + dy, p.x, p.y - 8 + dy, m);
      continue;
    }
    // The staple: an iron eye leaded into the stone.
    rect(s.x - 3, s.y - 3, 7, 6, IRON.dark, m);
    rect(s.x - 2, s.y - 2, 5, 4, IRON.base, m);
    rect(s.x - 2, s.y - 2, 5, 1, IRON.light, m);
    if (!locks.has(i)) { linkLine(rect, s.x, s.y, p.x, p.y - 8, m); continue; }
    linkLine(rect, s.x, s.y + 3, s.x + Math.round(Math.sin(tick * 0.03 + i)), s.y + 9, m);
    // The fallen length, heaped on the threshold under its lock.
    chainHeap(rect, heapX(i), feet, since === null ? null : since - FALL);
  }
}

// Where a lock's fallen chain lies: straight under the lock, a little toward its own side.
function heapX(i) {
  const { ring, x } = GREAT_DOOR, p = lockPosition(i, ring);
  return i === 0 ? x : p.x + (p.x > x ? 4 : -4);
}

// A heap of chain on the dais: three courses of links (about 16 x 6 px), each link lit lavender on
// its top edge, on a dark contact shadow, with one end trailing off. Just landed (`since` ticks), a
// mauve puff of dust rises round it.
function chainHeap(rect, hx, feet, since = null) {
  const m = { z: 0.21 };
  rect(hx - 10, feet - 1, 21, 1, [0.03, 0.03, 0.05], m);
  for (const [w, dy] of [[17, 3], [12, 5], [7, 7]]) for (let k = 0; k < w; k += 3) {
    const lx = hx - (w >> 1) + k;
    rect(lx, feet - dy, 3, 2, LINK, m);
    rect(lx, feet - dy, 3, 1, FRAME_LIT, { ...m, e: 0.12 });
    rect(lx + 2, feet - dy + 1, 1, 1, IRON.dark, m);
  }
  linkLine(rect, hx + 9, feet - 2, hx + 16, feet - 1, m);
  if (since !== null && since >= 0 && since < 8) {
    const u = since / 8;
    for (let k = -3; k <= 3; k++) {
      const h = Math.max(1, Math.round((3 - Math.abs(k)) * (1 - u) + 2 * u));
      rect(hx + k * Math.round(4 + 6 * u), feet - 3 - Math.round(5 * u) - h, 3, h, [0.56, 0.50, 0.70], { z: 0.2, e: 0.1 * (1 - u) });
    }
  }
}

// ---- The medallions ---------------------------------------------------------------------------------

// One Sin's medallion on the facade: a spiked iron frame lit lavender on its top and left, a disc and
// the Sin's glyph at 2 px a cell. Dark, the disc is cold iron and the glyph dim mauve, with no glow;
// lit (its Keeper dead), the disc burns amber and the glyph shines.
function medallion(rect, i, lit, tick, blaze = 0, rays = blaze) {
  const { x, y } = medallionPosition(i), R = GREAT_DOOR.arc.size, m = { z: 0.27 };
  rect(x - 4, y + R + 2, 9, 4, IRON.dark, m);
  for (let k = 0; k < 8; k++) {
    const t = k * Math.PI / 4 + Math.PI / 8, litSide = Math.cos(t) < 0.3 && Math.sin(t) < 0.3;
    for (let r = R; r < R + 5; r++) {
      const w = r < R + 3 ? 2 : 1;
      rect(Math.round(x + Math.cos(t) * r), Math.round(y + Math.sin(t) * r), w, w, r >= R + 3 && litSide ? FRAME_LIT : IRON.base, m);
    }
  }
  // Blazing (the Door opening), the disc and glyph burn hotter and a corona of rays stands round it.
  const pulse = (0.9 + 0.1 * Math.sin(tick * 0.06 + i * 1.3)) * (1 + 0.8 * blaze);
  if (lit && rays > 0) for (let k = 0; k < 16; k++) {
    const t = k * Math.PI / 8 + tick * 0.01, len = Math.round((3 + (k % 2) * 3) * rays);
    for (let r = R + 6; r < R + 6 + len; r++) rect(Math.round(x + Math.cos(t) * r), Math.round(y + Math.sin(t) * r), 1, 1, AMBER, { z: 0.27, e: 0.6 * blaze * (1 - (r - R - 6) / (len + 1)) });
  }
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > R + 0.4) continue;
    if (d > R - 2.5) {
      // A closed iron ring: its outer edge lit all round, brightest on the upper left.
      const upLeft = dx + dy < -R * 0.4;
      if (d > R - 1) rect(x + dx, y + dy, 1, 1, upLeft ? FRAME_LIT : IRON.light, upLeft ? { ...m, e: 0.08 } : m);
      else rect(x + dx, y + dy, 1, 1, IRON.dark, m);
      continue;
    }
    if (!lit) { rect(x + dx, y + dy, 1, 1, d < R - 4 ? DARK_DISC : IRON.dark, m); continue; }
    // Lit: a deep amber disc with a bright inner ring, so the glyph stands out against it.
    const k = d / (R - 2.5), ringLit = k > 0.74;
    rect(x + dx, y + dy, 1, 1, ringLit ? AMBER : AMBER_DEEP, { z: 0.27, e: (ringLit ? 0.55 : 0.22) * pulse });
  }
  const g = GLYPHS[i];
  for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 7; gx++) {
    if (g[gy][gx] !== "#") continue;
    rect(x - 7 + gx * 2, y - 7 + gy * 2, 2, 2, lit ? GLYPH_LIT : GLYPH_DARK, lit ? { z: 0.27, e: 0.75 * pulse } : { z: 0.27, e: 0.08 });
  }
}

// ---- The guardians ---------------------------------------------------------------------------------

// A hooded guardian, twice the crossing's saint, on a stepped plinth in its niche: a pointed hood with
// a dark face, a mantle over broad shoulders, both arms bent down to the hands folded on a greatsword's
// pommel at the chest, the wide crossguard standing out past the waist, the blade running down the
// robe to the hem. The gaps between the arms and the body show the niche behind, so the figure reads
// as a figure. Lit from the upper left.
function guardian(rect, x, base, door = 1) {
  const m = { z: 0.28 }, lit = { ...m, nx: -0.7, ny: -0.3 }, shade = { ...m, nx: 0.7 };
  rect(x - 22, base - 6, 45, 6, STONE.base, m);
  rect(x - 22, base - 6, 45, 1, STONE.lip, { ...m, ny: -0.85 });
  rect(x - 18, base - 26, 37, 20, STONE.base, m);
  rect(x - 18, base - 26, 1, 20, STONE.lip, lit);
  rect(x + 16, base - 26, 3, 20, STONE.dark, shade);
  rect(x - 13, base - 22, 27, 12, STONE.dark, m);
  rect(x - 20, base - 29, 41, 3, STONE.base, m);
  rect(x - 20, base - 29, 41, 1, STONE.lip, { ...m, ny: -0.85 });
  const foot = base - 29, H = 108, top = foot - H;
  // Each row: the body, a lit edge on the left, a shaded edge on the right, and a 1 px lavender rim
  // on the side toward the Door, so the figure stands off the wall.
  const row = (y, l, r, body = STATUE) => {
    rect(x + l, y, r - l + 1, 1, body, m);
    rect(x + l, y, 1, 1, STATUE_LIGHT, lit);
    rect(x + r - 1, y, 2, 1, STATUE_DARK, shade);
    rect(door > 0 ? x + r + 1 : x + l - 1, y, 1, 1, FRAME_LIT, { ...m, e: 0.06 });
  };
  // The robe: hem flare to a narrow waist under the arms, then the chest.
  for (let y = foot - 1; y >= foot - 70; y--) {
    const u = (foot - y) / 70, h = u < 0.08 ? 18 : Math.round(17 - u * 8);
    row(y, -h, h);
  }
  // Shoulders and mantle: broad, falling into the sleeves.
  for (let j = 0; j < 12; j++) { const h = 11 + Math.min(6, j); row(foot - 82 + j, -h, h); }
  // The arms: each sleeve runs from the shoulder down and in to the hands at the chest, apart from the
  // body, so the niche shows between them.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const cx = s * (17 - Math.round(j * 0.45)), y = foot - 72 + j;
      rect(x + cx - 3, y, 7, 1, j < 3 ? STATUE : s < 0 ? STATUE : STATUE_DARK, s < 0 ? lit : shade);
      rect(x + cx + (s < 0 ? -3 : 3), y, 1, 1, s < 0 ? STATUE_LIGHT : STATUE_DARK, s < 0 ? lit : shade);
    }
    // The gap between the sleeve and the robe: the niche's dark shows through.
    for (let j = 6; j < 20; j++) rect(x + s * (13 - Math.round(j * 0.25)), foot - 72 + j, 1, 1, [0.04, 0.035, 0.07], m);
  }
  // Neck and hood: a narrow neck, the hood's dome, and its pointed peak.
  rect(x - 5, foot - 86, 11, 4, STATUE_DARK, m);
  // The hood rises to a point, swells round the head and falls in folds onto the shoulders.
  for (let j = 0; j < 30; j++) {
    const h = j < 16 ? Math.round(1 + 9 * (j / 16) ** 0.7) : j < 24 ? 10 : 10 + (j - 23);
    row(top - 6 + j, -h, h);
  }
  // The face: a pointed arch of shadow under the brow of the hood.
  for (let j = 0; j < 13; j++) {
    const half = j < 4 ? Math.round(j * 1.2) : 4 - (j > 10 ? 1 : 0);
    rect(x - half, top + 4 + j, half * 2 + 1, 1, [0.04, 0.04, 0.07], m);
  }
  rect(x - 6, top + 2, 5, 1, STATUE_LIGHT, { ...m, ny: -0.6 });
  // The folds of the hood where it meets the mantle.
  for (const fx of [-8, -4, 5, 9]) rect(x + fx, top + 15, 1, 8, STATUE_DARK, m);
  // Folds in the robe.
  for (const [fx, len] of [[-11, 30], [-6, 44], [7, 40], [12, 26]]) rect(x + fx, foot - len, 1, len - 2, STATUE_DARK, m);
  rect(x - 17, foot - 2, 35, 2, STATUE_DARK, m);
  // The greatsword: blade from under the guard to the hem, a wide guard past the waist, grip, pommel,
  // and the folded hands over the pommel.
  rect(x - 1, foot - 46, 3, 44, STATUE_LIGHT, lit);
  rect(x + 2, foot - 46, 1, 44, STATUE_DARK, m);
  rect(x - 16, foot - 49, 33, 3, [0.74, 0.75, 0.86], { ...m, ny: -0.6, e: 0.04 });
  rect(x - 16, foot - 47, 33, 1, STATUE_DARK, m);
  rect(x - 17, foot - 50, 3, 5, STATUE, m); rect(x + 15, foot - 50, 3, 5, STATUE_DARK, m);
  rect(x - 1, foot - 56, 3, 7, STATUE_DARK, m);
  rect(x - 6, foot - 64, 13, 8, STATUE, m);
  rect(x - 6, foot - 64, 13, 1, STATUE_LIGHT, { ...m, ny: -0.6 });
  rect(x + 4, foot - 63, 3, 7, STATUE_DARK, m);
  rect(x - 2, foot - 67, 5, 3, [0.74, 0.75, 0.86], { ...m, e: 0.04 });
  // Frost on the shoulders and the hood.
  rect(x - 16, foot - 83, 7, 1, [0.80, 0.80, 0.92], { ...m, e: 0.08 });
  rect(x - 6, top + 2, 4, 1, [0.80, 0.80, 0.92], { ...m, e: 0.08 });
}

// A chain hung between two vault points, sagging between them.
function sagChain(rect, x0, y0, x1, y1, sag, m = { z: 0.27 }) {
  const n = Math.round(Math.abs(x1 - x0) / 2);
  for (let k = 0; k <= n; k++) {
    const u = k / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + sag * 4 * u * (1 - u));
    rect(x, y, k % 2 ? 1 : 2, 2, k % 2 ? LINK_LIGHT : LINK, m);
    if (!(k % 2)) rect(x, y + 2, 2, 1, IRON.dark, m);
  }
}

// An iron candle stand on the dais: a tripod foot, a twisted post and a drip pan with candles.
function candleStand(rect, x, feet, h, tick, seed) {
  const m = { z: 0.22 }, top = feet - h;
  rect(x - 7, feet - 2, 15, 2, IRON.base, m);
  rect(x - 7, feet - 2, 15, 1, IRON.light, m);
  rect(x - 4, feet - 5, 9, 3, IRON.dark, m);
  for (let y = top + 3; y < feet - 5; y++) rect(x + ((y >> 2) % 2 ? 0 : 1), y, 2, 1, (y >> 2) % 2 ? IRON.light : IRON.base, m);
  rect(x - 3, top + 12, 7, 3, IRON.base, m);
  rect(x - 8, top, 17, 3, IRON.base, m);
  rect(x - 8, top, 17, 1, IRON.light, m);
  rect(x - 6, top + 3, 13, 1, IRON.dark, m);
  candleCluster(rect, x, top, tick, seed, 3);
}

// The dais's front, under the Vessel's feet from the stair to the east wall: a moulded cornice,
// a blind arcade of pointed panels with dark recesses, and a stepped plinth at the foot.
function daisFace(rect) {
  const { feet } = GREAT_DOOR, x0 = 864, x1 = 1280, m = { z: 0.2 };
  rect(x0, feet, x1 - x0, 3, STONE.light, m);
  rect(x0, feet + 3, x1 - x0, 1, STONE.mortar, m);
  rect(x0, feet + 5, x1 - x0, 2, STONE.base, m);
  rect(x0, feet + 7, x1 - x0, 1, STONE.dark, m);
  for (let ax = x0 + 12; ax + 26 < x1; ax += 36) {
    const y = feet + 18, w = 22, h = 64;
    // Shafts each side, then the pointed recess.
    rect(ax - 3, y, 3, h, STONE.light, { ...m, nx: -0.6 });
    rect(ax + w, y, 3, h, STONE.dark, { ...m, nx: 0.6 });
    for (let j = 0; j < h; j++) {
      const u = j < 14 ? Math.sqrt(1 - ((14 - j) / 14) ** 2) : 1, half = Math.round(u * w / 2);
      if (half < 1) continue;
      rect(ax + w / 2 - half, y + j, half * 2, 1, j < 3 ? STONE.base : WALL_DARK, m);
    }
    rect(ax + 2, y + 16, 1, h - 18, WALL, m);
    rect(ax - 4, y + h, w + 8, 3, STONE.light, m);
    rect(ax - 4, y + h, w + 8, 1, STONE.lip, { ...m, ny: -0.85 });
  }
  for (const [y, inset] of [[feet + 92, 0], [feet + 100, -4]]) {
    rect(x0 + inset, y, x1 - x0 - inset, 2, STONE.lip, { ...m, ny: -0.85 });
    rect(x0 + inset, y + 2, x1 - x0 - inset, 6, STONE.base, m);
  }
}

// ---- The opening (4.4) ---------------------------------------------------------------------------

// Through the open leaves: a dark indigo passage. Its pointed vault recedes in ribbed rings, each
// narrower and darker; the floor rises in shallow steps to a sealed gate at the end, iron bars under
// a pointed head with a dim seal on them. It is lit only faintly, from beyond the gate.
const DEEP = [0.05, 0.045, 0.11], RIB = [0.27, 0.24, 0.44], RIB_LIT = [0.44, 0.40, 0.66];
function passage(rect, glow) {
  const { x, feet, half, height } = GREAT_DOOR, m = { z: 0.32 };
  arch(rect, x - half, feet - height, half * 2, height, DEEP, m);
  for (let d = 1; d <= 5; d++) {
    const k = 1 - d * 0.13, w = Math.round(half * 2 * k), h = Math.round(height * (1 - d * 0.11)), base = feet - d * 3;
    const dim = 1 - d * 0.12;
    arch(rect, x - (w >> 1) - 1, base - h - 1, w + 2, h + 1, RIB.map(v => v * dim), { z: 0.32 + d * 0.01 });
    arch(rect, x - (w >> 1), base - h, w, h, DEEP.map(v => v * (1 - d * 0.08)), { z: 0.32 + d * 0.01 });
    rect(x - (w >> 1), base - 1, w, 1, RIB_LIT.map(v => v * dim), { z: 0.32 + d * 0.01, ny: -0.8 });
  }
  // The sealed gate at the end.
  const gw = 40, gh = 70, gx = x - gw / 2, gb = feet - 18;
  arch(rect, gx - 3, gb - gh - 3, gw + 6, gh + 3, RIB, { z: 0.4 });
  arch(rect, gx, gb - gh, gw, gh, [0.10, 0.08, 0.20], { z: 0.4, e: 0.05 * glow });
  for (let bx = gx + 3; bx < gx + gw - 2; bx += 5) rect(bx, gb - gh + 14, 2, gh - 14, IRON.base, { z: 0.39 });
  for (const by of [gb - 46, gb - 22]) rect(gx + 1, by, gw - 2, 2, IRON.base, { z: 0.39 });
  for (let a = 0; a < 24; a++) {
    const t = a / 24 * Math.PI * 2;
    rect(Math.round(x + Math.cos(t) * 7), Math.round(gb - 34 + Math.sin(t) * 7), 1, 1, FRAME_LIT, { z: 0.39, e: 0.2 * glow });
  }
  rect(x - 1, gb - 37, 3, 6, FRAME_LIT, { z: 0.39, e: 0.25 * glow });
}

// A rect that draws onto a swinging leaf. Each leaf turns inward on its hinge at the jamb: at k (1
// shut, OPENING.leaf fully open) its face is foreshortened toward the hinge, its far edge drawn a
// little shorter (perspective), and it darkens as it turns from the hall's light. `split` first moves
// each half of anything on the seam apart (the Ring cracking in two).
function onLeaves(rect, k, split = 0, dark = 0.3, grade = true) {
  const { x, feet, half, height } = GREAT_DOOR, mid = feet - height / 2;
  return (rx, ry, w, h, c, m) => {
    const side = rx + w / 2 < x ? -1 : 1, hinge = x + side * half, shift = side * split;
    const a = rx + shift, b = rx + w + shift;
    const na = hinge + (a - hinge) * k, nb = hinge + (b - hinge) * k;
    const u = Math.min(1, Math.abs((a + b) / 2 - hinge) / (half * 2)), squash = 1 - 0.22 * (1 - k) * u;
    const ny = mid + (ry - mid) * squash, nh = Math.max(1, Math.round(h * squash));
    const shade = (1 - dark * (1 - k) / (1 - OPENING.leaf)) * (grade ? 1 - 0.3 * u * (1 - k) / (1 - OPENING.leaf) : 1);
    rect(Math.round(Math.min(na, nb)), Math.round(ny), Math.max(1, Math.round(Math.abs(nb - na))), nh, c.map(v => v * (k >= 1 ? 1 : shade)), m);
  };
}

// Ending B (5.10): white cracks run through the Ring's two halves, then it goes to pieces and lies where it fell.
const ringSpot = (i, k, apart) => {
  const { x, half, ring } = GREAT_DOOR, a = (i + 0.5) / 22 * Math.PI * 2, r = (RING.inner + RING.outer) / 2, rx = ring.x + Math.cos(a) * r, side = rx < x ? -1 : 1, hinge = x + side * half;
  return { x: hinge + (rx + side * apart - hinge) * k, y: ring.y + Math.sin(a) * r, side };
};
function ringCracks(rect, t, k, apart) {
  for (let i = 0; i < 22 * t; i++) { const p = ringSpot(i * 7 % 22, k, apart); for (let j = -5; j <= 5; j += 2) rect(Math.round(p.x + (hash(i, j) - 0.5) * 5), Math.round(p.y + j), 1, 2, [0.96, 0.92, 1.0], { z: 0.21, e: 0.5 + 0.8 * t }); }
}
function ringWreck(rect, age, k, apart) {
  const flash = 1 - age / 26, { feet, ring, x } = GREAT_DOOR;
  if (flash > 0) for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, r = 30 + age * 5; rect(Math.round(x + Math.cos(a) * r), Math.round(ring.y + Math.sin(a) * r), 2, 1, [0.96, 0.92, 1.0], { z: 0.2, e: 1.2 * flash }); }
  for (let i = 0; i < 44; i++) {
    const p = ringSpot(i % 22 + (i >= 22 ? 0.5 : 0), k, apart), vx = p.side * (0.25 + hash(i, 3) * 1.1), vy = -1.2 - hash(i, 4) * 1.6, floor = feet - 2 - (i % 3), w = 4 + Math.round(hash(i, 5) * 6), h = 4 + Math.round(hash(i, 6) * 5);
    const land = (-vy + Math.sqrt(vy * vy + 0.36 * Math.max(0, floor - p.y))) / 0.18, t = Math.min(age, land), hop = age > land ? Math.max(0, Math.sin(Math.min(1, (age - land) / 14) * Math.PI)) * 4 : 0;
    const X = Math.round(p.x + vx * t), Y = Math.round(Math.min(floor, p.y + vy * t + 0.09 * t * t) - hop);
    rect(X, Y - h, w, h, [0.27, 0.23, 0.34], { z: 0.21, e: 0.3 }); rect(X, Y - h, w, 1, [0.66, 0.56, 0.74], { z: 0.21, e: 0.45 }); rect(X, Y - 1, w, 1, IRON.dark, { z: 0.21 });
  }
}

// The whole Door group on the dais: facade, guardians, archivolt, leaves, the Ring with its sockets
// and locks, the chains to the leaves, the medallions, banners, hung chains and candles.
export function paintGreatDoor(rect, game, tick) {
  const { sockets, locks, lit } = doorState(game);
  const { x, feet, ring } = GREAT_DOOR;
  facade(rect);
  for (const s of [-1, 1]) {
    sagChain(rect, x + s * 50, 12, x + s * 170, 16, 34);
    sagChain(rect, x + s * 170, 16, x + s * 236, 10, 20);
    chain(rect, x + s * 120, 0, 34, { z: 0.27 });
  }
  banner(rect, x - 108, 14, 12, 78, tick, 1.4, { z: 0.27 });
  banner(rect, x + 96, 14, 12, 78, tick, 3.1, { z: 0.27 });
  guardian(rect, x - 150, feet, 1);
  guardian(rect, x + 150, feet, -1);
  archivolt(rect);
  // Opening (game.opening) or open (the save): the phases of 4.4.
  const ph = doorState(game).open ? { blaze: 1, split: 1, swing: 1 } : game.opening ? openingPhase(game.opening.age) : null;
  const k = ph ? 1 - (1 - OPENING.leaf) * ph.swing : 1, apart = ph ? Math.round(ph.split * 4) : 0;
  if (ph && ph.swing > 0) passage(rect, ph.swing);
  // Shut or standing open, the leaves and the Ring's iron never change: drawn once, then replayed. Only the opening redraws them.
  const still = !ph ? "shut" : ph.swing === 1 && ph.split === 1 ? "open" : null;
  const kept = (part, build) => (still ? cacheOrdered(rect, `door:${part}:${still}`, build) : build(rect));
  kept("leaves", rect => leaves(k < 1 ? onLeaves(rect, k) : rect));
  // Each turned leaf's free edge, lit: the thickness of the plank door catching the hall's light.
  if (k < 1) for (const s of [-1, 1]) {
    const { x: dx, feet: df, half, height } = GREAT_DOOR, hinge = dx + s * half, fx = Math.round(hinge + (dx - hinge) * k);
    const mid = df - height / 2, squash = 1 - 0.22 * (1 - k) * 0.5, top = Math.round(mid + (df - height + 4 - mid) * squash), bot = Math.round(mid + (df - mid) * squash);
    rect(s < 0 ? fx : fx - 3, top, 3, bot - top, WOOD_LIGHT, { z: 0.245, nx: -0.6 * s });
    rect(s < 0 ? fx + 2 : fx - 3, top + 8, 1, bot - top - 8, [0.66, 0.42, 0.32], { z: 0.245, e: 0.22 });
    rect(s < 0 ? fx + 2 : fx - 3, top, 1, 8, [0.44, 0.30, 0.26], { z: 0.245, e: 0.1 });
  }
  // While the Ring splits, light shows through the seam behind it.
  if (ph && ph.split > 0 && ph.swing < 0.25) {
    const { x: sx, feet: sf, height } = GREAT_DOOR, e = 0.9 * ph.split * Math.max(0, 1 - ph.swing * 4);
    rect(sx - 1, sf - height + 30, 2, height - 30, [0.62, 0.56, 0.86], { z: 0.245, e });
  }
  // Blazing while the Door opens; once it stands open they settle to a steady, brighter glow.
  const settled = doorState(game).open && !game.opening;
  for (let i = 0; i < 7; i++) medallion(rect, i, lit.has(i), tick, settled ? 0.4 : ph?.blaze ?? 0, settled ? 0 : ph?.blaze ?? 0);
  // A lock breaking now: its chain lets go at the snap; the Ring's own art heats and springs it.
  const breaking = game.lockBreak ?? null, fallen = new Set(locks);
  if (breaking && breaking.age >= LOCK.shake + FALL) fallen.add(breaking.wing);
  lockChains(rect, fallen, tick, breaking);
  const wreck = game.ending?.stage === "ring" ? ringAt(game.ending.age) : null;
  if (wreck?.fall !== null && wreck) ringWreck(rect, wreck.fall, k, apart, tick);
  else {
  const shiver = wreck?.shake ? ((game.ending.age >> 1) % 2 ? 1 : -1) * Math.round(wreck.shake) : 0, steady = rect;
  if (shiver) rect = (x, y, w, h, c, m) => steady(x + shiver, y, w, h, c, m);
  const onRing = ph ? onLeaves(rect, k, apart, 0.1) : rect;
  if (shiver) ringIron(onLeaves(rect, k, apart, 0.1), ring);
  else kept("ring", rect => ringIron(ph ? onLeaves(rect, k, apart, 0.1) : rect, ring));
  ringBand(onRing, sockets, tick, ring, false, false);
  // Split, each half of the band gets a lit inner rim and a dark outer edge, so it reads as an iron arc
  // on its turned leaf (not a dark band lost on dark wood).
  if (ph && ph.split > 0) {
    const sock = [0, 1, 2, 3, 4, 5, 6].map(i => socketPosition(i, ring)), onRim = onLeaves(rect, k, apart, 0, false);
    for (let dy = -RING.outer; dy <= RING.outer; dy++) for (let dx = -RING.outer; dx <= RING.outer; dx++) {
      if (!dx) continue;
      const d = Math.hypot(dx, dy), px = ring.x + dx, py = ring.y + dy;
      const rim = Math.abs(d - RING.inner) < 0.7, edge = Math.abs(d - RING.outer) < 0.7;
      if (!rim && !edge) continue;
      if (sock.some(s => Math.abs(s.x - px) < 6 && Math.abs(s.y - py) < 6)) continue;
      onRim(px, py, 1, 1, rim ? [0.56, 0.46, 0.64] : [0.34, 0.28, 0.42], { z: 0.218, e: rim ? 0.3 : 0.1 });
    }
  }
  ringLocks(onRing, { locksBroken: [...locks], lockBreak: breaking }, tick, ring);
  if (wreck?.crack) ringCracks(rect, wreck.crack, k, apart);
  rect = steady;
  }
  candleCluster(rect, x - 118, feet, tick, 41, 4);
  candleCluster(rect, x + 118, feet, tick, 42, 4);
  candleStand(rect, x - 188, feet, 46, tick, 43);
  candleStand(rect, x + 188, feet, 46, tick, 44);
  daisFace(rect);
}

// The Door's lights in world space: each lit medallion, each filled socket's Relic, the candles.
export function greatDoorLights(game, tick) {
  const { sockets, lit } = doorState(game);
  const { x, feet, ring } = GREAT_DOOR, lights = [];
  const ph = doorState(game).open ? { blaze: 1, swing: 1 } : game.opening ? openingPhase(game.opening.age) : { blaze: 0, swing: 0 };
  for (const i of lit) { const p = medallionPosition(i); lights.push({ x: p.x, y: p.y, radius: 48 + 22 * ph.blaze, color: AMBER, intensity: 0.9 + 0.8 * ph.blaze, shadow: false, medallion: i }); }
  // A faint cold light from beyond the sealed gate once the leaves part.
  if (ph.swing > 0) lights.push({ x, y: feet - 40, radius: 90, color: [0.55, 0.50, 0.95], intensity: 0.9 * ph.swing, shadow: false, passage: true });
  // The breaking lock glows as it heats and flares at the snap.
  const b = game.lockBreak;
  if (b && b.age >= LOCK.heat - 20 && b.age < LOCK.shake + 30) {
    const p = lockPosition(b.wing, ring), k = b.age < LOCK.shake ? (b.age - LOCK.heat + 20) / 36 : 1 - (b.age - LOCK.shake) / 30;
    lights.push({ x: p.x, y: p.y, radius: 50 + (b.age >= LOCK.shake ? 40 : 0), color: [1.0, 0.72, 0.42], intensity: 0.8 + 2.4 * Math.max(0, k), shadow: false, breaking: b.wing });
  }
  RELICS.forEach((relic, i) => {
    if (!sockets.has(relic.id)) return;
    const s = socketPosition(i, ring);
    lights.push({ x: s.x, y: s.y, radius: 36, color: RELIC_GLOW[relic.id], intensity: 1.1, shadow: false });
  });
  for (const [k, cx] of [x - 188, x + 188].entries()) lights.push({ x: cx, y: feet - 52, radius: 54, color: [1.0, 0.66, 0.32], intensity: 0.9 * (0.9 + 0.1 * hash(k + 5, Math.floor(tick / 4))), shadow: false });
  for (const [k, cx] of [x - 118, x + 118].entries()) lights.push({ x: cx, y: feet - 10, radius: 70, color: [1.0, 0.66, 0.32], intensity: 1.2 * (0.9 + 0.1 * hash(k, Math.floor(tick / 4))), shadow: false });
  // A faint cold wash on the leaves, so the Door reads even with every medallion dark.
  lights.push({ x, y: feet - 90, radius: 140, color: [0.58, 0.56, 0.86], intensity: 0.7, shadow: false });
  return lights;
}
