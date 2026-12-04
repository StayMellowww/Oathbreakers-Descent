// Imported only by the explicit browser capture entry.
function statistics(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const at = fraction => sorted[Math.ceil(sorted.length * fraction) - 1];
  return { p50: at(0.5), p95: at(0.95), p99: at(0.99) };
}

export function installVerification({ game, renderer, clock, audio, test }) {
  const glErrors = new Set();

  function collectErrors() {
    const gl = renderer.gl;
    for (let code; (code = gl.getError()) !== gl.NO_ERROR;) glErrors.add(code);
  }

  function stage(name) {
    test.paused = true;
    clock.reset();
    game.reset();
    game.tick = 0;
    const { player, camera } = game;
    game.debug = false;
    switch (name) {
      case "chamber": break;
      case "shaft-head":
        game.enter("shaft");
        player.place(300, 344);
        camera.reset(game.room, player);
        break;
      case "shaft":
      case "shaft-clamp":
        game.enter("shaft-floor");
        player.place(name === "shaft" ? 480 : 892, name === "shaft" ? 328 : 200);
        camera.reset(game.room, player);
        break;
      case "landing":
        game.enter("shaft");
        player.place(318, 344);
        for (let i = 0; i < 120 && !game.lastLanding; i++) game.step({ move: i < 8 ? 1 : 0 });
        camera.animate(0, false);
        break;
      case "windup":
      case "active":
        player.place(475, 312);
        for (let i = 0; i < (name === "windup" ? 20 : 31); i++) game.step({ move: 0 });
        break;
      case "target":
        player.place(482, 312);
        game.step({ move: 0, command: "attack" });
        for (let i = 0; i < 12; i++) {
          if (game.step({ move: 0 })) break;
        }
        camera.animate(0, false);
        break;
      case "rig-full":
      case "rig-stripped":
        if (name === "rig-full") player.state.gates = [];
        player.place(200, 312);
        for (let i = 0; i < 30; i++) game.step({ move: 0 });
        break;
      case "rig-run":
        player.state.gates = [];
        player.place(160, 312);
        for (let i = 0; i < 14; i++) game.step({ move: 1 });
        break;
      case "rig-slash":
        player.state.gates = [];
        player.place(200, 312);
        game.step({ move: 0, command: "attack" });
        for (let i = 0; i < 6; i++) game.step({ move: 0 });
        break;
      case "rig-fall":
        game.enter("shaft");
        player.state.gates = [];
        player.place(318, 344);
        for (let i = 0; i < 120 && !(player.b.vy > 3 && player.feet > 330); i++) game.step({ move: i < 8 ? 1 : 0 });
        break;
      default: throw new Error(`Unknown stage ${name}`);
    }
    test.drawing = renderer.draw(game);
    collectErrors();
  }

  window.__oathM1 = {
    stage,
    pointer: (x, y) => renderer.screenToLogical(x, y),
    snapshot() {
      collectErrors();
      const { room, tick, camera, player, target } = game;
      return {
        room: room.id, tick, seed: room.seed, relics: player.wornCount, landing: game.lastLanding,
        camera: { x: camera.x, y: camera.y, shakeX: camera.shakeX, shakeY: camera.shakeY },
        player: {
          x: player.x, feet: player.feet, health: player.hp, soul: player.soul,
          action: player.action?.kind ?? null,
        },
        target: target && { hp: target.hp, flash: target.flash, tell: !!target.tell, active: !!target.active },
        drawing: test.drawing, graphics: renderer.graphics, glErrors: [...glErrors],
        audio: { state: audio.context?.state ?? "locked", muted: audio.muted },
      };
    },
    profile(count) {
      if (!Number.isInteger(count) || count < 1 || count > 1200 || test.frame) throw new Error("Invalid profile request");
      stage("shaft");
      let direction = 1;
      test.input = () => {
        if (game.player.x >= 600) direction = -1;
        if (game.player.x <= 380) direction = 1;
        return { move: direction };
      };
      test.paused = false;
      const warmup = 60;
      const capture = [];
      const gpu = [];
      let frameIndex = 0;
      return new Promise(resolve => {
        test.frame = frame => {
          frameIndex++;
          gpu.push(...renderer.takeGpuSamples());
          if (frameIndex > warmup && capture.length <= count) capture.push(frame);
          if (frameIndex <= warmup + count + 12) return;
          test.frame = test.input = null;
          test.paused = true;
          clock.reset();
          collectErrors();
          const intervals = capture.slice(1).map((item, index) => item.now - capture[index].now);
          const frames = capture.slice(1);
          const frameIds = new Set(frames.map(item => item.drawing.frame));
          const timed = gpu.filter(item => frameIds.has(item.frame));
          resolve({
            frames: count, warmupFrames: warmup, frameIntervalMs: statistics(intervals),
            intervalsAtLeast25Ms: intervals.filter(ms => ms >= 25).length,
            cpuMs: statistics(frames.map(item => item.cpuMs)),
            simulationMs: statistics(frames.map(item => item.simulationMs)),
            gpuMs: statistics(timed.map(item => item.gpuMs)),
            gpuTimingAvailable: renderer.gpuTimingAvailable, gpuSampleCount: timed.length,
            drawCalls: [...new Set(frames.map(item => item.drawing.drawCalls))],
            passes: frames[0].drawing.passes.map(pass => ({
              name: pass.name, drawCalls: pass.drawCalls,
              cpuMs: statistics(frames.map(item => item.drawing.passes.find(p => p.name === pass.name).cpuMs)),
              gpuMs: statistics(timed.flatMap(item => item.passes.filter(p => p.name === pass.name).map(p => p.gpuMs))),
            })),
          });
        };
      });
    },
  };
}
