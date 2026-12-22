// Syrinx's moves as film strips (4.11). node v2/tools/syrinx-strips.mjs <out dir> [every]
import { ARENA } from "../src/game/syrinx.js";
import { drawSyrinx, drawSyrinxEffects } from "../src/game/syrinx-art.js";
import { MOVES, staged } from "./syrinx-drawn.mjs";
import { film } from "./film-strip.mjs";
const every = Number(process.argv[3] ?? 4), reel = film({ out: process.argv[2], floor: ARENA.floor, cw: 170, ch: 130 });
for (const [move, phase] of MOVES) {
  let was = null, n = 0;
  staged(move, phase, -1, (a, game, i) => {
    if (a.state !== was) { was = a.state; n++; }
    if (i % every === 0) reel.shoot(phase === 2 ? `${move}-two` : move, a.x, 90, rect => { drawSyrinxEffects(rect, a, game.tick); drawSyrinx(rect, a, game.tick); }, n);
  });
}
console.log(reel.save());
