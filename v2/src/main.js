import { CathedralAudio } from "./engine/audio.js";
import { GameClock } from "./engine/clock.js";
import { Input } from "./engine/input.js";
import { Renderer } from "./engine/renderer.js";
import { Practice } from "./game/practice.js";
import { ROOM_IDS } from "./game/rooms.js";
import { VIEWS } from "./engine/renderer.js";
import { figurePlace } from "./game/npc-rig.js";

const canvas = document.querySelector("#game");
const error = document.querySelector("#error");
const sound = document.querySelector("#sound");
const roomLabel = document.querySelector("#room");
const masks = document.querySelector("#masks");
const controls = document.querySelector("#controls");
const dialogue = document.querySelector("#dialogue");
const speakerName = document.querySelector("#speaker-name");
const speakerTitle = document.querySelector("#speaker-title");
const speechTyped = document.querySelector("#speech-typed");
const speechFull = document.querySelector("#speech-full");
const topicList = document.querySelector("#topics");
const talkHint = document.querySelector("#talk-hint");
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
  const shownTalk = { talk: null, page: null, shown: -1, menu: null, choice: -1, layout: "", device: null };

  // The dialogue box follows the presentation rectangle; --u is one logical pixel in CSS pixels.
  function placeDialogue() {
    const v = renderer.viewport, dpr = globalThis.devicePixelRatio || 1;
    if (!v) return;
    const key = `${v.x},${v.y},${v.width},${v.height},${canvas.height},${dpr}`;
    if (key === shownTalk.layout) return;
    shownTalk.layout = key;
    dialogue.style.setProperty("--u", `${v.width / 640 / dpr}px`);
    dialogue.style.setProperty("--px", `${v.x / dpr}px`);
    dialogue.style.setProperty("--pt", `${v.y / dpr}px`);
    dialogue.style.setProperty("--pb", `${(canvas.height - v.y - v.height) / dpr}px`);
  }

  function renderTalk() {
    const talk = game.talk;
    if (!talk) {
      if (shownTalk.talk) { dialogue.hidden = true; shownTalk.talk = null; }
      return;
    }
    placeDialogue();
    if (talk !== shownTalk.talk) {
      Object.assign(shownTalk, { talk, page: null, shown: -1, menu: null, choice: -1, device: null });
      speakerName.textContent = talk.name;
      speakerTitle.textContent = talk.title ?? "";
      // World y is screen y: the camera never moves vertically (AGENTS.md).
      dialogue.classList.toggle("low", figurePlace(talk.npc, null).top < 180);
      dialogue.hidden = false;
    }
    if (talk.line !== shownTalk.page) {
      shownTalk.page = talk.line;
      speechFull.textContent = talk.line;
      shownTalk.shown = -1;
    }
    const letters = Array.from(talk.line);
    const shown = reduced.matches || !talk.page ? letters.length : talk.shown;
    if (shown !== shownTalk.shown) {
      shownTalk.shown = shown;
      speechTyped.textContent = letters.slice(0, shown).join("");
    }
    if (talk.menu !== shownTalk.menu || talk.choice !== shownTalk.choice) {
      shownTalk.menu = talk.menu;
      shownTalk.choice = talk.choice;
      topicList.replaceChildren(...(talk.menu ? talk.topics.map(([label], i) => {
        const item = document.createElement("li");
        item.textContent = label;
        item.classList.toggle("selected", i === talk.choice);
        item.classList.toggle("heard", talk.heard.has(label));
        item.addEventListener("click", event => { event.stopPropagation(); talk.pick = i; canvas.focus({ preventScroll: true }); });
        return item;
      }) : []));
      topicList.querySelector(".selected")?.scrollIntoView({ block: "nearest" });
    }
    if (input.device !== shownTalk.device || talk.menu !== shownTalk.hintMenu) {
      shownTalk.device = input.device;
      shownTalk.hintMenu = talk.menu;
      const [a,, x,,, dash] = input.glyphs;
      const keyboard = input.device === "keyboard";
      talkHint.textContent = talk.menu
        ? (keyboard ? "↑/↓ choose · Space, J or Enter speak · Shift or Esc leave" : `Up/Down choose · ${a} speak · ${dash} leave`)
        : (keyboard ? "Space, J, Enter or click continue · Shift or Esc leave" : `${a} or ${x} continue · ${dash} leave`);
    }
  }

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
  // A click on the box turns the page (topics take their own clicks).
  dialogue.addEventListener("click", () => { if (game.talk && !game.talk.menu) game.talk.press = true; canvas.focus({ preventScroll: true }); });
  document.querySelector("#reset").addEventListener("click", reset);
  canvas.addEventListener("pointerdown", unlockAudio);
  addEventListener("keydown", event => {
    if (game.talk && !event.repeat && (event.code === "Escape" || event.code === "Enter" || /^Digit[1-9]$/.test(event.code))) {
      event.preventDefault();
      if (event.code === "Escape") game.talk.closed = true;
      else if (event.code === "Enter") game.talk.press = true;
      else game.talk.pick = Number(event.code.slice(5)) - 1;
      return;
    }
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
    game.instantText = reduced.matches;
    if (!test.paused) {
      for (const event of input.poll(now)) input.queuePad(event);
      const dt = clock.advance(now, () => game.step(test.input?.() ?? input.sample()));
      game.camera.animate(dt, reduced.matches);
      simulationMs = performance.now() - workStart;
    }
    renderLabels();
    renderTalk();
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
