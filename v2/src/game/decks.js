// Moving decks (docs/design/QUARRY-REBUILD.md, docs/design/WINGS-REBUILD.md): ore carts that run sideways, hoists that run
// up and down, great bells that swing, clockwork steps, and the Vault's pans, which answer the Vessel's own weight. A deck is a one-way ledge that carries whoever stands on it. A cart's, hoist's, bell's or step's place depends only on the room's age,
// so it runs by itself and always comes back; an empty pan always goes back to rest. Every deck moves in whole pixels, so the Vessel never jitters on it.
import { hitsBox, rect } from "../engine/physics.js";
import { WEAPONS } from "./armory.js";
import { directedStrike } from "./weapons.js";

export const DECK = { cart: { speed: 1.5, wait: 56, h: 12 }, hoist: { speed: 1.5, wait: 56, h: 8 } };
const HEARD = 330; // px either side of the Vessel within which a stop is heard

export class Deck {
  // `from` and `to` are the deck's left x (a cart) or top y (a hoist) at its two stops; it starts at `from`.
  constructor({ id, kind, x, y, w, from, to, phase = 0, speed = DECK[kind].speed }) {
    const travel = Math.abs(to - from);
    Object.assign(this, { id, kind, w, h: DECK[kind].h, from, to, phase, speed, travel, run: Math.ceil(travel / speed), wait: DECK[kind].wait, x, y });
    this.cycle = 2 * (this.run + this.wait);
    Object.assign(this, this.at(0));
    this.shelf = { ...rect(this.x, this.y, w, 4), deck: this };
  }
  // Which stop it stands at ("from", "to", or null between them), and for how many ticks more.
  stop(age) {
    const t = (age + this.phase) % this.cycle;
    if (t < this.wait) return { at: "from", left: this.wait - t };
    if (t >= this.wait + this.run && t < 2 * this.wait + this.run) return { at: "to", left: 2 * this.wait + this.run - t };
    return { at: null, left: 0 };
  }
  at(age) {
    const t = (age + this.phase) % this.cycle, { wait, run, travel, speed } = this;
    const out = t < wait ? 0 : t < wait + run ? Math.min(travel, Math.floor((t - wait) * speed))
      : t < 2 * wait + run ? travel : Math.max(0, travel - Math.floor((t - 2 * wait - run) * speed));
    const place = this.from + Math.sign(this.to - this.from) * out;
    return this.kind === "cart" ? { x: place, y: this.y } : { x: this.x, y: place };
  }
}

// What every deck shares: a place, a width, and the one-way ledge under the rider's feet.
class Mover {
  constructor(kind, h, spec, place) {
    Object.assign(this, spec, { kind, h }, place);
    this.shelf = { ...rect(this.x, this.y, this.w, 4), deck: this };
  }
  stop() { return { at: null, left: 0 }; }
}

// A great bell on its yoke, swinging: `x` is the middle of its swing, `y` its crown at rest. Stand on its shoulder, or pogo off it.
export const BELL = { period: 220, h: 40, lift: 5 };
class Bell extends Mover {
  constructor(s) {
    const spec = { phase: 0, period: BELL.period, ...s, mid: s.x, crown: s.y, canTakeHit: false };
    super("bell", BELL.h, spec, Bell.place(spec, 0));
  }
  static place(d, age) {
    const k = Math.sin((age + d.phase) / d.period * 2 * Math.PI);
    return { x: Math.round(d.mid + d.swing * k - d.w / 2), y: d.crown - Math.round(BELL.lift * k * k) };
  }
  at(age) { return Bell.place(this, age); }
  get box() { return rect(this.x, this.y, this.w, this.h); }
  get pogoAnchors() { return [{ id: this.id, x: this.x + this.w / 2, y: this.y, radius: this.w / 2, h: this.h }]; }
}

// A clockwork step: it goes `beats` strides from (x, y) to (tx, ty), one a beat, waits there, and rewinds in one run.
export const STEP = { move: 8, still: 18, hold: 60, rewind: 40, rest: 60 };
class Clock extends Mover {
  constructor(s) {
    const spec = { phase: 0, tx: s.x, ty: s.y, ...s, x0: s.x, y0: s.y };
    spec.beat = STEP.move + STEP.still;
    spec.cycle = STEP.rest + spec.beats * spec.beat + STEP.hold + STEP.rewind;
    super("clock", 10, spec, { x: s.x, y: s.y });
  }
  // How far along its way it is, 0 to 1.
  along(age) {
    let t = (age + this.phase) % this.cycle;
    if (t < STEP.rest) return 0;
    if ((t -= STEP.rest) < this.beats * this.beat) return (Math.floor(t / this.beat) + Math.min(1, (t % this.beat + 1) / STEP.move)) / this.beats;
    if ((t -= this.beats * this.beat) < STEP.hold) return 1;
    return 1 - (t - STEP.hold + 1) / STEP.rewind;
  }
  at(age) { const k = this.along(age); return { x: Math.round(this.x0 + (this.tx - this.x0) * k), y: Math.round(this.y0 + (this.ty - this.y0) * k) }; }
  stop(age) {
    const t = (age + this.phase) % this.cycle, end = STEP.rest + this.beats * this.beat;
    if (t < STEP.rest) return { at: "from", left: STEP.rest - t };
    if (t >= end - STEP.still && t < end + STEP.hold) return { at: "to", left: end + STEP.hold - t };
    return { at: null, left: 0 };
  }
  sound(age) {
    const t = (age + this.phase) % this.cycle, end = STEP.rest + this.beats * this.beat;
    return t >= STEP.rest && t < end && (t - STEP.rest) % this.beat === 0 ? "clock-step" : t === end + STEP.hold ? "clock-rewind" : null;
  }
}

// A great scale: two pans on one beam. The pan stood on sinks as the other rises, a pixel every other tick, to `range`
// px either side of level; left alone it comes level again.
class Beam {
  constructor(range) { this.range = range; this.tilt = 0; this.age = -1; }
  step(age, load) {
    if (this.age === age) return;
    this.age = age;
    const want = load * this.range;
    if (age % 2 === 0 && this.tilt !== want) this.tilt += Math.sign(want - this.tilt);
  }
}
class Pan extends Mover {
  constructor(s, beam) { super("pan", 8, { ...s, level: s.y, beam }, { x: s.x, y: s.y }); }
  next() { return { x: this.x, y: this.level + this.side * this.beam.tilt }; }
}

// A gold lift: a pan that rests at the bottom. Strike the sack of gold beside it and its counterweight fills: the pan
// goes up, waits, and as the gold runs out comes down again by itself.
export const LIFT_PAN = { pour: 24, hold: 170, speed: 2 };
class GoldLift extends Mover {
  constructor(s) { super("lift", 8, { ...s, low: s.y, state: "rest", timer: 0, struckAt: -99 }, { x: s.x, y: s.y }); }
  get box() { return rect(this.sack.x - 9, this.sack.y - 12, 18, 24); }
  next(age, game) {
    this.timer++;
    let y = this.y;
    if (this.state === "rest" && blade(game.player, this.box)) { this.state = "pour"; this.timer = 0; this.struckAt = age; game.cue("gold-pour", { x: this.x }); }
    else if (this.state === "pour" && this.timer >= LIFT_PAN.pour) this.state = "rise";
    else if (this.state === "rise") { y = Math.max(this.top, y - LIFT_PAN.speed); if (y === this.top) { this.state = "hold"; this.timer = 0; game.cue("hoist-stop", { x: this.x }); } }
    else if (this.state === "hold" && this.timer >= LIFT_PAN.hold) this.state = "fall";
    else if (this.state === "fall") { y = Math.min(this.low, y + LIFT_PAN.speed); if (y === this.low) { this.state = "rest"; game.cue("hoist-stop", { x: this.x }); } }
    return { x: this.x, y };
  }
}
// The Vessel's blade on a thing.
function blade(p, box) {
  const act = p.action;
  if (act?.kind !== "slash") return false;
  const [wind, live] = WEAPONS[act.id]?.frames ?? [4, 5], at = act.age - wind;
  if (at < 1 || at > live) return false;
  const cut = directedStrike(act.id, Math.max(1, Math.min(5, Math.round(at / live * 5))), p.x, p.centerY, act.face, act.up);
  return Boolean(cut) && hitsBox(cut, box);
}

// A scale's spec makes two decks; every other spec makes one.
export const makeDecks = (specs = []) => specs.flatMap(s => {
  if (s.kind === "bell") return [new Bell(s)];
  if (s.kind === "clock") return [new Clock(s)];
  if (s.kind === "lift") return [new GoldLift(s)];
  if (s.kind === "scale") {
    const beam = new Beam(s.range);
    return [["west", 1, s.west], ["east", -1, s.east]].map(([end, side, x]) => new Pan({ id: `${s.id}-${end}`, scale: s, side, x, y: s.y, w: s.w }, beam));
  }
  return [new Deck(s)];
});
export const onDeck = (room, player) => (room.decks ?? []).find(d => player.b.grounded && Math.abs(player.feet - d.shelf.y) < 0.01
  && player.b.x + player.b.w > d.shelf.x && player.b.x < d.shelf.x + d.w) ?? null;

// Before the Vessel's own step: every deck moves to its next place and takes its rider along. A falling body that a
// rising deck passes in the same tick is caught by it.
export function stepDecks(game) {
  const { room, player } = game, { b } = player, age = (room.age ?? 0) + 1;
  if (!room.decks?.length) return;
  const rider = onDeck(room, player);
  for (const d of room.decks) {
    if (d.kind === "pan") d.beam.step(age, rider?.beam === d.beam ? rider.side : 0);
    const to = d.next ? d.next(age, game) : d.at(age), dx = to.x - d.x, dy = to.y - d.y, was = d.shelf.y;
    Object.assign(d, to);
    d.shelf.x = to.x; d.shelf.y = to.y;
    if (d === rider) {
      if (dx) room.map.move(b, dx, 0);
      if (dy) b.y = to.y - b.h;
    } else if (dy < 0 && b.vy >= 0 && !player.ladder && player.feet <= was + 0.01 && player.feet > to.y && b.x + b.w > d.x && b.x < d.x + d.w) b.y = to.y - b.h;
    if (d.kind === "bell") {
      if (player.pogoHitId === d.id || (rider === d && !d.ridden)) game.cue("toll", { x: d.x, note: d.phase ? 1 : 0, high: d.crown < 200 });
      d.ridden = rider === d;
    }
    const sound = d.sound?.(age);
    if (sound && Math.abs(d.x + d.w / 2 - player.x) < HEARD) game.cue(sound, { x: d.x, beat: Math.round(d.along(age) * d.beats), last: d.along(age) * d.beats > d.beats - 1 });
    if ((d.kind === "cart" || d.kind === "hoist") && (dx || dy) && d.stop(age).at && Math.abs(d.x + d.w / 2 - player.x) < HEARD) {
      if (d.kind === "cart") game.cue("cart-bump", { x: d.x });
      else game.cue("hoist-stop", { x: d.x });
    }
  }
}
