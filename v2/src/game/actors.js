// Actors (Milestone 3.2): the shared base for regular enemies and bosses. An actor has a body
// that falls and is pushed through the room's TileMap, a hurtbox the Vessel's strikes and pogo
// read (the same `box`, `hp`, `canTakeHit` contract as the practice target), contact damage, a
// knockback on each hit, a hit log for stagger, and a death that leaves it cleared for the
// current life (docs/design/WORLD.md: resting, dying or loading brings regular enemies back).
//
// Each kind supplies its numbers and an optional `think(actor, game)` that steers it; the
// Slag Warden (3.5) and Malakor (3.6) are kinds. Two plain kinds live here for the verifier.
import { MOVE, hitsBox, perTick, rect } from "../engine/physics.js";
import { MOTH, SENTINEL, mothInit, mothThink, sentinelBox, sentinelThink } from "./spire-actors.js";
import { BAILIFF, SCARAB, bailiffShielded, bailiffThink, scarabHarmless, scarabThink } from "./vault-actors.js";
import { CUSTODIAN, custodianThink } from "./cloister-actors.js";
import { MIRROR_MOTH, SENTRY, mirrorMothGone, mirrorMothHarmless, mirrorMothInit, mirrorMothThink, sentryBox, sentryHelmed, sentryShielded, sentryThink } from "./gardens-actors.js";
import { CENSER_MOTH, PENITENT, censerMothHarmless, censerMothInit, censerMothShielded, censerMothThink, penitentBox, penitentHelmed, penitentShielded, penitentThink } from "./sanctum-actors.js";
import { CRAWLER, LEECH, crawlerBox, crawlerHarmless, crawlerShut, crawlerThink, leechBox, leechHarmless, leechInit, leechThink, leechTight, leechUnder } from "./maw-actors.js";
import { V as OBEDIAH, OBEDIAH_FRAME, obediahDefeated, obediahGuarded, obediahHarmless, obediahInit, obediahSpend, obediahThink } from "./obediah.js";
import { V as SYRINX, SYRINX_FRAME, syrinxDefeated, syrinxFallen, syrinxGuarded, syrinxHarmless, syrinxInit, syrinxSpend, syrinxThink } from "./syrinx.js";
import { V as IGNIS, IGNIS_FRAME, ignisDefeated, ignisFallen, ignisGuarded, ignisHarmless, ignisShielded, ignisHelmed, ignisInit, ignisSpend, ignisThink } from "./ignis.js";
import { V as VESPERA, VESPERA_FRAME, vesperaDefeated, vesperaFallen, vesperaGuarded, vesperaHarmless, vesperaInit, vesperaSpend, vesperaThink } from "./vespera.js";
import { nehushtarHolds } from "./nehushtar-heights.js";
import { N as NEHUSHTAR, NEHUSHTAR_FRAME, nehushtarGuarded, nehushtarInit, nehushtarThink } from "./nehushtar.js";
import { V as VORAG, VORAG_FRAME, voragDefeated, voragFallen, voragGuarded, voragHarmless, voragHelmed, voragInit, voragSpend, voragThink } from "./vorag.js";
import { M as MALAKOR, MALAKOR_LAST_LINE, malakorBox, malakorDefeated, malakorGuarded, malakorInit, malakorSpend, malakorThink } from "./malakor.js";
import { A, AURELIA_FRAME, aureliaDefeated, aureliaFall, aureliaInit, aureliaSpend, aureliaThink } from "./aurelia.js";
import { V as MIDAS, MIDAS_FRAME, midasDefeated, midasGuarded, midasHarmless, midasInit, midasSpend, midasThink } from "./midas.js";

export const KNOCK_SPEED = 2.4;   // px per tick at the first tick of a knockback
export const KNOCK_TICKS = 8;
export const DEATH_TICKS = 30;    // the body lingers, fading, then leaves the room
export const STAGGER_WINDOW = 120; // ticks the hit log keeps (2 s; Malakor counts 5 hits in it)

export const KINDS = {
  // Stands still; touching it costs a Ward. 3 Oathblade hits.
  dummy: { w: 16, h: 24, hp: 60, contact: 1 },
  // Walks back and forth, turning at walls and ledges. 2 hits.
  walker: { w: 14, h: 18, hp: 40, contact: 1, speed: 0.5, think: patrol },
  // The Slag Warden (3.5, docs/design/BOSSES.md lead-up): a riveted ground patrol with a slow,
  // readable sweep of a spiked weight on a chain along the floor, the Chain-Sweep in miniature.
  // 4 Oathblade hits.
  warden: { w: 20, h: 28, hp: 80, contact: 1, speed: 0.4, think: warden },
  // The Gilded Spire's enemies (4.5c, spire-actors.js). 5 and 2 Oathblade hits.
  sentinel: { w: SENTINEL.w, h: SENTINEL.h, hp: SENTINEL.hp, contact: 1, heavy: true, think: sentinelThink, box: sentinelBox },
  moth: { w: MOTH.w, h: MOTH.h, hp: MOTH.hp, contact: 1, heavy: true, kinematic: true, think: mothThink, init: mothInit },
  // The Vault's enemies (4.6c, vault-actors.js). 5 and 2 Oathblade hits. The Bailiff's shield turns
  // strikes from the front; the Scarab on its back is harmless to touch.
  bailiff: { w: BAILIFF.w, h: BAILIFF.h, hp: BAILIFF.hp, contact: 1, heavy: true, think: bailiffThink, shield: bailiffShielded },
  scarab: { w: SCARAB.w, h: SCARAB.h, hp: SCARAB.hp, contact: 1, heavy: true, think: scarabThink, harmless: scarabHarmless },
  // The Cloister's enemy (4.7c, cloister-actors.js). 5 Oathblade hits. The Bell Moth returns as `moth`.
  custodian: { w: CUSTODIAN.w, h: CUSTODIAN.h, hp: CUSTODIAN.hp, contact: 1, heavy: true, think: custodianThink },
  // The Gardens' enemies (4.8c, gardens-actors.js). 4 and 2 Oathblade hits. The Sentry's guard turns
  // strikes from the front; the Moth is harmless while it is only a line.
  "glass-sentry": { w: SENTRY.w, h: SENTRY.h, hp: SENTRY.hp, contact: 1, heavy: true, think: sentryThink, box: sentryBox, shield: sentryShielded, helm: sentryHelmed },
  "mirror-moth": { w: MIRROR_MOTH.w, h: MIRROR_MOTH.h, hp: MIRROR_MOTH.hp, contact: 1, heavy: true, kinematic: true, think: mirrorMothThink, init: mirrorMothInit, harmless: mirrorMothHarmless, guarded: mirrorMothGone },
  // The Sanctum's enemies (4.9c, sanctum-actors.js). 4 and 2 Oathblade hits. The Penitent hunts by
  // sound, and its wax turns blows once it has heard; the Moth turns them while it hauls, and is
  // harmless while its censer drags it down.
  penitent: { w: PENITENT.w, h: PENITENT.h, hp: PENITENT.hp, contact: 1, heavy: true, think: penitentThink, box: penitentBox, helm: penitentHelmed, shield: penitentShielded },
  "censer-moth": { w: CENSER_MOTH.w, h: CENSER_MOTH.h, hp: CENSER_MOTH.hp, contact: 1, heavy: true, kinematic: true, think: censerMothThink, init: censerMothInit, harmless: censerMothHarmless, shield: censerMothShielded, helm: censerMothShielded },
  // The Maw's enemies (4.10c, maw-actors.js). 4 Oathblade hits each. The Crawler's ribs turn every blow
  // while they are shut, and it is harmless with its teeth in the floor; the Leech is out of reach under
  // the water, and harmless there and while it lies spent; standing, its hide
  // turns blows.
  "rib-crawler": { w: CRAWLER.w, h: CRAWLER.h, hp: CRAWLER.hp, contact: 1, heavy: true, think: crawlerThink, box: crawlerBox, shield: crawlerShut, helm: crawlerShut, harmless: crawlerHarmless },
  "cistern-leech": { w: LEECH.w, h: LEECH.h, hp: LEECH.hp, contact: 1, heavy: true, kinematic: true, think: leechThink, init: leechInit, box: leechBox, harmless: leechHarmless, guarded: leechUnder, shield: leechTight, helm: leechTight },
  aurelia: { w: A.standing[0], h: A.standing[1], hp: A.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: AURELIA_FRAME, init: aureliaInit, think: aureliaThink, onDeath: aureliaDefeated, fallen: aureliaFall,
    guarded: a => a.state === "dormant", spend: aureliaSpend, claim: true },
  // Midas-Vane (4.6d): the Vault's Keeper. His claim (the Crown of Greed) joins in 4.6e.
  midas: { w: MIDAS.w, h: MIDAS.h, hp: MIDAS.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: MIDAS_FRAME, think: midasThink, onDeath: midasDefeated, init: midasInit, guarded: midasGuarded, spend: midasSpend, harmless: midasHarmless, claim: true },
  // Obediah (4.7d): the Cloister's Keeper. His claim (4.7e) gives the Quiet Clapper.
  obediah: { w: OBEDIAH.w, h: OBEDIAH.h, hp: OBEDIAH.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: OBEDIAH_FRAME, think: obediahThink, onDeath: obediahDefeated, init: obediahInit, guarded: obediahGuarded, spend: obediahSpend, harmless: obediahHarmless, claim: true },
  // Syrinx (4.8d): the Gardens' Keeper. Her claim (4.8e) gives the Back of the Glass.
  syrinx: { w: SYRINX.w, h: SYRINX.h, hp: SYRINX.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: SYRINX_FRAME, think: syrinxThink, onDeath: syrinxDefeated, fallen: syrinxFallen, init: syrinxInit, guarded: syrinxGuarded, spend: syrinxSpend, harmless: syrinxHarmless, claim: true },
  // Ignis (4.9d): the Sanctum's Keeper. Her claim (4.9e) gives the Wick End.
  ignis: { w: IGNIS.w, h: IGNIS.h, hp: IGNIS.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: IGNIS_FRAME, think: ignisThink, onDeath: ignisDefeated, fallen: ignisFallen, init: ignisInit, guarded: ignisGuarded, spend: ignisSpend, harmless: ignisHarmless, helm: ignisHelmed, shield: ignisShielded, claim: true },
  // Vorag (4.10d): the Maw's Keeper. His claim (4.10e) gives the Supper Token. Out of reach only under the water; the lids on his back turn a pogo.
  vorag: { w: VORAG.w, h: VORAG.h, hp: VORAG.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: VORAG_FRAME, think: voragThink, onDeath: voragDefeated, fallen: voragFallen, init: voragInit, guarded: voragGuarded, spend: voragSpend, harmless: voragHarmless, helm: voragHelmed, claim: true },
  // Vespera (5.5): no Keeper, and no claim. What became of her is saved as `vespera` (practice.js settleVespera).
  // Nehushtar (5.9a): his touch does no harm, and in these three phases he cannot be brought down.
  nehushtar: { w: NEHUSHTAR.w, h: NEHUSHTAR.h, hp: NEHUSHTAR.hp, contact: 0, heavy: true, kinematic: true, boss: true,
    frame: NEHUSHTAR_FRAME, think: nehushtarThink, init: nehushtarInit, guarded: nehushtarGuarded, harmless: () => true, holds: nehushtarHolds },
  vespera: { w: VESPERA.w, h: VESPERA.h, hp: VESPERA.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: VESPERA_FRAME, think: vesperaThink, onDeath: vesperaDefeated, fallen: vesperaFallen, init: vesperaInit, guarded: vesperaGuarded, spend: vesperaSpend, harmless: vesperaHarmless },
  // Malakor (3.6): a boss with a kinematic body (malakor.js moves it), never knocked back.
  malakor: { w: MALAKOR.w, h: MALAKOR.h, hp: MALAKOR.hp, contact: 1, heavy: true, kinematic: true, boss: true,
    frame: { name: "Malakor", title: "The Iron Executioner", line: MALAKOR_LAST_LINE }, claim: true,
    think: malakorThink, onDeath: malakorDefeated, init: malakorInit, guarded: malakorGuarded, spend: malakorSpend, box: malakorBox },
};

// The Warden's sweep, in ticks and px. It senses the Vessel on its own floor in front of it,
// holds its ground, whirls its spiked weight overhead (the tell), then flings it along the floor on
// its chain from its front edge (8 px tall) until the chain's reach, a wall or the floor's end. It
// reels the weight back harmlessly and stands bent over the slack chain (the punish), then waits
// out a cooldown. (Named rake in the code from the 3.5 lock; the owner ruled it is not a rake.)
export const WARDEN = {
  tell: 30, speed: 6, reach: 84, hold: 4, back: 10, recover: 48, cooldown: 24,
  sense: 104, band: 40, turn: 24, height: 8,
};

export class Actor {
  constructor({ id, kind, x, feet, face = -1, patrol = null }) {
    const k = KINDS[kind];
    if (!k) throw new Error(`Unknown actor kind ${kind}`);
    Object.assign(this, {
      id, kind, spec: k, spawn: { x, feet, face }, patrol,
      b: { x: x - k.w / 2, y: feet - k.h, w: k.w, h: k.h, vx: 0, vy: 0, grounded: false },
      hp: k.hp, maxHp: k.hp, lastHp: k.hp, face, flash: 0, age: 0,
      alive: true, dying: 0, knock: 0, knockDir: 0, hits: [], state: null, timer: 0,
    });
    k.init?.(this);
  }

  get x() { return this.b.x + this.b.w / 2; }
  get feet() { return this.b.y + this.b.h; }
  get box() { return this.spec.box ? this.spec.box(this) : rect(this.b.x, this.b.y, this.b.w, this.b.h); }
  // A kind may be out of reach for a while (Malakor before the reveal and through the roar).
  get canTakeHit() { return this.alive && !this.spec.guarded?.(this); }
  // A shield turns the Vessel's strikes (weapons.js strikeTarget) unless the weapon pierces it.
  get shielded() { return Boolean(this.spec.shield?.(this)); }
  // A guarded head turns the pogo too (player.js); most kinds have none.
  get helmed() { return Boolean(this.spec.helm?.(this)); }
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
    if (this.hp <= 0 && this.spec.holds?.(this, game)) return;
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
    if (!this.alive) { this.spec.fallen?.(this); this.dying--; return; }
    if (this.spec.think && !this.knock) this.spec.think(this, game);
    if (this.spec.kinematic) {
      if (this.spec.contact && !this.spec.harmless?.(this) && hitsBox(this.box, player.b)) player.hurt(this.spec.contact * 8, this.x, false);
      return;
    }
    // Gravity, then the knockback (decaying) and the kind's own walk, through the room's tiles.
    this.b.vy = Math.min(perTick(MOVE.maxFall), this.b.vy + perTick(MOVE.gravity) / 60);
    let dx = this.b.vx;
    if (this.knock) { dx = this.knockDir * KNOCK_SPEED * (this.knock / KNOCK_TICKS); this.knock--; }
    const contact = room.map.move(this.b, dx, this.b.vy);
    this.b.grounded = contact.grounded;
    if (contact.grounded || contact.ceiling) this.b.vy = 0;
    // Contact costs one Ward (never blockable); the Vessel's hurt immunity covers repeats.
    if (this.spec.contact && !this.spec.harmless?.(this) && hitsBox(this.box, player.b)) player.hurt(this.spec.contact * 8, this.x, false);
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

// Solid tile under the point (x, y).
function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
// How far the weight runs from the Warden's front edge before a wall or the floor's end.
export function rakeReach(actor, map) {
  const front = actor.face > 0 ? actor.b.x + actor.b.w : actor.b.x;
  let d = 0;
  while (d < WARDEN.reach) {
    const x = front + actor.face * (d + 2);
    if (solidAt(map, x, actor.feet - 4) || !solidAt(map, x, actor.feet + 1)) break;
    d += 2;
  }
  return d;
}
// The weight's hit box while it runs along the floor (null when it is not out).
export function sweepBox(actor) {
  if (actor.state !== "sweep" || !actor.rake) return null;
  const front = actor.face > 0 ? actor.b.x + actor.b.w : actor.b.x;
  return rect(actor.face > 0 ? front : front - actor.rake, actor.feet - WARDEN.height, actor.rake, WARDEN.height);
}

function enter(actor, state) { actor.state = state; actor.timer = 0; }

function warden(actor, game) {
  const { player, room } = game, W = WARDEN;
  actor.state ??= "patrol";
  actor.timer++;
  actor.b.vx = 0;
  const dx = player.x - actor.x;
  const inBand = player.hp > 0 && player.feet >= actor.feet - W.band && player.feet <= actor.feet + 4;
  const near = inBand && Math.abs(dx) < W.sense + actor.b.w / 2;
  const ahead = Math.sign(dx) === actor.face;
  switch (actor.state) {
    case "patrol": {
      actor.cool = Math.max(0, (actor.cool ?? 0) - 1);
      if (near && ahead) {
        actor.turning = 0;
        // Holds its ground facing the Vessel; tells once the cooldown is out.
        if (!actor.cool) { enter(actor, "tell"); game.cue("warden-tell", { x: actor.x }); }
        break;
      }
      if (near) {
        // A slow turn, feet planted: standing behind it is the safe, aggressive spot.
        if (++actor.turning >= W.turn) { actor.face = -actor.face; actor.turning = 0; }
        break;
      }
      actor.turning = 0;
      const [a, b] = actor.patrol ?? [-Infinity, Infinity];
      const ahead2 = actor.face > 0 ? actor.b.x + actor.b.w + 1 : actor.b.x - 1;
      const blocked = room.map.wallAt(actor.b, actor.face) || !solidAt(room.map, ahead2, actor.feet + 1);
      if (actor.b.grounded && (blocked || (actor.face > 0 && actor.x >= b) || (actor.face < 0 && actor.x <= a))) actor.face = -actor.face;
      actor.b.vx = actor.b.grounded ? actor.face * actor.spec.speed : 0;
      break;
    }
    case "tell":
      if (actor.timer >= W.tell) {
        actor.reach = rakeReach(actor, room.map);
        actor.rake = 0;
        enter(actor, "sweep");
        game.cue("warden-sweep", { x: actor.x });
      }
      break;
    case "sweep":
      actor.rake = Math.min(actor.reach, W.speed * actor.timer);
      if (actor.timer >= Math.ceil(actor.reach / W.speed) + W.hold) enter(actor, "retract");
      break;
    case "retract":
      actor.rake = Math.max(0, actor.reach * (1 - actor.timer / W.back));
      if (actor.timer >= W.back) { actor.rake = 0; enter(actor, "recover"); }
      break;
    case "recover":
      if (actor.timer >= W.recover) { enter(actor, "patrol"); actor.cool = W.cooldown; }
      break;
  }
  const sweep = sweepBox(actor);
  if (sweep && hitsBox(sweep, player.b)) player.hurt(8, actor.x);
}

// The actors to place in a room: its authored specs, less those cleared this life.
export function spawnActors(room, cleared, spent = new Set()) {
  // A fallen Keeper (`spent`) is placed as he was left, kneeling and out of the fight (3.7).
  return (room.actorSpecs ?? []).flatMap(s => {
    const key = actorKey(room.id, s.id);
    if (spent.has(key) && KINDS[s.kind].spend) { const a = new Actor(s); KINDS[s.kind].spend(a, room); return [a]; }
    return cleared.has(key) || spent.has(key) ? [] : [new Actor(s)];
  });
}
export const actorKey = (roomId, id) => `${roomId}:${id}`;
