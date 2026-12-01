/**
 * Quantiviq — living-system scene renderer (WebGL2, no dependencies).
 *
 * One instanced line pass (glow + core) and one point pass draw the whole
 * scene; pulses are small point sprites moved along the layer paths on the
 * CPU. There is no post-processing: the glow is a second, wider, dimmer
 * instance of the same geometry, which keeps the frame cheap enough for the
 * hero of a page that must hit LCP <= 2.5 s.
 */
import { buildScene, LAYER_ORDER, PLANE_H, PLANE_W } from './geometry';
import type { Concept, LayerKey } from './geometry';

export type SceneOptions = { layer: LayerKey | null; paused: boolean; mirror: boolean; reducedMotion: boolean; seed?: number; growth?: boolean; interactive?: boolean };
export type SceneHandle = { setLayer(layer: LayerKey | null): void; activateLayer(layer: LayerKey): void; setPaused(paused: boolean): void; setMirror(mirror: boolean): void; setReducedMotion(reduced: boolean): void; destroy(): void; _debug?: () => unknown };

const STAGE = [0.0235, 0.0196, 0.0275]; // #060507
const IVORY = [0.957, 0.937, 0.910];    // #f4efe8
const ACCENT = [0.878, 0.514, 0.639];   // #e083a3
const AMBER = [0.89, 0.588, 0.388];     // #e39663
const GROWTH_SECONDS = 2.8;
const PULSE_SPEED = 150; // plane units per second
const TRAIL = 6;
const SIGNAL_SECONDS = 2.2;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(sh));
  return sh;
}
function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
  return p;
}

const lineVS = [
  '#version 300 es',
  'precision highp float;',
  // corner from gl_VertexID: (-1,-1) (1,-1) (-1,1) (1,1) → along / across
  'in vec4 aSeg;',    // x1 y1 x2 y2 (plane units)
  'in vec4 aProps;',  // width, alpha, sway, growth
  'in vec2 aMeta;',   // z, layerIndex+1
  'uniform vec2 uRes;',
  'uniform vec2 uPlane;',
  'uniform float uTime;',
  'uniform float uGrowth;',
  'uniform float uActive;',   // layer index+1, or 0
  'uniform float uActiveMix;',// 0..1
  'uniform float uGlow;',     // 1 = halo pass
  'uniform float uMirror;',
  'uniform float uPathOnly;',
  'out float vAlpha;',
  'out float vAcross;',
  'out vec3 vColor;',
  'void main() {',
  '  vec2 aCorner = vec2((gl_VertexID == 1 || gl_VertexID == 3) ? 1.0 : -1.0, gl_VertexID >= 2 ? 1.0 : -1.0);',
  '  float g1 = min(1.0, aProps.w + 0.04);',
  '  float f = clamp((uGrowth - aProps.w) / max(0.0001, g1 - aProps.w), 0.0, 1.0);',
  // Connected endpoints and their interactive anchors stay registered. Life
  // comes from the light moving through the tree, rather than tearing limbs.
  '  vec2 a = aSeg.xy;',
  '  vec2 b = aSeg.zw;',
  '  b = mix(a, b, f);',
  '  vec2 scale = uRes / uPlane;',
  '  vec2 pa = a * scale;',
  '  vec2 pb = b * scale;',
  '  vec2 d = pb - pa;',
  '  float len = length(d);',
  '  vec2 n = len > 0.0001 ? vec2(-d.y, d.x) / len : vec2(0.0, 1.0);',
  '  float on = (aMeta.y > 0.5 && abs(aMeta.y - uActive) < 0.5) ? 1.0 : 0.0;',
  '  float boost = 1.0 + on * uActiveMix * 0.9;',
  '  float wpx = max(0.7, aProps.x * min(scale.x, scale.y) * boost) * mix(1.0, 2.4, uGlow);',
  '  vec2 p = mix(pa, pb, aCorner.x * 0.5 + 0.5) + n * aCorner.y * wpx * 0.5;',
  '  vec2 clip = vec2(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0);',
  '  clip.x *= mix(1.0, -1.0, uMirror);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  float depth = 0.58 + 0.42 * (aMeta.x + 1.0) * 0.5;',
  '  float thin = clamp(aProps.x * min(scale.x, scale.y) / 0.9, 0.0, 1.0);',
  '  vAlpha = aProps.y * depth * thin * mix(1.0, on * uActiveMix * 0.6 + 0.4, uGlow) * mix(1.0, on, uPathOnly);',
  '  vAcross = aCorner.y;',
  '  vColor = mix(vec3(0.957, 0.937, 0.910), vec3(0.878, 0.514, 0.639), on * uActiveMix * (1.0 - uGlow) * mix(0.35, 0.85, uPathOnly));',
  '}'
].join('\n');

const lineFS = [
  '#version 300 es',
  'precision highp float;',
  'in float vAlpha;',
  'in float vAcross;',
  'in vec3 vColor;',
  'uniform float uGlow;',
  'out vec4 frag;',
  'void main() {',
  '  float ac = abs(vAcross);',
  '  float core = 1.0 - smoothstep(0.45, 1.0, ac);',
  '  float halo = pow(max(0.0, 1.0 - ac), 2.6) * 0.24;',
  '  float a = vAlpha * mix(core, halo, uGlow);',
  '  frag = vec4(vColor * a, a);',
  '}'
].join('\n');

const pointVS = [
  '#version 300 es',
  'precision highp float;',
  'in vec2 aPos;',
  'in vec4 aProps;', // size (plane units), alpha, phase, kind (0 plain, 1 anchor, 2 root, 3 pulse)
  'in vec3 aColor;',
  'uniform vec2 uRes;',
  'uniform vec2 uPlane;',
  'uniform float uTime;',
  'uniform float uGrowth;',
  'uniform float uGrowthAt;',
  'uniform float uActive;',
  'uniform float uActiveMix;',
  'uniform float uMirror;',
  'out float vAlpha;',
  'out vec3 vColor;',
  'void main() {',
  '  float breath = aProps.z > 0.0 ? 1.0 + 0.06 * sin(uTime * 0.65 + aProps.z) : 1.0;',
  '  vec2 scale = uRes / uPlane;',
    '  // anchor activation is baked into aColor by the CPU each frame; keep the shader simple',
  '  float diameter = aProps.x * min(scale.x, scale.y) * 2.0 * breath;',
  '  gl_PointSize = max(1.25, diameter);',
  '  vec2 p = aPos * scale;',
  '  vec2 clip = vec2(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0);',
  '  clip.x *= mix(1.0, -1.0, uMirror);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  float coverage = min(1.0, diameter * diameter / 1.5625);',
  '  vAlpha = aProps.y * coverage * clamp((uGrowth - uGrowthAt) * 6.0, 0.0, 1.0);',
  '  vColor = aColor;',
  '}'
].join('\n');

const pointFS = [
  '#version 300 es',
  'precision highp float;',
  'in float vAlpha;',
  'in vec3 vColor;',
  'out vec4 frag;',
  'void main() {',
  '  float d = length(gl_PointCoord - vec2(0.5)) * 2.0;',
  '  float soft = 1.0 - smoothstep(0.2, 1.0, d);',
  '  float core = 1.0 - smoothstep(0.0, 0.5, d);',
  '  float a = vAlpha * (soft * 0.45 + core * 0.75);',
  '  frag = vec4(vColor * a, a);',
  '}'
].join('\n');

export function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

export function mountScene(canvas: HTMLCanvasElement, concept: Concept, opts: SceneOptions): SceneHandle | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  if (!gl) return null;
  let lineProg: WebGLProgram, pointProg: WebGLProgram;
  try {
    lineProg = program(gl, lineVS, lineFS);
    pointProg = program(gl, pointVS, pointFS);
  } catch (err) {
    console.warn('[scene] shaders unavailable', err);
    return null;
  }
  const scene = buildScene(concept, opts.seed ?? 20261129);
  const layerIndex = (k: LayerKey | null) => (k ? LAYER_ORDER.indexOf(k) + 1 : 0);

  // --- static buffers -------------------------------------------------------
  const segs = scene.segments;
  const segData = new Float32Array(segs.length * 4);
  const propData = new Float32Array(segs.length * 4);
  const metaData = new Float32Array(segs.length * 2);
  segs.forEach((s, i) => {
    segData.set([s.x1, s.y1, s.x2, s.y2], i * 4);
    propData.set([s.w, s.a, s.sway, s.g], i * 4);
    metaData.set([s.z, layerIndex(s.layer)], i * 2);
  });
  const nodes = scene.nodes;
  const nodePos = new Float32Array(nodes.length * 2);
  const nodeProps = new Float32Array(nodes.length * 4);
  const nodeColor = new Float32Array(nodes.length * 3);
  nodes.forEach((n, i) => {
    nodePos.set([n.x, n.y], i * 2);
    nodeProps.set([n.r, n.a, n.phase, n.kind === 'anchor' ? 1 : n.kind === 'root' ? 2 : 0], i * 4);
    nodeColor.set(n.kind === 'root' ? AMBER : IVORY, i * 3);
  });
  const pulseMax = scene.paths.length * (TRAIL + 1) * 2 + 24;
  const pulsePos = new Float32Array(pulseMax * 2);
  const pulseProps = new Float32Array(pulseMax * 4);
  const pulseColor = new Float32Array(pulseMax * 3);

  const buffers: WebGLBuffer[] = [];
  const buf = (data: Float32Array) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    buffers.push(b);
    return b;
  };
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const cornerBuf = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const segBuf = buf(segData);
  const propBuf = buf(propData);
  const metaBuf = buf(metaData);
  const attrib = (prog: WebGLProgram, name: string, size: number, buffer: WebGLBuffer, divisor: number) => {
    const loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(loc, divisor);
  };
  attrib(lineProg, 'aSeg', 4, segBuf, 1);
  attrib(lineProg, 'aProps', 4, propBuf, 1);
  attrib(lineProg, 'aMeta', 2, metaBuf, 1);

  // The chosen connection is the actual curved branch path, not a straight
  // decorative shortcut. Its normalized coordinates also match HTML anchors
  // in the wider homepage projection and the portrait mobile projection.
  const connectionSegments = scene.paths.flatMap(path => path.pts.slice(1).map((p, i) => ({ a: path.pts[i], b: p, layer: path.layer })));
  const connectionData = new Float32Array(connectionSegments.flatMap(s => [...s.a, ...s.b]));
  const connectionProps = new Float32Array(connectionSegments.flatMap(() => [2.4, 0.6, 0, 0]));
  const connectionMeta = new Float32Array(connectionSegments.flatMap(s => [0.8, layerIndex(s.layer)]));
  const connectionVao = gl.createVertexArray()!;
  gl.bindVertexArray(connectionVao);
  attrib(lineProg, 'aSeg', 4, buf(connectionData), 1);
  attrib(lineProg, 'aProps', 4, buf(connectionProps), 1);
  attrib(lineProg, 'aMeta', 2, buf(connectionMeta), 1);

  const pvao = gl.createVertexArray()!;
  const nodePosBuf = buf(nodePos);
  const nodePropBuf = buf(nodeProps);
  const nodeColorBuf = buf(nodeColor);
  const pulsePosBuf = buf(pulsePos);
  const pulsePropBuf = buf(pulseProps);
  const pulseColorBuf = buf(pulseColor);

  const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const lu = { res: U(lineProg, 'uRes'), plane: U(lineProg, 'uPlane'), time: U(lineProg, 'uTime'), growth: U(lineProg, 'uGrowth'), active: U(lineProg, 'uActive'), mix: U(lineProg, 'uActiveMix'), glow: U(lineProg, 'uGlow'), mirror: U(lineProg, 'uMirror'), pathOnly: U(lineProg, 'uPathOnly') };
  const pu = { res: U(pointProg, 'uRes'), plane: U(pointProg, 'uPlane'), time: U(pointProg, 'uTime'), growth: U(pointProg, 'uGrowth'), growthAt: U(pointProg, 'uGrowthAt'), mirror: U(pointProg, 'uMirror') };

  // --- state ----------------------------------------------------------------
  const state = { layer: opts.layer, paused: opts.paused, mirror: opts.mirror, reduced: opts.reducedMotion, visible: true, mix: opts.layer ? 1 : 0, elapsed: 0, lastTick: -1, lastDraw: -1, frames: 0, w: 0, h: 0, raf: 0, destroyed: false, contextLost: false };
  let signal: { layer: LayerKey; start: number } | null = null;
  const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  const paths = scene.paths.map(path => ({ ...path, lengths: path.pts.slice(1).map((p, i) => Math.hypot(p[0] - path.pts[i][0], p[1] - path.pts[i][1])) }));
  const pointAt = ({ pts, lengths, length }: typeof paths[number], u: number): [number, number] => {
    let target = (u % 1) * length;
    for (let i = 0; i < lengths.length; i++) {
      if (target <= lengths[i] || i === lengths.length - 1) {
        const t = lengths[i] ? target / lengths[i] : 0;
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
      }
      target -= lengths[i];
    }
    return pts[pts.length - 1];
  };

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (w !== state.w || h !== state.h) {
      state.w = w;
      state.h = h;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  let lastNodeLayer: LayerKey | null | undefined;
  let lastNodeMix = -1;
  const render = (time: number) => {
    if (state.destroyed || state.contextLost || !state.w) return;
    const t = time;
    const growth = state.reduced || !opts.growth ? 1 : ease(time / GROWTH_SECONDS);
    const active = layerIndex(state.layer);
    const mix = state.reduced ? (state.layer ? 1 : 0) : state.mix;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(STAGE[0], STAGE[1], STAGE[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(lineProg);
    gl.uniform2f(lu.res, state.w, state.h);
    gl.uniform2f(lu.plane, PLANE_W, PLANE_H);
    gl.uniform1f(lu.time, t);
    gl.uniform1f(lu.growth, growth);
    gl.uniform1f(lu.active, active);
    // On the interactive hero, emphasize the continuous chosen connection
    // rather than unrelated branch fragments that share its vertical band.
    gl.uniform1f(lu.mix, opts.interactive ? 0 : mix);
    gl.uniform1f(lu.mirror, state.mirror ? 1 : 0);
    gl.uniform1f(lu.pathOnly, 0);
    gl.bindVertexArray(vao);
    gl.uniform1f(lu.glow, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, segs.length);
    gl.uniform1f(lu.glow, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, segs.length);

    if (opts.interactive && active) {
      gl.bindVertexArray(connectionVao);
      gl.uniform1f(lu.pathOnly, 1);
      gl.uniform1f(lu.mix, 1);
      gl.uniform1f(lu.glow, 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, connectionSegments.length);
      gl.uniform1f(lu.glow, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, connectionSegments.length);
    }
    // points: nodes + pulses
    gl.useProgram(pointProg);
    gl.uniform2f(pu.res, state.w, state.h);
    gl.uniform2f(pu.plane, PLANE_W, PLANE_H);
    gl.uniform1f(pu.time, t);
    gl.uniform1f(pu.growth, growth);
    gl.uniform1f(pu.growthAt, 0);
    gl.uniform1f(pu.mirror, state.mirror ? 1 : 0);
    gl.bindVertexArray(pvao);
    const setPointAttribs = (posB: WebGLBuffer, propB: WebGLBuffer, colB: WebGLBuffer) => {
      const names: Array<[string, number, WebGLBuffer]> = [['aPos', 2, posB], ['aProps', 4, propB], ['aColor', 3, colB]];
      for (const [n, size, b] of names) {
        const loc = gl.getAttribLocation(pointProg, n);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      }
    };
    // node colours: anchors of the active layer → accent
    if (lastNodeLayer !== state.layer || lastNodeMix !== mix) {
      nodes.forEach((n, i) => {
      const on = n.kind === 'anchor' && n.layer === state.layer;
      const base = n.kind === 'root' ? AMBER : IVORY;
      for (let c = 0; c < 3; c++) nodeColor[i * 3 + c] = base[c] * (1 - mix) + (on ? ACCENT[c] * 1.25 : base[c]) * mix;
      nodeProps[i * 4 + 1] = n.a * (1 + (on ? mix * 0.6 : 0));
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, nodeColorBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nodeColor);
      gl.bindBuffer(gl.ARRAY_BUFFER, nodePropBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nodeProps);
      lastNodeLayer = state.layer;
      lastNodeMix = mix;
    }
    setPointAttribs(nodePosBuf, nodePropBuf, nodeColorBuf);
    gl.uniform1f(pu.growthAt, 0.6);
    gl.drawArrays(gl.POINTS, 0, nodes.length);

    // pulses
    let n = 0;
    paths.forEach((p) => {
      const isActive = p.layer === state.layer;
      const count = isActive ? 2 : 1;
      const period = p.length / PULSE_SPEED;
      for (let k = 0; k < count; k++) {
        const head = ((t / period) * (opts.interactive ? 0.85 : 0.35) + k / count + LAYER_ORDER.indexOf(p.layer) * 0.137) % 1;
        for (let j = 0; j <= TRAIL; j++) {
          const u = head - j * 0.014;
          if (u < 0) continue;
          const [x, y] = pointAt(p, u);
          pulsePos[n * 2] = x;
          pulsePos[n * 2 + 1] = y;
          const fade = 1 - j / (TRAIL + 1);
          const size = (isActive ? 3.2 : 2.2) * (0.55 + fade * 0.45);
          pulseProps[n * 4] = size;
          pulseProps[n * 4 + 1] = (isActive ? 0.8 : 0.18) * fade * fade * growth;
          pulseProps[n * 4 + 2] = 0;
          pulseProps[n * 4 + 3] = 3;
          const col = isActive ? ACCENT : IVORY;
          for (let c = 0; c < 3; c++) pulseColor[n * 3 + c] = col[c];
          n += 1;
        }
      }
    });
    if (signal && !state.reduced) {
      const progress = Math.min(1, (t - signal.start) / SIGNAL_SECONDS);
      const path = paths.find(p => p.layer === signal!.layer)!;
      for (let j = 0; j < 20; j++) {
        const u = progress - j * 0.008;
        if (u < 0) continue;
        const [x, y] = pointAt(path, Math.min(0.99999, u));
        const fade = 1 - j / 20;
        pulsePos.set([x, y], n * 2);
        pulseProps.set([j === 0 ? 8 : 3.8, fade * 0.95, 0, 3], n * 4);
        pulseColor.set(j < 3 ? IVORY : ACCENT, n * 3);
        n++;
      }
      if (progress === 1) {
        const layer = signal.layer;
        signal = null;
        canvas.dispatchEvent(new CustomEvent('scene-signal-end', { detail: layer }));
      }
    }
    if (n) {
      gl.bindBuffer(gl.ARRAY_BUFFER, pulsePosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pulsePos.subarray(0, n * 2));
      gl.bindBuffer(gl.ARRAY_BUFFER, pulsePropBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pulseProps.subarray(0, n * 4));
      gl.bindBuffer(gl.ARRAY_BUFFER, pulseColorBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pulseColor.subarray(0, n * 3));
      setPointAttribs(pulsePosBuf, pulsePropBuf, pulseColorBuf);
      gl.uniform1f(pu.growthAt, -1);
      gl.drawArrays(gl.POINTS, 0, n);
    }
    state.frames++;
  };

  const loop = (timeMs: number) => {
    state.raf = 0;
    if (state.destroyed || state.contextLost) return;
    if (!state.visible || document.hidden) { state.lastTick = -1; return; }
    const running = !state.paused && !state.reduced;
    const delta = running && state.lastTick >= 0 ? Math.min(0.1, (timeMs - state.lastTick) / 1000) : 0;
    state.elapsed += delta;
    state.lastTick = running ? timeMs : -1;
    const target = state.layer ? 1 : 0;
    state.mix = running ? state.mix + (target - state.mix) * (1 - Math.exp(-delta / 0.18)) : state.reduced ? target : state.mix;
    if (Math.abs(target - state.mix) < 0.002) state.mix = target;
    // 30 fps is ample for quiet light pulses; paused frames keep their exact
    // accumulated time, so resuming never jumps to a different tree state.
    if (!running || state.lastDraw < 0 || timeMs - state.lastDraw >= 1000 / 30 - 1) {
      render(state.elapsed);
      state.lastDraw = timeMs;
    }
    if (running) {
      state.raf = requestAnimationFrame(loop);
    }
  };
  const kick = () => {
    if (!state.raf && !state.destroyed) state.raf = requestAnimationFrame(loop);
  };
  resize();
  render(0);

  const ro = new ResizeObserver(() => {
    resize();
    if (!state.raf) render(state.elapsed);
  });
  ro.observe(canvas);
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => {
    state.visible = entries.some((e) => e.isIntersecting);
    state.lastTick = -1;
    if (state.visible) kick();
  }, { rootMargin: '120px' }) : null;
  io?.observe(canvas);
  const onVis = () => {
    state.lastTick = -1;
    if (!document.hidden) kick();
  };
  document.addEventListener('visibilitychange', onVis);
  const onLost = (e: Event) => {
    e.preventDefault();
    state.contextLost = true;
    canvas.dispatchEvent(new CustomEvent('scene-fallback'));
  };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    _debug: () => ({ segs: segs.length, nodes: nodes.length, frames: state.frames, elapsed: state.elapsed, paused: state.paused, reduced: state.reduced, running: !!state.raf, signal: signal && { layer: signal.layer, progress: (state.elapsed - signal.start) / SIGNAL_SECONDS }, err: gl.getError(), w: state.w, h: state.h, seg: Array.from(segData.slice(0, 8)), prop: Array.from(propData.slice(0, 8)), nan: segData.some(Number.isNaN) }),
    activateLayer(layer) {
      state.layer = layer;
      state.mix = 1;
      signal = !state.reduced && !state.paused ? { layer, start: state.elapsed } : null;
      if (!signal) canvas.dispatchEvent(new CustomEvent('scene-signal-end', { detail: layer }));
      state.lastDraw = -1;
      kick();
    },
    setLayer(layer) {
      if (signal && signal.layer !== layer) signal = null;
      state.layer = layer;
      state.mix = state.paused || state.reduced ? (layer ? 1 : 0) : 0;
      state.lastDraw = -1;
      kick();
    },
    setPaused(paused) {
      state.paused = paused;
      state.lastTick = -1;
      state.lastDraw = -1;
      kick();
    },
    setMirror(mirror) {
      state.mirror = mirror;
      state.lastDraw = -1;
      kick();
    },
    setReducedMotion(reduced) {
      state.reduced = reduced;
      if (reduced && signal) {
        const layer = signal.layer;
        signal = null;
        canvas.dispatchEvent(new CustomEvent('scene-signal-end', { detail: layer }));
      }
      state.lastTick = -1;
      state.lastDraw = -1;
      kick();
    },
    destroy() {
      state.destroyed = true;
      if (state.raf) cancelAnimationFrame(state.raf);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      // the context is intentionally NOT lost here: React StrictMode remounts on
      // the same canvas in development, and a lost context cannot be revived there.
      for (const b of buffers) { gl.deleteBuffer(b); }
      gl.deleteProgram(lineProg); gl.deleteProgram(pointProg);
      gl.deleteVertexArray(vao); gl.deleteVertexArray(pvao); gl.deleteVertexArray(connectionVao);
    },
  };
}
