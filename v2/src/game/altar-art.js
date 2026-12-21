// Milestone 3.7 art: the Relic altar by a paid arch, the arch's chains, and the ritual. Drawn in
// code (AGENTS.md). The altar stands on the hall floor beside its arch: a stepped plinth with the
// Sin's sigil carved in its face and an iron spike out of its top, on which a given Relic stays
// impaled, glowing in its own colour.
import { RITE, altarAt, gateBarred } from "./altar.js";
import { hash, IRON, STONE } from "./materials.js";
import { RELIC_GLOW } from "./ring-art.js";
import { featherMote, lowNote } from "./pride-art.js";
import { bentPenny, coinMote, crownCells } from "./greed-art.js";
import { ARENA as HOARD } from "./midas.js";
import { SLOTH, SLOTH_DEEP, SLOTH_HOT, CHIME, hourglassCells, quietClapper, sandMote } from "./sloth-art.js";
import { ARENA as DORMITORY } from "./obediah.js";
import { ENVY, ENVY_HOT, SILVER_GLOW, eyeCells, glassBack, greenSliver } from "./envy-art.js";
import { lastGlass, syrinxBeats } from "./syrinx-art.js";
import { LUST, LUST_HOT, WICK_GLOW, heartCells, redThread, wickEnd } from "./lust-art.js";
import { ignisBeats, lastWick } from "./ignis-art.js";
import { ARENA as FORGE } from "./ignis.js";
import { GLUT, GLUT_HOT, TOKEN_GLOW, chaliceCells, gout, supperToken } from "./gluttony-art.js";
import { ARENA } from "./vorag.js";
import { GULPS, voragBeats, voragGround, voragGulp, voragMouth } from "./vorag-art.js";

const WRATH = [1.0, 0.36, 0.14];
const PRIDE = [1.0, 0.80, 0.38];
const GREED = [1.0, 0.74, 0.30];
const SIGIL = [WRATH, PRIDE, GLUT, SLOTH, GREED, ENVY, LUST]; // the carved sigil's colour, per wing
const sinColour = wing => SIGIL[wing] ?? WRATH;
// Pride's sigil: a pair of raised wings joined at the root, an outer feather parted from each, as the Great Door's medallion has them.
const WINGS = [
  "###.......###",
  ".###.....###.",
  "#.###...###.#",
  ".#.###.###.#.",
  "..#.#####.#..",
  "...#.###.#...",
  "....#.#.#....",
  "......#......",
];
const wingCells = WINGS.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 6, j]] : []));
// The same sigil over an arch (hub-art's keystone), its top row at y, carved on a dark boss.
export function keystoneWings(rect, x, y, hue, e) {
  for (const [dx, dy] of wingCells) rect(x + dx, y + dy, 1, 1, hue, { z: 0.26, e });
}
const ease = t => t * t * (3 - 2 * t);

// What the arch beside a paid altar shows: barred (the story, unpaid), opening (the ritual's
// chains phase), or open. Arches with no altar (wings not built yet) stay sealed as before.
export function archState(game, a) {
  if (!Number.isInteger(a.wing)) return { sealed: true };
  const door = game.room.doors.find(d => d.wing === a.wing);
  const rite = game.rite?.wing === a.wing ? game.rite : null;
  if (rite && rite.age < RITE.chains) return { barred: true };
  if (rite) return { opening: Math.min(1, (rite.age - RITE.chains) / 26), age: rite.age - RITE.chains };
  return gateBarred(game, door) ? { barred: true } : { open: true };
}

// The Relic given at an altar (or being given), and how far the ritual has carried it.
function given(game, altar) {
  const rite = game.rite?.wing === altar.wing ? game.rite : null;
  const id = rite?.relic ?? game.story?.gates[altar.wing] ?? null;
  return id ? { id, rite } : null;
}

// A Relic as a faceted gem (7 px) with a dark outline, in its own colour: a lit upper facet, a
// darker lower one, a glint. Pale Relics are toned down so the bloom keeps their shape.
function relicGem(rect, x, y, id, bright = 1) {
  const c = RELIC_GLOW[id] ?? WRATH, pale = Math.min(...c) > 0.6, e = (pale ? 0.35 : 0.7) * bright;
  const body = pale ? c.map(v => v * 0.82) : c, low = body.map(v => v * 0.55), OUT = [0.03, 0.025, 0.04];
  // Outline: a diamond 9 wide and 9 tall.
  for (let k = 0; k < 9; k++) { const w = 9 - 2 * Math.abs(k - 4); rect(x - (w >> 1), y - 4 + k, w, 1, OUT, { z: 0.141 }); }
  // Body: a diamond 7 by 7, the upper half lit, the lower half shaded.
  for (let k = 0; k < 7; k++) { const w = 7 - 2 * Math.abs(k - 3); rect(x - (w >> 1), y - 3 + k, w, 1, k < 3 ? body : k === 3 ? body.map(v => v * 0.85) : low, { z: 0.14, e: k < 4 ? e : e * 0.5 }); }
  rect(x - 1, y - 2, 1, 2, c.map(v => Math.min(1, v * 0.4 + 0.62)), { z: 0.139, e: 1.6 * e }); // the glint
  rect(x, y - 3, 1, 1, c.map(v => Math.min(1, v * 0.4 + 0.62)), { z: 0.139, e: 1.2 * e });
}

// The altar: a broad stepped plinth with an overhanging slab, the Sin's sigil carved in its face,
// and an iron spike, rim-lit so it holds against the hall wall.
function altar(rect, a, game) {
  const { tick } = game, x = a.x, F = a.feet, m = { z: 0.25 }, RIM = [0.62, 0.60, 0.76];
  rect(x - 16, F - 3, 32, 3, STONE.base, m); rect(x - 16, F - 3, 32, 1, STONE.lip, { ...m, ny: -0.8 });
  rect(x - 14, F - 6, 28, 3, STONE.base, m); rect(x - 14, F - 6, 28, 1, STONE.lip, { ...m, ny: -0.8 });
  rect(x - 11, F - 22, 22, 16, STONE.base, m);
  rect(x - 11, F - 22, 1, 16, STONE.lip, { ...m, nx: -0.7 }); rect(x + 10, F - 22, 1, 16, STONE.dark, m);
  rect(x - 8, F - 19, 16, 11, STONE.dark, m);
  rect(x - 8, F - 19, 16, 1, STONE.lipShade, m);
  // The Sin's sigil carved in the panel: for Wrath, a flame over an anvil's face.
  // Cold and carved (dark) until a Relic is given; then it burns in the Sin's colour.
  const lit = given(game, a) ? 0.9 : 0, sc = lit ? sinColour(a.wing) : [0.13, 0.09, 0.09];
  // Pride's wings and Greed's crown are carved from their cells, as the Great Door's medallions have them.
  const cells = a.wing === 1 ? wingCells : a.wing === 2 ? chaliceCells : a.wing === 3 ? hourglassCells : a.wing === 4 ? crownCells : a.wing === 5 ? eyeCells : a.wing === 6 ? heartCells : null;
  if (cells) {
    const top = a.wing >= 2 ? F - 17 : F - 18;
    for (const [dx, dy] of cells) {
      rect(x + dx, top + dy, 1, 1, sc, { z: 0.25, e: lit * 0.45 });
      if (!lit && !cells.some(([i, j]) => i === dx && j === dy - 1)) rect(x + dx, top + dy, 1, 1, STONE.lip, { z: 0.249 }); // the carving's lit edge
    }
  } else {
  rect(x - 5, F - 10, 10, 1, sc, { z: 0.25, e: lit * 0.6 });
  rect(x - 3, F - 11, 6, 1, sc, { z: 0.25, e: lit * 0.6 });
  for (const [dx, dy, h] of [[-2, -14, 3], [-1, -16, 5], [0, -18, 7], [1, -15, 4], [2, -13, 2]]) rect(x + dx, F + dy, 1, h, sc, { z: 0.25, e: lit });
  if (!lit) for (const [dx, dy] of [[-2, -14], [0, -18], [2, -13]]) rect(x + dx, F + dy, 1, 1, STONE.lip, { z: 0.249 }); // the carving's lit edge
  }
  // The slab, overhanging, with a lit front edge.
  rect(x - 14, F - 25, 28, 3, STONE.lip, { ...m, ny: -0.8 });
  rect(x - 14, F - 22, 28, 1, STONE.dark, m);
  // The spike: an iron collar, then a blade tapering to a point 24 px over the slab.
  rect(x - 4, F - 28, 8, 3, IRON.base, m); rect(x - 4, F - 28, 8, 1, RIM, { ...m, e: 0.12 });
  for (const rx of [-3, 2]) rect(x + rx, F - 27, 1, 1, IRON.light, m);
  for (let k = 0; k < 24; k++) {
    const y = F - 29 - k, w = k < 8 ? 3 : k < 17 ? 2 : 1, x0 = x - (w > 1 ? 1 : 0);
    if (a.wing === 1 && k > 7) rect(k < 17 ? x0 + 2 : x0 + 1, y, 1, 1, IRON.dark, { z: 0.2502 }); // dark against the pale nave behind
    rect(x0, y, w, 1, IRON.base, m);
    rect(x0, y, 1, 1, RIM, { ...m, e: 0.14 });                      // the lit edge
    if (w > 1) rect(x0 + w - 1, y, 1, 1, IRON.dark, m);
  }
  // The Relic on the spike once given, its glow on the slab below.
  const g = given(game, a);
  if (g && (!g.rite || g.rite.age >= RITE.drive)) {
    const flare = g.rite ? Math.max(0, 1 - (g.rite.age - RITE.drive) / 40) : 0;
    const pulse = 0.85 + 0.15 * Math.sin(tick * 0.05);
    relicGem(rect, x, F - 38, g.id, pulse + flare);
    rect(x - 10, F - 25, 20, 1, RELIC_GLOW[g.id], { z: 0.249, e: 0.2 * pulse });
  }
  // The Up cue over the altar while the Vessel stands at it.
  if (!game.talk && !game.rite && altarAt(game.room, game.player) === a) {
    const bob = Math.round(Math.sin(tick * 0.12)), top = F - 66;
    rect(x - 5, top + bob, 11, 7, [0.03, 0.03, 0.05], { z: 0.1 });
    for (let i = 0; i < 3; i++) rect(x - 2 + i, top + 3 + bob + (i === 1 ? -1 : 0), 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(x - 3, top + 4 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(x + 1, top + 4 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
  }
}

// The ritual: the Relic rises out of the Vessel, crosses to hang over the spike, and is driven
// down onto it in a flash; a column of its light stands over the altar and fades.
function rite(rect, game) {
  const r = game.rite;
  if (!r) return;
  const a = game.room.altars.find(x => x.wing === r.wing), { player, tick } = game;
  const c = RELIC_GLOW[r.relic] ?? WRATH, F = a.feet;
  const from = { x: player.x, y: player.feet - 11 }, over = { x: a.x, y: F - 62 }, on = { x: a.x, y: F - 38 };
  let p = null;
  if (r.age < RITE.rise) { const t = ease(r.age / RITE.rise); p = { x: from.x, y: from.y - 18 * t }; }
  else if (r.age < RITE.hang) { const t = ease((r.age - RITE.rise) / (RITE.hang - RITE.rise)); p = { x: from.x + (over.x - from.x) * t, y: from.y - 18 + (over.y - from.y + 18) * t - 10 * Math.sin(t * Math.PI) }; }
  else if (r.age < RITE.drive) { const t = (r.age - RITE.hang) / (RITE.drive - RITE.hang); p = { x: over.x, y: over.y + (on.y - over.y) * t * t }; }
  if (p) {
    relicGem(rect, Math.round(p.x), Math.round(p.y), r.relic, 1.4);
    // A thread of its light back to the Vessel while it leaves it, then a short trail.
    for (let k = 1; k <= 6; k++) {
      const q = r.age < RITE.rise ? { x: from.x, y: p.y + k * 3 } : { x: p.x + (from.x - p.x) * k * 0.04, y: p.y + (r.age >= RITE.hang ? -k * 3 : k) };
      rect(Math.round(q.x), Math.round(q.y), 1, 1, c, { z: 0.14, e: 0.8 * (1 - k / 7) });
    }
  }
  const since = r.age - RITE.drive;
  if (since >= 0 && since < 46) {
    const k = 1 - since / 46;
    // The column of light over the altar, and the ring of the strike spreading along the floor.
    // A column 9 px wide: a white core, the Relic's colour either side, fading out at its edges
    // and its top, narrowing as it fades.
    // A platform hung over the altar stops it.
    const over = [...game.room.map.shelves.map(s => [s, 8]), ...game.room.map.query(a.x - 4, F - 150, 8, 90)].filter(s => Array.isArray(s) ? !s[0].absent && s[0].x < a.x + 5 && s[0].x + s[0].w > a.x - 5 : true).map(s => Array.isArray(s) ? s[0].y + s[1] : s.y + s.h).filter(y => y < F - 60);
    const top = Math.max(F - 150, ...over), bottom = F - 40, half = Math.max(1, Math.round(4 * k + 0.5));
    for (let dx = -half; dx <= half; dx++) {
      const edge = Math.abs(dx) / (half + 0.5), col = Math.abs(dx) < 1 ? c.map(v => Math.min(1, v * 0.3 + 0.75)) : c;
      for (let y = top; y < bottom; y += 4) {
        if (y < top + 24 && hash(dx, y, Math.floor(tick / 4)) > (y - top) / 24) continue; // the top breaks up into motes
        const up = Math.pow((y - top) / (bottom - top), 1.6), flick = 0.8 + 0.2 * hash(dx + 9, y, Math.floor(tick / 3));
        rect(a.x + dx, y, 1, 4, col, { z: 0.14, e: (Math.abs(dx) < 1 ? 1.8 : 1.1) * k * (1 - edge * 0.8) * up * flick });
      }
    }
    const spread = Math.round(since * 2.2);
    rect(a.x - spread, F - 1, 3, 1, c, { z: 0.14, e: k });
    rect(a.x + spread - 2, F - 1, 3, 1, c, { z: 0.14, e: k });
    for (let i = 0; i < 10; i++) {
      const t = since / 30, dx = (hash(i, 1) - 0.5) * 50 * t, dy = -30 * t * (0.5 + hash(i, 2)) + 22 * t * t;
      if (t < 1) rect(Math.round(a.x + dx), Math.round(F - 38 + dy), 1, 1, c.map(v => Math.min(1, v + 0.3)), { z: 0.14, e: 1.4 * (1 - t) });
    }
  }
}

// The chains across a barred arch, and their burst as it opens. The arch's inner opening is 36 px
// wide from a.x - 18, its springing about 34 px over the floor. A third chain runs from the
// padlock's hasp along the floor to the altar's foot, tying the lock to the altar that opens it.
const CH = { link: [0.62, 0.60, 0.74], rim: [0.86, 0.84, 0.96], dark: [0.10, 0.09, 0.13], hole: [0.02, 0.02, 0.03] };
function chainLink(rect, x, y, upright, z = 0.255, lit = 1) {
  if (upright) { rect(x - 1, y - 1, 3, 3, CH.dark, { z }); rect(x - 1, y - 1, 3, 1, CH.rim, { z, e: 0.35 * lit }); rect(x, y, 1, 1, CH.hole, { z: z - 0.0005 }); }
  else { rect(x - 1, y, 3, 1, CH.link, { z, e: 0.2 * lit }); rect(x - 1, y + 1, 3, 1, CH.dark, { z }); }
}
export function archChains(rect0, a, state, tick, altar0 = null) {
  // The chains are drawn for an altar east of its arch; an altar west of it (Greed's, against the
  // East Walk's end wall) gets the same drawing mirrored about the arch.
  const west = altar0 && altar0.x < a.x;
  const rect = west ? (x, y, w, h, c, m) => rect0(2 * a.x - x - w + 1, y, w, h, c, m) : rect0;
  const altar = west ? { ...altar0, x: 2 * a.x - altar0.x } : altar0;
  const F = a.feet, x0 = a.x - 18, x1 = a.x + 18, lx = a.x, ly = F - 31, sin = sinColour(a.wing);
  const close = altar && altar.x - a.x < 48; // the altar stands against the jamb: the chain hangs straight to its slab
  if (state.barred) {
    for (const [ya, yb] of [[F - 48, F - 12], [F - 12, F - 48]]) {
      const n = 22;
      // Beside its altar, the strand that would end in the near jamb runs on to the altar instead.
      for (let i = 0; i <= (close && yb > ya ? n / 2 : n); i++) {
        const t = i / n;
        chainLink(rect, Math.round(x0 + (x1 - x0) * t), Math.round(ya + (yb - ya) * t + 3 * Math.sin(t * Math.PI)), i % 2 === 0);
      }
    }
    // The floor chain: from the hasp down the jamb and along the floor to the altar's foot.
    if (altar) {
      const pts = close ? [[lx + 5, ly + 6], [lx + 11, ly + 13], [x1 - 2, ly + 15], [altar.x - 14, F - 16]]
        : [[lx + 5, ly + 6], [x1 + 2, F - 14], [x1 + 4, F - 3], [altar.x - 17, F - 3], [altar.x - 15, F - 6]];
      let n = 0;
      for (let s2 = 0; s2 + 1 < pts.length; s2++) {
        const [ax, ay] = pts[s2], [bx, by] = pts[s2 + 1], len = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
        for (let d = 0; d < len; d += 3) chainLink(rect, Math.round(ax + (bx - ax) * d / len), Math.round(ay + (by - ay) * d / len), (n++) % 2 === 0, 0.205, 1.8);
      }
      // The staple in the altar's foot: an iron loop with a lit top, the last link through it.
      if (close) rect(altar.x - 16, F - 21, 7, 9, IRON.dark, { z: 0.2045 }); // an iron plate bolted to the altar's side
      const sx = close ? altar.x - 14 : altar.x - 17, sy = close ? F - 19 : F - 9;
      rect(sx, sy, 4, 5, CH.dark, { z: 0.204 }); rect(sx, sy, 4, 1, CH.rim, { z: 0.204, e: 0.5 });
      rect(sx, sy + 1, 1, 4, CH.link, { z: 0.204, e: 0.3 }); rect(sx + 1, sy + 2, 2, 2, CH.hole, { z: 0.2035 });
    }
    // The padlock: an 11 by 10 body under a 7 wide shackle, rim-lit, the keyhole glowing in the
    // Sin's colour like the altar's sigil.
    rect(lx - 4, ly - 8, 2, 7, CH.link, { z: 0.254, e: 0.25 }); rect(lx + 3, ly - 8, 2, 7, CH.dark, { z: 0.254 });
    rect(lx - 3, ly - 9, 7, 1, CH.rim, { z: 0.254, e: 0.4 }); rect(lx - 4, ly - 8, 1, 1, CH.rim, { z: 0.254, e: 0.4 });
    rect(lx - 5, ly - 1, 11, 10, IRON.base, { z: 0.254 });
    rect(lx - 5, ly - 1, 11, 1, CH.rim, { z: 0.254, e: 0.45 }); rect(lx - 5, ly, 1, 9, CH.link, { z: 0.254, e: 0.22 });
    rect(lx + 5, ly, 1, 9, CH.dark, { z: 0.254 }); rect(lx - 4, ly + 8, 10, 1, CH.dark, { z: 0.254 });
    const glow = 0.7 + 0.3 * Math.sin(tick * 0.06);
    rect(lx, ly + 2, 1, 3, sin, { z: 0.253, e: glow }); rect(lx - 1, ly + 2, 3, 1, sin, { z: 0.253, e: glow });
    rect(lx, ly + 5, 1, 1, sin, { z: 0.253, e: glow * 0.6 });
  } else if (state.opening !== undefined && state.age < 60) {
    const g = state.age;
    // The padlock bursts: its halves fly apart, links spray out and fall, bounce once and lie.
    for (const side of [-1, 1]) {
      const hx = lx + side * (4 + g * 1.2), hy = Math.min(F - 4, ly - g * 1.4 + 0.12 * g * g);
      rect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 6, IRON.base, { z: 0.254 }); rect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 1, CH.rim, { z: 0.254, e: 0.4 });
    }
    for (let i = 0; i < 22; i++) {
      const vx = (hash(i, 5) - 0.5) * 3.2, vy = -1 - hash(i, 6) * 2.4, sx = lx + (hash(i, 3) - 0.5) * 30, sy = F - 46 + hash(i, 4) * 34;
      let y = sy + vy * g + 0.12 * g * g, x = sx + vx * g;
      if (y > F - 3) { const over = y - (F - 3); y = F - 3 - Math.max(0, 6 - over * 0.5); }
      chainLink(rect, Math.round(x), Math.round(Math.min(F - 3, y)), i % 2 === 0);
    }
    // Sparks and a flash where the lock was.
    for (let i = 0; i < 16; i++) {
      const u = g / 22, ang = hash(i, 8) * Math.PI * 2, v = 12 + hash(i, 9) * 22;
      if (u < 1) rect(Math.round(lx + Math.cos(ang) * v * u), Math.round(ly + 3 + Math.sin(ang) * v * u + 14 * u * u), 1, 1, [1, 0.82, 0.5], { z: 0.25, e: 1.6 * (1 - u) });
    }
    if (g < 12) rect(lx - 4, ly - 2, 9, 9, [1, 0.86, 0.6], { z: 0.25, e: 2 * (1 - g / 12) });
    // The floor chain goes slack and dark.
    // The floor chain snaps at the hasp and its free end whips down and lies slack on the floor.
    if (altar && close) {
      // Short as it is, it drops from the hasp and hangs dead from the altar's staple.
      const fall = ease(Math.min(1, g / 14)), hx = altar.x - 13, hy = F - 15;
      for (let k = 0; k < 8; k++) { const t = k / 8; chainLink(rect, Math.round(hx + (lx + 5 - hx) * t * (1 - fall)), Math.round(Math.min(F - 3, hy + (ly + 6 - hy) * t * (1 - fall) + k * 2.1 * fall)), k % 2 === 0, 0.205, 1.8 * (1 - 0.6 * fall)); }
      if (g < 10) for (let i = 0; i < 5; i++) rect(lx + 5 + i, ly + 6 + (i & 1), 1, 1, [1, 0.82, 0.5], { z: 0.2, e: 1.5 * (1 - g / 10) });
    } else if (altar) {
      const fall = Math.min(1, g / 14);
      for (let d = x1 + 4; d < altar.x - 16; d += 3) chainLink(rect, d, F - 3, ((d - x1) / 3 | 0) % 2 === 0, 0.205, 1.8 * (1 - 0.6 * fall));
      for (let k = 0; k < 6; k++) { const t = k / 6; chainLink(rect, Math.round(x1 + 2 - 8 * t * fall + (lx + 5 - x1 - 2) * t * (1 - fall)), Math.round(F - 3 - (F - 3 - ly - 6) * t * (1 - fall)), k % 2 === 0, 0.205, 1.8 * (1 - 0.6 * fall)); }
      if (g < 10) for (let i = 0; i < 5; i++) rect(lx + 5 + i, ly + 6 + (i & 1), 1, 1, [1, 0.82, 0.5], { z: 0.2, e: 1.5 * (1 - g / 10) });
    }
  }
}

export function paintAltars(rect, game) {
  for (const a of game.room.altars ?? []) altar(rect, a, game);
  rite(rect, game);
}

// Lights for altars (world coordinates): a given Relic's glow, and the ritual's flash and column.
export function altarLights(game) {
  const out = [];
  for (const a of game.room.altars ?? []) {
    const g = given(game, a);
    if (g && (!g.rite || g.rite.age >= RITE.drive)) out.push({ x: a.x, y: a.feet - 38, radius: 56, color: RELIC_GLOW[g.id], intensity: 1.3, shadow: false });
  }
  const r = game.rite;
  if (r) {
    const a = game.room.altars.find(x => x.wing === r.wing), c = RELIC_GLOW[r.relic];
    if (r.age < RITE.drive) out.push({ x: r.age < RITE.rise ? game.player.x : a.x, y: a.feet - 34, radius: 50, color: c, intensity: 1.4, shadow: false });
    else { const k = Math.max(0, 1 - (r.age - RITE.drive) / 46); if (k > 0) out.push({ x: a.x, y: a.feet - 50, radius: 90 + 60 * k, color: c, intensity: 1 + 3 * k, shadow: false }); }
  }
  return out;
}


// The claim (3.7), over a Keeper kneeling: his Sin leaves him as a stream of embers that curves
// into the Vessel, and his Remembrance (for Malakor, the fifth link of his chain) lifts off the
// floor, hangs over him, and drifts down into the Vessel's hands.
const SIN = [1.0, 0.34, 0.12], SIN_HOT = [1.0, 0.72, 0.42];
const PRIDE_HOT = [1.0, 0.95, 0.80];
// The Sin's colours as it leaves its Keeper, and its Remembrance's light.
const sinInk = wing => wing === 1 ? [PRIDE, PRIDE_HOT, PRIDE_HOT] : wing === 3 ? [SLOTH, SLOTH_HOT, CHIME] : wing === 4 ? [GREED, PRIDE_HOT, [1.0, 0.70, 0.40]] : wing === 5 ? [ENVY, ENVY_HOT, SILVER_GLOW] : wing === 6 ? [LUST, LUST_HOT, WICK_GLOW] : wing === 2 ? [GLUT, GLUT_HOT, TOKEN_GLOW] : [SIN, SIN_HOT, LINK.glow];
const LINK = { base: [0.20, 0.18, 0.24], rim: [0.42, 0.40, 0.50], glow: [1.0, 0.56, 0.24] };
export const CLAIM_BEATS = { sin: [0, 104], link: [56, 150] };
// Syrinx's wait for her last glass (syrinx-art.js), Ignis's for her last candle (ignis-art.js), and
// Vorag's until he lies on the stone (vorag-art.js).
export const claimBeats = (c, a) => a?.kind === "syrinx" ? syrinxBeats(c.age, a) : a?.kind === "ignis" ? ignisBeats(c.age, a) : a?.kind === "vorag" ? voragBeats(c.age, a) : CLAIM_BEATS;

function claimPoints(game) {
  const c = game.claim, a = game.room.actors?.find(x => x.spec.boss);
  if (!c || !a) return null;
  const p = game.player;
  // Aurelia kneels lower, and her Remembrance is a shard of her fallen bell.
  if (a.kind === "aurelia") {
    const [bx, by] = a.rig?.bell ?? [a.x + a.face * 42, a.feet - 8];
    return { c, a, chest: { x: a.x + a.face * 6, y: a.feet - 20 }, vessel: { x: p.x, y: p.feet - 10 }, floorLink: { x: bx, y: by }, over: { x: (a.x + p.x) / 2, y: Math.min(a.feet, p.feet) - 88 } };
  }
  // Midas-Vane kneels low, the ledger held out; his Remembrance lifts from the hand that holds it.
  // It rises only 64 px, and never inside one of the chamber's light shafts, so it reads against the dark.
  if (a.kind === "midas") {
    let ox = (a.x + p.x) / 2;
    for (const s of HOARD.shafts) if (Math.abs(ox - s) < 20) ox = s + (p.x < s ? -20 : 20);
    return { c, a, chest: { x: a.x + a.face * 4, y: a.feet - 24 }, vessel: { x: p.x, y: p.feet - 10 }, floorLink: { x: a.x + a.face * 22, y: a.feet - 16 }, over: { x: ox, y: Math.min(a.feet, p.feet) - 64 } };
  }
  // Obediah slumps over his key; his Remembrance lifts from the hands folded on it, and hangs clear of
  // the Great Pendulum's rod (the clock stopped, it hangs straight down from the pivot).
  if (a.kind === "obediah") {
    let ox = (a.x + p.x) / 2;
    if (Math.abs(ox - DORMITORY.pivot.x) < 24) ox = DORMITORY.pivot.x + (p.x < DORMITORY.pivot.x ? -24 : 24);
    return { c, a, chest: { x: a.x + a.face * 4, y: a.feet - 30 }, vessel: { x: p.x, y: p.feet - 10 }, floorLink: { x: a.x + a.face * 14, y: a.feet - 22 }, over: { x: ox, y: Math.min(a.feet, p.feet) - 72 } };
  }
  // Syrinx kneels to the last glass; her Remembrance comes out of the middle of it.
  if (a.kind === "syrinx") {
    const g = lastGlass(a);
    return { c, a, glass: g, low: 9, chest: { x: a.x + a.face * 6, y: a.feet - 26 }, vessel: { x: p.x, y: p.feet - 10 }, floorLink: g, over: { x: (g.x + p.x) / 2, y: a.feet - 50 } };
  }
  // Ignis kneels over the last wick; its stub lifts from her hands, and hangs clear of the bells' chains.
  if (a.kind === "ignis") {
    let ox = (a.x + p.x) / 2;
    for (const b of FORGE.bells) if (Math.abs(ox - b) < 22) ox = b + (p.x < b ? -22 : 22);
    const w = lastWick(a);
    return { c, a, low: 8, chest: { x: a.x + a.face * 2, y: a.feet - 14 }, vessel: { x: p.x, y: p.feet - 10 }, floorLink: { x: w.x, y: w.y + 3 }, over: { x: ox, y: Math.min(a.feet, p.feet) - 60 } };
  }
  // Vorag lies with his jaw on the stone; the token comes out between his teeth, and hangs over the floor before him.
  if (a.kind === "vorag") {
    const m = voragMouth(a), x = m.x + a.face * 7;
    return { c, a, low: 8, chest: m, vessel: { x: p.x, y: p.feet - 9 }, floorLink: { x, y: voragGround(a, x) - 6 }, over: { x: Math.max(60, Math.min(580, (m.x + p.x) / 2)), y: Math.min(m.y + 9, p.feet) - 66 } };
  }
  return {
    c, a, chest: { x: a.x + a.face * 6, y: a.feet - 34 }, vessel: { x: p.x, y: p.feet - 10 },
    floorLink: { x: a.x - a.face * 34, y: a.feet - 3 }, over: { x: (a.x + p.x) / 2, y: a.feet - 112 },
  };
}

// Where the Remembrance is at claim age t.
function linkAt(k, t) {
  const [l0, l1] = claimBeats(k.c, k.a).link, u = Math.max(0, Math.min(1, (t - l0) / (l1 - l0)));
  const rise = Math.min(1, u / 0.45), down = Math.max(0, (u - 0.45) / 0.55);
  const r = ease(rise), d = ease(down);
  const x = k.floorLink.x + (k.over.x - k.floorLink.x) * r + (k.vessel.x - k.over.x) * d;
  const y = k.floorLink.y + (k.over.y - k.floorLink.y) * r + (k.vessel.y - (k.low ?? 4) - k.over.y) * d;
  return { x: Math.round(x), y: Math.round(y), u };
}

export function drawClaim(rect, game) {
  const k = claimPoints(game);
  if (!k) return;
  const t = k.c.age, { tick } = game, [SIN, SIN_HOT] = sinInk(k.c.wing), pride = k.c.wing === 1, greed = k.c.wing === 4, sloth = k.c.wing === 3, envy = k.c.wing === 5, lust = k.c.wing === 6, glut = k.c.wing === 2;
  // The Sin: embers leaving the Keeper's chest along curving paths, each arriving at the Vessel. For
  // Aurelia they are the gilt feathers of her Pride.
  const beats = claimBeats(k.c, k.a), [s0, s1] = beats.sin;
  // For Ignis, red thread: it is unwound from her robe, strand after strand, and drawn into the Vessel.
  if (lust) for (let i = 0; i < 14; i++) {
    const start = s0 + i / 14 * (s1 - s0 - 46), head = ease(Math.max(0, Math.min(1, (t - start) / 26))), tail = ease(Math.max(0, Math.min(1, (t - start - 20) / 26)));
    if (t < start || tail >= 1) continue;
    const from = { x: k.chest.x + (hash(i, 1) - 0.5) * 16, y: k.chest.y - 6 + hash(i, 2) * 16 }, to = { x: k.vessel.x, y: k.vessel.y - 3 + hash(i, 3) * 6 };
    redThread(rect, from, to, head, tail, { sag: -16 + hash(i, 4) * 30, wave: 3 + hash(i, 5) * 4, phase: t * 0.12 + i, e: 0.8 + 0.3 * hash(i, 6), floor: k.a.feet });
  }
  // For Vorag, all he swallowed: gulp after gulp goes up him to his mouth, and runs across the floor.
  else if (glut) for (let i = 0; i < GULPS; i++) {
    const u = voragGulp(t, beats, i).out; if (!(u > 0 && u < 1)) continue;
    gout(rect, k.chest, k.vessel, ease(Math.min(1, u / 0.72)), ease(Math.max(0, (u - 0.3) / 0.7)), { ground: x => voragGround(k.a, x), ledge: ARENA.ledges.find(l => game.player.feet <= l.feet && k.vessel.x >= l.x0 - 4 && k.vessel.x <= l.x1 + 4), tick, i, big: i === GULPS - 1 ? 1.25 : 1 });
  }
  else if (t >= s0) for (let i = 0; i < (pride ? 28 : greed ? 40 : sloth ? 110 : envy ? 90 : 70); i++) {
    const start = s0 + hash(i, 1) * (s1 - s0 - 30), life = 26 + hash(i, 2) * 10, u = (t - start) / life;
    if (u < 0 || u > 1) continue;
    const bow = (hash(i, 3) - 0.5) * (pride ? 130 : 70), e = ease(u);
    const x = k.chest.x + (k.vessel.x - k.chest.x) * e, y = k.chest.y + (k.vessel.y - k.chest.y) * e - Math.sin(u * Math.PI) * (sloth ? -6 - bow * 0.1 : 24 + bow * 0.4);
    // For Syrinx, slivers of green glass: each goes first to the last glass before her, and off it to the Vessel.
    if (envy) {
      const turn = 0.42, q = u < turn ? ease(u / turn) : ease((u - turn) / (1 - turn)), [p0, p1] = u < turn ? [k.chest, k.glass] : [k.glass, k.vessel], off = (hash(i, 3) - 0.5) * 34;
      const gy = off * (u < turn ? q : 1 - q), arc = u < turn ? 0 : Math.sin(q * Math.PI) * (10 + hash(i, 7) * 22);
      greenSliver(rect, p0.x + (p1.x - p0.x) * q, p0.y + (p1.y - p0.y) * q + gy - arc, hash(i, 5) * 6 + t * (0.14 + hash(i, 6) * 0.12), 0.9 + 0.5 * u);
      const d = Math.abs(u - turn); if (d < 0.07) for (const s of [-2, -1, 1, 2]) rect(Math.round(k.glass.x) + s, Math.round(k.glass.y + off), 1, 1, SIN_HOT, { z: 0.139, e: 1.2 * (1 - d / 0.07) });
      continue;
    }
    const ex = Math.round(x + Math.sin(u * Math.PI) * bow * 0.2), ey = Math.round(y);
    if (pride) { featherMote(rect, ex, ey, hash(i, 5) * 6 + t * (0.08 + hash(i, 6) * 0.08), 0.7 + 0.6 * u, u > 0.8 ? SIN_HOT : SIN); continue; }
    // For Midas-Vane, the coins of his Greed, flipping as they go.
    // For Obediah, the sand of his Sloth, a slow fine stream.
    if (sloth) { sandMote(rect, ex, ey, k.vessel.x - k.chest.x, 0.5 + 0.6 * u, u > 0.85 ? SIN_HOT : SLOTH_DEEP, SIN); continue; }
    if (greed) { coinMote(rect, ex, ey, hash(i, 5) * 4 + t * (0.18 + hash(i, 6) * 0.12), 0.6 + 0.6 * u, u > 0.8 ? SIN_HOT : SIN); continue; }
    rect(ex, ey, 2, 2, u > 0.8 ? SIN_HOT : SIN, { z: 0.14, e: 1.3 + 0.7 * u });
    rect(ex - Math.sign(k.vessel.x - k.chest.x) * 2, ey + 1, 2, 1, SIN, { z: 0.141, e: 0.6 });   // its tail
  }
  // The Vessel takes it in: a red seam of light around it while the stream lands.
  const take = t > s0 + 20 && t < s1 + 10 ? Math.min(1, (t - s0 - 20) / 30) * Math.min(1, (s1 + 10 - t) / 20) : 0;
  if (take > 0) for (let i = 0; i < 10; i++) {
    const ang = i / 10 * Math.PI * 2 + tick * 0.08;
    rect(Math.round(k.vessel.x + Math.cos(ang) * 8), Math.round(k.vessel.y + Math.sin(ang) * 10), 1, 1, SIN, { z: 0.14, e: 0.9 * take });
  }
  // The Remembrance: for Aurelia the Low Note; for Malakor the fifth link, an oval iron link, rim-lit, a warm glow at its heart.
  if (t >= beats.link[0]) {
    const l = linkAt(k, t), glow = 0.5 + 0.5 * Math.sin(tick * 0.2);
    if (pride) lowNote(rect, l.x, l.y, { tick });
    else if (envy) glassBack(rect, l.x, l.y, { tick, aloft: true, gone: Math.max(0, (l.u - 0.8) / 0.2) });
    else if (glut) supperToken(rect, l.x, l.y, { turn: Math.max(0, t - beats.link[0] - 22) * 0.1, size: Math.min(1, 0.6 + (t - beats.link[0]) / 12), gone: Math.max(0, (l.u - 0.84) / 0.16) });
    else if (lust) wickEnd(rect, l.x, l.y, { tick, size: Math.min(1, 0.4 + (t - beats.link[0]) / 18), coal: 1 - 0.4 * l.u, gone: Math.max(0, (l.u - 0.82) / 0.18) });
    else if (sloth) {
      // A dark halo, like the penny's, with a thin pale rim; it fades as the clapper comes down to the Vessel.
      const fade = Math.max(0, Math.min(1, (1 - l.u) / 0.25));
      // Fitted to the clapper (8 px wide, 31 tall, its eye high) with 3 px to spare, its rim dithered pale indigo.
      if (fade > 0) for (let dy = -27; dy <= 13; dy++) {
        const v = (dy + 7) / 20.5, w = Math.round(7.5 * Math.sqrt(Math.max(0, 1 - v * v)));
        if (w <= 0) continue;
        if (fade > 0.5) rect(l.x - w + 1, l.y + dy, w * 2 - 1, 1, [0.11, 0.11, 0.22], { z: 0.1398 });
        for (const sx of [-w, w]) if (fade > 0.3 && (dy + sx) & 1) rect(l.x + sx, l.y + dy, 1, 1, [0.44, 0.48, 0.66], { z: 0.1398, e: 0.25 * fade });
      }
      quietClapper(rect, l.x, l.y, { tick, lift: 0.25 });
    }
    else if (greed) {
      // A dark halo behind it, so the penny holds against the gold of the shafts and the hoard.
      for (let dy = -9; dy <= 9; dy++) { const w = Math.round(Math.sqrt(81 - dy * dy)); rect(l.x - w, l.y + dy, w * 2 + 1, 1, [0.04, 0.03, 0.05], { z: 0.1398 }); }
      bentPenny(rect, l.x, l.y, { tick });
    }
    // An upright oval iron link, 8 wide and 12 tall, 2 px thick, its hole open; an ember rim on
    // its outer edge, iron within, a dark inner edge so the hole reads.
    else for (let dy = -6; dy < 6; dy++) {
      const v = (dy + 0.5) / 6, outer = Math.round(4 * Math.sqrt(Math.max(0, 1 - v * v)) + 0.3), inner = Math.abs(v) < 0.62 ? outer - 2 : 0;
      if (outer <= 0) continue;
      for (const side of [-1, 1]) {
        if (inner > 0) {
          const xo = side < 0 ? l.x - outer : l.x + inner;
          rect(side < 0 ? xo : xo + 1, l.y + dy, 1, 1, LINK.glow, { z: 0.14, e: 0.7 + 0.5 * glow });         // the ember rim
          rect(side < 0 ? xo + 1 : xo, l.y + dy, 1, 1, dy < 0 ? LINK.rim : LINK.base, { z: 0.14, e: 0.05 }); // the iron
        }
      }
      if (inner <= 0) {
        rect(l.x - outer, l.y + dy, outer * 2, 1, dy < 0 ? LINK.rim : LINK.base, { z: 0.14, e: 0.05 });
        rect(l.x - outer + 1, dy < 0 ? l.y + dy - 1 : l.y + dy + 1, Math.max(1, outer * 2 - 2), 1, LINK.glow, { z: 0.1395, e: 0.7 + 0.5 * glow }); // the ember rim
      }
    }
    // Its trail and its arrival ring, in the Remembrance's own light (for Obediah's clapper, Sloth's
    // pale indigo, the trail starting below its foot).
    const trail = sloth ? CHIME : envy ? SILVER_GLOW : lust ? WICK_GLOW : glut ? TOKEN_GLOW : LINK.glow, below = sloth ? 12 : envy || lust || glut ? 9 : 6;
    if (l.u > 0 && l.u < 1) for (let j = 1; j < 5; j++) rect(Math.round(l.x + (hash(j, Math.floor(tick / 3)) - 0.5) * 6), l.y + below + j * 2, 1, 1, trail, { z: 0.14, e: 0.6 * (1 - j / 5) });
    if (l.u >= 1) for (let i = 0; i < 8; i++) rect(k.vessel.x + Math.round(Math.cos(i) * 6), k.vessel.y - 4 + Math.round(Math.sin(i) * 6), 1, 1, trail, { z: 0.14, e: 1.4 });
  }
}

export function claimLights(game) {
  const k = claimPoints(game);
  if (!k) return [];
  const t = k.c.age, out = [], [SIN, , GLOW] = sinInk(k.c.wing);
  const beats = claimBeats(k.c, k.a), [s0, s1] = beats.sin;
  if (t > s0 && t < s1) out.push({ x: k.vessel.x, y: k.vessel.y, radius: 60, color: SIN, intensity: 1.2 * Math.min(1, (t - s0) / 30, (s1 - t) / 10), shadow: false });
  if (t >= beats.link[0]) { const l = linkAt(k, t); out.push({ x: l.x, y: l.y, radius: 50, color: GLOW, intensity: k.c.wing === 1 ? 0.6 : k.c.wing === 3 ? 0.9 : k.c.wing === 5 ? 0.6 : k.c.wing === 6 ? 0.8 : k.c.wing === 2 ? 0.7 : 1.5, shadow: false }); }
  return out;
}
