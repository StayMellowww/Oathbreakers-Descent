// Nehushtar, Who Sat in the Throne (Milestone 5.9: his spells and phases 1-3; nehushtar-heights.js has the rest; docs/design/ARCHBISHOP-FIGHT.md, approved 2026-12-22).
// He never walks and his touch does no harm. He folds into his six wings, is gone, and gathers in another of five places
// over the broad stage; each time he appears he casts one attack, and hangs there to be cut. What he casts is a spell
// (`a.spells`) with a life of its own, so that it can outlast his leaving. His blows take two Wards; the teeth take one.
//
// Fairness, by rule: only the Tithe and the Table may still be alive when a new tell begins, never both; the Table never
// joins the Hours or the curtain, and the Tithe never joins the curtain. `a.x0` is his middle. Ticks at 60 Hz, V2 px.
import { hitsBox, rect } from "../engine/physics.js";
import { H, HEIGHTS, bandsFor, stoneFor, thinkHeights } from "./nehushtar-heights.js";

export const STAGE = { left: 136, right: 504, floor: 264 };
export const N = {
  hp: 1840, floors: [1470, 1060, 785], w: 64, h: 96, up: 40, tall: 140,
  fold: 14, gone: 10, gather: 22, places: [180, 250, 320, 390, 460], berth: 56, stay: 104,
  wake: 20, reveal: [150, 70], beat: 120, stagger: { hits: 10, window: 180, still: 80 }, broken: 240,
  halo: { rays: 8, r: 4, bursts: [2, 4, 3] },
  host: { ring: 44, half: 4, later: 46 },
  brands: { gap: 64, w: 14, tall: 44, rows: [2, 4], rain: 44 },
  hours: { w: 8, walls: [2, 3, 3], floorGap: 32, gap: [44, 100], edge: 28 },
  veil: { w: 10, edge: 28 },
  tithe: { turn: 0.03, life: 240, r: 6, coins: [2, 3, 2] },
  // He begins slowly and gathers speed (the owner's playtest, 2026-12-22): every attack has three paces, and a spell
  // carries its own as `v`. See paceOf.
  pace: {
    halo: [{ tell: 46, every: 56 }, { tell: 38, every: 48 }, { tell: 30, every: 40 }],
    host: [{ blades: 8, tell: 48, speed: 2, again: 40 }, { blades: 10, tell: 41, speed: 2.5, again: 32 }, { blades: 10, tell: 34, speed: 3, again: 26 }],
    brands: [{ tell: 46, fall: 26, every: 70 }, { tell: 40, fall: 18, every: 54 }, { tell: 34, fall: 12, every: 44 }],
    hours: [{ tell: 48, speed: 1.8, every: 84, high: 180 }, { tell: 42, speed: 2.1, every: 72, high: 156 }, { tell: 36, speed: 2.5, every: 60, high: 132 }],
    veil: [{ tell: 52, speed: 1.6, behind: 100 }, { tell: 46, speed: 1.8, behind: 90 }, { tell: 40, speed: 2, behind: 80 }],
    tithe: [{ tell: 40, speed: 0.9 }, { tell: 34, speed: 1.05 }, { tell: 28, speed: 1.2 }],
  },
  table: { tell: 120, life: 300, tall: 10, ends: 72 },
};
const { left: L, right: R, floor: F } = STAGE, MID = (L + R) / 2, TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// The stronger forms belong to the second phase; on small stones he uses the first ones.
const late = a => (a.phase === 2 ? 1 : 0), form = a => (a.phase === 1 ? 0 : a.phase === 2 ? 1 : 2), high = a => a.phase >= 4 && a.state !== "broken";
// Slowest in the Throne, quicker once the Table is laid, quickest in the Sentence. On the six stones, where the footing is
// small, he goes back a pace until he is hurt.
export const paceOf = a => (a.phase === 1 ? 0 : a.phase === 2 || (a.phase === 4 && a.hp > H.hurt) ? 1 : 2);
export const areaOf = a => (high(a) ? HEIGHTS : { left: L, right: R, top: 0, floor: F });
export const haloAt = a => ({ x: a.x0, y: (a.y0 ?? F - N.up) - 118 });
export const heartAt = (x0, y0 = F - N.up) => ({ x: x0, y: y0 - 70 });

export const HIDDEN = new Set(["dormant", "gone", "rise"]);
const OUT_OF_REACH = new Set(["dormant", "reveal", "gone", "beat", "broken", "rise", "sink", "follow", "dawn", "let"]);
export const nehushtarGuarded = a => OUT_OF_REACH.has(a.state) || (a.state === "gather" && a.timer < N.gather / 2);
export function go(a, state) { a.was = a.state; a.state = state; a.timer = 0; }
// A small dice of his own, kept on him, so that the same play always meets the same fight.
export function roll(a, n) { a.seed = (Math.imul(a.seed, 1103515245) + 12345) >>> 0; return (a.seed >>> 8) % n; }
function settle(a) { Object.assign(a.b, { x: a.x0 - N.w / 2, y: a.y0 - N.h, w: N.w, h: N.h, vx: 0, vy: 0 }); }

const strikesStone = (c, a, game) => {
  const r = N.tithe.r - 2, on = (x, y, w, h) => c.x > x - r && c.x < x + w + r && c.y > y - r && c.y < y + h + r;
  return high(a) ? game.room.sky.stones.some(s => !s.shelf.absent && on(s.x, s.feet, s.w, s.h)) : on(L, F, R - L, 40);
};

// ---- The seven attacks ---------------------------------------------------------------------------
// Each spell: `make` its state, `step` it a tick (true when it is over), `hits` what of it hurts now.
const SPELLS = {
  halo: {
    make: a => ({ ...haloAt(a), bursts: N.halo.bursts[form(a)], turn: roll(a, 45) / 360 * TAU }),
    step: s => s.t >= s.bursts * s.v.every,
    hits: s => (s.t % s.v.every >= s.v.tell ? rays(s, Math.floor(s.t / s.v.every)).map(shape => ({ shape, x: s.x })) : []),
  },
  host: {
    make: (a, game, v) => {
      if (late(a)) a.next = place(a, game);
      const on = (x0, at, half) => ({ ...heartAt(x0, a.y0), at, blades: Array.from({ length: v.blades }, (_, i) => ({ g: (i + half) / v.blades * TAU, d: N.host.ring })) });
      return { rings: [on(a.x0, 0, 0), late(a) ? on(a.next, N.host.later, 0.5) : on(a.x0, v.again, 0.5)] };
    },
    step: (s, a, game) => {
      for (const r of s.rings) {
        if (s.t === r.at + s.v.tell) game.cue("nehushtar-host", { x: r.x });
        if (s.t > r.at + s.v.tell) for (const b of r.blades) b.d += s.v.speed;
        r.blades = r.blades.filter(b => !b.spent && b.d < 420);
      }
      return s.rings.every(r => !r.blades.length);
    },
    hits: s => s.rings.flatMap(r => (s.t > r.at + s.v.tell ? r.blades.map(b => { const p = bladeAt(r, b); return { shape: rect(p.x - N.host.half, p.y - N.host.half, N.host.half * 2, N.host.half * 2), x: r.x, turn: true, spend: b }; }) : [])),
  },
  brands: {
    make: (a, game, v) => ({ rows: N.brands.rows[late(a)], shift: roll(a, 2), every: v.every }),
    step: (s, a, game) => { const k = (s.t - s.v.tell - s.v.fall) / s.every; if (Number.isInteger(k) && k >= 0 && k < s.rows) game.cue("nehushtar-brand", { x: MID }); return s.t >= (s.rows - 1) * s.every + s.v.tell + s.v.fall + 13; },
    hits: s => brandsAt(s).filter(b => b.falling).map(b => ({ shape: rect(b.x - N.brands.w / 2, b.y - N.brands.tall, N.brands.w, N.brands.tall), x: b.x })),
  },
  hours: {
    // From the far side of the Vessel; from phase 2 the two sides take turns.
    make: (a, game, v) => { const from = game.player.x < MID ? 1 : -1; if (high(a)) return { walls: bandsFor(game.player.feet).map((band, i) => ({ i, from, gap: H.bands[band], at: v.tell + i * v.high, x: null })) }; return { walls: [0, 1, 2].slice(0, N.hours.walls[form(a)]).map(i => ({ i, from: late(a) && i % 2 ? -from : from, low: i % 2 === 0, at: v.tell + i * v.every, x: null })) }; },
    step: (s, a, game) => {
      for (const w of s.walls) if (s.t >= w.at) { if (w.x === null) { const A = areaOf(a); w.x = w.from < 0 ? A.left - N.hours.edge : A.right + N.hours.edge; game.cue("nehushtar-wall", { x: w.x }); } else w.x -= w.from * s.v.speed; }
      return s.walls.every(w => w.x !== null && (w.x < areaOf(a).left - 40 || w.x > areaOf(a).right + 40));
    },
    hits: (s, a) => s.walls.filter(w => w.x !== null && w.x > areaOf(a).left - 32 && w.x < areaOf(a).right + 32).flatMap(w => wallParts(w).map(shape => ({ shape, x: w.x + w.from * 12 }))),
  },
  veil: {
    make: (a, game, v) => { const from = game.player.x < MID ? 1 : -1; return { from, sheets: Array.from({ length: 1 + late(a) }, (_, i) => ({ at: v.tell + i * v.behind, x: null })) }; },
    step: (s, a, game) => {
      for (const w of s.sheets) if (s.t >= w.at) { if (w.x === null) { const A = areaOf(a); w.x = s.from < 0 ? A.left - N.veil.edge : A.right + N.veil.edge; game.cue("nehushtar-veil", { x: w.x }); } else w.x -= s.from * s.v.speed; }
      return s.sheets.every(w => w.x !== null && (w.x < areaOf(a).left - 40 || w.x > areaOf(a).right + 40));
    },
    hits: (s, a) => s.sheets.filter(w => w.x !== null && w.x > areaOf(a).left - 32 && w.x < areaOf(a).right + 32).map(w => ({ shape: rect(w.x - N.veil.w / 2, areaOf(a).top, N.veil.w, areaOf(a).floor - areaOf(a).top), x: w.x + s.from * 12 })),
  },
  tithe: {
    make: a => { const n = a.phase >= 6 ? 1 : N.tithe.coins[form(a)]; return { life: a.phase >= 6 ? H.coin.life : N.tithe.life, coins: Array.from({ length: n }, (_, i) => ({ x: a.x0 + (i - (n - 1) / 2) * 44, y: a.y0 - 92 + (i % 2) * 14, g: Math.PI / 2 })), spilt: [] }; },
    step: (s, a, game) => {
      const { player: p } = game;
      if (s.t === s.v.tell) game.cue("nehushtar-coin", { x: a.x0 });
      if (s.t >= s.v.tell) for (const c of s.coins) {
        const turn = ((Math.atan2(p.centerY - c.y, p.x - c.x) - c.g + Math.PI * 3) % TAU) - Math.PI;
        c.g += clamp(turn, -N.tithe.turn, N.tithe.turn); c.x += Math.cos(c.g) * s.v.speed; c.y += Math.sin(c.g) * s.v.speed;
        if (strikesStone(c, a, game)) { c.spent = true; s.spilt.push({ x: c.x, y: c.y, t: s.t }); game.cue("nehushtar-coin", { x: c.x }); }   // it breaks on any stone (the owner's playtest)
      }
      s.coins = s.coins.filter(c => !c.spent && c.y < areaOf(a).floor + 90);
      s.spilt = s.spilt.filter(q => s.t - q.t < 20);
      return (!s.coins.length && !s.spilt.length) || s.t >= s.v.tell + s.life;
    },
    hits: s => (s.t >= s.v.tell ? s.coins.map(c => ({ shape: { kind: "circle", x: c.x, y: c.y, r: N.tithe.r - 1 }, x: c.x, spend: c })) : []),
  },
  table: {
    // The half the Vessel stands on. In phase 3, both ends, and it stays.
    // Above, the one stone the Vessel stands on: there is always another beside it.
    make: (a, game) => { if (!high(a)) return SPELLS.table.half(a, game); const s = stoneFor(game); return { spans: [[s.x, s.x + s.w, s.feet]], stays: false, ...H.table }; },
    half: (a, game) => ({ ...N.table, spans: a.phase >= 3 ? [[L, L + N.table.ends], [R - N.table.ends, R]] : [game.player.x < MID ? [L, MID] : [MID, R]], stays: a.phase >= 3 }),
    step: (s, a, game) => { if (s.t === s.tell) game.cue("nehushtar-teeth", { x: MID }); return !s.stays && s.t >= s.tell + s.life; },
    hits: s => (s.t >= s.tell ? s.spans.map(([x0, x1, y = F]) => ({ shape: rect(x0, y - N.table.tall, x1 - x0, N.table.tall), x: MID, wards: 1 })) : []),
  },
  // The climb: one ray, that follows the Vessel, stops, and burns.
  ray: {
    make: a => ({ ...haloAt(a), g: -Math.PI / 2 }),
    step: (s, a, game) => { const k = H.climb.ray, p = game.player; if (s.t <= k.aim) { Object.assign(s, haloAt(a)); s.g = Math.atan2(p.centerY - s.y, p.x - s.x); } if (s.t === k.aim + k.hold - 6) game.cue("nehushtar-ray", { x: s.x }); return s.t >= k.aim + k.hold + k.burn + k.rest; },
    hits: s => { const k = H.climb.ray, t = s.t - k.aim - k.hold; return t >= 0 && t < k.burn ? [{ shape: rayOf(s), x: s.x }] : []; },
  },
};
export const rayOf = s => ({ kind: "capsule", x: s.x + Math.cos(s.g) * 18, y: s.y + Math.sin(s.g) * 18, ex: s.x + Math.cos(s.g) * 700, ey: s.y + Math.sin(s.g) * 700, r: H.climb.ray.r });
export const spell = (kind, a, game) => { const v = N.pace[kind]?.[paceOf(a)]; return { kind, t: 0, v, ...SPELLS[kind].make(a, game, v) }; };
export const ATTACKS = Object.keys(SPELLS).filter(k => k !== "ray");
export function rays(s, burst) {
  return Array.from({ length: N.halo.rays }, (_, k) => { const g = s.turn + (k + burst / 2) / N.halo.rays * TAU; return { kind: "capsule", x: s.x + Math.cos(g) * 18, y: s.y + Math.sin(g) * 18, ex: s.x + Math.cos(g) * 700, ey: s.y + Math.sin(g) * 700, r: N.halo.r }; });
}
export const bladeAt = (r, b) => ({ x: r.x + Math.cos(b.g) * b.d, y: r.y + Math.sin(b.g) * b.d });
// Every brand that glows, falls or stands this tick: { x, y (its point), t, falling }.
export function brandsAt(s) {
  const out = [], B = N.brands, { tell, fall } = s.v, last = tell + fall + 12;
  for (let k = Math.max(0, Math.floor((s.t - last) / s.every)); k < s.rows && k * s.every <= s.t; k++) {
    const t = s.t - k * s.every; if (t > last) continue;
    const drop = clamp((t - tell) / fall, 0, 1);
    for (let x = L + 16 + ((k + s.shift) % 2) * (B.gap / 2); x < R; x += B.gap) out.push({ x, t, y: drop * F, falling: t > tell && t <= tell + fall + 1 });
  }
  return out;
}
export function wallParts(w) {
  const W = N.hours, x = w.x - W.w / 2;
  if (w.gap) return [rect(x, HEIGHTS.top, W.w, w.gap[0] - HEIGHTS.top), rect(x, w.gap[1], W.w, HEIGHTS.floor - w.gap[1])];
  return w.low ? [rect(x, 0, W.w, F - W.floorGap)] : [rect(x, 0, W.w, F - W.gap[1]), rect(x, F - W.gap[0], W.w, W.gap[0])];
}
export function nehushtarHazards(a) { return a.spells.flatMap(s => SPELLS[s.kind].hits(s, a).map(h => ({ kind: s.kind, wards: 2, ...h }))); }

// ---- Choosing ------------------------------------------------------------------------------------
const OPENER = ["halo", "tithe", "brands"], LINGERS = new Set(["tithe", "table"]);
export function castable(a) {
  if (a.phase === 3 || a.phase > 4) return [];
  // Whatever is alive must be one that may be shared; the Table only once its teeth are up and its half is known.
  if (a.spells.length > 1 || a.spells.some(s => !LINGERS.has(s.kind) || (s.kind === "table" && s.t < s.tell))) return [];
  const on = a.spells[0]?.kind;
  return ATTACKS.filter(m => m !== a.last && m !== on && (m !== "table" || a.phase >= 2) && !(m === "brands" && high(a)) &&
    !(on === "table" && (m === "hours" || m === "veil")) && !(on === "tithe" && m === "veil") && !(on && LINGERS.has(m)));
}
function choose(a) {
  const can = castable(a); if (!can.length) return null;
  if (a.opener < OPENER.length) return can.includes(OPENER[a.opener]) ? OPENER[a.opener] : null;
  if (a.phase === 2 && !a.told.includes("table")) return can.includes("table") ? "table" : null;   // the new thing first
  const order = can.sort((m, n) => a.told.lastIndexOf(m) - a.told.lastIndexOf(n) || ATTACKS.indexOf(m) - ATTACKS.indexOf(n));
  return order[roll(a, Math.min(3, order.length))];
}
export function nehushtarStart(a, move, game) {
  if (a.opener < OPENER.length) a.opener++;
  a.moves.push({ move, tick: game.tick, phase: a.phase }); a.told.push(move); a.last = move; a.say = null;
  a.face = Math.sign(game.player.x - a.x0) || a.face;
  a.spells.push(spell(move, a, game));
  game.cue(`nehushtar-${move}-tell`, { x: a.x0 });
}
// Somewhere he is not, clear of the Vessel, and over the half without teeth.
function place(a, game) {
  if (a.phase >= 3) return MID;
  const p = game.player, table = a.spells.find(s => s.kind === "table"), bare = x => !table || !table.spans.some(([x0, x1]) => x > x0 - 8 && x < x1 + 8);
  const far = N.places.filter(x => Math.abs(x - p.x) >= N.berth && x !== a.x0), can = far.filter(bare), from = can.length ? can : far;
  return from[roll(a, from.length)];
}

// ---- Thinking ------------------------------------------------------------------------------------
export const FADE_LINES = { broken: "No. You are dead. All of you are dead.", 4: "Put me back, and I will let you rest. No Vessel has ever rested.", 6: "I was kind to them. Tell them I was kind." };
export const LINES = { 1: "I had you made. I know every stitch.", 2: "They prayed to me, and the war stopped. What did your heroes ever give them?", 3: "You swore." };
function turnPhase(a, game) {
  a.phase++; a.spells = []; a.cuts = []; a.staggered = false; a.next = null; a.say = null;
  if (a.phase === 5) go(a, "sink");
  else if (a.phase === 4) { go(a, "broken"); game.cue("nehushtar-break", { x: a.x0 }); }
  else { go(a, "beat"); game.cue("nehushtar-beat", { x: a.x0 }); }
  game.camera.landing = Math.max(game.camera.landing, 5);
}
export function nehushtarThink(a, game) {
  const p = game.player;
  a.timer++;
  if (a.hp < a.seenHp) { a.cuts.push(game.tick); a.seenHp = a.hp; }
  a.cuts = a.cuts.filter(t => game.tick - t < N.stagger.window);
  if (a.phase === 4 && a.hp <= H.last) { a.hp = a.lastHp = a.seenHp = H.last; turnPhase(a, game); }
  else if (a.phase <= 3 && a.hp <= N.floors[a.phase - 1] && !["beat", "broken"].includes(a.state)) { a.hp = a.lastHp = a.seenHp = N.floors[a.phase - 1]; turnPhase(a, game); }
  else if (!a.staggered && a.cuts.length >= N.stagger.hits && ["cast", "hang", "fold"].includes(a.state)) {
    // Once a phase: he hangs open, and what he was doing stops. The teeth stay.
    a.staggered = true; a.cuts = []; a.staggers++; a.next = null; a.spells = a.spells.filter(s => s.kind === "table"); go(a, "stagger"); game.cue("nehushtar-stagger", { x: a.x0 });
  }
  a.spells = a.spells.filter(s => { s.t++; return !SPELLS[s.kind].step(s, a, game); });
  if (!(high(a) && thinkHeights(a, game))) switch (a.state) {
    case "dormant":
      if (p.b.grounded && a.timer >= N.wake) { a.seed = 7 + game.tick * 31; a.long = game.metNehushtar ? 1 : 0; game.metNehushtar = true; game.room.sealed = true; game.room.sealedAt = game.tick; go(a, "reveal"); game.cue("nehushtar-gather", { x: a.x0 }); }
      break;
    case "reveal":
      if (a.timer === N.gather) { a.revealed = game.tick; a.say = LINES[1]; game.cue("boss-start", { boss: "nehushtar" }); }
      if (a.timer >= N.reveal[a.long]) { a.say = null; go(a, "hang"); }
      break;
    case "hang": case "cast": {
      if (a.phase === 3) {
        // The Sentence: he does not move. The ends grow teeth, then the brands fall without stopping.
        if (a.state === "hang") { nehushtarStart(a, "table", game); go(a, "cast"); }
        else if (a.timer >= N.table.tell && !a.spells.some(s => s.kind === "brands")) { a.moves.push({ move: "brands", tick: game.tick, phase: 3 }); a.spells.push({ ...spell("brands", a, game), rows: Infinity, shift: 0, every: N.brands.rain }); game.cue("nehushtar-brands-tell", { x: a.x0 }); }
        break;
      }
      const move = a.state === "hang" && p.hp > 0 ? choose(a) : null;
      if (move) { nehushtarStart(a, move, game); go(a, "cast"); }
      else if (a.timer >= (a.state === "cast" && a.last === "halo" ? Math.max(N.stay, N.halo.bursts[form(a)] * N.pace.halo[paceOf(a)].every) : N.stay)) { go(a, "fold"); game.cue("nehushtar-fold", { x: a.x0 }); }
      break;
    }
    case "fold": if (a.timer >= N.fold) go(a, "gone"); break;
    case "gone": if (a.timer >= N.gone) { a.x0 = a.next ?? place(a, game); a.next = null; a.face = Math.sign(p.x - a.x0) || 1; go(a, "gather"); game.cue("nehushtar-gather", { x: a.x0 }); } break;
    case "gather": if (a.timer >= N.gather) go(a, "hang"); break;
    case "stagger": if (a.timer >= N.stagger.still) go(a, a.phase === 3 ? "cast" : "fold"); if (a.state === "cast") a.timer = N.table.tell; break;
    case "beat":
      if (a.timer === 20) a.say = LINES[a.phase];
      if (a.timer >= N.beat) { a.say = null; go(a, "fold"); }
      break;
    case "broken":
      // Seven hands of light take hold of him as the stone goes, and draw him down (5.9b).
      if (a.timer === 60) game.cue("nehushtar-hands", { x: a.x0 });
      if (a.timer === 100) a.say = FADE_LINES.broken;
      if (a.timer > 150) a.y0 += (a.timer - 150) * 0.05;
      if (a.timer === N.broken) { a.say = null; game.breakStage?.(); }
      break;
  }
  settle(a);
  a.crownAnchor = { x: a.x0, y: a.b.y, radius: N.w / 2 };
  if (p.hp > 0) for (const h of nehushtarHazards(a)) if (hitsBox(h.shape, p.b)) {
    const got = p.hurt(8, h.x, Boolean(h.turn), h.wards);
    if (h.spend && got) h.spend.spent = true;
  }
}
// Which part of his theme plays (5.11): it lifts as the seven take hold of him, and stops when they hold him still.
export const nehushtarTheme = a => (["held", "let"].includes(a.state) ? ":hush" : a.phase >= 4 && (a.state !== "broken" || a.timer >= 60) ? ":lift" : "");
// He is called Dantalion (owner, 2026-12-22): the duke of many faces, who knows every thought and can wear any likeness.
// "Nehushtar" was his working name and stays in the code, the files and the sounds.
export const NEHUSHTAR_FRAME = { name: "Dantalion", over: "The Duke of Many Faces", title: "", line: null, grand: true };
export function nehushtarInit(a) {
  const up = a.spawn.feet > 1000;   // on the six stones: the fight from its fourth phase
  Object.assign(a, { state: up ? "rise" : "dormant", timer: 0, x0: MID, y0: F - N.up, phase: up ? 4 : 1, opener: 0, last: null, told: [], moves: [], spells: [], next: null, seed: 1, cuts: [], seenHp: a.hp, coinAt: -999, staggered: false, staggers: 0, say: null, long: 0, revealed: up ? -1000 : 0 });
  if (up) { a.hp = a.lastHp = a.seenHp = N.floors[2]; a.opener = OPENER.length; a.y0 = HEIGHTS.floor + 200; }
  settle(a);
}
