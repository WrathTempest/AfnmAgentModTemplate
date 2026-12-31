import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../contexts/vfx/sharedGL';
import { rarityToColour } from '../../types/rarity';
import { Item } from '../../types/item';
import { elementToTint } from '../../types/element';
import {
  computeScatterPositions,
  revealDelayMs,
  collectDelayMs,
  revealEndMs,
  INITIAL_SHOW_MS,
  SHARD_REVEAL_MS,
  COLLECT_MS,
  PARTICLE_COUNT,
} from './jadeCutterAnim';

// WebGL replacement for the per-shard DOM cutting animation, used for large cuts
// where rendering thousands of ItemComponents (each with its own Redux
// subscriptions and tooltip) freezes the UI. Every shard becomes a handful of
// GPU instances drawn in two instanced passes from one canvas. The visuals match
// the DOM path: entrance bounce, diagonal split, drop reveal, crack flash,
// particle burst, then a sweep into the bottom-left corner.

const TEX_SIZE = 128;
const MAX_TEX_LAYERS = 64;
// 2 shard halves + 1 drop + 1 flash + PARTICLE_COUNT particles per shard.
const INSTANCES_PER_SHARD = 4 + PARTICLE_COUNT;
const MAX_INSTANCES = 65536;
const SHARD_SPRITE_CAP = Math.floor(MAX_INSTANCES / INSTANCES_PER_SHARD);
const FLOATS_PER = 11;

// Instance layout (float offsets, stride = FLOATS_PER):
// [0] type (0 top-half, 1 bottom-half, 2 drop, 3 flash, 4 particle)
// [1,2] landX,Y  [3] revealAt(ms)  [4] collectAt(ms)  [5] texLayer
// [6,7,8] colorRGB  [9] particleAngle(rad)  [10] particleRing(0|1)

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_quad;
in float a_type;
in vec2 a_land;
in float a_revealAt;
in float a_collectAt;
in float a_texLayer;
in vec3 a_color;
in float a_angle;
in float a_ring;
uniform float u_time;
uniform float u_startTime;
uniform vec2 u_resolution;
uniform vec2 u_corner;
uniform int u_pass;
uniform int u_identify;
out vec2 v_uv;
out float v_alpha;
flat out float v_layer;
flat out vec3 v_color;
flat out float v_type;
flat out float v_bright;
flat out float v_scan;

const float INITIAL_SHOW = ${INITIAL_SHOW_MS.toFixed(1)};
const float REVEAL = ${SHARD_REVEAL_MS.toFixed(1)};
const float COLLECT = ${COLLECT_MS.toFixed(1)};
const float SHARD_SIZE = 110.0;
const float DROP_SIZE = 86.0;
const float FLASH_SIZE = 80.0;

void cull() {
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
  v_alpha = 0.0; v_uv = vec2(0.0); v_layer = 0.0; v_color = vec3(0.0);
  v_type = -1.0; v_bright = 1.0;
  v_scan = -1.0;
}

void main() {
  float type = a_type;
  bool additive = type >= 2.5; // flash + particles draw in the additive pass
  if ((u_pass == 1) != additive) { cull(); return; }

  float t = u_time - u_startTime;

  vec2 pos = a_land;
  float scale = 1.0;
  float alpha = 1.0;
  float rot = 0.0;
  float bright = 1.0;
  float size = SHARD_SIZE;
  v_scan = -1.0;

  // Shared entrance bounce (the intact shard popping in) used by both halves.
  float te = clamp(t / INITIAL_SHOW, 0.0, 1.0);
  float entScale = te < 0.7 ? mix(0.2, 1.18, te / 0.7) : mix(1.18, 1.0, (te - 0.7) / 0.3);
  float entAlpha = clamp(te / 0.7, 0.0, 1.0);
  float entBright = te < 0.7 ? mix(0.4, 1.4, te / 0.7) : mix(1.4, 1.0, (te - 0.7) / 0.3);

  if (type < 1.5) {
    // Shard halves: pop in intact, then split apart along the diagonal.
    scale = entScale;
    alpha = entAlpha;
    bright = entBright;
    float sp = clamp((t - a_revealAt) / REVEAL, 0.0, 1.0);
    if (u_identify == 1) {
      if (type > 0.5) { cull(); return; }
      v_scan = sp;
      pos.y -= sin(sp * 3.14159) * 8.0;
      scale *= 1.0 + sp * 0.08;
      alpha *= 1.0 - smoothstep(0.35, 1.0, sp);
      bright += sin(sp * 3.14159) * 0.5;
    } else if (sp > 0.0) {
      float e = sp * sp; // heavy ease-in, like the split keyframe
      float dir = type < 0.5 ? -1.0 : 1.0; // top flies up-left, bottom down-right
      pos += vec2(0.55 * SHARD_SIZE * dir, 1.10 * SHARD_SIZE * dir) * e;
      rot = radians(45.0) * dir * e;
      alpha = 1.0 - sp;
      scale = 1.0;
      bright = 1.0;
    }
    if (sp >= 1.0) { cull(); return; }
  } else if (type < 2.5) {
    // Drop: revealed under the split, then sweeps into the corner.
    size = DROP_SIZE;
    if (t < a_revealAt) { cull(); return; }
    float tr = clamp((t - a_revealAt) / REVEAL, 0.0, 1.0);
    if (tr < 0.45) { scale = mix(0.0, 1.4, tr / 0.45); }
    else if (tr < 0.7) { scale = mix(1.4, 0.92, (tr - 0.45) / 0.25); }
    else { scale = mix(0.92, 1.0, (tr - 0.7) / 0.3); }
    alpha = tr < 0.2 ? 0.0 : (tr < 0.45 ? (tr - 0.2) / 0.25 : 1.0);
    if (tr < 0.45) { bright = mix(3.0, 2.0, tr / 0.45); }
    else if (tr < 0.7) { bright = mix(2.0, 1.2, (tr - 0.45) / 0.25); }
    else { bright = mix(1.2, 1.0, (tr - 0.7) / 0.3); }
    if (t >= a_collectAt) {
      float tc = clamp((t - a_collectAt) / COLLECT, 0.0, 1.0);
      float ec = tc * tc; // accelerate toward the corner
      pos = mix(a_land, u_corner, ec);
      scale *= mix(1.0, 0.35, ec);
      alpha = 1.0 - tc;
      if (tc >= 1.0) { cull(); return; }
    }
  } else {
    // Flash + particles, both triggered at the split.
    if (t < a_revealAt) { cull(); return; }
    float tf = clamp((t - a_revealAt) / REVEAL, 0.0, 1.0);
    if (type < 3.5) {
      // Crack flash: a radial pulse that scales up and fades.
      size = FLASH_SIZE;
      if (tf < 0.05) { scale = mix(0.3, 1.8, tf / 0.05); alpha = mix(0.0, 1.0, tf / 0.05); }
      else if (tf < 0.25) { scale = mix(1.8, 2.6, (tf - 0.05) / 0.2); alpha = mix(1.0, 0.5, (tf - 0.05) / 0.2); }
      else { scale = mix(2.6, 3.4, (tf - 0.25) / 0.75); alpha = mix(0.5, 0.0, (tf - 0.25) / 0.75); }
    } else {
      // Particle: flies outward along its angle, two size/colour rings.
      float maxDist = a_ring < 0.5 ? 110.0 : 75.0;
      size = a_ring < 0.5 ? 8.0 : 5.0;
      if (u_identify == 1) {
        float angle = a_angle + tf * 1.6;
        pos += vec2(cos(angle), sin(angle)) * ((1.0 - tf) * maxDist);
      } else {
        pos += vec2(cos(a_angle), sin(a_angle)) * (tf * maxDist);
      }
      alpha = tf < 0.04 ? tf / 0.04 : (1.0 - tf) / 0.96;
    }
    if (tf >= 1.0) { cull(); return; }
  }

  if (alpha <= 0.0) { cull(); return; }

  float s = sin(rot), c = cos(rot);
  vec2 local = (a_quad - 0.5) * size * scale;
  vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 pixel = pos + rotated;
  vec2 clip = pixel / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_quad;
  v_alpha = clamp(alpha, 0.0, 1.0);
  v_layer = a_texLayer;
  v_color = a_color;
  v_type = type;
  v_bright = bright;
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
in vec2 v_uv;
in float v_alpha;
flat in float v_layer;
flat in vec3 v_color;
flat in float v_type;
flat in float v_bright;
flat in float v_scan;
uniform sampler2DArray u_textures;
uniform int u_identify;
out vec4 fragColor;

void main() {
  if (v_type < 2.5) {
    // Textured sprites: shard halves (0,1) and drop (2). Halves discard their
    // off-diagonal portion so the two pieces together form the intact shard.
    if (v_type < 1.5 && u_identify == 0) {
      float boundary = 0.65 - 0.30 * v_uv.x; // diagonal cut line in UV space
      bool top = v_type < 0.5;
      if (top ? (v_uv.y > boundary) : (v_uv.y < boundary)) discard;
    }
    vec4 tex = texture(u_textures, vec3(v_uv, v_layer));
    if (tex.a < 0.02) discard;
    vec3 rgb = min(tex.rgb * v_bright, vec3(1.0));
    if (u_identify == 1 && v_type < 0.5 && v_scan > 0.0) {
      float band = exp(-pow((v_uv.y - v_scan) * 28.0, 2.0));
      rgb = mix(rgb, mix(v_color, vec3(1.0), 0.55), band * 0.85);
    }
    float a = tex.a * v_alpha;
    fragColor = vec4(rgb * a, a); // premultiplied over
  } else if (v_type < 3.5) {
    // Crack flash: warm-white core, teal mid, transparent edge.
    float r = length(v_uv - 0.5) * 2.0;
    vec3 warm = vec3(255.0, 248.0, 176.0) / 255.0;
    vec3 teal = vec3(80.0, 200.0, 160.0) / 255.0;
    vec3 col;
    float ga;
    if (r < 0.45) { col = mix(warm, teal, r / 0.45); ga = mix(1.0, 0.6, r / 0.45); }
    else { col = teal; ga = mix(0.6, 0.0, clamp((r - 0.45) / 0.55, 0.0, 1.0)); }
    if (u_identify == 1) {
      col = mix(v_color, vec3(1.0), 0.35);
      ga = exp(-pow((r - 0.65) * 12.0, 2.0)) * 0.8;
    }
    float a = ga * v_alpha;
    fragColor = vec4(col * a, a); // premultiplied additive
  } else {
    // Particle: soft glowing dot.
    float r = length(v_uv - 0.5) * 2.0;
    float a = (1.0 - smoothstep(0.2, 1.0, r)) * v_alpha;
    fragColor = vec4(v_color * a, a); // premultiplied additive
  }
}`;

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  return m
    ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255]
    : [1, 1, 1];
}

const PARTICLE_RING0: [number, number, number] = [255 / 255, 248 / 255, 176 / 255];
const PARTICLE_RING1: [number, number, number] = [150 / 255, 230 / 255, 200 / 255];

const imageCache = new Map<string, HTMLImageElement>();
function getOrLoadImage(src: string): HTMLImageElement {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  imageCache.set(src, img);
  return img;
}

interface BurstState {
  gl: WebGL2RenderingContext;
  vao: WebGLVertexArrayObject | null;
  instBuf: WebGLBuffer | null;
  quadBuf: WebGLBuffer | null;
  texture: WebGLTexture | null;
  texIndexMap: Map<string, number>;
  pendingTextures: Map<string, { img: HTMLImageElement; layer: number }>;
  nextLayer: number;
  textureCapacity: number;
  uTime: WebGLUniformLocation | null;
  uStartTime: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uCorner: WebGLUniformLocation | null;
  uPass: WebGLUniformLocation | null;
  uTextures: WebGLUniformLocation | null;
  uIdentify: WebGLUniformLocation | null;
  instanceData: Float32Array;
  instanceCount: number;
  startTime: number;
  offscreen: HTMLCanvasElement;
  offCtx: CanvasRenderingContext2D;
}

function uploadTexLayer(state: BurstState, img: HTMLImageElement, layer: number): void {
  const { gl, texture, offscreen, offCtx } = state;
  offCtx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
  offCtx.drawImage(img, 0, 0, TEX_SIZE, TEX_SIZE);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texSubImage3D(
    gl.TEXTURE_2D_ARRAY,
    0,
    0,
    0,
    layer,
    TEX_SIZE,
    TEX_SIZE,
    1,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    offscreen,
  );
}

function getTexLayer(state: BurstState, icon: string): number {
  const existing = state.texIndexMap.get(icon);
  if (existing !== undefined) return existing;
  if (state.nextLayer >= state.textureCapacity) return 0;

  const layer = state.nextLayer++;
  state.texIndexMap.set(icon, layer);

  const img = getOrLoadImage(icon);
  if (img.complete && img.naturalWidth > 0) {
    uploadTexLayer(state, img, layer);
  } else {
    state.pendingTextures.set(icon, { img, layer });
    img.addEventListener(
      'load',
      () => {
        const pending = state.pendingTextures.get(icon);
        if (pending) {
          uploadTexLayer(state, img, pending.layer);
          state.pendingTextures.delete(icon);
        }
      },
      { once: true },
    );
  }
  return layer;
}

interface JadeCutBurstProps {
  pairs: { shard: Item; drop: Item }[];
  mode?: 'cut' | 'identify';
}

export const JadeCutBurst: React.FC<JadeCutBurstProps> = ({ pairs, mode = 'cut' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<SharedGLRegistration<BurstState> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    sizeCanvas();

    const effect: SharedGLEffect<BurstState> = {
      key: 'jadeCutBurst',
      vertSrc: VERT_SRC,
      fragSrc: FRAG_SRC,
      setup: (gl, program) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]),
          gl.STATIC_DRAW,
        );
        const aQuad = gl.getAttribLocation(program, 'a_quad');
        gl.enableVertexAttribArray(aQuad);
        gl.vertexAttribPointer(aQuad, 2, gl.FLOAT, false, 0, 0);

        const instBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, MAX_INSTANCES * FLOATS_PER * 4, gl.DYNAMIC_DRAW);

        const stride = FLOATS_PER * 4;
        const bindInst = (name: string, size: number, offsetFloats: number) => {
          const loc = gl.getAttribLocation(program, name);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offsetFloats * 4);
          gl.vertexAttribDivisor(loc, 1);
        };
        bindInst('a_type', 1, 0);
        bindInst('a_land', 2, 1);
        bindInst('a_revealAt', 1, 3);
        bindInst('a_collectAt', 1, 4);
        bindInst('a_texLayer', 1, 5);
        bindInst('a_color', 3, 6);
        bindInst('a_angle', 1, 9);
        bindInst('a_ring', 1, 10);
        gl.bindVertexArray(null);

        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
        const hardwareLayers: unknown = gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS);
        const textureCapacity = mode === 'identify'
          ? Math.max(1, Math.min(typeof hardwareLayers === 'number' ? hardwareLayers : 256,
            new Set(pairs.flatMap(({ shard, drop }) => [shard.icon, drop.icon])).size))
          : MAX_TEX_LAYERS;
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, TEX_SIZE, TEX_SIZE, textureCapacity);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        const offscreen = document.createElement('canvas');
        offscreen.width = TEX_SIZE;
        offscreen.height = TEX_SIZE;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) throw new Error('JadeCutBurst: 2D context unavailable');

        return {
          gl,
          vao,
          instBuf,
          quadBuf,
          texture,
          texIndexMap: new Map(),
          pendingTextures: new Map(),
          nextLayer: 0,
          textureCapacity,
          uTime: gl.getUniformLocation(program, 'u_time'),
          uStartTime: gl.getUniformLocation(program, 'u_startTime'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uCorner: gl.getUniformLocation(program, 'u_corner'),
          uPass: gl.getUniformLocation(program, 'u_pass'),
          uTextures: gl.getUniformLocation(program, 'u_textures'),
          uIdentify: gl.getUniformLocation(program, 'u_identify'),
          instanceData: new Float32Array(MAX_INSTANCES * FLOATS_PER),
          instanceCount: 0,
          startTime: 0,
          offscreen,
          offCtx,
        };
      },
      render: (gl, _program, state, frame) => {
        if (state.instanceCount === 0) return;

        for (const [icon, pending] of state.pendingTextures) {
          if (pending.img.complete && pending.img.naturalWidth > 0) {
            uploadTexLayer(state, pending.img, pending.layer);
            state.pendingTextures.delete(icon);
          }
        }

        const vh = frame.height / 100;
        gl.uniform1f(state.uTime, performance.now());
        gl.uniform1f(state.uStartTime, state.startTime);
        gl.uniform2f(state.uResolution, frame.width, frame.height);
        gl.uniform2f(state.uCorner, 6 * vh, frame.height - 6 * vh);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, state.texture);
        gl.uniform1i(state.uTextures, 0);
        gl.uniform1i(state.uIdentify, mode === 'identify' ? 1 : 0);
        gl.bindVertexArray(state.vao);
        gl.enable(gl.BLEND);

        // Over pass: shard halves + drops, premultiplied source-over.
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(state.uPass, 0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, state.instanceCount);

        // Additive pass: crack flash + particles glow over the scene.
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1i(state.uPass, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, state.instanceCount);

        gl.bindVertexArray(null);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.instBuf);
        gl.deleteBuffer(state.quadBuf);
        gl.deleteVertexArray(state.vao);
        gl.deleteTexture(state.texture);
      },
    };

    regRef.current = registerSharedGLEffect(canvas, effect);
    window.addEventListener('resize', sizeCanvas);

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      regRef.current?.dispose();
      regRef.current = null;
    };
  }, [mode, pairs]);

  // Build the instance buffer once from the cut. Sprite positions are baked in
  // CSS pixels from the same phyllotaxis scatter the DOM path uses.
  useEffect(() => {
    const state = regRef.current?.state;
    if (!state || pairs.length === 0) return;

    const count = pairs.length;
    const scatter = computeScatterPositions(count);
    const vh = window.innerHeight / 100;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const revealEnd = revealEndMs(count);

    const data = state.instanceData;
    let instance = 0;
    const spriteShards = Math.min(count, SHARD_SPRITE_CAP);

    const push = (
      type: number,
      landX: number,
      landY: number,
      revealAt: number,
      collectAt: number,
      texLayer: number,
      color: [number, number, number],
      angle: number,
      ring: number,
    ) => {
      const o = instance * FLOATS_PER;
      data[o] = type;
      data[o + 1] = landX;
      data[o + 2] = landY;
      data[o + 3] = revealAt;
      data[o + 4] = collectAt;
      data[o + 5] = texLayer;
      data[o + 6] = color[0];
      data[o + 7] = color[1];
      data[o + 8] = color[2];
      data[o + 9] = angle;
      data[o + 10] = ring;
      instance++;
    };

    for (let i = 0; i < spriteShards; i++) {
      const { shard, drop } = pairs[i];
      const pos = scatter[i];
      const landX = centerX + pos.x * vh;
      const landY = centerY + pos.y * vh;
      const revealAt = INITIAL_SHOW_MS + revealDelayMs(i, count);
      const collectAt = revealEnd + collectDelayMs(i, count);
      const shardLayer = getTexLayer(state, shard.icon);
      const dropLayer = getTexLayer(state, drop.icon);
      let glow = hexToRgb(rarityToColour[drop.rarity] ?? '#ffffff');
      if (mode === 'identify' && shard.relic) {
        state.offCtx.fillStyle = elementToTint[shard.relic.school];
        const colour = state.offCtx.fillStyle;
        if (typeof colour === 'string') glow = hexToRgb(colour);
      }

      push(0, landX, landY, revealAt, 0, shardLayer, mode === 'identify' ? glow : [1, 1, 1], 0, 0);
      push(1, landX, landY, revealAt, 0, shardLayer, [1, 1, 1], 0, 0); // bottom half
      push(2, landX, landY, revealAt, collectAt, dropLayer, glow, 0, 0); // drop
      push(3, landX, landY, revealAt, 0, 0, glow, 0, 0); // crack flash
      for (let p = 0; p < PARTICLE_COUNT; p++) {
        const ring = p % 2;
        const angle = (p / PARTICLE_COUNT) * Math.PI * 2;
        push(4, landX, landY, revealAt, 0, 0,
          mode === 'identify' ? glow : ring === 0 ? PARTICLE_RING0 : PARTICLE_RING1, angle, ring);
      }
    }

    state.instanceCount = instance;
    state.startTime = performance.now();

    const gl = state.gl;
    gl.bindVertexArray(state.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, state.instBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, instance * FLOATS_PER);
    gl.bindVertexArray(null);
  }, [pairs, mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 5001,
      }}
    />
  );
};

export default JadeCutBurst;
