import { inlineKeyframeAnimation } from '../../util/inlineKeyframeAnimation';
import { Box } from '@mui/material';
import Prando from 'prando';
import React, { ReactNode, useContext, useEffect, useMemo, useRef } from 'react';
import { VfxContext, VfxQuality } from '../contexts/vfx/vfxContext';
import {
  registerSharedGLEffectAsync,
  SharedGLEffect,
  type SharedGLRegistration,
} from '../contexts/vfx/sharedGL';

const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform int u_quality; // 0 low, 1 medium, 2 high

out vec4 fragColor;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// returns x = F1 distance, y = F2 - F1 (small at cell edges)
vec2 worley(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float F1 = 8.0;
  float F2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = hash22(i + g);
      o = 0.5 + 0.4 * sin(u_time * 0.06 + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < F1) { F2 = F1; F1 = d; }
      else if (d < F2) { F2 = d; }
    }
  }
  F1 = sqrt(F1);
  F2 = sqrt(F2);
  return vec2(F1, F2 - F1);
}

float godRays(vec2 uv) {
  vec2 sun = vec2(0.8, 1.15);
  vec2 d = uv - sun;
  float r = length(d);
  float ang = atan(d.y, d.x) + u_time * 0.008;
  float bands = vnoise(vec2(ang * 9.0, r * 1.5 + u_time * 0.03));
  bands = smoothstep(0.45, 0.85, bands);
  float falloff = smoothstep(1.4, 0.1, r);
  return bands * falloff;
}

float veinDensity(vec2 uv) {
  // edgeProx: 0 at frame center, 1 at frame edge
  vec2 c = abs(uv * 2.0 - 1.0);
  float edgeProx = max(c.x, c.y);

  // Slow breathing cycle of how far in from the edge the veins reach
  float cyc = 0.5 + 0.5 * sin(u_time * 0.04);
  float threshold = mix(0.86, 0.55, cyc);

  // Organic per-pixel offset so the growth isn't a uniform ring
  float org = fbm(uv * 2.2 + vec2(u_time * 0.015, 0.0));
  threshold += (0.5 - org) * 0.35;

  float growMask = smoothstep(threshold - 0.04, threshold + 0.18, edgeProx);
  if (growMask < 0.001) return 0.0;

  // Domain-warp the worley input so cells don't read as a regular mesh
  vec2 warp = vec2(
    fbm(uv * 2.7),
    fbm(uv * 2.7 + 19.3)
  ) - 0.5;
  vec2 w = worley((uv + warp * 0.18) * 9.0);
  // Thin filaments only
  float lines = smoothstep(0.035, 0.0, w.y);
  return lines * growMask;
}

float motes(vec2 uv) {
  float total = 0.0;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    vec2 p = uv * vec2(18.0 + fk * 4.0, 28.0 + fk * 6.0);
    p.y -= u_time * (0.06 + fk * 0.02);
    p.x += sin(p.y * 0.4 + u_time * 0.15 + fk) * 0.4;
    vec2 i = floor(p);
    vec2 f = fract(p);
    float h = hash21(i + fk * 13.7);
    if (h > 0.985) {
      float d = length(f - 0.5);
      total += smoothstep(0.18, 0.0, d);
    }
  }
  return total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float vd = (u_quality >= 1) ? veinDensity(uv) : 0.0;

  // Pure additive composition over transparent base so the underlying
  // background image carries the actual forest mass. We only contribute
  // jade-tinted light: rays, vein highlights, motes.
  vec3 col = vec3(0.0);

  if (u_quality >= 1) {
    float gr = godRays(uv);
    col += vec3(0.25, 0.45, 0.28) * gr * 0.30;
    col += vec3(0.80, 0.88, 0.55) * gr * gr * 0.30;
  }

  if (u_quality >= 1) {
    // Bright crack only. No cell body fill, which would screen up the
    // whole interior of every cell against the bg image.
    col += vec3(0.75, 0.95, 0.68) * vd * 0.65;
  }

  float m = motes(uv);
  col += vec3(0.55, 0.95, 0.65) * m * 0.85;

  // Alpha is the perceived brightness so the canvas only "exists"
  // where it adds light. Combined with screen blend on the canvas,
  // dark regions become fully transparent.
  float a = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  // Premultiplied output for the shared context; the canvas still uses
  // mix-blend-mode: screen, so dark regions stay transparent.
  fragColor = vec4(col * a, a);
}`;

const qualityIndex = (q: VfxQuality): number =>
  q === 'off' || q === 'low' ? 0 : q === 'medium' ? 1 : 2;

interface JadeForestState {
  buffer: WebGLBuffer | null;
  vao: WebGLVertexArrayObject | null;
  posLoc: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  uQual: WebGLUniformLocation | null;
}

interface Waypoint {
  x: number;
  y: number;
  rot: number;
}

interface DustParticle {
  dx: number;
  dy: number;
  size: number;
  hue: number;
  scatterAt: number;
  fadeAt: number;
}

interface PetrifyLeaf {
  key: string;
  path: Waypoint[];
  petrifyAt: number;
  duration: number;
  delay: number;
  size: number;
  hue: number;
  dust: DustParticle[];
}

// Centripetal Catmull-Rom interpolation across a list of control points.
// Returns `samplesPerSegment` interpolated points between each consecutive pair.
const sampleCatmullRom = (points: Waypoint[], samplesPerSegment: number): Waypoint[] => {
  if (points.length < 2) return points.slice();
  // Pad with virtual endpoints by mirroring so the curve passes cleanly through ends.
  const ext: Waypoint[] = [
    {
      x: 2 * points[0].x - points[1].x,
      y: 2 * points[0].y - points[1].y,
      rot: 2 * points[0].rot - points[1].rot,
    },
    ...points,
    {
      x: 2 * points[points.length - 1].x - points[points.length - 2].x,
      y: 2 * points[points.length - 1].y - points[points.length - 2].y,
      rot: 2 * points[points.length - 1].rot - points[points.length - 2].rot,
    },
  ];
  const out: Waypoint[] = [];
  for (let i = 0; i < ext.length - 3; i++) {
    const p0 = ext[i];
    const p1 = ext[i + 1];
    const p2 = ext[i + 2];
    const p3 = ext[i + 3];
    const steps = i === ext.length - 4 ? samplesPerSegment + 1 : samplesPerSegment;
    for (let s = 0; s < steps; s++) {
      const t = s / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const interp = (a: number, b: number, c: number, d: number): number =>
        0.5 *
        (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({
        x: interp(p0.x, p1.x, p2.x, p3.x),
        y: interp(p0.y, p1.y, p2.y, p3.y),
        rot: interp(p0.rot, p1.rot, p2.rot, p3.rot),
      });
    }
  }
  return out;
};

const JadeForest: React.FC = () => {
  const vfxQuality = useContext(VfxContext).quality;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const leafCount =
    vfxQuality === 'off' ? 0 : vfxQuality === 'low' ? 2 : vfxQuality === 'medium' ? 4 : 7;

  const leaves: PetrifyLeaf[] = useMemo(() => {
    const rng = new Prando(1337);
    const list: PetrifyLeaf[] = [];
    const w = window.innerWidth;
    const h = window.innerHeight;
    const NUM_WAYPOINTS = 6;
    const bandW = w / leafCount;
    for (let i = 0; i < leafCount; i++) {
      const startX = bandW * i + bandW * rng.next(0.15, 0.85);
      const petrifyAt = rng.next(0.45, 0.62);
      const petrifyY = h * rng.next(0.45, 0.7);

      const waypoints: Waypoint[] = [];
      let curRot = rng.next(-15, 15);
      const swayDirection = rng.next(-1, 1) > 0 ? 1 : -1;
      const swayAmp = rng.next(8, 18);
      const swayFreq = 1.0 + rng.next(0, 0.6);
      for (let k = 0; k < NUM_WAYPOINTS; k++) {
        const yFrac = k / (NUM_WAYPOINTS - 1);
        const yPos = yFrac * petrifyY;
        const sway = Math.sin(yFrac * Math.PI * swayFreq) * swayAmp * swayDirection;
        const xPos = startX + sway;
        curRot += rng.next(8, 20) * (rng.next(-1, 1) > 0 ? 1 : -1);
        waypoints.push({ x: xPos, y: yPos, rot: curRot });
      }
      // Last waypoint is the petrify location
      waypoints[NUM_WAYPOINTS - 1] = {
        x: waypoints[NUM_WAYPOINTS - 1].x,
        y: petrifyY,
        rot: waypoints[NUM_WAYPOINTS - 1].rot,
      };

      const dustCount = 5 + Math.floor(rng.next(0, 3));
      const dust: DustParticle[] = [];
      for (let d = 0; d < dustCount; d++) {
        const angle = (d / dustCount) * Math.PI * 2 + rng.next(-0.25, 0.25);
        const speed = rng.next(28, 45);
        dust.push({
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          size: rng.next(1.2, 2.8),
          hue: 130 + rng.next(0, 30),
          scatterAt: 0,
          fadeAt: rng.next(0.3, 0.4),
        });
      }

      const duration = rng.next(13, 20);
      const path = sampleCatmullRom(waypoints, 10);
      list.push({
        key: `leaf-${i}-${vfxQuality}`,
        path,
        petrifyAt,
        duration,
        delay: rng.next(0, duration),
        size: rng.next(6, 10),
        hue: rng.next(140, 162),
        dust,
      });
    }
    return list;
  }, [leafCount, vfxQuality]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    sizeCanvas();

    const quality = qualityIndex(vfxQuality);

    const effect: SharedGLEffect<JadeForestState> = {
      key: 'jadeForest',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      // Ambient backdrop; cap to 30fps (restores the original cap).
      fps: 30,
      setup: (gl, program) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const posLoc = gl.getAttribLocation(program, 'a_pos');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
        return {
          buffer,
          vao,
          posLoc,
          uTime: gl.getUniformLocation(program, 'u_time'),
          uRes: gl.getUniformLocation(program, 'u_resolution'),
          uQual: gl.getUniformLocation(program, 'u_quality'),
        };
      },
      render: (gl, _program, state, frame) => {
        // Direct write (no blend); the fullscreen triangle covers everything.
        gl.disable(gl.BLEND);
        gl.bindVertexArray(state.vao);
        gl.uniform1i(state.uQual, quality);
        gl.uniform1f(state.uTime, frame.time);
        gl.uniform2f(state.uRes, frame.width, frame.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
        gl.deleteVertexArray(state.vao);
      },
    };

    const pending = new AbortController();
    let registration: SharedGLRegistration<JadeForestState> | null = null;
    void registerSharedGLEffectAsync(canvas, effect, pending.signal).then((ready) => {
      if (pending.signal.aborted) ready?.dispose();
      else registration = ready;
    });
    window.addEventListener('resize', sizeCanvas);

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      pending.abort();
      registration?.dispose();
    };
  }, [vfxQuality]);

  const leafElements: ReactNode[] = useMemo(
    () =>
      leaves.map((l) => {
        const baseColor = `hsla(${l.hue}, 70%, 48%, 0.9)`;
        const frozenColor = `hsla(${l.hue + 5}, 55%, 58%, 1)`;
        const petrifyPct = l.petrifyAt * 100;
        const flashPct = petrifyPct + 1.5;
        const settlePct = petrifyPct + 4;

        // Wrapper keyframes: smoothly walk along sampled spline, then hold at petrify point
        const wrapperFrames: Record<string, { transform: string }> = {};
        const last = l.path[l.path.length - 1];
        const holdTransform = `translate(${last.x}px, ${last.y}px) rotate(${last.rot}deg)`;
        for (let k = 0; k < l.path.length; k++) {
          const wp = l.path[k];
          const pct = (k / (l.path.length - 1)) * petrifyPct;
          wrapperFrames[`${pct.toFixed(3)}%`] = {
            transform: `translate(${wp.x}px, ${wp.y}px) rotate(${wp.rot}deg)`,
          };
        }
        wrapperFrames['100%'] = { transform: holdTransform };

        return (
          <Box
            key={l.key}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              willChange: 'transform',
            }}
            style={{
              width: `${l.size}px`,
              height: `${l.size}px`,
            }}
            ref={inlineKeyframeAnimation(wrapperFrames, {
              duration: l.duration * 1000,
              delay: -l.delay * 1000,
              iterations: Infinity,
            })}
          >
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                willChange: 'transform, opacity, background-color, border-radius, box-shadow',
                borderRadius: '0 70%',
                opacity: 0.9,
              }}
              style={{
                background: baseColor,
                boxShadow: `0 0 4px hsla(${l.hue}, 70%, 48%, 0.4)`,
              }}
              ref={inlineKeyframeAnimation(
                {
                  '0%': {
                    background: baseColor,
                    borderRadius: '0 70%',
                    boxShadow: `0 0 4px hsla(${l.hue}, 70%, 48%, 0.4)`,
                    transform: 'scale(1)',
                    opacity: 0.9,
                  },
                  [`${(petrifyPct - 0.5).toFixed(3)}%`]: {
                    background: baseColor,
                    borderRadius: '0 70%',
                    transform: 'scale(1)',
                    opacity: 0.9,
                  },
                  [`${petrifyPct.toFixed(3)}%`]: {
                    background: 'hsla(80, 100%, 96%, 1)',
                    borderRadius: '20% 60%',
                    boxShadow: '0 0 18px 6px rgba(220, 255, 200, 0.95)',
                    transform: 'scale(1.6)',
                    opacity: 1,
                  },
                  [`${flashPct.toFixed(3)}%`]: {
                    background: frozenColor,
                    borderRadius: '15% 50%',
                    boxShadow: `0 0 6px hsla(${l.hue + 5}, 70%, 70%, 0.6)`,
                    transform: 'scale(1.1)',
                    opacity: 1,
                  },
                  [`${settlePct.toFixed(3)}%`]: {
                    background: frozenColor,
                    borderRadius: '15% 50%',
                    transform: 'scale(0.4)',
                    opacity: 0,
                  },
                  '100%': {
                    opacity: 0,
                    transform: 'scale(0)',
                  },
                },
                {
                  duration: l.duration * 1000,
                  delay: -l.delay * 1000,
                  iterations: Infinity,
                },
              )}
            />
            {l.dust.map((d, idx) => {
              const startPct = petrifyPct + d.scatterAt * 100;
              const endPct = Math.min(99.5, startPct + d.fadeAt * 100);
              const burstEase = 'cubic-bezier(0.15, 0.85, 0.25, 1)';
              return (
                <Box
                  key={`${l.key}-dust-${idx}`}
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    borderRadius: '50%',
                    opacity: 0,
                    willChange: 'transform, opacity',
                  }}
                  style={{
                    width: `${d.size}px`,
                    height: `${d.size}px`,
                    marginLeft: `${-d.size / 2}px`,
                    marginTop: `${-d.size / 2}px`,
                    background: `hsla(${d.hue}, 75%, 75%, 1)`,
                    boxShadow: `0 0 3px hsla(${d.hue}, 80%, 70%, 0.7)`,
                  }}
                  ref={inlineKeyframeAnimation(
                    {
                      '0%': {
                        transform: 'translate(0, 0) scale(0)',
                        opacity: 0,
                      },
                      [`${(startPct - 0.1).toFixed(3)}%`]: {
                        transform: 'translate(0, 0) scale(0)',
                        opacity: 0,
                      },
                      [`${startPct.toFixed(3)}%`]: {
                        transform: 'translate(0, 0) scale(1)',
                        opacity: 1,
                        animationTimingFunction: burstEase,
                      },
                      [`${endPct.toFixed(3)}%`]: {
                        transform: `translate(${d.dx}px, ${d.dy}px) scale(0.3)`,
                        opacity: 0,
                      },
                      '100%': {
                        transform: `translate(${d.dx}px, ${d.dy}px) scale(0)`,
                        opacity: 0,
                      },
                    },
                    {
                      duration: l.duration * 1000,
                      delay: -l.delay * 1000,
                      iterations: Infinity,
                    },
                  )}
                />
              );
            })}
          </Box>
        );
      }),
    [leaves],
  );

  if (vfxQuality === 'off') return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          mixBlendMode: 'screen',
          opacity: 0.1,
        }}
      />
      {leafElements}
    </Box>
  );
};

const MemoJadeForest = React.memo(JadeForest);
export default MemoJadeForest;
