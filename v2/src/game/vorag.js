// Vorag, the Ossuary Leviathan (Milestone 4.10d; docs/design/VORAG.md, approved 2026-12-20).
// A guardian beast in the pool of the Gullet-Vault. He cannot refuse a meal: he throws himself at the place
// where the Vessel stands, and the further that is from the water, the longer he lies stranded on the stone.
// Phase one: the Long Bite (the Crawler's lesson; step back), the Tail Lash (the Leech's; jump it) and the
// Retch (stand between the marks). Between moves he is under the water, his wake always showing. At half
// HP he lets the tide in: harmless, ankle deep, and he can come up anywhere (the Rising). His Great Draught
// drags the Vessel to his mouth, and leaves the hall dry: for eight seconds he cannot go under.
//
// An actor kind (actors.js) with a kinematic body. `a.lip` and `a.face` say which edge of the pool he is at
// and which way he looks; `d` is always px out from that lip. Times are ticks at 60 Hz, sizes V2 px.
import { hitsBox, rect } from "../engine/physics.js";

export const ARENA = {
  left: 32, right: 608, floor: 312, bed: 328, water: 317, west: 216, east: 424,
  ledges: [{ x0: 32, x1: 96, feet: 216 }, { x0: 552, x1: 608, feet: 240 }],
};
export const V = {
  hp: 1340, w: 56, h: 84, inset: 34, rise: 10,
  under: { min: 40, spread: 20, quick: 0.85, cap: 90, swim: 3.4, settle: 14 },
  bite: { tell: 38, fly: 5, active: 6, half: 24, tall: 28, near: 8, room: 48, max: 128, base: -20, per: 1.2, neck: 26, short: 60 },
  slide: 16, hide: 0.5, over: 90, wade: 0.55,
  lash: { tell: 34, active: 14, tall: 14, run: 20, tail: 70, back: 20, again: 36, punish: 44 },
  retch: { tell: 40, fly: 24, live: 6, apart: 44, half: 12, tall: 16, punish: 40, gap: 2, out: 64 },
  rising: { tell: 36, active: 10, half: 28, high: 90, fall: 8, punish: 70, reach: 90 },
  draught: { tell: 36, active: 80, pull: 1.2, mouth: 20, held: 26, spit: 16, out: 76, every: 1320, first: 420, dry: 480 },
  dry: { rest: 40, crawl: 1.6, spill: 48 },
  tide: { ticks: 116, beats: [26, 50, 74] },
  stagger: { hits: 5, window: 120, kneel: 70, every: 900 },
  reveal: { trigger: 120, circle: 70, up: 40, ticks: 150 },
};

const { floor: F, bed: BED, west: WEST, east: EAST } = ARENA, B = V.bite, MID = (WEST + EAST) / 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const span = (x0, x1, top, low) => rect(Math.min(x0, x1), top, Math.abs(x1 - x0), low - top);
function go(a, state) { a.was = a.state; a.wasAt = a.timer; a.state = state; a.timer = 0; }
const lipOf = side => (side < 0 ? WEST : EAST);
const quick = (a, n) => Math.round(n * (a.phase === 2 ? 0.8 : 1));
// In his own water he is up again sooner: the pool is no place to fight him from (critic round 1).
const wading = (a, n) => Math.round(n * (a.wading ? V.wade : 1));
export const groundAt = x => (x > WEST && x < EAST ? BED : F);
// Where a Vessel is: on a ledge, in the pool, or on one of the banks, and how far from the water.
export function whereIs(p) {
  const ledge = ARENA.ledges.find(l => p.feet <= l.feet + 1 && p.x >= l.x0 - 4 && p.x <= l.x1 + 4) ?? null;
  const pool = p.x > WEST - 2 && p.x < EAST + 2, side = p.x < MID ? -1 : 1;
  return { ledge, pool: pool && !ledge, bank: !pool && !ledge, side, d: pool ? 0 : (p.x - lipOf(side)) * side };
}

// ---- His body ----------------------------------------------------------------------------------
const REARED = new Set(["rise", "biteTell", "retchTell", "retch", "draughtTell", "draught", "gulp", "spit"]);
const LYING = new Set(["bite", "stranded", "slide", "breach", "fallen", "sink", "kneel", "cough", "defeated"]);
export const isReared = a => REARED.has(a.state);
export const isLying = a => LYING.has(a.state);
export const isDry = a => a.dryUntil > 0;
// How far his jaw lies from the lip (or from where he came up).
export function reachOf(a) {
  if (a.state === "slide") return a.reach * (1 - a.timer / V.slide);
  if (a.state === "defeated") return a.spent ? 60 : a.fellFrom + (60 - a.fellFrom) * clamp((a.timer - a.fellWait) / 40, 0, 1);
  return a.reach;
}
export const upBy = a => clamp(a.timer / V.rise, 0, 1);
function body(a) {
  const f = a.face, at = d => a.from + f * d, low = a.lowFeet ?? F;
  switch (a.state) {
    case "rise": case "biteTell": case "retchTell": case "draughtTell": case "retch": case "draught": case "gulp": case "spit": {
      const k = a.state === "biteTell" || a.state === "retchTell" || a.state === "draughtTell" ? upBy(a) : 1, h = 12 + (V.h - 12) * k;
      return rect(a.cx - V.w / 2, BED - h, V.w, h);
    }
    case "lashTell": return rect(a.base - 8 - a.dir * 7, a.lashFeet - 8 - 52 * clamp((a.timer - 4) / 12, 0, 1), 16, 8 + 52 * clamp((a.timer - 4) / 12, 0, 1));
    case "lash": case "lashed": return span(a.base, a.base + a.dir * (V.lash.back + V.lash.tail), a.lashFeet - V.lash.tall, a.lashFeet + (a.lashFeet === F ? 6 : 0));
    case "breach": if (a.timer <= V.rising.active) return rect(a.from - 22, low - a.high, 44, a.high); // falls through
    case "bite": case "stranded": case "slide": case "fallen": case "sink": case "kneel": case "cough": case "defeated":
      if (a.state === "bite" && a.timer <= B.fly) return rect(a.cx - V.w / 2, BED - V.h, V.w, V.h);
      return span(at(a.from === a.lip ? -40 : -14), at(Math.max(4, reachOf(a))), low - B.neck - (low === BED && !isDry(a) ? 10 : 0), low + (low === F && a.from === a.lip ? 6 : 0));
    case "lie": case "crawl": case "swell": case "spill": return span(a.wx - a.face * 74, a.wx + a.face * 30, BED - 42, BED);
    default: return rect(a.wx - 24, ARENA.water - 5, 48, 10);
  }
}
// Risen, his head, neck and arms reach out over the stone in front of his chest: they can be struck, but do not hurt.
function headOf(a) {
  // Turned about on the dry bed for the Lash, all of him lies there to be cut.
  if (isDry(a) && a.state.startsWith("lash")) return span(clamp(a.base - a.dir * 8, WEST, EAST), clamp(a.base - a.dir * 130, WEST, EAST), BED - 48, BED);
  if (!isReared(a) || (a.state.endsWith("Tell") && a.timer < V.rise)) return null;
  const low = a.state.startsWith("draught") && a.timer > 12;
  return span(a.cx + a.face * V.w / 2, a.cx + a.face * (V.inset + 14), F - (low ? 44 : 72), F - 2);
}
// Risen or swimming, his hide lets only half of a blow through. Lying on the stone, or swollen in the empty
// pool, he is soft: the bait is what pays.
const SOFT = new Set(["stranded", "slide", "lashed", "cough", "fallen", "sink", "kneel"]);
export const thick = a => !SOFT.has(a.state) && !isDry(a);
function settle(a) { a.head = a.alive === false ? null : headOf(a); a.hide = thick(a) ? V.hide : 1; const r = body(a); Object.assign(a.b, { x: r.x, y: r.y, w: r.w, h: r.h, vx: 0, vy: 0 }); }

// ---- Hazards -----------------------------------------------------------------------------------
export const mouthAt = a => a.from + a.face * (a.reach - B.half);
export const lashReach = a => Math.min(Math.abs(a.end - a.base), V.lash.back + (a.timer - a.lashFrom) * V.lash.run);
export const lashLive = a => a.state === "lash" && a.timer - a.lashFrom >= 1 && a.timer - a.lashFrom <= V.lash.active;
export function marksOf(a) { return a.marks ?? []; }
export function voragHazards(a) {
  const out = [];
  if (!a.alive) return out;
  if (a.state === "bite" && a.timer > B.fly && a.timer <= B.fly + B.active) {
    const m = mouthAt(a);
    out.push({ kind: "bite", shape: rect(m - B.half, F - B.tall, B.half * 2, B.tall + (a.face * (m - a.lip) < B.half ? 6 : 0)) });
    if (a.reach > B.half * 2) out.push({ kind: "body", shape: span(a.lip, m - a.face * B.half, F - B.neck, F) });
  }
  if (lashLive(a)) out.push({ kind: "lash", shape: span(a.base, a.base + a.dir * lashReach(a), a.lashFeet - V.lash.tall, a.lashFeet) });
  for (const m of marksOf(a)) if (m.t > V.retch.fly && m.t <= V.retch.fly + V.retch.live) out.push({ kind: "bones", shape: rect(m.x0, m.feet - V.retch.tall, m.x1 - m.x0, V.retch.tall) });
  if (a.state === "breach" && a.timer >= 1 && a.timer <= V.rising.active) out.push({ kind: "breach", shape: rect(a.from - V.rising.half, a.lowFeet - a.high, V.rising.half * 2, a.high) });
  return out;
}

// ---- Choosing ----------------------------------------------------------------------------------
const OPENER = ["bite", "lash", "bite"], MOVES = ["bite", "lash", "retch", "rising", "draught"];
export function fitting(a, game) {
  const w = whereIs(game.player), two = a.phase === 2, dry = isDry(a), late = a.told.slice(-a.gap);
  return {
    bite: w.bank && (!dry || w.d <= B.short + B.half),
    lash: !w.ledge,
    retch: Boolean(w.ledge) || (!dry && (w.pool || (late.length === a.gap && !late.includes("retch")))),
    rising: (two || w.pool) && !dry && !w.ledge,
    draught: two && !dry && w.bank && game.tick >= a.thirstAt,
  };
}
// The one he has left longest; every third time the one after it, so the order never settles. Never the same
// twice in a row while another fits, but for a Long Bite at the other bank.
function choose(a, game) {
  const fits = fitting(a, game), side = whereIs(game.player).side;
  if (fits.draught) return "draught";
  if (a.opener < OPENER.length && fits[OPENER[a.opener]]) return OPENER[a.opener];
  const since = m => a.told.lastIndexOf(m), bag = MOVES.filter(m => fits[m]).sort((m, n) => since(m) - since(n));
  const fresh = bag.filter(m => m !== a.last || (m === "bite" && side !== a.lastSide)), from = fresh.length ? fresh : bag;
  return from[a.picks % 3 === 2 ? Math.min(1, from.length - 1) : 0];
}
// Which lip a move is made from: the Vessel's own bank, or, for a Vessel in the pool, the far end of it.
const sideFor = w => (w.pool ? -w.side : w.side);
// Where his wake has to be for it.
function markFor(a, move, game) {
  const w = whereIs(game.player);
  if (move === "rising") return clamp(game.player.x, ARENA.left + V.rising.half, ARENA.right - V.rising.half);
  const s = sideFor(w);
  return lipOf(s) - s * (move === "lash" ? V.lash.back : move === "retch" && w.pool ? V.retch.out : V.inset);
}

// Begin a move where he is now, at the place where the Vessel stands now. Neither moves after this.
export function voragStart(a, move, game) {
  const p = game.player, w = whereIs(p), s = sideFor(w), feet = w.pool ? BED : F;
  a.moves.push({ move, tick: game.tick, phase: a.phase, dry: isDry(a) }); a.told.push(move); a.picks++;
  if (a.opener < OPENER.length) a.opener++;
  a.last = move; a.lastSide = w.side; a.next = null; a.lip = lipOf(s); a.from = a.lip; a.lowFeet = F;
  a.face = w.pool ? -s : s; a.wading = w.pool; a.cx = a.lip - s * (move === "retch" && w.pool ? V.retch.out : V.inset);
  if (isDry(a) && w.pool) { a.lip = a.wx < MID ? WEST : EAST; a.from = a.lip; a.cx = a.wx; } else a.wx = a.cx; // too full to go round to the far end
  if (move === "bite") {
    const d = clamp(w.d, B.near, isDry(a) ? B.short : 184 - B.room - B.half);
    a.reach = d + B.half; a.over = w.d > d + B.half; go(a, "biteTell");
  } else if (move === "lash") {
    a.lashFeet = feet;
    if (w.pool && isDry(a)) { a.base = clamp(a.wx0 ?? a.wx, WEST + 20, EAST - 20); a.dir = Math.sign(p.x - a.base) || 1; a.end = a.dir > 0 ? EAST : WEST; }
    else { a.base = a.lip - s * V.lash.back; a.dir = a.face; a.end = w.pool ? lipOf(-s) : s < 0 ? ARENA.left : ARENA.right; }
    a.lashFrom = 0; a.lashes = a.phase === 2 ? 2 : 1; go(a, "lashTell");
  } else if (move === "retch") {
    a.marks = [-1, 0, 1].flatMap(i => {
      const x = Math.round(p.x) + i * V.retch.apart, R = V.retch;
      if (x < ARENA.left + 4 || x > ARENA.right - 4) return [];
      const l = w.ledge && x > w.ledge.x0 && x < w.ledge.x1 ? w.ledge : null, g = l?.feet ?? groundAt(x);
      // A mark stays on the stone it falls on: it is cut at a wall, a ledge's end and the pool's lips.
      const [lo, hi] = l ? [l.x0, l.x1] : g === BED ? [WEST, EAST] : x < MID ? [ARENA.left, WEST] : [EAST, ARENA.right];
      return [{ x, x0: Math.max(lo, x - R.half), x1: Math.min(hi, x + R.half), feet: g, t: -Infinity }];
    });
    a.gap = V.retch.gap + game.tick % 3;   // moves before the next one at a Vessel on the bank
    a.reach = 26; go(a, "retchTell");
    if (w.pool) { a.from = a.cx; a.lowFeet = BED; a.reach = 50; }   // up at the far end, and down along the bed
  } else if (move === "rising") {
    a.from = clamp(p.x, ARENA.left + V.rising.half, ARENA.right - V.rising.half); a.wx = a.from; a.lowFeet = groundAt(a.from);
    const under = ARENA.ledges.find(l => a.from + V.rising.half > l.x0 && a.from - V.rising.half < l.x1);
    a.high = under ? Math.min(V.rising.high, a.lowFeet - under.feet - 12) : V.rising.high;
    // He falls the way that has room for him: along the pool, or along the bank clear of the lip.
    const room = f => (a.lowFeet === BED ? (f > 0 ? EAST - a.from : a.from - WEST) : a.from < MID ? (f > 0 ? WEST - a.from : a.from - ARENA.left) : f > 0 ? ARENA.right - a.from : a.from - EAST);
    a.face = room(1) > room(-1) ? 1 : -1; a.reach = Math.min(V.rising.reach, room(a.face) - 6); go(a, "ring");
    a.ring = V.rising.tell + Math.ceil(Math.abs(p.x - a.from) / 2);   // against a wall there is further to walk
  } else { a.thirstAt = game.tick + V.draught.every; a.drinks++; go(a, "draughtTell"); }
  settle(a);
  game.cue(`vorag-${move}-tell`, { x: move === "rising" ? a.from : a.lip });
}
// Under again; or, with the hall dry, back to lying in the empty pool.
function away(a, game) {
  if (isDry(a)) { a.wx = clamp(a.cx, WEST + 34, EAST - 34); if (a.lip) a.face = a.lip === WEST ? -1 : 1; go(a, "lie"); return; }
  const u = V.under, n = u.min + (a.picks * 7 % 5) / 4 * u.spread;
  a.follow = Math.round(n * (a.phase === 2 ? u.quick : 1)); a.next = null;
  if (a.from !== a.lip) a.wx = a.from;
  go(a, "under");
}

// ---- Thinking ----------------------------------------------------------------------------------
// States a stagger never breaks into.
const RESTS = new Set(["dormant", "reveal", "under", "tide", "ring", "breach", "bite", "lash", "gulp", "spit", "kneel", "sink", "slide", "spill", "swell"]);

export function voragThink(a, game) {
  const p = game.player, S = V.stagger, D = V.draught;
  a.timer++;
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  if (a.flash === 7) a.chip = { x: clamp(p.x + p.b.facing * 14, ARENA.left + 4, ARENA.right - 4), y: p.feet - 12, at: game.tick };
  if (a.marks) { for (const m of a.marks) { m.t++; if (m.t === V.retch.fly + 1) game.cue("vorag-land", { x: m.x }); } if (a.marks.every(m => m.t > V.retch.fly + 60)) a.marks = null; }
  if (a.revealed && !RESTS.has(a.state) && game.tick - a.staggeredAt >= S.every && a.hits.filter(t => t > a.staggerFrom && game.tick - t < S.window).length >= S.hits) {
    // He goes down where he is: on along the stone if he was on it, or his head on the lip.
    if (isReared(a) && a.wading && !isDry(a)) { a.reach = 50; a.from = a.cx; a.lowFeet = BED; }
    else if (!isLying(a)) { a.reach = 30; a.from = a.lip; a.lowFeet = F; a.face = a.lip === WEST ? -1 : 1; a.cx = a.lip - a.face * V.inset; }
    a.hits = []; a.staggers++; a.roseTo = true; a.staggeredAt = game.tick; a.marks = a.marks?.some(m => m.t >= 0) ? a.marks : null; go(a, "kneel"); game.cue("vorag-stagger", { x: a.from });
  }
  // The tide: up over the banks in phase two, and out of the hall while he holds it.
  const want = isDry(a) ? -1 : a.phase === 2 && (a.state !== "tide" || a.timer > V.tide.beats[2]) ? 1 : 0;
  const rate = a.state === "draught" ? 1 / D.active : a.state === "tide" || a.state === "spill" ? 1 / 40 : 1 / 30;
  a.level += clamp((a.state === "draught" ? -1 : a.state === "spill" ? 1 : want) - a.level, -rate, rate);
  switch (a.state) {
    case "dormant":
      if (p.x > V.reveal.trigger && p.b.grounded) { go(a, "reveal"); game.room.sealed = true; game.room.sealedAt = game.tick; game.cue("vorag-seal"); }
      break;
    case "reveal": {
      // The wake goes once about the pool; then he comes up at the Vessel's bank, slowly, his mouth shut.
      const R = V.reveal;
      if (a.timer <= R.circle) { a.wx = MID + Math.sin(a.timer / R.circle * Math.PI * 2) * 66; if (a.timer === R.circle) { a.face = -1; a.lip = WEST; a.from = WEST; a.cx = a.wx = WEST + V.inset; game.cue("vorag-rise", { x: a.cx }); } }
      if (a.timer >= R.ticks) { a.revealed = game.tick; game.cue("boss-start", { boss: "vorag" }); a.lip = WEST; a.follow = 40; go(a, "under"); }
      break;
    }
    case "under": {
      const u = V.under;
      if (a.phase === 1 && a.hp <= a.maxHp / 2) { a.phase = 2; a.wx = clamp(a.wx, WEST + 40, EAST - 40); go(a, "tide"); game.cue("vorag-tide-tell", { x: a.wx }); break; }
      if (a.timer >= u.settle && (!a.next || !fitting(a, game)[a.next])) a.next = choose(a, game);
      const to = a.next ? markFor(a, a.next, game) : clamp(p.x, a.phase === 2 ? 60 : WEST + 34, a.phase === 2 ? 580 : EAST - 34);
      const dx = to - a.wx, speed = a.timer > 70 ? u.swim * 2.4 : u.swim;
      a.wx += clamp(dx, -speed, speed); if (Math.abs(dx) > 1) a.way = Math.sign(dx);
      if (p.hp > 0 && a.next && a.timer >= a.follow && (Math.abs(to - a.wx) < 3 || a.timer >= u.cap)) voragStart(a, a.next, game);
      break;
    }
    case "tide":
      if (V.tide.beats.includes(a.timer)) { game.camera.landing = Math.max(game.camera.landing, 5); game.cue(a.timer === V.tide.beats[2] ? "vorag-tide" : "vorag-beat", { x: a.wx }); }
      if (a.timer >= V.tide.ticks) { a.thirstAt = game.tick + D.first; away(a, game); }
      break;
    case "biteTell": if (a.timer >= B.tell) { go(a, "bite"); game.cue("vorag-throw", { x: a.lip }); } break;
    case "bite":
      if (a.timer === B.fly + 1) { game.camera.landing = Math.max(game.camera.landing, 4); game.cue("vorag-bite", { x: mouthAt(a) }); }
      if (a.timer > B.fly + B.active) go(a, "stranded");
      break;
    case "stranded": if (a.timer >= strandOf(a)) { go(a, "slide"); game.cue("vorag-slide", { x: a.lip }); } break;
    case "slide": if (a.timer >= V.slide) away(a, game); break;
    case "lashTell": if (a.timer >= V.lash.tell) { go(a, "lash"); game.cue("vorag-lash", { x: a.base }); } break;
    case "lash":
      // Twice in phase two: up again, and down.
      if (a.lashes > 1 && a.timer === V.lash.active + V.lash.again) { a.lashes--; a.lashFrom = a.timer; game.cue("vorag-lash", { x: a.base }); }
      if (a.timer === a.lashFrom + 2) game.camera.landing = Math.max(game.camera.landing, 3);
      if (a.lashes <= 1 && a.timer > a.lashFrom + V.lash.active) go(a, "lashed");
      break;
    case "lashed": if (a.timer >= lashedFor(a)) { a.wx = a.base; a.cx = a.lip - Math.sign(a.lip - MID) * V.inset; away(a, game); } break;
    case "retchTell": if (a.timer >= V.retch.tell) { for (const m of a.marks) m.t = 0; go(a, "retch"); game.cue("vorag-retch", { x: a.lip }); } break;
    case "retch": if (a.timer >= 14) go(a, "cough"); break;
    case "cough": if (a.timer >= wading(a, quick(a, V.retch.punish))) { go(a, a.from === a.lip ? "slide" : "sink"); } break;
    case "ring": if (a.timer >= a.ring) { go(a, "breach"); game.camera.landing = Math.max(game.camera.landing, 6); game.cue("vorag-breach", { x: a.from }); } break;
    case "breach": if (a.timer >= V.rising.active + V.rising.fall) { go(a, "fallen"); game.camera.landing = Math.max(game.camera.landing, 4); game.cue("vorag-fall", { x: a.from }); } break;
    case "fallen": if (a.timer >= wading(a, V.rising.punish)) go(a, "sink"); break;
    case "sink": if (a.timer >= V.slide) away(a, game); break;
    case "draughtTell": if (a.timer >= D.tell) { go(a, "draught"); game.cue("vorag-draught", { x: a.lip }); } break;
    case "draught": {
      const gap = (p.x - a.lip) * a.face;
      if (p.hp > 0 && gap > -V.inset && p.feet > 270) {
        if (gap > D.mouth) game.room.map.move(p.b, -a.face * Math.min(D.pull, gap - D.mouth + 0.1), 0);
        // At his mouth it is swallowed: one Ward, and never more.
        if ((p.x - a.lip) * a.face <= D.mouth && p.hurt(8, a.cx, false)) { a.swallowed++; go(a, "gulp"); game.cue("vorag-swallow", { x: a.lip }); if (p.hp > 0) p.swallowed = true; break; }
      }
      if (a.timer >= D.active) { fill(a, game); }
      break;
    }
    case "gulp":
      if (p.hp <= 0) { fill(a, game); break; }
      hold(a, p, a.lip + a.face * 6, F);
      if (a.timer >= D.held) { p.swallowed = false; go(a, "spit"); game.cue("vorag-spit", { x: a.lip }); }
      break;
    case "spit": {
      // Thrown up along the bank in a low arc, and set down on dry stone.
      const k = a.timer / D.spit;
      hold(a, p, a.lip + a.face * (6 + (D.out - 6) * k), F - Math.round(26 * Math.sin(k * Math.PI)));
      if (a.timer >= D.spit) { p.b.grounded = true; fill(a, game); }
      break;
    }
    case "swell": if (a.timer >= 20) go(a, "lie"); break;
    case "lie": case "crawl": {
      if (a.phase === 1 && a.hp <= a.maxHp / 2) a.phase = 2;
      if (game.tick >= a.dryUntil && a.timer >= 10) { go(a, "spill"); game.cue("vorag-spill", { x: a.wx }); break; }
      const w = whereIs(p), s = w.side, to = lipOf(s) - s * V.inset;
      // Too full to be quick: he hauls himself round to the Vessel's side.
      if (!w.pool && Math.abs(to - a.wx) > 2) { if (a.state !== "crawl") go(a, "crawl"); a.face = Math.sign(to - a.wx); a.wx += clamp(to - a.wx, -V.dry.crawl, V.dry.crawl); break; }
      if (a.state === "crawl") go(a, "lie");
      if (!w.pool) a.face = s;
      if (a.timer >= V.dry.rest && p.hp > 0) { a.wx0 = a.wx - a.face * 60; const fits = fitting(a, game), m = ["bite", "lash", "retch"].filter(m => fits[m]); const fresh = m.filter(k => k !== a.last); voragStart(a, (fresh.length ? fresh : m)[0], game); }
      break;
    }
    case "spill": if (a.timer >= V.dry.spill) { a.dryUntil = 0; a.cx = a.wx; a.from = a.lip; away(a, game); } break;
    case "kneel":
      if (a.timer >= S.kneel) { a.hits = []; a.staggerFrom = game.tick; go(a, a.from === a.lip ? "slide" : "sink"); }
      break;
  }
  settle(a);
  a.crownAnchor = voragCrown(a, p);
  for (const h of voragHazards(a)) if (p.hp > 0 && hitsBox(h.shape, p.b)) p.hurt(8, h.kind === "bones" || h.kind === "breach" ? h.shape.x + h.shape.w / 2 : a.lip, false);
}
// Thrown at a Vessel out of his reach altogether, he was not tempted so hard, and works free sooner.
export const strandOf = a => quick(a, Math.min(a.over ? V.over : Infinity, B.base + a.reach * B.per));
export const lashedFor = a => wading(a, quick(a, V.lash.punish));
// His theme's part (4.10f): it lifts on the beat that lets the tide in, and is silent, with the hall, from the
// moment he opens his mouth for the Great Draught until he has drunk his fill, spat the Vessel out, or gone down.
const BREATH = new Set(["draughtTell", "draught", "gulp"]);
export const voragTheme = a => (BREATH.has(a.state) ? ":hush" : voragLifted(a) ? ":lift" : "");
// He has drunk his own hiding place.
function fill(a, game) { a.level = -1; a.dryUntil = game.tick + V.draught.dry; a.wx = a.cx; go(a, "swell"); game.cue("vorag-full", { x: a.cx }); }
function hold(a, p, x, feet) {
  p.action = null; p.queue = null; p.pushX = p.pushY = 0; p.invul = Math.max(p.invul, 30);
  p.b.x = x - p.b.w / 2; p.b.y = feet - p.b.h; p.b.vx = p.b.vy = 0;
}

export function voragDefeated(a, game) {
  const lying = isLying(a), home = a.from === a.lip;
  a.dying = Infinity; a.defeatedAt = game.tick; a.defeatAge = a.age; game.player.swallowed = false;
  a.fellAs = a.state; a.fellFrom = lying ? reachOf(a) : 0; a.fellWait = lying ? 0 : isReared(a) || isDry(a) ? 14 : 34; a.fellAt = a.timer; a.fellX = isReared(a) ? a.cx : a.wx; a.fellFace = a.face; a.marks = null;
  // On his own lip he comes to rest half out of the water; where he fell on the bank, he stays.
  if (lying && !home) { a.fellHere = true; a.reach = a.fellFrom; }
  else { if (!lying) { a.lip = game.player.x < MID ? WEST : EAST; a.from = a.lip; } a.lowFeet = F; a.face = a.lip === WEST ? -1 : 1; a.cx = a.lip - a.face * V.inset; }
  go(a, "defeated"); settle(a);
  game.room.sealed = false;
  game.cue("vorag-defeat");
}
// The water comes back to its pool, and is still.
export const voragFallen = a => { a.timer++; a.level += clamp(-a.level, -1 / 60, 1 / 60); settle(a); };
export function voragSpend(a) {
  Object.assign(a, { alive: false, hp: 0, lastHp: 0, dying: Infinity, state: "defeated", timer: 999, spent: true, cold: 1, phase: 2, level: 0, dryUntil: 0,
    lip: WEST, from: WEST, lowFeet: F, face: -1, cx: WEST + V.inset, reach: 60, fellFrom: 60, fellWait: 0, fellAs: "stranded", defeatedAt: -Infinity, defeatAge: -Infinity, marks: null });
  settle(a);
}

// Nothing of him hurts but his moves and, once he has risen, the bulk of him in the pool. Lying on the stone,
// or too full to go under, he is harmless; so is his head as it comes down after the Retch.
const SOLID = new Set(["biteTell", "retchTell", "draughtTell", "retch", "draught", "lashTell"]);
export const voragHarmless = a => !SOLID.has(a.state) || isDry(a) || (a.state === "retch" && a.timer >= 10) || (a.state === "lashTell" && a.timer > V.lash.tell - 4) || (a.timer < V.rise + 4 && a.state.endsWith("Tell"));
// Out of reach only under the water, before the fight and as he lets the tide in.
export const voragGuarded = a => ["dormant", "reveal", "under", "ring", "tide"].includes(a.state);
// The lids on his back are stone: they turn a pogo. His head and neck do not.
export const voragHelmed = a => a.alive && Boolean(a.overLids);
export const voragHidden = a => a.state === "under" || a.state === "ring";
export function voragCrown(a, p) {
  const f = a.face, y = a.b.y;
  if (isLying(a)) {
    const jaw = a.from + f * reachOf(a), x = clamp(p.x, a.b.x, a.b.x + a.b.w);
    a.overLids = (jaw - x) * f > 44; return { x, y, radius: 5 };
  }
  if (isReared(a)) { a.overLids = (p.x - a.cx) * f < 4; return { x: a.cx, y, radius: 26 }; }
  a.overLids = ["lie", "crawl", "swell", "spill"].includes(a.state) && (p.x - a.wx) * f < 2;
  return { x: clamp(p.x, a.b.x, a.b.x + a.b.w), y, radius: 5 };
}
// The music lifts as the water comes over the lips.
export const voragLifted = a => a.phase === 2 && (a.state !== "tide" || a.timer >= V.tide.beats[2]);

export function voragInit(a) {
  Object.assign(a, {
    state: "dormant", timer: 0, phase: 1, opener: 0, picks: 0, last: null, lastSide: 0, next: null, told: [], moves: [], follow: 50, gap: 3, over: false,
    wx: MID, way: 1, lip: WEST, from: WEST, lowFeet: F, cx: WEST + V.inset, face: -1, reach: 0, high: V.rising.high, marks: null,
    base: 0, dir: 1, end: 0, lashFeet: F, lashFrom: 0, lashes: 1, level: 0, dryUntil: 0, thirstAt: Infinity, drinks: 0, swallowed: 0,
    staggers: 0, staggeredAt: -Infinity, staggerFrom: -1, revealed: 0,
  });
  settle(a);
}
export const VORAG_LAST_LINE = "I swallowed what was in them so it would not reach the streets. They never stopped sending more. I am so full. Let me sleep now.";
export const VORAG_FRAME = { name: "Vorag", title: "The Ossuary Leviathan", line: VORAG_LAST_LINE };
