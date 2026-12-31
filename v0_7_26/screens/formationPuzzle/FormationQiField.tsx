import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../components/contexts/vfx/sharedGL';

const VERT = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform vec2 uCentre;
  uniform float uScale;
  uniform float uDiscRadius;
  uniform float uTime;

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
  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    v += a * noise3(p); p *= 2.02; a *= 0.5;
    v += a * noise3(p); p *= 2.02; a *= 0.5;
    v += a * noise3(p);
    return v;
  }

  void main() {
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uResolution;
    vec2 centre = uCentre;
    vec2 d = px - centre;
    float minRes = min(uResolution.x, uResolution.y);
    float pixelDist = length(d);
    // r is normalised so r=1 is roughly the screen edge from centre. Scale
    // adjusts the falloff so the qi field grows alongside the zoom.
    float r = pixelDist / (minRes * uScale);
    float ang = atan(d.y, d.x);
    // Disc-relative coordinate. Used to mask rays out of the stone-disc
    // interior, regardless of zoom.
    float discR = pixelDist / max(uDiscRadius, 1.0);

    vec3 base = vec3(0.04, 0.06, 0.05);

    // Both the wisps and the grid below are gated by envelopes that are
    // exactly 0 outside the annulus discR in [1.0, 6.5] (disc interior and far
    // field). Bail before the per-pixel fbm3 noise there: the output is just
    // the base colour, so this is pixel-identical while skipping the shader's
    // heaviest work for every masked-out pixel.
    if (discR < 1.0 || discR > 6.5) {
      gl_FragColor = vec4(base, 1.0);
      return;
    }

    vec3 col = base;

    // === Inward-converging spiral wisps ===================================
    // Adapted from the evolution tree centre effect. Log-spiral phase
    // coordinates trace curves that wind inward toward the formation.
    // Sampling fbm in (cos phi, sin phi, drift) gives organic streams of qi
    // being absorbed by the array. Two opposite-handed fields layered for
    // variety. Inward drift (negative time multiplier on radius axis) so the
    // patterns visually flow toward the disc.
    float spin = uTime * 0.008;
    float logR = log(max(discR, 0.55));
    float phiA = ang + 1.5 * logR + spin;
    float phiB = ang - 1.9 * logR - spin * 1.25;
    float driftA = discR * 0.5 + uTime * 0.055;
    float driftB = discR * 0.45 + uTime * 0.065 + 11.0;
    float phiAmp = 1.4;
    vec2 phiAv = vec2(cos(phiA), sin(phiA)) * phiAmp;
    vec2 phiBv = vec2(cos(phiB), sin(phiB)) * phiAmp;
    float nA = fbm3(vec3(phiAv.x, phiAv.y, driftA));
    float nB = fbm3(vec3(phiBv.x, phiBv.y, driftB));
    float wispA = pow(smoothstep(0.50, 0.74, nA), 1.8);
    float wispB = pow(smoothstep(0.52, 0.76, nB), 1.8);
    // Fades in just outside the disc edge, fades out way at the screen edge.
    float wispEnvelope = smoothstep(1.0, 1.45, discR) * smoothstep(6.5, 1.5, discR);
    // Brightness boost as wisps approach the formation, suggesting they
    // intensify just before being absorbed.
    float convergeBoost = 1.0 + 0.85 * smoothstep(5.0, 1.15, discR);
    col += vec3(1.0, 0.82, 0.36) * wispA * wispEnvelope * convergeBoost * 1.05;
    col += vec3(1.0, 0.66, 0.22) * wispB * wispEnvelope * convergeBoost * 0.85;

    // === Static geometric grid (pans with the formation) ==================
    // Honeycomb-packed cells, each containing one clean octagonal sigil.
    // Origin is the formation centre, not the viewport, so the lattice
    // translates with pan and scales with zoom alongside the disc.
    float gridSize = (minRes / 5.5) * uScale;
    vec2 gridSpace = px - uCentre;
    vec2 r2 = vec2(gridSize, gridSize * 0.866);
    vec2 h2 = r2 * 0.5;
    vec2 cellA = mod(gridSpace, r2) - h2;
    vec2 cellB = mod(gridSpace + h2, r2) - h2;
    vec2 cellOff = dot(cellA, cellA) < dot(cellB, cellB) ? cellA : cellB;

    vec2 absOff = abs(cellOff);
    // Octagonal distance: max of axis-aligned and 45-degree projections.
    float octDist = max(max(absOff.x, absOff.y), (absOff.x + absOff.y) * 0.7071);
    float ringR = gridSize * 0.16;
    float ringHalf = gridSize * 0.012;
    float ring = smoothstep(ringR - ringHalf - 1.0, ringR - ringHalf, octDist)
               - smoothstep(ringR + ringHalf, ringR + ringHalf + 1.0, octDist);
    float dotDist = length(cellOff);
    float dotMark = 1.0 - smoothstep(gridSize * 0.020, gridSize * 0.028, dotDist);
    float geom = ring + dotMark * 0.85;

    // Only visible outside the disc edge, fading to nothing far away.
    float geomMask = smoothstep(1.15, 1.45, discR) * smoothstep(5.5, 1.55, discR);
    col += vec3(0.92, 0.60, 0.15) * geom * geomMask * 0.1;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface FormationQiFieldState {
  buffer: WebGLBuffer | null;
  aPos: number;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uCentre: WebGLUniformLocation | null;
  uScale: WebGLUniformLocation | null;
  uDiscRadius: WebGLUniformLocation | null;
  start: number;
}

interface FormationQiFieldProps {
  /** Centre of the formation in screen-space CSS pixels (defaults to screen centre). */
  centreX?: number;
  centreY?: number;
  /** Multiplies the radial falloff so the field grows / shrinks with zoom. */
  scale?: number;
  /** Visual stone-disc radius in screen-space CSS pixels. Rays are masked
   *  out for any pixel inside this radius regardless of zoom. */
  discRadius?: number;
}

export const FormationQiField: React.FC<FormationQiFieldProps> = React.memo(({
  centreX,
  centreY,
  scale = 1,
  discRadius = 200,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const centreRef = useRef({ x: centreX, y: centreY });
  centreRef.current = { x: centreX, y: centreY };
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const discRadiusRef = useRef(discRadius);
  discRadiusRef.current = discRadius;
  const dprRef = useRef(Math.min(window.devicePixelRatio || 1, 1.5));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef.current = dpr;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    sizeCanvas();

    const effect: SharedGLEffect<FormationQiFieldState> = {
      key: 'formationQiField',
      vertSrc: VERT,
      fragSrc: FRAG,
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
          aPos: gl.getAttribLocation(program, 'aPos'),
          uRes: gl.getUniformLocation(program, 'uResolution'),
          uTime: gl.getUniformLocation(program, 'uTime'),
          uCentre: gl.getUniformLocation(program, 'uCentre'),
          uScale: gl.getUniformLocation(program, 'uScale'),
          uDiscRadius: gl.getUniformLocation(program, 'uDiscRadius'),
          start: 0,
        };
      },
      render: (gl, _program, state, frame) => {
        // Opaque field; ignore any blend state a prior effect left enabled.
        gl.disable(gl.BLEND);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        gl.enableVertexAttribArray(state.aPos);
        gl.vertexAttribPointer(state.aPos, 2, gl.FLOAT, false, 0, 0);

        const dpr = dprRef.current;
        gl.uniform2f(state.uRes, frame.width, frame.height);
        const cx = (centreRef.current.x ?? window.innerWidth / 2) * dpr;
        const cy = (centreRef.current.y ?? window.innerHeight / 2) * dpr;
        gl.uniform2f(state.uCentre, cx, cy);
        gl.uniform1f(state.uScale, scaleRef.current);
        gl.uniform1f(state.uDiscRadius, discRadiusRef.current * dpr);
        gl.uniform1f(state.uTime, frame.time);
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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        opacity: 0.2,
      }}
    />
  );
});
