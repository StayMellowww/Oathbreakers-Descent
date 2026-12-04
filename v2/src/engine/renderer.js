import { CONFIG } from "../config.js";
import { paintGreybox } from "../game/greybox-art.js";

const { width, height } = CONFIG;
const floatsPerVertex = 5;
const vertexSource = `#version 300 es
layout(location=0) in vec2 position;
layout(location=1) in vec3 ink;
uniform vec2 resolution;
out mediump vec3 pixelInk;
void main() {
  vec2 clip = position / resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  pixelInk = ink;
}`;
const fragmentSource = `#version 300 es
precision mediump float;
in vec3 pixelInk;
out vec4 outColor;
void main() {
  outColor = vec4(pixelInk, 1.0);
}`;
const presentVertex = `#version 300 es
out highp vec2 uv;
void main() {
  uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;
const presentFragment = `#version 300 es
precision mediump float;
in highp vec2 uv;
uniform sampler2D scene;
out vec4 outColor;
void main() {
  outColor = texture(scene, uv);
}`;

export function fitViewport(bufferWidth, bufferHeight) {
  const available = Math.min(bufferWidth / width, bufferHeight / height);
  const scale = available >= 1 ? Math.floor(available) : available;
  const displayWidth = Math.max(1, Math.floor(width * scale));
  const displayHeight = Math.max(1, Math.floor(height * scale));
  return {
    x: Math.floor((bufferWidth - displayWidth) / 2),
    y: Math.floor((bufferHeight - displayHeight) / 2),
    width: displayWidth,
    height: displayHeight,
    scale,
  };
}

function shader(gl, type, source) {
  const result = gl.createShader(type);
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(result);
    gl.deleteShader(result);
    throw new Error(message || "WebGL2 shader could not compile.");
  }
  return result;
}

function program(gl, vertex, fragment) {
  const vertexShader = shader(gl, gl.VERTEX_SHADER, vertex);
  const fragmentShader = shader(gl, gl.FRAGMENT_SHADER, fragment);
  const result = gl.createProgram();
  gl.attachShader(result, vertexShader);
  gl.attachShader(result, fragmentShader);
  gl.linkProgram(result);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(result);
    gl.deleteProgram(result);
    throw new Error(message || "WebGL2 program could not link.");
  }
  return result;
}

class RectangleBatch {
  constructor() {
    this.vertices = new Float32Array(2048 * 6 * floatsPerVertex);
    this.used = 0;
  }

  vertex(x, y, color) {
    this.vertices[this.used++] = x;
    this.vertices[this.used++] = y;
    this.vertices[this.used++] = color[0];
    this.vertices[this.used++] = color[1];
    this.vertices[this.used++] = color[2];
  }

  rect(x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    if (this.used + 6 * floatsPerVertex > this.vertices.length) {
      const expanded = new Float32Array(this.vertices.length * 2);
      expanded.set(this.vertices);
      this.vertices = expanded;
    }
    this.vertex(x, y, color);
    this.vertex(x + w, y, color);
    this.vertex(x, y + h, color);
    this.vertex(x, y + h, color);
    this.vertex(x + w, y, color);
    this.vertex(x + w, y + h, color);
  }
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
    if (!this.gl) throw new Error("WebGL2 is required to display the game.");
    this.batch = new RectangleBatch();
    this.frame = 0;
    this.initialize();
    canvas.addEventListener("webglcontextlost", event => event.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => this.initialize());
  }

  get lost() {
    return this.gl.isContextLost();
  }

  initialize() {
    const gl = this.gl;
    this.geometryProgram = program(gl, vertexSource, fragmentSource);
    this.presentProgram = program(gl, presentVertex, presentFragment);
    this.geometryArray = gl.createVertexArray();
    this.presentArray = gl.createVertexArray();
    this.buffer = gl.createBuffer();
    gl.bindVertexArray(this.geometryArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, floatsPerVertex * 4, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, floatsPerVertex * 4, 8);
    gl.useProgram(this.geometryProgram);
    gl.uniform2f(gl.getUniformLocation(this.geometryProgram, "resolution"), width, height);
    gl.useProgram(this.presentProgram);
    gl.uniform1i(gl.getUniformLocation(this.presentProgram, "scene"), 0);

    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.scene = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error("The native pixel framebuffer is incomplete.");
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.timing = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    this.pendingGpu = [];
    this.gpuSamples = new Map();
    this.resize();
  }

  resize() {
    const dpr = globalThis.devicePixelRatio || 1;
    const bufferWidth = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const bufferHeight = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== bufferWidth) this.canvas.width = bufferWidth;
    if (this.canvas.height !== bufferHeight) this.canvas.height = bufferHeight;
    this.viewport = fitViewport(bufferWidth, bufferHeight);
  }

  screenToLogical(clientX, clientY) {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const view = this.viewport;
    const x = (clientX - bounds.left) * this.canvas.width / bounds.width - view.x;
    const y = (clientY - bounds.top) * this.canvas.height / bounds.height - view.y;
    if (x < 0 || y < 0 || x >= view.width || y >= view.height) return null;
    return { x: x * width / view.width, y: y * height / view.height };
  }

  get gpuTimingAvailable() {
    return Boolean(this.timing);
  }

  get graphics() {
    const gl = this.gl;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      vendor: gl.getParameter(debug?.UNMASKED_VENDOR_WEBGL ?? gl.VENDOR),
      renderer: gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
    };
  }

  collectGpuSamples() {
    const gl = this.gl;
    if (!this.timing || this.lost) return;
    if (gl.getParameter(this.timing.GPU_DISJOINT_EXT)) {
      for (const item of this.pendingGpu) gl.deleteQuery(item.query);
      this.pendingGpu.length = 0;
      for (const [frame, sample] of this.gpuSamples) {
        if (sample.passes.length < 2) this.gpuSamples.delete(frame);
      }
      return;
    }
    while (this.pendingGpu.length &&
      gl.getQueryParameter(this.pendingGpu[0].query, gl.QUERY_RESULT_AVAILABLE)) {
      const { frame, name, query } = this.pendingGpu.shift();
      const gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(query);
      const sample = this.gpuSamples.get(frame) ?? { frame, gpuMs: 0, passes: [] };
      sample.gpuMs += gpuMs;
      sample.passes.push({ name, gpuMs });
      this.gpuSamples.set(frame, sample);
    }
    // Keep a bounded set if a profiler attaches and then stops collecting.
    while (this.gpuSamples.size > 900) this.gpuSamples.delete(this.gpuSamples.keys().next().value);
  }

  takeGpuSamples() {
    this.collectGpuSamples();
    const samples = [];
    for (const [frame, sample] of this.gpuSamples) {
      if (sample.passes.length < 2) continue;
      samples.push(sample);
      this.gpuSamples.delete(frame);
    }
    return samples;
  }

  pass(name, profile, submit) {
    const gl = this.gl;
    const start = performance.now();
    const query = profile ? gl.createQuery() : null;
    if (query) gl.beginQuery(this.timing.TIME_ELAPSED_EXT, query);
    submit();
    if (query) {
      gl.endQuery(this.timing.TIME_ELAPSED_EXT);
      this.pendingGpu.push({ frame: this.frame, name, query });
    }
    return { name, drawCalls: 1, cpuMs: performance.now() - start };
  }

  draw(game, { profile = false } = {}) {
    if (this.lost) return null;
    const gl = this.gl;
    this.frame++;
    const begin = performance.now();
    this.resize();
    this.batch.used = 0;
    paintGreybox(this.batch, game, width, height);
    const prepCpuMs = performance.now() - begin;
    if (profile || this.pendingGpu.length) this.collectGpuSamples();
    const timeGpu = profile && this.timing && this.pendingGpu.length <= 30;

    const geometry = this.pass("geometry", timeGpu, () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene);
      gl.viewport(0, 0, width, height);
      gl.useProgram(this.geometryProgram);
      gl.bindVertexArray(this.geometryArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.batch.vertices.subarray(0, this.batch.used), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, this.batch.used / floatsPerVertex);
    });
    const present = this.pass("present", timeGpu, () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const view = this.viewport;
      gl.viewport(view.x, this.canvas.height - view.y - view.height, view.width, view.height);
      gl.useProgram(this.presentProgram);
      gl.bindVertexArray(this.presentArray);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return {
      frame: this.frame, width, height, viewport: this.viewport,
      drawCalls: geometry.drawCalls + present.drawCalls,
      passes: [geometry, present], prepCpuMs, cpuMs: performance.now() - begin,
    };
  }

  readPixels() {
    if (this.lost) return null;
    const gl = this.gl;
    const stride = width * 4;
    const raw = new Uint8Array(stride * height);
    const ordered = new Uint8Array(raw.length);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (let y = 0; y < height; y++) {
      const source = (height - y - 1) * stride;
      ordered.set(raw.subarray(source, source + stride), y * stride);
    }
    return ordered;
  }
}
