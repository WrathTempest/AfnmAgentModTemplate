/**
 * Avatar visual effect registry.
 *
 * Each effect maps to a WebGL fragment shader that replaces the default
 * crossfade shader while the effect is active. Mods can extend
 * AVATAR_EFFECT_REGISTRY with additional string keys before combat starts.
 *
 * Built-in effect IDs are defined in AvatarEffectId.
 */

export type AvatarEffectId = 'glitch';

export interface AvatarEffectShader {
  /**
   * Fragment shader source (GLSL ES 3.00, must begin with `#version 300 es`).
   * Must accept the same uniforms as the base shader: u_texA, u_texB, u_mix,
   * u_aspectA, u_aspectB, u_canvasAspect, u_time (seconds since effect started).
   * Use `in vec2 v_uv` and `out vec4 fragColor` instead of the ES 1.00 forms.
   */
  fragSrc: string;
}

// ─── Glitch shader ────────────────────────────────────────────────────────────
// Replicates the hand-authored glitch art style: strong persistent chromatic
// aberration (cyan/magenta fringing always visible), periodic brightness
// washout, and horizontal scanline tears during burst events.
const GLITCH_FRAG_SRC = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform float u_mix;
uniform float u_aspectA;
uniform float u_aspectB;
uniform float u_canvasAspect;
uniform float u_time;
out vec4 fragColor;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

vec4 sampleContain(sampler2D tex, vec2 uv, float texAspect) {
  float rel = texAspect / u_canvasAspect;
  vec2 scale;
  if (rel > 1.0) {
    scale = vec2(1.0, 1.0 / rel);
  } else {
    scale = vec2(rel, 1.0);
  }
  vec2 offset = (1.0 - scale) * 0.5;
  vec2 mapped = (uv - offset) / scale;
  if (mapped.x < 0.0 || mapped.x > 1.0 || mapped.y < 0.0 || mapped.y > 1.0) {
    return vec4(0.0);
  }
  return texture(tex, mapped);
}

void main() {
  vec2 uv = v_uv;

  // Glitch burst timing — ~0.8 event slots per second, 35% chance each.
  float eventT = floor(u_time * 0.8);
  float isGlitching = step(0.65, hash(eventT * 1.618));
  // Sharp onset, slow decay — the burst lingers before fading.
  float slotFrac = fract(u_time * 0.8);
  float decay = (1.0 - smoothstep(0.1, 0.9, slotFrac)) * isGlitching;

  // Band-based horizontal displacement (scanline tearing) during bursts.
  float band = floor(uv.y * 24.0);
  float bandActive = step(0.55, hash(band + eventT * 23.7));
  float bandShift = (hash(band * 5.2 + eventT * 7.1) * 2.0 - 1.0) * 0.025;
  float shift = bandShift * bandActive * decay;

  // Occasional large block tears.
  float bigTear = step(0.92, hash(band * 3.7 + eventT * 11.3));
  shift += (hash(band * 9.1 + eventT * 4.7) * 2.0 - 1.0) * 0.08 * bigTear * decay;

  vec2 shiftedUv = vec2(uv.x + shift, uv.y);

  // Chromatic aberration: strong baseline always present, amplified by bursts.
  float aberr = 0.012 + 0.018 * decay;

  float rA = sampleContain(u_texA, vec2(shiftedUv.x + aberr, shiftedUv.y), u_aspectA).r;
  float gA = sampleContain(u_texA, shiftedUv, u_aspectA).g;
  float bA = sampleContain(u_texA, vec2(shiftedUv.x - aberr, shiftedUv.y), u_aspectA).b;
  float aA = sampleContain(u_texA, shiftedUv, u_aspectA).a;
  vec4 colA = vec4(rA, gA, bA, aA);

  float rB = sampleContain(u_texB, vec2(shiftedUv.x + aberr, shiftedUv.y), u_aspectB).r;
  float gB = sampleContain(u_texB, shiftedUv, u_aspectB).g;
  float bB = sampleContain(u_texB, vec2(shiftedUv.x - aberr, shiftedUv.y), u_aspectB).b;
  float aB = sampleContain(u_texB, shiftedUv, u_aspectB).a;
  vec4 colB = vec4(rB, gB, bB, aB);

  vec4 col = mix(colA, colB, u_mix);

  // Brightness washout during bursts — push toward overexposed white,
  // scaled by alpha so transparent edges don't bloom.
  float blowout = decay * 0.45;
  col.rgb = mix(col.rgb, vec3(1.0), blowout * col.a);

  fragColor = col;
}`;

// ─── Registry ─────────────────────────────────────────────────────────────────

/**
 * Central record from effect ID → shader definition.
 * Mods can add entries with arbitrary string keys before combat starts.
 */
export const AVATAR_EFFECT_REGISTRY: Record<string, AvatarEffectShader> = {
  glitch: { fragSrc: GLITCH_FRAG_SRC },
};
