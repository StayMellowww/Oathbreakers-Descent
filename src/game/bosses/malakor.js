import { signature } from "./rites.js";
import { BaseBoss, arenaMetrics, floorBox, worldFloorBox, tell, attackHit } from "./baseBoss.js";
import { hitsBox, rect } from "../../engine/physics.js";

const hook = reverse => ({
  id: reverse ? "hook-reversed" : "hook",
  name: "Hook",
  tell: 26,
  activeTicks: 10,
  recovery: 24,
  cue: "whip",
  prepare(boss, player) {
    const facing = Math.sign(player.x - boss.x) || -1;
    boss.face = reverse ? -facing : facing;
    return { facing: boss.face };
  },
  telegraph(boss, player, data) {
    const reach = 58 * boss.sx;
    return [tell(rect(
      data.facing > 0 ? boss.x : boss.x - reach,
      boss.floor - 24 * boss.sy,
      reach,
      8 * boss.sy,
    ), "gold", "Chain straightens")];
  },
  run(boss, player, data) {
    const reach = 58 * boss.sx;
    const shape = rect(
      data.facing > 0 ? boss.x : boss.x - reach,
      boss.floor - 24 * boss.sy,
      reach,
      8 * boss.sy,
    );
    return { hazards: [attackHit(shape, "hook", 8, { frontal: true, from: boss.x })] };
  },
});

const stamp = () => ({
  id: "stamp",
  name: "Stamp",
  tell: 32,
  activeTicks: 24,
  recovery: 26,
  cue: "clang",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { origin: boss.x };
  },
  telegraph(boss) {
    return [tell(worldFloorBox(boss, boss.x, 0, 144, 6), "gold", "Horseshoe exposed")];
  },
  run(boss, player, data, age) {
    const distance = age * 3 * boss.sx;
    return { hazards: [-1, 1].map(direction => attackHit(
      worldFloorBox(boss, data.origin + direction * distance, 0, 12, 6),
      "stamp-wave-" + direction,
      6,
    )) };
  },
});

const censerSlam = () => ({
  id: "censer-slam",
  name: "Censer Slam",
  tell: 42,
  activeTicks: 24,
  recovery: 34,
  cue: "bell",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    const targetX=player.x;
    const pools=[-44,0,44].map(offset=>Math.max(12,Math.min(372,(targetX-boss.left)/boss.sx+offset)));
    return {targetX, pools, origin:boss.x, direction:boss.face};
  },
  telegraph(boss, player, data) {
    return [
      ...data.pools.map(x=>tell(floorBox(boss,x-12,0,24,8),"molten","Seams smoulder beneath the chain")),
      tell(worldFloorBox(boss, data.targetX, 0, 44, 18), "molten", "Censer shadow sears the stones"),
    ];
  },
  run(boss, player, data, age) {
    if (age === 1) {
      for (const [i, x] of data.pools.entries()) {
        boss.moltenSequence++;
        boss.moltenPools.push({ id: "molten-" + boss.moltenSequence + "-" + i, x, life: 150, cooldown: 0 });
      }
    }
    const hazards = [];
    if (age === 1) hazards.push(attackHit(
      worldFloorBox(boss, data.targetX, 0, 42, 22),
      "censer-impact",
      12,
      { frontal: true, from: boss.x, color: "molten" },
    ));
    for (const direction of [-1, 1]) {
      const x = data.targetX + direction * age * 3.2 * boss.sx;
      if (x > boss.left && x < boss.right) hazards.push(attackHit(
        worldFloorBox(boss, x, 0, 14, 8),
        "censer-wave-" + direction,
        6,
        { color: "molten" },
      ));
    }
    return { hazards };
  },
});

const furnace = () => ({
  id: "furnace",
  name: "Furnace",
  tell: 40,
  activeTicks: 24,
  recovery: 28,
  cue: "bell",
  prepare(boss, player) {
    const local = Math.max(0, Math.min(383, (player.x - boss.left) / boss.sx));
    const bay = Math.floor(local / 96);
    return { bays: [bay, (bay + 2) % 4] };
  },
  telegraph(boss, player, data) {
    return data.bays.map(bay => tell(floorBox(boss, bay * 96 + 28, 0, 40, 12), "orange", "Grate hisses"));
  },
  run(boss, player, data) {
    return { hazards: data.bays.map((bay, i) =>
      attackHit(floorBox(boss, bay * 96 + 28, 0, 40, 12), "furnace-" + i, 6)) };
  },
});

export class Malakor extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "wrath",
      name: "Malakor",
      title: "Butcher of the Red Tithe",
      hp: 150,
      arena,
      cue,
      tint: [1.35, 0.48, 0.31, 1],
      bodyWidth: 66,
      bodyHeight: 111,
      rite: signature("wrath"),
      attacks: [hook(false), stamp(), censerSlam()],
      phaseTwo: [furnace(), censerSlam(), hook(false), stamp(), hook(true)],
    });
    this.moltenPools = [];
    this.moltenSequence = 0;
  }

  beginPhaseTransition() {
    this.moltenPools = [];
    super.beginPhaseTransition();
  }

  step(player) {
    const result = super.step(player);
    if (this.defeated || this.state!=="active" || this.currentAttack?.guarded) {
      this.moltenPools = [];
      return result;
    }
    const playerBox = rect(player.b.x, player.b.y, player.b.w, player.b.h);
    const pools = [];
    for (const pool of this.moltenPools) {
      pool.life--;
      pool.cooldown = Math.max(0, pool.cooldown - 1);
      if (pool.life <= 0) continue;
      const hit = attackHit(floorBox(this, pool.x - 12, 0, 24, 8), pool.id, 6, { color: "molten" });
      pools.push(hit);
      if (!pool.cooldown && hitsBox(hit.shape, playerBox)) {
        result.hits.push({ ...hit, from: this.left + pool.x * this.sx });
        pool.cooldown = 48;
      }
    }
    this.moltenPools = this.moltenPools.filter(pool => pool.life > 0);
    this.hazards.push(...pools);
    return result;
  }
}
