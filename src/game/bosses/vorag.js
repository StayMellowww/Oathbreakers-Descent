import { signature } from "./rites.js";
import { BaseBoss, floorBox, worldFloorBox, worldCircle, tell, attackHit } from "./baseBoss.js";
import { hitsBox, rect } from "../../engine/physics.js";

const ladle = () => ({
  id: "ladle",
  name: "Ladle",
  tell: 28,
  activeTicks: 10,
  recovery: 26,
  cue: "clang",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { center: boss.x + boss.face * 18 * boss.sx };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.center, 14, 36, 6), "gold", "Spoon traces an arc")];
  },
  run(boss, player, data) {
    return { hazards: [attackHit(worldFloorBox(boss, data.center, 14, 36, 6), "ladle", 8, { frontal: true, from: boss.x })] };
  },
});

const gulp = () => ({
  id: "gulp",
  name: "Gulp",
  tell: 36,
  activeTicks: 36,
  recovery: 30,
  cue: "organ",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { mouth: boss.x+boss.face*boss.bodyWidth*.31, rise:boss.bodyHeight*.69/boss.sy };
  },
  telegraph(boss, player, data) {
    const bites = [worldCircle(boss, data.mouth, data.rise, 16)];
    if (boss.phase === 2) bites.push(worldCircle(boss, data.mouth, data.rise, 16));
    return bites.map((shape, i) => tell(shape, "orange", i ? "Second napkin knot" : "Napkin drawn tight"));
  },
  run(boss, player, data, age) {
    const hazards = [];
    if ((age >= 30 && age <= 36) || (boss.phase === 2 && age >= 15 && age <= 20)) {
      hazards.push(attackHit(worldCircle(boss, data.mouth, data.rise, 16), age >= 30 ? "gulp-first" : "gulp-second", 8, { from: boss.x }));
    }
    return { hazards, forces: [{ type: "pull", toward: data.mouth, amount: 0.6 * boss.sx }] };
  },
});

const spill = () => ({
  id: "spill",
  name: "Spill",
  tell: 40,
  activeTicks: 36,
  recovery: 28,
  cue: "bell",
  prepare(boss, player) {
    const x = Math.max(24, Math.min(360, (player.x - boss.left) / boss.sx));
    return { centers: [x, Math.max(20, x - 58), Math.min(364, x + 58)] };
  },
  telegraph(boss, player, data) {
    return data.centers.map((x, i) => tell(floorBox(boss, x - 18, 0, 36, 8), "toxic", i ? "Bile closes another aisle" : "Basin marked"));
  },
  run(boss, player, data, age) {
    if (age === 1) {
      for (const [i, x] of data.centers.entries()) {
        boss.bileSequence++;
        boss.bilePools.push({ id: "bile-" + boss.bileSequence + "-" + i, x, life: 210, cooldown: 0 });
      }
    }
    return {};
  },
});

const skullVolley = () => ({
  id: "skull-volley",
  name: "Skull Volley",
  tell: 32,
  activeTicks: 48,
  recovery: 30,
  cue: "organ",
  prepare(boss, player) {
    boss.face = Math.sign(player.x - boss.x) || -1;
    return { direction: boss.face, skulls: [] };
  },
  telegraph(boss, player, data) {
    return [30, 52, 74].map(rise => tell(
      worldCircle(boss, boss.x + data.direction * 18 * boss.sx, rise, 6),
      "toxic",
      "A skull rattles in the ossuary throat",
    ));
  },
  run(boss, player, data, age) {
    if ([1, 15, 29, 41].includes(age)) {
      const rise = [30, 54, 42, 68][[1, 15, 29, 41].indexOf(age)];
      data.skulls.push({
        id: "skull-" + age,
        x: boss.x + data.direction * boss.bodyWidth * 0.45,
        rise,
        vx: data.direction * 2.7 * boss.sx,
        vy: 2.2,
        bounces: 0,
      });
    }
    const hazards = [];
    for (const skull of data.skulls) {
      skull.x += skull.vx;
      skull.rise += skull.vy;
      skull.vy -= 0.22;
      if (skull.x <= boss.left + 5 * boss.sx || skull.x >= boss.right - 5 * boss.sx) {
        skull.x = Math.max(boss.left + 5 * boss.sx, Math.min(boss.right - 5 * boss.sx, skull.x));
        skull.vx *= -1;
      }
      if (skull.rise <= 6 && skull.vy < 0) {
        skull.rise = 6;
        skull.vy = Math.abs(skull.vy) * 0.78;
        skull.bounces++;
      }
      if (skull.rise >= 108 && skull.vy > 0) skull.vy *= -0.8;
      if (skull.bounces < 4) hazards.push(attackHit(
        worldCircle(boss, skull.x, skull.rise, 5),
        skull.id,
        6,
        { color: "toxic" },
      ));
    }
    return { hazards };
  },
});

export class Vorag extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "gluttony",
      name: "Vorag",
      title: "Host of the Feast",
      hp: 168,
      arena,
      cue,
      tint: [0.72, 1.12, 0.7, 1],
      bodyWidth: 109,
      bodyHeight: 99,
      rite: signature("gluttony"),
      attacks: [ladle(), gulp(), skullVolley()],
      phaseTwo: [spill(), gulp(), skullVolley(), ladle()],
    });
    this.bilePools = [];
    this.bileSequence = 0;
  }

  step(player) {
    const result = super.step(player);
    if (this.defeated || this.state!=="active" || this.currentAttack?.guarded) {
      this.bilePools = [];
      return result;
    }
    const playerBox = rect(player.b.x, player.b.y, player.b.w, player.b.h);
    const pools = [];
    for (const pool of this.bilePools) {
      pool.life--;
      pool.cooldown = Math.max(0, pool.cooldown - 1);
      if (pool.life <= 0) continue;
      const hit = attackHit(floorBox(this, pool.x - 18, 0, 36, 8), pool.id, 4, { color: "toxic" });
      pools.push(hit);
      if (!pool.cooldown && hitsBox(hit.shape, playerBox)) {
        result.hits.push({ ...hit, from: pool.x });
        pool.cooldown = 48;
      }
    }
    this.bilePools = this.bilePools.filter(pool => pool.life > 0);
    this.hazards.push(...pools);
    return result;
  }
}
