import { signature } from "./rites.js";
import { BaseBoss, floorBox, worldFloorBox, worldCircle, tell, attackHit } from "./baseBoss.js";

const investiture = () => ({
  id: "investiture",
  name: "Holy Lance",
  tell: 36,
  activeTicks: 12,
  recovery: 34,
  cue: "bell",
  prepare(boss, player) {
    return { x: player.x };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.x, 0, 32, 112), "gold", "Seven plates align")];
  },
  run(boss, player, data) {
    return { hazards: [attackHit(worldFloorBox(boss, data.x, 0, 32, 112), "investiture", 8)] };
  },
});

const litany = () => ({
  id: "litany",
  name: "Litany",
  tell: 36,
  activeTicks: 52,
  recovery: 32,
  cue: "organ",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { origin: boss.x, direction: boss.face };
  },
  telegraph(boss, player, data) {
    return [1, 37].map((age, i) => tell(
      worldFloorBox(boss, data.origin + data.direction * age * 2.5 * boss.sx, 0, 24, 8),
      "gold",
      i ? "Second finger movement" : "First finger movement",
    ));
  },
  run(boss, player, data, age) {
    const waves = [{ id: "litany-first", start: 1 }, { id: "litany-second", start: 37 }];
    const hazards = waves.filter(w => age >= w.start && age < w.start + 14).map(w => {
      const x = data.origin + data.direction * (age - w.start + 1) * 2.5 * boss.sx;
      return attackHit(worldFloorBox(boss, x, 0, 24, 8), w.id, 6, {
        pogoable: true,
        color: "abyss",
      });
    });
    return { hazards };
  },
});

const featherBarrage = () => ({
  id: "feather-barrage",
  name: "Radiant Volley",
  tell: 36,
  activeTicks: 42,
  recovery: 32,
  cue: "whip",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    boss.airHeight = 76 * boss.sy;
    return { origin: boss.x, direction: boss.face, darts: [] };
  },
  telegraph(boss, player, data) {
    return [32, 58, 84].map(rise => tell(
      worldFloorBox(boss, data.origin + data.direction * 32 * boss.sx, rise, 9, 5),
      "gold",
      "Feather-dart lane",
    ));
  },
  run(boss, player, data, age) {
    if ([1, 15, 29].includes(age)) {
      for (const [i, rise] of [32, 58, 84].entries()) {
        data.darts.push({
          id: "feather-" + age + "-" + i,
          x: data.origin,
          rise,
          vx: data.direction * 3.4 * boss.sx,
          vy: (i - 1) * 0.1,
        });
      }
    }
    boss.airHeight = 76 * boss.sy;
    const hazards = [];
    for (const dart of data.darts) {
      dart.x += dart.vx;
      dart.rise += dart.vy;
      if (dart.x < boss.left || dart.x > boss.right) continue;
      hazards.push(attackHit(worldFloorBox(boss, dart.x, dart.rise, 8, 4), dart.id, 6, {
        color: "ivory",
      }));
    }
    data.darts = data.darts.filter(dart => dart.x >= boss.left && dart.x <= boss.right);
    return { hazards };
  },
});

const abyssalSurge = () => ({
  id: "abyssal-surge",
  name: "Abyssal Surge",
  tell: 42,
  activeTicks: 48,
  recovery: 36,
  cue: "organ",
  prepare(boss, player) {
    const direction = Math.sign(player.x - boss.x) || -1;
    boss.shroud = 0.22;
    return {
      direction,
      origin: direction > 0 ? boss.left + 12 * boss.sx : boss.right - 12 * boss.sx,
    };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.origin, 0, 42, 18), "abyss", "The floor darkens at the surge's mouth")];
  },
  run(boss, player, data, age) {
    const x = data.origin + data.direction * (age - 1) * 8.4 * boss.sx;
    boss.shroud = 0.22;
    const shape = worldFloorBox(boss, x, 0, 38, 18);
    return {
      telegraphs: [tell(shape, "abyss", "Abyssal water sweeps the nave")],
      hazards: [attackHit(shape, "abyssal-surge", 6, {
        pogoable: true,
        color: "abyss",
      })],
    };
  },
});

const unmaking = () => ({
  id: "unmaking",
  name: "Unmaking",
  tell: 44,
  activeTicks: 30,
  recovery: 36,
  cue: "bell",
  prepare() {
    return { beams: [96, 192, 288] };
  },
  telegraph(boss, player, data) {
    return data.beams.flatMap(x => [
      tell(floorBox(boss, x - 10, 0, 20, 112), "gold", "Glass beam track"),
      ...(boss.phase === 2 ? [tell(floorBox(boss, x + 6, 0, 20, 112), "flame", "Shifting second track")] : []),
    ]);
  },
  run(boss, player, data, age) {
    const shifting = boss.phase === 2 && age >= 16;
    const hazards = data.beams.map((x, i) => attackHit(
      floorBox(boss, x - 10 + (shifting ? 16 : 0), 0, 20, 112),
      "unmaking-" + i + "-" + Number(shifting),
      6,
    ));
    return { hazards };
  },
});

const petition = () => ({
  id: "petition",
  name: "Petition",
  tell: 40,
  activeTicks: 16,
  recovery: 40,
  cue: "organ",
  prepare(boss, player) {
    return { x: player.x };
  },
  telegraph(boss, player, data) {
    return [tell(worldCircle(boss, data.x, 0, 20), "gold", "The empty Ring outlines your footing")];
  },
  run(boss, player, data) {
    return { hazards: [attackHit(worldCircle(boss, data.x, 0, 20), "petition", 6)] };
  },
});

const swordCombo = () => ({
  id: "sword-combo",
  name: "Threefold Sword Vow",
  tell: 40,
  activeTicks: 30,
  recovery: 34,
  cue: "blade",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { targetX: player.x, direction: boss.face };
  },
  telegraph(boss, player, data) {
    return [
      { offset: -18, rise: 38, label: "First cut" },
      { offset: 0, rise: 26, label: "Second cut" },
      { offset: 18, rise: 14, label: "Last cut" },
    ].map(cut => tell(
      worldFloorBox(boss, data.targetX + cut.offset * data.direction * boss.sx, cut.rise, 54, 14),
      "ivory",
      "Vespera's sword: " + cut.label,
    ));
  },
  run(boss, player, data, age) {
    const cuts = [
      { start: 1, end: 4, offset: -18, rise: 38, damage: 7 },
      { start: 10, end: 13, offset: 0, rise: 26, damage: 7 },
      { start: 19, end: 22, offset: 18, rise: 14, damage: 9 },
    ];
    const index = cuts.findIndex(cut => age >= cut.start && age <= cut.end);
    if (index < 0) return { hazards: [], telegraphs: [] };
    const cut = cuts[index];
    boss.x=Math.max(boss.left+22,Math.min(boss.right-22,data.targetX+(cut.offset-19)*data.direction*boss.sx));
    boss.airHeight=Math.max(0,(cut.rise-14)*boss.sy);
    const shape = worldFloorBox(
      boss,
      data.targetX + cut.offset * data.direction * boss.sx,
      cut.rise,
      54,
      14,
    );
    return {
      telegraphs: [tell(shape, "ivory", ["First cut", "Second cut", "Final cut"][index])],
      hazards: [attackHit(shape, "sword-cut-" + index, cut.damage, {
        frontal: true,
        from: boss.x,
        color: "ivory",
      })],
    };
  },
});

export class Vespera extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "final",
      name: "Vespera",
      title: "The Hollow Saint",
      hp: 180,
      arena,
      cue,
      tint: [1, 0.94, 0.9, 1],
      bodyWidth: 42,
      bodyHeight: 129,
      rite: signature("final"),
      attacks: [investiture(), litany(), featherBarrage(), swordCombo(), unmaking()],
      phaseTwo: [petition(), abyssalSurge(), featherBarrage(), swordCombo(), litany(), investiture(), unmaking()],
    });
  }
}
