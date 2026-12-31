/**
 * Shared WebGL renderer for SpiritStonePile.
 *
 * Renders stones to a single canvas. The outline glow is applied by CSS
 * `filter: drop-shadow(...)` on the canvas element. Drop-shadow follows the
 * alpha channel of the canvas and produces a perfectly smooth glow around
 * whatever shape the stones form, free of shader complexity.
 */

import spiritStoneUrl from '../../assets/item/treasure/spiritStone.png';
import sectFavourUrl from '../../assets/item/treasure/sectFavour.png';
import qiOrbUrl from '../../assets/combat/qiOrb.png';
import { registerSharedGLEffect, SharedGLEffect } from '../../components/contexts/vfx/sharedGL';

const MAX_STONES = 120;

export type PileTextureKind = 'spiritStone' | 'sectFavour' | 'qiOrb';

// Motion is evaluated at the six vertices of each stone, never for empty
// pixels across the entire flight canvas. One instanced draw renders the pile.
const VERT_SRC = `#version 300 es
  precision highp float;
  in vec2 a_position;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform int u_count;
  uniform float u_flyT;
  uniform vec2 u_pileCenter;
  uniform vec2 u_target;
  uniform float u_stoneSize;
  uniform float u_pileRadius;
  uniform float u_crumble;
  out vec2 v_uv;
  out float v_fade;

  float hash1(float n) {
    return fract(sin(n * 127.1) * 43758.5453);
  }

  vec2 stonePilePos(float fi) {
    float angle = hash1(fi * 1.7) * 6.2831;
    float r = sqrt(hash1(fi * 3.1)) * u_pileRadius;
    float x = cos(angle) * r;
    float y = (-0.3 + sin(angle) * 0.55 + hash1(fi * 5.2) * 0.15) * u_pileRadius;
    float bob = sin(u_time * 1.5 + fi * 0.7) * (u_pileRadius * 0.025);
    return u_pileCenter + vec2(x, y + bob);
  }

  void main() {
    // Draw back to front so stone zero remains on top, matching the old
    // front-to-back fragment accumulation.
    float fi = float(u_count - 1 - gl_InstanceID);
    vec2 pile = stonePilePos(fi);
    float startOffset = hash1(fi * 4.71) * 0.25;
    float perT = clamp((u_flyT - startOffset) / (1.0 - startOffset), 0.0, 1.0);
    float e = pow(perT, 1.8);

    vec2 cur;
    float scale;
    float flyFade;
    float rot;
    if (u_crumble > 0.5) {
      // Crumble: stones stay near the pile, scatter slightly downward+outward,
      // shrink and fade away. No bezier to target, no spin.
      float scatterAng = hash1(fi * 17.3) * 6.2831;
      vec2 scatterDir = vec2(cos(scatterAng) * 0.8, sin(scatterAng) * 0.4 + 0.6);
      float scatter = u_pileRadius * 0.55 * pow(perT, 1.3);
      cur = pile + scatterDir * scatter;
      scale = max(0.0, 1.0 - perT * 0.65);
      flyFade = pow(1.0 - perT, 1.4);
      rot = hash1(fi * 9.3) * 6.2831;
    } else {
      vec2 toTarget = u_target - pile;
      float dist = length(toTarget) + 0.0001;
      vec2 perp = vec2(-toTarget.y, toTarget.x) / dist;
      float side = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
      float amp = (0.06 + hash1(fi * 8.3) * 0.16) * dist * side;
      vec2 mid = (pile + u_target) * 0.5;
      vec2 ctrl = mid + perp * amp - vec2(0.0, dist * (0.02 + hash1(fi * 11.7) * 0.05));
      float inv = 1.0 - e;
      cur = inv*inv*pile + 2.0*inv*e*ctrl + e*e*u_target;
      scale = mix(1.0, 0.2, e);
      flyFade = 1.0 - smoothstep(0.85, 1.0, perT);
      rot = hash1(fi * 9.3) * 6.2831 + perT * (hash1(fi * 13.1) - 0.5) * 1.4;
    }
    float cs = cos(rot), sn = sin(rot);
    vec2 local = a_position * u_stoneSize * scale * 0.5;
    // Inverse of the old fragment shader's screen-to-texture rotation.
    vec2 pixel = cur + vec2(cs * local.x + sn * local.y, -sn * local.x + cs * local.y);
    gl_Position = vec4(pixel.x / u_resolution.x * 2.0 - 1.0,
                       1.0 - pixel.y / u_resolution.y * 2.0, 0.0, 1.0);
    v_uv = a_position * 0.5 + 0.5;
    v_fade = flyFade;
  }
`;

const FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D u_tex;
  in vec2 v_uv;
  in float v_fade;
  out vec4 outColor;
  void main() {
    vec4 tex = texture(u_tex, v_uv);
    float alpha = tex.a * v_fade;
    if (alpha < 0.01) discard;
    outColor = vec4(tex.rgb * alpha, alpha);
  }
`;

interface PileTexture {
  tex: WebGLTexture | null;
  ready: boolean;
}
const pileTextures: Record<PileTextureKind, PileTexture> = {
  spiritStone: { tex: null, ready: false },
  sectFavour: { tex: null, ready: false },
  qiOrb: { tex: null, ready: false },
};
// The shared textures belong to one GL context; reloaded if it is restored.
let textureGl: WebGL2RenderingContext | null = null;

function loadPileTexture(gl: WebGL2RenderingContext, kind: PileTextureKind, url: string): void {
  const tex = gl.createTexture();
  if (!tex) return;
  const entry = pileTextures[kind];
  entry.tex = tex;
  entry.ready = false;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0]),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const img = new Image();
  img.onload = () => {
    if (textureGl !== gl || !entry.tex) return;
    gl.bindTexture(gl.TEXTURE_2D, entry.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    entry.ready = true;
  };
  img.onerror = () => {
    console.error(`Pile texture failed to load (${kind}):`, url);
  };
  img.src = url;
}

function ensurePileTextures(gl: WebGL2RenderingContext): void {
  if (textureGl === gl && pileTextures.spiritStone.tex) return;
  textureGl = gl;
  loadPileTexture(gl, 'spiritStone', spiritStoneUrl);
  loadPileTexture(gl, 'sectFavour', sectFavourUrl);
  loadPileTexture(gl, 'qiOrb', qiOrbUrl);
}

interface PileState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  uCount: WebGLUniformLocation | null;
  uFlyT: WebGLUniformLocation | null;
  uPileCenter: WebGLUniformLocation | null;
  uTarget: WebGLUniformLocation | null;
  uStoneSize: WebGLUniformLocation | null;
  uPileRadius: WebGLUniformLocation | null;
  uCrumble: WebGLUniformLocation | null;
  uTex: WebGLUniformLocation | null;
}

export const SPIRIT_STONE_PROGRAM = {
  key: 'spiritStonePile',
  vertSrc: VERT_SRC,
  fragSrc: FRAG_SRC,
};

export interface RegisterPileParams {
  width: number;
  height: number;
  count: number;
  flyT: number;
  pileCenter: [number, number];
  target: [number, number];
  stoneSize: number;
  pileRadius: number;
  burstRadius: number;
  rarityColor: [number, number, number];
  textureKind: PileTextureKind;
  crumble: boolean;
}

export interface PileRegistration {
  update: (params: Partial<RegisterPileParams>) => void;
  dispose: () => void;
}

export function registerSpiritStonePile(
  displayCanvas: HTMLCanvasElement,
  params: RegisterPileParams,
): PileRegistration | null {
  const p: RegisterPileParams & { time: number } = { ...params, time: Math.random() * 100 };
  displayCanvas.width = params.width;
  displayCanvas.height = params.height;

  const effect: SharedGLEffect<PileState> = {
    ...SPIRIT_STONE_PROGRAM,
    canBatch: () => true,
    setup: (gl, program) => {
      ensurePileTextures(gl);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );
      return {
        buffer,
        posAttr: gl.getAttribLocation(program, 'a_position'),
        uTime: gl.getUniformLocation(program, 'u_time'),
        uRes: gl.getUniformLocation(program, 'u_resolution'),
        uCount: gl.getUniformLocation(program, 'u_count'),
        uFlyT: gl.getUniformLocation(program, 'u_flyT'),
        uPileCenter: gl.getUniformLocation(program, 'u_pileCenter'),
        uTarget: gl.getUniformLocation(program, 'u_target'),
        uStoneSize: gl.getUniformLocation(program, 'u_stoneSize'),
        uPileRadius: gl.getUniformLocation(program, 'u_pileRadius'),
        uCrumble: gl.getUniformLocation(program, 'u_crumble'),
        uTex: gl.getUniformLocation(program, 'u_tex'),
      };
    },
    render: (gl, _program, state, frame) => {
      p.time += frame.dt;
      // Back-to-front sprites output premultiplied colour.
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
      gl.enableVertexAttribArray(state.posAttr);
      gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);

      const texEntry = pileTextures[p.textureKind];
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texEntry.tex);
      gl.uniform1i(state.uTex, 0);

      gl.uniform1f(state.uTime, p.time);
      gl.uniform2f(state.uRes, frame.width, frame.height);
      const count =
        texEntry.ready && Number.isFinite(p.count)
          ? Math.max(0, Math.min(MAX_STONES, Math.ceil(p.count)))
          : 0;
      gl.uniform1i(state.uCount, count);
      gl.uniform1f(state.uFlyT, p.flyT);
      gl.uniform2f(state.uPileCenter, p.pileCenter[0], p.pileCenter[1]);
      gl.uniform2f(state.uTarget, p.target[0], p.target[1]);
      gl.uniform1f(state.uStoneSize, p.stoneSize);
      gl.uniform1f(state.uPileRadius, p.pileRadius);
      gl.uniform1f(state.uCrumble, p.crumble ? 1.0 : 0.0);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
    },
    teardown: (gl, state) => {
      gl.deleteBuffer(state.buffer);
    },
  };

  const registration = registerSharedGLEffect(displayCanvas, effect);
  if (!registration) return null;

  return {
    update: (changes) => {
      Object.assign(p, changes);
      // Assigning even the same dimensions clears and reallocates the canvas.
      if (displayCanvas.width !== p.width) displayCanvas.width = p.width;
      if (displayCanvas.height !== p.height) displayCanvas.height = p.height;
    },
    dispose: () => registration.dispose(),
  };
}

export const SPIRIT_STONE_MAX = MAX_STONES;
