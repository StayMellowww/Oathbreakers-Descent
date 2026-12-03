import { signature } from "./rites.js";
import { BaseBoss, floorBox, worldFloorBox, ringSegments, tell, attackHit } from "./baseBoss.js";

const toll = () => ({
  id: "toll",
  name: "Toll",
  tell: 30,
  activeTicks: 48,
  recovery: 28,
  cue: "bell",
  prepare(boss, player) {
    return { origin: boss.x, rise: 56 };
  },
  telegraph(boss, player, data) {
    return [tell(ringSegments(boss, data.origin, data.rise, 24), "sonic", "Bell throat gathers a ring")];
  },
  run(boss, player, data, age) {
    const rings = [{ id: "toll-first", start: 1 }];
    if (boss.phase === 2) rings.push({ id: "toll-second", start: 19 });
    const hazards = rings.filter(ring => age >= ring.start).map(ring => {
      const radius = Math.max(8, (age - ring.start + 1) * 3.2);
      return attackHit(ringSegments(boss, data.origin, data.rise, radius), ring.id, 6, {
        frontal: true,
        from: data.origin,
        color: "sonic",
      });
    });
    return { hazards };
  },
});

const kneel = () => ({
  id: "kneel",
  name: "Kneel",
  tell: 34,
  activeTicks: 12,
  recovery: 32,
  cue: "organ",
  prepare(boss, player) {
    return { x: player.x };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.x, 0, 30, 48), "gold", "Bell-shadow freezes")];
  },
  run(boss, player, data) {
    return { hazards: [attackHit(worldFloorBox(boss, data.x, 0, 30, 48), "kneel", 8, { from: boss.x })] };
  },
});

const silence = () => ({
  id: "silence",
  name: "Silence",
  tell: 38,
  activeTicks: 32,
  recovery: 26,
  cue: "clang",
  prepare() {
    return { slabs: [128, 256] };
  },
  telegraph(boss, player, data) {
    return data.slabs.map(x => tell(floorBox(boss, x - 15, 0, 30, 8), "gold", "Cracked slab"));
  },
  run(boss, player, data) {
    return { hazards: data.slabs.map((x, i) => attackHit(
      floorBox(boss, x - 15, 0, 30, 8),
      "silence-" + i,
      6,
    )) };
  },
});

const lethargy = () => ({
  id: "lethargy",
  name: "Lethargy",
  tell: 42,
  activeTicks: 34,
  recovery: 30,
  cue: "organ",
  prepare() {
    return { center: 192 };
  },
  telegraph(boss, player, data) {
    return [tell(floorBox(boss, data.center, 0, 320, 112), "miasma", "A grey bell-mist fills the nave")];
  },
  run(boss, player, data) {
    boss.shroud = 0.2;
    return {
      hazards: [attackHit(floorBox(boss, data.center, 0, 320, 112), "lethargy-mist", 0, {
        effect: "lethargy",
        color: "miasma",
      })],
    };
  },
});

const bellSwing = () => ({
  id: "bell-swing",
  name: "Bell-Bound Swing",
  tell: 44,
  activeTicks: 22,
  recovery: 38,
  cue: "clang",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { origin: boss.x, direction: boss.face };
  },
  telegraph(boss, player, data) {
    const center = data.origin + data.direction * 42 * boss.sx;
    return [
      tell(worldFloorBox(boss, center, 18, 82, 22), "amber", "The monk draws back his iron arm"),
      tell(worldFloorBox(boss, center, 0, 88, 8), "amber", "A long, low sweep will cross the nave"),
    ];
  },
  run(boss, player, data, age) {
    const progress = Math.min(1, age / 22);
    const reach = (18 + 56 * progress) * boss.sx;
    const center = data.origin + data.direction * reach / 2;
    const rise = (56 - 40 * progress) * boss.sy;
    const shape = worldFloorBox(boss, center, rise, reach + 18 * boss.sx, 22 * boss.sy);
    return {
      telegraphs: [tell(shape, "amber", "The iron arm sweeps low")],
      hazards: [attackHit(shape, "bell-swing", 12, {
        frontal: true,
        from: data.origin,
        color: "amber",
      })],
    };
  },
});

export class Obediah extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "sloth",
      name: "Obediah",
      title: "Warden of the Long Rest",
      hp: 162,
      arena,
      cue,
      tint: [0.78, 0.88, 1.12, 1],
      bodyWidth: 64,
      bodyHeight: 122,
      rite: signature("sloth"),
      attacks: [toll(), kneel(), bellSwing()],
      phaseTwo: [silence(), toll(), lethargy(), bellSwing(), kneel(), toll()],
    });
  }
}
