/**
 * Empathy sigil: a woven mandala. As value rises more strands appear,
 * weaving denser knots between concentric rings.
 */
export const empathySigilFragment = `
precision mediump float;
varying vec2 v_uv;
uniform float u_value;
uniform float u_time;
uniform float u_focused;

const vec3 ROSE = vec3(0.84, 0.54, 0.65);
const vec3 ROSE_BRIGHT = vec3(1.0, 0.84, 0.92);

float ringBand(float r, float radius, float thickness) {
  return smoothstep(thickness, 0.0, abs(r - radius));
}

void main() {
  vec2 uv = v_uv * 2.0 - 1.0;
  float r = length(uv);
  float theta = atan(uv.y, uv.x);

  float pulse = 0.85 + 0.15 * sin(u_time * 1.8) * u_focused;

  float strands = floor(mix(2.0, 12.0, u_value) + 0.5);
  float weave = 0.5 + 0.5 * sin(theta * strands + u_time * 0.4);

  // Inner ring always present, grows in intensity with value
  float ring1 = ringBand(r, 0.32, 0.06) * (0.4 + 0.6 * u_value);
  // Mid ring appears at value > 0.3
  float midV = clamp((u_value - 0.3) / 0.7, 0.0, 1.0);
  float ring2 = ringBand(r, 0.56, 0.05) * midV;
  // Outer ring appears at value > 0.6
  float outV = clamp((u_value - 0.6) / 0.4, 0.0, 1.0);
  float ring3 = ringBand(r, 0.78, 0.04) * outV;

  // Woven thread strands: sinusoidal across rings, modulated by weave
  float threads = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    if (fi >= strands) break;
    float a = fi * 6.2831853 / strands;
    float c = cos(a);
    float s = sin(a);
    vec2 rot = vec2(c * uv.x + s * uv.y, -s * uv.x + c * uv.y);
    float t = abs(rot.y - sin(rot.x * 8.0 + u_time * 0.3) * 0.04);
    float strand = smoothstep(0.025, 0.0, t) * smoothstep(0.85, 0.3, abs(rot.x));
    threads += strand;
  }
  threads *= mix(0.3, 1.0, u_value);

  // Central bloom that intensifies with value
  float bloom = smoothstep(0.22, 0.0, r) * mix(0.3, 0.95, u_value);

  float intensity = clamp(ring1 + ring2 + ring3 + threads * weave + bloom, 0.0, 1.4);
  vec3 colour = mix(ROSE, ROSE_BRIGHT, intensity * 0.65);
  float alpha = intensity * pulse;

  float vignette = smoothstep(1.0, 0.85, r);
  alpha *= vignette;

  gl_FragColor = vec4(colour * alpha, alpha);
}
`.trim();
