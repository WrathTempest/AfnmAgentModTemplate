import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../../components/contexts/vfx/sharedGL';
import { rarityToColour, Rarity } from '../../types/rarity';
import { Item } from '../../types/item';

export interface DelveBurstEntry {
  id: string;
  items: Array<{ item: Item; fromPosition: { x: number; y: number } }>;
  toPosition: { x: number; y: number };
}

interface DelveBurstProps {
  bursts: DelveBurstEntry[];
  onComplete: (id: string) => void;
}

const ANIM_MS = 1800;
const SPRITE_SIZE = 48;
const TEX_SIZE = 64;
const MAX_TEX_LAYERS = 256;
const MAX_PARTICLES = 4096;
const FLOATS_PER = 14;

// Instance buffer layout (float offsets, stride = FLOATS_PER):
// [0,1] startX,Y  [2,3] landX,Y  [4,5] toX,Y  [6,7] ctrlX,Y
// [8] startTime(ms)  [9,10,11] glowRGB  [12] texArrayLayer  [13] attractRate

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_quad;
in vec2 a_start;
in vec2 a_land;
in vec2 a_to;
in vec2 a_ctrl;
in float a_startTime;
in vec3 a_glow;
in float a_texIndex;
in float a_attractRate;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_spriteSize;
uniform int u_glowPass;
out vec2 v_uv;
out float v_alpha;
out vec3 v_glowColor;
out float v_layer;
void main() {
  float t = (u_time - a_startTime) / float(${ANIM_MS}.0);
  if (t < 0.0 || t >= 1.0) {
    gl_Position = vec4(10.0, 0.0, 0.0, 1.0);
    v_alpha = 0.0; v_uv = vec2(0.0); v_glowColor = vec3(0.0); v_layer = 0.0;
    return;
  }
  vec2 pos; float scale; float alpha;
  if (t < 0.18) {
    float u = t / 0.18;
    float e = u < 0.5 ? 2.0*u*u : -1.0+(4.0-2.0*u)*u;
    pos = (1.0-e)*(1.0-e)*a_start + 2.0*(1.0-e)*e*a_ctrl + e*e*a_land;
    scale = 0.5 + e*0.5;
    alpha = u < 0.08 ? u/0.08 : 1.0;
  } else if (t < 0.45) {
    pos = a_land; scale = 1.0; alpha = 1.0;
  } else {
    float u = min((t - 0.45) / 0.55 * a_attractRate, 1.0);
    float e = u*u;
    pos = mix(a_land, a_to, e);
    scale = 1.0 - e*0.85;
    alpha = u > 0.88 ? (1.0-u)/0.12 : 1.0;
  }
  float size = u_spriteSize * scale * (u_glowPass == 1 ? 1.8 : 1.0);
  vec2 pixel = pos + (a_quad - 0.5) * size;
  vec2 clip = pixel / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_quad;
  v_alpha = clamp(alpha, 0.0, 1.0);
  v_glowColor = a_glow;
  v_layer = a_texIndex;
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
in vec2 v_uv;
in float v_alpha;
in vec3 v_glowColor;
in float v_layer;
uniform sampler2DArray u_textures;
uniform int u_glowPass;
out vec4 fragColor;
void main() {
  vec4 c = texture(u_textures, vec3(v_uv, v_layer));
  // Premultiplied output for the shared context's blends.
  if (u_glowPass == 1) {
    float a = c.a * v_alpha * 0.65;
    fragColor = vec4(v_glowColor * a, a);
  } else {
    float a = c.a * v_alpha;
    fragColor = vec4(c.rgb * a, a);
  }
}`;

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  return m
    ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255]
    : [1, 1, 1];
}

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
  uTime: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uSpriteSize: WebGLUniformLocation | null;
  uGlowPass: WebGLUniformLocation | null;
  uTextures: WebGLUniformLocation | null;
  instanceData: Float32Array;
  offscreen: HTMLCanvasElement;
  offCtx: CanvasRenderingContext2D;
}

interface ParticleEntry {
  floats: Float32Array;
  endTime: number;
}

interface PendingCompletion {
  id: string;
  endTime: number;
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
  if (state.nextLayer >= MAX_TEX_LAYERS) return 0;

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

export const DelveBurst: React.FC<DelveBurstProps> = ({ bursts, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<SharedGLRegistration<BurstState> | null>(null);
  const particlesRef = useRef<ParticleEntry[]>([]);
  const pendingRef = useRef<PendingCompletion[]>([]);
  const activeRef = useRef<Set<string>>(new Set());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    sizeCanvas();

    const effect: SharedGLEffect<BurstState> = {
      key: 'delveBurst',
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
        gl.bufferData(gl.ARRAY_BUFFER, MAX_PARTICLES * FLOATS_PER * 4, gl.DYNAMIC_DRAW);

        const stride = FLOATS_PER * 4;
        const bindInst = (name: string, size: number, offsetFloats: number) => {
          const loc = gl.getAttribLocation(program, name);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offsetFloats * 4);
          gl.vertexAttribDivisor(loc, 1);
        };
        bindInst('a_start', 2, 0);
        bindInst('a_land', 2, 2);
        bindInst('a_to', 2, 4);
        bindInst('a_ctrl', 2, 6);
        bindInst('a_startTime', 1, 8);
        bindInst('a_glow', 3, 9);
        bindInst('a_texIndex', 1, 12);
        bindInst('a_attractRate', 1, 13);
        gl.bindVertexArray(null);

        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, TEX_SIZE, TEX_SIZE, MAX_TEX_LAYERS);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        const offscreen = document.createElement('canvas');
        offscreen.width = TEX_SIZE;
        offscreen.height = TEX_SIZE;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) throw new Error('DelveBurst: 2D context unavailable');

        return {
          gl,
          vao,
          instBuf,
          quadBuf,
          texture,
          texIndexMap: new Map(),
          pendingTextures: new Map(),
          nextLayer: 0,
          uTime: gl.getUniformLocation(program, 'u_time'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uSpriteSize: gl.getUniformLocation(program, 'u_spriteSize'),
          uGlowPass: gl.getUniformLocation(program, 'u_glowPass'),
          uTextures: gl.getUniformLocation(program, 'u_textures'),
          instanceData: new Float32Array(MAX_PARTICLES * FLOATS_PER),
          offscreen,
          offCtx,
        };
      },
      render: (gl, _program, state, frame) => {
        const now = performance.now();

        // Flush any textures that finished loading since last frame.
        for (const [icon, pending] of state.pendingTextures) {
          if (pending.img.complete && pending.img.naturalWidth > 0) {
            uploadTexLayer(state, pending.img, pending.layer);
            state.pendingTextures.delete(icon);
          }
        }

        // Pack live particles into the instance buffer.
        let count = 0;
        const next: ParticleEntry[] = [];
        for (const p of particlesRef.current) {
          if (now < p.endTime && count < MAX_PARTICLES) {
            state.instanceData.set(p.floats, count * FLOATS_PER);
            count++;
            next.push(p);
          }
        }
        particlesRef.current = next;

        // Fire completion callbacks for finished bursts.
        const stillPending: PendingCompletion[] = [];
        for (const c of pendingRef.current) {
          if (now >= c.endTime) {
            activeRef.current.delete(c.id);
            onCompleteRef.current?.(c.id);
          } else {
            stillPending.push(c);
          }
        }
        pendingRef.current = stillPending;

        if (count === 0) return;

        gl.bindBuffer(gl.ARRAY_BUFFER, state.instBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, state.instanceData, 0, count * FLOATS_PER);

        gl.uniform1f(state.uTime, now);
        gl.uniform2f(state.uResolution, frame.width, frame.height);
        gl.uniform1f(state.uSpriteSize, SPRITE_SIZE);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, state.texture);
        gl.uniform1i(state.uTextures, 0);
        gl.bindVertexArray(state.vao);

        gl.enable(gl.BLEND);
        // Glow pass: additive premultiplied.
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1i(state.uGlowPass, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

        // Core pass: premultiplied over.
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(state.uGlowPass, 0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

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
  }, []);

  useEffect(() => {
    if (bursts.length === 0) return;
    const state = regRef.current?.state;
    if (!state) return;

    const now = performance.now();

    for (const burst of bursts) {
      if (activeRef.current.has(burst.id)) continue;
      if (burst.items.length === 0) {
        onCompleteRef.current?.(burst.id);
        continue;
      }
      activeRef.current.add(burst.id);

      const itemCount = burst.items.length;
      const mul = Math.min(0.5 + Math.sqrt(itemCount) * 0.35, 5);
      const baseBurst = 40 * mul;
      const burstVar = 50 * mul;
      const spreadVar = 40 * mul;
      const toX = burst.toPosition.x;
      const toY = burst.toPosition.y;

      for (let i = 0; i < itemCount; i++) {
        const { item, fromPosition } = burst.items[i];
        const angle = (Math.PI * 2 * i) / itemCount + (Math.random() - 0.5) * 0.5;
        const dist = baseBurst + Math.random() * burstVar;
        const landX = fromPosition.x + Math.cos(angle) * dist + (Math.random() - 0.5) * spreadVar;
        const landY = fromPosition.y + Math.sin(angle) * dist + (Math.random() - 0.5) * spreadVar;
        const ctrlX = fromPosition.x + (landX - fromPosition.x) * 0.5;
        const ctrlY = fromPosition.y - Math.abs(landX - fromPosition.x) * 0.9 - 120;
        const [gr, gg, gb] = hexToRgb(rarityToColour[item.rarity as Rarity] ?? '#ffffff');
        const texIndex = getTexLayer(state, item.icon);

        const floats = new Float32Array(FLOATS_PER);
        floats[0] = fromPosition.x;
        floats[1] = fromPosition.y;
        floats[2] = landX;
        floats[3] = landY;
        floats[4] = toX;
        floats[5] = toY;
        floats[6] = ctrlX;
        floats[7] = ctrlY;
        floats[8] = now;
        floats[9] = gr;
        floats[10] = gg;
        floats[11] = gb;
        floats[12] = texIndex;
        floats[13] = 1.0 + Math.random() * 1.0;

        particlesRef.current.push({ floats, endTime: now + ANIM_MS });
      }

      pendingRef.current.push({ id: burst.id, endTime: now + ANIM_MS + 100 });
    }
  }, [bursts]);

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
        zIndex: 9999,
      }}
    />
  );
};
