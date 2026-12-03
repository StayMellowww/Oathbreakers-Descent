import { signature } from "./rites.js";
import { BaseBoss, arenaX, floorBox, worldFloorBox, tell, attackHit } from "./baseBoss.js";

const reap = () => ({
  id: "reap",
  name: "Reap",
  tell: 30,
  activeTicks: 12,
  recovery: 26,
  cue: "whip",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { x: player.x, bright: !player.has("lantern") };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.x, 0, 38, 16), data.bright ? "flame" : "gold", "Thorn crescent")];
  },
  run(boss, player, data) {
    return { hazards: [attackHit(worldFloorBox(boss, data.x, 0, 38, 16), "reap", 8, { from: boss.x, frontal: true })] };
  },
});

const procession = () => ({
  id: "procession",
  name: "Procession",
  tell: 36,
  activeTicks: 36,
  recovery: 28,
  cue: "organ",
  prepare(boss, player) {
    const direction = player.x < boss.x ? -1 : 1;
    return {
      origin: direction < 0 ? arenaX(boss, 360) : arenaX(boss, 24),
      direction,
      initialDirection: direction,
      reverseX: null,
      orbs: [],
    };
  },
  telegraph(boss, player, data) {
    return [0, 8, 16].map(i => tell(
      worldFloorBox(boss, data.origin + data.direction * i * boss.sx, 0, 8, 8),
      boss.rimPlayer ? "flame" : "gold",
      "Wax pilgrims bow",
    ));
  },
  run(boss, player, data, age) {
    if (boss.phase === 2 && age === 19) {
      data.reverseX = data.origin + data.direction * 19 * 2 * boss.sx;
      data.direction *= -1;
      boss.cue("whip");
    }
    const hazards = [0, 8, 16].map((spacing, i) => {
      const x = age <= 19 || data.reverseX===null
        ? data.origin + data.initialDirection * (age * 2 + spacing) * boss.sx
        : data.reverseX + data.initialDirection * spacing * boss.sx + data.direction * (age - 19) * 2 * boss.sx;
      return attackHit(worldFloorBox(boss, x, 0, 8, 8), "pilgrim-" + i, 6);
    });
    if ([8, 20, 32].includes(age)) {
      const direction = Math.sign(player.x - boss.x) || -1;
      data.orbs.push({
        x: arenaX(boss, direction < 0 ? 360 : 24),
        direction,
        id: "flame-" + age,
      });
    }
    data.orbs = data.orbs.filter(orb => orb.x >= boss.left && orb.x <= boss.right);
    for (const orb of data.orbs) {
      orb.x += orb.direction * 2.4 * boss.sx;
      hazards.push(attackHit(worldFloorBox(boss, orb.x, 34, 8, 8), orb.id, 6));
    }
    return { hazards };
  },
});

const kindle = () => ({
  id: "kindle",
  name: "Kindle",
  tell: 40,
  activeTicks: 32,
  recovery: 30,
  cue: "bell",
  prepare(boss, player) {
    return { beds: [120, 264], bright: !player.has("lantern") };
  },
  telegraph(boss, player, data) {
    return data.beds.map(x => tell(
      floorBox(boss, x - 12, 0, 24, 16),
      data.bright ? "flame" : "orange",
      "Wax bed weeps",
    ));
  },
  run(boss, player, data) {
    boss.shroud = data.bright ? 0.18 : 0.38;
    boss.rimPlayer = data.bright;
    return {
      hazards: data.beds.map((x, i) => attackHit(
        floorBox(boss, x - 12, 0, 24, 16),
        "kindle-" + i,
        6,
      )),
    };
  },
});

export class Ignis extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "lust",
      name: "Ignis",
      title: "Keeper of the Last Wick",
      hp: 156,
      arena,
      cue,
      tint: [1.35, 0.62, 0.33, 1],
      bodyWidth: 44,
      bodyHeight: 107,
      rite: signature("lust"),
      attacks: [procession(), reap()],
      phaseTwo: [kindle(), reap(), procession()],
    });
  }

  step(player) {
    this.rimPlayer = !player.has("lantern");
    return super.step(player);
  }
}
