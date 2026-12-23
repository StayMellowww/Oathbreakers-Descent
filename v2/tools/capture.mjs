import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { cpus, platform, release, tmpdir, totalmem } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { serve } from "./serve.mjs";

const defaultOutput = fileURLToPath(new URL("../docs/reviews/m01/", import.meta.url));
const { values } = parseArgs({
  options: {
    browser: { type: "string" },
    out: { type: "string", default: defaultOutput },
    frames: { type: "string", default: "600" },
    scene: { type: "string", multiple: true },
    "profile-scene": { type: "string", default: "shaft" },
    software: { type: "boolean", default: false },
    // --film inputs.json: { stage, commands, every } films recorded inputs, one picture per `every` ticks.
    film: { type: "string" },
  },
});
const frameCount = Number(values.frames);
if (!Number.isSafeInteger(frameCount) || frameCount < 0 || frameCount > 1200) throw Error("Use 0 to 1200 profile frames.");

const windowsRoots = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].filter(Boolean);
const browserPaths = [
  ...windowsRoots.flatMap(root => [
    join(root, "Google", "Chrome", "Application", "chrome.exe"),
    join(root, "Microsoft", "Edge", "Application", "msedge.exe"),
  ]),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/microsoft-edge",
];
const binary = values.browser ?? browserPaths.find(file => existsSync(file));
if (!binary) throw Error("Chrome or Edge was not found. Pass its executable with --browser.");

async function browserAddress(profile, child) {
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null || child.signalCode !== null) break;
    try {
      const [port, path] = (await readFile(join(profile, "DevToolsActivePort"), "utf8")).trim().split(/\r?\n/);
      if (/^\d+$/.test(port) && path?.startsWith("/devtools/browser/")) return `ws://127.0.0.1:${port}${path}`;
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "EBUSY") throw error;
    }
    await delay(100);
  }
  throw Error("Browser did not start its debugging socket.");
}

async function connect(address) {
  const socket = new WebSocket(address);
  const opened = Promise.withResolvers();
  socket.addEventListener("open", opened.resolve, { once: true });
  socket.addEventListener("error", () => opened.reject(Error("Could not open the local debugging socket.")), { once: true });
  await opened.promise;
  const subscribers = new Set();
  const waiting = new Map();
  let sequence = 0;
  socket.addEventListener("close", () => {
    for (const entry of waiting.values()) {
      clearTimeout(entry.timer);
      entry.reject(Error("The debugging socket closed."));
    }
    waiting.clear();
  });
  socket.addEventListener("message", ({ data }) => {
    const event = JSON.parse(data);
    if (!event.id) {
      for (const subscribe of subscribers) subscribe(event);
      return;
    }
    const entry = waiting.get(event.id);
    if (!entry) return;
    clearTimeout(entry.timer);
    waiting.delete(event.id);
    if (event.error) entry.reject(Error(`${entry.method}: ${event.error.message}`));
    else entry.resolve(event.result);
  });
  return {
    socket,
    subscribers,
    send(method, params = {}, sessionId, timeout = 30000) {
      const id = ++sequence;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          waiting.delete(id);
          reject(Error(`${method} timed out.`));
        }, timeout);
        waiting.set(id, { method, resolve, reject, timer });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
      });
    },
  };
}

const tempRoot = await realpath(tmpdir());
const profile = await mkdtemp(join(tempRoot, "oath-v2-chrome-"));
const { server, origin } = await serve();
let child, endpoint;
let browserStderr = "";
async function capture() {
  const args = [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--disable-background-networking", "--disable-component-update", "--disable-default-apps",
    "--no-first-run", "--no-default-browser-check", "--window-size=1920,1080", "about:blank",
  ];
  if (values.software) args.unshift("--use-angle=swiftshader", "--enable-unsafe-swiftshader");
  child = spawn(binary, args, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
  child.stderr.setEncoding("utf8").on("data", chunk => { browserStderr = (browserStderr + chunk).slice(-5000); });
  const launchFailed = new Promise((_, reject) => child.once("error", reject));
  endpoint = await connect(await Promise.race([browserAddress(profile, child), launchFailed]));

  const { targetId } = await endpoint.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await endpoint.send("Target.attachToTarget", { targetId, flatten: true });
  const cdp = (method, params, timeout) => endpoint.send(method, params, sessionId, timeout);
  const evaluate = async (expression, timeout) => {
    const response = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }, timeout);
    if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
    return response.result.value;
  };

  const consoleErrors = [];
  const warnings = [];
  const net = { requests: new Set(), failed: [] };
  const requestsById = new Map();
  endpoint.subscribers.add(({ method, params, sessionId: owner }) => {
    if (owner !== sessionId) return;
    if (method === "Network.requestWillBeSent") {
      net.requests.add(params.request.url);
      requestsById.set(params.requestId, params.request.url);
    }
    if (method === "Network.loadingFailed") net.failed.push({ url: requestsById.get(params.requestId), error: params.errorText });
    if (method === "Network.responseReceived" && params.response.status >= 400) {
      net.failed.push({ url: params.response.url, status: params.response.status });
    }
    if (method === "Runtime.exceptionThrown") consoleErrors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === "Runtime.consoleAPICalled") {
      const message = params.args.map(arg => arg.value ?? arg.description).join(" ");
      if (params.type === "error" || params.type === "assert") consoleErrors.push(message);
      if (params.type === "warning") warnings.push(message);
    }
    if (method === "Log.entryAdded") {
      if (params.entry.level === "error") consoleErrors.push(params.entry.text);
      if (params.entry.level === "warning") warnings.push(params.entry.text);
    }
  });
  await Promise.all(["Page", "Runtime", "Network", "Log"].map(domain => cdp(`${domain}.enable`)));

  const nextFrame = "new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))";
  const viewport = async (width, height, dpr) => {
    await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile: false });
    await evaluate(nextFrame);
  };
  const navigate = async path => {
    const loaded = Promise.withResolvers();
    const seenLoad = event => {
      if (event.sessionId === sessionId && event.method === "Page.loadEventFired") loaded.resolve();
    };
    endpoint.subscribers.add(seenLoad);
    try {
      const result = await cdp("Page.navigate", { url: origin + path });
      if (result.errorText) throw Error(result.errorText);
      await Promise.race([loaded.promise, delay(7000, null, { ref: false }).then(() => { throw Error(`Page load timed out for ${path}.`); })]);
    } finally {
      endpoint.subscribers.delete(seenLoad);
    }
  };
  await viewport(640, 360, 1);
  await navigate("/v2/");
  await evaluate(nextFrame);
  const normalEntry = await evaluate(`({
    title: document.title,
    playerCanvas: Boolean(document.querySelector("#game")?.getContext("webgl2")),
    verifyHook: Boolean(window.__oathM1),
    errorVisible: !document.querySelector("#error")?.hidden,
  })`);
  assert(normalEntry.playerCanvas && !normalEntry.verifyHook && !normalEntry.errorVisible, "Normal game entry failed.");
  await navigate("/v2/?verify");
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (await evaluate("Boolean(window.__oathM1)")) {
      ready = true;
      break;
    }
    await delay(50);
  }
  assert(ready, `V2 verification hook unavailable. ${consoleErrors.join("\n")}`);
  await evaluate(nextFrame);

  const snapshot = () => evaluate("window.__oathM1.snapshot()");
  const initial = await snapshot();
  const right = { key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 };
  await cdp("Input.dispatchKeyEvent", { ...right, type: "keyDown" });
  await evaluate(`new Promise(resolve => {
    const start = window.__oathM1.snapshot().tick;
    const advance = () => {
      if (window.__oathM1.snapshot().tick >= start + 8) resolve();
      else requestAnimationFrame(advance);
    };
    requestAnimationFrame(advance);
  })`);
  await cdp("Input.dispatchKeyEvent", { ...right, type: "keyUp" });
  const keyboard = { before: initial.player.x, after: (await snapshot()).player.x };
  assert(keyboard.after > keyboard.before, "The browser ArrowRight input did not move the player.");
  const audio = { initial: initial.audio.state, afterInput: (await snapshot()).audio.state };
  const mute = { key: "v", code: "KeyV", windowsVirtualKeyCode: 86 };
  await cdp("Input.dispatchKeyEvent", { ...mute, type: "keyDown" });
  await cdp("Input.dispatchKeyEvent", { ...mute, type: "keyUp" });
  audio.mutedWithKey = (await snapshot()).audio.muted;
  await cdp("Input.dispatchKeyEvent", { ...mute, type: "keyDown" });
  await cdp("Input.dispatchKeyEvent", { ...mute, type: "keyUp" });
  audio.unmutedWithKey = !(await snapshot()).audio.muted;
  assert(audio.initial === "locked" && audio.afterInput === "running" && audio.mutedWithKey && audio.unmutedWithKey,
    "Audio unlock or mute input failed.");

  const out = resolve(values.out);
  await mkdir(out, { recursive: true });
  const availableStages = [
    ["chamber", "Fixed camera chamber"],
    ["shaft-head", "Fixed camera shaft head and pit shelf"],
    ["shaft", "Horizontally scrolling shaft floor"],
    ["shaft-clamp", "Shaft floor at the right camera clamp"],
    ["landing", "Landing shake after the 344 px stacked-room drop"],
    ["windup", "Practice target wind-up"],
    ["active", "Practice target active lane"],
    ["target", "Practice target impact"],
    ["rig-full", "Vessel rig idle with all seven Relics"],
    ["rig-stripped", "Vessel rig idle with every Relic sacrificed"],
    ["rig-run", "Vessel rig mid-run"],
    ["rig-slash", "Vessel rig Oathblade active frame and crescent"],
    ["rig-fall", "Vessel rig falling mid-air in the chamber"],
    ["ring-full", "Reliquary Ring lit, every Relic worn, sockets empty"],
    ["ring-zero", "Reliquary Ring lit, every Relic sacrificed into the sockets"],
    ["ring-tier", "Reliquary Ring from the east loft"],
    ["ring-terrace", "Vessel on the dark west terrace masonry"],
    ["ring-terrace-zero", "Stripped Vessel on the terrace, no personal Lantern light"],
    ["ring-stair", "Vessel on the east stair"],
    ["ring-albedo", "Ring debug view: albedo"],
    ["ring-normal", "Ring debug view: normals"],
    ["ring-depth", "Ring debug view: layer depth"],
    ["ring-occluder", "Ring debug view: occluders"],
    ["ring-light", "Ring debug view: light only"],
    ["ring-bloom", "Ring debug view: bloom and emissive"],
    // Narthex hub rooms: the third field is the staged room, x and feet (see verification.js).
    ["west-forge", "West Walk: Cassian's forge station and the floating slab", "hub:west-walk:560:296"],
    ["west-balcony", "West Walk: Maelis's confessional balcony and the lancet tower", "hub:west-walk:120:152"],
    ["west-ladder", "West Walk: the Vessel on Maelis's ladder", "hub:west-walk:318:296:climb:t44"], ["west-ladder-2", "Half a rung higher", "hub:west-walk:318:296:climb:t49"], ["west-landing", "Her landing", "hub:west-walk:318:152"],
    ["west-terrace", "West Walk: the stair terrace by the Ring door", "hub:west-walk:900:224"],
    ["east-door", "East Walk: the Ring door on the entry terrace", "hub:east-walk:60:224"],
    ["east-bridge", "East Walk: the water bridge and Lust's arch", "hub:east-walk:380:288"],
    ["east-tier", "East Walk: the statue tier and Greed's arch", "hub:east-walk:860:152"],
    ["east-tier-zero", "East Walk: statue tier with every Relic sacrificed", "hub:east-walk:860:152:zero"],
    ["choir-west", "Choir Gallery: Pride's tier and the door down", "hub:choir-gallery:60:288"],
    ["choir-basin", "Choir Gallery: the flooded basin from pier stub A", "hub:choir-gallery:260:168"],
    ["choir-stones", "Choir Gallery: pier stub C between the bridge and Envy's tier", "hub:choir-gallery:644:152"],
    ["choir-perch", "Choir Gallery: Vespera's perch on the bridge", "hub:choir-gallery:440:120"],
    ["choir-east", "Choir Gallery: Envy's tier and Roland's desk", "hub:choir-gallery:860:288"],
    ["under-stair", "Undercroft: the public stair from the Ring", "hub:undercroft:90:200"],
    ["under-slope", "Undercroft: the Vessel mid-way up the walkable stair", "hub:undercroft:175:240"],
    ["west-slope", "West Walk: the Vessel mid-way up the walkable stair", "hub:west-walk:760:256"],
    ["under-quay", "Undercroft: Sloth's arch and the sealed Abyssal lift", "hub:undercroft:720:232"],
    ["under-zero", "Undercroft bridge with every Relic sacrificed", "hub:undercroft:420:288:zero"],
    ["under-dark", "Undercroft: the stripped Vessel's own light against the dark quay wall", "hub:undercroft:690:232:zero"],
    ["under-door", "Undercroft: standing at the stair door shows the Up chevron", "hub:undercroft:36:200"],
    // The Wrath wing (Milestone 3.4): each room at its key spots.
    // Milestone 4.5b: the Gilded Spire.
    ["spire-arch", "Choir Gallery: Pride's arch on its tier, the door into the Gilded Spire", "hub:choir-gallery:140:160"],
    ["spire-pilgrim", "Pilgrim Landing: the pilgrim floor and steps under the arcade", "hub:pilgrim-landing:200:288"],
    ["spire-pilgrim-buttress", "Pilgrim Landing: the pilgrims' buttress and the far spire", "hub:pilgrim-landing:560:256"],
    ["spire-pilgrim-east", "Pilgrim Landing: the landing's east end and the way on", "hub:pilgrim-landing:860:256"],
    ["spire-bells", "Pilgrim Landing: riding the bells over the fallen span", "hub:pilgrim-landing:730:252:t2"],
    ["spire-bell-ladder", "Bell Shaft: the bell ladder", "hub:bell-shaft:456:256:t40"],
    ["spire-shaft", "Bell Shaft: the bell wall and the bracket ladder", "hub:bell-shaft:120:312"],
    ["spire-shaft-top", "Bell Shaft: the brackets under the opening", "hub:bell-shaft:350:40"],
    ["spire-head", "Bell Shaft head: the bell frame, the pier and the side bay", "hub:bell-shaft-head:420:320"],
    ["spire-head-exit", "Bell Shaft head: the top of the pier and the way out", "hub:bell-shaft-head:560:96"],
    ["spire-choir", "Choir Landing: the shrine, the bracket ladder and the clerestory", "hub:choir-landing:200:272"],
    ["spire-choir-east", "Choir Landing: the organ, the stalls and the sealed gilded door", "hub:choir-landing:760:272"],
    ["spire-archive", "The Choir Archive: the book presses and the reading gallery", "hub:choir-archive:420:320"],
    ["spire-trial", "The Gilded Spire: the open belfry and the great bell", "hub:spire-trial:250:312"],
    // Milestone 4.6b: the Vault of Gilded Sorrow and the assay flue.
    ["vault-arch", "East Walk: Greed's arch on the statue tier, the door into the Vault", "hub:east-walk:900:152"],
    ["vault-hall", "Counting Hall: the arch door and the counting floor", "hub:counting-hall:200:288"],
    ["vault-hall-arch", "Counting Hall: the great broken arch and the desks", "hub:counting-hall:460:288"],
    ["vault-hall-dais", "Counting Hall: the auditors' dais and the flue's hatch", "hub:counting-hall:860:208"],
    ["vault-hall-scale", "Counting Hall: riding the scale from the clerks' gallery", "hub:counting-hall:616:216:t50"],
    ["vault-bridge", "Balance Bridge: the shrine and the Ledger Room's door", "hub:balance-bridge:760:208"],
    ["vault-bridge-balance", "Balance Bridge: the great balance over the deck's break", "hub:balance-bridge:436:208:t70"],
    ["vault-bridge-chasm", "Balance Bridge: the thorns in the chasm", "hub:balance-bridge:360:208"],
    ["vault-ledger", "The Ledger Room: the presses, the clerk's desk and the loft", "hub:ledger-room:200:288"],
    ["vault-descent", "Hoard Descent: the west ledge, the coin slope and the shaft's mouth", "hub:hoard-descent:200:208"],
    ["vault-descent-foot", "Hoard Descent, foot: the side landing and the strongbox stack", "hub:hoard-descent-foot:300:320"],
    ["vault-gold-lift", "Hoard Descent, foot: the gold lift by the thorned stack", "hub:hoard-descent-foot:392:312:t30"],
    ["vault-chamber", "The Hoard Chamber: the hanging scale and the strongbox doors", "hub:hoard-chamber:250:312"],
    ["vault-flue-loft", "The Assayer's Loft: the flue's hatch, barred from the far side", "hub:assayers-loft:470:320"],
    // Milestone 4.7b: the Clockwork Cloister and the rope walk.
    ["gardens-arch", "Choir Gallery: Envy's arch on its tier, the door into the Gardens", "hub:choir-gallery:748:184"],
    ["gardens-terrace", "Pale Terrace: the arch door, the silver gate and the stair", "hub:pale-terrace:150:288"],
    ["gardens-terrace-mirror", "Pale Terrace: the great mirror on the upper terrace", "hub:pale-terrace:632:240"],
    ["gardens-terrace-wall", "Pale Terrace: the garden wall and the way on", "hub:pale-terrace:860:160"],
    ["gardens-stair", "Reflecting Stair: the great flight", "hub:reflecting-stair:128:312"],
    ["gardens-stair-top", "Reflecting Stair: the brackets under the opening", "hub:reflecting-stair:470:40"],
    ["gardens-head", "Reflecting Stair head: the second flight and the broken bridge", "hub:reflecting-stair-head:300:320"],
    ["gardens-head-bridge", "Reflecting Stair head: on the bridge's middle span", "hub:reflecting-stair-head:290:112"],
    ["gardens-court", "Mirror Court: the shrine, the silver gate and the breach", "hub:mirror-court:180:264"],
    ["gardens-court-fountain", "Mirror Court: the fountain, the bracket and the alcove", "hub:mirror-court:480:184"],
    ["gardens-court-bowl", "Mirror Court: standing on the fountain's bowl", "hub:mirror-court:400:216"],
    ["gardens-court-true", "Mirror Court: a true mirror shows the Vessel", "hub:mirror-court:714:264"],
    // 4.8c: the Glass Sentry's beats and the Mirror Moth's.
    ["gardens-sentry-guard", "Pale Terrace: the Glass Sentry on guard, keeping its measure", "hub:pale-terrace:430:240:t1:foe-guard-60"],
    ["gardens-sentry-mirror", "Pale Terrace: the Sentry on guard before the great mirror", "hub:pale-terrace:700:240:t1:foe-guard-60"],
    ["gardens-sentry-parry", "Pale Terrace: a strike turned on its guard", "hub:pale-terrace:580:240:t1:strike:foe-tell-2"],
    ["gardens-sentry-riposte", "Pale Terrace: the quicker tell a turned strike draws", "hub:pale-terrace:580:240:t1:strike:foe-tell-24"],
    ["gardens-sentry-tell", "Pale Terrace: the rapier drawn back, the glint running to its point", "hub:pale-terrace:520:240:t1:foe-tell-34"],
    ["gardens-sentry-thrust", "Pale Terrace: the thrust, long and level (jump it)", "hub:pale-terrace:520:240:t1:foe-thrust-6"],
    ["gardens-sentry-recover", "Pale Terrace: the punish, the arm out and the point down", "hub:pale-terrace:520:240:t1:foe-recover-18"],
    ["gardens-sentry-rise", "Pale Terrace: straightening, the blade already back on guard", "hub:pale-terrace:520:240:t1:foe-rise-5"],
    ["gardens-moth-folded", "Mirror Court: the Mirror Moth folded, one thin line in the alcove", "hub:mirror-court:620:264:t1:foe-folded-30"],
    ["gardens-moth-shimmer", "Mirror Court: the shimmer at the line's head", "hub:mirror-court:620:264:t1:foe-shimmer-20"],
    ["gardens-moth-curve", "Mirror Court: the wings opening, glints along the curve it will take", "hub:mirror-court:620:264:t1:foe-shimmer-40"],
    ["gardens-moth-first", "Mirror Court: the sweep's first tick", "hub:mirror-court:620:264:t1:foe-sweep-0"],
    ["gardens-moth-sweep", "Mirror Court: the sweep", "hub:mirror-court:620:264:t1:foe-sweep-22"],
    ["gardens-moth-hang", "Mirror Court: the punish, the wings open", "hub:mirror-court:620:264:t1:foe-hang-20"],
    ["gardens-moth-slab", "Mirror Court: the curve onto the alcove's own slab", "hub:mirror-court:560:152:t1:foe-shimmer-40"],
    ["gardens-court-true-east", "Mirror Court: a true mirror, the Vessel right of its middle", "hub:mirror-court:726:264"],
    ["gardens-court-petal", "Mirror Court: petals drifting toward the false mirror", "hub:mirror-court:590:264:t116"],
    ["gardens-court-false", "Mirror Court: the false mirror shows nothing", "hub:mirror-court:660:264"],
    ["gardens-court-east", "Mirror Court: the stair and the way on to the Shattered Hall", "hub:mirror-court:886:216"],
    ["gardens-corridor", "The Silvered Corridor: the long stair between its two gates", "hub:silvered-corridor:126:296"],
    ["gardens-cell", "Behind the Glass: the mirror-maker's cell", "hub:behind-the-glass:300:288"],
    ["gardens-hall", "The Shattered Hall: the great round mirror", "hub:shattered-hall:110:312"],
    ["sanctum-arch", "East Walk: Lust's arch on its bridge, the door into the Ruby Sanctum", "hub:east-walk:476:288"],
    ["sanctum-aisle", "Votive Aisle: the arch door, the stair and the long lit bank", "hub:votive-aisle:150:256"],
    ["sanctum-aisle-mid", "Votive Aisle: the great arch and the Penitent's ground", "hub:votive-aisle:520:296"],
    ["sanctum-penitent-walk", "Votive Aisle: the Wax Penitent shambling, its hand dragging", "hub:votive-aisle:420:296:t40"],
    ["sanctum-penitent-hear", "Votive Aisle: it hears a blow, its flames standing up", "hub:votive-aisle:520:296:t1:strike:foe-hear-7"],
    ["sanctum-penitent-tell", "Votive Aisle: the wax arm reared over the place it heard", "hub:votive-aisle:520:296:t1:strike:foe-tell-34"],
    ["sanctum-penitent-grab", "Votive Aisle: a blow has rung on its hood, and the raised hand shuts there", "hub:votive-aisle:520:296:t1:strike:foe-tell-38:felt"],
    ["sanctum-penitent-slam", "Votive Aisle: the blow, along the floor to the place", "hub:votive-aisle:504:296:t1:strike:foe-slam-7"],
    ["sanctum-penitent-stuck", "Votive Aisle: the punish, its fist stuck in its own wax", "hub:votive-aisle:504:296:t1:strike:foe-recover-24"],
    ["sanctum-penitent-turned", "Votive Aisle: the arm swinging up behind it", "hub:votive-aisle:520:296:t1:strike:foe-tell-11"],
    ["sanctum-penitent-free", "Votive Aisle: the arm going back over its hump", "hub:votive-aisle:504:296:t1:strike:foe-rise-8"],
    ["sanctum-penitent-rise", "Votive Aisle: pulling free", "hub:votive-aisle:504:296:t1:strike:foe-rise-6"],
    ["sanctum-aisle-wheel", "Votive Aisle: on a candle-wheel over the aisle", "hub:votive-aisle:520:216"],
    ["sanctum-aisle-east", "Votive Aisle: the wax steps and the way down", "hub:votive-aisle:860:248"],
    ["sanctum-tiers", "Candle Tiers: the first flight from the top landing", "hub:candle-tiers:60:96"],
    ["sanctum-tiers-jetty", "Candle Tiers: the side platform over the gallery", "hub:candle-tiers:506:176"],
    ["sanctum-moth-hover", "Candle Tiers: the Censer Moth over the side platform", "hub:candle-tiers:440:208:t60"],
    ["sanctum-moth-haul", "Candle Tiers: wings up, the censer hauled high behind it", "hub:candle-tiers:512:176:t1:foe-haul-30"],
    ["sanctum-moth-embers", "Candle Tiers: embers along the way it will sweep", "hub:candle-tiers:512:176:t1:foe-haul-44"],
    ["sanctum-moth-swing", "Candle Tiers: the sweep (jump it)", "hub:candle-tiers:512:176:t1:foe-swing-7"],
    ["sanctum-moth-end", "Candle Tiers: the end of the sweep, the chain straight", "hub:candle-tiers:512:176:t1:foe-swing-13"],
    ["sanctum-moth-spent", "Candle Tiers: the punish, dragged down by the weight", "hub:candle-tiers:512:176:t1:foe-spent-24"],
    ["sanctum-tiers-low", "Candle Tiers: the second flight and the opening down", "hub:candle-tiers:150:288"],
    ["sanctum-foot", "Candle Tiers, foot: the long flight", "hub:candle-tiers-foot:110:72"],
    ["sanctum-foot-buttress", "Candle Tiers, foot: on the wax buttress over the cleft", "hub:candle-tiers-foot:500:216"],
    ["sanctum-foot-grotto", "Candle Tiers, foot: the grotto and the niche's door", "hub:candle-tiers-foot:200:312"],
    ["sanctum-niche", "The Votive Niche: the watchman's cell", "hub:votive-niche:350:288"],
    ["sanctum-altar-west", "The Pyre Altar: the shrine, the stalls and the altar", "hub:pyre-altar:230:264"],
    ["sanctum-altar", "The Pyre Altar: from its dais, the fallen wall beyond", "hub:pyre-altar:470:256"],
    ["sanctum-altar-trough", "The Pyre Altar: wading the trough", "hub:pyre-altar:620:280"],
    ["sanctum-altar-gate", "The Pyre Altar: the stair down to the forge's gate", "hub:pyre-altar:880:296"],
    ["sanctum-forge", "The Heart-Forge: the heart-censer and the broken window", "hub:heart-forge:150:312"],
    ["sanctum-forge-ledge", "The Heart-Forge: the east ledge", "hub:heart-forge:570:216"],
    ["maw-arch", "Undercroft: Gluttony's arch on the water bridge, the door into the Osseous Maw", "hub:undercroft:524:288"],
    ["maw-walk-east", "Rib Walk: the arch door and the stair down to the floor", "hub:rib-walk:940:248"],
    ["maw-walk", "Rib Walk: under the great ribs, the breach behind", "hub:rib-walk:600:296"],
    ["maw-walk-west", "Rib Walk: the linen dock and the cartway's gate", "hub:rib-walk:180:272"],
    ["maw-crawler-walk", "Rib Walk: the Rib Crawler on its beat", "hub:rib-walk:480:296:t60"],
    ["maw-crawler-open", "Rib Walk: the cage springing open", "hub:rib-walk:536:296:t1:foe-tell-9"],
    ["maw-crawler-tell", "Rib Walk: the cage open over the Vessel, its plate the upper lip", "hub:rib-walk:536:296:t1:foe-tell-30"],
    ["maw-crawler-snap", "Rib Walk: the bite, thrown on its teeth", "hub:rib-walk:536:296:t1:foe-snap-4"],
    ["maw-crawler-rung", "Rib Walk: a blow turned by its shut ribs", "hub:rib-walk:536:296:t1:foe-tell-2:cut"],
    ["maw-crawler-stuck", "Rib Walk: its teeth in the floor, back legs in the air", "hub:rib-walk:500:296:t1:foe-stuck-20"],
    ["maw-crawler-rise", "Rib Walk: pulling free", "hub:rib-walk:536:296:t1:foe-rise-7"],
    ["maw-leech-under", "The channel: the Leech, a ringed hump in the water", "hub:cistern-steps-foot:500:320:t30:dry"],
    ["maw-leech-stir", "The channel: it stirs", "hub:cistern-steps-foot:530:320:t1:dry:foe-stir-8"],
    ["maw-leech-rise", "The channel: the column coming up through the hump", "hub:cistern-steps-foot:530:320:t1:dry:foe-tell-7"],
    ["maw-leech-tell", "The channel: it stands, its head drawn back", "hub:cistern-steps-foot:530:320:t1:dry:foe-tell-26"],
    ["maw-leech-turned", "The channel: a blow slides off its standing hide", "hub:cistern-steps-foot:564:320:t1:dry:foe-tell-22:cut"],
    ["maw-leech-fall", "The channel: over and down", "hub:cistern-steps-foot:530:320:t1:dry:foe-lunge-2"],
    ["maw-leech-lunge", "The channel: the lunge along the floor", "hub:cistern-steps-foot:530:320:t1:dry:foe-lunge-9"],
    ["maw-leech-spent", "The channel: it lies stretched out", "hub:cistern-steps-foot:530:320:t1:dry:foe-spent-24"],
    ["maw-leech-sink", "The channel: drawing back under", "hub:cistern-steps-foot:530:320:t1:dry:foe-sink-8"],
    ["maw-head", "Cistern Steps: the way in and the corbelled slab", "hub:cistern-steps:560:144"],
    ["maw-head-bridge", "Cistern Steps: the broken bridge over the open shaft", "hub:cistern-steps:300:192"],
    ["maw-head-floor", "Cistern Steps: fallen to the shaft's floor, the ledges back up", "hub:cistern-steps:470:296"],
    ["maw-foot", "Cistern Steps, foot: the landing and the stair into the water", "hub:cistern-steps-foot:150:144"],
    ["maw-foot-ledges", "Cistern Steps, foot: over the water on the second ledge", "hub:cistern-steps-foot:322:152"],
    ["maw-foot-lever", "Cistern Steps, foot: at the lever, the cistern full", "hub:cistern-steps-foot:492:152"],
    ["maw-foot-pull", "Cistern Steps, foot: the lever over, the sluice drawing, the water falling", "hub:cistern-steps-foot:492:152:pull100"],
    ["maw-foot-dry", "Cistern Steps, foot: dry, the stair bare from the bed to the landing", "hub:cistern-steps-foot:420:320:dry"],
    ["maw-foot-channel", "Cistern Steps, foot: in the channel under the east floor", "hub:cistern-steps-foot:620:320:dry"],
    ["maw-channel", "The Low Channel: the sump and the tallied wall", "hub:low-channel:300:304"],
    ["maw-channel-end", "The Low Channel: its dry end", "hub:low-channel:530:272"],
    ["maw-table", "The Offering Table: on the table, under the chutes", "hub:offering-table:300:200"],
    ["maw-table-breach", "The Offering Table: the breach and its fall", "hub:offering-table:600:264"],
    ["maw-table-jaw", "The Offering Table: under the jaw, before the trial's door", "hub:offering-table:818:232"],
    ["maw-vault", "The Gullet-Vault: the ribs closing over the pool", "hub:gullet-vault:150:312"],
    ["maw-vault-pool", "The Gullet-Vault: wading the pool", "hub:gullet-vault:320:328"],
    ["maw-vault-ledge", "The Gullet-Vault: on the east ledge", "hub:gullet-vault:576:240"],
    ["maw-cartway", "Candle Tiers: the linen cartway's gate on the high bracket", "hub:candle-tiers:600:144"],
    ["maw-cartway-barred", "Candle Tiers: the cartway barred from the Maw's side", "story:candle-tiers:596:144"],
    ["maw-arch-barred", "Undercroft: Gluttony's arch barred", "story:undercroft:500:288"],
    ["gardens-gate-barred", "Pale Terrace: the silver gate barred from the far side", "story:pale-terrace:150:288"],
    ["cloister-arch", "Undercroft: Sloth's arch on the quay, the door into the Cloister", "hub:undercroft:720:232"],
    ["cloister-court", "Sundial Court: the arch door and the arcade of bells", "hub:sundial-court:200:288"],
    ["cloister-court-dial", "Sundial Court: the sundial on its plinth", "hub:sundial-court:300:264"],
    ["cloister-court-wall", "Sundial Court: the cloister wall's top and the way on", "hub:sundial-court:860:208"],
    ["cloister-court-steps", "Sundial Court: riding a clockwork step over the Custodian", "hub:sundial-court:372:232:t120"],
    ["cloister-stair-steps", "Counterweight Stair: the clockwork way up", "hub:counterweight-stair:604:248:t130"],
    ["cloister-stair", "Counterweight Stair: the west ledge, the shaft floor and the counterweight wall", "hub:counterweight-stair:130:312"],
    ["cloister-stair-top", "Counterweight Stair: the gear brackets under the opening", "hub:counterweight-stair:350:40"],
    ["cloister-head", "Counterweight Stair head: the opening, the brackets and the alcove", "hub:counterweight-stair-head:200:320"],
    ["cloister-head-gate", "Counterweight Stair head: the tower top and the rope walk's gate", "hub:counterweight-stair-head:560:96"],
    ["cloister-gallery", "The Sleeping Gallery: the shrine and the sleepers' cots", "hub:sleeping-gallery:480:256"],
    ["cloister-gallery-steps", "The Sleeping Gallery: the clockwork over the fallen floor", "hub:sleeping-gallery:268:256:t60"],
    ["cloister-gallery-dais", "The Sleeping Gallery: the stopped clock on its dais", "hub:sleeping-gallery:576:208"],
    ["cloister-gallery-east", "The Sleeping Gallery: the Keeper's Workshop's door and the way on", "hub:sleeping-gallery:800:256"],
    ["cloister-workshop", "The Keeper's Workshop: the drawing, the bench and the loft", "hub:keepers-workshop:300:288"],
    ["cloister-dormitory", "The Dormitory: the cracked clock and the pendulum hung from the vault", "hub:dormitory:250:312"],
    ["cloister-rope-spire", "Pilgrim Landing: the rope walk's gate on the buttress top, barred from the far side", "story:pilgrim-landing:600:176"],
    ["cloister-rope-spire-open", "Pilgrim Landing: the rope walk's gate, open", "hub:pilgrim-landing:600:176"],
    // 4.7c: the Clockwork Custodian's beats and the Bell Moth's return.
    ["cloister-custodian-walk", "Sundial Court: the Clockwork Custodian on its beat", "hub:sundial-court:380:288:t40"],
    ["cloister-custodian-tell", "Sundial Court: the tell's end, the weight high behind and a glint along the floor where it will run", "hub:sundial-court:488:288:t42"],
    ["cloister-custodian-swing", "Sundial Court: the weight over its head", "hub:sundial-court:488:288:t53"],
    ["cloister-custodian-land", "Sundial Court: the weight lands in front, beyond its toes", "hub:sundial-court:488:288:t59"],
    ["cloister-custodian-skid", "Sundial Court: the weight skidding out to the end of its chain, sparks along the floor", "hub:sundial-court:488:288:t64"],
    ["cloister-custodian-slack", "Sundial Court: the punish, the chain slack on the floor", "hub:sundial-court:488:288:t90"],
    ["cloister-custodian-warn", "Sundial Court: the warning, the chain snapped taut and the bell twitching", "hub:sundial-court:488:288:t100"],
    ["cloister-custodian-rewind", "Sundial Court: the drum dragging the weight home along the floor (jump it)", "hub:sundial-court:488:288:t114"],
    ["cloister-moth-hover", "Counterweight Stair head: the Bell Moth under the alcove", "hub:counterweight-stair-head:200:320:t20"],
    ["cloister-moth-tell", "Counterweight Stair head: the Moth tips its bell", "hub:counterweight-stair-head:200:320:t66"],
    ["cloister-moth-ring", "Counterweight Stair head: the punish, the bell ringing", "hub:counterweight-stair-head:200:320:t108"],
    // Milestone 4.6c: the Vault's enemies.
    ["vault-bailiff-guard", "Counting Hall: the Brass Bailiff on guard behind its coin shield", "hub:counting-hall:470:288:t20"],
    ["vault-bailiff-tell", "Counting Hall: the Bailiff's tell, the flail heaved overhead", "hub:counting-hall:470:288:t90"],
    ["vault-bailiff-slam", "Counting Hall: the flail coming down over the shield", "hub:counting-hall:470:288:t102"],
    ["vault-bailiff-open", "Counting Hall: the punish, the flail in the floor and the shield swung back", "hub:counting-hall:470:288:t125"],
    ["vault-scarab-walk", "Hoard Descent foot: the Coin Scarab on the side landing", "hub:hoard-descent-foot:300:320:t20"],
    ["vault-scarab-tell", "Hoard Descent foot: the Scarab rears, its shell split", "hub:hoard-descent-foot:170:264:t26"],
    ["vault-scarab-roll", "Hoard Descent foot: the low roll along the landing", "hub:hoard-descent-foot:170:264:t38"],
    ["vault-scarab-skid", "Hoard Descent foot: the punish, the Scarab on its back", "hub:hoard-descent-foot:120:264:t80"],
    // Milestone 4.6d: Midas-Vane, every move at its tell and its blow.
    ["midas-dormant", "The Hoard Chamber: Midas-Vane weighing at the scale, his back to the door", "midas:dormant:dormant:30:80"],
    ["midas-reveal", "The reveal: he turns and scatters the first coins", "midas:reveal:reveal:66:200"],
    ["midas-idle", "Midas-Vane ready, coins loose on the floor", "midas:audit:auditTell:1:220:c5"],
    ["midas-slam-tell", "Ledger Slam tell: the ledger overhead", "midas:slam:slamTell:28:290:x340"],
    ["midas-slam", "Ledger Slam: the ledger in the floor", "midas:slam:stuck:6:250:x340"],
    ["midas-weigh-tell", "The Weighing tell: the yoke tipped", "midas:weigh:weighTell:26:200:x340"],
    ["midas-weigh", "The Weighing: the pan along the floor", "midas:weigh:weigh:10:200:x340"],
    ["midas-audit-tell", "The Audit tell: writing, the Vessel's footprint marked", "midas:audit:auditTell:30:200:x400"],
    ["midas-glide", "The Audit: gliding onto the mark, hem high", "midas:audit:glide:12:150:x400:m210"],
    ["midas-stamp", "The Audit: the stamp, on one knee", "midas:audit:stamped:2:150:x400:m210"],
    ["midas-collect-tell", "The Collection tell: every loose coin rattling", "midas:collect:collectTell:30:250:x340:c9"],
    ["midas-collect", "The Collection: the coins rolling home", "midas:collect:collect:8:250:x340:c9"],
    ["midas-count", "The count: on his knees with the ledger open", "midas:collect:count:10:250:x340:c9"],
    ["midas-tally", "Back Tally: the chain behind him", "midas:tally:tally:3:310:x340:f1"],
    ["midas-burst", "Insolvent: the placket bursts", "midas:burst:burst:4:220:x340"],
    ["midas-dividend-tell", "Dividend tell: the book raised, the shafts brightening", "midas:dividend:dividendTell:36:250:x340:p2"],
    ["midas-dividend", "Dividend: coin pouring down the shafts", "midas:dividend:dividend:20:250:x340:p2"],
    ["midas-kneel", "Staggered", "midas:kneel:kneel:20:250:x340"],
    // 4.8d: Syrinx in the Shattered Hall.
    ["syrinx-dormant", "The Shattered Hall before: no one there", "syrinx:dormant:dormant:0:100"],
    ["syrinx-glass", "The reveal: a figure in the great mirror", "syrinx:reveal:reveal:30:200"],
    ["syrinx-reveal", "The reveal: stepped out of the glass", "syrinx:reveal:reveal:70:200"],
    ["syrinx-stand", "On guard, the spear low", "syrinx:stand:ready:10:330"],
    ["syrinx-thrust-tell", "Silver Thrust tell: drawn back, the glint at the point", "syrinx:thrust:thrustTell:22:280"],
    ["syrinx-thrust", "Silver Thrust: the lunge", "syrinx:thrust:thrust:8:260"],
    ["syrinx-skid", "Silver Thrust punish: the skid", "syrinx:thrust:skid:12:300"],
    ["syrinx-vault-tell", "Crescent Vault tell: the whole arc marked", "syrinx:vault:vaultTell:30:200"],
    ["syrinx-vault", "Crescent Vault: in the air", "syrinx:vault:vault:12:200"],
    ["syrinx-vault-land", "Crescent Vault: the landing", "syrinx:vault:land:2:200"],
    ["syrinx-stuck", "Crescent Vault punish: the spear in the floor", "syrinx:vault:stuck:14:240"],
    ["syrinx-vault-ledge", "Crescent Vault at a Vessel on the ledge", "syrinx:vault:vaultTell:30:68:v232:x260"],
    ["syrinx-blades-tell", "Turning Blades tell", "syrinx:blades:bladesTell:16:372"],
    ["syrinx-blades", "Turning Blades: both low", "syrinx:blades:blades:5:340"],
    ["syrinx-split", "A reflection standing up out of a hit", "syrinx:stand:ready:4:330:crowd1:later0"],
    ["syrinx-crowd", "Phase two: three reflections standing", "syrinx:stand:ready:10:420:crowd3:p2:x500"],
    ["syrinx-flinch", "The last reflection broken: she flinches", "syrinx:flinch:flinch:14:360"],
    ["syrinx-kneel", "Staggered", "syrinx:kneel:kneel:20:360"],
    ["syrinx-slip", "A rider on her head: she slips out from under", "syrinx:slip:slip:8:400"],
    ["syrinx-burst-tell", "Half HP: the spear raised to the great mirror", "syrinx:burst:burst:30:240:crowd2"],
    ["syrinx-burst", "Every Mirror at Once: the great mirror burst", "syrinx:burst:burst:52:240"],
    ["syrinx-echo-tell", "Phase two: the thrust's echo, its line laid", "syrinx:thrust:skid:6:300:p2"],
    ["syrinx-echo", "Phase two: the echo running", "syrinx:thrust:skid:18:300:p2"],
    ["syrinx-gone", "Through the Glass: three empty outlines", "syrinx:glass:gone:16:330:p2:mask-west"],
    ["syrinx-mask-west", "Through the Glass: the mask in the west", "syrinx:glass:shown:24:330:p2:mask-west"],
    ["syrinx-mask-high", "Through the Glass: the mask above", "syrinx:glass:shown:30:200:p2:mask-high"],
    ["syrinx-mask-thrust", "Through the Glass: out of the west", "syrinx:glass:thrust:14:330:p2:mask-west"],
    ["syrinx-knee", "Through the Glass punish: one knee, the mask in her hand", "syrinx:glass:knee:16:330:p2:mask-west"],
    ["syrinx-fall", "Every mirror dark but one standing up", "syrinx:defeated:defeated:36:300:p2"],
    ["syrinx-defeated", "Fallen: the mask off before the last glass", "syrinx:defeated:defeated:110:300:p2"],
    // 4.7d: Obediah in the Dormitory.
    ["obediah-dormant", "The Dormitory: Obediah asleep on his key, the pendulum keeping time", "obediah:dormant:dormant:30:80"],
    ["obediah-reveal", "The reveal: he lifts his head and turns his loupe", "obediah:reveal:reveal:70:200"],
    ["obediah-sweep-tell", "Key Sweep tell: the key drawn back over his shoulder", "obediah:sweep:sweepTell:26:330:x400"],
    ["obediah-sweep", "Key Sweep: low along the floor", "obediah:sweep:sweep:5:330:x400"],
    ["obediah-sweep-punish", "Key Sweep punish: swung half round, his back open", "obediah:sweep:sweep:24:330:x400"],
    ["obediah-weight-tell", "Counterweight tell: wound high behind him, the floor glinting where it will run", "obediah:weight:weightTell:40:340:x400"],
    ["obediah-weight-land", "Counterweight: it lands beyond his toes", "obediah:weight:weight:13:340:x400"],
    ["obediah-weight-skid", "Counterweight: skidding out to the end of its chain", "obediah:weight:weight:22:340:x400"],
    ["obediah-weight-warn", "Counterweight: the chain snaps taut (the warning)", "obediah:weight:slack:15:340:x400"],
    ["obediah-drag", "Counterweight: dragged home along the floor (jump it)", "obediah:weight:drag:10:340:x400"],
    ["obediah-wind", "Counterweight punish: on one knee, winding his chest", "obediah:weight:wind:10:340:x400"],
    ["obediah-hand-tell", "Hour Hand tell: the hand swung round to the Vessel, the line lit", "obediah:hand:handTell:30:150:x400"],
    ["obediah-hand-ledge", "Hour Hand tell at a Vessel on the west ledge", "obediah:hand:handTell:30:64:x400:v232"],
    ["obediah-hand", "Hour Hand: shot out along its line, stuck in the floor", "obediah:hand:handStuck:4:150:x400"],
    ["obediah-kneel", "Staggered", "obediah:kneel:kneel:20:300:x400"],
    ["obediah-sleep", "Run down: asleep standing on his key", "obediah:sleep:sleep:30:300:x400"],
    ["obediah-lowering", "The Long Rest: the key turned in the floor, the pendulum lowered", "obediah:lowering:lowering:60:200:x400"],
    ["obediah-p2", "Phase two: the pendulum sweeping the floor", "obediah:hand:handTell:4:150:x491:p2"],
    ["obediah-stopped-tell", "Stopped Hour tell: the pendulum caught at the top of its swing", "obediah:stopped:stoppedTell:30:400:x491:p2"],
    ["obediah-stopped", "Stopped Hour: let go at double speed", "obediah:stopped:stopped:6:400:x491:p2"],
    ["obediah-defeated", "Fallen: the clock stopped, sunk on his key", "obediah:defeated:defeated:80:300:x400"],
    ["midas-defeated", "Fallen: kneeling, the ledger held out", "midas:defeated:defeated:80:250:x340"],
    // 4.10d: Vorag in the Gullet-Vault.
    ["ending-gate", "The seal failing", "ending:gate:0"],
    ["ending-choice", "The gate read", "ending:choice:4"],
    ["ending-rise", "Into the seal", "ending:sealing:110"],
    ["ending-sins", "The seven Sins go into it", "ending:sealing:250"],
    ["ending-shut", "The gate shuts", "ending:sealing:412"],
    ["ending-panel-1", "Epilogue 1", "ending:epilogue:0"],
    ["ending-panel-2", "Epilogue 2", "ending:epilogue:1"],
    ["ending-panel-3", "Epilogue 3", "ending:epilogue:2"],
    ["ending-panel-4", "Epilogue 4", "ending:epilogue:3"],
    ["ending-panel-5", "Epilogue 5", "ending:epilogue:4"],
    ["ending-panel-6", "Epilogue 6", "ending:epilogue:5"],
    ["ending-summary", "The penance summary", "ending:summary:0"],
    ["road-crack", "The Ring cracks", "road:ring:140"],
    ["road-shatter", "The Ring breaks", "road:ring:178"],
    ["road-dark", "The Sins go out", "road:ring:340"],
    ["road-door", "Out of the door", "road:walk:200"],
    ["road-cassian", "Brother Cassian", "road:walk:440"],
    ["road-maelis", "Sister Maelis", "road:walk:830"],
    ["road-roland", "Sir Roland", "road:walk:1210"],
    ["road-vespera", "Vespera", "road:walk:1600"],
    ["road-end", "The road goes on", "road:leave:110"],
    ["road-summary", "Oathbreaker", "road:summary:0"],
    ["ending-summary-full", "The penance summary at its longest", "ending:summary:0:s7:forged"],
    ["vespera-dormant", "Before: her back to the door, a hand on the bars", "vespera:dormant:dormant:20:90"],
    ["vespera-plead", "The reveal: she asks", "vespera:reveal:reveal:60:150"],
    ["vespera-snap", "The reveal: the chain pulls her back", "vespera:reveal:reveal:106:150"],
    ["vespera-guard", "On guard", "vespera:guard:guard:30:300"],
    ["vespera-say", "She speaks", "vespera:say:guard:10:300"],
    ["vespera-lance-tell", "Lance: the wind-up", "vespera:lance:lanceTell:30:200:x380"],
    ["vespera-lance", "Lance: thrown", "vespera:lance:lance:6:200:x380"],
    ["vespera-spent", "Lance punish: she strides after it", "vespera:lance:spent:16:260:x380"],
    ["vespera-vow-tell", "Sword Vow: the salute", "vespera:vow:vowTell:16:300"],
    ["vespera-cut", "Sword Vow: a cut", "vespera:vow:cut:8:320:x400"],
    ["vespera-leap", "Sword Vow: the leap", "vespera:vow:leap:16:300"],
    ["vespera-stuck", "Sword Vow punish: the blade is fast", "vespera:vow:stuck:16:260"],
    ["vespera-bar-tell", "Wing Bar tell", "vespera:bar:barTell:20:300:x380"],
    ["vespera-bar", "Wing Bar", "vespera:bar:bar:6:280:x380"],
    ["vespera-folded", "Wing Bar punish", "vespera:bar:folded:12:300:x380"],
    ["vespera-tight", "The leash pulls tight", "vespera:leash:tight:18:556:x320"],
    ["vespera-haul", "Hauled along the floor", "vespera:leash:haul:10:556:x320"],
    ["vespera-kneel", "Kneeling at the gate", "vespera:leash:kneel:20:556:x320"],
    ["vespera-beat", "Half HP: the gate speaks", "vespera:beat:beat:40:300"],
    ["vespera-lifted", "Half HP: lifted", "vespera:beat:beat:90:300"],
    ["vespera-hover", "Phase two: she hovers", "vespera:guard:guard:30:300:p2"],
    ["vespera-burn-tell", "Chain Burns tell", "vespera:burn:burnTell:24:360:p2"],
    ["vespera-burn", "Chain Burns", "vespera:burn:burn:5:360:p2"],
    ["vespera-knee", "Chain Burns punish", "vespera:burn:knee:20:260:p2"],
    ["vespera-refuse", "The Refusal", "vespera:refuse:refuse:26:300:p2"],
    ["vespera-stagger", "Staggered", "vespera:stagger:stagger:20:300"],
    ["vespera-held", "Held, with the seven pages", "vespera:free:held:20:560:signed:p2"],
    ["vespera-freeing", "The pages shown", "vespera:free:freeing:80:560:signed:p2"],
    ["vespera-freed", "Freed", "vespera:free:freed:20:560:signed:p2"],
    ["vespera-dying", "Beaten: drawn to the gate", "vespera:defeated:defeated:60:300"],
    ["vespera-ash", "Her wings fall to ash", "vespera:defeated:defeated:220:300"],
    ["vespera-remains", "What is left", "vespera:defeated:defeated:400:300"],
    ["vorag-dormant", "The Gullet-Vault before: only the pool", "vorag:dormant:dormant:20:100"],
    ["vorag-circle", "The reveal: his wake goes once about the pool", "vorag:reveal:reveal:50:160"],
    ["vorag-reveal", "The reveal: he comes up slowly, his mouth shut", "vorag:reveal:reveal:128:160"],
    ["vorag-under", "Under the water: the lid tips and the wake", "vorag:under:under:26:130"],
    ["vorag-bite-tell", "Long Bite tell: the jaw opening, the place marked", "vorag:bite:biteTell:32:130"],
    ["vorag-bite-fly", "Long Bite: thrown out over the bank", "vorag:bite:bite:3:130"],
    ["vorag-bite", "Long Bite: the jaw shuts", "vorag:bite:bite:7:130:v216"],
    ["vorag-stranded-near", "Baited at the water's edge: a short stranding", "vorag:bite:stranded:20:196:v312"],
    ["vorag-stranded", "Baited far back: a long stranding", "vorag:bite:stranded:24:106"],
    ["vorag-lash-tell", "Tail Lash tell: the tail standing out of the water", "vorag:lash:lashTell:28:140"],
    ["vorag-lash", "Tail Lash: along the whole bank", "vorag:lash:lash:9:60"],
    ["vorag-lashed", "Tail Lash punish: the tail lies on the stone", "vorag:lash:lashed:16:100"],
    ["vorag-lash-pool", "Tail Lash along the pool", "vorag:lash:lash:6:260"],
    ["vorag-retch-tell", "The Retch tell: the third heave, the marks", "vorag:retch:retchTell:34:90"],
    ["vorag-retch", "The Retch: old bones in the air", "vorag:retch:retch:11:90"],
    ["vorag-land", "The Retch: they land", "vorag:retch:cough:12:112"],
    ["vorag-retch-ledge", "The Retch at a Vessel on the ledge", "vorag:retch:retch:12:64:v216"],
    ["vorag-kneel", "Staggered", "vorag:kneel:kneel:20:130"],
    ["vorag-tide", "Half HP: he beats the bed of the pool", "vorag:tide:tide:48:150"],
    ["vorag-tide-in", "The tide over both banks", "vorag:tide:tide:112:150"],
    ["vorag-ring", "The Rising tell: the ring", "vorag:rising:ring:30:110:p2"],
    ["vorag-breach", "The Rising: up through the water", "vorag:rising:breach:5:110:p2"],
    ["vorag-fallen", "The Rising punish: fallen across the bank", "vorag:rising:fallen:24:90:p2"],
    ["vorag-draught-tell", "Great Draught tell: his arms on the lip, his mouth opening", "vorag:draught:draughtTell:32:110:p2"],
    ["vorag-draught", "Great Draught: the hall runs to him", "vorag:draught:draught:40:110:p2"],
    ["vorag-gulp", "Swallowed", "vorag:draught:gulp:10:190:p2:free"],
    ["vorag-spit", "Thrown up on the bank", "vorag:draught:spit:8:190:p2:free"],
    ["vorag-dry", "The hall dry: he lies swollen in the empty pool", "vorag:lie:lie:20:150:p2:dry"],
    ["vorag-dry-bite", "The hall dry: a short Bite", "vorag:bite:biteTell:32:170:p2:dry"],
    ["vorag-spill", "He brings it all up again", "vorag:spill:spill:30:150:p2:dry"],
    ["vorag-fall", "Fallen: he hauls himself half out", "vorag:defeated:defeated:40:120"],
    ["vorag-defeated", "At rest", "vorag:defeated:defeated:140:120"],
    // 4.9d: Ignis in the Heart-Forge.
    ["ignis-dormant", "The Heart-Forge before: she sings to the great heart, her back to the door", "ignis:dormant:dormant:20:100"],
    ["ignis-reveal", "The reveal: her head round, the candles lighting one by one", "ignis:reveal:reveal:70:200"],
    ["ignis-stand", "Listening, the ring where she last heard the Vessel", "ignis:stand:ready:10:240"],
    ["ignis-swing-tell", "Heart Swing tell: one censer hauled high behind", "ignis:swing:swingTell:24:330"],
    ["ignis-swing", "Heart Swing: the censer low along the floor", "ignis:swing:swing:9:250"],
    ["ignis-dragged", "Heart Swing punish: the weight has her arm", "ignis:swing:dragged:10:340"],
    ["ignis-light-tell", "The Long Light tell: bent low, the thread along the floor", "ignis:light:lightTell:30:200"],
    ["ignis-light", "The Long Light", "ignis:light:light:6:200"],
    ["ignis-cool", "The Long Light punish: the lid cooling", "ignis:light:cool:18:330"],
    ["ignis-hands-tell", "Votive Hands tell: both arms up, embers on the place", "ignis:hands:handsTell:28:300"],
    ["ignis-hands", "Votive Hands: the burst", "ignis:hands:burst:5:300"],
    ["ignis-stuck", "Votive Hands punish: her hands in the wax", "ignis:hands:stuck:16:350"],
    ["ignis-hands-ledge", "Votive Hands at a sound on the ledge", "ignis:hands:burst:5:60:v232:x200"],
    ["ignis-call", "The calling note going out", "ignis:call:called:14:150"],
    ["ignis-bell", "A bell rung: she turns to it", "ignis:bell:turn:10:176"],
    ["ignis-kneel", "Staggered", "ignis:kneel:kneel:20:360"],
    ["ignis-cry", "Her outcry: the Vessel thrown back", "ignis:cry:cry:7:340"],
    ["ignis-open-tell", "Half HP: she sings to the great heart", "ignis:open:open:40:260"],
    ["ignis-open", "The Heart Opens", "ignis:open:open:66:260"],
    ["ignis-light-back", "Phase two: the light's return, its thread behind her", "ignis:light:light:36:500:p2"],
    ["ignis-fire", "Phase two: the place left burning", "ignis:hands:stuck:24:300:p2"],
    ["ignis-hush-tell", "The Hush: the lights going out", "ignis:hush:hushTell:20:260:p2"],
    ["ignis-hush", "The Hush: she listens", "ignis:hush:hush:60:260:p2"],
    ["ignis-start", "The Hush broken: her head snaps round", "ignis:start:start:6:260:p2"],
    ["ignis-weep", "The Hush kept: she weeps", "ignis:hush:weep:30:360:p2"],
    ["ignis-fall", "Fallen: the candles going out one at a time", "ignis:defeated:defeated:56:300:p2"],
    ["ignis-defeated", "The last wick", "ignis:defeated:defeated:140:300:p2"],
    // Milestone 4.9e: Lust's altar, Ignis's claim, Perrin's Last Watch and the Cinder-Thorn Scythe.
    ["gluttony-altar-barred", "Undercroft: Gluttony's arch barred and chained, its altar cold", "story:undercroft:486:288"],
    ["gluttony-altar-menu", "Gluttony's altar: the choice", "story:undercroft:562:288:talk4:t10"],
    ["gluttony-altar-rite", "Gluttony's ritual: the Relic driven home", "story:undercroft:582:288:w2:paid-censer:rite70"],
    ["gluttony-altar-paid", "Undercroft: the Censer on the spike, Gluttony's arch open", "story:undercroft:590:288:w2:paid-censer"],
    ["gluttony-claim-lie", "Vorag fallen on the bank, his last line shown", "story:gullet-vault:70:312:w2:claim0"],
    ["gluttony-claim-gulp", "The claim: the first gulp going up him", "story:gullet-vault:70:312:w2:claim16"],
    ["gluttony-claim-run", "The claim: what he swallowed running out of him", "story:gullet-vault:70:312:w2:claim46"],
    ["gluttony-claim-token", "The claim: the Supper Token out between his teeth", "story:gullet-vault:70:312:w2:claim104"],
    ["gluttony-claim-over", "The claim: the token hanging over the floor", "story:gullet-vault:70:312:w2:claim112"],
    ["gluttony-claim-late", "The claim's end: his mouth shut, gone grey", "story:gullet-vault:70:312:w2:claim136"],
    ["gluttony-claim-far", "The claim across the water, to the other bank", "story:gullet-vault:560:312:w2:claim60"],
    ["gluttony-claim-ledge", "The claim up to a Vessel on the west ledge", "story:gullet-vault:70:216:w2:claim60"],
    ["gluttony-claim-pool", "The claim where he fell in the pool", "story:gullet-vault:120:312:w2:pool:claim60"],
    ["gluttony-spent", "The Gullet-Vault after: Vorag spent", "story:gullet-vault:110:312:w2:kills:locks"],
    ["gluttony-lock-snap", "At the Great Door: Vorag's lock snaps", "story:door-hall:956:240:w2:kills:t58"],
    ["gluttony-forge-confirm", "The forge's confirmation: the Lamprey Greatsword", "story:west-walk:572:296:w2:kills:forgeconfirm-weapon"],
    ["gluttony-forge-lay", "The forging: the token carried to the anvil", "story:west-walk:572:296:w2:kills:forge20"],
    ["gluttony-forge-blow", "The forging: the second blow on the token", "story:west-walk:572:296:w2:kills:forge64"],
    ["gluttony-forge-rise", "The forging: the Greatsword rising to the Vessel", "story:west-walk:572:296:w2:kills:forge-weapon:forge132"],
    ["gluttony-saint-shut", "The Low Channel: the carved saint at the dry end", "story:low-channel:500:272"],
    ["gluttony-saint-at", "At the channel's saint: the Up cue", "story:low-channel:550:272"],
    ["gluttony-saint-draw", "Brann's Count drawn out of the wall", "story:low-channel:550:272:saint50"],
    ["gluttony-saint-read", "Brann's Count, read", "story:low-channel:550:272:saint420"],
    ["gluttony-roland", "Sir Roland reads Brann's Count", "story:choir-gallery:862:288:w2:pages:present"],
    ["gluttony-card-token", "The inventory: the Supper Token", "story:west-walk:572:296:w2:kills:inv2-1"],
    ["lamprey-drag", "The Greatsword dragged up from behind", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing4"],
    ["lamprey-raise", "The Greatsword hauled over", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing9"],
    ["lamprey-over", "The Greatsword coming down", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing12"],
    ["lamprey-mid", "The Greatsword half way", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing13"],
    ["lamprey-land", "The Greatsword on the floor", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing15"],
    ["lamprey-rest", "The Greatsword resting where it fell", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing22"],
    ["lamprey-heave", "The Greatsword heaved back", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing29"],
    ["lamprey-left", "The Greatsword swung left", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing13:left"],
    ["lamprey-up", "The Greatsword swung upward", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:swing14:up"],
    ["lamprey-air", "The Greatsword in the air", "story:gullet-vault:110:200:w2:kills:locks:spent-weapon:slots-1:active-1:swing15"],
    ["lamprey-aim", "The Greatsword levelled for its bite", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:lash7"],
    ["lamprey-drink", "What the bite drank running back", "story:choir-landing:456:272:w2:kills:locks:spent-weapon:slots-1:active-1:fed9:hurt:lash19"],
    ["lamprey-whole", "A Ward made whole", "story:choir-landing:456:272:w2:kills:locks:spent-weapon:slots-1:active-1:fed9:hurt:lash27"],
    ["lamprey-full", "The Greatsword four blows after it drank: its groove part filled", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:fed4:swing13"],
    ["lamprey-up-wind", "The Greatsword drawn down behind for an upward blow", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:fed4:swing6:up"],
    ["lamprey-bite-air", "The bite, falling", "story:gullet-vault:110:200:w2:kills:locks:spent-weapon:slots-1:active-1:fed9:lash16"],
    ["lamprey-card", "The Armory: the Lamprey Greatsword", "story:west-walk:572:296:w2:kills:locks:spent-weapon:slots-1:inv1-3"],
    ["lamprey-ready", "The ninth blow: a ring closes on the hand", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:fed9:t70"],
    ["lamprey-bite", "The Greatsword's bite: its mouth run out", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:lash12"],
    ["lamprey-bite-shut", "The bite shut", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:lash15"],
    ["lamprey-bite-back", "The mouth drawn back in", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:lash24"],
    ["lamprey-bite-left", "The bite to the left", "story:gullet-vault:110:312:w2:kills:locks:spent-weapon:slots-1:active-1:lash12:left"],
    ["lust-altar-barred", "East Walk: Lust's arch barred and chained, its altar cold", "story:east-walk:444:288"],
    ["lust-altar-menu", "Lust's altar: the choice", "story:east-walk:512:288:talk4:t10"],
    ["lust-altar-rite-hang", "Lust's ritual: the Relic over the spike", "story:east-walk:530:288:w6:paid-censer:rite54"],
    ["lust-altar-rite-drive", "Lust's ritual: the Relic driven home", "story:east-walk:530:288:w6:paid-censer:rite70"],
    ["lust-altar-rite-chains", "Lust's ritual: the chain falling, the bars drawing up", "story:east-walk:530:288:w6:paid-censer:rite100"],
    ["lust-altar-paid", "East Walk: the Censer on the spike, Lust's arch open", "story:east-walk:540:288:w6:paid-censer"],
    ["lust-claim-kneel", "Ignis kneeling over the last wick, her last line shown", "story:heart-forge:230:312:w6:claim0"],
    ["lust-claim-thread", "The claim: the red thread unwound from her robe", "story:heart-forge:230:312:w6:claim40"],
    ["lust-claim-lift", "The claim: the flame gone out, the Wick End leaving her hands", "story:heart-forge:230:312:w6:claim64"],
    ["lust-claim-wick", "The claim: the Wick End hanging over the hall", "story:heart-forge:230:312:w6:claim98"],
    ["lust-claim-late", "The claim's end: her robe gone to ash", "story:heart-forge:230:312:w6:claim146"],
    ["lust-claim-near", "The claim with the Vessel close beside her", "story:heart-forge:384:312:w6:claim70"],
    ["lust-spent", "The Heart-Forge after: Ignis spent", "story:heart-forge:230:312:w6:kills:locks"],
    ["lust-lock-snap", "At the Great Door: Ignis's lock snaps", "story:door-hall:956:240:w6:kills:t58"],
    ["lust-lock-broken", "The Door after: Ignis's lock gone", "story:door-hall:956:240:w6:kills:locks"],
    ["lust-forge-menu", "Cassian's forge: the Wick End, forge or Ember", "story:west-walk:572:296:w6:kills:forgemenu"],
    ["lust-forge-confirm", "The forge's confirmation: the Cinder-Thorn Scythe", "story:west-walk:572:296:w6:kills:forgeconfirm-weapon"],
    ["lust-forge-lay", "The forging: the wick carried to the anvil", "story:west-walk:572:296:w6:kills:forge20"],
    ["lust-forge-blow", "The forging: the second blow on the wick", "story:west-walk:572:296:w6:kills:forge64"],
    ["lust-forge-rise", "The forging: the Scythe rising to the Vessel", "story:west-walk:572:296:w6:kills:forge-weapon:forge132"],
    ["lust-forge-done", "After the forging: Cassian on the Scythe", "story:west-walk:572:296:w6:kills:forge-weapon:forge420"],
    ["scythe-raise", "The Scythe's sweep begun, over the head", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing10"],
    ["scythe-mid", "The Scythe's sweep half way", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing12"],
    ["scythe-low", "The Scythe's sweep down to the floor", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing15"],
    ["scythe-after", "The Scythe's cut burning out", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing18"],
    ["scythe-left", "The Scythe swung to the left", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing13:left"],
    ["scythe-up", "The Scythe swung upward", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:swing12:up"],
    ["scythe-air", "The Scythe swung in the air", "story:heart-forge:180:200:w6:kills:locks:spent-weapon:slots-1:active-1:swing14"],
    ["scythe-ring", "The Scythe's ring of fire: its first burn", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:lash11"],
    ["scythe-ring-low", "The ring lying low between its burns", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:lash17"],
    ["scythe-ring-again", "The ring's second burn", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:lash23"],
    ["scythe-ring-out", "The ring going out", "story:heart-forge:180:312:w6:kills:locks:spent-weapon:slots-1:active-1:lash40"],
    ["scythe-ring-stair", "The ring of fire lit up a stair", "story:west-walk:724:280:w6:kills:locks:spent-weapon:slots-1:active-1:lash13"],
    ["lust-saint-shut", "The Votive Niche: the carved saint at the grille end", "story:votive-niche:430:272"],
    ["lust-saint-at", "At the niche's saint: the Up cue", "story:votive-niche:490:272"],
    ["lust-saint-draw", "Perrin's Last Watch drawn out of the niche", "story:votive-niche:490:272:saint50"],
    ["lust-saint-read", "Perrin's Last Watch, read", "story:votive-niche:490:272:saint420"],
    ["lust-saint-empty", "The niche after", "story:votive-niche:300:288:w6:pages"],
    ["lust-roland", "Sir Roland reads Perrin's Last Watch", "story:choir-gallery:862:288:w6:pages:present"],
    ["lust-card-wick", "The inventory: the Wick End", "story:west-walk:572:296:w6:kills:inv2-1"],
    // Milestone 4.8e: Envy's altar, Syrinx's claim, her Confession and the Mirage Twin-Spear.
    ["envy-altar-barred", "Choir Gallery: Envy's arch barred and chained, its altar cold", "story:choir-gallery:716:184"],
    ["envy-altar-menu", "Envy's altar: the choice", "story:choir-gallery:784:184:talk4:t10"],
    ["envy-altar-rite-hang", "Envy's ritual: the Relic over the spike", "story:choir-gallery:800:184:w5:paid-censer:rite54"],
    ["envy-altar-rite-drive", "Envy's ritual: the Relic driven home", "story:choir-gallery:800:184:w5:paid-censer:rite70"],
    ["envy-altar-rite-chains", "Envy's ritual: the chain falling, the bars drawing up", "story:choir-gallery:800:184:w5:paid-censer:rite100"],
    ["envy-altar-paid", "Choir Gallery: the Censer on the spike, Envy's arch open", "story:choir-gallery:800:184:w5:paid-censer"],
    ["envy-claim-kneel", "Syrinx kneeling to the last glass, her last line shown", "story:shattered-hall:260:312:w5:claim0"],
    ["envy-claim-sin", "The claim: her Envy going to the glass and off it into the Vessel", "story:shattered-hall:260:312:w5:claim44"],
    ["envy-claim-lift", "The claim: the Back of the Glass coming out of the last glass", "story:shattered-hall:260:312:w5:claim64"],
    ["envy-claim-glass", "The claim: the Back of the Glass rising out of the last glass", "story:shattered-hall:260:312:w5:claim100"],
    ["envy-claim-late", "The claim's end: her silver gone dull", "story:shattered-hall:260:312:w5:claim148"],
    ["envy-spent", "The Shattered Hall after: Syrinx spent", "story:shattered-hall:200:312:w5:kills:locks"],
    ["envy-lock-snap", "At the Great Door: Syrinx's lock snaps", "story:door-hall:956:240:w5:kills:t58"],
    ["envy-lock-broken", "The Door after: Syrinx's lock gone", "story:door-hall:956:240:w5:kills:locks"],
    ["envy-forge-menu", "Cassian's forge: the Back of the Glass, forge or Ember", "story:west-walk:572:296:w5:kills:forgemenu"],
    ["envy-forge-confirm", "The forge's confirmation: the Mirage Twin-Spear", "story:west-walk:572:296:w5:kills:forgeconfirm-weapon"],
    ["envy-forge-lay", "The forging: the glass carried to the anvil", "story:west-walk:572:296:w5:kills:forge20"],
    ["envy-forge-blow", "The forging: the second blow on the glass", "story:west-walk:572:296:w5:kills:forge64"],
    ["envy-forge-rise", "The forging: the Twin-Spear rising to the Vessel", "story:west-walk:572:296:w5:kills:forge-weapon:forge132"],
    ["envy-forge-done", "After the forging: Cassian on the Twin-Spear", "story:west-walk:572:296:w5:kills:forge-weapon:forge420"],
    ["spear-thrust", "The Twin-Spear's thrust at full reach, its shadow below it", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing8"],
    ["spear-left", "The Twin-Spear's thrust to the left", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing8:left"],
    ["spear-draw", "The Twin-Spear drawn back", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing12"],
    ["spear-air", "The Twin-Spear's thrust in the air", "story:shattered-hall:180:280:w5:kills:locks:spent-weapon:slots-1:active-1:swing8"],
    ["spear-up", "The Twin-Spear's thrust upward", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing8:up"],
    ["spear-shadow-wait", "The shadow left standing where the Vessel struck", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing18:walk"],
    ["spear-shadow-tell", "The shadow's glint before it strikes", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing24:walk"],
    ["spear-shadow-strike", "The shadow's thrust from where the Vessel stood", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:swing28:walk"],
    ["spear-technique", "The Twin-Spear's technique: the shadow set, the Vessel gone back", "story:shattered-hall:180:312:w5:kills:locks:spent-weapon:slots-1:active-1:lash30:walk"],
    ["envy-saint-shut", "Behind the Glass: the carved saint past the bench", "story:behind-the-glass:440:264"],
    ["envy-saint-at", "At the cell's saint: the Up cue", "story:behind-the-glass:492:288"],
    ["envy-saint-draw", "Syrinx's Confession drawn out of the niche", "story:behind-the-glass:492:288:saint50"],
    ["envy-saint-read", "Syrinx's Confession, read", "story:behind-the-glass:492:288:saint420"],
    ["envy-saint-empty", "The cell's niche after", "story:behind-the-glass:300:288:w5:pages"],
    ["envy-roland", "Sir Roland reads Syrinx's Confession", "story:choir-gallery:862:288:w5:pages:present"],
    ["envy-card-glass", "The inventory: the Back of the Glass", "story:west-walk:572:296:w5:kills:inv2-1"],
    // Milestone 4.7e: Sloth's altar, Obediah's claim, his Last Drawing and the Sanctuary Bell-Staff.
    ["sloth-altar-barred", "Undercroft quay: Sloth's arch barred and chained, its altar cold", "story:undercroft:700:232"],
    ["sloth-altar-menu", "Sloth's altar: the choice", "story:undercroft:786:232:talk3:t10"],
    ["sloth-altar-rite-hang", "Sloth's ritual: the Relic over the spike", "story:undercroft:820:232:w3:paid-censer:rite54"],
    ["sloth-altar-rite-drive", "Sloth's ritual: the Relic driven home", "story:undercroft:820:232:w3:paid-censer:rite70"],
    ["sloth-altar-rite-chains", "Sloth's ritual: the chain falling, the bars drawing up", "story:undercroft:820:232:w3:paid-censer:rite100"],
    ["sloth-altar-paid", "Undercroft quay: the Censer on the spike, Sloth's arch open", "story:undercroft:820:232:w3:paid-censer"],
    ["sloth-claim-kneel", "Obediah slumped over his key, his last line shown", "story:dormitory:300:312:w3:claim0"],
    ["sloth-claim-sin", "The claim: his Sloth drawn into the Vessel as sand", "story:dormitory:300:312:w3:claim40"],
    ["sloth-claim-clapper", "The claim: the Quiet Clapper rising from his hands to the Vessel", "story:dormitory:300:312:w3:claim110"],
    ["sloth-claim-late", "The claim's end: his brass gone grey", "story:dormitory:300:312:w3:claim148"],
    ["sloth-spent", "The Dormitory after: Obediah spent, the clock stopped", "story:dormitory:300:312:w3:kills:locks"],
    ["sloth-lock-snap", "At the Great Door: Obediah's lock snaps", "story:door-hall:956:240:w3:kills:t58"],
    ["sloth-lock-broken", "The Door after: Obediah's lock gone", "story:door-hall:956:240:w3:kills:locks"],
    ["sloth-forge-menu", "Cassian's forge: the Quiet Clapper, forge or Ember", "story:west-walk:572:296:w3:kills:forgemenu"],
    ["sloth-forge-confirm", "The forge's confirmation: the Sanctuary Bell-Staff", "story:west-walk:572:296:w3:kills:forgeconfirm-weapon"],
    ["sloth-forge-lay", "The forging: the Quiet Clapper carried to the anvil", "story:west-walk:572:296:w3:kills:forge20"],
    ["sloth-forge-blow", "The forging: the second blow on the clapper", "story:west-walk:572:296:w3:kills:forge64"],
    ["sloth-forge-rise", "The forging: the Bell-Staff rising to the Vessel", "story:west-walk:572:296:w3:kills:forge-weapon:forge132"],
    ["sloth-forge-done", "After the forging: Cassian on the Bell-Staff", "story:west-walk:572:296:w3:kills:forge-weapon:forge420"],
    ["staff-high", "The Bell-Staff's swing, high", "story:dormitory:180:312:w3:kills:locks:spent-weapon:slots-1:active-1:swing7"],
    ["staff-low", "The Bell-Staff's swing, low, the bell over the floor", "story:dormitory:180:312:w3:kills:locks:spent-weapon:slots-1:active-1:swing10"],
    ["staff-air", "The Bell-Staff's swing in the air", "story:dormitory:180:280:w3:kills:locks:spent-weapon:slots-1:active-1:swing9"],
    ["staff-chime-slide", "The Bell-Staff's technique: the chime sliding out", "story:dormitory:180:312:w3:kills:locks:spent-weapon:slots-1:active-1:lash17"],
    ["staff-chime-ring", "The Bell-Staff's technique: the chime ringing", "story:dormitory:180:312:w3:kills:locks:spent-weapon:slots-1:active-1:lash22"],
    ["sloth-saint-shut", "The Keeper's Workshop: the carved saint under his drawing", "story:keepers-workshop:280:288"],
    ["sloth-saint-at", "At the workshop's saint: the Up cue", "story:keepers-workshop:204:288"],
    ["sloth-saint-draw", "Obediah's Last Drawing drawn out of the niche", "story:keepers-workshop:204:288:saint50"],
    ["sloth-saint-read", "Obediah's Last Drawing, read", "story:keepers-workshop:204:288:saint420"],
    ["sloth-saint-empty", "The workshop's niche after", "story:keepers-workshop:280:288:w3:pages"],
    ["sloth-roland", "Sir Roland reads Obediah's Last Drawing", "story:choir-gallery:862:288:w3:pages:present"],
    ["sloth-card-clapper", "The inventory: the Quiet Clapper", "story:west-walk:572:296:w3:kills:inv2-1"],
    // Milestone 4.6e: Greed's altar, Midas-Vane's claim, Odile's Ledger and the Aureate Chakram.
    ["greed-altar-barred", "East Walk: Greed's arch barred and chained, its altar cold", "story:east-walk:848:152"],
    ["greed-altar-menu", "Greed's altar: the choice", "story:east-walk:884:152:talk4:t10"],
    ["greed-altar-rite-hang", "Greed's ritual: the Relic over the spike", "story:east-walk:852:152:w4:paid-censer:rite54"],
    ["greed-altar-rite-drive", "Greed's ritual: the Relic driven home", "story:east-walk:852:152:w4:paid-censer:rite70"],
    ["greed-altar-rite-chains", "Greed's ritual: the chain falling, the bars drawing up", "story:east-walk:852:152:w4:paid-censer:rite100"],
    ["greed-altar-paid", "East Walk: the Censer on the spike, Greed's arch open", "story:east-walk:852:152:w4:paid-censer"],
    ["greed-claim-kneel", "Midas-Vane kneels, his last line shown", "story:hoard-chamber:180:312:w4:claim0"],
    ["greed-claim-sin", "The claim: his Greed drawn into the Vessel as coin", "story:hoard-chamber:180:312:w4:claim40"],
    ["greed-claim-penny", "The claim: the Bent Penny rising from his hand to the Vessel", "story:hoard-chamber:180:312:w4:claim110"],
    ["greed-claim-late", "The claim's end: his gold gone to ash", "story:hoard-chamber:180:312:w4:claim148"],
    ["greed-spent", "The Hoard Chamber after: Midas-Vane kneels spent", "story:hoard-chamber:400:312:w4:kills:locks"],
    ["greed-lock-snap", "At the Great Door: Midas-Vane's lock snaps", "story:door-hall:956:240:w4:kills:t58"],
    ["greed-lock-broken", "The Door after: Midas-Vane's lock gone", "story:door-hall:956:240:w4:kills:locks"],
    ["greed-forge-menu", "Cassian's forge: the Bent Penny, forge or Ember", "story:west-walk:572:296:w4:kills:forgemenu"],
    ["greed-forge-confirm", "The forge's confirmation: the Aureate Chakram", "story:west-walk:572:296:w4:kills:forgeconfirm-weapon"],
    ["greed-forge-lay", "The forging: the Bent Penny carried to the anvil", "story:west-walk:572:296:w4:kills:forge20"],
    ["greed-forge-blow", "The forging: the second blow on the penny", "story:west-walk:572:296:w4:kills:forge64"],
    ["greed-forge-rise", "The forging: the Aureate Chakram rising to the Vessel", "story:west-walk:572:296:w4:kills:forge-weapon:forge132"],
    ["greed-forge-done", "After the forging: Cassian on the Chakram", "story:west-walk:572:296:w4:kills:forge-weapon:forge420"],
    ["chakram-high", "The Chakram's sweep, high", "story:balance-bridge:120:208:w4:spent-weapon:slots-1:active-1:swing7"],
    ["chakram-low", "The Chakram's sweep, low, stopping over the floor", "story:balance-bridge:120:208:w4:spent-weapon:slots-1:active-1:swing10"],
    ["chakram-thrown", "The Chakram's technique: thrown", "story:balance-bridge:120:208:w4:spent-weapon:slots-1:active-1:lash17"],
    ["chakram-return", "The Chakram's technique: coming back", "story:balance-bridge:120:208:w4:spent-weapon:slots-1:active-1:lash24"],
    ["greed-saint-shut", "The Ledger Room: the carved saint on the reading loft", "story:ledger-room:380:224"],
    ["greed-saint-at", "At the loft's saint: the Up cue", "story:ledger-room:334:224"],
    ["greed-saint-draw", "Odile's Ledger drawn out of the niche", "story:ledger-room:334:224:saint50"],
    ["greed-saint-read", "Odile's Ledger, read", "story:ledger-room:334:224:saint420"],
    ["greed-saint-empty", "The loft's niche after", "story:ledger-room:380:224:w4:pages"],
    ["greed-roland", "Sir Roland reads Odile's Ledger", "story:choir-gallery:862:288:w4:pages:present"],
    ["greed-card-penny", "The inventory: the Bent Penny", "story:west-walk:572:296:w4:kills:inv2-1"],
    // Milestone 4.5c: the Spire's enemies.
    ["spire-sentinel-guard", "Choir Landing: the Choir Sentinel on guard", "hub:choir-landing:370:272:t20"],
    ["spire-sentinel-tell", "Choir Landing: the Sentinel's tell, the halberd heaved overhead", "hub:choir-landing:432:272:t31"],
    ["spire-sentinel-lunge", "Choir Landing: the low lunge, the blade at hip height", "hub:choir-landing:432:272:t42"],
    ["spire-sentinel-recover", "Choir Landing: the punish, the Sentinel bent over its halberd", "hub:choir-landing:432:272:t70"],
    ["spire-sentinel-rise", "Choir Landing: the Sentinel half risen, the punish ending", "hub:choir-landing:432:272:t107"],
    ["spire-moth-hover", "Bell Shaft head: the Bell Moth over its bay", "hub:bell-shaft-head:200:320:t20"],
    ["spire-moth-tell", "Bell Shaft head: the Moth tips its bell at the Vessel", "hub:bell-shaft-head:200:320:t66"],
    ["spire-moth-dive", "Bell Shaft head: the dive, clapper first", "hub:bell-shaft-head:200:320:t84"],
    ["spire-moth-ring", "Bell Shaft head: the punish, the bell ringing where it stopped", "hub:bell-shaft-head:200:320:t108"],
    // Milestone 4.5d: each beat of Aurelia's fight.
    ["aurelia-waiting", "The belfry: Aurelia listening under the great bell", "hub:spire-trial:70:312:t20"],
    ["aurelia-wing-tell", "Wingbeat's tell on the floor", "aurelia:wing:tell:24:140:312"],
    ["aurelia-wing", "Wingbeat's gust", "aurelia:wing:active:4:140:312"],
    ["aurelia-hymn-tell", "Hymn of Precedence: she names the next corbel", "aurelia:hymn:build:60:60:232"],
    ["aurelia-hymn", "The Hymn unanswered: the old ledge sounds", "aurelia:hymn:active:6:60:232"],
    ["aurelia-hymn-floor", "The Hymn over the floor", "aurelia:hymn:build:80:120:312"],
    ["aurelia-dive-tell", "Cantor's Dive, aimed", "aurelia:dive:tell:30:300:312"],
    ["aurelia-dive", "Cantor's Dive", "aurelia:dive:active:10:300:312"],
    ["aurelia-reply-tell", "Bell Reply: the half she will strike", "aurelia:reply:tell:24:68:152:p2"],
    ["aurelia-reply", "Bell Reply", "aurelia:reply:active:4:68:152:p2"],
    ["aurelia-descent-tell", "Cantor's Descent: the vault about to sound", "aurelia:descent:tell:60:60:72"],
    ["aurelia-descent", "Cantor's Descent crossing the belfry", "aurelia:descent:active:70:60:72"],
    ["spire-trial-zero", "The Gilded Spire with every Relic given: the hero light only", "hub:spire-trial:250:312:zero"],
    ["wrath-arch", "West Walk: the Wrath arch in the forge hall", "hub:west-walk:430:296"],
    ["wrath-furnace-landing", "Furnace Walk: the entry landing and the walked stair", "hub:furnace-walk:120:240"],
    ["wrath-furnace-mass", "Furnace Walk: the furnace mass, climbed by wall jumps", "hub:furnace-walk:456:200"],
    ["wrath-furnace-east", "Furnace Walk: the ore cart over open slag and the east terrace", "hub:furnace-walk:840:256"],
    ["wrath-stairs", "Slag Stairs: the landing beside the pit, drip chains overhead", "hub:slag-stairs:260:304"],
    ["wrath-stairs-tower", "Slag Stairs: the assay buttress and tower", "hub:slag-stairs:600:176"],
    ["wrath-foot", "Slag Stairs foot: the slag block and the shelf stair", "hub:slag-stairs-foot:250:216"],
    ["wrath-loft", "The Assayer's Loft: the platform, the balance and the bell", "hub:assayers-loft:120:272"],
    ["wrath-offering", "Offering Floor: the floor by the west door and the terrace", "hub:offering-floor:150:312"],
    ["wrath-antechamber", "Offering Floor: the quiet antechamber and the arena door", "hub:offering-floor:860:288"],
    ["wrath-anvil", "Cinder-Anvil: the bridge, the anvil-altar and the winches", "hub:cinder-anvil:250:296"],
    ["wrath-anvil-zero", "Cinder-Anvil with every Relic given: the hero light only", "hub:cinder-anvil:250:296:zero"],
    ["wrath-warden-patrol", "Furnace Walk: the Slag Warden on patrol, its spiked weight swinging on the chain", "hub:furnace-walk:120:240:t60"],
    ["wrath-warden-tell", "Furnace Walk: the Warden's tell, the spiked weight whirled overhead and heating", "hub:furnace-walk:250:288:t24"],
    ["wrath-warden-sweep", "Furnace Walk: the sweep, the weight flung rolling along the floor on its chain", "hub:furnace-walk:250:288:t40"],
    ["wrath-warden-tell-early", "Furnace Walk: the tell's first turn, the weight whirling up", "hub:furnace-walk:250:288:t12"],
    ["wrath-warden-retract", "Furnace Walk: the weight reeled back in on its chain", "hub:furnace-walk:250:288:t54"],
    ["wrath-warden-recover", "Furnace Walk: the punish, the Warden bent over the slack chain", "hub:furnace-walk:250:288:t70"],
    ["wrath-gantry", "Furnace Walk: the gantry by the hoist, its drips and its Warden", "hub:furnace-walk:226:112:t40"],
    ["wrath-cart", "Furnace Walk: the ore cart crossing the slag, from the furnace mass", "hub:furnace-walk:476:200:t120"],
    ["wrath-drip-form", "Slag Stairs: a drop forming on the hook, its mark flaring", "hub:slag-stairs:260:304:t30"],
    ["wrath-drip-fall", "Slag Stairs: the drop falling", "hub:slag-stairs:260:304:t62"],
    ["wrath-drip-splash", "Slag Stairs: the splash on the mark", "hub:slag-stairs:260:304:t80"],
    ["wrath-foot-drips", "Slag Stairs foot: the drips by the door", "hub:slag-stairs-foot:600:312:t40"],
    ["wrath-hammer-tell", "Offering Floor: the drop-hammer shuddering, about to fall", "hub:offering-floor:560:256:t90"],
    ["wrath-hammer-rest", "Offering Floor: the drop-hammer struck", "hub:offering-floor:560:256:t130"],
    ["altar-barred", "West Walk: the Wrath arch barred and chained, its altar cold (story, nothing given)", "story:west-walk:380:296"],
    ["altar-practice", "West Walk: the practice build, the arch open", "hub:west-walk:430:296"],
    ["altar-menu", "The altar's choice: the Relics still worn", "story:west-walk:466:296:talk4:t10"],
    ["altar-confirm", "The altar's confirmation: what the Wings of Pride take with them", "story:west-walk:466:296:talk4:confirm-wings:t60"],
    ["altar-rite-rise", "The ritual: the Relic rising out of the Vessel", "story:west-walk:440:296:paid-wings:rite24"],
    ["altar-rite-hang", "The ritual: the Relic over the spike", "story:west-walk:440:296:paid-wings:rite54"],
    ["altar-rite-drive", "The ritual: driven onto the spike, the column of light", "story:west-walk:440:296:paid-wings:rite70"],
    ["altar-rite-chains", "The ritual: the chains falling, the bars drawing up", "story:west-walk:440:296:paid-wings:rite100"],
    ["altar-paid", "West Walk: the Wings impaled on the spike, the arch open", "story:west-walk:440:296:paid-wings"],
    ["claim-sin", "The claim: Malakor's Sin drawn into the Vessel", "story:cinder-anvil:420:296:claim40"],
    ["claim-link", "The claim: the Fifth Link rising to the Vessel", "story:cinder-anvil:420:296:claim120"],
    ["lock-crack", "At the Great Door: Malakor's lock heating and cracking on the Ring", "story:door-hall:956:240:kills:t30"],
    ["lock-snap", "At the Great Door: the lock snaps and its chain lets go", "story:door-hall:956:240:kills:t58"],
    ["lock-fall", "At the Great Door: the shackle falling away, the chain heaped on the dais", "story:door-hall:956:240:kills:t80"],
    ["lock-broken", "The Door after: Malakor's lock gone, the Censer's socket lit", "story:door-hall:956:240:kills:locks"],
    ["narthex", "The Narthex crossing without the Ring: the font, the statue and the great window", "story:ring:236:280"],
    ["malakor-spent", "Cinder-Anvil after the claim: Malakor kneeling cold", "story:cinder-anvil:300:296:kills:locks"],
    ["forge-menu", "Cassian's forge: Malakor's Remembrance, forge or Ember", "story:west-walk:572:296:kills:forgemenu"],
    ["forge-confirm-weapon", "The forge's confirmation: the Chain-Whip", "story:west-walk:572:296:kills:forgeconfirm-weapon"],
    ["forge-confirm-ember", "The forge's confirmation: the Ember", "story:west-walk:572:296:kills:forgeconfirm-ember"],
    ["forge-lay", "The forging: the Fifth Link carried to the anvil", "story:west-walk:572:296:kills:forge20"],
    ["forge-blow", "The forging: the second blow", "story:west-walk:572:296:kills:forge64"],
    ["forge-rise-weapon", "The forging: the Chain-Whip rising to the Vessel", "story:west-walk:572:296:kills:forge-weapon:forge132"],
    ["forge-rise-ember", "The forging: the Ember rising to the Vessel", "story:west-walk:572:296:kills:forge-ember:forge132"],
    ["forge-done", "After the forging: Cassian's word", "story:west-walk:572:296:kills:forge-weapon:forge420"],
    ["forge-done-ember", "After the Ember: Cassian's word", "story:west-walk:572:296:kills:forge-ember:forge420"],
    ["armory-equip", "The Armory: choosing a slot for the Chain-Whip", "story:west-walk:572:296:spent-weapon:inv1-1-e1"],
    ["armory-equipped", "The Armory: the Chain-Whip in slot II", "story:west-walk:572:296:spent-weapon:slots-1:inv1-1"],
    ["records-tally", "The records: Yseld's Tally read in the inventory", "story:west-walk:572:296:spent-ember:pages:inv2-0"],
    ["whip-swing", "The Chain-Whip's strike, run out", "story:offering-floor:150:312:spent-weapon:slots-1:active-1:swing12"],
    ["whip-swing-early", "The Chain-Whip's strike, first links", "story:offering-floor:150:312:spent-weapon:slots-1:active-1:swing8"],
    ["whip-lash", "The Chain-Whip's technique: the lash", "story:offering-floor:150:312:spent-weapon:slots-1:active-1:lash16"],
    ["saint-shut", "The Assayer's Loft: the carved saint, its seam faintly lit", "story:assayers-loft:360:320"],
    ["saint-at", "At the saint: the Up cue", "story:assayers-loft:410:320"],
    ["saint-open", "The saint's face swinging aside", "story:assayers-loft:410:320:saint22"],
    ["saint-draw", "The page drawn out of the niche", "story:assayers-loft:410:320:saint50"],
    ["saint-read", "Yseld's Tally, read", "story:assayers-loft:410:320:saint420"],
    ["saint-empty", "The niche after: the face open, the hollow empty", "story:assayers-loft:380:320:pages"],
    ["roland-present", "Sir Roland reads Yseld's Tally", "story:choir-gallery:862:288:pages:present"],
    // 4.5e: the Pride wing's altar, claim, forging, weapon and Confession.
    ["pride-altar-barred", "Choir Gallery: Pride's arch barred and chained, its altar cold", "story:choir-gallery:140:160"],
    ["pride-altar-menu", "Pride's altar: the choice", "story:choir-gallery:196:160:talk4:t10"],
    ["pride-altar-rite-hang", "Pride's ritual: the Relic over the spike", "story:choir-gallery:180:160:w1:paid-censer:rite54"],
    ["pride-altar-rite-drive", "Pride's ritual: the Relic driven home", "story:choir-gallery:180:160:w1:paid-censer:rite70"],
    ["pride-altar-rite-chains", "Pride's ritual: the chain falling, the bars drawing up", "story:choir-gallery:180:160:w1:paid-censer:rite100"],
    ["pride-altar-paid", "Choir Gallery: the Censer on the spike, Pride's arch open", "story:choir-gallery:180:160:w1:paid-censer"],
    ["pride-claim-kneel", "Aurelia kneels, her last line shown", "story:spire-trial:222:312:w1:claim0"],
    ["pride-claim-sin", "The claim: Aurelia's Pride drawn into the Vessel", "story:spire-trial:222:312:w1:claim40"],
    ["pride-claim-note", "The claim: the Low Note, a shard of her bell, rising to the Vessel", "story:spire-trial:222:312:w1:claim120"],
    ["pride-spent", "The belfry after: Aurelia kneels spent", "story:spire-trial:410:312:w1:kills:locks"],
    ["pride-lock-snap", "At the Great Door: Aurelia's lock snaps", "story:door-hall:956:240:w1:kills:t58"],
    ["pride-lock-broken", "The Door after: Aurelia's lock gone", "story:door-hall:956:240:w1:kills:locks"],
    ["pride-forge-menu", "Cassian's forge: the Low Note, forge or Ember", "story:west-walk:572:296:w1:kills:forgemenu"],
    ["pride-forge-confirm", "The forge's confirmation: the Wing-Blades", "story:west-walk:572:296:w1:kills:forgeconfirm-weapon"],
    ["pride-forge-lay", "The forging: the Low Note carried to the anvil", "story:west-walk:572:296:w1:kills:forge20"],
    ["pride-forge-blow", "The forging: the second blow on the Low Note", "story:west-walk:572:296:w1:kills:forge64"],
    ["pride-forge-rise", "The forging: the Wing-Blades rising to the Vessel", "story:west-walk:572:296:w1:kills:forge-weapon:forge132"],
    ["pride-forge-done", "After the forging: Cassian on the Wing-Blades", "story:west-walk:572:296:w1:kills:forge-weapon:forge420"],
    ["blades-first", "The Wing-Blades' first beat", "story:choir-landing:320:272:w1:spent-weapon:slots-1:active-1:swing5"],
    ["blades-second", "The Wing-Blades' second beat", "story:choir-landing:320:272:w1:spent-weapon:slots-1:active-1:swing9"],
    ["blades-feathers", "The Wing-Blades' technique: two feathers", "story:choir-landing:320:272:w1:spent-weapon:slots-1:active-1:lash11"],
    ["pride-saint-shut", "The Choir Archive: the carved saint in the west corner", "story:choir-archive:224:320"],
    ["pride-saint-at", "At the archive's saint: the Up cue", "story:choir-archive:200:320"],
    ["pride-saint-draw", "Ansel's Hymnal drawn out of the niche", "story:choir-archive:200:320:saint50"],
    ["pride-saint-read", "Ansel's Hymnal, read", "story:choir-archive:200:320:saint420"],
    ["pride-saint-empty", "The archive's niche after", "story:choir-archive:224:320:w1:pages"],
    ["pride-roland", "Sir Roland reads Ansel's Hymnal", "story:choir-gallery:862:288:w1:pages:present"],
    ["pride-card-note", "The inventory: the Low Note", "story:west-walk:572:296:w1:kills:inv2-1"],
    ["wrath-shrine-cold", "Offering Floor: the shrine before the Vessel reaches it, its candles cold", "hub:offering-floor:150:312"],
    ["wrath-shrine-kindle", "Offering Floor: the Vessel's candle lit, the flame passing along the stand", "hub:offering-floor:100:312:t26"],
    ["wrath-shrine-lit", "Offering Floor: the shrine lit, the checkpoint", "hub:offering-floor:100:312:t120"],
    ["wrath-rest", "Offering Floor: at the shrine, the Up cue to rest", "hub:offering-floor:100:312"],
    ["wrath-terrace-warden", "Offering Floor: the terrace Warden on the runback", "hub:offering-floor:390:256:t20"],
    ["wrath-rest-zero", "Offering Floor: the shrine with every Relic given, the hero light only", "hub:offering-floor:100:312:zero"],
    ["wrath-warden-zero", "Furnace Walk: the Warden's tell with every Relic given, the hero light only", "hub:furnace-walk:250:288:t24:zero"],
    // NPCs (Milestone 2b): each figure at work, then mid-conversation (talk:<room>:<npc>:<point>).
    ["npc-cassian", "West Walk: Cassian at the anvil, the talk cue over his head", "hub:west-walk:612:296"],
    ["npc-maelis", "West Walk: Maelis by her confessional", "hub:west-walk:76:152"],
    ["npc-vespera", "Choir Gallery: Vespera on her perch", "hub:choir-gallery:500:120"],
    // Malakor (Milestone 3.6): each beat of each move, posed in the Cinder-Anvil.
    ["boss-dormant", "Cinder-Anvil: Malakor kneeling at the anvil, his back to the door", "boss:dormant:30:90:f1"],
    ["boss-reveal-rise", "The reveal: he rises from the anvil", "boss:reveal:60:150:f1"],
    ["boss-reveal-glare", "The reveal: turned, the visor on the Vessel", "boss:reveal:120:200"],
    ["boss-card", "The name card as he turns to fight", "boss:ready:4:200:card"],
    ["boss-idle", "Malakor standing ready, the chain dragging", "boss:ready:4:300:x470"],
    ["boss-sweep-tell", "Chain-Sweep tell: the chain looped overhead, going white", "boss:sweepTell:26:300"],
    ["boss-sweep", "Chain-Sweep: the chain along the floor", "boss:sweep:16:300"],
    ["boss-slam-tell", "Anvil Slam tell: crouched, hammer overhead, the landing marked", "boss:slamTell:26:250"],
    ["boss-leap", "Anvil Slam: at the top of the leap", "boss:leap:20:250"],
    ["boss-pull", "Anvil Slam: landed, shockwaves out, pulling the hammer", "boss:pull:6:200:x330:broken"],
    ["boss-charge-tell", "Brand Charge tell: brand lowered and glowing, foot scraping", "boss:chargeTell:30:200"],
    ["boss-charge", "Brand Charge: bent double, 36 px tall", "boss:charge:10:120"],
    ["boss-stun", "Wall stun: reeling against the winch wall, helmet ringing", "boss:stun:8:400:x570:f1"],
    ["boss-hack-tell", "Back-Hack tell: the hammer raised over his shoulder, the Vessel behind him", "boss:hackTell:12:420:x470:f1"],
    ["boss-sweep-return", "Phase two: the Chain-Sweep coming back the other way, behind him", "boss:sweep:14:300:p2:second"],
    ["boss-hack", "Back-Hack: the hammer swung behind him", "boss:hack:2:420:x470:f1"],
    ["boss-kneel", "Stagger: kneeling", "boss:kneel:20:380"],
    ["boss-roar", "Overheat: the roar, the chestplate burst", "boss:roar:16:250:p2"],
    ["boss-p2-rain", "Phase two: drops falling from the chains, the anvil broken", "boss:ready:4:330:p2:rain:broken"],
    ["boss-leap-sigil", "Brand Leap: the sigils and a column", "boss:leapPause:4:140:x320:p2:sigil:broken"],
    ["boss-defeated", "Defeated: kneeling, head bowed, the hammer flat", "boss:defeated:80:380:broken"],
    ["boss-zero", "Malakor's slam tell with every Relic given, the hero light only", "boss:slamTell:26:250:zero"],
    ["npc-roland", "Choir Gallery: Roland turned to the Vessel at the muster desk", "hub:choir-gallery:858:288"],
    ["npc-cassian-work", "West Walk: Cassian's hammer landing on the anvil, the Vessel away", "hub:west-walk:400:296:t270"],
    ["npc-roland-work", "Choir Gallery: Roland writing at the desk, the Vessel away", "hub:choir-gallery:760:288:t90"],
    ["talk-cassian", "Talking to Cassian: his greeting typed out", "talk:west-walk:cassian:full"],
    ["talk-maelis-menu", "Talking to Maelis: her topics, the second selected", "talk:west-walk:maelis:menu"],
    ["talk-vespera", "Talking to Vespera, every Relic given: mid-typing", "talk:choir-gallery:vespera:typing:zero"],
    ["talk-roland-menu", "Talking to Roland: his topics", "talk:choir-gallery:roland:menu"],
    ["talk-maelis-zero", "Talking to Maelis with every Relic given: the long topic list", "talk:west-walk:maelis:menu:zero"],
    ["talk-vespera-menu", "Talking to Vespera: her topics, the box below her perch", "talk:choir-gallery:vespera:menu"],
    // Milestone 4.2: the Abyssal lift and the Great Door hall.
    ["lift-quay", "Undercroft: the Abyssal lift's cage at rest on the quay, the Vessel at it", "hub:undercroft:900:232"],
    ["lift-sink", "Undercroft: the ride down, the gate shut and the cage sinking into its well", "hub:undercroft:900:232:ride40"],
    ["lift-descend", "Door hall: the cage coming down the shaft with the Vessel in it", "hub:undercroft:900:232:ride95"],
    ["lift-landed", "Door hall: the cage landed, its gate lifting", "hub:undercroft:900:232:ride140"],
    ["hall-west", "Door hall, west: the lift landing and the bridge over the chasm", "hub:door-hall:150:280"],
    ["hall-bridge", "Door hall: on the bridge, the fall through the broken aqueduct", "hub:door-hall:420:280"],
    ["hall-stair", "Door hall: the stair up to the dais", "hub:door-hall:810:272"],
    ["door-sealed", "The Great Door at the start: sockets empty, seven locks whole, medallions dark", "story:door-hall:980:240:gates0"],
    ["door-one", "One Keeper down: Wrath's medallion lit, his lock broken, the Censer in its socket", "story:door-hall:980:240:keepers1:locks1:gates1"],
    ["door-pending", "Wrath fallen and his lock breaking as the Door comes into view", "story:door-hall:980:240:keepers1:gates1:t30"],
    ["door-four", "Four Keepers down: four medallions lit, four locks broken, four sockets filled", "story:door-hall:980:240:keepers4:locks4:gates4"],
    ["door-six", "Six Keepers down, one lock left holding the leaves", "story:door-hall:980:240:keepers6:locks6:gates6"],
    // Milestone 4.4: the Door opening (a seven-lock save standing before it), and the Door open.
    ["open-blaze", "All seven locks broken: the medallions blaze", "story:door-hall:956:240:keepers7:locks7:gates7:t34"],
    ["open-split", "The Ring cracks and splits at the seam, light behind it", "story:door-hall:956:240:keepers7:locks7:gates7:t66"],
    ["open-swing", "The leaves swing in, a half of the Ring on each", "story:door-hall:956:240:keepers7:locks7:gates7:t120"],
    ["open-done", "The Great Door open: the passage and the sealed gate beyond", "story:door-hall:956:240:keepers7:locks7:gates7:opened"],
    ["open-threshold", "At the open Door: the cue to go through", "story:door-hall:1056:240:keepers7:locks7:gates7:opened"],
    ["tear-bend", "The tearing-out: the bars bend", "tearing:200"],
    ["tear-lift", "The tearing-out: the hand and the lift", "tearing:320"],
    ["tear-sins", "The tearing-out: the seven Sins", "tearing:560"],
    ["tear-good", "The tearing-out: he is there", "tearing:780"],
    ["tear-strike", "The tearing-out: Vespera strikes", "tearing:876"],
    ["tear-wings", "The tearing-out: her wings", "tearing:950"],
    ["tear-open", "The tearing-out: six wings open", "tearing:1200"],
    ["tear-floor", "The tearing-out: the floor goes", "tearing:1484"],
    ["high-hands", "Seven hands", "nehushtar:broken:150:240:p3"], ["high-down", "Drawn down", "nehushtar:broken:215:240:p3"], ["high-rise", "Six stones", "high:rise:100:2"],
    ["high-halo", "The Halo over the stones", "high:halo:34:1:q0"], ["high-host", "The False Host", "high:host:46:2:q1"], ["high-hours", "The Hours: three heights", "high:hours:120:1:q2"], ["high-veil", "The Veil of Fire", "high:veil:120:3:q1"], ["high-tithe", "The Tithe", "high:tithe:70:4:q3"], ["high-table", "The Table: one stone", "high:table:110:2:q2"],
    ["high-ray-thread", "The climb: the thread follows", "high:ray:26:12"], ["high-ray-swell", "The climb: the beam swells", "high:ray:71:12"], ["high-ray-far", "The climb: the beam from far below", "high:ray:84:16:far"], ["high-ray-far-tell", "The climb: the thread from far below", "high:ray:58:16:far"], ["high-ray-fade", "The climb: the beam thins", "high:ray:96:12"],
    ["high-ray-tell", "The climb: the ray stops", "high:ray:60:12"], ["high-ray", "The climb: the ray burns", "high:ray:80:12"], ["high-dawn", "The last two", "high:dawn:70:21"], ["high-coin", "One coin", "high:coin:60:21:q1"], ["high-held", "Held by the seven", "high:held:140:21:q0"], ["high-let-1", "The wings let go", "high:let:90:21:q0"], ["high-let-2", "What was left", "high:let:170:21:q0"],
    ["nehu-gather", "Gathering, the halo first", "nehushtar:gather:10:200"],
    ["nehu-reveal", "His name", "nehushtar:reveal:70:212"],
    ["nehu-halo-tell", "The Stolen Halo: the lines", "nehushtar:halo:26:240"],
    ["nehu-halo", "The Stolen Halo: burning", "nehushtar:halo:34:240"],
    ["nehu-host", "The False Host", "nehushtar:host:46:230"],
    ["nehu-brands-tell", "The Brands: the floor glows", "nehushtar:brands:28:240"],
    ["nehu-brands", "The Brands: falling", "nehushtar:brands:38:240"],
    ["nehu-hours", "The Hours", "nehushtar:hours:150:260"],
    ["nehu-veil", "The Veil of Fire", "nehushtar:veil:90:240"],
    ["nehu-tithe", "The Tithe", "nehushtar:tithe:80:220"],
    ["nehu-table-tell", "The Table: half the floor", "nehushtar:table:90:220:p2"],
    ["nehu-table", "The Table: teeth", "nehushtar:table:160:420:p2:x390"],
    ["nehu-beat", "Between the phases", "nehushtar:beat:60:220:p1"],
    ["nehu-sentence", "The Sentence", "nehushtar:sentence:210:320:p3"],
    ["nehu-stagger", "Staggered", "nehushtar:stagger:30:260"],
    ["nehu-fold", "Folding away", "nehushtar:fold:8:220"],
    ["nehu-broken", "The stage breaks", "nehushtar:broken:100:300:p3"],
    ["flap-up", "The second jump: wings up", "flap:west-walk:466:296:4"],
    ["flap-beat", "The second jump: the beat", "flap:west-walk:466:296:8"],
    ["flap-low", "The second jump: swept down", "flap:west-walk:466:296:12"],
    ["flap-ascent", "The second jump on the Ascent", "flap:ascent:780:936:5"],
    ["flap-home", "The Wings come home", "flap:ascent:780:936:26:home"],
    ["flap-home-beat", "The Wings come home: beating", "flap:ascent:780:936:40:home"],
    ["ascent-wake", "The Ascent: the first stones", "sky:ascent:150:1080:0"],
    ["ascent-light", "The Ascent: stones in the Lantern's light", "sky:ascent:480:1048:1"],
    ["ascent-wings", "The Ascent: the second jump's stretch", "sky:ascent:1084:836:2"],
    ["ascent-veil", "The Ascent: a curtain of light", "sky:ascent:1480:700:3"],
    ["ascent-aegis", "The Ascent: the passage and its blade", "sky:ascent:1240:520:4:t70"],
    ["ascent-stand", "The Ascent: the last three Relics", "sky:ascent:980:504:4"],
    ["ascent-beat", "The Ascent: stones on a beat", "sky:ascent:810:504:7"],
    ["ascent-top", "The Ascent: the shrine", "sky:ascent:1180:200:7"],
    ["last-stage", "The Archbishop's stage (grey)", "sky:last-stage:320:264:7"],
    ["last-six", "The six platforms (grey)", "sky:last-climb:316:1352:7"],
    ["last-climbing", "The climb (grey): the void behind", "sky:last-climb:404:928:7:climb"],
    ["last-summit", "The summit (grey)", "sky:last-climb:186:276:7:climb"],
    ["beyond-landing", "The Passage Below: the landing behind the Door", "story:door-passage:52:176:keepers7:locks7:gates7:opened"],
    ["beyond-stair", "The Passage Below: on the stair, the drowned city through the arches", "story:door-passage:300:248:keepers7:locks7:gates7:opened"],
    ["beyond-words", "The Passage Below: Vespera's words scratched in the wall", "story:door-passage:600:296:keepers7:locks7:gates7:opened"],
    ["beyond-words-read", "Reading them", "story:door-passage:600:296:keepers7:locks7:gates7:opened:talk1"],
    ["beyond-shrine", "The Passage Below: the shrine and the way to the gate", "story:door-passage:790:296:keepers7:locks7:gates7:opened"],
    ["beyond-hall", "Before the Sealed Gate: in from the west", "story:gate-hall:80:312:keepers7:locks7:gates7:opened"],
    ["beyond-hall-mid", "Before the Sealed Gate: the middle of the floor", "story:gate-hall:320:312:keepers7:locks7:gates7:opened:t150"],
    ["beyond-gate", "Before the Sealed Gate: at the gate", "story:gate-hall:556:312:keepers7:locks7:gates7:opened"],
    ["beyond-gate-read", "Reading it", "story:gate-hall:556:312:keepers7:locks7:gates7:opened:talk1"],
    ["beyond-hall-zero", "Before the Sealed Gate: no Relics, no Lantern", "hub:gate-hall:320:312:zero"],
    ["open-six", "Six locks broken: the Door stays shut", "story:door-hall:956:240:keepers6:locks6:gates6"],
    ["door-read", "Up at the Door: the plain account of its locks", "story:door-hall:1056:240:keepers1:locks1:gates1:talk1"],
  ];
  const stages = values.scene ? availableStages.filter(([scene]) => values.scene.includes(scene)) : availableStages;
  if (values.scene?.some(scene => !availableStages.some(([id]) => id === scene))) {
    throw Error(`Use --scene with ${availableStages.map(([id]) => id).join(", ")}.`);
  }
  if (values.film) {
    const { stage, commands, every } = JSON.parse(await readFile(values.film, "utf8"));
    await viewport(640, 360, 1);
    await evaluate(`window.__oathM1.stage(${JSON.stringify(stage)})`);
    for (let i = 0; i * every < commands.length; i++) {
      await evaluate(`window.__oathM1.play(${JSON.stringify(commands.slice(i * every, (i + 1) * every))})`);
      await evaluate(nextFrame);
      const { data } = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      await writeFile(join(out, `film-${String(i).padStart(4, "0")}.png`), Buffer.from(data, "base64"));
    }
    console.log(`Filmed ${commands.length} ticks in ${out}.`);
    return;
  }
  const captures = [];
  const captureSizes = [
    { cssWidth: 640, cssHeight: 360, dpr: 1, suffix: "1x" },
    { cssWidth: 640, cssHeight: 360, dpr: 2, suffix: "2x" },
    { cssWidth: 480, cssHeight: 270, dpr: 2, suffix: "960x540-dpr2" },
  ];
  for (const { cssWidth, cssHeight, dpr, suffix } of captureSizes) {
    await viewport(cssWidth, cssHeight, dpr);
    for (const [scene, label, staged] of stages) {
      await evaluate(`window.__oathM1.stage(${JSON.stringify(staged ?? scene)})`);
      await evaluate(nextFrame);
      const result = await snapshot();
      const { data } = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      const image = Buffer.from(data, "base64");
      const width = image.readUInt32BE(16);
      const height = image.readUInt32BE(20);
      assert.deepEqual([width, height], [cssWidth * dpr, cssHeight * dpr]);
      const file = `${scene}-${suffix}.png`;
      await writeFile(join(out, file), image);
      captures.push({ scene, label, file, width, height, dpr, staged: true, snapshot: result });
    }
  }

  const viewportChecks = [];
  const viewFixtures = [
    { css: [640, 360, 1], backing: [0, 0, 640, 360] },
    { css: [640, 360, 2], backing: [0, 0, 1280, 720] },
    { css: [683, 384, 2], backing: [43, 24, 1280, 720] },
    { css: [1024, 360, 1], backing: [192, 0, 640, 360] },
    { css: [420, 240, 1], backing: [0, 2, 420, 236] },
    { css: [1920, 1080, 1], backing: [0, 0, 1920, 1080] },
  ];
  for (const { css: [width, height, dpr], backing } of viewFixtures) {
    await viewport(width, height, dpr);
    const [x, y, w, h] = backing;
    const sample = [(x + w / 5) / dpr, (y + h * 0.75) / dpr];
    const checks = await evaluate(`({
      center: window.__oathM1.pointer(${width / 2}, ${height / 2}),
      offset: window.__oathM1.pointer(${sample.join(",")}),
      corner: window.__oathM1.pointer(0, 0),
      drawing: window.__oathM1.snapshot().drawing,
    })`);
    const actual = checks.drawing.viewport;
    assert.deepEqual([actual.x, actual.y, actual.width, actual.height], backing);
    assert(Math.abs(checks.center?.x - 320) <= 1.5 && Math.abs(checks.center?.y - 180) <= 1.5,
      `Viewport center failed for ${width}×${height} at DPR ${dpr}.`);
    assert(Math.abs(checks.offset?.x - 128) <= 0.01 && Math.abs(checks.offset?.y - 270) <= 0.01,
      `Off-center pointer failed for ${width}×${height} at DPR ${dpr}.`);
    if (x > 0 || y > 0) assert.equal(checks.corner, null, "A letterbox click mapped into the world.");
    viewportChecks.push({ width, height, dpr, ...checks });
  }

  // The great window must stay whole: always in the Ring and the East Walk, and across most of the
  // Choir's camera sweep, where the bridge's trial arch and the high slab scroll past it.
  const windowChecks = {};
  for (const [id, need] of [["ring", 1], ["east-walk", 1], ["choir-gallery", 0.6]]) {
    const sweep = await evaluate(`window.__oathM1.windowSweep(${JSON.stringify(id)})`);
    const share = sweep.whole / sweep.views.length;
    windowChecks[id] = { whole: sweep.whole, views: sweep.views.length, share: Number(share.toFixed(2)), cut: sweep.views.filter(v => !v.whole).map(v => v.camX) };
    assert(share >= need, `The great window in ${id} is whole in only ${sweep.whole}/${sweep.views.length} views.`);
  }

  // Every room shows at least one backdrop fall at its key camera, at least 60% visible.
  const fallChecks = {};
  for (const id of ["ring", "west-walk", "east-walk", "choir-gallery", "undercroft"]) {
    const falls = await evaluate(`window.__oathM1.fallVisibility(${JSON.stringify(id)})`);
    fallChecks[id] = falls;
    assert(falls.some(f => f.visible >= 0.6), `No backdrop fall in ${id} is 60% visible at its key camera.`);
  }

  // The landing and strike shakes move the presented frame and repeat its edge pixels, so no
  // strip of sky or stray art shows at the top or side while the camera shakes.
  const shakeChecks = {};
  for (const name of ["ring-full", "hub:west-walk:320:0", "hub:east-walk:320:0", "hub:choir-gallery:320:0", "hub:undercroft:320:0", "shaft"]) {
    for (const [sx, sy] of [[0, -7], [0, 7], [-6, 0], [6, 0]]) {
      const { bad, total } = await evaluate(`window.__oathM1.shakeMismatch(${JSON.stringify(name)}, ${sx}, ${sy})`);
      shakeChecks[`${name} ${sx},${sy}`] = bad;
      assert(bad / total < 0.01, `Shaking ${name} by ${sx},${sy} changes ${bad}/${total} pixels beyond the shift.`);
    }
  }

  const profileScene = ["road", "high", "nehushtar", "tearing", "vespera", "beyond", "beyond-hall", "ring", "hub", "boss", "aurelia", "midas", "midas-collect", "obediah", "obediah-weight", "gardens", "gardens-hall", "gardens-moth", "gardens-sentry", "sanctum", "sanctum-altar", "sanctum-penitent", "sanctum-moth", "maw", "maw-drain", "maw-crawler", "maw-leech", "vorag", "vorag-draught", "ignis", "ignis-open", "syrinx", "syrinx-burst", "gluttony-claim", "lust-claim", "envy-claim", "sloth-claim", "quarry-cart", "quarry-hammer", "vault-scale", "vault-lifts", "spire-bells", "spire-ladder", "cloister-court", "cloister-gallery"].includes(values["profile-scene"]) ? values["profile-scene"] : "shaft";
  const profileStage = {
    // The rebuilt wings (verification.js WINGS places them).
    "quarry-cart": "shaft", "quarry-hammer": "shaft", "vault-scale": "shaft", "vault-lifts": "shaft", "spire-bells": "shaft", "spire-ladder": "shaft", "cloister-court": "shaft", "cloister-gallery": "shaft", beyond: "hub:door-passage:430:296", "beyond-hall": "hub:gate-hall:320:312", ring: "ring-full", hub: "hub:choir-gallery:60:288", boss: "boss:leapPause:4:200:x320:p2:sigil:broken:rain",
    // The Spire's heaviest sequence: phase two, live from early in her Descent across the belfry.
    aurelia: "aurelia:descent:active:12:120:312:p2",
    // The Vault's candidates, both live from the tell with 16 coins on the floor: Dividend in phase two, and a Collection.
    midas: "midas:dividend:dividendTell:2:250:x340:p2:c16", "midas-collect": "midas:collect:collectTell:2:250:x340:c16",
    // Obediah's candidates, both live from the tell in phase two: the Stopped Hour, and the Counterweight.
    obediah: "obediah:stopped:stoppedTell:2:250:x491:p2", "obediah-weight": "obediah:weight:weightTell:2:250:x491:p2",
    // The Gardens' two widest views of glass: Mirror Court from the fountain, and the Shattered Hall.
    gardens: "hub:mirror-court:480:264", "gardens-hall": "hub:shattered-hall:240:312", "gardens-moth": "hub:mirror-court:620:264", "gardens-sentry": "hub:pale-terrace:520:240",
    // The Sanctum's two widest views of candles: the aisle between its banks, and the Pyre Altar.
    sanctum: "hub:votive-aisle:420:296", "sanctum-altar": "hub:pyre-altar:400:248", "sanctum-penitent": "hub:votive-aisle:520:296", "sanctum-moth": "hub:candle-tiers:512:176",
    // The Maw's widest breach and its bones; and the cistern from the tick its lever is pulled (4.10b).
    "maw-crawler": "hub:rib-walk:540:296", "maw-leech": "hub:cistern-steps-foot:520:320:dry",
    maw: "hub:rib-walk:600:296", "maw-drain": "hub:cistern-steps-foot:492:152:pull2",
    // Ignis, phase two and live from Votive Hands; and the great heart opening.
    road: "road:walk:1000", high: "high:hours:60:3:q2", nehushtar: "nehushtar:table:4:220:p2", tearing: "tearing:1040",
    vespera: "vespera:burn:burnTell:20:360:p2", vorag: "vorag:bite:biteTell:2:106", "vorag-draught": "vorag:draught:draughtTell:2:110:p2",
    ignis: "ignis:hands:handsTell:2:250:p2", "ignis-open": "ignis:open:open:2:250",
    // Syrinx, phase two and live from Through the Glass, three reflections standing.
    syrinx: "syrinx:glass:gone:2:250:p2:crowd3:mask-west",
    // Every Mirror at Once, live from the spear raised, two reflections standing to shatter with the glass.
    "syrinx-burst": "syrinx:burst:burst:2:250:crowd2",
    // Her claim (4.8e), from its first tick on through the fade to the Great Door.
    "gluttony-claim": "story:gullet-vault:70:312:w2:claim0", "lust-claim": "story:heart-forge:230:312:w6:claim0", "envy-claim": "story:shattered-hall:260:312:w5:claim0", "sloth-claim": "story:dormitory:300:312:w3:claim0", shaft: "shaft" }[profileScene];
  await evaluate(`window.__oathM1.stage(${JSON.stringify(profileStage)})`);
  const profileData = frameCount ? await evaluate(`window.__oathM1.profile(${frameCount}, ${JSON.stringify(profileScene)})`, Math.max(30000, frameCount * 110)) : null;
  const final = await snapshot();
  const [{ product, userAgent }, { gpu }] = await Promise.all([
    endpoint.send("Browser.getVersion"), endpoint.send("SystemInfo.getInfo"),
  ]);
  const glErrors = [...new Set(captures.flatMap(capture => capture.snapshot.glErrors ?? []).concat(final.glErrors ?? []))];
  const requests = [...net.requests].filter(url => /^https?:\/\//.test(url));
  const network = {
    local: requests.filter(url => new URL(url).origin === origin).map(url => new URL(url).pathname),
    external: requests.filter(url => new URL(url).origin !== origin),
    failed: net.failed,
  };
  const status = { consoleErrors: [...new Set(consoleErrors)], glErrors, warnings: [...new Set(warnings)], network };
  const report = {
    entry: "/v2/?verify", browser: product, userAgent, os: `${platform()} ${release()}`,
    cpu: cpus()[0]?.model, memoryGiB: Math.round(totalmem() / 1024 ** 3),
    gpu: { devices: gpu.devices, renderer: gpu.auxAttributes?.glRenderer, requestedSoftware: values.software },
    normalEntry, captures, keyboard, audio, viewportChecks, windowChecks, fallChecks, shakeChecks, profile: profileData, status,
  };
  await writeFile(join(out, "manifest.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(`Captured ${captures.length} frames and ${viewportChecks.length} viewport checks in ${out}.`);
  console.log(`Falls visible: ${Object.entries(fallChecks).map(([id, f]) => `${id} ${f.map(v => v.visible).join("/")}`).join(", ")}.`);
  console.log(`Great window whole: ${Object.entries(windowChecks).map(([id, w]) => `${id} ${w.whole}/${w.views}`).join(", ")}.`);
  const faults = [...status.consoleErrors, ...glErrors, ...network.external, ...network.failed];
  assert.equal(faults.length, 0, JSON.stringify(status, null, 2));
}

try {
  await capture();
} catch (error) {
  if (browserStderr) console.error(browserStderr);
  throw error;
} finally {
  if (endpoint?.socket.readyState === WebSocket.OPEN) {
    await endpoint.send("Browser.close", {}, undefined, 1000).catch(() => {});
    endpoint.socket.close();
  }
  if (child?.pid && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, "exit");
    child.kill();
    await Promise.race([exited, delay(1800)]);
  }
  server.closeAllConnections();
  server.close();
  const freshProfile = await realpath(profile).catch(() => null);
  const name = dirname(freshProfile ?? profile) === tempRoot ? relative(tempRoot, freshProfile ?? profile) : "";
  if (name.startsWith("oath-v2-chrome-") && !isAbsolute(name)) {
    await rm(freshProfile ?? profile, { recursive: true, force: true, maxRetries: 3 }).catch(error => console.warn(error.message));
  }
}
