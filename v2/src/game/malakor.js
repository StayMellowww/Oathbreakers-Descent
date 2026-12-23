// Malakor, the Iron Executioner (Milestone 3.6; docs/design/BOSSES.md §5). A heavy, rhythmic
// brawler, slow to turn: the Chain-Sweep (jump it, then hop the return), the Anvil Slam (run
// clear of the marked landing or under the arc, then jump the shockwave), the Brand Charge
// (pogo off his back or climb the wall; the wall stun is the best opening) and the Back-Hack
// (his one answer to standing behind him). At half HP he Overheats: recoveries shorten by a
// third, the sweep comes back the other way, every slam and wall stun shakes molten drops from
// the ceiling chains, the anvil-altar breaks on his first slam, and the Brand Leap joins.
// Five hits within two seconds make him kneel. At zero he kneels for the axe.
//
// He is an actor kind (actors.js) with a kinematic body: he walks the flat bridge between the
// winch walls and is never pushed. Times are ticks at 60 Hz, sizes V2 px.
import { tearingFrame } from "./tearing.js";
import { hitsBox, rect } from "../engine/physics.js";

export const ARENA = {
  left: 32, right: 608, floor: 296,
  chains: [[150, 110], [240, 70], [400, 90], [490, 120]], // x and the bottom of each ceiling chain (its hook)
  anvil: { cols: [38, 41], rows: [34, 36], x0: 304, x1: 336 },
};

export const M = {
  hp: 520, w: 64, h: 96, chargeH: 36, turn: 20, walk: 0.8,
  sweep: { tell: 30, speed: 8, reach: 240, whip: 48, out: 10, back: 8, punish: 30, min: 80, max: 240, retell: 12 },
  slam: { tell: 32, retell: 24, leap: 40, apex: 120, landW: 72, landH: 40, landTicks: 6, wave: 12, waveW: 8, waveSpeed: 3, punish: 50 },
  charge: { tell: 36, speed: 4, min: 200, impactW: 24, impactH: 48, impactTicks: 6, stun: 100 },
  hack: { tell: 18, w: 48, h: 40, active: 6, punish: 24, reach: 48 },
  leap: { sigil: 30, column: 48, columnW: 24, columnTicks: 12, pause: 10 },
  rain: { mark: 24, pool: 90, w: 16, impactH: 12, impactTicks: 4, clear: 40, count: 3 },
  stagger: { hits: 5, window: 120, kneel: 70 },
  ready: 18, roar: 60,
  // His body as drawn (owner, 2026-12-07: the 64 px box ran past his back to the chain). Reach in px
  // from his centre, measured from the art with the hammer and chain left out (tools/malakor-
  // extent.mjs): standing he is about 19 behind and 24 in front. Kneeling he spreads to 32 behind,
  // and bent in the charge he reaches 29 behind. The 64 px box (w) still moves and places him.
  body: { back: 20, front: 24, kneel: { back: 32, front: 32 }, charge: { back: 28, front: 32 } },
  reveal: { trigger: 112, stop: 30, rise: 70, turn: 90, glare: 130 },
};

// Phase two shortens recoveries by about a third.
const quick = (a, n) => (a.phase === 2 ? Math.round((n * 2) / 3) : n);
const half = M.w / 2;
const front = a => a.x + a.face * half;
const back = a => a.x - a.face * half;

function go(a, state) { a.state = state; a.timer = 0; }

// Place the kinematic body: centre x, feet, height (the charge bends him to 36 px).
function place(a, x, feet = a.feet, h = a.b.h) {
  a.b.w = M.w; a.b.h = h;
  a.b.x = Math.max(ARENA.left, Math.min(ARENA.right - M.w, x - half));
  a.b.y = feet - h;
  a.b.vx = a.b.vy = 0;
}

// The shapes that hurt this tick (besides his body, which the actor base handles).
export function malakorHazards(a) {
  const out = [], F = ARENA.floor;
  const c = a.chain;
  if (c && c.d > 0) {
    // The whipping end hurts (its last 48 px); the chain behind it lies still on the floor, so a
    // jump clears it going out and a hop clears it coming back.
    const edge = c.side === a.face ? front(a) : back(a), tall = c.dir > 0 ? M.sweep.out : M.sweep.back;
    const near = Math.max(0, c.d - M.sweep.whip), len = c.d - near;
    out.push({ kind: "chain", shape: rect(c.side > 0 ? edge + near : edge - c.d, F - tall, len, tall), blockable: true });
  }
  if (a.landing && a.landing.t < M.slam.landTicks) out.push({ kind: "slam", shape: rect(a.landing.x - M.slam.landW / 2, F - M.slam.landH, M.slam.landW, M.slam.landH), blockable: true });
  for (const w of a.waves) out.push({ kind: "wave", shape: rect(w.x - M.slam.waveW / 2, F - M.slam.wave, M.slam.waveW, M.slam.wave), blockable: true });
  if (a.impact && a.impact.t < M.charge.impactTicks) {
    const x = a.impact.side > 0 ? ARENA.right - M.charge.impactW : ARENA.left;
    out.push({ kind: "impact", shape: rect(x, F - M.charge.impactH, M.charge.impactW, M.charge.impactH), blockable: false });
  }
  if (a.state === "hack" && a.timer <= M.hack.active) {
    const edge = back(a);
    out.push({ kind: "hack", shape: rect(a.face > 0 ? edge - M.hack.w : edge, F - M.hack.h, M.hack.w, M.hack.h), blockable: true });
  }
  for (const d of a.drops) {
    if (d.t >= M.rain.mark && d.t < M.rain.mark + M.rain.impactTicks) out.push({ kind: "drop", shape: rect(d.x - M.rain.w / 2, F - M.rain.impactH, M.rain.w, M.rain.impactH), blockable: false });
    else if (d.t >= M.rain.mark) out.push({ kind: "pool", shape: rect(d.x - M.rain.w / 2, F - 4, M.rain.w, 4), blockable: false });
  }
  for (const s of a.sigils) if (s.t >= M.leap.sigil && s.t < M.leap.sigil + M.leap.columnTicks) {
    out.push({ kind: "column", shape: rect(s.x - M.leap.columnW / 2, F - M.leap.column, M.leap.columnW, M.leap.column), blockable: false });
  }
  return out;
}

// Molten drops shaken from the ceiling chains (phase two), never within 40 px of where the
// Vessel will land (its x, carried on by its speed for a few ticks).
function rain(a, game) {
  const p = game.player, landing = p.x + p.b.vx * 16;
  const far = ARENA.chains.filter(([x]) => Math.abs(x - landing) >= M.rain.clear);
  for (const [x, tip] of far.slice(0, M.rain.count)) a.drops.push({ x, tip, t: 0 });
  game.cue("malakor-rain", { count: Math.min(M.rain.count, far.length) });
}

const strikesAnvil = (x0, x1) => x1 > ARENA.anvil.x0 && x0 < ARENA.anvil.x1;

function breakAnvil(a, game) {
  const { map } = game.room, [c0, c1] = ARENA.anvil.cols, [r0, r1] = ARENA.anvil.rows;
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) map.cells.delete(`${c},${r}`);
  game.room.anvilBroken = game.tick;
  game.cue("anvil-break");
}

function stepEffects(a, game) {
  if (a.landing) a.landing.t++;
  if (a.impact) a.impact.t++;
  for (const w of a.waves) w.x += w.dir * M.slam.waveSpeed;
  a.waves = a.waves.filter(w => w.x > ARENA.left && w.x < ARENA.right);
  for (const d of a.drops) { d.t++; if (d.t === M.rain.mark) game.cue("drip", { x: d.x }); }
  a.drops = a.drops.filter(d => d.t < M.rain.mark + M.rain.pool);
  for (const s of a.sigils) { s.t++; if (s.t === M.leap.sigil) game.cue("malakor-column", { x: s.x }); }
  a.sigils = a.sigils.filter(s => s.t < M.leap.sigil + M.leap.columnTicks);
}

// What he does next: the fixed opener (a Chain-Sweep, then a Brand Charge), then by distance,
// never the same move twice in a row. Behind him: the Back-Hack if close, else he turns.
function choose(a, game) {
  const p = game.player, dx = p.x - a.x, gap = Math.abs(dx) - half, ahead = Math.sign(dx) === a.face;
  if (!ahead) return start(a, gap <= M.hack.reach && a.last !== "hack" ? "hack" : "turn", game);
  if (a.opener < 2) return start(a, a.opener++ === 0 ? "sweep" : "charge", game);
  const two = a.phase === 2;
  // Close in front, the sweep is the slam's alternate (its chain starts at his front edge).
  const bands = gap < M.sweep.min ? ["slam", "sweep", ...(two ? ["leap"] : [])]
    : gap < M.charge.min ? ["sweep", "slam", ...(two ? ["leap"] : [])]
    : ["charge", ...(gap <= M.sweep.max ? ["sweep"] : []), "slam", ...(two ? ["leap"] : [])];
  const k = a.picks++ % bands.length;
  const order = [...bands.slice(k), ...bands.slice(0, k)].filter(m => m !== a.last);
  start(a, order[0] ?? bands[0], game);
}

function start(a, move, game) {
  if (move !== "turn") a.last = move;
  a.moves.push({ move, tick: game.tick, phase: a.phase });
  switch (move) {
    case "turn": go(a, "turn"); break;
    case "sweep": go(a, "sweepTell"); a.chain = null; a.chainSecond = false; game.cue("malakor-sweep-tell"); break;
    case "slam": a.leapCount = 0; slamTell(a, game, M.slam.tell); break;
    case "leap": a.leapCount = 2; slamTell(a, game, M.slam.tell); break;
    case "charge": go(a, "chargeTell"); game.cue("malakor-charge-tell"); break;
    case "hack": go(a, "hackTell"); game.cue("malakor-hack-tell"); break;
  }
}

function slamTell(a, game, tell) {
  go(a, "slamTell");
  a.tell = tell;
  a.target = Math.max(ARENA.left + half, Math.min(ARENA.right - half, game.player.x));
  a.face = Math.sign(a.target - a.x) || a.face;
  game.cue("malakor-slam-tell", { target: a.target });
}

function land(a, game) {
  const x = a.target;
  a.landing = { x, t: 0 };
  a.waves.push({ x: x - M.slam.landW / 2, dir: -1 }, { x: x + M.slam.landW / 2, dir: 1 });
  game.camera.landing = Math.max(game.camera.landing, 5);
  game.cue("malakor-slam", { x });
  // The anvil-altar breaks under the first slam that lands on it, and at the latest under his
  // first slam in phase two (so it is never a safe perch for long).
  if (!game.room.anvilBroken && (a.phase === 2 || strikesAnvil(x - half, x + half))) breakAnvil(a, game);
  if (a.phase === 2) rain(a, game);
  if (a.leapCount > 0) a.sigils.push({ x, t: 0 });
}

export function malakorThink(a, game) {
  const p = game.player, R = M.reveal;
  a.timer++;
  a.b.vx = 0;
  stepEffects(a, game);
  const airborne = a.state === "leap";
  // Overheated at half HP: the roar interrupts anything but a leap.
  if (a.phase === 1 && a.hp <= a.maxHp / 2 && !airborne && a.revealed) {
    a.phase = 2; a.chain = null; place(a, a.x, ARENA.floor, M.h);
    go(a, "roar"); a.roarAt = game.tick; game.cue("malakor-roar");
  }
  // Stagger: five hits inside two seconds.
  if (a.revealed && !airborne && !["kneel", "roar"].includes(a.state) && a.hits.filter(t => t > a.staggerFrom && game.tick - t < M.stagger.window).length >= M.stagger.hits) {
    a.hits = []; a.chain = null; place(a, a.x, ARENA.floor, M.h);
    go(a, "kneel"); a.staggers++; game.cue("malakor-stagger");
  }
  switch (a.state) {
    case "dormant":
      // Kneeling at his work with his back to the door, the hammer falling on a brand.
      if (a.timer % 48 === 0) game.cue("anvil", { distance: Math.abs(p.x - a.x) });
      if (p.x > R.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("boss-seal"); }
      break;
    case "reveal":
      if (a.timer === R.rise + (R.turn - R.rise) / 2) a.face = Math.sign(p.x - a.x) || -1;
      if (a.timer >= R.glare) { a.revealed = game.tick; game.cue("boss-start", { boss: "malakor" }); go(a, "ready"); a.timer = M.ready; }
      break;
    case "ready":
      if (Math.sign(p.x - a.x) === a.face && Math.abs(p.x - a.x) - half > 160) place(a, a.x + a.face * M.walk);
      if (a.timer >= quick(a, M.ready)) choose(a, game);
      break;
    case "turn":
      if (a.timer === M.turn / 2) a.face = -a.face;
      if (a.timer >= M.turn) { go(a, "ready"); a.timer = quick(a, M.ready); }
      break;
    case "sweepTell":
      if (a.timer >= (a.chainSecond ? M.sweep.retell : M.sweep.tell)) {
        const side = a.chainSecond ? -a.face : a.face, edge = side === a.face ? front(a) : back(a);
        a.chain = { d: 0, dir: 1, side, max: side > 0 ? ARENA.right - edge : edge - ARENA.left };
        go(a, "sweep"); game.cue("malakor-sweep");
      }
      break;
    case "sweep": {
      const c = a.chain;
      c.d += c.dir * M.sweep.speed;
      if (c.dir > 0 && c.d >= Math.min(M.sweep.reach, c.max)) { c.d = Math.min(M.sweep.reach, c.max); c.dir = -1; }
      if (c.dir < 0 && c.d <= 0) {
        a.chain = null;
        if (a.phase === 2 && !a.chainSecond) { a.chainSecond = true; go(a, "sweepTell"); game.cue("malakor-sweep-tell", { second: true }); }
        else { a.chainSecond = false; go(a, "gather"); }
      }
      break;
    }
    case "gather":
      if (a.timer >= quick(a, M.sweep.punish)) go(a, "ready");
      break;
    case "slamTell":
      if (a.timer >= a.tell) { a.x0 = a.x; go(a, "leap"); game.cue("malakor-leap"); }
      break;
    case "leap": {
      const t = a.timer / M.slam.leap, x = a.x0 + (a.target - a.x0) * t;
      place(a, x, ARENA.floor - 4 * M.slam.apex * t * (1 - t), M.h);
      if (a.timer >= M.slam.leap) {
        place(a, a.target, ARENA.floor, M.h);
        land(a, game);
        if (a.leapCount === 2) { a.leapCount = 1; go(a, "leapPause"); }
        else go(a, "pull");
      }
      break;
    }
    case "leapPause":
      if (a.timer >= M.leap.pause) slamTell(a, game, M.slam.retell);
      break;
    case "pull":
      // The hammer pulled from the floor. The Brand Leap's second slam keeps the long recovery.
      if (a.timer >= (a.leapCount === 1 ? M.slam.punish : quick(a, M.slam.punish))) { a.leapCount = 0; go(a, "ready"); }
      break;
    case "chargeTell":
      if (a.timer === 12 || a.timer === 24) game.cue("malakor-scrape");
      if (a.timer >= M.charge.tell) { place(a, a.x, ARENA.floor, M.chargeH); go(a, "charge"); game.cue("malakor-charge"); }
      break;
    case "charge": {
      place(a, a.x + a.face * M.charge.speed, ARENA.floor, M.chargeH);
      if (!game.room.anvilBroken && strikesAnvil(a.b.x, a.b.x + M.w)) breakAnvil(a, game); // he runs straight through it
      const wall = a.face > 0 ? a.b.x + M.w >= ARENA.right : a.b.x <= ARENA.left;
      if (wall) {
        place(a, a.x, ARENA.floor, M.h);
        a.impact = { side: a.face, t: 0 };
        game.camera.landing = Math.max(game.camera.landing, 5);
        game.cue("malakor-wall");
        if (a.phase === 2) rain(a, game);
        go(a, "stun");
      }
      break;
    }
    case "stun":
      if (a.timer >= M.charge.stun) go(a, "ready");
      break;
    case "hackTell":
      if (a.timer >= M.hack.tell) { go(a, "hack"); game.cue("malakor-hack"); }
      break;
    case "hack":
      if (a.timer > M.hack.active + quick(a, M.hack.punish)) go(a, "ready");
      break;
    case "roar":
      if (a.timer >= M.roar) go(a, "ready");
      break;
    case "kneel":
      // Hits taken while kneeling do not count toward the next stagger.
      if (a.timer >= M.stagger.kneel) { a.hits = []; a.staggerFrom = game.tick; go(a, "ready"); }
      break;
  }
  for (const h of malakorHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.shape.x + h.shape.w / 2, h.blockable);
}

export function malakorDefeated(a, game) {
  a.dying = Infinity; // he stays, kneeling, for the Censer (3.7)
  a.state = "defeated"; a.timer = 0; a.defeatedAt = game.tick; a.defeatAge = a.age; // the kneel starts now, drawn or not
  a.chain = null; a.landing = a.impact = null; a.waves = []; a.drops = []; a.sigils = [];
  place(a, a.x, ARENA.floor, M.h);
  game.room.sealed = false;
  game.cue("boss-defeated", { boss: "malakor" });
}

// A Keeper already fallen (3.7): he kneels where the fight left him, cold, his Sin drawn out of
// him. Out of the fight for good: no frame, no seal, no contact, nothing to strike.
// The anvil-altar he broke in the fight stays broken.
export function malakorSpend(a, room) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 0, spent: true, cold: 1, defeatedAt: -Infinity, defeatAge: -Infinity });
  place(a, a.x, ARENA.floor, M.h);
  if (room && !room.anvilBroken) {
    const [c0, c1] = ARENA.anvil.cols, [r0, r1] = ARENA.anvil.rows;
    for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) room.map.cells.delete(`${c},${r}`);
    room.anvilBroken = -Infinity;
  }
}

// The box that hurts on contact and takes the Vessel's blows: his drawn body, not his 64 px footprint.
export function malakorBox(a) {
  const r = a.state === "kneel" ? M.body.kneel : a.state === "charge" ? M.body.charge : M.body;
  const left = a.face > 0 ? r.back : r.front, right = a.face > 0 ? r.front : r.back;
  return rect(a.x - left, a.b.y, left + right, a.b.h);
}

// Out of reach: kneeling at his work before the reveal, and through the roar (the burst of the
// chestplate throws the Oathblade off).
export function malakorGuarded(a) { return ["dormant", "reveal", "roar"].includes(a.state); }

// Fresh fight state on an actor of this kind.
export function malakorInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, picks: 0, last: null, moves: [], staggers: 0,
    chain: null, chainSecond: false, landing: null, impact: null, waves: [], drops: [], sigils: [],
    revealed: 0, leapCount: 0, target: null, x0: a.x, tell: 0, staggerFrom: -1,
  });
}

// The line he speaks, kneeling (shown under the frame after the kneel lands).
export const MALAKOR_LAST_LINE = "So the Church finally sent someone to finish the job I started.";

export const CARD_TICKS = 150, SHORT_CARD = 100, LINE_DELAY = 70;   // the short one when the last fight is begun again
// What the boss frame shows this tick (main.js draws it in the DOM): nothing before the turn, the
// name card for 150 ticks from the glare, the bar while he fights, and his line once he kneels.
export function bossFrame(game) {
  if (game.tearing) return tearingFrame(game);
  const a = game.room.actors?.find(x => x.spec.frame);
  if (!a) return null;
  if (a.spent || game.ending || (a.kind === "vespera" && a.state === "defeated" && (game.talk || a.timer > 900))) return null;
  const { name, title, over = null, grand = false } = a.spec.frame, line = a.spec.frame.line;
  // Vespera (5.5) speaks while she fights, before her name is shown, and once she is freed.
  if (a.state === "freed") return a.timer > 540 ? null : { mode: "line", name, title, fill: 0, overheated: false, line: a.freeLine };
  if (a.state === "freeing" || (!a.revealed && a.say)) return { mode: "line", name, title, fill: 0, overheated: false, line: a.say };
  if (a.state === "defeated") return game.tick - a.defeatedAt >= LINE_DELAY ? { mode: "line", name, title, fill: 0, overheated: false, line } : { mode: "bar", name, title, fill: 0, overheated: true };
  if (!a.revealed || a.state === "let") return null;
  return { name, title, over, grand, wing: a.spec.wing ?? game.room.wing ?? null, ...(a.say ? { line: a.say } : {}), mode: game.tick - a.revealed < (a.long ? SHORT_CARD : CARD_TICKS) ? "card" : "bar", fill: Math.max(0, a.hp / a.maxHp), overheated: a.phase >= 2 };
}
