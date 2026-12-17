// Obediah, the Grand Horologist (Milestone 4.7d; docs/design/OBEDIAH.md, approved 2026-12-17).
// A fight kept to the Great Pendulum's beat. Each end of its swing is a beat, and every move he makes
// starts on one. Left unhit, the clock winds itself tighter (faster swing, quicker tells and
// recoveries, down to a floor); every blow slows it, and a blow that runs it right down puts him to
// sleep standing for a free combo. Phase one: the Key Sweep (close; jump it), the Counterweight
// (the Custodian's lesson at full size: under or out, then jump the drag; he kneels to wind after)
// and the Hour Hand (the Bell Moth's lesson: step off the line it points). At half HP he lowers the
// pendulum to sweep the floor once a beat (jump it, or stand outside its sweep) and adds the Stopped
// Hour, catching the pendulum at the top of its swing and letting it go at double speed. The usual
// stagger (5 hits in 2 s) is kept alongside the sleep (owner, 2026-12-17).
//
// He is an actor kind (actors.js) with a kinematic body on the Dormitory's floor. Times are ticks at
// 60 Hz, sizes V2 px.
import { capsule, circle, hitsBox, rect } from "../engine/physics.js";

export const ARENA = {
  left: 32, right: 608, floor: 312,
  walk: [128, 512],                         // where he walks: clear of both ledges' climbs
  clear: [150, 490],                        // in phase two he keeps out of the lowered bob's low span, far enough that a Vessel striking him is out of it too
  ledges: [[32, 96], [544, 608]], ledgeFeet: 232,
  pivot: { x: 320, y: 40 },
};

export const V = {
  hp: 1140, w: 30, h: 84, frame: 100, turn: 18, ready: 24, step: 14, stepTicks: 10, near: 40,
  tempo: { start: 60, fast: 40, fastTwo: 48, slow: 72, tighten: 2, every: 120, hit: 3, wake: 56, phaseTwo: 56 },
  pendulum: { len: 192, lenTwo: 260, swing: 0.32, swingTwo: 0.625, bob: 13, lower: 90 },
  sweep: { tell: 32, reach: 96, height: 18, active: 8, punish: 40, near: 80 },
  weight: { tell: 44, arc: 12, inner: 70, far: 200, skid: 12, size: 24, slack: 20, warn: 10, drag: 24, dragH: 12, wind: 48, kneelH: 40, min: 60, max: 260 },
  hand: { tell: 36, lock: 18, len: 640, width: 2, extend: 4, active: 10, punish: 36 },
  stopped: { tell: 40, punish: 50, every: 900 },
  sleep: { ticks: 80, h: 40, every: 720 },
  stagger: { hits: 5, window: 120, kneel: 70 },
  reveal: { trigger: 150, lift: 30, turn: 54, glare: 90 },
  rise: 12,
};

const half = V.w / 2;
const front = a => a.x + a.face * half;
const [WALK0, WALK1] = ARENA.walk;
const clampWalk = x => Math.max(WALK0, Math.min(WALK1, x));
// In phase two he fights around the pendulum: he never steps into its low span, and a step that
// would is not taken.
const inSpan = x => x > ARENA.clear[0] && x < ARENA.clear[1];
const outSide = x => (x < 320 ? -1 : 1);
function go(a, state) { a.state = state; a.timer = 0; }

// ---- The clock --------------------------------------------------------------------------------
// The tempo is ticks a beat. Tells and recoveries scale with it: 1 at the start tempo, 0.8 at the
// fastest, longer when slowed; never below the formula's floor (18 ticks close, 30 big).
const fastest = a => (a.phase === 2 ? V.tempo.fastTwo : V.tempo.fast);
export function pace(a) { return Math.max(0.8, a.tempo / V.tempo.start); }
const tellOf = (a, n, big) => Math.max(big ? 30 : 18, Math.round(n * pace(a)));
const punishOf = (a, n, keep = false) => Math.max(24, Math.round(n * pace(a) * (a.phase === 2 && !keep ? 0.8 : 1)));

// The pendulum: its phase runs half a turn a beat; a beat falls at each end of the swing.
function stepClock(a, game) {
  a.beat = false;
  if (a.state === "stoppedTell") return;              // held at the top of its swing
  const speed = a.state === "stopped" ? 2 : 1;
  const before = Math.floor((a.phi / Math.PI) + 0.5);
  a.phi += speed * Math.PI / a.tempo;
  const after = Math.floor((a.phi / Math.PI) + 0.5);
  if (after !== before) { a.beat = true; a.beats++; if (a.revealed || a.state === "dormant") game.cue(a.beats % 2 ? "obediah-tick" : "obediah-tock", { tempo: a.tempo }); }
  // Left unhit, the clock winds tighter.
  if (a.revealed && !["sleep", "lowering", "defeated"].includes(a.state) && game.tick - a.lastHit >= V.tempo.every && (game.tick - a.lastHit) % V.tempo.every === 0)
    a.tempo = Math.max(fastest(a), a.tempo - V.tempo.tighten);
}
// The bob's centre now.
export function bob(a) {
  const P = V.pendulum, len = a.len, swing = a.swing;
  const ang = swing * Math.sin(a.phi);
  return { x: ARENA.pivot.x + Math.sin(ang) * len, y: ARENA.pivot.y + Math.cos(ang) * len, ang, r: P.bob };
}

// ---- Hazards -------------------------------------------------------------------------------
// The Key Sweep's reach grows with its drawn arc over its first ticks.
export const sweepReach = a => V.sweep.reach * Math.min(1, a.timer / 4 + 0.25);
// The Counterweight's bell: px ahead of his front edge, on the floor from its landing to the drag's end.
export function weightAt(a) {
  const W = V.weight, w = a.weight;
  if (!w) return null;
  if (a.state === "weight" && a.timer >= W.arc) return W.inner + (w.far - W.inner) * Math.min(1, (a.timer - W.arc) / W.skid);
  if (a.state === "slack") return w.far - (a.timer >= W.slack - W.warn && a.timer % 4 < 2 ? 3 : 0);
  if (a.state === "drag") return w.far + (-half - W.size / 2 - w.far) * Math.min(1, a.timer / W.drag);
  return null;
}
// The Hour Hand's line: from his frame's top towards the locked aim, to the wall or the floor.
export function handLine(a, len = a.handLen) {
  const ox = a.x - a.face * 12, oy = ARENA.floor - V.frame + 8;
  return { x: ox, y: oy, ex: ox + Math.cos(a.aim) * len, ey: oy + Math.sin(a.aim) * len };
}
function handReach(a) {
  // Out along the aim until it meets the floor or a side wall.
  const { x, y } = handLine(a, 0), c = Math.cos(a.aim), s = Math.sin(a.aim);
  let t = V.hand.len;
  if (s > 0) t = Math.min(t, (ARENA.floor - y) / s);
  if (c > 0) t = Math.min(t, (ARENA.right - x) / c); else if (c < 0) t = Math.min(t, (ARENA.left - x) / c);
  return t;
}

export function obediahHazards(a) {
  const out = [], F = ARENA.floor, W = V.weight;
  if (a.state === "sweep" && a.timer <= V.sweep.active) {
    const e = front(a), reach = Math.min(sweepReach(a), a.face > 0 ? ARENA.right - e : e - ARENA.left);
    out.push({ kind: "sweep", shape: rect(a.face > 0 ? e : e - reach, F - V.sweep.height, reach, V.sweep.height) });
  }
  const at = weightAt(a);
  if (at !== null) {
    const e = front(a);
    if (a.state === "weight" && a.timer <= W.arc + W.skid) {
      // The strip it has swept so far: what is drawn is what hurts.
      const w = at + W.size / 2 - W.inner;
      out.push({ kind: "weight", shape: rect(a.face > 0 ? e + W.inner : e - W.inner - w, F - W.size, w, W.size) });
    }
    if (a.state === "drag" && a.timer >= 5 && at >= 0) {
      const cx = e + a.face * at;
      out.push({ kind: "drag", shape: rect(cx - W.size / 2, F - W.dragH, W.size, W.dragH) });
    }
  }
  if (a.state === "hand") {
    const L = handLine(a);
    out.push({ kind: "hand", shape: capsule(L.x, L.y, L.ex, L.ey, V.hand.width) });
  }
  if (a.phase === 2 && a.len > V.pendulum.len + 20 && !["lowering", "defeated"].includes(a.state)) {
    const b = bob(a);
    out.push({ kind: a.state === "stopped" ? "stopped" : "bob", shape: circle(b.x, b.y, b.r) });
  }
  return out;
}

// ---- Choosing ---------------------------------------------------------------------------------
// The fixed opener (Counterweight, Key Sweep, Hour Hand: the wing's lessons in order), then by
// distance and side, never the same move twice in a row. Every move starts on a beat.
function choose(a, game) {
  const p = game.player, dx = p.x - a.x, gap = Math.abs(dx) - half, ahead = Math.sign(dx) === a.face;
  if (!ahead) return start(a, "turn", game);
  const onLedge = p.feet <= ARENA.ledgeFeet + 1;
  if (a.opener < 3) {
    const move = ["weight", "sweep", "hand"][a.opener];
    // The Key Sweep wants the Vessel close: he walks in for it (a step a beat), for a few beats.
    if (move === "sweep" && gap > V.sweep.near) { if (++a.waited <= 4) { a.stepLeft = V.stepTicks; return; } a.opener++; return start(a, "hand", game); }
    if (move === "weight" && (gap < V.weight.min || gap > V.weight.max)) { a.opener++; return choose(a, game); }
    a.opener++;
    return start(a, move, game);
  }
  const two = a.phase === 2, stop = two && game.tick - a.stoppedAt >= V.stopped.every ? ["stopped"] : [];
  if (a.waited) a.waited = 0;
  const bands = onLedge ? ["hand", ...stop]
    : gap <= V.sweep.near ? ["sweep", "hand", ...(gap >= V.weight.min ? ["weight"] : []), ...stop]
    : gap <= V.weight.max ? ["weight", "hand", ...stop]
    : ["hand", ...stop];
  // Close in, the Key Sweep comes first (unless it just came); otherwise his moves take turns.
  if (bands[0] === "sweep" && a.last !== "sweep") return start(a, "sweep", game);
  const k = a.picks++ % bands.length;
  const order = [...bands.slice(k), ...bands.slice(0, k)].filter(m => m !== a.last);
  const move = order[0] ?? bands[0];
  // The Stopped Hour is caught only at the far end of the swing from him, so the frozen bob never
  // hangs over him: with the bob at his end, he waits the one beat it takes to swing across.
  if (move === "stopped" && Math.sign(Math.sin(a.phi)) === outSide(a.x)) { a.picks--; return; }
  start(a, move, game);
}

function start(a, move, game) {
  if (move !== "turn") a.last = move;
  a.moves.push({ move, tick: game.tick, phase: a.phase, tempo: a.tempo });
  switch (move) {
    case "turn": go(a, "turn"); break;
    case "sweep": go(a, "sweepTell"); a.tell = tellOf(a, V.sweep.tell, false); game.cue("obediah-sweep-tell"); break;
    case "weight": go(a, "weightTell"); a.tell = tellOf(a, V.weight.tell, true); game.cue("obediah-weight-tell"); break;
    case "hand": go(a, "handTell"); a.tell = tellOf(a, V.hand.tell, true); a.aim = aimAt(a, game); game.cue("obediah-hand-tell"); break;
    case "stopped": go(a, "stoppedTell"); a.tell = V.stopped.tell; a.stoppedAt = game.tick; game.cue("obediah-stopped-tell"); break;
  }
}
const aimAt = (a, game) => { const o = handLine(a, 0), p = game.player; return Math.atan2(p.feet - 8 - o.y, p.x - o.x); };

// A blow landed: the clock slows, and run right down he sleeps.
function struck(a, game) {
  a.lastHit = game.tick;
  a.tempo = Math.min(V.tempo.slow, a.tempo + V.tempo.hit);
  if (a.tempo >= V.tempo.slow && game.tick - a.sleptAt >= V.sleep.every && !["sleep", "kneel", "lowering", "rise"].includes(a.state) && a.revealed) {
    a.weight = null; a.sleptAt = game.tick; a.sleeps++;
    place(a, a.x, V.sleep.h); go(a, "sleep"); game.cue("obediah-sleep");
  }
}

// Up from a kneel, a wind or a sleep: never in one tick; harmless while he rises, and a Vessel still
// inside him once he stands is pushed out to the nearer open side.
function stand(a) { a.riseFrom = a.b.h; go(a, "rise"); }
function place(a, x, h = a.b.h) {
  a.b.w = V.w; a.b.h = h;
  a.b.x = Math.max(ARENA.left, Math.min(ARENA.right - V.w, x - half));
  a.b.y = ARENA.floor - h; a.b.vx = a.b.vy = 0;
}

// ---- Thinking ---------------------------------------------------------------------------------
export function obediahThink(a, game) {
  const p = game.player, R = V.reveal;
  a.timer++;
  a.b.vx = 0;
  stepClock(a, game);
  if (a.hp < a.seenHp) { a.seenHp = a.hp; struck(a, game); }
  // The Long Rest at half HP: once he is on his feet and between moves.
  if (a.phase === 1 && a.hp <= a.maxHp / 2 && a.revealed && ["ready", "turn"].includes(a.state)) {
    a.phase = 2; a.weight = null; place(a, a.x, V.h); go(a, "lowering"); game.cue("obediah-lower");
  }
  // Stagger: five hits inside two seconds.
  if (a.revealed && !["kneel", "sleep", "wind", "rise", "lowering", "dormant", "reveal"].includes(a.state)
      && a.hits.filter(t => t > a.staggerFrom && game.tick - t < V.stagger.window).length >= V.stagger.hits) {
    a.hits = []; a.weight = null; place(a, a.x, V.weight.kneelH);
    go(a, "kneel"); a.staggers++; game.cue("obediah-stagger");
  }
  switch (a.state) {
    case "dormant":
      // Asleep on his key, the pendulum keeping its slow time above him.
      if (p.x > R.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("obediah-seal"); }
      break;
    case "reveal":
      if (a.timer === R.lift) place(a, a.x, V.h);
      if (a.timer === R.turn) a.face = Math.sign(p.x - a.x) || -1;
      if (a.timer >= R.glare) { a.revealed = game.tick; a.lastHit = game.tick; game.cue("boss-start", { boss: "obediah" }); go(a, "ready"); a.timer = V.ready; }
      break;
    case "ready": {
      // A step towards the Vessel on each beat while it is far; a move on the next beat once ready.
      const gap = Math.abs(p.x - a.x) - half, ahead = Math.sign(p.x - a.x) === a.face;
      // Phase two: he keeps to the Vessel's side of the bob's span (it changes only once the Vessel is
      // clear of the span on the far side). Off it, or caught in the span as the pendulum comes down,
      // he hurries across (two steps a beat; the bob never hurts him) and starts nothing until out.
      if (a.phase === 2) {
        a.side ??= inSpan(p.x) ? outSide(a.x) : outSide(p.x);
        // The Vessel must hold the far side a beat before he follows it there.
        if (!inSpan(p.x) && outSide(p.x) !== a.side) { if (a.beat && ++a.sideHeld >= 2) { a.side = outSide(p.x); a.sideHeld = 0; } }
        else a.sideHeld = 0;
      }
      const want = a.side < 0 ? ARENA.clear[0] : ARENA.clear[1];
      // Stopped beside a Vessel that stands at the span's edge on its side, he has arrived.
      const short = half + p.b.w / 2 + 6, rush = V.step * 4 / V.stepTicks;
      const beside = Math.abs(p.x - a.x) < short + rush + 1 && outSide(p.x) === a.side;
      const leaving = a.phase === 2 && !beside && (inSpan(a.x) || outSide(a.x) !== a.side);
      if (a.stepLeft > 0) {
        const dir = leaving ? Math.sign(want - a.x) || a.side : a.face, nx = clampWalk(a.x + dir * V.step * (leaving ? 4 : 1) / V.stepTicks);
        // Crossing, he never walks into the Vessel: he stops a body short of it (critic round 3).
        const blocked = leaving && Math.sign(p.x - a.x) === dir && Math.abs(p.x - nx) < short;
        const arrived = leaving && Math.sign(want - nx) !== dir;
        if (!blocked && (leaving || a.phase === 1 || !inSpan(nx))) place(a, arrived ? want + a.side : nx);
        if (leaving) a.face = dir;
        a.stepLeft = blocked || arrived ? 0 : a.stepLeft - 1;
      }
      if (a.beat) {
        // Crossing, he still turns the Hour Hand on the Vessel now and then (it does not move him).
        if (leaving && a.timer >= 3 * V.ready && a.last !== "hand" && Math.sign(p.x - a.x) === a.face) { a.stepLeft = 0; start(a, "hand", game); break; }
        if (leaving) { a.stepLeft = V.stepTicks; break; }
        if (a.timer >= punishOf(a, V.ready)) { a.stepLeft = 0; choose(a, game); break; }
        if (ahead && gap > V.near + 40) a.stepLeft = V.stepTicks;
      }
      break;
    }
    case "turn":
      if (a.timer === V.turn / 2) a.face = -a.face;
      if (a.timer >= V.turn) { go(a, "ready"); a.timer = V.ready; }
      break;
    case "sweepTell":
      if (a.timer >= a.tell) { go(a, "sweep"); game.cue("obediah-sweep"); }
      break;
    case "sweep":
      // The key's weight carries him half round: his back is open through the punish.
      if (a.timer === V.sweep.active) a.face = -a.face;
      if (a.timer >= V.sweep.active + punishOf(a, V.sweep.punish)) go(a, "turn");
      break;
    case "weightTell":
      if (a.timer >= a.tell) {
        const e = front(a), room = a.face > 0 ? ARENA.right - e : e - ARENA.left;
        a.weight = { far: Math.max(V.weight.inner + 8, Math.min(V.weight.far, room - V.weight.size / 2)) };
        go(a, "weight"); game.cue("obediah-weight");
      }
      break;
    case "weight":
      if (a.timer === V.weight.arc) { game.camera.landing = Math.max(game.camera.landing, 4); game.cue("obediah-weight-land"); }
      if (a.timer > V.weight.arc + V.weight.skid) go(a, "slack");
      break;
    case "slack":
      if (a.timer === V.weight.slack - V.weight.warn) game.cue("obediah-weight-warn");
      if (a.timer >= V.weight.slack) go(a, "drag");
      break;
    case "drag":
      if (a.timer >= V.weight.drag) { a.weight = null; place(a, a.x, V.weight.kneelH); go(a, "wind"); }
      break;
    case "wind":
      // On one knee, winding the clock in his chest: the payoff keeps its length.
      if (a.timer >= punishOf(a, V.weight.wind, true)) stand(a);
      break;
    case "handTell":
      // He tracks the Vessel until the last `lock` ticks, then the line is fixed and glows.
      if (a.timer < a.tell - Math.round(V.hand.lock * pace(a))) a.aim = aimAt(a, game);
      a.face = Math.cos(a.aim) < 0 ? -1 : 1;
      if (a.timer >= a.tell) { a.handLen = 0; a.handMax = handReach(a); go(a, "hand"); game.cue("obediah-hand"); }
      break;
    case "hand":
      a.handLen = Math.min(a.handMax, a.handMax * (a.timer / V.hand.extend));
      if (a.timer >= V.hand.extend + V.hand.active) go(a, "handStuck");
      break;
    case "handStuck":
      if (a.timer >= punishOf(a, V.hand.punish)) { a.handLen = 0; go(a, "ready"); }
      break;
    case "stoppedTell":
      if (a.timer >= a.tell) { go(a, "stopped"); game.cue("obediah-stopped"); a.stopFrom = a.phi; }
      break;
    case "stopped":
      // One swing at double speed, then he staggers from holding it.
      if (a.phi - a.stopFrom >= Math.PI) go(a, "spent");
      break;
    case "spent":
      if (a.timer >= punishOf(a, V.stopped.punish)) go(a, "ready");
      break;
    case "lowering": {
      // He drives the key into the floor and turns it; the chain pays out and the bob comes down.
      const k = Math.min(1, a.timer / V.pendulum.lower); // then it waits for the end of a swing, high and clear
      a.len = V.pendulum.len + (V.pendulum.lenTwo - V.pendulum.len) * k;
      a.swing = V.pendulum.swing + (V.pendulum.swingTwo - V.pendulum.swing) * k;
      if (a.timer >= V.pendulum.lower && a.beat) { a.tempo = V.tempo.phaseTwo; a.lastHit = game.tick; a.stoppedAt = game.tick - V.stopped.every / 2; go(a, "ready"); }
      break;
    }
    case "kneel":
      if (a.timer >= V.stagger.kneel) { a.hits = []; a.staggerFrom = game.tick; stand(a); }
      break;
    case "sleep":
      if (a.timer >= V.sleep.ticks) { a.tempo = V.tempo.wake; a.lastHit = game.tick; game.cue("obediah-wake"); a.hits = []; a.staggerFrom = game.tick; stand(a); }
      break;
    case "rise": {
      const h = Math.round(a.riseFrom + (V.h - a.riseFrom) * Math.min(1, a.timer / V.rise));
      place(a, a.x, h);
      if (a.timer >= V.rise) {
        if (p.b.x < a.b.x + a.b.w && p.b.x + p.b.w > a.b.x && p.b.y < a.b.y + a.b.h && p.b.y + p.b.h > a.b.y) {
          const out = s => s > 0 ? a.b.x + a.b.w + 1 : a.b.x - p.b.w - 1;
          const open = s => out(s) >= ARENA.left && out(s) + p.b.w <= ARENA.right;
          let side = Math.sign(p.x - a.x) || -a.face;
          if (!open(side)) side = -side;
          p.b.x = out(side); p.b.vx = 0;
        }
        go(a, "ready");
      }
      break;
    }
  }
  for (const h of obediahHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) {
    const from = h.kind === "bob" || h.kind === "stopped" ? bob(a).x - Math.sign(Math.cos(a.phi)) * 30 : h.shape.kind === "box" ? h.shape.x + h.shape.w / 2 : a.x;
    p.hurt(8, from, false);
  }
}

export const obediahStart = start;

export function obediahDefeated(a, game) {
  a.dying = Infinity;
  a.state = "defeated"; a.timer = 0; a.defeatedAt = game.tick; a.defeatAge = a.age;
  a.weight = null; a.handLen = 0;
  place(a, a.x, V.sleep.h);
  game.room.sealed = false;
  game.cue("obediah-defeat");
}

export function obediahSpend(a) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 0, spent: true, cold: 1, defeatedAt: -Infinity, defeatAge: -Infinity, weight: null });
  place(a, a.x, V.sleep.h);
}

// His body never hurts while he rises, and the clock stopped, he is still.
export const obediahHarmless = a => a.state === "rise" || a.state === "defeated";
// Out of reach asleep before the reveal and while he lowers the pendulum.
export const obediahGuarded = a => ["dormant", "reveal", "lowering"].includes(a.state);

export function obediahInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, picks: 0, last: null, moves: [], staggers: 0, sleeps: 0,
    tempo: V.tempo.start, phi: Math.PI / 2, beats: 0, beat: false, len: V.pendulum.len, swing: V.pendulum.swing,
    lastHit: 0, sleptAt: -Infinity, stoppedAt: -Infinity, weight: null, aim: Math.PI, handLen: 0, handMax: 0,
    revealed: 0, tell: 0, stepLeft: 0, waited: 0, side: null, sideHeld: 0, staggerFrom: -1, seenHp: a.hp, stopFrom: 0,
  });
  place(a, a.x, V.sleep.h);
}

export const OBEDIAH_LAST_LINE = "I tried to stop the clock once and could not. Now that it has stopped, I can rest.";
export const OBEDIAH_FRAME = { name: "Obediah", title: "The Grand Horologist", line: OBEDIAH_LAST_LINE };
