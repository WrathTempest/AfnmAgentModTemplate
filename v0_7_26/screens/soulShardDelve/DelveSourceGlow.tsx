import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../components/contexts/vfx/sharedGL';

/**
 * DelveSourceGlow — WebGL shader producing a Korean-MMO-style gold wispy star glow.
 *
 * Features:
 *  - Rotating multi-fold star rays (primary 8-fold + secondary 6-fold + long 2-fold)
 *  - Pulsing core glow with white-gold core
 *  - Noise-based rising wisps
 *  - Floating particles that drift upward and fade
 *
 * Rendered as a transparent WebGL canvas so it composites cleanly over the grid.
 */

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform float u_time;
  uniform vec2 u_resolution;

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float hash1(float n) {
    return fract(sin(n * 127.1) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i),                 hash2(i + vec2(1.0, 0.0)), u.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(1.3, 0.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    vec2 c = uv - 0.5;
    float dist = length(c);
    float angle = atan(c.y, c.x);
    float t = u_time;

    // Breathing pulses
    float breathA = 0.88 + 0.12 * sin(t * 1.4);
    float breathB = 0.92 + 0.08 * sin(t * 2.6 + 1.1);

    // Core glow — white-hot center fading to gold
    float core  = exp(-dist * 14.0) * 1.8 * breathA;
    float inner = exp(-dist *  6.0) * 0.8 * breathB;
    float outer = exp(-dist *  2.8) * 0.2;

    // Primary star: 8-fold rotating rays
    float ray8 = pow(max(0.0, cos(angle * 4.0 + t * 0.28)), 26.0);
    ray8 *= exp(-dist * 3.8) * 2.5 * breathA;

    // Secondary star: 6-fold counter-rotating rays
    float ray6 = pow(max(0.0, cos(angle * 3.0 - t * 0.16)), 16.0);
    ray6 *= exp(-dist * 3.2) * 1.0;

    // Long diffuse 2-fold rays — very slow, reach far
    float longR  = pow(max(0.0, cos(angle         + t * 0.07)), 48.0);
    longR       += pow(max(0.0, cos(angle + 3.14159 + t * 0.07)), 48.0);
    longR *= exp(-dist * 1.6) * 1.2 * (1.0 - smoothstep(0.3, 0.52, dist));

    // Wispy noise — two layers drifting upward at different speeds
    vec2 wUV  = vec2(c.x * 2.2, c.y * 1.8 - t * 0.18);
    float wisp  = max(0.0, fbm(wUV + 4.1)  - 0.42) * 2.8;
    wisp *= smoothstep(0.52, 0.18, dist);

    vec2 wUV2 = vec2(-c.x * 2.8, c.y * 2.2 - t * 0.25 + 7.3);
    float wisp2 = max(0.0, fbm(wUV2) - 0.44) * 2.0;
    wisp2 *= smoothstep(0.48, 0.15, dist);

    // Floating particles — rise from center area, fade in and out
    float sparkles = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float xOff  = (hash1(fi * 7.13) - 0.5) * 0.38;
      float speed = 0.065 + hash1(fi * 5.43) * 0.08;
      float phase = hash1(fi * 3.71);
      float wobble = sin(t * (0.5 + hash1(fi * 1.9) * 0.4) + fi * 2.1) * 0.03;
      float px = 0.5 + xOff + wobble;
      float life = fract(phase + t * speed);
      float py = 0.28 + life * 0.65;          // rise from ~bottom-third to near top
      float fade = sin(life * 3.14159);         // fade in at birth, out at death
      vec2 pPos = uv - vec2(px, py);
      float pSize = 0.009 + hash1(fi * 2.37) * 0.012;
      float pd = length(pPos);
      float pb = max(0.0, 1.0 - pd / pSize);
      pb = pb * pb;
      sparkles += pb * fade * 3.5;
    }

    // Combine all layers
    float L = core + inner + outer
            + ray8 + ray6 + longR
            + wisp * 0.75 + wisp2 * 0.55
            + sparkles;

    // Gold colour: warm at body, white at core
    float r = min(L, 1.0);
    float g = min(L * 0.70, 1.0);
    float b = min(L * 0.14, 1.0);

    // Whiten core tip
    float w = core * 0.5;
    r = min(r + w, 1.0);
    g = min(g + w * 0.82, 1.0);
    b = min(b + w * 0.45, 1.0);

    // Alpha — fade hard at canvas edge
    float alpha = min(L * 1.4, 0.94);
    alpha *= smoothstep(0.52, 0.28, dist);

    // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
    gl_FragColor = vec4(r * alpha, g * alpha, b * alpha, alpha);
  }
`;

interface DelveSourceGlowProps {
  size: number;
}

interface GlowState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  time: number;
}

export const DelveSourceGlow: React.FC<DelveSourceGlowProps> = ({ size }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const px = Math.round(size * window.devicePixelRatio);
    canvas.width = px;
    canvas.height = px;

    const effect: SharedGLEffect<GlowState> = {
      key: 'delveSourceGlow',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      // Slow rotation/pulse; 30fps is smooth here and halves the cost.
      fps: 30,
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
          // Random phase so instances don't pulse in sync.
          time: Math.random() * 100,
        };
      },
      render: (gl, _program, state, frame) => {
        // dt-based (0.72/s == old 0.012/frame at 60fps) so the throttle keeps speed.
        state.time += frame.dt * 0.72;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        gl.enableVertexAttribArray(state.posAttr);
        gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1f(state.uTime, state.time);
        gl.uniform2f(state.uRes, frame.width, frame.height);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
      },
    };

    const registration = registerSharedGLEffect(canvas, effect);

    return () => {
      registration?.dispose();
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: size,
        height: size,
        pointerEvents: 'none',
      }}
    />
  );
};
