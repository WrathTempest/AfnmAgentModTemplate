import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../components/contexts/vfx/sharedGL';
import { Box } from '@mui/material';
import { useStoreApi } from 'reactflow';
import type { EdgeGeometry } from './EvolutionTreeView';

/**
 * EvolutionBackgroundShader: GPU procedural spiral orb rendered behind the
 * evolution tree. A fragment shader builds a small bright pearl at the
 * centre of the tree, surrounded by curving filaments of energy that spiral
 * inward toward the core. The wisps are noise sampled in log spiral
 * coordinates with inward radial drift, so individual wisps appear, curl
 * toward the pearl, and dissolve into it. A faint global spin and a noise
 * driven core pulse keep the whole structure breathing.
 *
 * The shader reads the ReactFlow viewport transform so the orb centre tracks
 * flow (0,0): panning moves the orb, zooming scales it, keeping the pearl
 * anchored inside the first ornate ring.
 *
 * Must be rendered inside a ReactFlowProvider.
 */

// The vertex shader remaps the fullscreen [-1,1] quad onto an arbitrary clip
// space rectangle (u_quadMin..u_quadMax). This lets each draw cover only the
// minimal screen area it needs: the orb draws inside its bounding box, each
// animated edge draws inside its own bounding box, and only the cheap
// starfield pass spans the full canvas. gl_FragCoord stays window relative,
// so all fragment space maths is unaffected by the quad.
const VERTEX_SHADER = `
  attribute vec2 a_position;
  uniform vec2 u_quadMin;
  uniform vec2 u_quadMax;
  void main() {
    vec2 t = a_position * 0.5 + 0.5;
    vec2 p = mix(u_quadMin, u_quadMax, t);
    gl_Position = vec4(p, 0.0, 1.0);
  }
`;

// Max active beams drawn per frame. Each beam is its own draw call covering
// only that edge's bounding box, so this just caps the draw count.
const MAX_EDGES = 48;

// Tileable noise texture geometry. The texture is sampled in flow space
// at uv = fragFlow / NOISE_TEX_WRAP_FLOW, so one full texture wrap covers
// NOISE_CELLS noise cells each NOISE_TEX_WRAP_FLOW / NOISE_CELLS flow
// units wide (≈ 55 flow units, matching the previous analytic noise3).
const NOISE_TEX_SIZE = 256;
const NOISE_CELLS = 16;
const NOISE_TEX_WRAP_FLOW = NOISE_CELLS / 0.018;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_center;
  uniform float u_zoom;
  uniform float u_innerRadius;
  // Which layer this draw renders: 0 = starfield (fullscreen), 1 = central
  // orb (drawn inside the orb bounding box), 2 = a single energy beam (drawn
  // inside that one edge's bounding box).
  uniform int u_mode;
  // Single active edge for mode 2: quadratic Bezier control points (start,
  // control, end) in flow space, plus whether its target species is unlocked.
  uniform vec2 u_edgeStart;
  uniform vec2 u_edgeControl;
  uniform vec2 u_edgeEnd;
  uniform float u_edgeTargetUnlocked;
  uniform sampler2D u_noiseTex;

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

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

  float fbm(vec3 p) {
    float v = 0.0;
    float amp = 0.5;
    v += amp * noise3(p); p *= 2.02; amp *= 0.5;
    v += amp * noise3(p); p *= 2.02; amp *= 0.5;
    v += amp * noise3(p);
    return v;
  }

  vec3 palette(float t) {
    vec3 a = vec3(0.48, 0.35, 0.55);
    vec3 b = vec3(0.55, 0.40, 0.55);
    vec3 c = vec3(1.00, 1.00, 0.85);
    vec3 d = vec3(0.18, 0.45, 0.68);
    return a + b * cos(6.28318 * (c * t + d));
  }

  // Distance from point p to line segment [a, b].
  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  // Approximate distance from point p to the quadratic Bezier B(a,b,c)
  // by sampling 6 segments along the curve.
  float distToBezier(vec2 p, vec2 a, vec2 b, vec2 c) {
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
    vec2 res = u_resolution;
    float scale = min(res.x, res.y) * u_zoom;
    vec2 uv = (gl_FragCoord.xy - u_center) / scale;

    float t = u_time;

    // ====================================================================
    // Mode 0: starfield. Dense twinkling field across the whole canvas. This
    // is the only fullscreen pass; it is cheap (a few hashes per pixel).
    // ====================================================================
    if (u_mode == 0) {
      vec2 starGrid = uv * 46.0;
      vec2 starID = floor(starGrid);
      vec2 starF = fract(starGrid) - 0.5;
      float starSeed = hash2(starID);
      float starHere = step(0.92, starSeed);
      vec2 starPos = (vec2(hash2(starID + 11.7), hash2(starID + 23.3)) - 0.5) * 0.6;
      float starDist = length(starF - starPos);
      float twinkle = 0.5 + 0.5 * sin(t * (1.3 + starSeed * 4.0) + starSeed * 9.0);
      float starIntensity = exp(-starDist * 70.0) * twinkle * starHere;
      vec3 starCol = vec3(1.0, 0.98, 0.9) * starIntensity * 0.95;
      gl_FragColor = vec4(starCol, 1.0);
      return;
    }

    // ====================================================================
    // Mode 2: a single energy beam (one active tree edge), drawn inside its
    // own bounding-box quad. Each beam is a quadratic Bezier in flow space:
    // a wide amber halo underlay, a fixed bright spine, plus 2 organic
    // filament strands warped by smooth low-frequency noise so they shimmer
    // in place over time. Colours match the central orb so the beams read as
    // the same energy radiating outward.
    // ====================================================================
    if (u_mode == 2) {
      // Convert fragment uv -> flow coords. flowPerUv comes from the same
      // ratio used to derive u_innerRadius (= 180 * RENDER_SCALE / minRes).
      float flowPerUv = 180.0 / max(u_innerRadius, 0.0001);
      vec2 fragFlow = vec2(uv.x, -uv.y) * flowPerUv;

      vec2 aP = u_edgeStart;
      vec2 bP = u_edgeControl;
      vec2 cP = u_edgeEnd;
      float targetUnlocked = u_edgeTargetUnlocked;

      vec3 thisEdge = vec3(0.0);

      // Wide amber halo underlay (no warp). Matches orb halo colour.
      float d0 = distToBezier(fragFlow, aP, bP, cP);
      thisEdge += vec3(0.95, 0.78, 0.45) * exp(-d0 * d0 / 320.0) * 0.22;
      // Fixed straight spine along the unwarped Bezier. Gives the beam
      // a stable bright centre so the warped strands always read as
      // wisps around a continuous conduit, never a broken line.
      thisEdge += vec3(1.0, 0.93, 0.72) * exp(-d0 * d0 / 28.0) * 0.45;

      // Perpendicular direction (in flow space) used to spread filaments.
      vec2 dir = normalize(cP - aP);
      vec2 perp = vec2(-dir.y, dir.x);

      for (int f = 0; f < 2; f++) {
        float fIdx = float(f) * 2.0 - 1.0;       // -1, +1
        vec2 bF = bP + perp * fIdx * 14.0;

        float fSeed = float(f) * 5.27;
        vec2 nUV = fragFlow / ${NOISE_TEX_WRAP_FLOW.toFixed(4)} +
                   vec2(fSeed * 0.083, fSeed * 0.107) +
                   vec2(u_time * 0.011, u_time * 0.014);
        vec2 nv = texture2D(u_noiseTex, nUV).rg;
        vec2 warp = (nv - 0.5) * 22.0;

        float d = distToBezier(fragFlow + warp, aP, bF, cP);

        thisEdge += vec3(1.0, 0.96, 0.85) * exp(-d * d / 1.5) * 0.40;
        thisEdge += vec3(1.0, 0.86, 0.50) * exp(-d * d / 18.0) * 0.37;
      }

      // Locked-target conduits: render as dim, desaturated grey wisps so
      // the player can clearly tell which links are still potential
      // versus already traversed. Luma-weighted greyscale, biased very
      // slightly cool, then dimmed.
      if (targetUnlocked < 0.5) {
        float lum = dot(thisEdge, vec3(0.299, 0.587, 0.114));
        vec3 grey = vec3(lum) * vec3(0.85, 0.88, 0.95);
        thisEdge = mix(thisEdge, grey, 0.85) * 0.35;
      }

      // Overall edge dim, matching the previous single-pass balance.
      gl_FragColor = vec4(thisEdge * 0.65, 1.0);
      return;
    }

    // ====================================================================
    // Mode 1: central orb, drawn inside the orb bounding box.
    // ====================================================================
    float radius = length(uv);
    float angle = atan(uv.y, uv.x);

    // Normalised radius: 0 at centre, 1 at the inner ring edge.
    float nr = radius / max(u_innerRadius, 0.0001);

    vec3 orbCol = vec3(0.0);

    if (nr < 1.5) {
      // Central pearl. Noise-driven glow shift so it pulses organically
      // instead of just blinking on a sine wave.
      float coreShift = fbm(vec3(uv * 2.5, t * 0.55));
      float corePulse = 0.55 + 0.65 * coreShift;
      float pearl = exp(-nr * 18.0) * corePulse;
      orbCol += vec3(1.0, 0.96, 0.85) * pearl * 2.4;

      // Warm halo round the pearl. Broader / brighter than before so the
      // bloom extends out toward the inner ring like the concept art.
      float halo = exp(-nr * 2.8);
      orbCol += vec3(0.97, 0.82, 0.50) * halo * 0.75;

      // Outer atmospheric glow: very low frequency falloff carries a
      // soft amber haze well past the halo into the inner ring region.
      float atmos = exp(-nr * 1.0);
      orbCol += vec3(0.95, 0.72, 0.38) * atmos * 0.32;

      // Very slow global spin so the whole structure rotates.
      float spin = t * 0.09;

      // Log spiral phase coordinates. Lines of constant phi trace curves
      // that wrap inward toward the core. Two fields with opposite
      // handedness give organic variety, never rotational symmetry.
      float logR = log(max(nr, 0.06));
      float phiA = angle + 1.7 * logR + spin;
      float phiB = angle - 2.0 * logR - spin * 1.25;

      // Inward drift: each frame samples the noise field slightly further
      // out along the radial axis. Visually, patterns flow toward the core.
      float driftA = nr * 3.0 + t * 1.1;
      float driftB = nr * 2.7 + t * 1.3;

      // Wrap phi onto a circle (cos, sin) before sampling. atan2 has a
      // branch cut at the negative x axis where angle jumps by 2pi;
      // sampling fbm with phi directly would mirror that discontinuity
      // into the noise field and draw a hard seam. cos/sin are periodic
      // in 2pi so the noise is continuous everywhere.
      float phiAmp = 1.5;
      vec2 phiAv = vec2(cos(phiA), sin(phiA)) * phiAmp;
      vec2 phiBv = vec2(cos(phiB), sin(phiB)) * phiAmp;

      // Filament fields. The angular axis lives on a circle, drift on a
      // line, so wisps trace organic curves that drift inward over time.
      float nA = fbm(vec3(phiAv.x, phiAv.y, driftA + t * 0.12));
      float nB = fbm(vec3(phiBv.x, phiBv.y, driftB + t * 0.14 + 11.0));

      // Sharp threshold and power -> defined thin filaments, not blurs.
      float wispA = pow(smoothstep(0.50, 0.74, nA), 1.8);
      float wispB = pow(smoothstep(0.52, 0.76, nB), 1.8);

      // Radial envelope: wisps fade in near the pearl (consumed by the
      // core) and fade out before the ring boundary.
      float radialFade = smoothstep(0.04, 0.16, nr) * smoothstep(1.10, 0.50, nr);

      // Brightness boost as wisps approach the core, so they look like
      // they intensify just before being sucked in.
      float convergeBoost = 1.0 + 0.6 * smoothstep(0.35, 0.12, nr);

      orbCol += vec3(1.0, 0.86, 0.50) * wispA * radialFade * convergeBoost * 1.35;
      orbCol += vec3(1.0, 0.78, 0.42) * wispB * radialFade * convergeBoost * 1.05;

      // Soft cutoff. Pushed out so the new atmospheric halo can radiate
      // past the inner ring before fading into the starfield.
      orbCol *= smoothstep(1.5, 0.85, nr);
    }

    // Output additive contribution; the three layers (stars, orb, beams)
    // are drawn in separate additive passes and sum to the same result the
    // old single fullscreen pass produced. mix-blend-mode: screen on the
    // canvas adds these lights on top of the LifeScreen background without
    // darkening empty pixels.
    gl_FragColor = vec4(orbCol, 1.0);
  }
`;

// Tileable RGBA8 noise texture. R and G channels hold two independent
// smooth-noise fields (value noise with smoothstep interp), generated
// once on a NOISE_CELLS x NOISE_CELLS grid wrapped cyclically so the
// texture tiles seamlessly under GL_REPEAT. Used by the fragment shader's
// edge loop to replace per-pixel noise3 calls with one texture2D sample.
function generateNoiseTextureData(): Uint8Array {
  const data = new Uint8Array(NOISE_TEX_SIZE * NOISE_TEX_SIZE * 4);

  const hash = (ix: number, iy: number, channel: number): number => {
    const x = ((ix % NOISE_CELLS) + NOISE_CELLS) % NOISE_CELLS;
    const y = ((iy % NOISE_CELLS) + NOISE_CELLS) % NOISE_CELLS;
    const h = Math.sin(x * 12.9898 + y * 78.233 + channel * 37.719) * 43758.5453;
    return h - Math.floor(h);
  };

  const ss = (t: number) => t * t * (3 - 2 * t);

  for (let py = 0; py < NOISE_TEX_SIZE; py++) {
    for (let px = 0; px < NOISE_TEX_SIZE; px++) {
      const gx = (px / NOISE_TEX_SIZE) * NOISE_CELLS;
      const gy = (py / NOISE_TEX_SIZE) * NOISE_CELLS;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = ss(gx - ix);
      const fy = ss(gy - iy);

      const sample = (channel: number) => {
        const n00 = hash(ix, iy, channel);
        const n10 = hash(ix + 1, iy, channel);
        const n01 = hash(ix, iy + 1, channel);
        const n11 = hash(ix + 1, iy + 1, channel);
        return (
          (1 - fx) * (1 - fy) * n00 +
          fx * (1 - fy) * n10 +
          (1 - fx) * fy * n01 +
          fx * fy * n11
        );
      };

      const o = (py * NOISE_TEX_SIZE + px) * 4;
      data[o + 0] = Math.floor(sample(0) * 255);
      data[o + 1] = Math.floor(sample(1) * 255);
      data[o + 2] = Math.floor(sample(2) * 255);
      data[o + 3] = 255;
    }
  }

  return data;
}

interface EvoBgState {
  posBuffer: WebGLBuffer | null;
  noiseTexture: WebGLTexture | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uCenter: WebGLUniformLocation | null;
  uZoom: WebGLUniformLocation | null;
  uInnerRadius: WebGLUniformLocation | null;
  uMode: WebGLUniformLocation | null;
  uQuadMin: WebGLUniformLocation | null;
  uQuadMax: WebGLUniformLocation | null;
  uEdgeStart: WebGLUniformLocation | null;
  uEdgeControl: WebGLUniformLocation | null;
  uEdgeEnd: WebGLUniformLocation | null;
  uEdgeTargetUnlocked: WebGLUniformLocation | null;
  uNoiseTex: WebGLUniformLocation | null;
  time: number;
}

interface EvolutionBackgroundShaderProps {
  /** Active tree edges, rendered as warped energy beams on the GPU. */
  activeEdges: EdgeGeometry[];
}

export const EvolutionBackgroundShader: React.FC<EvolutionBackgroundShaderProps> = ({
  activeEdges,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activeEdgesRef = useRef<EdgeGeometry[]>(activeEdges);
  activeEdgesRef.current = activeEdges;

  const store = useStoreApi();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // First ring radius in flow space. The shader normalises radius against
    // this so the orb effect always fits inside the first ornate ring.
    const INNER_RING_FLOW = 180;
    // Render at native CSS pixels (no dpr upscale). Halves pixel count vs dpr=2.
    const RENDER_SCALE = 0.75;
    // Orb half-extent in flow space (1.55 inner-ring radii fully contains it).
    const ORB_FLOW = INNER_RING_FLOW * 1.55;
    // Bloom margin around each beam's control points, in flow space.
    const BEAM_FLOW_MARGIN = 64;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * RENDER_SCALE));
      const h = Math.max(1, Math.floor(rect.height * RENDER_SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const effect: SharedGLEffect<EvoBgState> = {
      key: 'evolutionBackground',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      // Render every display frame so beams track the nodes during pan and zoom.
      setup: (gl, program) => {
        const posBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );

        // Pre-generated tileable noise texture, uploaded once.
        const noiseTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, noiseTexture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          NOISE_TEX_SIZE,
          NOISE_TEX_SIZE,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          generateNoiseTextureData(),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        return {
          posBuffer,
          noiseTexture,
          posAttr: gl.getAttribLocation(program, 'a_position'),
          uTime: gl.getUniformLocation(program, 'u_time'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uCenter: gl.getUniformLocation(program, 'u_center'),
          uZoom: gl.getUniformLocation(program, 'u_zoom'),
          uInnerRadius: gl.getUniformLocation(program, 'u_innerRadius'),
          uMode: gl.getUniformLocation(program, 'u_mode'),
          uQuadMin: gl.getUniformLocation(program, 'u_quadMin'),
          uQuadMax: gl.getUniformLocation(program, 'u_quadMax'),
          uEdgeStart: gl.getUniformLocation(program, 'u_edgeStart'),
          uEdgeControl: gl.getUniformLocation(program, 'u_edgeControl'),
          uEdgeEnd: gl.getUniformLocation(program, 'u_edgeEnd'),
          uEdgeTargetUnlocked: gl.getUniformLocation(program, 'u_edgeTargetUnlocked'),
          uNoiseTex: gl.getUniformLocation(program, 'u_noiseTex'),
          time: 0,
        };
      },
      render: (gl, _program, state, frame) => {
        // Until React Flow fits the measured nodes, the orb and beams would
        // briefly appear at the default viewport's top-left origin.
        const { fitViewOnInitDone, transform } = store.getState();
        if (!fitViewOnInitDone) return;

        // dt-based so the display refresh rate never changes the morph speed
        // (0.6/s == the old 0.01/frame at 60fps).
        state.time += frame.dt * 0.6;
        gl.enableVertexAttribArray(state.posAttr);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.posBuffer);
        gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.noiseTexture);
        gl.uniform1i(state.uNoiseTex, 0);

        gl.uniform1f(state.uTime, state.time);
        const w = frame.width;
        const h = frame.height;
        gl.uniform2f(state.uResolution, w, h);

        const [tx, ty, tz] = transform;
        gl.uniform2f(state.uCenter, tx * RENDER_SCALE, h - ty * RENDER_SCALE);
        gl.uniform1f(state.uZoom, tz);

        const minRes = Math.min(w, h);
        const innerRadiusUV = (INNER_RING_FLOW * tz * RENDER_SCALE) / (minRes * tz);
        gl.uniform1f(state.uInnerRadius, innerRadiusUV);

        const fxToClipX = (fx: number) => ((RENDER_SCALE * (tx + fx * tz)) / w) * 2 - 1;
        const fyToClipY = (fy: number) =>
          ((h - ty * RENDER_SCALE - fy * tz * RENDER_SCALE) / h) * 2 - 1;

        // Additive blend; the shared master is already cleared for us.
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);

        // Layer 0: starfield, fullscreen (cheap).
        gl.uniform1i(state.uMode, 0);
        gl.uniform2f(state.uQuadMin, -1, -1);
        gl.uniform2f(state.uQuadMax, 1, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        // Layer 1: central orb, only inside its bounding box.
        {
          const x0 = fxToClipX(-ORB_FLOW);
          const x1 = fxToClipX(ORB_FLOW);
          const y0 = fyToClipY(-ORB_FLOW);
          const y1 = fyToClipY(ORB_FLOW);
          const minX = Math.max(-1, Math.min(x0, x1));
          const maxX = Math.min(1, Math.max(x0, x1));
          const minY = Math.max(-1, Math.min(y0, y1));
          const maxY = Math.min(1, Math.max(y0, y1));
          if (maxX > minX && maxY > minY) {
            gl.uniform1i(state.uMode, 1);
            gl.uniform2f(state.uQuadMin, minX, minY);
            gl.uniform2f(state.uQuadMax, maxX, maxY);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }
        }

        // Layer 2: one draw per active beam, each covering only its bounding box.
        const edges = activeEdgesRef.current;
        const count = Math.min(edges.length, MAX_EDGES);
        gl.uniform1i(state.uMode, 2);
        for (let i = 0; i < count; i++) {
          const e = edges[i];
          const loFx = Math.min(e.startX, e.controlX, e.endX) - BEAM_FLOW_MARGIN;
          const hiFx = Math.max(e.startX, e.controlX, e.endX) + BEAM_FLOW_MARGIN;
          const loFy = Math.min(e.startY, e.controlY, e.endY) - BEAM_FLOW_MARGIN;
          const hiFy = Math.max(e.startY, e.controlY, e.endY) + BEAM_FLOW_MARGIN;
          const x0 = fxToClipX(loFx);
          const x1 = fxToClipX(hiFx);
          const y0 = fyToClipY(loFy);
          const y1 = fyToClipY(hiFy);
          let minX = Math.min(x0, x1);
          let maxX = Math.max(x0, x1);
          let minY = Math.min(y0, y1);
          let maxY = Math.max(y0, y1);
          if (maxX < -1 || minX > 1 || maxY < -1 || minY > 1) continue;
          minX = Math.max(-1, minX);
          maxX = Math.min(1, maxX);
          minY = Math.max(-1, minY);
          maxY = Math.min(1, maxY);
          gl.uniform2f(state.uEdgeStart, e.startX, e.startY);
          gl.uniform2f(state.uEdgeControl, e.controlX, e.controlY);
          gl.uniform2f(state.uEdgeEnd, e.endX, e.endY);
          gl.uniform1f(state.uEdgeTargetUnlocked, e.targetUnlocked ? 1 : 0);
          gl.uniform2f(state.uQuadMin, minX, minY);
          gl.uniform2f(state.uQuadMax, maxX, maxY);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.posBuffer);
        gl.deleteTexture(state.noiseTexture);
      },
    };

    const registration = registerSharedGLEffect(canvas, effect);

    return () => {
      resizeObserver.disconnect();
      registration?.dispose();
    };
  }, [store]);

  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <Box
        component="canvas"
        ref={canvasRef}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          mixBlendMode: 'screen',
          opacity: 0.8,
        }}
      />
    </Box>
  );
};
