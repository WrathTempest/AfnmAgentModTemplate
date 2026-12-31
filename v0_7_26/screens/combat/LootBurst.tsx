import { LOOT_BURST_DURATION_MS, LOOT_BURST_PROGRAM } from './lootBurstShader';
import React, { useEffect, useMemo, useRef } from 'react';
import { useTheme } from '@mui/material';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../../components/contexts/vfx/sharedGL';
import { rarityToColour, Rarity } from '../../types/rarity';
import { Item } from '../../types/item';
import qiOrbSrc from '../../assets/combat/qiOrb.png';
import {
  LOOT_SPRITE_SIZE,
  LOOT_QI_SIZE,
  lootGroundPosition,
  lootFlightGeometry,
} from './lootBurstMotion';

interface LootBurstProps {
  loot: Item[];
  qi: number;
  fromPosition: { x: number; y: number };
  toPosition: { x: number; y: number };
  enemyBounds?: DOMRect;
  playerBounds?: DOMRect;
  scale?: number;
  onComplete?: () => void;
}

const TEX_SIZE = 64;
const MAX_TEX_LAYERS = 256;
const MAX_PARTICLES = 65536;
const FLOATS_PER = 15;
// Cap the canvas internal resolution. The glow shader does up to 13 texture
// samples per particle fragment, so the per-frame fragment cost scales with
// the backing-buffer pixel count, not the CSS display size. Once the canvas is
// clipped to the effect's travel area (see BURST_RADIUS_PAD below) this cap
// rarely binds, but it stays as a safety net for very wide enemy-to-player
// spreads on 4K / ultra-wide displays. CSS still stretches the canvas over
// its display rect, so the visual change for a short particle animation is
// negligible.
const MAX_RENDER_WIDTH = 1600;
const MAX_RENDER_HEIGHT = 900;
// The effect only ever renders inside the rectangle spanned by enemy bounds
// and player bounds (each as a DOMRect). Particles scatter a short distance from
// the enemy's feet to nearby ground positions. Keep the short arc and icon
// glow inside this padded rectangle, then clamp it to the viewport.
const BURST_RADIUS_PAD = 64;
const CTRL_PEAK_PAD = 64;
const SPRITE_EDGE_PAD = 24;

// Instance buffer layout (float offsets, stride = FLOATS_PER):
// [0,1] startX,Y  [2,3] landX,Y  [4,5] toX,Y  [6,7] ctrlX,Y
// [8] startTime(ms)  [9,10,11] glowRGB  [12] texArrayLayer  [13] isQi (0=item, 1=qi)
// [14] attractRate (scales attract-phase speed per particle)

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
  uCanvasOrigin: WebGLUniformLocation | null;
  uSpriteSize: WebGLUniformLocation | null;
  uQiSize: WebGLUniformLocation | null;
  uGroundToY: WebGLUniformLocation | null;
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

export const LootBurst: React.FC<LootBurstProps> = ({
  loot,
  qi,
  fromPosition,
  toPosition,
  enemyBounds,
  playerBounds,
  scale = 1,
  onComplete,
}) => {
  const theme = useTheme();
  const origin = useMemo(
    () => lootGroundPosition(enemyBounds, fromPosition),
    [enemyBounds, fromPosition],
  );
  const groundTargetRef = useRef(0);
  groundTargetRef.current = lootGroundPosition(playerBounds, toPosition).y;
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<SharedGLRegistration<BurstState> | null>(null);
  const particlesRef = useRef<ParticleEntry[]>([]);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const runningRef = useRef(false);

  // Bounding box of where particles actually travel, in window pixels. The
  // canvas is sized to this box (capped by MAX_RENDER_*) and positioned over
  // it via CSS, so the GL backing buffer is no bigger than necessary. Recomputed
  // on every render so it stays in sync with the latest props; the resize
  // listener additionally recomputes when window dimensions change.
  const displayBoundsRef = useRef({ left: 0, top: 0, width: 0, height: 0 });
  {
    const eL = origin.x;
    const eT = origin.y;
    const eR = origin.x;
    const eB = origin.y;
    const pL = playerBounds?.left ?? toPosition.x;
    const pT = playerBounds?.top ?? toPosition.y;
    const pR = playerBounds?.right ?? toPosition.x;
    const pB = playerBounds?.bottom ?? toPosition.y;

    const rawLeft = Math.min(eL, pL) - BURST_RADIUS_PAD * scale;
    const rawRight = Math.max(eR, pR) + BURST_RADIUS_PAD * scale;
    const rawTop = Math.min(eT - CTRL_PEAK_PAD * scale, pT) - SPRITE_EDGE_PAD * scale;
    const rawBottom = Math.max(eB, pB, groundTargetRef.current) + SPRITE_EDGE_PAD * scale;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(0, rawLeft);
    const top = Math.max(0, rawTop);
    const width = Math.max(1, Math.min(vw, rawRight) - left);
    const height = Math.max(1, Math.min(vh, rawBottom) - top);

    displayBoundsRef.current = { left, top, width, height };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const applyBounds = () => {
      // Recompute from the latest props + window dimensions, then push to canvas.
      const eL = origin.x;
      const eT = origin.y;
      const eR = origin.x;
      const eB = origin.y;
      const pL = playerBounds?.left ?? toPosition.x;
      const pT = playerBounds?.top ?? toPosition.y;
      const pR = playerBounds?.right ?? toPosition.x;
      const pB = playerBounds?.bottom ?? toPosition.y;

      const rawLeft = Math.min(eL, pL) - BURST_RADIUS_PAD * scaleRef.current;
      const rawRight = Math.max(eR, pR) + BURST_RADIUS_PAD * scaleRef.current;
      const rawTop =
        Math.min(eT - CTRL_PEAK_PAD * scaleRef.current, pT) - SPRITE_EDGE_PAD * scaleRef.current;
      const rawBottom =
        Math.max(eB, pB, groundTargetRef.current) + SPRITE_EDGE_PAD * scaleRef.current;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const left = Math.max(0, rawLeft);
      const top = Math.max(0, rawTop);
      const width = Math.max(1, Math.min(vw, rawRight) - left);
      const height = Math.max(1, Math.min(vh, rawBottom) - top);

      const backingW = Math.max(1, Math.round(Math.min(width, MAX_RENDER_WIDTH)));
      const backingH = Math.max(1, Math.round(Math.min(height, MAX_RENDER_HEIGHT)));
      canvas.width = backingW;
      canvas.height = backingH;
      canvas.style.left = `${left}px`;
      canvas.style.top = `${top}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      displayBoundsRef.current = { left, top, width, height };
    };
    applyBounds();

    const effect: SharedGLEffect<BurstState> = {
      ...LOOT_BURST_PROGRAM,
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
        bindInst('a_isQi', 1, 13);
        bindInst('a_attractRate', 1, 14);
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
        // texSubImage3D reads these tiny staging pixels on every new icon.
        // A GPU-backed canvas forces a cross-context readback before each upload.
        const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
        if (!offCtx) throw new Error('LootBurst: 2D context unavailable');

        const state: BurstState = {
          gl,
          vao,
          instBuf,
          quadBuf,
          texture,
          texIndexMap: new Map(),
          pendingTextures: new Map(),
          nextLayer: 1,
          uTime: gl.getUniformLocation(program, 'u_time'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uCanvasOrigin: gl.getUniformLocation(program, 'u_canvasOrigin'),
          uSpriteSize: gl.getUniformLocation(program, 'u_spriteSize'),
          uQiSize: gl.getUniformLocation(program, 'u_qiSize'),
          uGroundToY: gl.getUniformLocation(program, 'u_groundToY'),
          uGlowPass: gl.getUniformLocation(program, 'u_glowPass'),
          uTextures: gl.getUniformLocation(program, 'u_textures'),
          instanceData: new Float32Array(MAX_PARTICLES * FLOATS_PER),
          offscreen,
          offCtx,
        };

        // Qi orb PNG lives at layer 0.
        const qiOrbImg = getOrLoadImage(qiOrbSrc);
        if (qiOrbImg.complete && qiOrbImg.naturalWidth > 0) {
          uploadTexLayer(state, qiOrbImg, 0);
        } else {
          qiOrbImg.addEventListener('load', () => uploadTexLayer(state, qiOrbImg, 0), {
            once: true,
          });
        }

        return state;
      },
      render: (gl, _program, state) => {
        const now = performance.now();

        // Keep the canvas sized and positioned over the live effect bounds.
        // The body of the component recomputes these on every render, so this
        // also picks up prop changes (e.g. a new burst with new positions).
        const b = displayBoundsRef.current;
        const desiredW = Math.max(1, Math.round(Math.min(b.width, MAX_RENDER_WIDTH)));
        const desiredH = Math.max(1, Math.round(Math.min(b.height, MAX_RENDER_HEIGHT)));
        if (canvas.width !== desiredW || canvas.height !== desiredH) {
          canvas.width = desiredW;
          canvas.height = desiredH;
          canvas.style.left = `${b.left}px`;
          canvas.style.top = `${b.top}px`;
          canvas.style.width = `${b.width}px`;
          canvas.style.height = `${b.height}px`;
        }

        for (const [icon, pending] of state.pendingTextures) {
          if (pending.img.complete && pending.img.naturalWidth > 0) {
            uploadTexLayer(state, pending.img, pending.layer);
            state.pendingTextures.delete(icon);
          }
        }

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

        if (count === 0) {
          if (runningRef.current && !completedRef.current) {
            completedRef.current = true;
            runningRef.current = false;
            onCompleteRef.current?.();
          }
          return;
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, state.instBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, state.instanceData, 0, count * FLOATS_PER);

        gl.uniform1f(state.uTime, now);
        // Particle positions are viewport CSS pixels. The backing buffer may be
        // capped below the canvas's display size, so project against the CSS
        // dimensions before the browser scales the buffer into place.
        gl.uniform2f(state.uResolution, b.width, b.height);
        gl.uniform2f(state.uCanvasOrigin, b.left, b.top);
        gl.uniform1f(state.uSpriteSize, LOOT_SPRITE_SIZE * scaleRef.current);
        gl.uniform1f(state.uQiSize, LOOT_QI_SIZE * scaleRef.current);
        gl.uniform1f(state.uGroundToY, groundTargetRef.current);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, state.texture);
        gl.uniform1i(state.uTextures, 0);
        gl.bindVertexArray(state.vao);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(state.uGlowPass, 2);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

        gl.uniform1i(state.uGlowPass, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);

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
    window.addEventListener('resize', applyBounds);

    return () => {
      window.removeEventListener('resize', applyBounds);
      regRef.current?.dispose();
      regRef.current = null;
    };
  }, []);

  useEffect(() => {
    const state = regRef.current?.state;
    if (!state) return;

    if (loot.length === 0 && qi === 0) {
      onCompleteRef.current?.();
      return;
    }

    completedRef.current = false;
    runningRef.current = true;
    const now = performance.now();

    const allItems: Array<{ item?: Item; isQi: boolean; icon?: string }> = [];

    for (const item of loot) {
      allItems.push({ item, isQi: false, icon: item.icon });
    }

    const qiOrbCount = Math.random() * 5 + 5;
    for (let i = 0; i < qiOrbCount; i++) {
      allItems.push({ isQi: true });
    }

    for (let i = 0; i < allItems.length; i++) {
      const entry = allItems[i];
      const { land, control } = lootFlightGeometry(origin, i, allItems.length, scale);

      let texIndex = 0;
      let glowR = 1,
        glowG = 0.84,
        glowB = 0;

      if (entry.isQi) {
        texIndex = 0;
        [glowR, glowG, glowB] = hexToRgb('#ffd700');
      } else if (entry.item) {
        texIndex = getTexLayer(state, entry.icon!);
        const rarity = entry.item.rarity as Rarity;
        [glowR, glowG, glowB] = hexToRgb(rarityToColour[rarity] ?? '#ffffff');
      }

      const floats = new Float32Array(FLOATS_PER);
      floats[0] = origin.x;
      floats[1] = origin.y;
      floats[2] = land.x;
      floats[3] = land.y;
      floats[4] = toPosition.x;
      floats[5] = toPosition.y;
      floats[6] = control.x;
      floats[7] = control.y;
      floats[8] = now;
      floats[9] = glowR;
      floats[10] = glowG;
      floats[11] = glowB;
      floats[12] = texIndex;
      floats[13] = entry.isQi ? 1 : 0;
      floats[14] = 1.0 + Math.random() * 1.0;

      particlesRef.current.push({ floats, endTime: now + LOOT_BURST_DURATION_MS });
    }
  }, [loot, qi, origin, toPosition, playerBounds, scale]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: theme.zIndex.modal - 1,
      }}
    />
  );
};

export default LootBurst;
