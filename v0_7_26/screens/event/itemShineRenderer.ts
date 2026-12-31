/**
 * ItemShineGlow renderer, running on the app-wide shared GL context (sharedGL).
 * Each shine owns a 2D display canvas; sharedGL renders the shader and blits to
 * it, so no item shine creates its own WebGL context.
 */

import { registerSharedGLEffect, SharedGLEffect } from '../../components/contexts/vfx/sharedGL';

// Each sparkle's motion is identical for every pixel. Calculate it at the
// quad vertices and pass it flat to the fragment shader.
const VERT_SRC = `#version 300 es
  precision highp float;
  in vec2 a_position;
  uniform float u_time;
  uniform float u_itemHalf;
  out vec2 v_position;
  flat out vec4 v_sparkles[10];

  float hash1(float n) {
    return fract(sin(n * 127.1) * 43758.5453);
  }

  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_position = a_position;
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float aBase = hash1(fi * 7.13) * 6.2831;
      float aWobble = sin(u_time * (0.4 + hash1(fi * 1.9) * 0.5) + fi) * 0.18;
      float pa = aBase + aWobble;
      float speed = 0.18 + hash1(fi * 5.43) * 0.18;
      float life = fract(hash1(fi * 3.71) + u_time * speed);
      float rDist = (u_itemHalf + 0.02) + life * 0.32;
      vec2 sPos = vec2(cos(pa), sin(pa)) * rDist;
      float pSize = 0.010 + hash1(fi * 2.37) * 0.014;
      v_sparkles[i] = vec4(sPos, pSize, sin(life * 3.14159));
    }
  }
`;

const FRAG_SRC = `#version 300 es
  precision highp float;
  in vec2 v_position;
  flat in vec4 v_sparkles[10];
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_itemHalf;
  uniform vec3 u_rarityColor;

  float rectSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 uv = v_position;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = uv * vec2(aspect, 1.0);
    vec2 b = vec2(u_itemHalf * aspect, u_itemHalf);
    float corner = 0.08;
    float d = rectSDF(p, b, corner);

    float radial = length(p);
    float ang = atan(p.y, p.x);
    float t = u_time;

    float outside = max(d, 0.0);
    float halo = exp(-outside * 18.0) * 1.0;
    float ring = exp(-abs(d) * 36.0) * 0.9;

    float sweep1 = pow(max(0.0, cos(ang - t * 1.4)), 8.0);
    float sweep2 = pow(max(0.0, cos(ang + 3.14159 - t * 1.4)), 8.0);
    float sweep = (sweep1 + sweep2) * ring * 2.4;

    float ray8 = pow(max(0.0, cos(ang * 4.0 + t * 0.22)), 28.0);
    ray8 *= exp(-outside * 3.2) * 3.0;
    float ray4 = pow(max(0.0, cos(ang * 2.0 - t * 0.32 + 0.7)), 20.0);
    ray4 *= exp(-outside * 2.4) * 2.0;

    float longR = pow(max(0.0, cos(ang + t * 0.1)), 60.0)
                + pow(max(0.0, cos(ang + 1.5708 + t * 0.1)), 60.0)
                + pow(max(0.0, cos(ang + 3.14159 + t * 0.1)), 60.0)
                + pow(max(0.0, cos(ang + 4.7124 + t * 0.1)), 60.0);
    longR *= exp(-outside * 2.6) * 1.4;

    float sparkles = 0.0;
    for (int i = 0; i < 10; i++) {
      vec4 sparkle = v_sparkles[i];
      float pd = length(p - sparkle.xy);
      float pb = max(0.0, 1.0 - pd / sparkle.z);
      sparkles += pb * pb * sparkle.w * 4.5;
    }

    float pulse = 0.85 + 0.15 * sin(t * 2.4);

    float Lgold = (ring * 0.6
                  + ray8 + ray4 + longR
                  + sweep + sparkles) * pulse;

    float Lrarity = (halo * 1.2 + exp(-outside * 4.8) * 0.9) * pulse;

    float outMask = smoothstep(-0.02, 0.01, d);
    Lgold *= outMask;
    Lrarity *= outMask;

    vec3 goldCol = vec3(Lgold, Lgold * 0.80, Lgold * 0.26);
    float wHot = (sweep + sparkles + ray8) * 0.65;
    goldCol += vec3(wHot, wHot * 0.85, wHot * 0.28);

    vec3 rarityCol = u_rarityColor * Lrarity * 1.1;

    vec3 col = goldCol + rarityCol;
    float maxC = max(max(col.r, col.g), col.b);
    if (maxC > 1.0) {
      float excess = maxC - 1.0;
      float hueWeight = excess / (excess + 1.2);
      col = mix(min(col, vec3(1.0)), col / maxC, hueWeight);
    }

    float alpha = clamp((Lgold + Lrarity * 0.85) * 1.3, 0.0, 0.97);
    alpha *= smoothstep(1.0, 0.55, radial);

    // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
    outColor = vec4(col * alpha, alpha);
  }
`;

interface ShineState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  uItemHalf: WebGLUniformLocation | null;
  uRarityColor: WebGLUniformLocation | null;
}

interface ShineParams {
  pxSize: number;
  itemHalf: number;
  rarityColor: [number, number, number];
  time: number;
}

export const ITEM_SHINE_PROGRAM = {
  key: 'itemShine',
  vertSrc: VERT_SRC,
  fragSrc: FRAG_SRC,
};

export interface ShineRegistration {
  update: (pxSize: number, itemHalf: number, rarityColor: [number, number, number]) => void;
  dispose: () => void;
}

export function registerItemShine(
  displayCanvas: HTMLCanvasElement,
  pxSize: number,
  itemHalf: number,
  rarityColor: [number, number, number],
): ShineRegistration | null {
  const params: ShineParams = {
    pxSize,
    itemHalf,
    rarityColor,
    time: Math.random() * 100,
  };
  displayCanvas.width = pxSize;
  displayCanvas.height = pxSize;

  const effect: SharedGLEffect<ShineState> = {
    ...ITEM_SHINE_PROGRAM,
    canBatch: () => true,
    setup: (gl, program) => {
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
        uItemHalf: gl.getUniformLocation(program, 'u_itemHalf'),
        uRarityColor: gl.getUniformLocation(program, 'u_rarityColor'),
      };
    },
    render: (gl, _program, state, frame) => {
      params.time += frame.dt;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
      gl.enableVertexAttribArray(state.posAttr);
      gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(state.uTime, params.time);
      gl.uniform2f(state.uRes, frame.width, frame.height);
      gl.uniform1f(state.uItemHalf, params.itemHalf);
      gl.uniform3f(
        state.uRarityColor,
        params.rarityColor[0],
        params.rarityColor[1],
        params.rarityColor[2],
      );
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    teardown: (gl, state) => {
      gl.deleteBuffer(state.buffer);
    },
  };

  const registration = registerSharedGLEffect(displayCanvas, effect);
  if (!registration) return null;

  return {
    update: (newPx, newHalf, newColor) => {
      params.pxSize = newPx;
      params.itemHalf = newHalf;
      params.rarityColor = newColor;
      if (displayCanvas.width !== newPx || displayCanvas.height !== newPx) {
        displayCanvas.width = newPx;
        displayCanvas.height = newPx;
      }
    },
    dispose: () => registration.dispose(),
  };
}
