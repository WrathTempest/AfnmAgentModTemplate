import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../components/contexts/vfx/sharedGL';
import { displayPixelScale } from '../../components/contexts/vfx/glCanvasSize';

export interface QiSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  power: number;
  connected: boolean;
}

interface FormationQiCanvasProps {
  segments: QiSegment[];
  /** Multiplies beam stroke widths and noise scale so the qi visually scales
   *  alongside the CSS-transformed grid. */
  zoom?: number;
  /** Canvas bounds in the parent container's coordinate space (already
   *  padded for any off-grid beams). Segments are passed in the same
   *  coordinate space and shifted internally by (-left, -top) into the
   *  canvas's pixel buffer. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Fired once if the shared WebGL renderer can't initialise (context
   *  creation or program build failed) or dies later on (driver reset, GPU
   *  process crash), so the parent can fall back to the non-WebGL beam
   *  rendering instead of leaving a canvas that never updates again. */
  onUnavailable?: () => void;
}

const MAX_SEGMENTS = 32;

const VERT_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Each segment is packed as two vec4s in uSegs:
//   slot 2*i + 0: (x1, y1, x2, y2)  endpoints in canvas pixel coords
//   slot 2*i + 1: (power, connected, _, _)
const FRAG_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform int uCount;
  uniform vec4 uSegs[${MAX_SEGMENTS * 2}];
  uniform float uZoom;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p *= 2.0;
      amp *= 0.5;
    }
    return v;
  }

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  float distToBezier3(vec2 p, vec2 a, vec2 b, vec2 c) {
    float md = 1e9;
    vec2 prev = a;
    for (int i = 1; i <= 6; i++) {
      float ti = float(i) / 6.0;
      vec2 ab = mix(a, b, ti);
      vec2 bc = mix(b, c, ti);
      vec2 cur = mix(ab, bc, ti);
      md = min(md, distToSegment(p, prev, cur));
      prev = cur;
    }
    return md;
  }

  void main() {
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uResolution;
    vec3 col = vec3(0.0);
    float totalA = 0.0;

    for (int i = 0; i < ${MAX_SEGMENTS}; i++) {
      if (i >= uCount) break;
      vec4 e0 = uSegs[i * 2];
      vec4 e1 = uSegs[i * 2 + 1];
      vec2 a = e0.xy;
      vec2 b = e0.zw;
      float power = max(e1.x, 1.0);
      float connected = e1.y;

      vec2 dir = b - a;
      float segLen = length(dir);
      if (segLen < 0.1) continue;

      float d0 = distToSegment(px, a, b);
      float zSq = uZoom * uZoom;
      // Past the widest halo this beam adds nothing (exp(-13) ~ 1e-6), so skip
      // the whole segment for distant pixels. Beams are thin lines on a large
      // quad, so the vast majority of pixels take this exit.
      if (d0 > 70.0 * uZoom) continue;

      vec3 thisEdge = vec3(0.0);

      // Wide amber halo underlay (broad falloff, cheap).
      thisEdge += vec3(1.0, 0.60, 0.02) * exp(-d0 * d0 / (360.0 * zSq)) * 0.36;

      // The molten spine, core, flowing shimmer and travelling pulse all have
      // tight falloffs that vanish within ~50px of the line. Only the broad
      // halo above reaches the cull radius, so gate the expensive warp /
      // bezier / fbm work to pixels actually near the beam.
      if (d0 < 50.0 * uZoom) {
        // Tight molten-gold spine: the steady centre of the conduit.
        thisEdge += vec3(1.0, 0.62, 0.04) * exp(-d0 * d0 / (4.5 * zSq)) * 1.05;
        // Rich gold core inside the spine.
        thisEdge += vec3(1.0, 0.78, 0.18) * exp(-d0 * d0 / (1.2 * zSq)) * 10.85;

        // Beam-local axes. alongT = position along source->target (in pixels).
        // perpT = perpendicular offset. Sampling noise in this frame makes the
        // shimmer visibly flow from start to end instead of drifting sideways.
        vec2 udir = dir / segLen;
        vec2 perp = vec2(-udir.y, udir.x);
        vec2 rel = px - a;
        float alongT = dot(rel, udir);
        float perpT = dot(rel, perp);

        float edgeSeed = float(i) * 13.7;

        for (int f = 0; f < 2; f++) {
          float fIdx = float(f) * 2.0 - 1.0;
          vec2 midBase = (a + b) * 0.5 + perp * fIdx * 14.0;

          float fSeed = edgeSeed + float(f) * 5.27;
          // Time subtracts from the along-axis so the noise pattern visible
          // at a fixed point shifts in the +along direction over time, i.e.
          // qi flows from source to target.
          vec2 nUv = vec2(alongT * 0.012 - uTime * 0.4, perpT * 0.012)
                   + vec2(fSeed * 0.13, fSeed * 0.09);
          float nx = fbm(nUv);
          float ny = fbm(nUv + vec2(11.3, 7.7));
          vec2 warp = (vec2(nx, ny) - 0.5) * 26.0;

          float d = distToBezier3(px + warp, a, midBase, b);

          thisEdge += vec3(1.0, 0.78, 0.18) * exp(-d * d / (1.5 * zSq)) * 0.45;
          thisEdge += vec3(1.0, 0.60, 0.04) * exp(-d * d / (14.0 * zSq)) * 0.45;
        }

        // Directional flow pulse: a travelling bright band along the spine
        // that explicitly reads as qi moving from source to target.
        float flowT = (alongT - uTime * 32.0) / max(segLen, 1.0);
        float pulse = pow(0.5 + 0.5 * sin(flowT * 6.2832 * 1.2), 16.0);
        thisEdge += vec3(1.0, 0.78, 0.18) * pulse * exp(-d0 * d0 / (16.0 * zSq)) * 1.15;
      }

      // Power scales overall brightness modestly (max ~1.6x at high power).
      float powerBoost = 0.85 + 0.12 * (power - 1.0);
      thisEdge *= powerBoost;

      // Disconnected beams: same gold colour as connected, just dim and
      // fading off along their length so they read as a half-formed conduit.
      if (connected < 0.5) {
        vec2 pa = px - a;
        vec2 ba = b - a;
        float t = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
        float lengthFade = 1.0 - smoothstep(0.55, 1.0, t);
        thisEdge *= 0.75 * lengthFade;
      }

      col += thisEdge;
      totalA += max(max(thisEdge.r, thisEdge.g), thisEdge.b);
    }

    // Soft tone-map so additive overlap doesn't clip ugly.
    col = col / (col + vec3(1.0));
    col = pow(col, vec3(0.85));

    float alpha = clamp(totalA * 1.3, 0.0, 1.0);
    // Premultiplied output for the shared context's additive blend (ONE, ONE).
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

interface QiCanvasState {
  quad: WebGLBuffer | null;
  aPos: number;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uCount: WebGLUniformLocation | null;
  uSegs: WebGLUniformLocation | null;
  uZoom: WebGLUniformLocation | null;
  segsBuf: Float32Array;
}

export const FormationQiCanvas: React.FC<FormationQiCanvasProps> = React.memo(({
  segments,
  zoom = 1,
  left,
  top,
  width,
  height,
  onUnavailable,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Read through a ref so the mount-only effect below can signal the latest
  // parent callback without taking onUnavailable as a dependency.
  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;
  const segmentsRef = useRef<QiSegment[]>(segments);
  segmentsRef.current = segments;
  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;
  const boundsRef = useRef({ left, top, width, height });
  boundsRef.current = { left, top, width, height };
  const dprRef = useRef(displayPixelScale(width, height, window.devicePixelRatio));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Canvas dimensions track the parent-passed bounds (grid + padding), not the
    // viewport. They may change with grid layout, so re-apply each frame.
    const applyBounds = () => {
      const { left: bL, top: bT, width: bW, height: bH } = boundsRef.current;
      // Scaled down for very large canvases (the rim canvas spans the whole
      // mandala, ~3465 CSS px on a 9x9 grid) so the backing store always fits
      // the shared master. At a flat 2x that canvas asks for 6931 x 6931, which
      // the master can never fill and which is a ~192 MB allocation on its own.
      const dpr = displayPixelScale(bW, bH, window.devicePixelRatio);
      dprRef.current = dpr;
      canvas.width = Math.max(1, Math.floor(bW * dpr));
      canvas.height = Math.max(1, Math.floor(bH * dpr));
      canvas.style.width = `${bW}px`;
      canvas.style.height = `${bH}px`;
      canvas.style.left = `${bL}px`;
      canvas.style.top = `${bT}px`;
    };
    applyBounds();

    const effect: SharedGLEffect<QiCanvasState> = {
      key: 'formationQiCanvas',
      vertSrc: VERT_SHADER,
      fragSrc: FRAG_SHADER,
      setup: (gl, program) => {
        const quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        return {
          quad,
          aPos: gl.getAttribLocation(program, 'aPos'),
          uRes: gl.getUniformLocation(program, 'uResolution'),
          uTime: gl.getUniformLocation(program, 'uTime'),
          uCount: gl.getUniformLocation(program, 'uCount'),
          uSegs: gl.getUniformLocation(program, 'uSegs'),
          uZoom: gl.getUniformLocation(program, 'uZoom'),
          segsBuf: new Float32Array(MAX_SEGMENTS * 2 * 4),
        };
      },
      render: (gl, _program, state, frame) => {
        // Keep the canvas sized to the (possibly changed) parent bounds. The
        // scale is recomputed here rather than read from dprRef because it
        // depends on the bounds themselves, so a bounds change can change it.
        const { width: bW, height: bH } = boundsRef.current;
        const dpr = displayPixelScale(bW, bH, window.devicePixelRatio);
        if (
          canvas.width !== Math.max(1, Math.floor(bW * dpr)) ||
          canvas.height !== Math.max(1, Math.floor(bH * dpr))
        ) {
          applyBounds();
        } else {
          const { left: bL, top: bT } = boundsRef.current;
          if (canvas.style.left !== `${bL}px` || canvas.style.top !== `${bT}px`) {
            canvas.style.left = `${bL}px`;
            canvas.style.top = `${bT}px`;
          }
        }

        // Additive premultiplied blend; the shared master is cleared for us.
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.quad);
        gl.enableVertexAttribArray(state.aPos);
        gl.vertexAttribPointer(state.aPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(state.uRes, frame.width, frame.height);
        gl.uniform1f(state.uTime, frame.time);
        gl.uniform1f(state.uZoom, zoomRef.current);

        // Draw in chunks of MAX_SEGMENTS so puzzles with more beams than the
        // shader uniform array can hold still draw every beam, accumulating
        // additively over the cleared master.
        const allSegs = segmentsRef.current;
        const { left: bL, top: bT } = boundsRef.current;
        const total = allSegs.length;
        const chunks = total === 0 ? 1 : Math.ceil(total / MAX_SEGMENTS);
        const segsBuf = state.segsBuf;
        for (let chunk = 0; chunk < chunks; chunk++) {
          const offset = chunk * MAX_SEGMENTS;
          const count = Math.min(MAX_SEGMENTS, total - offset);
          segsBuf.fill(0);
          for (let i = 0; i < count; i++) {
            const s = allSegs[offset + i];
            const o = i * 8;
            segsBuf[o + 0] = (s.x1 - bL) * dpr;
            segsBuf[o + 1] = (s.y1 - bT) * dpr;
            segsBuf[o + 2] = (s.x2 - bL) * dpr;
            segsBuf[o + 3] = (s.y2 - bT) * dpr;
            segsBuf[o + 4] = s.power;
            segsBuf[o + 5] = s.connected ? 1 : 0;
            segsBuf[o + 6] = 0;
            segsBuf[o + 7] = 0;
          }
          gl.uniform4fv(state.uSegs, segsBuf);
          gl.uniform1i(state.uCount, count);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.quad);
      },
      onLost: () => {
        onUnavailableRef.current?.();
      },
    };

    const registration = registerSharedGLEffect(canvas, effect);
    if (!registration) {
      // Shared WebGL renderer is unavailable on this machine; tell the parent
      // so it can draw the plain-line fallback instead of an empty canvas.
      onUnavailableRef.current?.();
      return;
    }
    window.addEventListener('resize', applyBounds);

    return () => {
      window.removeEventListener('resize', applyBounds);
      registration.dispose();
    };
  }, []);

  // No mix-blend-mode. A blended element forces the compositor to snapshot and
  // re-composite its whole backdrop group, which here is the pan container's
  // transformed stacking context (a full viewport-sized layer). That layer is
  // what renders as a solid green block when a driver fails to allocate or
  // restore its backing buffer, taking the stone disc and mandala with it. The
  // shader already emits premultiplied gold over transparent black, and over a
  // backdrop this dark (#161210) `screen` and normal source-over resolve to the
  // same values to three decimal places, so nothing is lost by dropping it.
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
});
