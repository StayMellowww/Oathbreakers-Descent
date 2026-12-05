import { CathedralAudio } from "./engine/audio.js";
import { GameClock } from "./engine/clock.js";
import { Input } from "./engine/input.js";
import { Renderer } from "./engine/renderer.js";
import { Practice } from "./game/practice.js";
import { ROOM_IDS } from "./game/rooms.js";
import { VIEWS } from "./engine/renderer.js";

const canvas = document.querySelector("#game");
const error = document.querySelector("#error");
const sound = document.querySelector("#sound");
const roomLabel = document.querySelector("#room");
const masks = document.querySelector("#masks");
const controls = document.querySelector("#controls");
const query = new URLSearchParams(location.search);
const verify = query.has("verify");
const keyboardHelp = controls.textContent;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const gameplayKeys = new Set([
  "KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
  "Space", "KeyJ", "KeyK", "KeyQ", "KeyU", "KeyC", "KeyM", "KeyL", "ShiftLeft", "ShiftRight",
  "KeyV", "KeyR", "KeyG",
]);
const startRoom = ROOM_IDS.includes(query.get("room")) ? query.get("room") : "chamber";

const ROOM_LABELS = {
  chamber: "Practice Chamber · Descent to the right",
  shaft: "Shaft Head · Drop through the pit · Chamber door on the left",
  "shaft-floor": "Shaft Floor · Climb the west stair back to the pit",
  ring: "Reliquary Ring · Walk doors west and east · Up at the stairs: Choir Gallery above, Undercroft below · G cycles debug views",
  "west-walk": "West Walk · Cassian's forge · Maelis on the balcony: wall-jump the pier · Ring to the east",
  "east-walk": "East Walk · Lust's arch on the bridge · Greed's arch atop the statue tier · Ring to the west",
  "choir-gallery": "Choir Gallery · Vespera's perch on the bridge: wall-jump a pier · Pride, Envy · Roland's desk · Up at a stair: Ring",
  undercroft: "Undercroft · Gluttony on the bridge · Sloth on the quay · the Abyssal lift is sealed · Up at the stair: Ring",
};

if (verify) document.documentElement.classList.add("capture");

function start() {
  const renderer = new Renderer(canvas);
  const audio = new CathedralAudio();
  const input = new Input();
  const clock = new GameClock();
  const game = new Practice(cue => audio.play(cue), startRoom);
  const test = { paused: false, frame: null, drawing: null };
  let audioPending = null;
  let shownRoom, shownDevice, shownHealth;

  function renderLabels() {
    if (game.room.id !== shownRoom) {
      shownRoom = game.room.id;
      roomLabel.textContent = ROOM_LABELS[game.room.id];
    }
    if (input.device !== shownDevice) {
      shownDevice = input.device;
      const [jump,, attack,,, dash] = input.glyphs;
      controls.textContent = shownDevice === "keyboard" ? keyboardHelp
        : `Move stick or D-pad · Jump ${jump} (also off walls) · Attack ${attack} · Pogo down + ${attack} · Stairs up · Dash ${dash}`;
    }
    if (game.player.hp !== shownHealth) {
      shownHealth = game.player.hp;
      masks.textContent = `Masks ${shownHealth}/3`;
    }
  }

  function updateSound() {
    sound.textContent = !audio.context ? "Enable sound" : audio.muted ? "Unmute" : "Mute";
    sound.setAttribute("aria-pressed", String(!audio.muted));
  }

  function unlockAudio() {
    if (audio.context || audioPending) return;
    audioPending = audio.enable().catch(() => {}).finally(() => {
      audioPending = null;
      updateSound();
    });
  }

  function toggleSound() {
    if (!audio.context) unlockAudio();
    else {
      audio.setMuted(!audio.muted);
      updateSound();
    }
  }

  function reset() {
    input.clear();
    clock.reset();
    game.reset();
    canvas.focus({ preventScroll: true });
  }

  sound.addEventListener("click", toggleSound);
  document.querySelector("#reset").addEventListener("click", reset);
  canvas.addEventListener("pointerdown", unlockAudio);
  addEventListener("keydown", event => {
    if (!gameplayKeys.has(event.code) || event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    if (event.code === "KeyV") {
      if (!event.repeat) toggleSound();
      return;
    }
    if (event.code === "KeyG") {
      if (!event.repeat) game.view = VIEWS[(VIEWS.indexOf(game.view ?? "final") + 1) % VIEWS.length];
      return;
    }
    if (event.code === "KeyR") {
      if (!event.repeat) reset();
      return;
    }
    unlockAudio();
    input.keyboard(event.code, true, event.repeat);
  });
  addEventListener("keyup", event => input.keyboard(event.code, false));
  addEventListener("blur", () => input.clear());
  document.addEventListener("visibilitychange", () => {
    input.clear();
    clock.pause();
    audio.setPaused(document.hidden);
  });
  canvas.addEventListener("webglcontextlost", () => {
    input.clear();
    clock.pause();
    error.textContent = "Graphics context lost. Waiting for WebGL to recover.";
    error.hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => { error.hidden = true; });

  function frame(now) {
    requestAnimationFrame(frame);
    if (renderer.lost || document.hidden) return;
    const workStart = performance.now();
    let simulationMs = 0;
    if (!test.paused) {
      for (const event of input.poll(now)) input.queuePad(event);
      const dt = clock.advance(now, () => game.step(test.input?.() ?? input.sample()));
      game.camera.animate(dt, reduced.matches);
      simulationMs = performance.now() - workStart;
    }
    renderLabels();
    test.drawing = renderer.draw(game, { profile: Boolean(test.frame) });
    test.frame?.({ now, cpuMs: performance.now() - workStart, simulationMs, drawing: test.drawing });
  }

  if (verify) {
    import("../tools/verification.js").then(({ installVerification }) =>
      installVerification({ game, renderer, clock, audio, test }));
  }
  requestAnimationFrame(frame);
}

try { start(); }
catch (failure) {
  error.textContent = `Unable to start the practice area. ${failure.message}`;
  error.hidden = false;
  console.error(failure);
}
