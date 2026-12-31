export const LOOT_BURST_DURATION_MS = 3000;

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
in float a_isQi;
in float a_attractRate;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_canvasOrigin;
uniform float u_spriteSize;
uniform float u_qiSize;
uniform float u_groundToY;
uniform int u_glowPass;
out vec2 v_uv;
out float v_alpha;
out vec3 v_glowColor;
out float v_layer;
void main() {
  float t = (u_time - a_startTime) / ${LOOT_BURST_DURATION_MS.toFixed(0)}.0;
  if (t < 0.0 || t >= 1.0) {
    gl_Position = vec4(10.0, 0.0, 0.0, 1.0);
    v_alpha = 0.0; v_uv = vec2(0.0); v_glowColor = vec3(0.0); v_layer = 0.0;
    return;
  }
  vec2 pos; vec2 ground; float scale; float alpha;
  float restEnd = 0.40;
  if (t < 0.15) {
    float u = t / 0.15;
    float e = u < 0.5 ? 2.0*u*u : -1.0+(4.0-2.0*u)*u;
    pos = (1.0-e)*(1.0-e)*a_start + 2.0*(1.0-e)*e*a_ctrl + e*e*a_land;
    ground = mix(a_start, a_land, e);
    scale = 0.6 + e*0.4;
    alpha = u < 0.1 ? u/0.1 : 1.0;
  } else if (t < restEnd) {
    pos = a_land; ground = a_land; scale = 1.0; alpha = 1.0;
  } else {
    float u = min((t - restEnd) / (1.0 - restEnd) * a_attractRate, 1.0);
    float e = u*u*u*u;
    pos = mix(a_land, a_to, e);
    ground = mix(a_land, vec2(a_to.x, u_groundToY), e);
    scale = 1.0 - e*0.8;
    alpha = e > 0.9 ? (1.0-e)/0.1 : 1.0;
  }
  float baseSize = a_isQi > 0.5 ? u_qiSize : u_spriteSize;
  float size = baseSize * scale * (u_glowPass == 1 ? 1.4 : 1.0);
  vec2 extent = vec2(size);
  if (u_glowPass == 2) {
    // Reuse the uploaded icon alpha as a silhouette. One instanced pass,
    // no blur kernels, extra textures, readbacks or CPU particle updates.
    ground.y += baseSize * 0.35;
    float altitude = max(0.0, ground.y - pos.y - baseSize * 0.35);
    float spread = 1.0 + min(0.4, altitude / max(1.0, baseSize * 12.0));
    extent = vec2(size * spread, size * 0.26 * spread);
    alpha *= 0.28 / (1.0 + altitude / max(1.0, baseSize * 4.0));
    pos = ground;
  }
  vec2 local = pos - u_canvasOrigin;
  vec2 pixel = local + (a_quad - 0.5) * extent;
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
float safeAlpha(vec2 uv, float layer) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture(u_textures, vec3(uv, layer)).a;
}
void main() {
  // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
  if (u_glowPass == 2) {
    float a = texture(u_textures, vec3(v_uv, v_layer)).a * v_alpha;
    fragColor = vec4(vec3(0.04, 0.04, 0.06) * a, a);
  } else if (u_glowPass == 1) {
    float g = 0.0;
    g += safeAlpha(v_uv,                          v_layer) * 0.16;
    g += safeAlpha(v_uv + vec2( 0.07,  0.00),     v_layer) * 0.10;
    g += safeAlpha(v_uv + vec2(-0.07,  0.00),     v_layer) * 0.10;
    g += safeAlpha(v_uv + vec2( 0.00,  0.07),     v_layer) * 0.10;
    g += safeAlpha(v_uv + vec2( 0.00, -0.07),     v_layer) * 0.10;
    g += safeAlpha(v_uv + vec2( 0.15,  0.00),     v_layer) * 0.08;
    g += safeAlpha(v_uv + vec2(-0.15,  0.00),     v_layer) * 0.08;
    g += safeAlpha(v_uv + vec2( 0.00,  0.15),     v_layer) * 0.08;
    g += safeAlpha(v_uv + vec2( 0.00, -0.15),     v_layer) * 0.08;
    g += safeAlpha(v_uv + vec2( 0.11,  0.11),     v_layer) * 0.03;
    g += safeAlpha(v_uv + vec2(-0.11,  0.11),     v_layer) * 0.03;
    g += safeAlpha(v_uv + vec2( 0.11, -0.11),     v_layer) * 0.03;
    g += safeAlpha(v_uv + vec2(-0.11, -0.11),     v_layer) * 0.03;
    float a = pow(g, 0.5) * v_alpha;
    fragColor = vec4(min(v_glowColor * 1.5, vec3(1.0)) * a, a);
  } else {
    vec4 c = texture(u_textures, vec3(v_uv, v_layer));
    if (c.a < 0.1) {
      discard;
    }
    float a = c.a * v_alpha;
    fragColor = vec4(c.rgb * a, a);
  }
}`;

export const LOOT_BURST_PROGRAM = {
  key: 'lootBurst',
  vertSrc: VERT_SRC,
  fragSrc: FRAG_SRC,
};
