import { Camera } from "../engine/camera.js";
import { hitsBox, rect } from "../engine/physics.js";
import { RELICS } from "./armory.js";
import { Player } from "./player.js";
import { buildRoom, portalAt, verticalExitAt } from "./rooms.js";

function stepTarget(target, player) {
  if (!target) return;
  target.tell = target.active = null;
  target.flash = Math.max(0, target.flash - 1);
  if (target.hp <= 0) {
    target.timer = 0;
    if (++target.reset === 90) {
      target.hp = 24;
      target.reset = 0;
    }
    return;
  }
  if (!target.timer) {
    if (Math.abs(player.x - target.x) > 52 || Math.abs(player.feet - target.feet) > 16) return;
    const direction = player.x < target.x ? -1 : 1;
    target.direction = direction;
    target.lane = rect(target.x + (direction < 0 ? -52 : 0), target.feet - 19, 52, 19);
  }
  target.timer++;
  if (target.timer <= 30) target.tell = target.lane;
  else if (target.timer <= 38) {
    target.active = target.lane;
    if (hitsBox(target.active, player.b)) player.hurt(8, target.x);
  } else if (target.timer === 94) target.timer = 0;
}

export class Practice {
  constructor(cue = () => {}, start = "chamber") {
    this.cue = cue;
    this.start = start;
    this.camera = new Camera();
    this.tick = 0;
    this.reset();
  }

  reset() {
    this.player = new Player({
      gates: RELICS.map(relic => relic.id), spent: {}, slots: [0, null], active: 0, hp: 3, soul: 0,
    }, this.cue);
    this.enter(this.start);
  }

  enter(id, fromPortal = false) {
    this.room = buildRoom(id);
    this.target = this.room.target;
    const { spawn, portals } = this.room;
    const portal = portals[0];
    const x = id === "chamber" && fromPortal ? portal.center - 28 : spawn.x;
    this.player.place(x, spawn.feet);
    this.player.b.facing = id === "chamber" && fromPortal ? -1 : 1;
    this.camera.reset(this.room, this.player);
    this.fallApex = this.player.feet;
    this.lastLanding = null;
  }

  // Carry the body, velocity and fall apex across a stacked-room edge.
  cross(id, edge) {
    const from = this.room;
    this.room = buildRoom(id);
    this.target = this.room.target;
    const shift = edge === "bottom" ? -from.height : this.room.height;
    this.player.b.y += shift;
    this.fallApex += shift;
    this.camera.reset(this.room, this.player);
  }

  step(input) {
    const { player, room, target, camera } = this;
    const { grounded, vy } = player.b;
    const feet = player.feet;
    this.tick++;
    player.step(input, room, target);
    stepTarget(target, player);

    if (player.b.grounded) {
      if (!grounded) {
        const distance = Math.max(0, player.feet - this.fallApex);
        this.lastLanding = { tick: this.tick, distance, shake: camera.land(distance) };
        this.cue("land");
      }
      this.fallApex = player.feet;
    } else {
      if (grounded || (vy >= 0 && player.b.vy < 0)) this.fallApex = feet;
      this.fallApex = Math.min(this.fallApex, player.feet);
      if (grounded && player.b.vy < 0) this.cue("jump");
    }

    const stop = player.hitStopMs;
    if (stop > 0) {
      player.hitStopMs = 0;
      camera.hit(player.impactX, stop >= 85);
    }
    if (player.hp <= 0) {
      this.reset();
    } else {
      const portal = portalAt(room, player);
      const edge = portal ? null : verticalExitAt(room, player);
      if (portal) this.enter(portal.destination, true);
      else if (edge) this.cross(edge.destination, edge.edge);
      else camera.follow(room, player);
    }
    return stop;
  }
}
