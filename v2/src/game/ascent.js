// The finale in grey (Milestone 5.4c, docs/design/ARCHBISHOP.md): the Ascent, the Archbishop's stage, and the climb.
// Playable shapes and rules only. The story comes here by the tearing-out (tearing.js, 5.9a) and wakes at the foot of
// the Ascent or at its shrine; in practice, ?room=ascent, last-stage or last-climb. Collision and rules live here, the drawing in ascent-art.js.
//
//   Stones (one-way ledges of light) by kind:
//     gather   takes shape as the Vessel comes near, and stays
//     light    as gather, but only within the Lantern's light, and only for one who carries it
//     fade     as gather, but goes 1.5 s after it is first stood on, and comes back
//     beat     there for 100 ticks of every 160; `phase` puts neighbours on opposite halves
//     still    always there
//   The void: always below the last firm footing; it costs a Ward and returns the Vessel there.
//   Curtains of light: a shadow dash passes them; anything else is a fall.
//   Relics: touched, they return for good (for this visit), with the Wards and Soul that go with them.
import { RELICS, DASH_FREEZE } from "./armory.js";
import { LANTERN_RADIUS } from "./armory.js";
import { caps } from "./progression.js";
import { hitsBox, rect } from "../engine/physics.js";

export const GATHER = 18, FADE = { stand: 90, gone: 110, warn: 36 }, BEAT = { period: 160, there: 100, warn: 24 };
const VOID_DROP = 130;                       // how far below the last footing the void lies
export const RISE = { speed: 0.6, under: 40 }; // the climb: px a tick, and how close it comes under the footing
export const THICK = 16;                      // a stone's side: enough to cling to and kick off, still passed from below
export const BLADE = { every: 130, speed: 2.6, w: 14, h: 6 };

const stone = (x, feet, w, h = THICK, kind = "gather", more = {}) => ({ x, feet, w, h, kind, ...more });
const gridOf = (cols, rows, solids, glyphs) => {
  const g = Array.from({ length: rows }, () => Array(cols).fill("."));
  for (const [x, y, w, h] of solids) for (let r = y / 8; r < (y + h) / 8; r++) for (let c = x / 8; c < (x + w) / 8; c++) g[r][c] = "#";
  for (const [ch, x, feet] of glyphs) g[feet / 8 - 1][Math.floor(x / 8)] = ch;
  return g.map(r => r.join("")).join("\n");
};

export const ASCENT_ROOMS = {
  ascent: {
    name: "The Ascent", grid: gridOf(220, 150, [
      [40, 1080, 128, 24],                         // where the Vessel wakes
      [1040, 520, 216, 24], [1040, 400, 216, 88],  // the Aegis's passage: 32 px of headroom
      [800, 504, 200, 32],                         // the stand
      [1080, 200, 256, 32],                        // the top: the shrine and the way to his stage
    ], [["S", 84, 1080], ["1", 1308, 200]]),
    doors: { 1: { to: "last-stage", door: 1, mode: "enter", face: -1 } },
    rest: { x: 1180, feet: 200 },
    sky: {
      gentle: true, // no fall here can kill
      // Pillars, narrow and deep, and slabs, wide and shallow, in turn (the owner's playtest, 2026-12-22).
      stones: [
        stone(208, 1064, 72, 12), stone(328, 1048, 32, 44), stone(416, 1048, 88, 14),
        stone(552, 1032, 40, 16, "light"), stone(636, 1008, 28, 40, "light"), stone(548, 976, 60, 12, "light"), stone(648, 944, 36, 28, "light"), stone(740, 936, 80, 14),
        stone(896, 880, 40, 48), stone(1048, 836, 68, 12), stone(964, 772, 40, 36), stone(1100, 712, 64, 12), stone(1288, 700, 108, 20),
        stone(1444, 700, 140, 14), stone(1644, 664, 32, 44, "fade"), stone(1540, 604, 64, 12, "fade"), stone(1460, 548, 32, 36, "fade"), stone(1296, 520, 80, 16),
        stone(688, 448, 68, 12, "beat", { phase: 0 }), stone(604, 396, 32, 44, "beat", { phase: 80 }), stone(696, 340, 80, 12, "beat", { phase: 0 }), stone(848, 288, 34, 44, "beat", { phase: 80 }), stone(956, 232, 76, 12, "beat", { phase: 0 }),
      ],
      relics: [["lantern", 460, 1048], ["wings", 780, 936], ["veil", 1330, 700], ["aegis", 1336, 520], ["censer", 960, 504], ["chalice", 900, 504], ["crown", 840, 504]],
      curtains: [{ x: 1512, y0: 596, y1: 760 }, { x: 1412, y0: 380, y1: 620 }],
      blades: [{ x: 1052, y: 509, to: 1262, face: 1 }],
    },
    actors: [{ id: "shape-1", kind: "walker", x: 850, feet: 504, face: 1 }, { id: "shape-2", kind: "walker", x: 930, feet: 504, face: -1 }],
  },
  // Phases 1-3: one broad platform, both sides open.
  "last-stage": {
    name: "The Archbishop's Stage", grid: gridOf(80, 45, [[136, 264, 368, 40]], [["S", 212, 264], ["1", 156, 264], ["2", 484, 264]]),
    doors: { 1: { to: "ascent", door: 1, mode: "enter", face: 1 }, 2: { to: "last-climb", door: 1, mode: "enter", face: -1 } },
    sky: { whole: true, void: 336, stones: [], relics: [], curtains: [], blades: [] },
    actors: [{ id: "nehushtar", kind: "nehushtar", x: 320, feet: 224, face: -1 }],
  },
  // Phases 4-6: six platforms over the void, the climb out of them, and two far apart at the top.
  "last-climb": {
    name: "The Climb", grid: gridOf(80, 180, [], [["S", 316, 1352], ["1", 340, 1352]]),
    doors: { 1: { to: "last-stage", door: 2, mode: "enter", face: 1 } },
    sky: {
      whole: true, void: 1408, hold: 1080, begins: 1170, summit: 276,
      stones: [
        ...[[48, 1336, 56], [168, 1288, 64], [288, 1352, 72], [296, 1224, 56], [412, 1288, 64], [536, 1232, 56]].map(([x, y, w]) => stone(x, y, w, THICK, "still")),
        ...[[400, 1164, 72, 12], [276, 1104, 32, 48], [108, 1048, 76, 12], [236, 988, 36, 40], [368, 928, 72, 12], [524, 872, 32, 48], [396, 808, 68, 12], [272, 752, 36, 40], [112, 696, 72, 12], [244, 632, 34, 44], [372, 576, 72, 12], [516, 520, 32, 48], [376, 460, 64, 12], [256, 404, 36, 36], [284, 340, 68, 12]].map(s => stone(...s)),
        stone(150, 276, 72, 20), stone(418, 276, 72, 20),
      ],
      relics: [], curtains: [], blades: [],
    },
    actors: [{ id: "nehushtar", kind: "nehushtar", x: 320, feet: 1340, face: -1 }],
  },
};
for (const layout of Object.values(ASCENT_ROOMS)) Object.assign(layout, { climbs: [], keepClear: [], dripless: true });

// The live rules of a sky room, built with it (rooms.js).
export function makeSky(spec, map) {
  if (!spec) return null;
  const { stones } = spec;
  const live = stones.map((s, i) => {
    // Near enough to have taken shape before it is needed: the gap from the stone before it, and a little.
    const from = stones[i - 1], gap = from ? Math.max(0, s.x - from.x - from.w, from.x - s.x - s.w) : 0;
    const shelf = { ...rect(s.x, s.feet, s.w, 6), deep: s.h, stone: true, absent: s.kind === "still" ? 0 : 1 };
    map.shelves.push(shelf);
    return { ...s, reach: Math.max(130, gap + 60), shelf, form: s.kind === "still" ? 1 : 0, stood: 0, gone: 0 };
  });
  return { ...spec, stones: live, age: 0, line: spec.void ?? Infinity, begun: false, top: Infinity, curtains: spec.curtains.map(c => ({ ...c })), blades: spec.blades.map(b => ({ ...b, flying: [] })), turned: 0 };
}

const nearest = (s, p) => Math.hypot(Math.max(s.x - p.x, 0, p.x - s.x - s.w), s.feet - p.centerY);
const FIRM = new Set(["gather", "still"]);
// The kinds a fall may return the Vessel to.
export function firmUnder(room, player) {
  if (!room.sky) return true;
  const on = room.sky.stones.find(s => !s.shelf.absent && Math.abs(s.feet - player.feet) < 1 && player.x >= s.x && player.x < s.x + s.w);
  // Nor right up against a curtain, where a held stick would walk straight back into it.
  if (room.sky.curtains.some(c => Math.abs(c.x - player.x) < 32 && player.feet > c.y0 && player.b.y < c.y1)) return false;
  return !on || FIRM.has(on.kind);
}

// Before the Vessel moves: which stones are there this tick.
export function stepSky(game) {
  const { room, player } = game, sky = room.sky;
  if (!sky) return;
  sky.age++;
  for (const s of sky.stones) {
    // While he holds the six stones the way up is not there (5.9b).
    if (sky.shut && s.feet < sky.begins) { s.form = 0; s.shelf.absent = 1; continue; }
    if (s.kind === "still") { if (s.feet > sky.line) s.shelf.absent = 1; continue; }
    const near = nearest(s, player), seen = s.kind === "light" ? player.has("lantern") && near <= LANTERN_RADIUS : near <= s.reach;
    const was = s.form;
    if (s.kind === "light") s.form = Math.max(0, Math.min(1, s.form + (seen ? 1 : -1) / GATHER));
    else if (seen || s.form > 0) s.form = Math.min(1, s.form + 1 / GATHER);
    // A stone is heard taking shape, never two at once.
    if (s.form >= 1 && was < 1 && game.tick - (sky.heard ?? -99) >= 12) { sky.heard = game.tick; game.cue("stone-form", { x: s.x + s.w / 2 }); }
    let there = s.form >= 1 || (s.kind === "light" && s.form > 0 && !s.shelf.absent);
    if (s.kind === "fade") {
      const on = player.b.grounded && !s.shelf.absent && Math.abs(player.feet - s.feet) < 1 && player.x + 4 > s.x && player.x - 4 < s.x + s.w;
      if (s.gone > 0) { if (--s.gone === 0) s.form = 0; }
      else if (s.stood > 0 || on) { if (++s.stood >= FADE.stand) { s.stood = 0; s.gone = FADE.gone; } }
      if (s.gone > 0) there = false;
    }
    if (s.kind === "beat") there &&= beatAt(sky, s) < BEAT.there;
    if (s.feet > sky.line) there = false; // the void has it
    s.shelf.absent = there ? 0 : 1;
  }
}
export const beatAt = (sky, s) => (sky.age + s.phase) % BEAT.period;

// After the Vessel has moved: its Relics, the blades, the void. Returns a fall ({ line, gentle }) or null.
export function skyFall(game) {
  const { room, player } = game, sky = room.sky;
  if (!sky || player.hp <= 0) return null;
  const { b } = player;
  // Open sides: nothing to hold on to, only the edge of the world.
  b.x = Math.max(0, Math.min(room.width - b.w, b.x));
  for (const [id, x, feet] of sky.relics) if (!player.has(id) && Math.abs(player.x - x) < 14 && player.feet <= feet + 1 && player.feet > feet - 40) returnRelic(game, id);
  for (const t of sky.blades) {
    if (sky.age % BLADE.every === 0) t.flying.push({ x: t.x, y: t.y, dir: t.face, age: 0 });
    for (const f of t.flying) {
      f.x += f.dir * BLADE.speed; f.age++;
      const box = { kind: "box", x: f.x - BLADE.w / 2, y: f.y - BLADE.h / 2, w: BLADE.w, h: BLADE.h };
      if (f.dir === t.face && hitsBox(box, b)) {
        const got = player.hp > 1 || !sky.gentle ? player.hurt(8, f.x - f.dir * 20, true, sky.gentle ? Math.min(2, player.hp - 1) : 2) : false;
        if (player.action?.kind === "guard" && player.action.caught) { f.dir = -f.dir; sky.turned++; }
        else if (got === true) f.spent = true;
      }
    }
    t.flying = t.flying.filter(f => !f.spent && f.x > t.x - 10 && f.x < t.to);
  }
  if (b.grounded && firmUnder(room, player)) {
    sky.top = Math.min(sky.top, player.feet);
    if (sky.begins && player.feet <= sky.begins) sky.begun = true;
  }
  const foot = game.safe.feet;
  if (sky.begins) { if (sky.begun) sky.line = Math.max(sky.line - RISE.speed, Math.min(sky.line, foot + RISE.under), sky.summit + 60); }
  else if (sky.void === undefined) sky.line = foot + VOID_DROP;
  const a = player.action, dashing = a?.kind === "dash" && a.shadow && a.age > DASH_FREEZE;
  if (!dashing) for (const c of sky.curtains) if (b.x < c.x + 2 && b.x + b.w > c.x - 2 && b.y < c.y1 && b.y + b.h > c.y0) return { line: player.feet, gentle: sky.gentle, curtain: true };
  return player.feet > sky.line + 6 ? { line: sky.line, gentle: sky.gentle, free: sky.kind } : null;
}

// A Relic comes back: its ability, a Ward or two, and its Soul.
export function returnRelic(game, id, quiet = false) {
  const { player } = game, state = player.state, at = state.gates.indexOf(id);
  if (at < 0 || player.has(id)) return;
  // In the story the gate keeps its record of what was given; the Relic is only home again.
  if (game.story) (state.regained ??= []).push(id);
  else { state.gates[at] = null; (game.restored ??= new Set()).add(id); }
  const cap = caps(state);
  player.hp = cap.hp; player.soul = cap.soul;
  game.returned = { id, name: RELICS.find(r => r.id === id).name, tick: game.tick, x: player.x, feet: player.feet };
  if (!quiet) game.cue("relic-home", { x: player.x });
  if (game.story) game.save();
}
// His stages are only ever met at full strength.
export function armFor(game) {
  if (!game.room.sky?.whole) return;
  for (const r of RELICS) if (!game.player.has(r.id)) returnRelic(game, r.id, true);
  game.returned = null;
}
