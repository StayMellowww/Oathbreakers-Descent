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

const stone = (x, feet, w, kind = "gather", more = {}) => ({ x, feet, w, kind, ...more });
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
      stones: [
        stone(216, 1064, 56), stone(320, 1048, 56), stone(424, 1048, 72),
        stone(552, 1032, 40, "light"), stone(632, 1008, 40, "light"), stone(560, 976, 40, "light"), stone(648, 944, 40, "light"), stone(744, 936, 72),
        stone(900, 880, 48), stone(1060, 836, 48), stone(968, 772, 48), stone(1112, 712, 48), stone(1288, 700, 108),
        stone(1444, 700, 140), stone(1640, 664, 48, "fade"), stone(1548, 604, 48, "fade"), stone(1456, 548, 48, "fade"), stone(1296, 520, 80),
        stone(704, 448, 56, "beat", { phase: 0 }), stone(592, 396, 56, "beat", { phase: 80 }), stone(712, 340, 56, "beat", { phase: 0 }), stone(840, 288, 56, "beat", { phase: 80 }), stone(968, 232, 56, "beat", { phase: 0 }),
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
        stone(48, 1336, 56, "still"), stone(168, 1288, 64, "still"), stone(288, 1352, 72, "still"), stone(296, 1224, 56, "still"), stone(412, 1288, 64, "still"), stone(536, 1232, 56, "still"),
        ...[[400, 1164, 56], [264, 1104, 56], [120, 1048, 56], [232, 988, 48], [376, 928, 56], [520, 872, 48], [408, 808, 48], [264, 752, 56], [128, 696, 48], [240, 632, 48], [384, 576, 56], [512, 520, 48], [384, 460, 48], [248, 404, 56], [296, 340, 48]].map(s => stone(...s)),
        stone(150, 276, 72), stone(418, 276, 72),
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
    const shelf = { ...rect(s.x, s.feet, s.w, 6), deep: THICK, stone: true, absent: s.kind === "still" ? 0 : 1 };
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
