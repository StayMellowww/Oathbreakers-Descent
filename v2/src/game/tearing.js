// The tearing-out (5.9a, docs/design/ARCHBISHOP-FIGHT.md "How it opens"): once Vespera is freed, Nehushtar opens the gate
// himself, takes back the seven Sins and then her wings, she says his name, and the floor of the hall goes. The Vessel is
// held throughout; it wakes at the foot of the Ascent. Seen once (`torn`), any press after its first second passes it by.
import { GATE } from "./ending.js";

export const TEAR = {
  still: 90, bend: 100, hand: 170, lift: 250, sins: 330, gap: 48, good: 690, strike: 850, take: 900, taken: 990,
  open: 1040, name: 1130, card: 1290, drop: 1450, ticks: 1540, height: 112, at: 442,
};
const LINES = [
  [TEAR.good, TEAR.good + 140, "Dantalion", "Seven. You carried them all. Good.", true],
  [TEAR.name, TEAR.name + 150, "Vespera", "That is Dantalion. He never held the Office. He only sat in it."],
  [TEAR.card, TEAR.card + 150, "Dantalion", "So you do remember. Kneel, then."],
];
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t);
export const tearHer = game => game.room.actors?.find(a => a.kind === "vespera");

// Her thanks are said, or the hall is come back to with her already free.
export function tearingReady(game) {
  if (game.tearing || game.room.id !== "gate-hall" || game.talk || game.fade || game.player.hp <= 0) return false;
  const her = tearHer(game);
  return her?.state === "freed" && her.timer >= 330 && game.player.b.grounded && game.player.x > 380;
}
export function startTearing(game) {
  const p = game.player;
  game.tearing = { age: 0, from: { x: p.x, feet: p.feet }, skip: Boolean(game.campaign.torn) };
  p.action = null; p.b.vx = p.b.vy = 0; game.room.sealed = true; game.room.sealedAt ??= game.tick;
}
// Where everything is at this tick: the bars' bending, the hand's reach, the Vessel, how far each Sin has gone.
export function tearingAt(t) {
  const T = TEAR, up = ease(clamp((t.age - T.lift) / 60)), fall = clamp((t.age - T.drop) / (T.ticks - T.drop));
  return {
    bend: ease(clamp((t.age - T.bend) / 130)), hand: ease(clamp((t.age - T.hand) / 50)) * (1 - ease(clamp((t.age - T.taken) / 40))),
    x: t.from.x + (T.at - t.from.x) * ease(clamp((t.age - T.hand - 30) / 80)), feet: t.from.feet - T.height * up * (1 - ease(clamp((t.age - T.open) / 36))) + fall * fall * 260,
    sin: i => clamp((t.age - T.sins - i * T.gap) / 44), wings: ease(clamp((t.age - T.take) / 80)), open: ease(clamp((t.age - T.open) / 70)), body: ease(clamp((t.age - T.good) / 90)), fall,
  };
}
export function stepTearing(game, input) {
  const t = game.tearing, T = TEAR, p = game.player, her = tearHer(game), cue = (at, name, x = GATE.x) => { if (t.age === at) game.cue(name, { x }); };
  t.age++;
  if (t.skip && t.age > 60 && (input.jump || input.command)) t.age = T.ticks;
  const at = tearingAt(t);
  p.place(at.x, at.feet); p.b.facing = 1; p.action = null;
  cue(T.bend, "nehushtar-gate"); cue(T.hand, "nehushtar-hand"); cue(T.lift, "nehushtar-lift");
  for (let i = 0; i < 7; i++) if (t.age === T.sins + i * T.gap) game.cue("nehushtar-sin", { x: p.x, i });
  cue(T.strike, "vespera-cut", 500); cue(T.take, "nehushtar-wings"); cue(T.open, "nehushtar-open"); cue(T.drop, "nehushtar-floor");
  if (t.age === T.bend + 60 || t.age === T.drop) game.camera.landing = Math.max(game.camera.landing, 6);
  if (her) {
    her.timer++; her.face = 1;
    her.state = t.age < T.still ? "freed" : t.age < T.strike - 30 ? "braced" : t.age < T.take ? "strike" : t.age < T.taken ? "taken" : "wingless";
    if (her.state !== t.her) { t.her = her.state; her.timer = 0; }
  }
  if (t.age >= T.ticks) finishTearing(game);
}
export function finishTearing(game) {
  const { player: p, story } = game;
  game.tearing = null; game.campaign.torn = true;
  game.enter("ascent");
  p.b.vx = p.b.vy = 0;
  if (story) { story.checkpoint = { room: "ascent", x: p.x, feet: p.feet }; story.shrines = story.shrines.filter(id => id !== "ascent"); game.save(); }
  else game.start = "ascent";
  game.fade = { kind: "in", age: 0, length: 70 };
}
export function tearingFrame(game) {
  const { age } = game.tearing, now = LINES.find(([from, to]) => age >= from && age < to); if (!now) return null;
  return { mode: "line", name: now[2], title: "", fill: 0, overheated: false, line: now[3] };
}
// 0 clear to 1 black: the fall ends in the dark.
export const tearingVeil = t => clamp((t.age - TEAR.ticks + 36) / 34);
