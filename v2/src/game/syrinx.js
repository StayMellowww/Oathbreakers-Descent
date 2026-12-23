// Syrinx, the Silver Shadow (Milestone 4.8d; docs/design/SYRINX.md, approved 2026-12-18).
// A fast duel on foot against the player's own last moves. The first hit of each exchange throws a
// reflection of the Vessel into the air: it replays the Vessel's last two seconds where they
// happened, strike included, over and over. Its body is harmless, blades ring off it, and only a
// pogo breaks it; breaking the last one makes her flinch. Phase one: the Silver Thrust (the Glass
// Sentry's lesson; jump it), the Crescent Vault (the Mirror Moth's; step off the marked arc or run
// under it) and Turning Blades (close; jump or step back). At half HP she bursts the great mirror:
// the thrust gains an echo 44 ticks behind it, and she goes Through the Glass, coming out of the one
// figure of three that wears her mask.
//
// She is an actor kind (actors.js) with a kinematic body on the Shattered Hall's floor. The
// reflections are her own (a.reflections), not actors: their bodies are pogo anchors, which is why
// only a pogo touches them. Times are ticks at 60 Hz, sizes V2 px.
import { hitsBox, rect } from "../engine/physics.js";
import { WEAPONS } from "./armory.js";
import { directedStrike } from "./weapons.js";

export const ARENA = {
  left: 32, right: 608, floor: 312, ledges: [[32, 104], [552, 608]], ledgeFeet: 232,
  // Where she steps out of the glass in phase two: the shards at each side, and the empty frame.
  glass: { west: { x: 62, feet: 312 }, east: { x: 578, feet: 312 }, high: { x: 320, feet: 176 } },
};

export const V = {
  hp: 940, w: 22, h: 66, lowW: 40, low: 30, kneelH: 40, turn: 10, ready: 26, rise: 10,
  foot: { near: 56, far: 90, speed: 1.5, patience: 80 },
  thrust: { tell: 28, speed: 6, blade: 44, under: 8, over: 16, past: 60, least: 110, punish: 40, min: 34, max: 190 },
  vault: { tell: 36, flight: 24, apex: 104, wide: 56, tall: 20, live: 4, punish: 48, min: 90, drop: 20 },
  blades: { tell: 22, active: 10, reach: 56, tall: 14, punish: 26, near: 48 },
  echo: { delay: 44, stop: 20 },
  glass: { gone: 20, shown: 44, speed: 8, punish: 60, every: 900, clear: 120 },
  burst: { ticks: 84, strike: 40 },
  split: { every: 90, trail: 120, after: 14, form: 45, wait: 40, glint: 20, cap: 2, capTwo: 3 },
  flinch: { ticks: 40, every: 480 },
  stagger: { hits: 5, window: 120, kneel: 70 },
  slip: { after: 6, ticks: 16, speed: 6.5 },
  reveal: { trigger: 150, step: 44, ticks: 90 },
};

const F = ARENA.floor;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function go(a, state) { a.state = state; a.timer = 0; }
const punishOf = (a, n, keep = false) => Math.round(n * (a.phase === 2 && !keep ? 0.8 : 1));
const capOf = a => (a.phase === 2 ? V.split.capTwo : V.split.cap);
// Low: bent into the lunge and its skid, or down on one knee.
const LOW = new Set(["thrust", "skid"]);
const DOWN = new Set(["stuck", "knee", "kneel", "defeated"]);

function place(a, x, feet = F, w = V.w, h = V.h) {
  a.b.w = w; a.b.h = h;
  a.b.x = clamp(x, ARENA.left + w / 2, ARENA.right - w / 2) - w / 2;
  a.b.y = feet - h; a.b.vx = a.b.vy = 0;
}
// Keep the body where it is, in the shape its state wants.
function settle(a) {
  if (LOW.has(a.state)) place(a, a.x, F, V.lowW, V.low);
  else if (DOWN.has(a.state)) place(a, a.x, F, V.w, V.kneelH);
  else place(a, a.x);
}

// ---- The reflections -------------------------------------------------------------------------
// One tick of the Vessel, as its rig and its blade read it. Never changed once taken.
function snap(p) {
  const { grounded, sliding, facing, vx, vy } = p.b, a = p.action;
  return { x: p.x, feet: p.feet, centerY: p.centerY, tick: p.tick, landedAt: p.landedAt, travel: p.travel, stride: p.stride, stillSince: p.stillSince,
    b: { grounded, sliding, facing, vx, vy }, action: a ? { kind: a.kind, id: a.id, age: a.age, face: a.face, up: a.up, length: a.length } : null };
}
// The blade of a remembered tick, as long as the Oathblade's whatever was held.
function bladeOf(f) {
  const a = f.action;
  if (a?.kind !== "slash") return null;
  const [wind, live] = WEAPONS[a.id]?.frames ?? [4, 5], at = a.age - wind;
  if (at < 1 || at > live) return null;
  return directedStrike(0, clamp(Math.round(at / live * 5), 1, 5), f.x, f.centerY, a.face, a.up);
}
export const frameOf = r => r.frames[Math.min(r.frames.length - 1, r.at)];
// Ticks until its next strike lands (0 while it is live), over the wait and the next time round.
export function strikeIn(r) {
  if (!r.frames || !r.blows.length) return Infinity;
  const n = r.frames.length, next = r.blows.find(i => i >= r.at);
  return r.stall + (next !== undefined ? next - r.at + (r.state === "play" ? 0 : r.left) : n - r.at + V.split.wait + r.blows[0]);
}
export const reflectionLive = r => r.state === "play" && !r.held && r.blows.includes(r.at);
export const reflectionGlint = r => { const t = strikeIn(r); return r.state !== "form" && !r.held && t > 0 && t <= V.split.glint ? 1 - t / V.split.glint : 0; };
export const reflectionBlade = r => (reflectionLive(r) ? bladeOf(frameOf(r)) : null);

// Her own blade is out, or will be inside 20 ticks: the reflections hold still until 20 ticks after.
const ARMED = new Set(["thrust", "vault", "land", "gone", "shown", "burst", "reveal", "dormant"]);
const armed = a => ARMED.has(a.state) || Boolean(a.echo && a.echo.age >= V.echo.delay - V.split.glint) || (a.state === "blades" && a.timer <= V.blades.active)
  || (a.state === "thrustTell" && a.timer >= V.thrust.tell - V.split.glint) || (a.state === "vaultTell" && a.timer >= V.vault.tell - V.split.glint)
  || (a.state === "bladesTell" && a.timer >= V.blades.tell - V.split.glint);

function split(a, game) {
  if (game.tick - a.splitAt < V.split.every) return;
  a.splitAt = game.tick; a.splits++;
  while (a.reflections.length >= capOf(a)) a.reflections.shift();      // past the cap the oldest is remade
  const f = snap(game.player);
  a.reflections.push({ id: `mirror-${a.splits}`, state: "form", left: V.split.form, at: 0, frames: null, blows: [], held: false, stall: 0, ward: 0, x: f.x, feet: f.feet, first: f, born: game.tick });
  game.cue("syrinx-split", { x: f.x });
}

function stepReflections(a, game) {
  const p = game.player;
  a.trail.push(snap(p));
  if (a.trail.length > V.split.trail) a.trail.shift();
  // A pogo on its head this tick breaks it.
  const broken = p.pogoHitId ? a.reflections.findIndex(r => r.id === p.pogoHitId) : -1;
  if (broken >= 0) {
    const [r] = a.reflections.splice(broken, 1), f = r.frames ? frameOf(r) : r.first;
    a.shards.push({ x: f.x, y: f.feet - 8, born: game.tick }); a.breaks++;
    game.cue("syrinx-break", { x: f.x });
    if (!a.reflections.length && game.tick - a.flinchedAt >= V.flinch.every) a.flinchDue = true;
  }
  if (a.shards.length && game.tick - a.shards[0].born > 40) a.shards.shift();
  if (armed(a)) a.holdUntil = game.tick + V.split.glint;
  const hold = game.tick < a.holdUntil;
  const act = p.action, wind = act?.kind === "slash" ? act.age - WEAPONS[act.id].frames[0] : 0;
  const cut = wind === 1 ? directedStrike(act.id, 1, p.x, p.centerY, act.face, act.up) : null;
  for (const r of a.reflections) {
    r.ward = Math.max(0, r.ward - 1);
    if (r.state === "form") {
      // It copies the moves that ended in the hit, and the rest of that swing.
      if (game.tick - r.born === V.split.after) {
        r.frames = a.trail.slice();
        r.blows = r.frames.flatMap((f, i) => (bladeOf(f) ? [i] : []));
      }
      if (--r.left <= 0) { r.state = "wait"; r.left = V.split.wait; }
    } else {
      // A swing already out is finished; then it holds still.
      r.held = hold && !(r.state === "play" && r.blows.includes(r.at) && r.blows.includes(r.at + 1));
      if (r.held) {
        // Held short of a strike (or just past one), it owes the whole glint again once it is let go.
        if (r.state === "play" && r.blows.includes(r.at) && !r.stall) r.at++;
        if (r.at >= r.frames.length) { r.state = "wait"; r.left = V.split.wait; r.at = 0; }
        r.stall = 0;
        if (strikeIn(r) <= V.split.glint) r.stall = V.split.glint + 1 - strikeIn(r);
      } else if (r.stall > 0) r.stall--;
      else {
        if (r.state === "wait") { if (--r.left <= 0) { r.state = "play"; r.at = 0; } }
        else if (++r.at >= r.frames.length) { r.state = "wait"; r.left = V.split.wait; r.at = 0; }
      }
      if (strikeIn(r) === V.split.glint && !r.held) game.cue("syrinx-glint", { x: frameOf(r).x });
      const blade = reflectionBlade(r);
      if (blade && p.hp > 0 && hitsBox(blade, p.b)) p.hurt(8, frameOf(r).x, false);
    }
    const f = r.frames && r.state !== "form" ? frameOf(r) : r.first;
    r.x = f.x; r.feet = f.feet;
    if (cut && r.ward <= 0 && hitsBox(cut, rect(r.x - 5, r.feet - 16, 10, 16))) { r.ward = 10; game.cue("syrinx-ring", { x: r.x }); }
  }
  // Their heads, for the Vessel's pogo (player.js). While forming there is nothing to land on yet.
  a.pogoAnchors = a.reflections.filter(r => r.state !== "form").map(r => ({ id: r.id, x: r.x, y: r.feet - 16, radius: 7, h: 16 }));
}

// ---- Hazards -----------------------------------------------------------------------------------
// The vault's arc, 0 to 1: her feet. Drawn as the silver dashes and flown exactly.
export function arcAt(arc, k) {
  return { x: arc.x0 + (arc.x1 - arc.x0) * k, feet: arc.f0 + (arc.f1 - arc.f0) * k - 4 * V.vault.apex * k * (1 - k) };
}
export function echoAt(a) {
  const e = a.echo;
  if (!e || e.age < V.echo.delay) return null;
  const run = (e.age - V.echo.delay) * e.speed;
  return run <= Math.abs(e.x1 - e.x0) ? e.x0 + e.dir * run : null;
}
const bladeRect = (edge, dir) => {
  const tip = clamp(edge + dir * V.thrust.blade, ARENA.left, ARENA.right);
  return rect(Math.min(edge, tip), F - V.thrust.over, Math.abs(tip - edge), V.thrust.over - V.thrust.under);
};
export function syrinxHazards(a) {
  const out = [];
  if (!a.alive) return out;
  if (a.state === "thrust") out.push({ kind: "thrust", shape: bladeRect(a.x + a.face * V.lowW / 2, a.face) });
  if (a.state === "land" && a.timer <= V.vault.live) {
    const [lo, hi] = a.arc.ledge ?? [ARENA.left, ARENA.right], x0 = Math.max(lo, a.arc.x1 - V.vault.wide / 2), x1 = Math.min(hi, a.arc.x1 + V.vault.wide / 2);
    out.push({ kind: "vault", shape: rect(x0, a.arc.f1 - V.vault.tall, x1 - x0, V.vault.tall) });
  }
  if (a.state === "blades" && a.timer <= V.blades.active) {
    const x0 = Math.max(ARENA.left, a.x - V.blades.reach), x1 = Math.min(ARENA.right, a.x + V.blades.reach);
    out.push({ kind: "blades", shape: rect(x0, F - V.blades.tall, x1 - x0, V.blades.tall) });
  }
  const e = echoAt(a);
  if (e !== null) out.push({ kind: "echo", shape: bladeRect(e, a.echo.dir) });
  return out;
}

// ---- Choosing ----------------------------------------------------------------------------------
const ledgeUnder = p => (p.feet <= ARENA.ledgeFeet + 1 ? ARENA.ledges.find(([l, r]) => p.x >= l - 4 && p.x <= r + 4) ?? null : null);
// The fixed opener (Silver Thrust, Crescent Vault, Turning Blades), then by distance, never the same
// move twice in a row while another fits.
function choose(a, game) {
  const p = game.player, gap = Math.abs(p.x - a.x) - V.w / 2, ledge = ledgeUnder(p);
  if (Math.sign(p.x - a.x) !== a.face && p.x !== a.x) return syrinxStart(a, "turn", game);
  const fits = {
    thrust: !ledge && gap >= V.thrust.min && gap <= V.thrust.max,
    vault: Boolean(ledge) || gap >= V.vault.min,
    blades: !ledge && gap <= V.blades.near,
  };
  if (a.opener < 3) {
    const move = ["thrust", "vault", "blades"][a.opener];
    // She steps to the distance each one wants, for a while, then goes on to the next.
    if (!fits[move] && ++a.waited < V.foot.patience * 2) return;
    a.opener++; a.waited = 0;
    if (fits[move]) return syrinxStart(a, move, game);
    return;
  }
  const bag = ["blades", "thrust", "vault"].filter(m => fits[m]);
  if (a.phase === 2 && game.tick - a.glassAt >= V.glass.every) bag.unshift("glass");
  if (!bag.length) { if (a.timer < V.foot.patience) return; bag.push(gap < V.thrust.min ? "blades" : "thrust"); }
  const fresh = bag.filter(m => m !== a.last), from = fresh.length ? fresh : bag;
  syrinxStart(a, from[0] === "glass" ? "glass" : from[a.picks++ % from.length], game);
}

export function syrinxStart(a, move, game) {
  const p = game.player;
  if (move !== "turn") a.last = move;
  a.moves.push({ move, tick: game.tick, phase: a.phase });
  if (move !== "turn" && p.x !== a.x) a.face = Math.sign(p.x - a.x);
  switch (move) {
    case "turn": go(a, "turn"); break;
    case "thrust": go(a, "thrustTell"); game.cue("syrinx-thrust-tell", { x: a.x }); break;
    case "vault": go(a, "vaultTell"); a.arc = arcTo(a.x, F, p); game.cue("syrinx-vault-tell", { x: a.x }); break;
    case "blades": go(a, "bladesTell"); game.cue("syrinx-blades-tell", { x: a.x }); break;
    case "glass": {
      go(a, "gone"); a.glassAt = game.tick; a.echo = null;
      // Never out of the glass right beside the Vessel.
      const open = ["west", "east", "high"].filter(k => k === "high" || Math.abs(ARENA.glass[k].x - p.x) >= V.glass.clear);
      const order = open.filter(k => k !== a.lastGlass); a.mask = (order.length ? order : open)[a.glasses++ % (order.length || open.length)];
      a.lastGlass = a.mask;
      game.cue("syrinx-glass", { x: a.x });
      break;
    }
  }
}
function arcTo(x0, f0, p) {
  const ledge = ledgeUnder(p), half = V.w / 2;
  const x1 = ledge ? clamp(p.x, Math.max(ledge[0], ARENA.left + half), Math.min(ledge[1], ARENA.right - half)) : clamp(p.x, ARENA.left + half, ARENA.right - half);
  return { x0, f0, x1, f1: ledge ? ARENA.ledgeFeet : F, ledge };
}
// Where the lunge ends: well past the Vessel's spot, or as far as the blade's point can go.
function lunge(a, p, speed, full = false) {
  const reach = V.lowW / 2 + V.thrust.blade, wall = a.face > 0 ? ARENA.right - reach : ARENA.left + reach;
  const want = full ? wall : a.x + a.face * Math.max(V.thrust.least, (p.x - a.x) * a.face + V.thrust.past);
  const x1 = a.face > 0 ? Math.max(a.x, Math.min(wall, want)) : Math.min(a.x, Math.max(wall, want));
  a.run = { x0: a.x, x1, speed };
}

// Up from low or from a knee: over ten ticks, harmless, and a Vessel left inside her is set outside.
function stand(a) { a.riseFrom = a.b.h; go(a, "rise"); }
function pushOut(a, p) {
  if (!(p.b.x < a.b.x + a.b.w && p.b.x + p.b.w > a.b.x && p.b.y < a.b.y + a.b.h && p.b.y + p.b.h > a.b.y)) return;
  const out = s => (s > 0 ? a.b.x + a.b.w + 1 : a.b.x - p.b.w - 1), open = s => out(s) >= ARENA.left && out(s) + p.b.w <= ARENA.right;
  let side = Math.sign(p.x - a.x) || -a.face;
  if (!open(side)) side = -side;
  p.b.x = out(side); p.b.vx = 0;
}

// ---- Thinking ----------------------------------------------------------------------------------
const FLINCHES = new Set(["ready", "turn", "thrustTell", "vaultTell", "bladesTell"]);
const RESTS = new Set(["slip", "kneel", "rise", "dormant", "reveal", "burst", "gone", "shown", "vault", "land", "drop", "thrust"]);

export function syrinxThink(a, game) {
  const p = game.player, S = V.stagger;
  a.timer++;
  if (a.hp < a.seenHp) { a.seenHp = a.hp; if (a.revealed) split(a, game); }
  stepReflections(a, game);
  if (a.echo && (++a.echo.age - V.echo.delay) * a.echo.speed > Math.abs(a.echo.x1 - a.echo.x0)) a.echo = null;
  // Half HP: once she is on her feet and between moves, she bursts the great mirror.
  if (a.phase === 1 && a.hp <= a.maxHp / 2 && a.revealed && ["ready", "turn"].includes(a.state)) {
    a.phase = 2; a.flinchDue = false; go(a, "burst"); settle(a); game.cue("syrinx-burst-tell");
  }
  if (a.revealed && !RESTS.has(a.state) && a.hits.filter(t => t > a.staggerFrom && game.tick - t < S.window).length >= S.hits) {
    a.hits = []; a.flinchDue = false; a.staggers++; go(a, "kneel"); settle(a); game.cue("syrinx-stagger");
  }
  if (a.flinchDue && FLINCHES.has(a.state)) { a.flinchDue = false; a.flinchedAt = game.tick; a.flinches++; go(a, "flinch"); settle(a); game.cue("syrinx-flinch", { x: a.x }); }
  // A Vessel bouncing on her head: she slips out from under it, toward the open side, unhurt and unhurting.
  const over = !p.b.grounded && p.feet <= a.b.y + 8 && p.feet > a.b.y - 48 && Math.abs(p.x - a.x) < V.w / 2 + 10;
  a.ridden = over && ["ready", "turn"].includes(a.state) && a.revealed ? a.ridden + 1 : 0;
  if (a.ridden >= V.slip.after) { a.ridden = 0; a.slipDir = a.x < (ARENA.left + ARENA.right) / 2 ? 1 : -1; go(a, "slip"); game.cue("syrinx-slip", { x: a.x }); }
  switch (a.state) {
    case "slip":
      place(a, a.x + a.slipDir * V.slip.speed * (1 - a.timer / V.slip.ticks * 0.6), F, V.w, V.kneelH);
      if (a.timer >= V.slip.ticks) { a.face = Math.sign(p.x - a.x) || a.face; stand(a); }
      break;
    case "dormant":
      if (p.x > V.reveal.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("syrinx-seal"); }
      break;
    case "reveal":
      // Seen first in the great mirror, behind the Vessel's own reflection; then she steps out.
      if (a.timer === V.reveal.step) { place(a, p.x < 320 ? Math.max(420, p.x + 160) : Math.min(220, p.x - 160)); a.face = Math.sign(p.x - a.x) || -1; }
      if (a.timer >= V.reveal.ticks) { pushOut(a, p); a.revealed = game.tick; a.splitAt = -Infinity; game.cue("boss-start", { boss: "syrinx" }); go(a, "ready"); }
      break;
    case "ready": {
      // Light steps that keep her measure: in as the Vessel backs off, out as it comes on. While the
      // opener wants a distance, she steps to that one instead.
      const dx = p.x - a.x, gap = Math.abs(dx) - V.w / 2, W = V.foot, next = a.opener < 3 ? ["thrust", "vault", "blades"][a.opener] : null;
      const near = next === "vault" ? V.vault.min + 6 : next === "blades" ? 20 : W.near, far = next === "vault" ? 170 : next === "blades" ? V.blades.near - 6 : W.far;
      if (Math.sign(dx) === a.face || !dx) {
        const way = gap > far ? a.face : gap < near ? -a.face : 0, nx = clamp(a.x + way * W.speed, ARENA.left + 24, ARENA.right - 24);
        a.pace = nx === a.x ? 0 : way;
        if (a.pace) place(a, nx);
      } else a.pace = 0;
      if (a.timer >= punishOf(a, V.ready) && !a.echo) choose(a, game);
      break;
    }
    case "turn":
      if (a.timer === V.turn / 2) a.face = -a.face;
      if (a.timer >= V.turn) { go(a, "ready"); a.timer = V.ready; }
      break;
    case "thrustTell":
      if (a.timer >= V.thrust.tell) {
        lunge(a, p, V.thrust.speed); go(a, "thrust"); settle(a);
        // The echo runs only where she leaves it ground to: never past where it stops short of her.
        const from = a.run.x0 + a.face * V.lowW / 2, to = a.run.x1 - a.face * (V.echo.stop + V.thrust.blade);
        if (a.phase === 2 && (to - from) * a.face >= V.thrust.speed) a.echo = { x0: from, x1: to, dir: a.face, speed: V.thrust.speed, age: 0 };
        game.cue("syrinx-thrust", { x: a.x });
      }
      break;
    case "thrust": {
      const nx = a.x + a.face * a.run.speed, done = (a.run.x1 - nx) * a.face <= 0;
      place(a, done ? a.run.x1 : nx, F, V.lowW, V.low);
      if (done) go(a, a.run.glass ? "knee" : "skid");
      if (a.state === "knee") settle(a);
      break;
    }
    case "skid": if (a.timer >= punishOf(a, V.thrust.punish)) stand(a); break;
    case "vaultTell":
      if (a.timer >= V.vault.tell) { if (a.arc.x1 !== a.x) a.face = Math.sign(a.arc.x1 - a.x); go(a, "vault"); game.cue("syrinx-vault", { x: a.x }); }
      break;
    case "vault": {
      const at = arcAt(a.arc, Math.min(1, a.timer / V.vault.flight));
      place(a, at.x, at.feet, V.w, 48);
      if (a.timer >= V.vault.flight) { go(a, "land"); game.camera.landing = Math.max(game.camera.landing, 3); game.cue("syrinx-land", { x: a.x }); }
      break;
    }
    case "land":
      place(a, a.arc.x1, a.arc.f1, V.w, V.kneelH);
      if (a.timer > V.vault.live) {
        if (a.arc.ledge) { const west = a.arc.ledge[0] < 320; a.fall = { x0: a.x, x1: west ? a.arc.ledge[1] + 22 : a.arc.ledge[0] - 22 }; go(a, "drop"); }
        else { go(a, a.arc.glass ? "knee" : "stuck"); settle(a); }
      }
      break;
    case "drop": {
      // Off the ledge to the floor beside it, harmless, and there she is stuck.
      const k = Math.min(1, a.timer / V.vault.drop), slide = Math.min(1, k / 0.45), down = Math.max(0, (k - 0.45) / 0.55);   // clear of the lip first, then down
      place(a, a.fall.x0 + (a.fall.x1 - a.fall.x0) * slide, ARENA.ledgeFeet + (F - ARENA.ledgeFeet) * down * down, V.w, V.kneelH);
      if (k >= 1) { go(a, a.arc.glass ? "knee" : "stuck"); settle(a); pushOut(a, p); }
      break;
    }
    case "stuck": if (a.timer >= punishOf(a, V.vault.punish, true)) stand(a); break;
    case "bladesTell": if (a.timer >= V.blades.tell) { go(a, "blades"); game.cue("syrinx-blades", { x: a.x }); } break;
    case "blades": if (a.timer >= V.blades.active + punishOf(a, V.blades.punish)) go(a, "ready"); break;
    case "burst":
      // She crosses to the foot of the mirror as she raises the spear.
      if (a.timer < V.burst.strike - 8) { const d = 300 - a.x; if (Math.abs(d) > 5) { a.face = Math.sign(d); place(a, a.x + a.face * Math.min(6, Math.abs(d))); } }
      else if (a.timer === V.burst.strike - 8) a.face = 1;
      if (a.timer === V.burst.strike) {
        for (const r of a.reflections) { const f = r.frames ? frameOf(r) : r.first; a.shards.push({ x: f.x, y: f.feet - 8, born: game.tick }); }
        a.reflections = []; a.pogoAnchors = []; a.burstAt = game.tick; a.splitAt = game.tick;
        game.camera.landing = Math.max(game.camera.landing, 8); game.cue("syrinx-burst");
      }
      if (a.timer >= V.burst.ticks) { a.glassAt = game.tick - V.glass.every / 2; pushOut(a, p); a.face = Math.sign(p.x - a.x) || a.face; go(a, "ready"); }
      break;
    case "gone":
      if (a.timer >= V.glass.gone) { const g = ARENA.glass[a.mask]; place(a, g.x, g.feet); a.face = Math.sign(p.x - g.x) || 1; go(a, "shown"); game.cue("syrinx-mask", { x: g.x }); }
      break;
    case "shown":
      // From above, the arc is marked as soon as the mask shows.
      if (a.mask === "high" && a.timer === 8) a.arc = { ...arcTo(a.x, ARENA.glass.high.feet, p), glass: true };
      if (a.timer >= V.glass.shown) {
        if (a.mask === "high") { a.face = Math.sign(a.arc.x1 - a.x) || a.face; go(a, "vault"); game.cue("syrinx-vault", { x: a.x }); }
        else { a.face = a.mask === "west" ? 1 : -1; lunge(a, p, V.glass.speed, true); a.run.glass = true; go(a, "thrust"); settle(a); game.cue("syrinx-thrust", { x: a.x }); }
      }
      break;
    case "knee": if (a.timer >= V.glass.punish) stand(a); break;
    case "flinch": if (a.timer >= V.flinch.ticks) go(a, "ready"); break;
    case "kneel": if (a.timer >= S.kneel) { a.hits = []; a.staggerFrom = game.tick; stand(a); } break;
    case "rise": {
      const k = Math.min(1, a.timer / V.rise), h = Math.round(a.riseFrom + (V.h - a.riseFrom) * k);
      place(a, a.x, F, V.w, h);
      if (k >= 1) { pushOut(a, p); go(a, "ready"); a.timer = 6; }
      break;
    }
  }
  for (const h of syrinxHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.kind === "echo" ? h.shape.x + h.shape.w / 2 : a.x, false);
}

export function syrinxDefeated(a, game) {
  a.dying = Infinity; a.defeatedAt = game.tick; a.defeatAge = a.age;
  if (a.state === "gone") place(a, 320);
  // She falls where she is, comes down on one knee, and turns to whichever side has room for the last glass.
  const top = a.feet; go(a, "defeated"); a.echo = null; a.pogoAnchors = []; settle(a);
  if (a.x + a.face * 70 < ARENA.left || a.x + a.face * 70 > ARENA.right) a.face = -a.face;
  a.sinkFrom = top < F ? top : null; if (a.sinkFrom !== null) place(a, a.x, top, V.w, V.kneelH);
  // Over a ledge she slides off its lip first, never through the stone.
  const under = ARENA.ledges.find(([l, r]) => a.b.x < r && a.b.x + a.b.w > l);
  a.sinkTo = a.sinkFrom !== null && top <= ARENA.ledgeFeet + 1 && under ? (under[0] < 320 ? under[1] + V.w / 2 + 1 : under[0] - V.w / 2 - 1) : null;
  for (const r of a.reflections) { const f = r.frames ? frameOf(r) : r.first; a.shards.push({ x: f.x, y: f.feet - 8, born: game.tick }); }
  a.reflections = [];
  game.room.sealed = false;
  game.cue("syrinx-defeat");
}
// After the last blow: the fall to the floor, then the timer the end scene is drawn by.
export function syrinxFallen(a) {
  a.timer++;
  if (a.sinkFrom === null) return;
  if (a.sinkTo !== null) {
    const d = a.sinkTo - a.x; place(a, a.x + Math.sign(d) * Math.min(5, Math.abs(d)), a.sinkFrom, V.w, V.kneelH);
    if (Math.abs(d) <= 5) { a.sinkTo = null; a.timer = 0; }
    return;
  }
  const y = a.sinkFrom + 0.16 * a.timer * a.timer;
  if (y >= F) { a.sinkFrom = null; a.timer = 0; settle(a); } else place(a, a.x, y, V.w, V.kneelH);
}
export function syrinxSpend(a) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 999, sinkFrom: null, spent: true, cold: 1, phase: 2, burstAt: -Infinity, defeatedAt: -Infinity, defeatAge: -Infinity, reflections: [], pogoAnchors: [], echo: null });
  place(a, 320, F, V.w, V.kneelH);
}

// Her body hurts only while she is really there and on her feet or in flight.
// Her theme lifts from the blow that bursts the great mirror (audio.js, 4.8f).
export const syrinxLifted = a => a.phase === 2 && (a.state !== "burst" || a.timer >= V.burst.strike);
export const syrinxHarmless = a => ["dormant", "reveal", "slip", "rise", "drop", "gone", "shown", "burst", "defeated"].includes(a.state);
export const syrinxGuarded = a => ["dormant", "reveal", "gone", "shown", "burst"].includes(a.state);

export function syrinxInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, waited: 0, picks: 0, last: null, moves: [], staggers: 0, staggerFrom: -1,
    reflections: [], trail: [], shards: [], pogoAnchors: [], splitAt: -Infinity, splits: 0, breaks: 0, holdUntil: 0,
    flinchDue: false, flinchedAt: -Infinity, flinches: 0, arc: null, run: null, fall: null, echo: null, pace: 0, ridden: 0, slipDir: 0, sinkFrom: null, sinkTo: null,
    glassAt: -Infinity, glasses: 0, mask: null, lastGlass: null, burstAt: null, revealed: 0, seenHp: a.hp, riseFrom: V.h,
  });
  place(a, a.x);
}

export const SYRINX_LAST_LINE = "I did not miss. There was no man there to kill. Now there is only one of me, and I can rest.";
export const SYRINX_FRAME = { name: "Syrinx", title: "The Silver Shadow", line: SYRINX_LAST_LINE };
