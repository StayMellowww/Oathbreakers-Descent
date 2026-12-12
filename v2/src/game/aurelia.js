// The Choir-Seraph. Coordinates are centres and hems, in logical pixels.
// Paired timings are indexed by phase. A move owns its target until its recovery ends.
import { hitsBox, rect } from "../engine/physics.js";

export const A = {
  hp: 1080, halfHp: 540, ward: 8, seal: 112, left: 32, right: 608, bell: 320, listenHem: 176,
  floor: 312, step: 80, high: 72, ledge: 48, perch: 68, hemGap: 4,
  roof: 16, roofEnd: 90, clearance: 40,
  // Flight: top speed and how hard she gathers and sheds it, the height of her arc between perches.
  fly: { max: 4.8, push: 0.26, climb: 4.4, lift: 0.3, arc: 20, reach: 8 }, close: 80,
  standing: [26, 60], flying: [24, 52], folded: [32, 24], kneeling: [24, 30],
  wing: { tell: [32, 28], cue: [7, 6], active: [8, 9], recover: [46, 40], width: 68, height: [10, 12], inset: 32 },
  dive: { tell: [42, 36], cue: [8, 7], active: [18, 15], recover: [50, 42], tip: 6 },
  hymn: { tell: [36, 34], cue: [9, 8], deadline: 112, near: 44, run: 2, hover: 44, height: 64, active: 60, ascent: 24, recover: [66, 56] },
  reply: { tell: [34, 34], cue: [7, 7], active: [10, 10], height: 56, recover: [44, 44] },
  descent: { tell: [74, 74], cue: [10, 8], start: 44, skim: 288, speed: 2.5, settle: 16, recover: [60, 52] },
  phaseBeat: 42, stagger: { hits: 5, window: 108, ticks: 54 },
};
export const AURELIA_FRAME = { name: "Aurelia", title: "Choir-Seraph", line: "I remember the boy's voice." };

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const toward = (v, to, by) => v + clamp(to - v, -by, by);
const ease = k => k * k * (3 - 2 * k);
// A speed that gathers by `push` a tick and is shed in time to stop on the mark.
const glide = (v, gap, max, push) => toward(v, Math.sign(gap) * Math.min(Math.abs(gap), max, Math.sqrt(2 * push * Math.abs(gap))), push * 1.6);
const sideOf = x => x <= A.bell ? -1 : 1;
export const fromWall = (side, u) => side < 0 ? A.left + u : A.right - u;
const distance = (side, x) => Math.abs(x - fromWall(side, 0));
const timing = (a, key) => A[a.move][key][a.phase - 1];
const go = (a, state) => { a.state = state; a.timer = 1; };
function place(a, x, feet, [w, h]) {
  Object.assign(a.b, { x: x - w / 2, y: feet - h, w, h });
}

export function aureliaInit(a) {
  Object.assign(a, { state: "dormant", phase: 1, foot: A.floor, footSide: -1, last: null,
    move: null, revealed: 0, staggers: 0, staggerArmed: true, replyDue: false, vx: 0, vy: 0 });
}

// The body and these rectangles are the only live shapes. The art uses this exact list.
export function aureliaMark(a) {
  const { side, surface: s } = a;
  if (a.move === "wing") return rect(Math.min(a.x, a.x + a.face * A.wing.width), s - timing(a, "height"), A.wing.width, timing(a, "height"));
  if (a.move === "hymn") {
    const floor = s === A.floor;
    return rect(floor || side < 0 ? A.left : A.right - A.ledge, s - A.hymn.height, floor ? A.right - A.left : A.ledge, A.hymn.height);
  }
  if (a.move === "reply") {
    const x = fromWall(side, a.half * A.ledge / 2), end = fromWall(side, (a.half + 1) * A.ledge / 2);
    return rect(Math.min(x, end), s - A.reply.height, A.ledge / 2, A.reply.height);
  }
  if (a.move === "descent") return rect(A.left, A.roof, A.right - A.left, A.roofEnd - A.roof);
  return null;
}
export function aureliaHazards(a) {
  if (!a.alive || a.state !== "active") return [];
  const mark = aureliaMark(a), out = mark ? [mark] : [];
  if (a.move === "dive" || a.move === "descent") {
    const size = A.dive.tip;
    const floor = a.move === "descent" ? A.floor : a.surface;
    out.push(rect(a.x - size / 2, Math.min(floor - size, a.feet), size, size));
  }
  return out;
}

function select(a, p) {
  const roof = a.foot === A.high || p.feet <= A.high;
  if (a.replyDue && p.b.grounded && p.feet === a.surface && sideOf(p.x) === a.side) return "reply";
  if (roof) return a.last === "descent" ? "dive" : "descent";
  if (!a.last) return "wing";
  if (a.last === "wing" || a.last === "dive") return "hymn";
  if (a.missed || Math.abs(p.x - a.x) > A.close) return "dive";
  return "wing";
}

function destination(a, p) {
  const move = a.state === "phaseApproach" ? "wing" : a.move;
  const side = a.foot === A.floor || p.feet <= A.high ? sideOf(p.x) : a.footSide;
  const s = move === "descent" || (move === "dive" && p.feet <= A.high) ? A.high : a.foot;
  let x = fromWall(side, A.perch), feet = s - A.hemGap;
  if (move === "wing" && s === A.floor) x = fromWall(side, Math.max(A.wing.width, distance(side, p.x) + A.wing.inset));
  if (move === "dive") {
    const half = A.folded[0] / 2;
    x = s === A.floor ? clamp(p.x, A.left + half, A.right - half) : fromWall(side, clamp(distance(side, p.x), half, A.ledge - half));
    feet = Math.max(s - A.clearance, A.roof + A.folded[1]);
  }
  // She sings from above the support, over a grounded blade: climb to her, or jump for a cut.
  if (move === "hymn") feet = s - A.hymn.hover;
  if (move === "descent") feet = A.descent.start;
  return { side, s, x, feet };
}

function beginTell(a, game, d) {
  const p = game.player;
  Object.assign(a, { side: d.side, surface: d.s, face: d.side, sounded: false, missed: false });
  if (a.move === "dive") { a.face = d.s === A.floor ? Math.sign(p.x - a.x) || a.face : -d.side; a.plungeFrom = d.feet; }
  if (a.move === "descent") a.face = -a.side;
  if (a.move === "reply") a.half = Number(distance(a.side, p.x) > A.ledge / 2);
  if (a.move === "hymn") {
    a.deadline = A.hymn.deadline + (d.s === A.floor ? Math.ceil(Math.max(0, distance(d.side, p.x) - A.hymn.near) / A.hymn.run) : 0);
  }
  if (!a.revealed) { a.revealed = game.tick; game.cue("boss-start", { boss: a.kind }); }
  a.last = a.move;
  go(a, "tell");
}

function approach(a, game) {
  const p = game.player;
  // Reacquire during flight. Only the first tell pose locks the target and starts the clock.
  const phaseFlight = a.state === "phaseApproach";
  if (!phaseFlight && a.move !== "reply" && (a.foot === A.high || p.feet <= A.high)) a.move = a.last === "descent" ? "dive" : "descent";
  const d = destination(a, p);
  const shape = !phaseFlight && (a.move === "dive" || a.move === "descent") ? A.folded : A.flying;
  // She lifts first, swings across in an arc, and settles onto the mark: nothing in her flight
  // starts, turns or stops at once.
  const F = A.fly, gap = d.x - a.x, far = Math.abs(gap), cruise = Math.min(d.s - A.clearance, d.feet);
  const high = Math.max(A.roof + shape[1], cruise - Math.min(F.arc, far * 0.12));
  const low = clamp((a.feet - cruise) / 12, 0, 1), near = clamp(1 - far / 18, 0, 1);
  a.vx = glide(a.vx, gap, F.max * (far > 18 ? 1 - low : 1), F.push);
  a.vy = glide(a.vy, high + (d.feet - high) * ease(near) - a.feet, F.climb, F.lift);
  let x = a.x + a.vx, feet = a.feet + a.vy;
  const chased = Math.abs(d.x - (a.aimX ?? d.x)) > 0.5; a.aimX = d.x;
  const there = Math.abs(d.x - x) < (chased ? F.reach : 0.6) && Math.abs(d.feet - feet) < 0.6;
  if (there) { feet = d.feet; if (!chased) x = d.x; }
  if (far > 12) a.face = Math.sign(gap);
  // Lift away folded if standing up would grow the robe into a passing Vessel.
  if ((shape[0] > a.b.w || shape[1] > a.b.h) && hitsBox(rect(x - shape[0] / 2, feet - shape[1], ...shape), p.b)) {
    place(a, x, feet, [a.b.w, a.b.h]); return;
  }
  place(a, x, feet, shape);
  if (there) {
    a.vx = a.vy = 0; a.aimX = undefined;
    if (phaseFlight) phaseBeat(a, game);
    else beginTell(a, game, d);
  }
}

function next(a, game) {
  a.move = select(a, game.player);
  a.replyDue = false;
  go(a, "approach");
  approach(a, game);
}

function phaseBeat(a, game) {
  a.phase = 2; go(a, "phase"); game.cue("aurelia-phase");
}

function kneel(a, game, remaining = 0) {
  if (!a.pendingStagger) return false;
  // A stagger earned in free flight waits for a surface under the knee.
  const floor = a.feet >= A.floor - A.hemGap;
  if (!floor && (distance(sideOf(a.x), a.x) > A.ledge || a.feet !== a.surface)) return false;
  const feet = floor ? A.floor : a.surface;
  const knee = rect(a.x - A.kneeling[0] / 2, feet - A.kneeling[1], ...A.kneeling);
  if (hitsBox(knee, game.player.b)) return false;
  a.staggers++; a.pendingStagger = false; a.staggerArmed = false; a.hits.length = 0;
  a.kneelTime = Math.max(A.stagger.ticks, remaining);
  place(a, a.x, feet, A.kneeling); go(a, "stagger"); game.cue("aurelia-stagger");
  return true;
}

function finish(a, game) {
  if (a.phase === 1 && a.hp <= A.halfHp) {
    if (a.missed || Math.abs(a.x - game.player.x) > A.close || Math.abs(a.feet - a.foot) >= A.step) go(a, "phaseApproach");
    else phaseBeat(a, game);
    return;
  }
  if (!kneel(a, game)) next(a, game);
}

function recover(a, game) {
  if (a.move === "dive" || a.move === "descent") {
    Object.assign(a.struck, { landed: a.age, x: a.x, surface: a.move === "dive" ? a.surface : A.floor });
    game.camera?.jolt(5);
  }
  // Hits made while kneeling or before the next completed attack cannot chain staggers.
  if (!a.staggerArmed) { a.staggerArmed = true; a.hits.length = 0; }
  go(a, "recover");
  if (a.move === "hymn") a.replyDue = a.phase === 2;
  if (a.phase === 2 || a.hp > A.halfHp) kneel(a, game, timing(a, "recover"));
}

function ascend(a, game, claimed) {
  a.missed = !claimed; a.ascentFrom = a.feet;
  if (claimed) { a.claim = { at: a.age, x: game.player.x, y: a.surface - A.step, side: a.side }; game.cue("aurelia-claim"); game.cue("aurelia-silence"); }
  go(a, "ascent");
  rise(a);
}

function rise(a) {
  const to = a.surface - A.step - A.hemGap;
  place(a, a.x, a.ascentFrom + (to - a.ascentFrom) * ease(a.timer / A.hymn.ascent), A.flying);
}

function active(a, game) {
  const t = a.timer;
  if (a.move === "hymn") {
    if (t > A.hymn.active) ascend(a, game, false);
  } else if (a.move === "descent") {
    const start = fromWall(a.side, A.perch), half = Math.abs(A.bell - start);
    const travel = 2 * half / A.descent.speed, dx = Math.min(t * A.descent.speed, 2 * half);
    if (t >= travel + A.descent.settle) {
      place(a, fromWall(-a.side, A.perch), A.floor, A.folded); recover(a, game);
    } else {
      const hem = A.descent.start + (A.descent.skim - A.descent.start) * ease(Math.min(1, dx / half))
        + (A.floor - A.descent.skim) * Math.max(0, t - travel) / A.descent.settle;
      place(a, start - a.side * dx, hem, A.folded);
    }
  } else if (t > timing(a, "active")) recover(a, game);
  else if (a.move === "dive") place(a, a.x, a.surface - (a.surface - a.plungeFrom) * (1 - (t / timing(a, "active")) ** 2.5), A.folded);
}

export function aureliaThink(a, game) {
  const from = [a.x, a.feet];
  fight(a, game);
  a.flown = { vx: a.x - from[0], vy: a.feet - from[1] }; // how she really moved this tick, for the art
}

function fight(a, game) {
  const p = game.player;
  // A post-movement recoil can lift a grounded body off its supporting tile this tick.
  const standing = p.b.grounded && p.feet >= A.high && p.feet <= A.floor && (A.floor - p.feet) % A.step === 0;
  if (standing) { a.foot = p.feet; a.footSide = sideOf(p.x); }
  if (a.state === "dormant") {
    if (p.x < A.seal && !(standing && p.feet < A.floor)) return;
    game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("aurelia-seal");
    next(a, game); return;
  }
  if (a.staggerArmed && a.recentHits(game.tick, A.stagger.window) >= A.stagger.hits) a.pendingStagger = true;
  a.timer++;
  switch (a.state) {
    case "phaseApproach":
    case "approach": approach(a, game); break;
    case "tell":
    case "build":
      if (a.timer === timing(a, "cue")) game.cue(`aurelia-${a.move}-tell`);
      if (a.move === "hymn" && p.landedAt === p.tick && p.b.grounded && p.feet === a.surface - A.step && sideOf(p.x) === a.side) {
        ascend(a, game, true); break;
      }
      if (a.move === "hymn" && a.timer <= a.deadline) {
        if (a.timer > timing(a, "tell")) a.state = "build";
        if (a.timer < a.deadline) break;
      } else if (a.timer <= timing(a, "tell")) break;
      go(a, "active"); game.cue(`aurelia-${a.move}-strike`);
      // Where and when the blow fell, for the dust and feathers that outlast it.
      a.struck = { move: a.move, at: a.age, live: A[a.move].active?.[a.phase - 1] ?? A[a.move].active ?? 0, x: a.x, feet: a.feet, face: a.face, side: a.side, surface: a.surface, half: a.half };
      if (a.move !== "dive") game.camera?.jolt(a.move === "wing" ? 2 : 3);
      active(a, game); break;
    case "active": active(a, game); break;
    case "ascent":
      if (a.timer <= A.hymn.ascent) rise(a);
      else {
        a.surface -= A.step;
        if (a.missed) finish(a, game); else recover(a, game);
      }
      break;
    case "recover":
      if (a.replyDue && (p.feet > a.surface || distance(a.side, p.x) >= A.ledge + p.b.w / 2 || (p.b.grounded && p.feet !== a.surface))) {
        a.replyDue = false; finish(a, game); break;
      }
      if (a.timer > timing(a, "recover")) finish(a, game);
      else if (a.phase === 2 || a.hp > A.halfHp) kneel(a, game, timing(a, "recover") - a.timer + 1);
      break;
    case "phase": if (a.timer > A.phaseBeat) finish(a, game); break;
    case "stagger": if (a.timer > a.kneelTime) finish(a, game); break;
  }
  for (const [index, box] of aureliaHazards(a).entries()) {
    const surface = index === 0 && a.move !== "dive";
    if (surface && a.sounded) continue;
    if (hitsBox(box, p.b) && p.hurt(A.ward, a.x, false) && surface) a.sounded = true;
  }
}

export function aureliaDefeated(a, game) {
  a.dying = Infinity; a.defeatedAt = game.tick; a.replyDue = a.pendingStagger = false;
  go(a, "defeated"); game.room.sealed = false;
  game.cue("aurelia-defeat");
}
export function aureliaFall(a) {
  const from = a.feet;
  const feet = toward(a.feet, A.floor, clamp((A.floor - a.feet) * 0.08, 0.5, Math.min(4, 0.5 + a.timer++ * 0.12)));
  place(a, a.x, feet, feet === A.floor ? A.kneeling : A.flying);
  a.flown = { vx: 0, vy: a.feet - from };
}
export function aureliaSpend(a) {
  Object.assign(a, { alive: false, spent: true, cold: 1, phase: 2, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", defeatedAt: -Infinity });
  place(a, a.x, A.floor, A.kneeling);
}
