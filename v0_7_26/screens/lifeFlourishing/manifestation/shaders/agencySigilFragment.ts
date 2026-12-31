/**
 * Agency sigil: an ember spreading along a curve of brushed kindling.
 * Empty value shows a single dim coal; max value shows a vigorous flame
 * with hot core and rising sparks.
 */
export const agencySigilFragment = `
precision mediump float;
varying vec2 v_uv;
uniform float u_value;
uniform float u_time;
uniform float u_focused;

const vec3 EMBER_LOW = vec3(0.84, 0.46, 0.29);
const vec3 EMBER_HIGH = vec3(1.0, 0.86, 0.5);

// Simple hash for pseudo-random sparks
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float flameField(vec2 uv, float t) {
  // Distort vertical coordinate by sine waves to imitate fire wobble
  float wave = sin(uv.y * 4.0 + t * 1.6) * 0.05 + sin(uv.y * 9.0 - t * 2.3) * 0.025;
  vec2 p = vec2(uv.x + wave, uv.y);
  float dist = length(p);
  // Vertical bias: flame elongates upward
  float bias = pow(max(0.0, 0.6 - p.y), 1.2);
  return 1.0 - smoothstep(0.0, 0.55, dist - bias * 0.4);
}

void main() {
  vec2 uv = v_uv * 2.0 - 1.0;
  // Move origin slightly down so flame burns upward inside the orb
  uv.y -= 0.1;
  float r = length(uv);

  float pulse = 0.85 + 0.15 * sin(u_time * 2.4) * u_focused;

  // Core ember (always present)
  float coreSize = mix(0.12, 0.32, u_value);
  float core = smoothstep(coreSize, 0.0, length(uv + vec2(0.0, 0.15)));

  // Flame body intensifies with value
  float flame = flameField(uv * 1.4, u_time) * mix(0.2, 1.1, u_value);

  // Sparks rising; more numerous at high values
  float sparks = 0.0;
  if (u_value > 0.3) {
    float sParam = (u_value - 0.3) / 0.7;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float seed = hash(vec2(fi, 0.0));
      float speed = 0.4 + seed * 0.3;
      float xJit = (seed - 0.5) * 1.4;
      float life = mod(u_time * speed + seed * 3.0, 1.6);
      vec2 sp = vec2(xJit + sin(life * 4.0 + fi) * 0.05, -0.4 + life * 0.9);
      sparks += smoothstep(0.05, 0.0, length(uv - sp)) * (1.0 - life / 1.6);
    }
    sparks *= sParam;
  }

  // Kindling brushed line at base (subtle horizontal underline)
  float kindling = smoothstep(0.04, 0.0, abs(uv.y + 0.55)) * smoothstep(0.7, 0.2, abs(uv.x));
  kindling *= mix(0.4, 0.9, u_value);

  float intensity = clamp(core * 1.2 + flame + sparks + kindling * 0.3, 0.0, 1.6);
  // Hotter colour at higher intensity (white-yellow core, deep orange edges)
  vec3 colour = mix(EMBER_LOW, EMBER_HIGH, intensity * 0.6);
  float alpha = intensity * pulse;

  // Circular vignette
  float vignette = smoothstep(1.0, 0.85, r);
  alpha *= vignette;

  gl_FragColor = vec4(colour * alpha, alpha);
}
`.trim();
