import { signature } from "./rites.js";
import { BaseBoss, floorBox, worldFloorBox, tell, attackHit } from "./baseBoss.js";

const quill = () => ({
  id: "quill",
  name: "Quill",
  tell: 30,
  activeTicks: 24,
  recovery: 24,
  cue: "blade",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    boss.airHeight = 68 * boss.sy;
    return { origin: boss.x, direction: boss.face, lanes: [8, 62, 92] };
  },
  telegraph(boss, player, data) {
    return data.lanes.map((lane, i) => tell(
      worldFloorBox(boss, data.origin + data.direction * 3 * i * boss.sx, lane - 2, 4, 4),
      "gold",
      "Feather crosses the glass",
    ));
  },
  run(boss, player, data, age) {
    const hazards = data.lanes.map((lane, i) => {
      const x = data.origin + data.direction * age * 3 * boss.sx;
      return attackHit(worldFloorBox(boss, x, lane - 2, 4, 4), "quill-" + i, 6);
    });
    return { hazards };
  },
});

const dive = previousFootprint => ({
  id: previousFootprint ? "dive-afterimage" : "dive",
  name: "Dive",
  tell: 30,
  activeTicks: 12,
  recovery: 30,
  cue: "organ",
  prepare(boss, player) {
    const targetX = previousFootprint && boss.lastDiveX !== undefined ? boss.lastDiveX : player.x;
    boss.lastDiveX = player.x;
    boss.airHeight = 68 * boss.sy;
    return { targetX };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.targetX, 0, 20, 112), "gold", "Chalk footprint")];
  },
  run(boss, player, data) {
    boss.x = data.targetX;
    boss.airHeight = 0;
    return { hazards: [attackHit(worldFloorBox(boss, data.targetX, 0, 20, 112), "dive", 8, { from: boss.x })] };
  },
});

const antiphon = () => ({
  id: "antiphon",
  name: "Antiphon",
  tell: 36,
  activeTicks: 32,
  recovery: 28,
  cue: "bell",
  prepare(boss, player) {
    const local = (player.x - boss.left) / boss.sx;
    const start = Math.max(0, Math.min(320, Math.floor(local / 32) * 32));
    return { strips: [start, start + 32] };
  },
  telegraph(boss, player, data) {
    return data.strips.map(x => tell(floorBox(boss, x, 0, 32, 10), "gold", "Shutter teeth"));
  },
  run(boss, player, data, age) {
    const index = age <= 10 ? 0 : age >= 21 && age <= 30 ? 1 : -1;
    return { hazards: index < 0 ? [] : [
      attackHit(floorBox(boss, data.strips[index], 0, 32, 10), "antiphon-" + index, 6),
    ] };
  },
});

const mirage = () => ({
  id: "mirage",
  name: "Mirage",
  tell: 38,
  activeTicks: 24,
  recovery: 30,
  cue: "organ",
  prepare(boss, player) {
    const first = Math.max(boss.left + 18 * boss.sx, Math.min(boss.right - 18 * boss.sx, player.x));
    const second = Math.max(boss.left + 18 * boss.sx,
      Math.min(boss.right - 18 * boss.sx, first + (player.x < boss.x ? 78 : -78) * boss.sx));
    boss.airHeight = 56 * boss.sy;
    return { marks: [first, second] };
  },
  telegraph(boss, player, data) {
    return data.marks.map((x, i) => tell(
      worldFloorBox(boss, x, 0, 24, 112),
      i ? "violet" : "gold",
      i ? "False seraph takes the second stair" : "Aurelia leaves a glass afterimage",
    ));
  },
  run(boss, player, data, age) {
    const strike = age <= 8 ? 0 : age >= 15 && age <= 22 ? 1 : -1;
    boss.airHeight = 56 * boss.sy;
    return {
      decoys: data.marks.map((x, i) => ({ x, airHeight: 56 * boss.sy, face: boss.face, tint: i ? [0.72, 0.62, 1, 0.48] : [1, 0.9, 0.62, 0.44] })),
      hazards: strike < 0 ? [] : [
        attackHit(worldFloorBox(boss, data.marks[strike], 0, 24, 112), "mirage-" + strike, 6, {
          from: data.marks[strike], color: strike ? "violet" : "gold",
        }),
      ],
    };
  },
});

const lightSpearVolley = () => ({
  id: "light-spear-volley",
  name: "Light-Spear Volley",
  tell: 38,
  activeTicks: 48,
  recovery: 32,
  cue: "chime",
  prepare(boss, player) {
    return { targetX: player.x, spears: [], volley: 0 };
  },
  telegraph(boss, player, data) {
    return [-30, 0, 30].map((offset, index) => tell(
      worldFloorBox(boss, data.targetX + offset * boss.sx, 92, 7, 20),
      "ivory",
      index === 1 ? "Radiant spear marks your shadow" : "A spear waits in the light",
    ));
  },
  run(boss, player, data, age) {
    if ([1, 13, 25].indexOf(age) !== -1) {
      data.volley++;
      for (const [index, offset] of [-30, 0, 30].entries()) {
        data.spears.push({
          id: "light-spear-" + data.volley + "-" + index,
          x: data.targetX + offset * boss.sx,
          rise: 108,
        });
      }
    }
    const hazards = [];
    data.spears = data.spears.filter(spear => {
      spear.rise -= 4.5 * boss.sy;
      const shape = worldFloorBox(boss, spear.x, spear.rise, 7, 20);
      hazards.push(attackHit(shape, spear.id, 7, { color: "ivory" }));
      return spear.rise > -20;
    });
    return { hazards };
  },
});

export class Aurelia extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "pride",
      name: "Aurelia",
      title: "Precentor of the High Choir",
      hp: 138,
      arena,
      cue,
      tint: [1.25, 1.15, 0.78, 1],
      bodyWidth: 38,
      bodyHeight: 104,
      rite: signature("pride"),
      attacks: [dive(false), quill(), lightSpearVolley()],
      phaseTwo: [antiphon(), dive(false), quill(), dive(true), mirage(), lightSpearVolley()],
    });
  }
}
