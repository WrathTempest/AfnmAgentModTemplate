import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../components/contexts/vfx/sharedGL';

/**
 * DelveNodeGlow — WebGL shader for fixed shard nodes.
 *
 * A dark cyan/blue pulsing effect:
 *  - Expanding concentric rings emanating outward
 *  - Pulsing core in bright cyan-white
 *  - Slow-orbiting particle motes
 *  - Noise wisps in blue tones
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
      mix(hash2(i),                  hash2(i + vec2(1.0, 0.0)), u.x),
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

  // Ring expands outward and fades — slightly warped by angle noise for organic feel
  float expandRing(float dist, float angle, float phase, float speed, float maxR) {
    float p = fract(phase + u_time * speed);
    float warp = sin(angle * 4.0 + u_time * 0.25 + phase * 6.28) * 0.018;
    float r = p * maxR + warp;
    float brightness = exp(-140.0 * pow(dist - r, 2.0));
    float fade = (1.0 - p) * (1.0 - p);
    return brightness * fade;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    vec2 c = uv - 0.5;
    float dist = length(c);
    float angle = atan(c.y, c.x);
    float t = u_time;

    // Slow breath
    float breath = 0.75 + 0.25 * sin(t * 0.8);
    float breathSlow = 0.8 + 0.2 * sin(t * 0.5 + 1.2);

    // Core — pulsing bright center
    float core = exp(-dist * 11.0) * 1.1 * breath;

    // Soft inner halo — always present, wider
    float halo = exp(-dist * 4.5) * 0.45 * breathSlow;

    // Outer ambient wash — very wide, very soft
    float ambient = exp(-dist * 2.2) * 0.18;

    // Three expanding rings, slower and staggered
    float ring1 = expandRing(dist, angle, 0.00, 0.14, 0.46);
    float ring2 = expandRing(dist, angle, 0.33, 0.14, 0.46);
    float ring3 = expandRing(dist, angle, 0.66, 0.14, 0.46);
    float rings = (ring1 + ring2 + ring3) * 1.6;

    // FBM wisps — slow clockwise rotation
    vec2 wUV = vec2(dist * 2.8 + t * 0.03, angle * 1.4 + t * 0.08);
    float wisp = max(0.0, fbm(wUV + 6.2) - 0.38) * 2.2;
    wisp *= smoothstep(0.48, 0.08, dist) * breathSlow;

    // Second wisp layer, counter-rotating
    vec2 wUV2 = vec2(dist * 3.5 - t * 0.04, angle * 1.8 - t * 0.06 + 4.0);
    float wisp2 = max(0.0, fbm(wUV2) - 0.42) * 1.6;
    wisp2 *= smoothstep(0.42, 0.06, dist);

    // Orbiting motes — 4 slow motes at varied radii
    float motes = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float spd    = 0.10 + hash1(fi * 3.17) * 0.08;
      float radius = 0.12 + hash1(fi * 5.73) * 0.10;
      float ph     = fi * 1.5708 + t * spd;
      float px = 0.5 + cos(ph) * radius;
      float py = 0.5 + sin(ph) * radius;
      float pSize = 0.010 + hash1(fi * 2.11) * 0.008;
      float pd = length(uv - vec2(px, py));
      float pb = max(0.0, 1.0 - pd / pSize);
      pb = pb * pb * pb;
      float fade = 0.5 + 0.5 * sin(t * 1.4 + fi * 1.5708);
      motes += pb * fade * 2.5;
    }

    // Combine
    float L = core + halo + ambient + rings + wisp * 0.6 + wisp2 * 0.4 + motes;

    // Dark cyan/blue
    float r = min(L * 0.06, 1.0);
    float g = min(L * 0.65, 1.0);
    float b = min(L * 1.00, 1.0);

    // Whiten the core
    float w = core * 0.38;
    r = min(r + w, 1.0);
    g = min(g + w * 0.95, 1.0);
    b = min(b + w * 0.80, 1.0);

    float alpha = min(L * 1.3, 0.88);
    alpha *= smoothstep(0.53, 0.20, dist);

    // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
    gl_FragColor = vec4(r * alpha, g * alpha, b * alpha, alpha);
  }
`;

interface DelveNodeGlowProps {
  size: number;
}

interface GlowState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  time: number;
}

export const DelveNodeGlow: React.FC<DelveNodeGlowProps> = ({ size }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const px = Math.round(size * window.devicePixelRatio);
    canvas.width = px;
    canvas.height = px;

    const effect: SharedGLEffect<GlowState> = {
      key: 'delveNodeGlow',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      // Slow rings/pulse; 30fps is smooth here and halves the cost.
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
