import { signature } from "./rites.js";
import { BaseBoss, arenaX, floorBox, worldCircle, tell, attackHit } from "./baseBoss.js";
import { directedStrike } from "../weapons.js";
import { WEAPONS } from "../armory.js";

function scaleShape(shape, ox, oy, sx, sy) {
  if (Array.isArray(shape)) return shape.map(part => scaleShape(part, ox, oy, sx, sy));
  if (shape.kind === "box") return {
    ...shape,
    x: ox + (shape.x - ox) * sx,
    y: oy + (shape.y - oy) * sy,
    w: shape.w * sx,
    h: shape.h * sy,
  };
  if (shape.kind === "circle") return {
    ...shape,
    x: ox + (shape.x - ox) * sx,
    y: oy + (shape.y - oy) * sy,
    r: shape.r * sx,
  };
  if (shape.kind === "capsule") return {
    ...shape,
    x: ox + (shape.x - ox) * sx,
    y: oy + (shape.y - oy) * sy,
    ex: ox + (shape.ex - ox) * sx,
    ey: oy + (shape.ey - oy) * sy,
    r: shape.r * sx,
  };
  if (shape.kind === "sector") return {
    ...shape,
    x: ox + (shape.x - ox) * sx,
    y: oy + (shape.y - oy) * sy,
    r: shape.r * sx,
    inner: shape.inner * sx,
  };
  return shape;
}

function mirroredShape(boss, data, frame, origin = boss.x) {
  const y = boss.floor - 10 * boss.sy;
  const shape = directedStrike(data.weaponId, frame, origin, y, data.face, false);
  return shape && scaleShape(shape, origin, y, boss.sx, boss.sy);
}

const borrow = () => ({
  id: "borrow",
  name: "Borrow",
  tell: 32,
  activeTicks: 12,
  recovery: 26,
  cue: "blade",
  prepare(boss, player) {
    const weaponId = Number.isInteger(player.weapon) ? player.weapon : 0;
    const weapon = WEAPONS[weaponId] ?? WEAPONS[0];
    const face = Math.sign(player.x - boss.x) || -1;
    boss.face = face;
    boss.mirroredWeapon = weaponId;
    return { weaponId, weapon, face, origin: boss.x };
  },
  telegraph(boss, player, data) {
    const reach = data.weapon.range * boss.sx;
    const x = data.face > 0 ? data.origin : data.origin - reach;
    return [tell({ kind: "box", x, y: boss.floor - 40 * boss.sy, w: reach, h: 30 * boss.sy },
      "gold", "The thread turns toward you")];
  },
  run(boss, player, data, age) {
    const hits = [];
    const span = data.weapon.frames[1];
    const frame = age <= span ? age : 0;
    if (frame) {
      const shape = mirroredShape(boss, data, frame);
      if (shape) hits.push(attackHit(shape, "borrow-" + frame, 8, { frontal: true, from: boss.x }));
    }
    if (boss.phase === 2 && age === 12) {
      const clone = mirroredShape(boss, data, Math.max(1, span), data.origin);
      if (clone) hits.push(attackHit(clone, "shadow-clone", 6, { from: data.origin }));
    }
    return { hazards: hits };
  },
});

const exchange = () => ({
  id: "exchange",
  name: "Exchange",
  tell: 30,
  activeTicks: 10,
  recovery: 28,
  cue: "organ",
  prepare(boss, player) {
    const center = boss.left + boss.width / 2;
    const destination = player.x < center ? 288 : 96;
    return { destination: arenaX(boss, destination) };
  },
  telegraph(boss, player, data) {
    return [tell(worldCircle(boss, data.destination, 24, 24), "gold", "Mirror print darkens")];
  },
  run(boss, player, data) {
    boss.x = data.destination;
    return { hazards: [attackHit(worldCircle(boss, data.destination, 24, 24), "exchange", 8)] };
  },
});

const afterimage = () => ({
  id: "afterimage",
  name: "Afterimage",
  tell: 40,
  activeTicks: 24,
  recovery: 30,
  cue: "bell",
  prepare(boss, player) {
    return { x: player.x, center: boss.left + boss.width / 2 };
  },
  telegraph(boss, player, data) {
    return [
      tell(worldCircle(boss, data.x, 0, 14), "gold", "First reflection"),
      tell(worldCircle(boss, data.x + Math.sign(data.center - data.x) * 20 * boss.sx, 0, 14), "gold", "Dotted second reflection"),
    ];
  },
  run(boss, player, data, age) {
    if (age <= 8) return { hazards: [attackHit(worldCircle(boss, data.x, 0, 14), "afterimage-first", 6)] };
    if (age >= 17 && age <= 24) {
      const second = data.x + Math.sign(data.center - data.x) * 20 * boss.sx;
      return { hazards: [attackHit(worldCircle(boss, second, 0, 14), "afterimage-second", 6)] };
    }
    return {};
  },
});

export class Syrinx extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "envy",
      name: "Syrinx",
      title: "Steward of the Borrowed Face",
      hp: 144,
      arena,
      cue,
      tint: [0.62, 0.6, 0.78, 1],
      bodyWidth: 32,
      bodyHeight: 110,
      rite: signature("envy"),
      attacks: [borrow(), exchange()],
      phaseTwo: [afterimage(), exchange(), borrow()],
    });
    this.mirroredWeapon = 0;
    this.scale = 1;
  }

  step(player) {
    this.scale = 0.90 + 0.10 * Math.max(0, Math.min(7, player.wornCount ?? 7)) / 7;
    this.bodyWidth = this.baseBodyWidth * this.sx * this.scale;
    this.bodyHeight = this.baseBodyHeight * this.sy * this.scale;
    return super.step(player);
  }
}
