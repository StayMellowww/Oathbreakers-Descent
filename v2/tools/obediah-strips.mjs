// Obediah's moves as film strips (4.11). node v2/tools/obediah-strips.mjs <out dir> [every]
import { ARENA, V, obediahStart } from "../src/game/obediah.js";
import { drawObediah, drawObediahEffects } from "../src/game/obediah-art.js";
import { arena } from "./obediah-routes.mjs";
import { film } from "./film-strip.mjs";
const every = Number(process.argv[3] ?? 4), reel = film({ out: process.argv[2], floor: ARENA.floor });
const shoot = (name, game, a, mark) => reel.shoot(name, a.x, a.x > 320 ? 110 : 60, rect => { drawObediahEffects(rect, a, game.tick); drawObediah(rect, a, game.tick); }, mark);
const run = (name, phase, begin, ticks, stop) => {
  const { game, boss } = arena({ phase }), p = game.player; let was = null, n = 0;
  begin(boss, game);
  for (let i = 0; i < ticks; i++) { p.hp = 3; p.invul = 9; if (!stop?.free) p.place(300, ARENA.floor); game.step({ move: 0 }); if (boss.state !== was) { was = boss.state; n++; } if (i % every === 0) shoot(name, game, boss, n); if (stop?.at && boss.state === stop.at && boss.timer > 6) break; }
};
const face = a => { a.revealed = -1000; a.b.x = 400 - V.w / 2; a.face = -1; a.lastHit = 1e9; };
for (const m of ["sweep", "weight", "hand"]) run(m, 1, (a, g) => { face(a); obediahStart(a, m, g); }, 220, { at: "ready" });
run("stopped", 2, (a, g) => { a.b.x = 491 - V.w / 2; a.face = -1; a.phi = -Math.PI / 2; obediahStart(a, "stopped", g); }, 220, { at: "ready" });
run("walk", 1, (a, g) => { face(a); a.b.x = 480; a.state = "ready"; a.opener = 1; }, 120);
run("sleep", 1, (a, g) => { face(a); a.state = "ready"; a.tempo = V.tempo.slow - 1; a.hp -= 20; }, 110);
run("kneel", 1, (a, g) => { face(a); a.hits = Array(5).fill(g.tick); a.staggerFrom = -1; a.state = "ready"; a.timer = 0; }, 100);
run("lowering", 1, (a, g) => { face(a); a.hp = a.seenHp = a.maxHp / 2; a.state = "ready"; a.timer = 0; }, 120);
run("fall", 1, (a, g) => { face(a); a.hp = 0; }, 40);
console.log(reel.save());
