// Actors (Milestone 3.2): the shared base for regular enemies and bosses. An actor has a body
// that falls and is pushed through the room's TileMap, a hurtbox the Vessel's strikes and pogo
// read (the same `box`, `hp`, `canTakeHit` contract as the practice target), contact damage, a
// knockback on each hit, a hit log for stagger, and a death that leaves it cleared for the
// current life (docs/design/WORLD.md: resting, dying or loading brings regular enemies back).
//
// Each kind supplies its numbers and an optional `think(actor, game)` that steers it; the
// Slag Warden (3.5) and Malakor (3.6) are kinds. Two plain kinds live here for the verifier.
import { MOVE, hitsBox, perTick, rect } from "../engine/physics.js";

export const KNOCK_SPEED = 2.4;   // px per tick at the first tick of a knockback
export const KNOCK_TICKS = 8;
export const DEATH_TICKS = 30;    // the body lingers, fading, then leaves the room
export const STAGGER_WINDOW = 120; // ticks the hit log keeps (2 s; Malakor counts 5 hits in it)

export const KINDS = {
  // Stands still; touching it costs a Ward. 3 Oathblade hits.
  dummy: { w: 16, h: 24, hp: 60, contact: 1 },
  // Walks back and forth, turning at walls and ledges. 2 hits.
  walker: { w: 14, h: 18, hp: 40, contact: 1, speed: 0.5, think: patrol },
};

export class Actor {
  constructor({ id, kind, x, feet, face = -1 }) {
    const k = KINDS[kind];
    if (!k) throw new Error(`Unknown actor kind ${kind}`);
    Object.assign(this, {
      id, kind, spec: k, spawn: { x, feet, face },
      b: { x: x - k.w / 2, y: feet - k.h, w: k.w, h: k.h, vx: 0, vy: 0, grounded: false },
      hp: k.hp, maxHp: k.hp, lastHp: k.hp, face, flash: 0, age: 0,
      alive: true, dying: 0, knock: 0, knockDir: 0, hits: [], state: null, timer: 0,
    });
  }

  get x() { return this.b.x + this.b.w / 2; }
  get feet() { return this.b.y + this.b.h; }
  get box() { return rect(this.b.x, this.b.y, this.b.w, this.b.h); }
  get canTakeHit() { return this.alive; }
  // Gone from the room: dead and faded out.
  get gone() { return !this.alive && this.dying <= 0; }

  // A hit landed this tick if hp dropped since the last step (Player.hit lowers hp and sets
  // flash). Heavy kinds take no knockback.
  react(game) {
    if (this.hp >= this.lastHp) return;
    this.lastHp = this.hp;
    this.hits.push(game.tick);
    const from = game.player.x;
    if (!this.spec.heavy) {
      this.knockDir = Math.sign(this.x - from) || -game.player.b.facing;
      this.knock = KNOCK_TICKS;
    }
    if (this.hp <= 0) {
      this.alive = false;
      this.dying = DEATH_TICKS;
      this.spec.onDeath?.(this, game);
      game.cue("fell", { kind: this.kind });
    }
  }

  step(game) {
    const { room, player } = game;
    this.age++;
    this.flash = Math.max(0, this.flash - 1);
    this.react(game);
    this.hits = this.hits.filter(t => game.tick - t < STAGGER_WINDOW);
    if (!this.alive) { this.dying--; return; }
    if (this.spec.think && !this.knock) this.spec.think(this, game);
    // Gravity, then the knockback (decaying) and the kind's own walk, through the room's tiles.
    this.b.vy = Math.min(perTick(MOVE.maxFall), this.b.vy + perTick(MOVE.gravity) / 60);
    let dx = this.b.vx;
    if (this.knock) { dx = this.knockDir * KNOCK_SPEED * (this.knock / KNOCK_TICKS); this.knock--; }
    const contact = room.map.move(this.b, dx, this.b.vy);
    this.b.grounded = contact.grounded;
    if (contact.grounded || contact.ceiling) this.b.vy = 0;
    // Contact costs one Ward (never blockable); the Vessel's hurt immunity covers repeats.
    if (this.spec.contact && hitsBox(this.box, player.b)) player.hurt(this.spec.contact * 8, this.x, false);
  }

  // Hits taken in the last `ticks` ticks (for stagger: 5 within 120 makes Malakor kneel).
  recentHits(tick, ticks = STAGGER_WINDOW) { return this.hits.filter(t => tick - t < ticks).length; }
}

// Walk forward; turn at a wall or where the floor ends a step ahead.
function patrol(actor, game) {
  const { map } = game.room;
  const ahead = actor.face > 0 ? actor.b.x + actor.b.w + 1 : actor.b.x - 1;
  const wall = map.wallAt(actor.b, actor.face);
  const floor = map.floorBelow(ahead, actor.feet, 4) < actor.feet + 4;
  if (actor.b.grounded && (wall || !floor)) actor.face = -actor.face;
  actor.b.vx = actor.b.grounded ? actor.face * actor.spec.speed : 0;
}

// The actors to place in a room: its authored specs, less those cleared this life.
export function spawnActors(room, cleared) {
  return (room.actorSpecs ?? []).filter(s => !cleared.has(actorKey(room.id, s.id))).map(s => new Actor(s));
}
export const actorKey = (roomId, id) => `${roomId}:${id}`;
