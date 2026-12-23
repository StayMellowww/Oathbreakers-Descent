// Moving decks (the Quarry's rebuild, docs/design/QUARRY-REBUILD.md): ore carts that run sideways and hoists that run
// up and down. A deck is a one-way ledge that carries whoever stands on it. Its place depends only on the room's age,
// so it runs by itself and always comes back, and it moves in whole pixels, so the Vessel never jitters on it.
import { rect } from "../engine/physics.js";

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

export const makeDecks = (specs = []) => specs.map(s => new Deck(s));
export const onDeck = (room, player) => (room.decks ?? []).find(d => player.b.grounded && Math.abs(player.feet - d.shelf.y) < 0.01
  && player.b.x + player.b.w > d.shelf.x && player.b.x < d.shelf.x + d.w) ?? null;

// Before the Vessel's own step: every deck moves to its next place and takes its rider along. A falling body that a
// rising deck passes in the same tick is caught by it.
export function stepDecks(game) {
  const { room, player } = game, { b } = player, age = (room.age ?? 0) + 1;
  if (!room.decks?.length) return;
  const rider = onDeck(room, player);
  for (const d of room.decks) {
    const to = d.at(age), dx = to.x - d.x, dy = to.y - d.y, was = d.shelf.y;
    Object.assign(d, to);
    d.shelf.x = to.x; d.shelf.y = to.y;
    if (d === rider) {
      if (dx) room.map.move(b, dx, 0);
      if (dy) b.y = to.y - b.h;
    } else if (dy < 0 && b.vy >= 0 && !player.ladder && player.feet <= was + 0.01 && player.feet > to.y && b.x + b.w > d.x && b.x < d.x + d.w) b.y = to.y - b.h;
    if ((dx || dy) && d.stop(age).at && Math.abs(d.x + d.w / 2 - player.x) < HEARD) {
      if (d.kind === "cart") game.cue("cart-bump", { x: d.x });
      else game.cue("hoist-stop", { x: d.x });
    }
  }
}
