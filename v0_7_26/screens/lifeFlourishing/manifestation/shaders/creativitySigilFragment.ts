/**
 * Creativity sigil: a crystalline lattice that grows from the centre,
 * refracting light as the value rises. Empty value shows a single faint
 * shard; max value shows a radiant six-pointed crystal constellation with
 * shimmer.
 */
export const creativitySigilFragment = `
precision mediump float;
varying vec2 v_uv;
uniform float u_value;
uniform float u_time;
uniform float u_focused;

const vec3 GOLD = vec3(0.83, 0.69, 0.45);
const vec3 GOLD_BRIGHT = vec3(1.0, 0.94, 0.72);

float crystalArm(vec2 p, float angle, float reach, float thickness) {
  float c = cos(angle);
  float s = sin(angle);
  vec2 r = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  float along = clamp(r.x / reach, 0.0, 1.0);
  float arm = abs(r.y);
  float width = thickness * (1.0 - along * 0.7);
  return step(arm, width) * step(r.x, reach) * step(0.0, r.x);
}

void main() {
  vec2 uv = v_uv * 2.0 - 1.0;
  float r = length(uv);

  float pulse = 0.85 + 0.15 * sin(u_time * 1.8) * u_focused;
  float shimmer = 0.5 + 0.5 * sin(u_time * 2.4 + uv.x * 6.0 + uv.y * 4.0);

  // Reach of each arm scales with value
  float reach = mix(0.18, 0.85, u_value);
  float thickness = mix(0.025, 0.07, u_value);

  // Six primary arms forming a snowflake
  float lattice = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.0471975512;
    lattice += crystalArm(uv, a, reach, thickness);
  }

  // Secondary lattice (only at higher values)
  float secondary = 0.0;
  if (u_value > 0.4) {
    float sValue = (u_value - 0.4) / 0.6;
    float sReach = mix(0.0, 0.55, sValue);
    for (int i = 0; i < 6; i++) {
      float a = float(i) * 1.0471975512 + 0.5235987756;
      secondary += crystalArm(uv, a, sReach, thickness * 0.6);
    }
  }

  // Central core
  float core = smoothstep(0.18, 0.0, r) * mix(0.4, 1.0, u_value);

  // Sparkle motes around the arms when high value
  float motes = 0.0;
  if (u_value > 0.6) {
    for (int j = 0; j < 6; j++) {
      float a = float(j) * 1.0471975512;
      vec2 c = vec2(cos(a), sin(a)) * reach * 0.85;
      vec2 d = uv - c;
      motes += smoothstep(0.06, 0.0, length(d)) * shimmer;
    }
  }

  float intensity = clamp(lattice + secondary * 0.7 + core + motes * 0.6, 0.0, 1.5);
  vec3 colour = mix(GOLD, GOLD_BRIGHT, intensity * 0.7);
  float alpha = intensity * pulse;

  // Soft circular vignette so it doesn't bleed past the orb edge
  float vignette = smoothstep(1.0, 0.85, r);
  alpha *= vignette;

  gl_FragColor = vec4(colour * alpha, alpha);
}
`.trim();
