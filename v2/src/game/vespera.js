// Vespera, the Bound Archangel (Milestone 5.5; docs/design/VESPERA.md, approved 2026-12-22).
// She does not want this fight. The Office's last command is to guard the sealed gate, and a chain runs from her
// collar to it: whoever gets past her and stands on the gate's step has made her leave her post, and it hauls her back
// along the floor to kneel there. The Lance (jump it), the Sword Vow (step back from two, run under the third) and the
// Wing Bar (jump it, forward) each leave a way past her. At half HP the command lifts her off her feet, and the chain
// itself burns. Beaten, she dies; with Roland's seven signed pages the Vessel shows them to the tight chain, and frees her.
//
// An actor kind (actors.js) with a kinematic body. `a.x0` is her middle, `a.up` her hem's height off the floor.
// Times are ticks at 60 Hz, sizes V2 px.
import { hitsBox, rect } from "../engine/physics.js";

export const ARENA = { left: 32, right: 608, floor: 312, gate: 560, step: 528, enter: 112 };
export const V = {
  hp: 800, w: 26, h: 84, hover: 12, walk: [1.2, 1.7], guard: [40, 30], keep: 118, turn: 12,
  lance: { tell: 36, speed: 14, long: 40, top: 18, low: 8, again: 36, punish: 44, stride: 96 },
  vow: { tell: 30, step: 48, moves: 8, from: 6, to: 12, reach: 52, tall: 22, beat: 24, crouch: 16, leap: [32, 38], high: [64, 84], half: 24, drop: 40, land: 8, punish: 48 },
  bar: { tell: 26, active: 12, reach: 80, tall: 16, punish: 34 },
  burn: { far: 196, fly: 5, high: 40, tell: 34, line: 48, active: 10, tall: 12, fall: 8, punish: 50 },
  leash: { tight: 24, speed: 8, tall: 26, lead: 38, trail: 20, stop: 566, least: 48, most: 72, full: 240, apart: 100, wary: 2, near: 440, rise: 18 },
  seal: { warn: 40, burn: 12, tall: 10 },
  refuse: { ticks: 60, every: 1200, first: 420 },
  stagger: { hits: 5, window: 120, kneel: 70, every: 900 },
  reveal: { ticks: 156, turn: 30, step: 76, snap: 104 }, beat: { ticks: 120, note: 26, rise: 60 },
  free: { ticks: 230, burn: 30, snap: 140, stand: 175 }, die: { drag: 44, dark: 60, wings: 150, gone: 300 },
  floor: 0.15, say: { every: 600, hold: 44 },
};
const { left: L, right: R, floor: F, gate: GATE, step: STEP } = ARENA;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const span = (x0, x1, top, low) => rect(Math.min(x0, x1), top, Math.abs(x1 - x0), low - top);
function go(a, state) { a.was = a.state; a.wasAt = a.timer; a.state = state; a.timer = 0; }
export const onStep = p => p.b.grounded && p.x >= STEP && p.x <= R && p.feet > F - 2;
const two = a => (a.phase === 2 ? 1 : 0);

// ---- What each state is ------------------------------------------------------------------------
const LOW = new Set(["bar", "folded", "stuck", "knee", "kneel", "held", "stagger"]);                    // bent low, or down on a knee
const LAID = new Set(["haul"]);
// Her openings, and everything that is not hers to do: her body costs nothing to touch.
const SOFT = new Set(["dormant", "reveal", "spent", "stuck", "folded", "flyOut", "burnTell", "burn", "knee", "refuse", "tight", "haul", "kneel", "rise", "stagger", "beat", "held", "freeing", "freed", "defeated"]);
export const OPEN = new Set(["spent", "stuck", "folded", "knee", "kneel", "stagger", "refuse"]);
const TELLS = new Set(["lanceTell", "vowTell", "leapTell", "barTell", "burnTell", "flyOut"]);
const LEASHED = new Set(["guard", "lanceTell", "lance", "spent", "vowTell", "cut", "leapTell", "stuck", "barTell", "folded", "flyOut", "burnTell", "knee", "refuse"]);
export const isTight = a => ["tight", "haul", "held", "freeing"].includes(a.state) || (a.state === "kneel" && a.leashed);
export const vesperaHarmless = a => SOFT.has(a.state) || a.clear > 0;
export const vesperaGuarded = a => ["dormant", "reveal", "beat", "held", "freeing", "freed"].includes(a.state) || (a.testimony && a.hp <= a.maxHp * V.floor);

function body(a) {
  if (LAID.has(a.state)) return span(a.x0 - V.leash.trail, a.x0 + V.leash.lead - 8, F - V.leash.tall, F);
  if (a.state === "defeated") return rect(a.x0 - 20, F - 14, 40, 14);
  const h = LOW.has(a.state) ? 50 : V.h, w = LOW.has(a.state) ? 32 : V.w;
  return rect(a.x0 - w / 2, F - a.up - h, w, h);
}
function settle(a) { const r = body(a); Object.assign(a.b, { x: r.x, y: r.y, w: r.w, h: r.h, vx: 0, vy: 0 }); }

export function vesperaHazards(a) {
  const out = [], v = V.vow, l = V.lance;
  if (!a.alive) return out;
  for (const s of a.lances) if (!s.stuck) out.push({ kind: "lance", x: s.x - s.dir * 60, shape: span(s.x, s.x - s.dir * l.long, F - l.top, F - l.low) });
  if (a.state === "cut" && a.timer >= v.from && a.timer <= v.to) out.push({ kind: "cut", x: a.x0, shape: span(a.x0, a.x0 + a.face * v.reach, F - v.tall, F) });
  if (a.state === "leap" && a.timer > v.leap[two(a)] - 1) out.push({ kind: "leap", x: a.x0, shape: rect(a.x0 - v.half, F - v.drop, v.half * 2, v.drop) });
  if (a.state === "bar") out.push({ kind: "bar", x: a.x0, shape: rect(a.x0 - V.bar.reach, F - V.bar.tall, V.bar.reach * 2, V.bar.tall) });
  if (a.state === "burn") out.push({ kind: "chain", x: a.x0, shape: span(a.x0 + 8, GATE, F - V.burn.tall, F) });
  if (a.state === "haul") out.push({ kind: "haul", x: a.x0 - 60, shape: span(a.x0 - V.leash.trail, a.x0 + V.leash.lead, F - V.leash.tall, F) });
  if (a.seal > V.seal.warn) out.push({ kind: "seal", x: R, shape: span(STEP, R, F - V.seal.tall, F) });
  return out;
}

// ---- Choosing ----------------------------------------------------------------------------------
const OPENER = ["lance", "vow", "bar"], MOVES = ["lance", "vow", "bar", "burn"];
export function fitting(a, game) {
  const d = Math.abs(game.player.x - a.x0);
  return { lance: d > 90, vow: true, bar: d < 120, burn: a.phase === 2 && !a.wary };
}
function choose(a, game) {
  const fits = fitting(a, game), since = m => a.told.lastIndexOf(m);
  if (a.opener < OPENER.length) return OPENER[a.opener];
  if (a.phase === 2 && !a.told2) return "burn";   // the new thing first
  const bag = MOVES.filter(m => fits[m] && m !== a.last).sort((m, n) => since(m) - since(n));
  return bag[a.picks % 3 === 2 ? Math.min(1, bag.length - 1) : 0];
}
export function vesperaStart(a, move, game) {
  const p = game.player;
  a.moves.push({ move, tick: game.tick, phase: a.phase }); a.told.push(move); a.picks++;
  if (a.opener < OPENER.length) a.opener++;
  if (a.wary) a.wary--;
  a.last = move; a.say = null; a.face = Math.sign(p.x - a.x0) || a.face;
  if (move === "lance") { a.throws = a.phase; go(a, "lanceTell"); }
  else if (move === "vow") { a.cuts = 0; go(a, "vowTell"); }
  else if (move === "bar") go(a, "barTell");
  else { a.told2 = true; a.face = 1; a.flyFrom = a.x0; go(a, "flyOut"); }
  game.cue(`vespera-${move}-tell`, { x: a.x0 });
}
const LINES = {
  one: ["Go back. I do not want this.", "I cannot stop my hand.", "He pulls, and I come. You have seen it.", "Aurelia stopped singing. I wish I had known how."],
  two: ["He is awake. He is laughing.", "I cannot stop my hand.", "Aurelia stopped singing. I wish I had known how."],
  pages: "What are you carrying? The collar is cold.",
};
function speak(a, game, text) { a.say = text; a.spoke = game.tick; a.said.push(text); }
// Back on guard. Something to say lengthens the wait, so that it can be read before the next tell.
function guard(a, game) {
  a.wait = V.guard[two(a)] + (a.picks * 5 % 4) * 4;
  if (a.said.length && game.tick - a.spoke < V.say.every) { go(a, "guard"); return; }
  const pool = a.phase === 2 ? (a.testimony ? [LINES.pages, ...LINES.two] : LINES.two) : LINES.one.filter((_, i) => i !== 2 || a.hauls), line = pool.find(t => !a.said.includes(t));
  if (line && a.moves.length) { speak(a, game, line); a.wait += V.say.hold; }
  go(a, "guard");
}

// ---- Thinking ----------------------------------------------------------------------------------
const toward = (a, to, by) => { a.x0 += clamp(to - a.x0, -by, by); };
function pull(a, game, last = false) {
  a.lances = []; a.say = null; a.leashed = true; a.final = last; a.drawn = GATE - a.x0; a.face = -1; a.hauls++; a.hits = [];
  go(a, "tight"); game.cue("vespera-tight", { x: a.x0 });
}
export function vesperaThink(a, game) {
  const p = game.player, S = V.stagger, v = V.vow, W = V.leash;
  a.timer++;
  a.testimony = Boolean(game.campaign?.rolandRedeemed);
  if (a.clear > 0 && (--a.clear === 0 || !hitsBox(rect(a.b.x - 2, a.b.y, a.b.w + 4, a.b.h), p.b))) a.clear = 0;
  for (const s of a.lances) if (!s.stuck) { s.x += s.dir * V.lance.speed; if (s.x <= L || s.x >= (s.dir > 0 ? R : 1e9)) { s.x = clamp(s.x, L, R); s.stuck = game.tick; game.cue("vespera-stick", { x: s.x }); } }
  a.lances = a.lances.filter(s => !s.stuck || game.tick - s.stuck < 60);
  const live = !["dormant", "reveal", "freed", "held", "freeing"].includes(a.state);
  // The seal on the gate: nobody stays on its step.
  if (live && onStep(p) && !isTight(a) && a.seal <= V.seal.warn) { if (++a.seal === 1) game.cue("vespera-seal-warn", { x: GATE }); if (a.seal === V.seal.warn + 1) game.cue("vespera-seal", { x: GATE }); }
  else if (a.seal > V.seal.warn) { if (++a.seal > V.seal.warn + V.seal.burn) a.seal = 0; }
  else if (a.seal) a.seal = isTight(a) ? 0 : Math.max(0, a.seal - 1);
  if (live && (!SOFT.has(a.state) || OPEN.has(a.state)) && !["kneel", "leap"].includes(a.state) && game.tick - a.staggeredAt >= S.every && a.hits.filter(t => t > a.staggerFrom && game.tick - t < S.window).length >= S.hits) {
    a.hits = []; a.staggers++; a.staggeredAt = game.tick; a.lances = []; a.say = null; go(a, "stagger"); game.cue("vespera-stagger", { x: a.x0 });
  }
  // Someone stands on the step, and she is not at her post: the command hauls her back to it.
  if (LEASHED.has(a.state)) {
    if (a.testimony && a.hp <= a.maxHp * V.floor) pull(a, game, true);
    else if (!a.wary && onStep(p) && GATE - a.x0 >= W.apart) pull(a, game);
  }
  const hem = ["flyOut", "burnTell"].includes(a.state) ? V.burn.high : a.phase === 2 && ["guard", "lanceTell", "lance", "vowTell", "cut", "barTell", "refuse"].includes(a.state) ? V.hover : 0;
  if (a.state !== "leap" && a.state !== "burn") a.up += clamp(hem - a.up, a.state === "knee" ? -6 : -3, 2);
  switch (a.state) {
    case "freed": break;
    case "dormant":
      if (p.x > ARENA.enter && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("vespera-gate"); }
      break;
    case "reveal": {
      // She turns from the bars and asks; then one step too far, and the chain snaps tight and drags her back a pace.
      const r = V.reveal;
      if (a.timer === r.turn) { a.face = -1; speak(a, game, "Go back up. Please."); }
      if (a.timer > r.step && a.timer <= r.snap) a.x0 -= 1.7;
      if (a.timer === r.snap) game.cue("vespera-tight", { x: a.x0 });
      if (a.timer > r.snap && a.timer <= r.snap + 6) a.x0 += 5;
      if (a.timer >= r.ticks) { a.revealed = game.tick; a.refuseAt = Infinity; game.cue("boss-start", { boss: "vespera" }); a.wait = 20; go(a, "guard"); }
      break;
    }
    case "guard": {
      if (a.phase === 1 && a.hp <= a.maxHp / 2) { a.phase = 2; a.say = null; a.face = -1; go(a, "beat"); game.cue("vespera-beat", { x: a.x0 }); break; }
      const side = Math.sign(p.x - a.x0) || 1, d = Math.abs(p.x - a.x0);
      if (side !== a.face) { if (++a.turning >= V.turn) { a.face = side; a.turning = 0; } break; }
      a.turning = 0;
      // Between the Vessel and the gate, a little way in front of it; or after a Vessel that has got past her.
      const to = side < 0 ? clamp(p.x + V.keep, a.wary ? W.near : 240, 500) : Math.min(p.x - 60, 500);
      if (!(d < 52 && Math.sign(to - a.x0) === side)) toward(a, to, V.walk[two(a)]);
      if (p.hp > 0 && a.timer >= a.wait) {
        if (a.phase === 2 && game.tick >= a.refuseAt) { a.refuseAt = game.tick + V.refuse.every; a.say = null; go(a, "refuse"); game.cue("vespera-refuse", { x: a.x0 }); }
        else vesperaStart(a, choose(a, game), game);
      }
      break;
    }
    case "lanceTell": if (a.timer >= V.lance.tell) { cast(a, game); go(a, "lance"); } break;
    case "lance":
      if (a.throws > 1 && a.timer === 8) game.cue("vespera-lance-tell", { x: a.x0 });
      if (a.throws > 1 && a.timer >= V.lance.again) { a.throws--; cast(a, game); a.timer = 0; }
      if (a.throws <= 1 && a.timer >= 8) { a.strode = 0; go(a, "spent"); }
      break;
    case "spent": {
      // Empty-handed, she goes after it, away from the gate, and never into the Vessel.
      const gap = (p.x - a.x0) * a.face;
      if (a.timer > 6 && a.strode < V.lance.stride && !(gap > -8 && gap < 60) && (a.x0 + a.face * 3) > 70 && (a.x0 + a.face * 3) < 500) { a.x0 += a.face * 3; a.strode += 3; }
      if (a.timer >= V.lance.punish) { a.lances = []; end(a, p); guard(a, game); }
      break;
    }
    case "vowTell": if (a.timer >= v.tell) { a.cuts = 1; stepFor(a, p); go(a, "cut"); game.cue("vespera-cut", { x: a.x0 }); } break;
    case "cut":
      if (a.timer <= v.moves) a.x0 = clamp(a.x0 + a.stride / v.moves, 60, 520);
      if (a.timer >= v.beat) {
        if (a.cuts < 2) { a.cuts++; a.face = Math.sign(p.x - a.x0) || a.face; stepFor(a, p); go(a, "cut"); game.cue("vespera-cut", { x: a.x0 }); }
        else { a.face = Math.sign(p.x - a.x0) || a.face; go(a, "leapTell"); game.cue("vespera-leap-tell", { x: a.x0 }); }
      }
      break;
    case "leapTell":
      // Where the Vessel stands as she leaves the floor; it does not move after.
      if (a.timer >= v.crouch) { a.from = a.x0; a.aim = clamp(p.x, L + v.half, 520); a.fromUp = a.up; go(a, "leap"); game.cue("vespera-leap", { x: a.x0 }); }
      break;
    case "leap": {
      const n = v.leap[two(a)], k = clamp(a.timer / n, 0, 1);
      a.x0 = a.from + (a.aim - a.from) * k; a.up = a.fromUp * (1 - k) + v.high[two(a)] * Math.sin(k * Math.PI);
      if (a.timer === n) { a.up = 0; game.camera.landing = Math.max(game.camera.landing, 4); game.cue("vespera-land", { x: a.x0 }); }
      if (a.timer >= n + v.land) go(a, "stuck");
      break;
    }
    case "stuck": if (a.timer >= v.punish) { end(a, p); guard(a, game); } break;
    case "barTell": if (a.timer >= V.bar.tell) { a.up = 0; go(a, "bar"); game.cue("vespera-bar", { x: a.x0 }); } break;
    case "bar": if (a.timer >= V.bar.active) go(a, "folded"); break;
    case "folded": if (a.timer >= V.bar.punish) { end(a, p); guard(a, game); } break;
    case "flyOut":
      toward(a, V.burn.far, V.burn.fly);
      if (a.timer >= 20 && Math.abs(a.x0 - V.burn.far) < 1) { a.face = 1; go(a, "burnTell"); game.cue("vespera-burn-tell", { x: a.x0 }); }
      break;
    case "burnTell": if (a.timer >= V.burn.tell) { go(a, "burn"); game.camera.landing = Math.max(game.camera.landing, 3); game.cue("vespera-burn", { x: (a.x0 + GATE) / 2 }); } break;
    case "burn": a.up = Math.max(0, a.up - 4); if (a.timer >= V.burn.active) go(a, "knee"); break;
    case "knee": if (a.timer >= V.burn.punish) { end(a, p); guard(a, game); } break;
    case "refuse": if (a.timer >= V.refuse.ticks) { end(a, p); guard(a, game); } break;
    case "tight": if (a.timer >= W.tight) { a.up = 0; go(a, "haul"); game.cue("vespera-haul", { x: a.x0 }); } break;
    case "haul":
      a.x0 = Math.min(W.stop, a.x0 + W.speed);
      if (a.x0 >= W.stop) {
        game.camera.landing = Math.max(game.camera.landing, 4); game.cue("vespera-thrown", { x: a.x0 });
        a.kneelFor = Math.round(W.least + (W.most - W.least) * clamp((a.drawn - W.apart) / (W.full - W.apart), 0, 1));
        go(a, a.final ? "held" : "kneel");
      }
      break;
    case "kneel": if (a.timer >= a.kneelFor) { a.leashed = false; a.hits = []; a.staggerFrom = game.tick; a.wary = W.wary; go(a, "rise"); } break;
    case "rise": toward(a, 520, 3); if (a.timer >= W.rise) { end(a, p); guard(a, game); } break;
    case "stagger": if (a.timer >= S.kneel) { a.hits = []; a.staggerFrom = game.tick; end(a, p); guard(a, game); } break;
    case "beat": {
      // The gate speaks, one low note and no words. The collar flares, her wings are pulled open, and she is lifted.
      const b = V.beat;
      if (a.timer === b.note) { game.cue("vespera-note", { x: GATE }); game.camera.landing = Math.max(game.camera.landing, 5); }
      if (a.timer > b.rise) a.up = Math.min(V.hover, a.up + 0.6) + 2;
      if (a.timer >= b.ticks) { a.refuseAt = game.tick + V.refuse.first; a.clear = 40; guard(a, game); }
      break;
    }
    case "freeing": {
      const f = V.free;
      if (a.timer === f.burn) game.cue("vespera-name", { x: a.x0 });
      if (a.timer === f.snap) { a.face = 1; a.freedAt = game.tick; game.settleVespera?.("freed"); game.cue("vespera-snap", { x: a.x0 }); game.camera.landing = Math.max(game.camera.landing, 4); }
      if (a.timer >= f.ticks) { a.revealed = 0; a.freeLine = VESPERA_FREE_LINE; game.room.sealed = false; go(a, "freed"); }
      break;
    }
  }
  settle(a);
  a.crownAnchor = { x: a.x0, y: a.b.y, radius: a.b.w / 2 };
  for (const h of vesperaHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.x, false);
}
function cast(a, game) { a.lances.push({ x: a.x0 + a.face * (V.w / 2 + 6), dir: a.face, at: game.tick, stuck: 0 }); game.cue("vespera-lance", { x: a.x0 }); }
// A cut steps in, and stops short of the Vessel: the blade is what hurts, not a shove.
function stepFor(a, p) { a.stride = a.face * clamp((p.x - a.x0) * a.face - 34, 0, V.vow.step); }
// After an opening nothing of her hurts until the Vessel has had time to step out of her.
function end(a, p) { a.clear = hitsBox(rect(a.x0 - 20, F - 100, 40, 100), p.b) ? 40 : 0; }

// Which part of her theme plays (5.11): it lifts as she is lifted, and stops once the pages are shown.
export const vesperaTheme = a => (a.state === "freeing" ? ":hush" : a.phase === 2 && (a.state !== "beat" || a.timer >= V.beat.rise) ? ":lift" : "");

// ---- The testimony -----------------------------------------------------------------------------
// With all seven pages signed, Up on the gate's step shows them to the chain while it is tight.
export const canFree = (a, p) => Boolean(a?.alive && a.testimony && onStep(p) && (["tight", "held"].includes(a.state) || (a.state === "kneel" && a.leashed)));
export function vesperaFree(a, game) {
  const p = game.player;
  a.say = null; a.lances = []; a.seal = 0; a.x0 = Math.min(a.x0, 566); a.up = 0; a.pages = { x: p.x, y: p.feet - 12 };
  p.action = null; p.b.vx = 0;
  go(a, "freeing"); settle(a); game.cue("present", { x: p.x });
}

// ---- The end -----------------------------------------------------------------------------------
export const VESPERA_LAST_LINE = "He has let go of my hand. You carry enough already, little one. Do not carry this too. Listen. Aurelia is singing again.";
export const VESPERA_FREE_LINE = "That is Roland's hand. The Office was never his. Stand behind me, little one. He heard that.";
export const VESPERA_FRAME = { name: "Vespera", title: "Bound Archangel", line: VESPERA_LAST_LINE };
export function vesperaDefeated(a, game) {
  a.dying = Infinity; a.defeatedAt = game.tick; a.fellAt = a.x0; a.fellUp = a.up; a.lances = []; a.say = null; a.seal = 0; a.face = -1;
  go(a, "defeated"); settle(a);
  game.room.sealed = false; game.settleVespera?.("dead"); game.cue("vespera-defeat");
}
// The chain draws her to the gate one last time.
export function vesperaFallen(a) {
  if (a.spent) return;
  a.timer++; const k = clamp(a.timer / V.die.drag, 0, 1), e = k * k * (3 - 2 * k);
  a.x0 = a.fellAt + (550 - a.fellAt) * e; a.up = a.fellUp * Math.max(0, 1 - a.timer / 10); settle(a);
}
export function vesperaSpend(a, fate = "dead") {
  a.spent = true; a.revealed = 0; a.lances = []; a.up = 0;
  if (fate === "freed") Object.assign(a, { alive: true, hp: a.maxHp, lastHp: a.maxHp, dying: 0, state: "freed", timer: 999, phase: 2, face: 1, x0: 500, freedAt: -Infinity });
  else Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 9999, x0: 550, face: -1, defeatedAt: -Infinity });
  settle(a);
}
export function vesperaInit(a) {
  Object.assign(a, { state: "dormant", timer: 0, x0: 496, up: 0, face: 1, phase: 1, opener: 0, picks: 0, last: null, told: [], told2: false, moves: [], wait: 30, turning: 0, clear: 0,
    lances: [], throws: 0, strode: 0, cuts: 0, stride: 0, from: 0, fromUp: 0, aim: 0, flyFrom: 0, seal: 0, wary: 0, leashed: false, final: false, drawn: 0, hauls: 0, kneelFor: 0, testimony: false,
    say: null, spoke: -Infinity, said: [], refuseAt: Infinity, staggers: 0, staggeredAt: -Infinity, staggerFrom: -1, revealed: 0 });
  settle(a);
}
