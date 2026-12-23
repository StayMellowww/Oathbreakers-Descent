// The two rooms beyond the Great Door (Milestone 5.4), drawn in code against refs/locked/door-passage.png and
// door-gate-hall.png and their lock notes: indigo stone, flat side-on floors, unequal broken arches over the drowned
// city, roots grown in, candle warmth at the west and violet from the gate at the east. Painted by quarry-art.js.
//   The Passage Below       the landing, the stair on solid masonry, Vespera's scratched words, the rest shrine
//   Before the Sealed Gate  the arena: a flat floor, the broken vault with its chains, the barred gate and its seal
import { gateHallStone } from "./hall-art.js";
import { archSpans, hash } from "./materials.js";
import { chevron } from "./hub-art.js";
import { GATE, endingReady } from "./ending.js";
import { vesselHidden } from "./ending-art.js";
import { signAt } from "./beyond.js";
import { STONEWORK } from "./sanctum-art.js";
import { WATERWORK } from "./maw-art.js";

const { S, blind, pier, root, strands, flowers, litChain } = STONEWORK;
const { layer, breached, lancetRow, relief, solids, glow, shrineLight, IRON, IRON_LIT, EMPTY, NEAR, NEAR_DARK, mix } = WATERWORK;
const BAR = [0.05, 0.045, 0.08], BAR_LIT = [0.30, 0.27, 0.44], DARK = [0.13, 0.07, 0.25];
const VIOLET = [0.58, 0.36, 0.98], SEAL = [0.84, 0.90, 1.0], SEAL_LIT = SEAL, WARM = [1.0, 0.70, 0.42], FEATHER = [0.94, 0.93, 0.97];
const WAX = [[0.90, 0.86, 0.80], [0.60, 0.54, 0.58]];
export { GATE };

// An arched light whose head has partly fallen in: rows of open spans, the breaks stepping in courses.
const brokenLight = (x, w, y0, h, seed, bite) => {
  const rows = archSpans(w, h);
  return y => {
    const s = y >= y0 && y < y0 + h ? rows[y - y0] : null; if (!s) return [];
    const u = Math.max(0, 1 - (y - y0) / (h * 0.5)), n = y >> 3, j = k => (hash(seed, n, k) > 0.45 ? Math.round(hash(n, seed, k) * bite * u) : 0);
    return [[x + s[0] - j(1), x + s[1] + j(2)]];
  };
};
// Two broken stone ribs crossing under the vault from pier to pier.
function vaultRib(rect, x0, x1, spring, rise, z, upto = 1) {
  const n = x1 - x0;
  for (let k = 0; k < n * upto; k++) {
    const u = k / n * 2 - 1, y = Math.round(spring - rise * Math.sqrt(Math.max(0, 1 - u * u)));
    rect(x0 + k, y, 1, 8, S.light, { z }); rect(x0 + k, y, 1, 2, S.lipShade, { z, e: 0.04 }); rect(x0 + k, y + 6, 1, 1, S.dark, { z });
  }
}
// A chain slung between two points, sagging.
function swag(rect, x0, y0, x1, y1, sag, z) {
  for (let x = x0, i = 0; x < x1; x += 3, i++) {
    const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + sag * 4 * u * (1 - u));
    if (i % 2) rect(x, y, 3, 1, IRON_LIT, { z }); else { rect(x, y - 1, 3, 3, IRON, { z }); rect(x, y - 1, 3, 1, IRON_LIT, { z }); }
  }
}
// Candles standing on a floor at feet: [dx, height].
function candles(rect, x, feet, list, tick, z = 0.3) {
  for (const [i, [dx, h]] of list.entries()) {
    const X = x + dx, f = 0.84 + 0.16 * hash(X, Math.floor((tick + i * 3) / 6));
    rect(X, feet - h, 3, h, WAX[0], { z, e: 0.24 }); rect(X + 2, feet - h + 1, 1, h - 1, WAX[1], { z, e: 0.12 }); rect(X - 1, feet - 1, 5, 1, WAX[1], { z, e: 0.12 });
    rect(X + 1, feet - h - 4, 1, 4, [1.0, 0.57, 0.22], { z, e: 0.95 * f }); rect(X + 1, feet - h - 2, 1, 2, [1.0, 0.92, 0.68], { z, e: 1.1 * f });
  }
}
// White feathers with gold tips fallen on a floor.
function feathers(rect, feet, xs) {
  for (const [i, x] of xs.entries()) { const w = 4 + (i % 3), y = feet - 1 - (i % 2); rect(x, y, w, 1, FEATHER, { z: 0.21, e: 0.3 }); rect(x + 1, y - 1, w - 2, 1, FEATHER, { z: 0.21, e: 0.22 }); rect(i % 2 ? x - 1 : x + w, y, 1, 1, [0.96, 0.78, 0.40], { z: 0.21, e: 0.4 }); }
}
// Two scored lines along a floor's lip, where someone was dragged over it.
function scored(rect, x0, x1, y, seed) {
  for (let x = x0; x < x1; x += 5) for (const d of [0, 1]) if (hash(seed, x, d) > 0.28) rect(x + d * 2, y + d, 4, 1, S.dark, { z: 0.185, o: 1 });
}
const breath = tick => 0.5 - 0.5 * Math.cos(tick / 300 * Math.PI * 2); // slow: five seconds in and out

// The sealed gate: a moulded arch, the violet dark, iron bars and the pale round seal across them.
function sealedGate(rect, room, tick) {
  const { x, feet, w, h, seal } = GATE, b = Math.round(breath(tick) * 12) / 12, top = feet - h;
  for (const [pad, c, z] of [[13, S.dark, 0.392], [11, S.light, 0.391], [7, S.base, 0.39], [2, S.lipShade, 0.389]])
    archSpans(w + pad * 2, h + pad).forEach((s, j) => s && rect(x - w / 2 - pad + s[0], top - pad + j, s[1] - s[0], 1, (j % 14 === 0 && pad === 11) ? S.mortar : c, { z }));
  // Behind the bars it is dark, and the light in it comes and goes with the breathing. Nothing is shown.
  archSpans(w, h).forEach((s, j) => {
    if (!s) return;
    const low = j / h, c = mix(DARK, VIOLET, (0.12 + 0.5 * low * low) * (0.6 + 0.4 * b));
    rect(x - w / 2 + s[0], top + j, s[1] - s[0], 1, c, { z: 0.388, e: 0.16 + 0.34 * low * low * (0.5 + 0.5 * b) });
  });
  for (let i = 0; i < 9; i++) { // the breath itself, low between the bars
    const age = (tick + i * 67) % 300, u = age / 300, mx = x - 34 + hash(i, 71) * 60 - u * 8;
    if (u < 0.75) rect(mx, feet - 10 - hash(i, 72) * 46 - u * 10, 8 + 10 * u, 1, mix(DARK, VIOLET, 0.5 * (1 - u)), { z: 0.387, e: 0.2 * (1 - u) });
  }
  layer(rect, room, "beyond-bars", rect => {
    const spans = archSpans(w, h);
    for (let k = 4; k < w - 3; k += 9) {
      const j = spans.findIndex(s => s && k >= s[0] && k + 3 <= s[1]); if (j < 0) continue;
      const thick = Math.abs(k + 1.5 - w / 2) < 5 ? 4 : 3;
      rect(x - w / 2 + k, top + j, thick, h - j, BAR, { z: 0.38 }); rect(x - w / 2 + k, top + j, 1, h - j, BAR_LIT, { z: 0.38 });
    }
    for (const y of [top + 70, feet - 74, feet - 12]) { const s = spans[y - top]; rect(x - w / 2 + s[0], y, s[1] - s[0], 5, BAR, { z: 0.379 }); rect(x - w / 2 + s[0], y, s[1] - s[0], 1, BAR_LIT, { z: 0.379 }); for (let k = s[0] + 5; k < s[1] - 3; k += 9) rect(x - w / 2 + k, y + 2, 1, 1, IRON_LIT, { z: 0.378 }); }
    // The seal's plate, riveted over the bars.
    for (let j = -seal.r - 2; j <= seal.r + 2; j++) { const a = Math.floor(Math.sqrt((seal.r + 2) ** 2 - j * j)); rect(x - a, seal.y + j, a * 2 + 1, 1, BAR, { z: 0.377 }); }
  });
  // Its lines: two rings, eight marks and a cross, pale and cold, steady.
  const f = room.failing ? 0.1 + 0.16 * hash(tick >> 3, 5) : 0.62 + 0.08 * Math.sin(tick / 40), SEAL = room.failing ? mix(SEAL_LIT, BAR, 0.72 - f) : SEAL_LIT, dot = (px, py, e = f) => rect(px, py, 1, 1, SEAL, { z: 0.376, e });
  for (const [r, n] of [[seal.r, 108], [seal.r - 5, 76]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; dot(Math.round(x + Math.cos(a) * r), Math.round(seal.y + Math.sin(a) * r)); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; for (const r of [seal.r - 3, seal.r - 2]) dot(Math.round(x + Math.cos(a) * r), Math.round(seal.y + Math.sin(a) * r)); }
  if (room.held) return; // the Vessel stands where the cross was (5.6)
  rect(x, seal.y - 8, 1, 17, SEAL, { z: 0.376, e: f }); rect(x - 5, seal.y - 3, 11, 1, SEAL, { z: 0.376, e: f }); for (const [dx, dy] of [[-3, 4], [3, 4], [-4, 6], [4, 6]]) dot(x + dx, seal.y + dy);
}
// The gate's step: a broad slab let into the floor, level with it, iron-edged, worn pale in the middle.
function slab(rect) {
  const m = { z: 0.186, o: 1 }, y = GATE.feet;
  rect(528, y, 64, 7, S.light, m); rect(528, y, 64, 2, mix(S.lip, SEAL, 0.35), { ...m, e: 0.08, ny: -0.85 }); rect(528, y + 7, 64, 2, S.mortar, m);
  for (const x of [526, 590]) { rect(x, y, 4, 9, IRON, m); rect(x, y, 4, 1, IRON_LIT, m); }
  for (let x = 536; x < 586; x += 10) rect(x, y + 3, 4, 2, S.dark, m);
}
// Vespera's words: rows of short scratches cut pale into a smoothed course of the wall, a drag of the hand at the end.
function scratches(rect, x, feet) {
  rect(x - 32, feet - 52, 64, 34, S.base, { z: 0.41 }); rect(x - 32, feet - 52, 64, 1, S.lipShade, { z: 0.41 }); rect(x - 32, feet - 19, 64, 1, S.mortar, { z: 0.41 });
  for (let r = 0; r < 5; r++) for (let k = 0, px = x - 28 + (r % 2); px < x + (r === 4 ? 4 : 26); k++) {
    const w = 2 + Math.floor(hash(r, k, 81) * 5), y = feet - 47 + r * 6;
    for (let i = 0; i < w; i++) rect(px + i, y + Math.floor(hash(r * 9 + k, i, 82) * 3), 1, 1 + Math.floor(hash(k, i + r, 83) * 2), mix(S.lip, FEATHER, 0.5), { z: 0.409, e: 0.2 });
    px += w + 2;
  }
  for (let i = 0; i < 24; i++) for (const d of [0, 3, 6]) if (hash(i, d, 84) > 0.2) rect(x + 6 + i, feet - 24 + d * 0.6 + Math.round(i * 0.22), 1, 1, S.lipShade, { z: 0.408, e: 0.06 });
}

const LIGHT = {
  ambient: [0.30, 0.29, 0.47], fogTop: [0.40, 0.385, 0.62], fogBottom: [0.165, 0.15, 0.31],
  fogCentre: [0.78, 0.76, 0.98], fogFocus: [0.5, 0.42], fogStrength: 0.86,
  shaft: [0.80, 0.78, 16, 0.12], mist: 0.46, bloom: 0.85, bloomThreshold: 0.76,
};
const cue = (rect, room, game, tick, up) => { const s = signAt(room, game.player); if (s && !game.talk && !game.ending && !room.sealed) chevron(rect, { x: s.x, mode: "enter" }, s.feet - up, tick, true); };

const WEST = brokenLight(196, 108, 58, 210, 311, 9), MID = brokenLight(346, 170, 34, 236, 313, 16), EAST = brokenLight(556, 86, 66, 152, 317, 8);
// The vault has fallen in over the middle of the hall: one long hole to the sky, the stumps of its ribs still leaning in.
const VAULT = y => {
  if (y < 16 || y >= 50) return [];
  const u = (y - 16) / 34, n = y >> 2, r = k => Math.round(hash(n, k, 91) * 12), a = 176 + Math.round(u * u * 46) + r(1), b = 470 - Math.round(u * u * 60) - r(2);
  const ribs = [[232, 1, 7], [304, -1, 5], [366, 1, 8], [420, -1, 6]].filter((_, i) => u < [1, 0.62, 1, 0.8][i]), out = []; let from = a;
  for (const [x, d, w] of ribs) { const X = Math.round(x + d * u * 16); if (X > from && X + w < b) { out.push([from, X]); from = X + w; } }
  return [...out, [from, b]];
};
const L1 = brokenLight(172, 74, 88, 178, 331, 8), L2 = brokenLight(268, 128, 52, 222, 333, 0), L3 = brokenLight(418, 62, 100, 160, 337, 7);
const hallHole = y => (y < 50 ? VAULT(y) : [...L1(y), ...L2(y), ...L3(y)]);

export const BEYOND_ART = {
  "door-passage": {
    sky: [0.40, 0.39, 0.60], seed: 241, light: LIGHT, lanterns: [], furnaces: [],
    lights: (game, tick = game.tick) => [
      ...glow([[250, 130, 130, 0.95], [430, 130, 180, 1.2], [430, 250, 120, 0.6], [600, 130, 100, 0.8], [770, 130, 100, 0.9], [712, 240, 70, 0.55], [600, 268, 44, 0.5]]),
      { x: 92, y: 160, radius: 86, color: WARM, intensity: 1.35, shadow: false },
      { x: 868, y: 262, radius: 120, color: VIOLET, intensity: 1.2 + 0.4 * breath(tick), shadow: false },
      shrineLight(game, 712, 296),
    ],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "beyond-wall", rect => breached(rect, 8, 888, 16, 296, y => [...WEST(y), ...MID(y), ...EAST(y), ...lancetRow(y, 754, 40, 84, 104)], 241));
      layer(rect, room, "beyond-back", rect => {
        vaultRib(rect, 20, 184, 96, 78, 0.409); vaultRib(rect, 184, 326, 84, 66, 0.409); vaultRib(rect, 326, 536, 84, 68, 0.409, 0.42); vaultRib(rect, 536, 662, 84, 66, 0.409); vaultRib(rect, 662, 830, 90, 72, 0.409);
        blind(rect, [[112, 44, 82, 176], [826, 40, 96, 214]]);
        for (const [x, f] of [[184, 200], [326, 264], [536, 296], [662, 296], [826, 296]]) pier(rect, x, 82, f);
        // The sill under the middle light, its moulding broken where the roots came through.
        rect(338, 270, 186, 4, S.light, { z: 0.405 }); rect(338, 270, 186, 1, S.lip, { z: 0.405 }); rect(338, 274, 186, 2, S.dark, { z: 0.405 });
        root(rect, 338, 96, 1.2, 150, 11, 0.4, 6); root(rect, 524, 70, 1.9, 170, 13, 0.4, 7); root(rect, 302, 60, 1.9, 120, 15, 0.402, 5); root(rect, 560, 218, 0.4, 70, 17, 0.4, 5); root(rect, 650, 60, 1.75, 150, 19, 0.402, 5); root(rect, 520, 262, 2.5, 50, 21, 0.399, 4);
        strands(rect, 352, 512, 0, 46, 23, 0.396, 0, { x: 346, y: 34, w: 170, h: 236 }); strands(rect, 200, 300, 0, 36, 25, 0.396, 0, { x: 196, y: 58, w: 108, h: 210 }); strands(rect, 560, 638, 0, 34, 27, 0.396, 0, { x: 556, y: 66, w: 86, h: 152 });
        litChain(rect, 142, 18, 88, 0.39); litChain(rect, 800, 18, 70, 0.39);
        scratches(rect, 600, 296);
      });
      solids(rect, room, this.lips, this.seed, kit);
      kit.shrine(rect, 712, 296, tick, room.shrineState);
      candles(rect, 84, 176, [[0, 11], [6, 7], [14, 14]], tick); candles(rect, 20, 176, [[0, 8], [6, 12]], tick);
      layer(rect, room, "beyond-front", rect => {
        relief(rect, [[40, 44, 104, 324], [100, 44, 104, 324], [160, 44, 92, 324], [220, 40, 62, 324], [420, 40, 34, 352], [500, 40, 34, 352], [580, 40, 34, 352], [660, 40, 34, 352], [740, 40, 34, 352], [820, 40, 34, 352]]);
        flowers(rect, 404, 436, 296, 31, 0.36); flowers(rect, 640, 662, 296, 33, 0.36); flowers(rect, 780, 806, 296, 35, 0.36); flowers(rect, 146, 164, 176, 37, 0.36);
        scored(rect, 420, 872, 296, 41);
        feathers(rect, 296, [448, 566, 634, 792, 846]); feathers(rect, 176, [128]);
      });
    },
    over({ rect, room, tick, game }) { cue(rect, room, game, tick, 66); },
  },
  "gate-hall": {
    sky: [0.40, 0.39, 0.60], seed: 251, light: { ...LIGHT, fogFocus: [0.5, 0.36] }, lanterns: [], furnaces: [],
    lights: game => {
      const b = breath(game.tick), { room } = game;
      return [
        ...glow([[208, 140, 110, 0.85], [332, 120, 170, 1.2], [332, 262, 120, 0.55], [448, 150, 90, 0.7], [320, 30, 130, 0.6]]),
        { x: 86, y: 296, radius: 92, color: WARM, intensity: 1.35, shadow: false }, { x: 142, y: 300, radius: 58, color: WARM, intensity: 0.9, shadow: false },
        { x: GATE.x, y: 286, radius: 128, color: VIOLET, intensity: 1.3 + 0.8 * b, shadow: false },
        { x: GATE.x, y: GATE.seal.y, radius: 78, color: SEAL, intensity: room.failing ? 0.35 : room.held ? 0.6 : 1.15, shadow: false },
      ];
    },
    paint({ rect, room, tick, kit, game }) {
      layer(rect, room, "beyond-wall", rect => breached(rect, 32, 608, 16, 312, hallHole, 251));
      layer(rect, room, "beyond-back", rect => {
        vaultRib(rect, 40, 164, 100, 74, 0.409); vaultRib(rect, 164, 258, 92, 60, 0.409, 0.5); vaultRib(rect, 484, 612, 92, 66, 0.409);
        blind(rect, [[66, 44, 120, 250], [118, 34, 96, 250]]);
        for (const [x, f] of [[158, 312], [257, 312], [406, 312], [492, 312]]) pier(rect, x, 92, f);
        for (const [a, b] of [[170, 247], [268, 396], [416, 482]]) { const y = a === 170 ? 266 : a === 268 ? 274 : 260; rect(a, y, b - a, 4, S.light, { z: 0.405 }); rect(a, y, b - a, 1, S.lip, { z: 0.405 }); rect(a, y + 4, b - a, 2, S.dark, { z: 0.405 }); }
        for (const [x, y, a, n, s, w] of [[172, 150, 1.4, 150, 51, 7], [250, 120, 1.75, 176, 53, 6], [400, 130, 1.3, 170, 55, 6], [482, 160, 1.8, 140, 57, 7], [160, 270, 0.5, 60, 59, 5], [486, 262, 2.6, 60, 61, 5]]) root(rect, x, y, a, n, s, 0.4, w);
        strands(rect, 272, 392, 0, 42, 63, 0.396, 0, { x: 268, y: 52, w: 128, h: 222 }); strands(rect, 176, 242, 0, 34, 65, 0.396, 0, { x: 172, y: 88, w: 74, h: 178 }); strands(rect, 422, 476, 0, 30, 67, 0.396, 0, { x: 418, y: 100, w: 62, h: 160 });
        for (const [x, y] of [[244, 120], [312, 86], [382, 132], [440, 78]]) litChain(rect, x, 18, y, 0.385);
        swag(rect, 60, 40, 158, 34, 26, 0.386); swag(rect, 492, 36, 600, 44, 22, 0.386);
        flowers(rect, 176, 200, 312, 71, 0.41); flowers(rect, 462, 486, 312, 73, 0.41);
      });
      gateHallStone(rect);
      room.failing = endingReady(game) || game.ending?.stage === "sealing" && game.ending.age < 360;
      room.held = vesselHidden(game);
      sealedGate(rect, room, tick);
      solids(rect, room, this.lips, this.seed, kit);
      candles(rect, 72, 312, [[0, 10], [7, 17], [14, 12], [21, 6]], tick, 0.4); candles(rect, 136, 312, [[0, 8], [6, 13], [12, 6]], tick, 0.4);
      layer(rect, room, "beyond-front", rect => {
        relief(rect, [[70, 40, 26, 354], [150, 40, 26, 354], [230, 40, 26, 354], [310, 40, 26, 354], [390, 40, 26, 354], [470, 40, 26, 354]]);
        scored(rect, 60, 524, 312, 77); feathers(rect, 312, [212, 372, 470, 506]); slab(rect);
      });
    },
    over({ rect, room, tick, game }) { cue(rect, room, game, tick, 58); },
  },
};
