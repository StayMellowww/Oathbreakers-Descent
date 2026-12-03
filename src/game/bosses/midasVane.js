import { signature } from "./rites.js";
import { BaseBoss, arenaX, floorBox, worldFloorBox, worldCircle, tell, attackHit } from "./baseBoss.js";

const balance = () => ({
  id: "balance",
  name: "Balance",
  tell: 30,
  activeTicks: 46,
  recovery: 26,
  cue: "clang",
  prepare(boss, player) {
    const direction = player.x < boss.x ? -1 : 1;
    return { start: direction < 0 ? 34 : 350, direction, coins: [] };
  },
  telegraph(boss, player, data) {
    const start = arenaX(boss, data.start);
    return [tell(worldFloorBox(boss, start, 52, 12, 12), "gold", "A minted trap ricochets from the wall")];
  },
  run(boss, player, data, age) {
    const launches = [{ id: "balance-first", start: 1 }];
    if (boss.phase === 2) launches.push({ id: "balance-second", start: 13 });
    for (const launch of launches) {
      if (age === launch.start) data.coins.push({
        id: launch.id,
        x: arenaX(boss, data.start),
        rise: 58,
        vx: data.direction * 3.8 * boss.sx,
        vy: 1.8,
        bounces: 0,
      });
    }
    const hazards = [];
    for (const coin of data.coins) {
      coin.x += coin.vx;
      coin.rise += coin.vy;
      coin.vy -= 0.18;
      if (coin.x <= boss.left + 5 * boss.sx || coin.x >= boss.right - 5 * boss.sx) {
        coin.x = Math.max(boss.left + 5 * boss.sx, Math.min(boss.right - 5 * boss.sx, coin.x));
        coin.vx *= -0.92;
        coin.bounces++;
      }
      if (coin.rise <= 6 && coin.vy < 0) {
        coin.rise = 6;
        coin.vy = Math.abs(coin.vy) * 0.82;
        coin.bounces++;
      } else if (coin.rise >= 106 && coin.vy > 0) {
        coin.rise = 106;
        coin.vy *= -0.82;
        coin.bounces++;
      }
      if (coin.bounces < 6) hazards.push(attackHit(
        worldCircle(boss, coin.x, coin.rise, 6),
        coin.id,
        6,
        { color: "gold" },
      ));
    }
    data.coins = data.coins.filter(coin => coin.bounces < 6);
    return { hazards };
  },
});

const foreclose = () => ({
  id: "foreclose",
  name: "Foreclose",
  tell: 36,
  activeTicks: 12,
  recovery: 28,
  cue: "bell",
  prepare(boss, player) {
    return { targetX: player.x, origin: boss.x };
  },
  telegraph(boss, player, data) {
    return [tell(worldFloorBox(boss, data.targetX, 0, 32, 32), "gold", "Ledger marks your footprint")];
  },
  run(boss, player, data, age) {
    const t = age / 12;
    boss.x = data.origin + (data.targetX - data.origin) * t;
    return {
      telegraphs: [tell(worldFloorBox(boss, data.targetX, 0, 32, 32), "orange", "Ledger stamps the marked ground")],
      hazards: [attackHit(worldFloorBox(boss, boss.x, 0, 26, 38), "foreclose-lunge", 8, {
          from: boss.x,
          effect: "stealSoul",
          soul: 6,
        })],
    };
  },
});

const dividend = () => ({
  id: "dividend",
  name: "Dividend",
  tell: 42,
  activeTicks: 32,
  recovery: 30,
  cue: "bell",
  prepare() {
    return { slots: [64, 160, 256, 352] };
  },
  telegraph(boss, player, data) {
    return data.slots.flatMap(x => [
      tell(floorBox(boss, x - 6, 0, 12, 112), "gold", "Coin slot opens"),
      tell(floorBox(boss, x + 18, 0, 12, 112), "gold", "Dotted second fall"),
    ]);
  },
  run(boss, player, data, age) {
    const second = age >= 17;
    const active = second ? age <= 32 : age <= 16;
    if (!active) return {};
    return {
      hazards: data.slots.map((x, i) => attackHit(
        floorBox(boss, x + (second ? 18 : -6), 0, 12, 112),
        "dividend-" + Number(second) + "-" + i,
        6,
      )),
    };
  },
});

export class MidasVane extends BaseBoss {
  constructor(arena, cue) {
    super({
      id: "greed",
      name: "Midas-Vane",
      title: "Auditor in Gold",
      hp: 150,
      arena,
      cue,
      tint: [1.35, 1.13, 0.48, 1],
      bodyWidth: 35,
      bodyHeight: 105,
      rite: signature("greed"),
      attacks: [balance(), foreclose()],
      phaseTwo: [dividend(), balance(), foreclose()],
    });
    this.stolenSoul = 0;
    this.soulOrbs = [];
  }

  onStagger() {
    if (this.stolenSoul > 0) {
      this.soulOrbs.push({ x: this.x, y: this.floor - 30 * this.sy, amount: this.stolenSoul, age: 0 });
      this.stolenSoul = 0;
    }
  }

  step(player) {
    const result = super.step(player);
    for (const orb of this.soulOrbs) {
      orb.age++;
      orb.y -= Math.sin(orb.age / 8) * 0.18 * this.sy;
      if (Math.abs(player.x - orb.x) < 18 * this.sx && Math.abs(player.feet - orb.y) < 30 * this.sy) {
        result.pickups.push({ soul: orb.amount });
        orb.age = 181;
      }
    }
    this.soulOrbs = this.soulOrbs.filter(orb => orb.age <= 180);
    return result;
  }
}
