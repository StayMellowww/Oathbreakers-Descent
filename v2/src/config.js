export const CONFIG = Object.freeze({
  // The demo (5.13) is the Narthex and Wrath only. The desktop demo sets the flag; ?demo tries it in a browser.
  IS_DEMO: globalThis.__OATH_DEMO__ === true || new URLSearchParams(globalThis.location?.search ?? "").has("demo"),
  width: 640,
  height: 360,
  tileSize: 8,
  masksByLoss: Object.freeze([8, 7, 7, 6, 5, 4, 4, 3]),
  hurtTicks: 66,
  dashCooldown: 21, // 0.35 s, the measured Emberwick dash cooldown
  crowdTicks: 73,
});
