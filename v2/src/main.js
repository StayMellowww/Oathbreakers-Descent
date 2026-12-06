import { CathedralAudio } from "./engine/audio.js";
import { GameClock } from "./engine/clock.js";
import { Input } from "./engine/input.js";
import { Renderer } from "./engine/renderer.js";
import { Practice } from "./game/practice.js";
import { ROOM_IDS } from "./game/rooms.js";
import { VIEWS } from "./engine/renderer.js";
import { figurePlace } from "./game/npc-rig.js";
import { PROLOGUE, Prologue, TITLE_OPTIONS } from "./game/prologue.js";

// Prologue panels: generated art, shipped by owner exception (AGENTS.md). Sources in
// docs/reviews/m02b/prologue/.
const PROLOGUE_ART = "./assets/prologue/";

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
const prologueBox = document.querySelector("#prologue");
const prologueArt = document.querySelector("#prologue-art");
const prologueText = document.querySelector("#prologue-text");
const prologueHint = document.querySelector("#prologue-hint");
const titleMenu = document.querySelector("#title-menu");
const titleButtons = [...titleMenu.querySelectorAll("button")];
const query = new URLSearchParams(location.search);
const verify = query.has("verify");
const keyboardHelp = controls.textContent;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const gameplayKeys = new Set([
  "KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
  "Space", "KeyJ", "KeyK", "KeyQ", "KeyU", "KeyC", "KeyM", "KeyL", "ShiftLeft", "ShiftRight",
  "KeyV", "KeyR", "KeyG",
]);
// The prologue plays before the title screen, once per browser (localStorage); ?prologue always
// plays it. Later visits open on the title screen. ?room= and verify mode skip both.
// Continue needs a save under saveKey; nothing writes one yet, so it stays unavailable.
const seenKey = "oathbreaker.prologueSeen";
const saveKey = "oathbreaker.save";
const showPrologue = !verify && !query.has("room");
const titleOnly = showPrologue && !query.has("prologue") && Boolean(safeGet(seenKey));
function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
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
  // Preload the panel art so each fades in whole.
  if (showPrologue && !titleOnly) for (const { art } of PROLOGUE) if (art) new Image().src = `${PROLOGUE_ART}${art}.webp`;
  let prologue = showPrologue ? new Prologue(PROLOGUE, { title: titleOnly, canContinue: Boolean(safeGet(saveKey)) }) : null;
  let prologueShown = { index: -1, title: null, device: null, choice: -1 }, lastNow = null, titleHeld = { up: false, down: false };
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
  prologueBox.addEventListener("click", () => { if (prologue && !prologue.title) prologue.press = true; canvas.focus({ preventScroll: true }); });
  titleButtons.forEach((button, i) => {
    button.addEventListener("click", event => { event.stopPropagation(); if (prologue?.title) prologue.pick = i; canvas.focus({ preventScroll: true }); });
    button.addEventListener("pointerenter", () => { if (prologue?.title && !button.disabled) prologue.choice = i; });
  });
  addEventListener("keydown", event => {
    if (prologue && !event.repeat && (event.code === "Escape" || event.code === "Enter")) {
      event.preventDefault();
      if (event.code === "Escape") prologue.skip = true;
      else prologue.press = true;
      return;
    }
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

  // The prologue overlay: one panel at a time over a black frame, then the title screen over the
  // clean descent art. The game waits behind it.
  function renderPrologue() {
    if (prologue.index !== prologueShown.index || prologue.title !== prologueShown.title) {
      const panel = prologue.panel;
      Object.assign(prologueShown, { index: prologue.index, title: prologue.title, device: null, choice: -1 });
      prologueBox.classList.toggle("final", Boolean(panel.final));
      prologueBox.classList.toggle("title", prologue.title);
      prologueBox.setAttribute("aria-label", prologue.title ? "Title" : "Prologue");
      prologueArt.hidden = !panel.art;
      prologueArt.dataset.art = panel.art ?? "";
      // The closing charge reads over a shade; the title screen shows the art clean.
      const shade = panel.final && !prologue.title ? "linear-gradient(rgba(4, 3, 8, 0.5), rgba(4, 3, 8, 0.5)), " : "";
      prologueArt.style.backgroundImage = panel.art ? `${shade}url(${PROLOGUE_ART}${panel.art}.webp)` : "";
      prologueText.hidden = prologue.title;
      prologueText.textContent = prologue.title ? "" : panel.text;
      titleMenu.hidden = !prologue.title;
      titleButtons[TITLE_OPTIONS.indexOf("continue")].disabled = !prologue.canContinue;
      prologueBox.hidden = false;
    }
    prologueBox.style.setProperty("--fade", prologue.alpha.toFixed(3));
    // The art stays put when the title fades in over it.
    prologueBox.style.setProperty("--art-fade", prologue.title ? "1" : prologue.alpha.toFixed(3));
    if (prologue.title && prologue.choice !== prologueShown.choice) {
      prologueShown.choice = prologue.choice;
      titleButtons.forEach((button, i) => button.classList.toggle("chosen", i === prologue.choice));
    }
    const hintKey = `${input.device}:${prologue.confirmSkip}:${prologue.title}`;
    if (hintKey !== prologueShown.device) {
      prologueShown.device = hintKey;
      const keys = input.device === "keyboard" ? ["Space or J", "Esc", "↑/↓"] : ["A", "B", "D-pad"];
      prologueHint.textContent = prologue.title ? `${keys[2]} to choose · ${keys[0]} to select`
        : prologue.confirmSkip ? `Press ${keys[1]} again to skip · ${keys[0]} to continue` : `${keys[0]} to continue · ${keys[1]} to skip`;
    }
  }

  function stepPrologue(now) {
    for (const event of input.poll(now)) input.queuePad(event);
    const s = input.sample();
    prologue.instant = reduced.matches;
    // Up and down are held axes; the title menu moves once per press.
    const up = s.up && !titleHeld.up, down = s.down && !titleHeld.down;
    titleHeld = { up: s.up, down: s.down };
    prologue.step({ confirm: s.jump || s.command === "attack", cancel: s.command === "dash", up, down }, Math.min(100, now - (lastNow ?? now)));
    if (!prologue.done) return renderPrologue();
    // New Game (and Continue, once saves exist) both start the game for now.
    prologue = null;
    prologueBox.hidden = true;
    try { localStorage.setItem(seenKey, "1"); } catch { /* private mode: it plays again next time */ }
    input.clear();
    clock.reset();
    canvas.focus({ preventScroll: true });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (renderer.lost || document.hidden) { lastNow = null; return; }
    if (prologue) { stepPrologue(now); lastNow = now; return; }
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
