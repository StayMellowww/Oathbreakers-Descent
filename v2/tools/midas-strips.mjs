// Midas-Vane's moves as film strips (4.11). node v2/tools/midas-strips.mjs <out dir> [every]
import { ARENA, V, midasStart } from "../src/game/midas.js";
import { drawMidas, drawMidasEffects } from "../src/game/midas-art.js";
import { arena } from "./midas-routes.mjs";
import { film } from "./film-strip.mjs";
const every = Number(process.argv[3] ?? 4), reel = film({ out: process.argv[2], floor: ARENA.floor });
const run = (name, phase, begin, ticks, vx = 250) => {
  const { game, boss: a } = arena(), p = game.player; let was = null, n = 0;
  Object.assign(a, { revealed: -1000, opener: 3, phase, face: -1, state: "ready", timer: 0 }); if (phase === 2) a.hp = a.seenHp = a.maxHp / 2 - 20;
  a.b.x = 340 - V.w / 2; p.place(vx, ARENA.floor); begin(a, game);
  for (let i = 0; i < ticks; i++) {
    p.hp = 3; p.invul = 9; p.place(vx, ARENA.floor); game.step({ move: 0 }); if (a.state !== was) { was = a.state; n++; }
    if (i % every === 0) reel.shoot(name, a.x, 100, rect => { drawMidasEffects(rect, a, game.tick); drawMidas(rect, a, game.tick); }, n);
    if (a.state === "ready" && a.timer > 10) break;
  }
};
for (const m of ["slam", "weigh", "audit"]) run(m, 1, (a, g) => midasStart(a, m, g), 200);
run("collect", 1, (a, g) => { a.coins = Array.from({ length: 6 }, (_, i) => ({ x: 200 + i * 40, x0: 0, rise0: 0, t: 99, id: i })); midasStart(a, "collect", g); }, 220);
run("tally", 1, (a, g) => midasStart(a, "tally", g), 80, 390);
run("dividend", 2, (a, g) => midasStart(a, "dividend", g), 160);
run("slam-two", 2, (a, g) => midasStart(a, "slam", g), 120);
run("tally-two", 2, (a, g) => midasStart(a, "tally", g), 80, 390);
run("kneel", 1, (a, g) => { a.hits = Array(5).fill(g.tick); a.staggerFrom = -1; }, 110);
run("burst", 1, a => { a.hp = a.maxHp / 2; }, 90);
run("fall", 1, a => { a.hp = 0; }, 60);
console.log(reel.save());
