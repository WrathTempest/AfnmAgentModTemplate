import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../contexts/vfx/sharedGL';

/**
 * A single soft glow blob in the field.
 *
 * Positions and sizes are in CSS pixels, in the same coordinate space the old
 * CSS effects used (0,0 at the top-left of the viewport). A blob loops forever:
 * over `durationSec` it lerps its centre from `start` to `end` and its scale
 * from `scaleStart` to `scaleEnd`, then wraps. `phase` (0..1) offsets where in
 * that loop the blob begins so a field doesn't pulse in lockstep.
 */
export interface GlowBlob {
  /** Loop-start centre, CSS px. */
  start: [number, number];
  /** Loop-end centre, CSS px. */
  end: [number, number];
  /**
   * Gaussian standard deviation in CSS px, i.e. the original CSS `blur(B)`
   * radius. The blob is rendered as a true gaussian of this spread, so it
   * reproduces a small disc blurred by B.
   */
  sigma: number;
  /** RGB, each channel 0..1. */
  color: [number, number, number];
  /**
   * Peak alpha at the blob centre, 0..1. Default 1. To match an old solid disc
   * of radius r0 blurred by B, this is r0^2 / (2 * B^2).
   */
  alpha?: number;
  /** Scale multiplier at loop start. Default 1. */
  scaleStart?: number;
  /** Scale multiplier at loop end. Default 1. */
  scaleEnd?: number;
  /** Seconds for one full start->end loop. */
  durationSec: number;
  /** Loop phase offset, 0..1. Default 0. */
  phase?: number;
}

interface GlowFieldProps {
  blobs: GlowBlob[];
  /**
   * 'add' accumulates light (overlaps brighten) for glows; 'normal' is straight
   * alpha-over for dark/opaque fields like smoke. Default 'normal'.
   */
  blend?: 'add' | 'normal';
  /**
   * Fade each blob in and out across its loop. Matches the old opacity keyframes
   * on Sparkle/Forge/Chromatic. Default false (constant, like Mist/Smoke/Steam).
   */
  fade?: boolean;
  /**
   * Backing-store resolution as a fraction of viewport size. The field is all
   * soft gradients, so rendering small and upscaling the blit is free smoothing
   * and a big fill-rate saving. Default 0.5.
   */
  resolutionScale?: number;
  /**
   * Render cap, frames/sec. Blobs drift slowly, so 30 is imperceptible and
   * halves the cost. Default 30; pass higher for fast-moving fields.
   */
  fps?: number;
}

const FLOATS_PER_VERTEX = 15;
const VERTS_PER_BLOB = 6;

// The animation clock (u_time) is wrapped modulo this period every frame so it
// never grows without bound; an unbounded clock loses float precision as it
// climbs, which quantizes the drift into progressively coarser steps (visible
// stutter that worsens the longer a field stays mounted). Each blob's duration
// is snapped to divide this period exactly (see buildVertexData), so the wrap is
// seamless: at the wrap point fract(u_time / duration + phase) is unchanged
// because u_time advances by an exact integer number of loops. 65536s (~18h) is
// large enough that the duration snap is imperceptible (<0.05%) yet small enough
// that highp u_time keeps a fixed ~0.008s step forever.
const TIME_WRAP_SEC = 65536;

// Snap a duration so TIME_WRAP_SEC is an exact integer multiple of it, making
// the modulo-TIME_WRAP_SEC clock wrap seamlessly for this blob.
const snapLife = (durationSec: number): number => {
  const loops = Math.max(1, Math.round(TIME_WRAP_SEC / durationSec));
  return TIME_WRAP_SEC / loops;
};

// The quad spans this many standard deviations from the centre; at 3 sigma the
// gaussian is ~1% of peak so the quad edge is invisible.
const SIGMA_EXTENT = 3.0;
// exp(-d2 * FALLOFF) with d2 = (dist/extent)^2 is a true gaussian of std `sigma`
// when extent = SIGMA_EXTENT * sigma, i.e. FALLOFF = SIGMA_EXTENT^2 / 2.
const FALLOFF = (SIGMA_EXTENT * SIGMA_EXTENT) / 2;

// Size of the baked gaussian sprite. The gaussian is smooth, so a small texture
// upscales cleanly; mipmaps keep minification cheap when the blob shrinks.
const SPRITE_SIZE = 128;

const VERTEX_SHADER_SOURCE = `
// highp (mandatory-supported in the vertex stage) so u_time keeps sub-frame
// precision across its whole 0..TIME_WRAP_SEC range. At mediump (fp16 on
// Mesa/Linux drivers that don't promote it) u_time quantizes to coarse steps,
// stuttering the drift animation. Paired with the modulo-TIME_WRAP_SEC clock
// (JS side) the step size is fixed forever instead of decaying as time climbs.
precision highp float;

attribute vec2 a_corner;
attribute vec2 a_start;
attribute vec2 a_end;
attribute float a_sigma;
attribute vec2 a_scale;
attribute vec3 a_color;
attribute float a_alpha;
attribute vec2 a_life;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_fade;
uniform float u_sigmaExtent;

varying vec2 v_uv;
varying vec3 v_color;
varying float v_alpha;

void main() {
  float t = fract(u_time / a_life.x + a_life.y);
  vec2 center = mix(a_start, a_end, t);
  float scale = mix(a_scale.x, a_scale.y, t);
  float extent = a_sigma * u_sigmaExtent * scale;

  vec2 posPx = center + a_corner * extent;
  vec2 clip = (posPx / u_resolution) * 2.0 - 1.0;
  clip.y = -clip.y;
  gl_Position = vec4(clip, 0.0, 1.0);

  float fade = 1.0;
  if (u_fade > 0.5) {
    fade = smoothstep(0.0, 0.3, t) * (1.0 - smoothstep(0.7, 1.0, t));
  }

  // Map quad corner [-1,1] to texture uv [0,1].
  v_uv = a_corner * 0.5 + 0.5;
  v_color = a_color;
  v_alpha = a_alpha * fade;
}
`.trim();

const FRAGMENT_SHADER_SOURCE = `
precision mediump float;

uniform sampler2D u_sprite;

varying vec2 v_uv;
varying vec3 v_color;
varying float v_alpha;

void main() {
  // Gaussian falloff is baked into the sprite (red channel), so the fragment is
  // a single texture fetch instead of a per-pixel exp().
  float g = texture2D(u_sprite, v_uv).r;
  float a = v_alpha * g;
  // Premultiplied output; the shared context blends with (ONE, 1-SRC_ALPHA).
  gl_FragColor = vec4(v_color * a, a);
}
`.trim();

// One gaussian sprite per GL context, shared by every blob and instance.
let spriteTexture: WebGLTexture | null = null;
let spriteContext: WebGLRenderingContext | WebGL2RenderingContext | null = null;

const ensureSpriteTexture = (
  gl: WebGLRenderingContext | WebGL2RenderingContext,
): WebGLTexture | null => {
  if (spriteTexture && spriteContext === gl) return spriteTexture;

  const data = new Uint8Array(SPRITE_SIZE * SPRITE_SIZE * 4);
  let o = 0;
  for (let j = 0; j < SPRITE_SIZE; j++) {
    for (let i = 0; i < SPRITE_SIZE; i++) {
      // Texel centre in corner space [-1, 1].
      const x = ((i + 0.5) / SPRITE_SIZE) * 2 - 1;
      const y = ((j + 0.5) / SPRITE_SIZE) * 2 - 1;
      const d2 = x * x + y * y;
      const g = Math.exp(-d2 * FALLOFF);
      const v = Math.round(g * 255);
      data[o++] = v;
      data[o++] = v;
      data[o++] = v;
      data[o++] = v;
    }
  }

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    SPRITE_SIZE,
    SPRITE_SIZE,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    data,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);

  spriteTexture = tex;
  spriteContext = gl;
  return tex;
};

// Two triangles of a unit quad, corners in [-1, 1].
const QUAD_CORNERS: ReadonlyArray<[number, number]> = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const buildVertexData = (blobs: GlowBlob[]): Float32Array => {
  const data = new Float32Array(blobs.length * VERTS_PER_BLOB * FLOATS_PER_VERTEX);
  let o = 0;
  for (const b of blobs) {
    const alpha = b.alpha ?? 1;
    const scaleStart = b.scaleStart ?? 1;
    const scaleEnd = b.scaleEnd ?? 1;
    const phase = b.phase ?? 0;
    for (const [cx, cy] of QUAD_CORNERS) {
      data[o++] = cx;
      data[o++] = cy;
      data[o++] = b.start[0];
      data[o++] = b.start[1];
      data[o++] = b.end[0];
      data[o++] = b.end[1];
      data[o++] = b.sigma;
      data[o++] = scaleStart;
      data[o++] = scaleEnd;
      data[o++] = b.color[0];
      data[o++] = b.color[1];
      data[o++] = b.color[2];
      data[o++] = alpha;
      data[o++] = snapLife(b.durationSec);
      data[o++] = phase;
    }
  }
  return data;
};

interface GlowState {
  buffer: WebGLBuffer | null;
  vertexCount: number;
  attribs: Array<{ loc: number; size: number; offset: number }>;
  uTime: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uFade: WebGLUniformLocation | null;
  uSigmaExtent: WebGLUniformLocation | null;
  uSprite: WebGLUniformLocation | null;
}

const ATTRIB_LAYOUT: Array<[string, number, number]> = [
  ['a_corner', 2, 0],
  ['a_start', 2, 2],
  ['a_end', 2, 4],
  ['a_sigma', 1, 6],
  ['a_scale', 2, 7],
  ['a_color', 3, 9],
  ['a_alpha', 1, 12],
  ['a_life', 2, 13],
];

/**
 * GPU-accelerated field of soft, drifting glow blobs. Renders through the single
 * shared app-wide WebGL context (see sharedGL) and is blitted to a 2D canvas, so
 * it adds no WebGL context of its own no matter how many fields are on screen.
 *
 * Each blob is a quad with a radial gaussian; all motion happens in the vertex
 * shader, so the whole field is one draw call per frame. Falls back to nothing
 * (transparent) when WebGL is unavailable.
 */
const GlowField: React.FC<GlowFieldProps> = ({
  blobs,
  blend = 'normal',
  fade = false,
  resolutionScale = 0.4,
  fps = 30,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Blob coordinates are full-viewport CSS px; the canvas renders at a
    // scaled-down backing store and the CSS upscales the blit for free smoothing.
    const cssWidth = window.innerWidth;
    const cssHeight = window.innerHeight;
    const sizeCanvas = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * resolutionScale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * resolutionScale));
    };
    sizeCanvas();

    const effect: SharedGLEffect<GlowState> = {
      key: 'glowField',
      fps,
      vertSrc: VERTEX_SHADER_SOURCE,
      fragSrc: FRAGMENT_SHADER_SOURCE,
      setup: (gl, program) => {
        ensureSpriteTexture(gl);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, buildVertexData(blobs), gl.STATIC_DRAW);
        return {
          buffer,
          vertexCount: blobs.length * VERTS_PER_BLOB,
          attribs: ATTRIB_LAYOUT.map(([name, size, offset]) => ({
            loc: gl.getAttribLocation(program, name),
            size,
            offset,
          })),
          uTime: gl.getUniformLocation(program, 'u_time'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uFade: gl.getUniformLocation(program, 'u_fade'),
          uSigmaExtent: gl.getUniformLocation(program, 'u_sigmaExtent'),
          uSprite: gl.getUniformLocation(program, 'u_sprite'),
        };
      },
      render: (gl, _program, state, frame) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        const stride = FLOATS_PER_VERTEX * 4;
        for (const a of state.attribs) {
          if (a.loc < 0) continue;
          gl.enableVertexAttribArray(a.loc);
          gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, stride, a.offset * 4);
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ensureSpriteTexture(gl));
        gl.uniform1i(state.uSprite, 0);
        // Wrap the clock so u_time never grows unbounded and loses precision.
        // Seamless because every blob's duration divides TIME_WRAP_SEC exactly.
        gl.uniform1f(state.uTime, frame.time % TIME_WRAP_SEC);
        gl.uniform2f(state.uResolution, cssWidth, cssHeight);
        gl.uniform1f(state.uFade, fade ? 1 : 0);
        gl.uniform1f(state.uSigmaExtent, SIGMA_EXTENT);
        gl.enable(gl.BLEND);
        if (blend === 'add') {
          gl.blendFunc(gl.ONE, gl.ONE);
        } else {
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
        gl.drawArrays(gl.TRIANGLES, 0, state.vertexCount);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
      },
    };

    const registration: SharedGLRegistration | null = registerSharedGLEffect(
      canvas,
      effect,
    );

    window.addEventListener('resize', sizeCanvas);

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      registration?.dispose();
    };
  }, [blobs, blend, fade, resolutionScale, fps]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
      }}
    />
  );
};

const MemoGlowField = React.memo(GlowField);
export default MemoGlowField;
