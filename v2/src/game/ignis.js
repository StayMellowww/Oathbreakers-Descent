// Ignis, the Blind Pyre-Cantor (Milestone 4.9d; docs/design/IGNIS.md, approved 2026-12-19).
// She is blind and fights a sound. Blows, dashes and landings are loud, anywhere in the hall; walking,
// standing and hanging on a wall are not (the Wax Penitent's rule). Every move goes to the place she
// last heard, never to the Vessel. After 150 quiet ticks she sings a calling note, whose ring finds the
// Vessel. Two censer-bells hang in the hall: rung, one draws her next move and deafens her meanwhile.
// Phase one: the Heart Swing (the Censer Moth's lesson; jump it), the Long Light (a level beam; jump
// it, or vault her bent body) and Votive Hands (the Penitent's; walk out of the place). At half HP the
// great heart-censer opens: the Long Light comes back the other way, Votive Hands leave fire, and she
// keeps the Hush: every light goes out and she listens. Unbroken, she weeps on her knees.
//
// Blows land on her at any time, but staying beside her to trade them does not pay: after three heard close
// together at arm's length she cries out at her next pause and throws the Vessel back, harmlessly. A broken Hush
// draws the same cry before its two blows.
//
// She is an actor kind (actors.js) with a kinematic body on the Heart-Forge's floor. Times are ticks at
// 60 Hz, sizes V2 px.
import { hitsBox, rect } from "../engine/physics.js";
import { WEAPONS } from "./armory.js";
import { directedStrike } from "./weapons.js";

export const ARENA = {
  left: 32, right: 608, floor: 312,
  ledges: [{ x0: 32, x1: 88, feet: 232 }, { x0: 544, x1: 608, feet: 216 }],
  bells: [176, 464], bellFoot: 48, bellW: 16, bellH: 18,
};

export const V = {
  hp: 1260, w: 24, h: 66, low: 26, turn: 16, ready: 26, rise: 10, still: 20, bow: 8,
  foot: { speed: 0.8, near: 34 },
  swing: { tell: 30, active: 14, reach: 96, size: 14, punish: 34, max: 110 },
  light: { tell: 36, active: 12, under: 6, over: 12, hand: 8, back: 44, punish: 40 },
  hands: { tell: 34, active: 10, half: 28, tall: 24, punish: 50, max: 170, burn: 90, flame: 10, out: 12 },
  call: { quiet: 150, tell: 26, speed: 8, rest: 20 },
  bell: { deaf: 70, spent: 720 },
  hush: { tell: 40, listen: 120, start: 12, punish: 110, every: 1080, first: 300 },
  open: { ticks: 96, strike: 48 },
  cry: { cuts: 3, near: 44, fade: 120, ticks: 22, push: 14, clear: 120 },
  stagger: { hits: 5, window: 120, kneel: 70, every: 900 },
  reveal: { trigger: 150, candles: 30, ticks: 100 },
};

const F = ARENA.floor;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function go(a, state) { a.state = state; a.timer = 0; }
const punishOf = (a, n) => Math.round(n * (a.phase === 2 ? 0.8 : 1));
const BENT = new Set(["lightTell", "light", "cool", "burst", "stuck", "weep", "kneel", "defeated"]);

function place(a, x, h = V.h) {
  a.b.w = V.w; a.b.h = h;
  a.b.x = clamp(x, ARENA.left + V.w / 2, ARENA.right - V.w / 2) - V.w / 2;
  a.b.y = F - h; a.b.vx = a.b.vy = 0;
}
// Her height in this state: bent for the light and the hands, down on her knees, or standing.
const heightOf = a => (!BENT.has(a.state) ? V.h : a.state === "lightTell" ? Math.round(V.h + (V.low - V.h) * Math.min(1, a.timer / V.bow)) : V.low);
const settle = a => place(a, a.x, heightOf(a));

// ---- Sound -------------------------------------------------------------------------------------
const LOUD = new Set(["slash", "pogo", "technique", "art", "miracle", "dash"]);
export const ledgeAt = (x, feet) => ARENA.ledges.find(l => feet <= l.feet + 1 && x >= l.x0 - 4 && x <= l.x1 + 4) ?? null;
export const bellBox = x => rect(x - ARENA.bellW / 2, F - ARENA.bellFoot - ARENA.bellH, ARENA.bellW, ARENA.bellH);
// While a bell rings, and until the move it draws has begun, she hears nothing else.
export const deaf = (a, tick) => Boolean(a.lure) || tick - a.rungAt < V.bell.deaf;

function hear(a, x, feet, tick, from) {
  const ledge = ledgeAt(x, feet);
  a.heard = { x: clamp(x, ARENA.left + 4, ARENA.right - 4), feet: ledge ? ledge.feet : F, ledge, tick, from };
  a.fresh = true; a.quiet = 0;
}
// The Vessel's blade on a bell.
function rings(p, x) {
  const act = p.action;
  if (act?.kind !== "slash") return false;
  const [wind, live] = WEAPONS[act.id]?.frames ?? [4, 5], at = act.age - wind;
  if (at < 1 || at > live) return false;
  const cut = directedStrike(act.id, clamp(Math.round(at / live * 5), 1, 5), p.x, p.centerY, act.face, act.up);
  return Boolean(cut) && hitsBox(cut, bellBox(x));
}
// True on a tick she hears something.
function listen(a, game) {
  const p = game.player, tick = game.tick, act = p.action;
  const blow = act && act !== a.lastAct && LOUD.has(act.kind), landed = p.landedAt === p.tick;
  a.lastAct = act;
  a.quiet++;
  if (p.hp <= 0) return false;
  for (const b of a.bells) if (tick >= b.ready && rings(p, b.x)) {
    b.ready = tick + V.bell.spent; b.rungAt = a.rungAt = tick; a.rung++;
    hear(a, b.x, F, tick, "bell"); a.lure = true;
    game.cue("ignis-bell", { x: b.x });
    return true;
  }
  if (!(blow || landed) || deaf(a, tick)) return false;
  hear(a, p.x, p.feet, tick, blow ? act.kind : "landing");
  if (blow && act.kind !== "dash" && Math.abs(p.x - a.x) - V.w / 2 < V.cry.near) a.close.push(tick);
  return true;
}

// ---- Hazards -----------------------------------------------------------------------------------
// The censer on its way out, px past her front edge (its middle).
export const swingAt = a => V.swing.size / 2 + (V.swing.reach - V.swing.size) * Math.min(1, (a.timer - 1) / (V.swing.active - 1));
// Which way the beam runs now (0 while it is out). In phase two it comes back behind her.
export function beamDir(a) {
  if (a.state !== "light") return 0;
  if (a.timer >= 1 && a.timer <= V.light.active) return a.face;
  const t = a.timer - V.light.back;
  return a.twice && t >= 1 && t <= V.light.active ? a.face : 0;
}
const spanOf = h => { const l = h.ledge; return [Math.max(l ? l.x0 : ARENA.left, h.x - V.hands.half), Math.min(l ? l.x1 : ARENA.right, h.x + V.hands.half)]; };
export function ignisHazards(a) {
  const out = [];
  if (!a.alive) return out;
  if (a.state === "swing" && a.timer >= 1 && a.timer <= V.swing.active) {
    const x = a.x + a.face * (V.w / 2 + swingAt(a)), s = V.swing.size;
    out.push({ kind: "swing", shape: rect(x - s / 2, F - s, s, s) });
  }
  const d = beamDir(a);
  if (d) {
    const from = a.x + d * (V.w / 2 + V.light.hand), to = d > 0 ? ARENA.right : ARENA.left;
    if ((to - from) * d > 0) out.push({ kind: "light", shape: rect(Math.min(from, to), F - V.light.over, Math.abs(to - from), V.light.over - V.light.under) });
  }
  if (a.state === "burst" && a.timer >= 1 && a.timer <= V.hands.active) { const [l, r] = spanOf(a.aim); out.push({ kind: "burst", shape: rect(l, a.aim.feet - V.hands.tall, r - l, V.hands.tall) }); }
  for (const f of a.fires) if (f.left > V.hands.out) out.push({ kind: "fire", shape: rect(f.x0, f.feet - V.hands.flame, f.x1 - f.x0, V.hands.flame) });
  return out;
}
export const handsSpan = a => (a.aim ? spanOf(a.aim) : null);

// ---- Choosing ----------------------------------------------------------------------------------
// The fixed opener (Votive Hands, Heart Swing, the Long Light), then among those that reach the last
// sound, never the same move twice in a row while another fits.
const OPENER = ["hands", "swing", "light"];
const fitting = a => {
  const d = Math.abs(a.heard.x - a.x), up = Boolean(a.heard.ledge);
  return { hands: up || d <= V.hands.max, swing: !up && d <= V.swing.max, light: !up };
};
function choose(a, game) {
  const p = game.player;
  if (a.phase === 2 && !a.lure && !a.queue.length && p.b.grounded && game.tick - a.hushAt >= V.hush.every) return ignisStart(a, "hush", game);
  if (!a.fresh && !a.queue.length) {
    if (a.quiet >= V.call.quiet) ignisStart(a, "call", game);
    return;
  }
  // She turns to the sound before she answers it.
  if (Math.abs(a.heard.x - a.x) > 2 && Math.sign(a.heard.x - a.x) !== a.face) return ignisStart(a, "turn", game);
  if (a.queue.length) return ignisStart(a, a.queue.shift(), game);
  const fits = fitting(a);
  if (a.opener < 3) {
    const move = OPENER[a.opener];
    if (fits[move] || ++a.waited >= 100) { a.opener++; a.waited = 0; if (fits[move]) ignisStart(a, move, game); }
    return;
  }
  // The one she has left longest; every third time the one after it, so the order never settles.
  const since = m => a.moves.findLastIndex(q => q.move === m), bag = OPENER.filter(m => fits[m]).sort((m, n) => since(m) - since(n));
  const fresh = bag.filter(m => m !== a.last), from = fresh.length ? fresh : bag;
  ignisStart(a, from[a.picks++ % 3 === 2 ? Math.min(1, from.length - 1) : 0], game);
}

export function ignisStart(a, move, game) {
  a.moves.push({ move, tick: game.tick, phase: a.phase });
  if (move === "turn") return go(a, "turn");
  if (move === "call") { go(a, "callTell"); game.cue("ignis-call-tell", { x: a.x }); return; }
  if (move === "hush") { go(a, "hushTell"); a.fires = []; a.hushAt = game.tick; a.hushes++; game.cue("ignis-hush", { x: a.x }); return; }
  a.last = move; a.aim = { ...a.heard }; a.lure = a.lure && a.queue.length > 0;   // a bell in the Hush draws both blows
  if (!a.queue.length) a.fresh = false;
  if (Math.abs(a.aim.x - a.x) > 2) a.face = Math.sign(a.aim.x - a.x);
  go(a, `${move}Tell`);
  game.cue(`ignis-${move}-tell`, { x: a.x });
}

// Her outcry: heard three times at arm's length, or in the Hush, she throws the Vessel back.
function cry(a, game) { a.cryTo = Math.sign(game.player.x - a.x) || a.face; a.cries++; go(a, "cry"); settle(a); game.cue("ignis-cry", { x: a.x }); }
// Up from her knees or from bent: over ten ticks, harmless, and a Vessel left inside her is set outside.
function stand(a) { a.riseFrom = a.b.h; go(a, "rise"); }
function pushOut(a, p) {
  if (!(p.b.x < a.b.x + a.b.w && p.b.x + p.b.w > a.b.x && p.b.y < a.b.y + a.b.h && p.b.y + p.b.h > a.b.y)) return;
  const out = s => (s > 0 ? a.b.x + a.b.w + 12 : a.b.x - p.b.w - 12), open = s => out(s) >= ARENA.left && out(s) + p.b.w <= ARENA.right;
  let side = Math.sign(p.x - a.x) || -a.face;
  if (!open(side)) side = -side;
  p.b.x = out(side); p.b.vx = 0;
}

// ---- Thinking ----------------------------------------------------------------------------------
// States a stagger never breaks into.
const RESTS = new Set(["dormant", "reveal", "open", "rise", "cry", "kneel", "weep", "hushTell", "hush", "start", "light", "burst", "swing"]);

export function ignisThink(a, game) {
  const p = game.player, S = V.stagger;
  a.timer++;
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  const heard = a.revealed ? listen(a, game) : false;
  a.fires = a.fires.filter(f => --f.left > 0);
  // The calling note's ring goes on out, whatever she does next; where it meets the Vessel she hears it.
  if (a.note) {
    a.note.r += V.call.speed;
    const d = Math.abs(p.x - a.note.x);
    if (d <= a.note.r) { if (!deaf(a, game.tick) && p.hp > 0) { hear(a, p.x, p.feet, game.tick, "note"); game.cue("ignis-found", { x: p.x }); } a.note = null; }
    else if (a.note.r > 640) a.note = null;
  }
  // Half HP: once she is on her feet and between moves, she sings the great heart open.
  if (a.phase === 1 && a.hp <= a.maxHp / 2 && a.revealed && ["ready", "turn"].includes(a.state)) { a.phase = 2; a.queue = []; go(a, "open"); settle(a); game.cue("ignis-open-tell"); }
  if (a.revealed && !RESTS.has(a.state) && game.tick - a.staggeredAt >= S.every && a.hits.filter(t => t > a.staggerFrom && game.tick - t < S.window).length >= S.hits) {
    a.hits = []; a.staggers++; a.staggeredAt = game.tick; a.queue = []; a.lure = false; go(a, "kneel"); settle(a); game.cue("ignis-stagger", { x: a.x });
  }
  switch (a.state) {
    case "dormant":
      if (p.x > V.reveal.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("ignis-seal"); }
      break;
    case "reveal":
      if (a.timer === V.reveal.candles) a.face = Math.sign(p.x - a.x) || -1;
      if (a.timer >= V.reveal.ticks) { pushOut(a, p); a.revealed = game.tick; hear(a, p.x, p.feet, game.tick, "door"); game.cue("boss-start", { boss: "ignis" }); go(a, "ready"); }
      break;
    case "cry": {
      // She throws the Vessel back, harmlessly, and gives ground herself for what a wall won't let it go.
      if (a.timer <= V.cry.push) {
        a.fires = [];
        const side = a.cryTo, gap = (p.x - a.x) * side, left = V.cry.push - a.timer + 1, want = Math.max(0, V.cry.clear - gap) / left;
        const x0 = p.b.x; if (want > 0) game.room.map.move(p.b, side * want, 0);
        const short = want - Math.abs(p.b.x - x0);
        if (short > 0.01) place(a, a.x - side * short);
      }
      if (a.timer >= V.cry.ticks) { a.close = []; a.face = a.cryTo; if (!a.lure) hear(a, p.x, p.feet, game.tick, "cry"); go(a, "ready"); a.timer = V.ready; }
      break;
    }
    case "ready": {
      if (a.close.filter(t => game.tick - t < V.cry.fade).length >= V.cry.cuts && !a.lure && !a.queue.length && Math.abs(p.x - a.x) < V.cry.clear) { cry(a, game); break; }
      // She walks toward the last sound, and stops short of it to listen.
      const dx = a.heard ? a.heard.x - a.x : 0;
      a.pace = 0;
      if (a.still > 0) a.still--;
      else if (Math.sign(dx) === a.face && Math.abs(dx) - V.w / 2 > V.foot.near) { const nx = clamp(a.x + a.face * V.foot.speed, ARENA.left + 20, ARENA.right - 20); if (nx !== a.x) { a.pace = a.face; place(a, nx); } }
      if (a.timer >= punishOf(a, V.ready)) choose(a, game);
      break;
    }
    case "turn":
      if (a.timer === V.turn / 2) a.face = -a.face;
      if (a.timer >= V.turn) { go(a, "ready"); a.timer = V.ready; }
      break;
    case "swingTell": if (a.timer >= V.swing.tell) { go(a, "swing"); game.cue("ignis-swing", { x: a.x }); } break;
    case "swing": if (a.timer > V.swing.active) go(a, "dragged"); break;
    case "dragged": if (a.timer >= punishOf(a, V.swing.punish)) go(a, "ready"); break;
    case "lightTell":
      settle(a);
      if (a.timer >= V.light.tell) { a.twice = a.phase === 2; go(a, "light"); game.cue("ignis-light", { x: a.x }); }
      break;
    case "light":
      if (a.twice && a.timer === V.light.active + 10) a.face = -a.face;
      if (a.twice && a.timer === V.light.back) game.cue("ignis-light", { x: a.x });
      if (a.timer > (a.twice ? V.light.back : 0) + V.light.active) go(a, "cool");
      break;
    case "cool": if (a.timer >= punishOf(a, V.light.punish)) stand(a); break;
    case "handsTell":
      if (a.timer >= V.hands.tell) { go(a, "burst"); settle(a); game.camera.landing = Math.max(game.camera.landing, 3); game.cue("ignis-hands", { x: a.aim.x }); }
      break;
    case "burst":
      if (a.timer > V.hands.active) {
        if (a.phase === 2) { const [x0, x1] = spanOf(a.aim); a.fires.push({ x0, x1, feet: a.aim.feet, left: V.hands.burn }); }
        go(a, "stuck");
      }
      break;
    case "stuck": if (a.timer >= punishOf(a, V.hands.punish)) stand(a); break;
    case "callTell":
      if (a.fresh) { go(a, "ready"); break; }          // a sound is all she was asking for
      if (a.timer >= V.call.tell) { a.note = { x: a.x, r: 0 }; a.quiet = 0; a.calls++; go(a, "called"); game.cue("ignis-call", { x: a.x }); }
      break;
    case "called": if (a.timer >= V.call.rest) go(a, "ready"); break;
    case "open":
      if (a.timer === V.open.strike) { a.openAt = game.tick; game.camera.landing = Math.max(game.camera.landing, 6); game.cue("ignis-open"); }
      if (a.timer >= V.open.ticks) { a.hushAt = game.tick - V.hush.every + V.hush.first; pushOut(a, p); a.still = V.still; a.close = []; go(a, "ready"); }
      break;
    case "hushTell":
      // What sounds before the dark is whole is not counted.
      a.fresh = false; a.lure = false; a.note = null;
      if (a.timer >= V.hush.tell) go(a, "hush");
      break;
    case "hush":
      if (heard) { a.broken++; go(a, "start"); game.cue("ignis-start", { x: a.heard.x }); break; }
      if (a.timer >= V.hush.listen) { a.kept++; a.quiet = 0; go(a, "weep"); settle(a); game.cue("ignis-weep", { x: a.x }); }
      break;
    case "start":
      // Her head snaps round. A bell struck by the same blow rings inside this, and draws her instead.
      if (a.timer >= V.hush.start) { a.queue = ["light", "hands"]; cry(a, game); }
      break;
    case "weep": if (a.timer >= V.hush.punish) { a.hits = []; a.staggerFrom = game.tick; stand(a); } break;
    case "kneel": if (a.timer >= S.kneel) { a.hits = []; a.staggerFrom = game.tick; stand(a); } break;
    case "rise": {
      const k = Math.min(1, a.timer / V.rise);
      place(a, a.x, Math.round(a.riseFrom + (V.h - a.riseFrom) * k));
      if (k >= 1) { pushOut(a, p); a.still = V.still; go(a, "ready"); a.timer = 6; }
      break;
    }
  }
  for (const h of ignisHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.kind === "burst" || h.kind === "fire" ? h.shape.x + h.shape.w / 2 : a.x, false);
}

export function ignisDefeated(a, game) {
  a.dying = Infinity; a.defeatedAt = game.tick; a.defeatAge = a.age;
  go(a, "defeated"); a.fires = []; a.note = null; a.lure = false; a.queue = []; settle(a);
  // She turns to whichever side has room for the last wick.
  if (a.x + a.face * 40 < ARENA.left || a.x + a.face * 40 > ARENA.right) a.face = -a.face;
  game.room.sealed = false;
  game.cue("ignis-defeat");
}
export const ignisFallen = a => { a.timer++; };
export function ignisSpend(a) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 999, spent: true, cold: 1, phase: 2, openAt: -Infinity, defeatedAt: -Infinity, defeatAge: -Infinity, fires: [], note: null });
  place(a, 320, V.low);
}

// Her body hurts only while she is fighting on her feet or bent to a move; never as she rises or sings.
export const ignisHarmless = a => ["dormant", "reveal", "open", "rise", "cry", "defeated"].includes(a.state);
// She can be struck in every move and tell; not before the fight or as the heart opens.
export const ignisGuarded = a => ["dormant", "reveal", "open"].includes(a.state);
// As the Hush falls and breaks a blow is turned, with the ring a shield gives.
export const ignisShielded = a => ["hushTell", "start"].includes(a.state);
// Her candle crown turns a pogo, as the Penitent's hood does.
export const ignisHelmed = a => a.alive;
// How dark the Hush has made the hall, 0 to 1.
export const hushed = a => (!a.alive ? 0 : a.state === "hushTell" ? Math.min(1, a.timer / 24) : a.state === "hush" || a.state === "start" ? 1 : a.state === "weep" ? Math.max(0.35, 1 - a.timer / 30) : 0);
// Her theme lifts from the tick the great heart opens (audio.js, 4.9f).
export const ignisLifted = a => a.phase === 2 && (a.state !== "open" || a.timer >= V.open.strike);
// It is silent for the whole of a Hush: until she cries out (broken) or rises from her weeping (kept).
const DARK = new Set(["hushTell", "hush", "start", "weep"]);
export const ignisTheme = a => (DARK.has(a.state) ? ":hush" : ignisLifted(a) ? ":lift" : "");

export function ignisInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, waited: 0, picks: 0, last: null, moves: [], staggers: 0, staggerFrom: -1,
    heard: null, fresh: false, quiet: 0, lastAct: null, note: null, calls: 0, aim: null, queue: [], fires: [], twice: false,
    bells: ARENA.bells.map(x => ({ x, ready: -Infinity, rungAt: -Infinity })), rungAt: -Infinity, rung: 0, lure: false,
    close: [], staggeredAt: -Infinity, cries: 0, cryTo: 1, still: 0, hushAt: -Infinity, hushes: 0, kept: 0, broken: 0, openAt: null, revealed: 0, pace: 0, riseFrom: V.h,
  });
  place(a, a.x);
}

export const IGNIS_LAST_LINE = "I heard what he was, and I put out my eyes so I would never see it. I can't hear him any more. It is quiet. Thank you.";
export const IGNIS_FRAME = { name: "Ignis", title: "The Blind Pyre-Cantor", line: IGNIS_LAST_LINE };
