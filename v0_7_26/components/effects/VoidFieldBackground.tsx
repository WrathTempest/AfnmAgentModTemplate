import { Box } from '@mui/material';
import React, { useEffect, useRef } from 'react';
import { registerSharedGLEffect, SharedGLEffect } from '../contexts/vfx/sharedGL';

/**
 * VoidFieldBackground: a procedural turbulent "void" backdrop (3D FBM noise
 * morphing over time) with a soft central field, a banded ring, thin veins, a
 * core glow and a vignette. The colours of each layer are fully parameterised,
 * so the same shader drives the gold soul-shard delve and the crimson/purple
 * expedition backdrops (and anything else).
 *
 * Colours are `[r, g, b]` in 0..255. They may change every frame (e.g. driven by
 * a live stat) without re-registering the effect.
 *
 * Renders through the shared app-wide WebGL context (sharedGL) and fills its
 * nearest positioned ancestor. Two cost savings keep it cheap with no visible
 * change: the vignette is evaluated first and pixels past it bail before any
 * noise, and it renders at `resolutionScale` of viewport size then upscales
 * (the field is soft and edgeless, so there is nothing to lose).
 */

export type RgbTriplet = [number, number, number];

interface VoidFieldBackgroundProps {
  /** Soft central turbulence field colour. */
  fieldColor: RgbTriplet;
  /** Concentric banded ring colour. */
  ringColor: RgbTriplet;
  /** Thin vein structures colour. */
  veinColor: RgbTriplet;
  /** Central glow colour. */
  coreGlowColor: RgbTriplet;
  /** Backing-store resolution as a fraction of viewport. Default 0.5. */
  resolutionScale?: number;
  /** Canvas opacity. Default 1. */
  opacity?: number;
}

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
  uniform vec3 u_fieldColor;
  uniform vec3 u_ringColor;
  uniform vec3 u_veinColor;
  uniform vec3 u_coreGlowColor;

  float hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 s = f * f * (3.0 - 2.0 * f);

    float n000 = hash3(i);
    float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash3(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, s.x);
    float nx10 = mix(n010, n110, s.x);
    float nx01 = mix(n001, n101, s.x);
    float nx11 = mix(n011, n111, s.x);

    float nxy0 = mix(nx00, nx10, s.y);
    float nxy1 = mix(nx01, nx11, s.y);

    return mix(nxy0, nxy1, s.z);
  }

  float fbm(vec3 p, int octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 5; i++) {
      if (i >= octaves) break;
      value += amplitude * noise3(p * frequency + vec3(0.0, 0.0, float(i) * 43.0));
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return value;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    float dist = length((gl_FragCoord.xy - u_resolution * 0.5) / length(u_resolution * 0.5));

    // Everything below is multiplied by this vignette, which hits 0 past
    // dist ~0.77, so those pixels are pure black regardless of the noise. Bail
    // before the expensive fbm there. Pixel-identical.
    float vignette = max(0.0, 1.0 - dist * 1.3);
    if (vignette <= 0.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    float t = u_time;

    float breath = 0.7 + 0.3 * sin(t * 0.8);
    float breathSlow = 0.8 + 0.2 * sin(t * 0.4);

    // Turbulent field: 3 noise layers morphing via the z (time) axis.
    float n1 = fbm(vec3(uv * 3.0, t * 0.06), 4);
    float n2 = fbm(vec3(uv * 5.0, t * 0.08), 3);
    float n3 = fbm(vec3(uv * 1.5, t * 0.04), 3);
    float turbulence = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
    float colorShift = turbulence * 2.0 - 0.5;

    float centerFade = max(0.0, 1.0 - dist * 1.8) * breath;
    float fieldBase = (0.12 + turbulence * 0.15) * centerFade;

    float ringMask = max(0.0, sin(dist * 4.0) * 0.5 + 0.3);
    float ringBase = (0.08 + colorShift * 0.06) * ringMask * breathSlow;

    float veinNoise = fbm(vec3(uv * 8.0, t * 0.05 + 200.0), 4);
    float veinThreshold = abs(veinNoise - 0.5);
    float veinIntensity = veinThreshold < 0.06
      ? (1.0 - veinThreshold / 0.06) * 0.4 * centerFade
      : 0.0;

    float coreGlow = max(0.0, 1.0 - dist * 3.5) * breath * 0.6;

    vec3 col = u_fieldColor * fieldBase
             + u_ringColor * ringBase
             + u_veinColor * veinIntensity
             + u_coreGlowColor * coreGlow;
    col *= vignette;

    gl_FragColor = vec4(min(col, vec3(255.0)) / 255.0, 1.0);
  }
`;

interface VoidFieldState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uFieldColor: WebGLUniformLocation | null;
  uRingColor: WebGLUniformLocation | null;
  uVeinColor: WebGLUniformLocation | null;
  uCoreGlowColor: WebGLUniformLocation | null;
  time: number;
}

const VoidFieldBackground: React.FC<VoidFieldBackgroundProps> = ({
  fieldColor,
  ringColor,
  veinColor,
  coreGlowColor,
  resolutionScale = 0.5,
  opacity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Live colours read each frame, so they can animate without re-registering.
  const colorsRef = useRef({ fieldColor, ringColor, veinColor, coreGlowColor });
  colorsRef.current = { fieldColor, ringColor, veinColor, coreGlowColor };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCanvas = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * resolutionScale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * resolutionScale));
    };
    sizeCanvas();

    const effect: SharedGLEffect<VoidFieldState> = {
      key: 'voidFieldBackground',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      // Glacial morph; 30fps is imperceptible and halves the cost.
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
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uFieldColor: gl.getUniformLocation(program, 'u_fieldColor'),
          uRingColor: gl.getUniformLocation(program, 'u_ringColor'),
          uVeinColor: gl.getUniformLocation(program, 'u_veinColor'),
          uCoreGlowColor: gl.getUniformLocation(program, 'u_coreGlowColor'),
          time: 0,
        };
      },
      render: (gl, _program, state, frame) => {
        // Frame-rate-independent: advance by real dt (0.48/s == the old
        // 0.008/frame at 60fps), so throttling never changes the morph speed.
        state.time += frame.dt * 0.48;
        gl.disable(gl.BLEND);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        gl.enableVertexAttribArray(state.posAttr);
        gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);

        const c = colorsRef.current;
        gl.uniform1f(state.uTime, state.time);
        gl.uniform2f(state.uResolution, frame.width, frame.height);
        gl.uniform3f(state.uFieldColor, c.fieldColor[0], c.fieldColor[1], c.fieldColor[2]);
        gl.uniform3f(state.uRingColor, c.ringColor[0], c.ringColor[1], c.ringColor[2]);
        gl.uniform3f(state.uVeinColor, c.veinColor[0], c.veinColor[1], c.veinColor[2]);
        gl.uniform3f(
          state.uCoreGlowColor,
          c.coreGlowColor[0],
          c.coreGlowColor[1],
          c.coreGlowColor[2],
        );
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
      },
    };

    const registration = registerSharedGLEffect(canvas, effect);
    window.addEventListener('resize', sizeCanvas);

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      registration?.dispose();
    };
  }, [resolutionScale]);

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
      style={{
        opacity: opacity,
      }}
    />
  );
};

export default React.memo(VoidFieldBackground);
