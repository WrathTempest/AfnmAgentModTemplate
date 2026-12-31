const VERT_SRC = `#version 300 es
precision highp float;
in vec2 a_quad;
in vec2 a_start;
in vec2 a_land;
in vec2 a_to;
in vec2 a_ctrl;
in float a_startTime;
in vec3 a_glow;
in float a_texIndex;
in float a_attractRate;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_spriteSize;
uniform int u_glowPass;
uniform float u_holdMs;
out vec2 v_uv;
out float v_alpha;
out vec3 v_glowColor;
out float v_layer;
void main() {
  float t = (u_time - a_startTime) / 1500.0;
  if (t < 0.0 || t >= 1.0) {
    gl_Position = vec4(10.0, 0.0, 0.0, 1.0);
    v_alpha = 0.0; v_uv = vec2(0.0); v_glowColor = vec3(0.0); v_layer = 0.0;
    return;
  }
  // u_holdMs > 0 adds a stationary cluster phase (the jade-cutting reveal):
  // items scale in at a_start, hold, then burst outward via the bezier. When
  // u_holdMs is 0 the hold collapses to a single frame and the burst runs
  // from t=0, matching the original tile-to-player arc.
  float holdEnd = u_holdMs / 1500.0;
  float burstEnd = holdEnd + 0.15;
  vec2 pos; float scale; float alpha;
  if (holdEnd > 0.0 && t < holdEnd) {
    float u = t / holdEnd;
    pos = a_start;
    scale = 0.6 + u * 0.4;
    alpha = u < 0.3 ? u / 0.3 : 1.0;
  } else if (t < burstEnd) {
    float u = (burstEnd > holdEnd) ? (t - holdEnd) / (burstEnd - holdEnd) : 0.0;
    float e = u < 0.5 ? 2.0*u*u : -1.0+(4.0-2.0*u)*u;
    pos = (1.0-e)*(1.0-e)*a_start + 2.0*(1.0-e)*e*a_ctrl + e*e*a_land;
    scale = 1.0;
    alpha = 1.0;
  } else if (t < 0.40) {
    pos = a_land; scale = 1.0; alpha = 1.0;
  } else {
    float u = min((t - 0.40) / 0.60 * a_attractRate, 1.0);
    float e = u*u;
    pos = mix(a_land, a_to, e);
    scale = 1.0 - e*0.8;
    alpha = u > 0.9 ? (1.0-u)/0.1 : 1.0;
  }
  float size = u_spriteSize * scale * (u_glowPass == 1 ? 1.6 : 1.0);
  vec2 pixel = pos + (a_quad - 0.5) * size;
  vec2 clip = pixel / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_quad;
  v_alpha = clamp(alpha, 0.0, 1.0);
  v_glowColor = a_glow;
  v_layer = a_texIndex;
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
in vec2 v_uv;
in float v_alpha;
in vec3 v_glowColor;
in float v_layer;
uniform sampler2DArray u_textures;
uniform int u_glowPass;
out vec4 fragColor;
void main() {
  vec4 c = texture(u_textures, vec3(v_uv, v_layer));
  // Premultiplied output for the shared context's blends.
  if (u_glowPass == 1) {
    float a = c.a * v_alpha * 0.55;
    fragColor = vec4(v_glowColor * a, a);
  } else {
    float a = c.a * v_alpha;
    fragColor = vec4(c.rgb * a, a);
  }
}`;

export const HARVEST_BURST_PROGRAM = {
  key: 'harvestBurst',
  vertSrc: VERT_SRC,
  fragSrc: FRAG_SRC,
};
