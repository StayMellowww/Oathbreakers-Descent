// Obediah's moves as film strips, drawn from his own rects with no lighting: every pose in order, to judge
// how he moves (4.11). node v2/tools/obediah-strips.mjs <out dir> [every]  ->  one .ppm a move.
import { mkdirSync, writeFileSync } from "node:fs";
import { ARENA, V, obediahStart } from "../src/game/obediah.js";
import { drawObediah, drawObediahEffects } from "../src/game/obediah-art.js";
import { arena } from "./obediah-routes.mjs";
const out = process.argv[2], every = Number(process.argv[3] ?? 4), CW = 170, CH = 140, COLS = 10;
mkdirSync(out, { recursive: true });
const cells = {};
function shoot(name, game, a, note) {
  const px = new Float32Array(CW * CH * 3).fill(0.12), x0 = Math.round(a.x) - (a.x > 320 ? 110 : 60);
  const rect = (x, y, w, h, c, { e = 0 } = {}) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.round(x) + i - x0, v = Math.round(y) + j - (ARENA.floor - CH + 8); if (u < 0 || v < 0 || u >= CW || v >= CH) continue; for (let k = 0; k < 3; k++) px[(v * CW + u) * 3 + k] = Math.min(1, c[k] * (0.85 + e)); } };
  rect(0, ARENA.floor, 700, 9, [0.25, 0.25, 0.33]); drawObediahEffects(rect, a, game.tick); drawObediah(rect, a, game.tick);
  for (let i = 0; i < note; i++) rect(x0 + 2 + i * 3, ARENA.floor - CH + 10, 2, 2, [1, 0.8, 0.3]);
  (cells[name] ??= []).push(px);
}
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
for (const [name, list] of Object.entries(cells)) {
  const R = Math.ceil(list.length / COLS), w = COLS * CW, h = R * CH, buf = Buffer.alloc(w * h * 3);
  list.forEach((px, i) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) for (let k = 0; k < 3; k++) buf[(((i / COLS | 0) * CH + y) * w + (i % COLS) * CW + x) * 3 + k] = px[(y * CW + x) * 3 + k] * 255; });
  writeFileSync(`${out}/${name}.ppm`, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), buf]));
}
console.log(Object.entries(cells).map(([n, l]) => `${n} ${l.length}`).join(", "));
