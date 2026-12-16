// Midas-Vane, the Blood-Auditor (Milestone 4.6d; docs/design/MIDAS.md, approved 2026-12-16).
// Greed punishes greed: every blow the Vessel lands knocks a coin from his placket. Loose coins lie
// harmless until his Collection calls them back along the floor (jump each one that passes, stand
// on a ledge, or step to his side of them), and after it he kneels to count them: 30 ticks and 4
// more a coin. Besides it: the Ledger Slam (close; step back out of it), the Weighing (a scale pan along
// the floor and back; jump it twice), the Audit (a mark at the Vessel's feet, then a glide onto it
// with his hem high enough to run under) and the Back Tally (behind him). At half HP the placket
// bursts (Insolvent): recoveries shorten by a third (not the count), each blow knocks two coins,
// the Audit comes twice, and Dividend pours coin down the chamber's three light shafts.
//
// He is an actor kind (actors.js) with a kinematic body on the Hoard Chamber's flat floor, between
// the coin mounds. Times are ticks at 60 Hz, sizes V2 px.
import { hitsBox, rect } from "../engine/physics.js";

export const ARENA = {
  left: 32, right: 608, floor: 312,
  // The flat floor between the two coin mounds (he walks here; coins come to rest here).
  walk: [144, 496],
  ledges: [[32, 96], [544, 608]], ledgeFeet: 248,
  shafts: [213, 300, 428], // the three light shafts from the vault's cracks
  ceiling: 16,
};

export const V = {
  hp: 800, w: 36, h: 72, turn: 16, walk: 0.6, ready: 30,
  slam: { tell: 32, lurch: 10, lurchTicks: 4, reach: 56, height: 30, active: 6, punish: 44, near: 70 },
  weigh: { tell: 30, speed: 8, reach: 120, pan: 20, height: 12, hold: 2, punish: 30, min: 60, max: 220 },
  audit: { tell: 36, retell: 24, mark: 40, rise: 8, hem: 40, glide: 24, drop: 4, stampW: 48, stampH: 40, stampTicks: 6, punish: 48, kneelH: 40 },
  collect: { tell: 36, speed: 4.5, coin: 8, height: 10, base: 30, per: 4, most: 78, kneelH: 34, always: 6, least: 2 },
  tally: { tell: 18, reach: 40, height: 36, active: 6, punish: 24 },
  dividend: { tell: 42, pour: 40, width: 20, punish: 30, coins: 2 },
  coins: { cap: 12, capTwo: 16, flight: 24, near: 30, far: 74, shaftClear: 14, reveal: 4, burst: 8 },
  stagger: { hits: 5, window: 120, kneel: 70 },
  burst: 60, rise: 12,
  reveal: { trigger: 160, turn: 40, spill: 60, glare: 90 },
};

const quick = (a, n) => (a.phase === 2 ? Math.round((n * 2) / 3) : n);
const half = V.w / 2;
const front = a => a.x + a.face * half;
const back = a => a.x - a.face * half;
const [WALK0, WALK1] = ARENA.walk;
const clampWalk = x => Math.max(WALK0 + half, Math.min(WALK1 - half, x));

function go(a, state) { a.state = state; a.timer = 0; }

// Up from a kneel (the count, the stamp, the stagger): never in one tick. He rises over 12 ticks,
// his box growing as he does, and his body is harmless while he rises (midasHarmless); a Vessel
// still inside him once he stands is pushed out to the nearer side, unhurt.
function stand(a) { a.riseFrom = a.b.h; go(a, "rise"); }
const KNEELS = ["count", "stamped", "kneel", "rise"];

// Place the kinematic body: centre x, feet, height.
function place(a, x, feet = a.feet, h = a.b.h) {
  a.b.w = V.w; a.b.h = h;
  a.b.x = Math.max(ARENA.left, Math.min(ARENA.right - V.w, x - half));
  a.b.y = feet - h;
  a.b.vx = a.b.vy = 0;
}

// ---- Coins ------------------------------------------------------------------------------------
// A loose coin: where it lies (x), where it flew from (x0, rise0) and its flight age. It is
// harmless lying and flying; only the Collection's slide hurts.
const cap = a => (a.phase === 2 ? V.coins.capTwo : V.coins.cap);

// Where a coin knocked loose comes to rest: away from the Vessel, on the flat floor, clear of the
// light shafts' patches and never inside the Vessel's box.
function restAt(x, game) {
  const p = game.player;
  x = Math.max(WALK0 + 6, Math.min(WALK1 - 6, x));
  for (const s of ARENA.shafts) if (Math.abs(x - s) < V.coins.shaftClear) x = s + (x < s ? -1 : 1) * V.coins.shaftClear;
  const lo = WALK0 + 6, hi = WALK1 - 6, clear = p.b.w / 2 + 6;
  const fine = v => v >= lo && v <= hi && Math.abs(v - p.x) >= clear && ARENA.shafts.every(s => Math.abs(v - s) >= V.coins.shaftClear);
  if (fine(x)) return x;
  // The nearest spot that keeps every rule, searching outward from where it fell.
  for (let d = 1; d < 400; d++) for (const v of [x - d, x + d]) if (fine(v)) return v;
  return x;
}

function spill(a, game, n, from = a.x, rise0 = 40, spread = null) {
  let made = 0;
  for (let i = 0; i < n && a.coins.length < cap(a); i++) {
    const away = spread ? spread[i % spread.length] : Math.sign(a.x - game.player.x) || a.face;
    const k = a.spilled++, dist = V.coins.near + ((k * 37) % (V.coins.far - V.coins.near));
    a.coins.push({ x: restAt(from + away * dist, game), x0: from, rise0, t: 0, id: k });
    made++;
  }
  if (made) game.cue("midas-coin", { count: made });
  return made;
}

// The shapes that hurt this tick (besides his body, which the actor base handles).
export function midasHazards(a) {
  const out = [], F = ARENA.floor;
  if (a.state === "slam" && a.timer > V.slam.lurchTicks && a.timer <= V.slam.lurchTicks + V.slam.active) {
    const e = front(a);
    out.push({ kind: "slam", shape: rect(a.face > 0 ? e : e - V.slam.reach, F - V.slam.height, V.slam.reach, V.slam.height), blockable: true });
  }
  if (a.pan) {
    const e = front(a) + a.face * a.pan.d;
    out.push({ kind: "pan", shape: rect(e - V.weigh.pan / 2, F - V.weigh.height, V.weigh.pan, V.weigh.height), blockable: true });
  }
  if (a.stamp && a.stamp.t < V.audit.stampTicks) out.push({ kind: "stamp", shape: rect(a.stamp.x - V.audit.stampW / 2, F - V.audit.stampH, V.audit.stampW, V.audit.stampH), blockable: true });
  if (a.state === "collect") for (const c of a.coins) out.push({ kind: "coin", shape: rect(c.x - V.collect.coin / 2, F - V.collect.height, V.collect.coin, V.collect.height), blockable: false });
  if (a.state === "tally" && a.timer <= V.tally.active) {
    const e = back(a);
    out.push({ kind: "tally", shape: rect(a.face > 0 ? e - V.tally.reach : e, F - V.tally.height, V.tally.reach, V.tally.height), blockable: true });
  }
  if (a.state === "dividend") for (const s of ARENA.shafts) out.push({ kind: "pour", shape: rect(s - V.dividend.width / 2, ARENA.ceiling, V.dividend.width, F - ARENA.ceiling), blockable: false });
  return out;
}

function stepEffects(a) {
  for (const c of a.coins) c.t++;
  if (a.stamp) { a.stamp.t++; if (a.stamp.t >= V.audit.stampTicks) a.stamp = null; }
}

// ---- Choosing ------------------------------------------------------------------------------------
// The fixed opener (Audit, Ledger Slam, Collection), then by distance and side, never the same move
// twice in a row; six or more loose coins always bring the Collection, and fewer than two never do.
function choose(a, game) {
  const p = game.player, dx = p.x - a.x, gap = Math.abs(dx) - half, ahead = Math.sign(dx) === a.face;
  const loose = a.coins.length;
  if (!ahead && a.opener >= 3) return start(a, gap <= V.tally.reach && a.last !== "tally" ? "tally" : "turn", game);
  if (a.opener < 3) {
    const move = ["audit", "slam", "collect"][a.opener++];
    if (move === "slam" && !ahead) { a.opener--; return start(a, "turn", game); }
    return start(a, move, game);
  }
  if (loose >= V.collect.always && a.last !== "collect") return start(a, "collect", game);
  const two = a.phase === 2, can = loose >= V.collect.least;
  const div = two && !a.dividendSince ? ["dividend"] : [];
  const bands = gap < V.slam.near ? ["slam", "audit", ...(can ? ["collect"] : []), ...div]
    : gap <= V.weigh.max ? ["weigh", "audit", ...(can ? ["collect"] : []), ...div]
    : ["audit", ...(can ? ["collect"] : []), ...div];
  const k = a.picks++ % bands.length;
  const order = [...bands.slice(k), ...bands.slice(0, k)].filter(m => m !== a.last);
  start(a, order[0] ?? bands[0], game);
}

function start(a, move, game) {
  if (move !== "turn") a.last = move;
  a.moves.push({ move, tick: game.tick, phase: a.phase });
  switch (move) {
    case "turn": go(a, "turn"); break;
    case "slam": go(a, "slamTell"); game.cue("midas-slam-tell"); break;
    case "weigh": go(a, "weighTell"); game.cue("midas-weigh-tell"); break;
    case "audit": a.audits = a.phase === 2 ? 2 : 1; auditTell(a, game, V.audit.tell); break;
    case "collect": go(a, "collectTell"); a.counted = 0; game.cue("midas-collect-tell", { coins: a.coins.length }); break;
    case "tally": go(a, "tallyTell"); game.cue("midas-tally-tell"); break;
    case "dividend": go(a, "dividendTell"); a.dividendSince = true; game.cue("midas-dividend-tell"); break;
  }
}

function auditTell(a, game, tell) {
  go(a, "auditTell");
  a.tell = tell;
  a.mark = clampWalk(game.player.x);
  a.face = Math.sign(a.mark - a.x) || a.face;
  game.cue("midas-audit-tell", { x: a.mark });
}

// ---- Thinking --------------------------------------------------------------------------------------
export function midasThink(a, game) {
  const p = game.player, R = V.reveal;
  a.timer++;
  a.b.vx = 0;
  stepEffects(a);
  // Every blow landed knocks coins from the placket (two each in phase two).
  if (a.hp < a.seenHp) {
    if (a.revealed && a.state !== "burst") spill(a, game, a.phase === 2 ? 2 : 1, a.x, 44);
    a.seenHp = a.hp;
  }
  const airborne = ["auditRise", "glide", "auditDrop"].includes(a.state);
  // Insolvent at half HP: the placket bursts, interrupting anything but the glide.
  // (A kneel finishes first: he bursts once he is up, never under a Vessel pogoing on him.)
  if (a.phase === 1 && a.hp <= a.maxHp / 2 && !airborne && !KNEELS.includes(a.state) && a.revealed) {
    a.phase = 2; a.pan = null; a.stamp = null; place(a, a.x, ARENA.floor, V.h);
    go(a, "burst"); a.burstAt = game.tick; game.cue("midas-burst");
    spill(a, game, V.coins.burst, a.x, 44, [-1, 1]);
  }
  // Stagger: five hits inside two seconds.
  if (a.revealed && !airborne && !["kneel", "burst", "count", "collect", "rise"].includes(a.state)
      && a.hits.filter(t => t > a.staggerFrom && game.tick - t < V.stagger.window).length >= V.stagger.hits) {
    a.hits = []; a.pan = null; place(a, a.x, ARENA.floor, V.audit.kneelH);
    go(a, "kneel"); a.staggers++; game.cue("midas-stagger");
  }
  switch (a.state) {
    case "dormant":
      // Facing the hanging scale with his back to the door, weighing.
      if (p.x > R.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("boss-seal"); }
      break;
    case "reveal":
      if (a.timer === R.turn) a.face = Math.sign(p.x - a.x) || -1;
      if (a.timer === R.spill) spill(a, game, V.coins.reveal, a.x, 44, [-1, 1, -1, 1]);
      if (a.timer >= R.glare) { a.revealed = game.tick; game.cue("boss-start", { boss: "midas" }); go(a, "ready"); a.timer = V.ready; }
      break;
    case "ready":
      if (Math.sign(p.x - a.x) === a.face && Math.abs(p.x - a.x) - half > V.slam.near) place(a, clampWalk(a.x + a.face * V.walk));
      if (a.timer >= quick(a, V.ready)) choose(a, game);
      break;
    case "turn":
      if (a.timer === V.turn / 2) a.face = -a.face;
      if (a.timer >= V.turn) { go(a, "ready"); a.timer = quick(a, V.ready); }
      break;
    case "slamTell":
      if (a.timer >= V.slam.tell) { go(a, "slam"); a.x0 = a.x; game.cue("midas-slam"); }
      break;
    case "slam":
      if (a.timer <= V.slam.lurchTicks) place(a, clampWalk(a.x0 + a.face * V.slam.lurch * a.timer / V.slam.lurchTicks));
      if (a.timer === V.slam.lurchTicks + 1) game.camera.landing = Math.max(game.camera.landing, 3);
      if (a.timer > V.slam.lurchTicks + V.slam.active) go(a, "stuck");
      break;
    case "stuck":
      if (a.timer >= quick(a, V.slam.punish)) go(a, "ready");
      break;
    case "weighTell":
      if (a.timer >= V.weigh.tell) {
        const e = front(a), room = a.face > 0 ? ARENA.right - e : e - ARENA.left;
        a.pan = { d: 0, dir: 1, max: Math.min(V.weigh.reach, room - V.weigh.pan / 2), hold: 0 };
        go(a, "weigh"); game.cue("midas-weigh");
      }
      break;
    case "weigh": {
      const s = a.pan;
      if (s.dir > 0) { s.d = Math.min(s.max, s.d + V.weigh.speed); if (s.d >= s.max) { s.dir = 0; } }
      else if (s.dir === 0) { if (++s.hold > V.weigh.hold) s.dir = -1; }
      else { s.d -= V.weigh.speed; if (s.d <= 0) { a.pan = null; go(a, "settle"); } }
      break;
    }
    case "settle":
      if (a.timer >= quick(a, V.weigh.punish)) go(a, "ready");
      break;
    case "auditTell":
      if (a.timer >= a.tell) { a.x0 = a.x; go(a, "auditRise"); game.cue("midas-rise"); }
      break;
    case "auditRise":
      place(a, a.x, ARENA.floor - V.audit.hem * a.timer / V.audit.rise, V.h);
      if (a.timer >= V.audit.rise) go(a, "glide");
      break;
    case "glide": {
      const t = a.timer / V.audit.glide;
      place(a, a.x0 + (a.mark - a.x0) * t, ARENA.floor - V.audit.hem, V.h);
      if (a.timer >= V.audit.glide) go(a, "auditDrop");
      break;
    }
    case "auditDrop":
      place(a, a.mark, ARENA.floor - V.audit.hem * (1 - a.timer / V.audit.drop), V.h);
      if (a.timer >= V.audit.drop) {
        place(a, a.mark, ARENA.floor, V.audit.kneelH);
        a.stamp = { x: a.mark, t: 0 };
        game.camera.landing = Math.max(game.camera.landing, 4);
        game.cue("midas-stamp", { x: a.mark });
        a.audits--;
        if (a.audits > 0) { place(a, a.mark, ARENA.floor, V.h); auditTell(a, game, V.audit.retell); }
        else go(a, "stamped");
      }
      break;
    case "stamped":
      // On one knee over the stamp. The phase-two double Audit keeps the long punish.
      if (a.timer >= (a.phase === 2 ? V.audit.punish : quick(a, V.audit.punish))) stand(a);
      break;
    case "collectTell":
      if (a.timer >= V.collect.tell) { go(a, "collect"); game.cue("midas-collect", { coins: a.coins.length }); }
      break;
    case "collect":
      for (const c of a.coins) { const d = a.x - c.x; c.x += Math.sign(d) * Math.min(Math.abs(d), V.collect.speed); }
      for (const c of a.coins) if (Math.abs(c.x - a.x) < 4) { a.counted++; c.gone = true; }
      a.coins = a.coins.filter(c => !c.gone);
      if (!a.coins.length) {
        a.dividendSince = false;
        a.countFor = Math.min(V.collect.most, V.collect.base + V.collect.per * a.counted);
        place(a, a.x, ARENA.floor, V.collect.kneelH);
        go(a, "count"); game.cue("midas-count", { coins: a.counted });
      }
      break;
    case "count":
      // On his knees counting: not shortened in phase two (the gimmick's payoff).
      if (a.timer >= a.countFor) stand(a);
      break;
    case "tallyTell":
      if (a.timer >= V.tally.tell) { go(a, "tally"); game.cue("midas-tally"); }
      break;
    case "tally":
      if (a.timer > V.tally.active + quick(a, V.tally.punish)) go(a, "ready");
      break;
    case "dividendTell":
      if (a.timer >= V.dividend.tell) { go(a, "dividend"); game.cue("midas-dividend"); }
      break;
    case "dividend":
      if (a.timer >= V.dividend.pour) {
        // Each shaft's coin rolls off its lit patch and comes to rest beside it.
        for (const s of ARENA.shafts) spill(a, game, V.dividend.coins, s, 160, [-1, 1]);
        go(a, "drained");
      }
      break;
    case "drained":
      if (a.timer >= quick(a, V.dividend.punish)) go(a, "ready");
      break;
    case "burst":
      if (a.timer >= V.burst) go(a, "ready");
      break;
    case "kneel":
      if (a.timer >= V.stagger.kneel) { a.hits = []; a.staggerFrom = game.tick; stand(a); }
      break;
    case "rise": {
      const h = Math.round(a.riseFrom + (V.h - a.riseFrom) * Math.min(1, a.timer / V.rise));
      place(a, a.x, ARENA.floor, h);
      if (a.timer >= V.rise) {
        if (p.b.x < a.b.x + a.b.w && p.b.x + p.b.w > a.b.x && p.b.y < a.b.y + a.b.h && p.b.y + p.b.h > a.b.y) {
          // To the nearer side if that stays on the open walk, else the other: never into a mound.
          // Only the body's x moves; its grounding, facing and buffers are left as they are.
          const out = s => s > 0 ? a.b.x + a.b.w + 1 : a.b.x - p.b.w - 1;
          const open = s => out(s) >= WALK0 && out(s) + p.b.w <= WALK1;
          let side = Math.sign(p.x - a.x) || -a.face;
          if (!open(side)) side = -side;
          p.b.x = out(side); p.b.vx = 0;
        }
        go(a, "ready");
      }
      break;
    }
  }
  for (const h of midasHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.shape.x + h.shape.w / 2, h.blockable);
}

// For the capture stages and checks: begin a move now, as choose() would.
export const midasStart = start;

export function midasDefeated(a, game) {
  a.dying = Infinity; // he stays, kneeling among his coins
  a.state = "defeated"; a.timer = 0; a.defeatedAt = game.tick; a.defeatAge = a.age;
  a.pan = null; a.stamp = null;
  place(a, a.x, ARENA.floor, V.collect.kneelH);
  game.room.sealed = false;
  game.cue("boss-defeated", { boss: "midas" });
}

// A Keeper already fallen: kneeling where the fight left him, the ledger closed. Out of the fight.
export function midasSpend(a) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 0, spent: true, cold: 1, defeatedAt: -Infinity, defeatAge: -Infinity, coins: [] });
  place(a, a.x, ARENA.floor, V.collect.kneelH);
}

export const midasHarmless = a => a.state === "rise";

// Out of reach before the reveal and through the burst.
export function midasGuarded(a) { return ["dormant", "reveal", "burst"].includes(a.state); }

export function midasInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, picks: 0, last: null, moves: [], staggers: 0,
    coins: [], spilled: 0, counted: 0, countFor: 0, pan: null, stamp: null, mark: null, audits: 0,
    dividendSince: false, revealed: 0, x0: a.x, tell: 0, staggerFrom: -1, seenHp: a.hp,
  });
}

export const MIDAS_LAST_LINE = "I kept counting because the names in that ledger deserved one honest reader. Now they have one.";
export const MIDAS_FRAME = { name: "Midas-Vane", title: "The Blood-Auditor", line: MIDAS_LAST_LINE };
