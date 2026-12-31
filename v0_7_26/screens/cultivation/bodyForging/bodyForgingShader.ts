import { AVATAR_EFFECT_REGISTRY } from '../../../types/avatarEffects';
import { physicalStatistics } from '../../../types/stat';

// Keep the painted tendrils still. Only their emitted flame is advected.
const shaderHeader = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_texA;
uniform float u_time;
uniform float u_canvasAspect;
out vec4 fragColor;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
             mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y);
}
vec4 artworkAt(vec2 uv) {
  if (any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) return vec4(0);
  return texture(u_texA, uv);
}
float emitterAt(vec2 uv) {
  vec4 ink = artworkAt(uv);
  // Premultiplied brightness selects luminous cores, not painted haze.
  return smoothstep(.2, .6, max(ink.r, max(ink.g, ink.b)));
}
vec2 currentAt(vec2 p, float time) {
  // A stream function creates a continuous curling velocity field.
  // Independent eddies evolve locally instead of sweeping across the body.
  vec2 q = p * 20.0;
  float a = noise(q * .43 + vec2(time * .19, -time * .13));
  float b = noise(q * .43 + vec2(17, 29) + vec2(-time * .11, time * .17));
  q += vec2(a, b) * 2.2;
  float e = .08;
  vec2 phase = vec2(time * .32, -time * .21);
  float dx = noise(q + vec2(e, 0) + phase) - noise(q - vec2(e, 0) + phase);
  float dy = noise(q + vec2(0, e) + phase) - noise(q - vec2(0, e) + phase);
  return vec2(dy, -dx) / (2.0 * e);
}
`;

const fragmentSource =
  shaderHeader +
  `
void main() {
  vec2 uv = v_uv;
  vec4 artwork = artworkAt(uv);
  vec2 metric = vec2(1.0, max(u_canvasAspect, .1));
  vec2 stepSize = metric * .0045;
  vec2 gradient = vec2(
    emitterAt(uv + vec2(stepSize.x, 0)) - emitterAt(uv - vec2(stepSize.x, 0)),
    emitterAt(uv + vec2(0, stepSize.y)) - emitterAt(uv - vec2(0, stepSize.y)));
  vec2 towardCore = gradient / max(length(gradient), .01);
  vec2 trace = uv;
  float flame = 0.0;
  float heat = 0.0;
  float peak = 0.0;
  for (int i = 1; i <= 10; i++) {
    float age = float(i) / 10.0;
    // Backtrace toward the emitting fibre. Further samples taper and cool.
    vec2 velocity = currentAt(trace / metric, u_time - age * .5);
    trace += (towardCore * .35 + velocity * 1.8 + vec2(0, -.15)) * stepSize;
    float taper = 1.0 - age;
    float tongue = emitterAt(trace) * taper;
    // Integrate the trail instead of taking its maximum, which stamps
    // repeated hard contours of the same fibre along the flow.
    flame += tongue * .26;
    if (tongue > peak) {
      peak = tongue;
      heat = 1.0 - age;
    }
  }
  // A narrow halo joins the flame root to its painted fibre.
  float root = emitterAt(uv + vec2(stepSize.x, 0))
             + emitterAt(uv - vec2(stepSize.x, 0))
             + emitterAt(uv + vec2(0, stepSize.y))
             + emitterAt(uv - vec2(0, stepSize.y));
  float flameAlpha = clamp(flame * 1.15 + root * .015, 0.0, .65);
  vec3 fireColor = mix(vec3(1.0, .43, .06), vec3(1.0, .88, .43), heat * heat);
  // Composite behind the unchanged artwork using premultiplied alpha.
  float behind = flameAlpha * (1.0 - artwork.a);
  fragColor = vec4(artwork.rgb + fireColor * behind, artwork.a + behind);
}`;

// The larger body layers need a short, soft emission kernel.
// Advecting copies of that texture produces broad streaks and repeated ridges.
const bodyFragmentSource =
  shaderHeader +
  `
void main() {
  vec2 uv = v_uv;
  vec4 artwork = artworkAt(uv);
  vec2 metric = vec2(1.0, max(u_canvasAspect, .1));
  vec2 p = uv / metric;
  vec2 velocity = currentAt(p * 3.0, u_time * 1.6);
  vec2 warp = velocity * metric * .004;
  float nearby = 0.0;
  float outer = 0.0;
  for (int i = 0; i < 12; i++) {
    float angle = float(i) * .52359878;
    vec2 direction = vec2(cos(angle), sin(angle)) * metric;
    nearby += emitterAt(uv + warp + direction * .004);
    outer += emitterAt(uv + warp * 1.8 + direction * .011);
  }
  // Fine turbulence is anchored locally to the fibres. It changes their
  // surrounding emission without shifting or relighting the painted network.
  vec2 fireUV = p * 110.0 + velocity * 1.2;
  float fire = noise(fireUV + vec2(u_time * .4, u_time * .7)) * .65
             + noise(fireUV * 2.1 + vec2(-u_time * .6, u_time * .3)) * .35;
  float tongues = smoothstep(.32, .73, fire);
  float density = nearby / 12.0 * .8 + outer / 12.0 * .45;
  float alpha = clamp(density * tongues * 1.8, 0.0, .48);
  vec3 color = mix(vec3(1.0, .48, .08), vec3(1.0, .9, .52), tongues);
  float behind = alpha * (1.0 - artwork.a);
  fragColor = vec4(artwork.rgb + color * behind, artwork.a + behind);
}`;

for (const stat of physicalStatistics) {
  const steadySource = stat === 'eyes' ? fragmentSource : bodyFragmentSource;
  AVATAR_EFFECT_REGISTRY[`bodyForging:${stat}`] = {
    fragSrc: steadySource,
  };
}

/** A single fullscreen pass composites the veil, anatomy and burning lettering. */
export const getForgeRevealShader = (stat: (typeof physicalStatistics)[number]): string => {
  const steadySource = stat === 'eyes' ? fragmentSource : bodyFragmentSource;
  return (
    steadySource
      .replace(
        'out vec4 fragColor;',
        `
uniform sampler2D u_names;
uniform sampler2D u_emission;
uniform vec4 u_bodyRect;
uniform vec4 u_titleRect;
out vec4 fragColor;`,
      )
      .replace('void main()', 'void steadyFlame()')
      .replace('vec2 uv = v_uv;', 'vec2 uv = (v_uv - u_bodyRect.xy) / u_bodyRect.zw;') +
    `
vec4 nameAt(vec2 uv, float panel) {
  if (any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) return vec4(0);
  return texture(u_names, vec2(uv.x, (uv.y + panel) * .5));
}
vec4 over(vec4 front, vec4 back) {
  return front + back * (1.0 - front.a);
}
void main() {
  vec2 uv = (v_uv - u_bodyRect.xy) / u_bodyRect.zw;
  vec4 body = vec4(0);
  if (all(greaterThan(uv, vec2(-.18))) && all(lessThan(uv, vec2(1.18)))) {
  steadyFlame();
  vec4 ink = artworkAt(uv);
  float ignition = smoothstep(.65, 1.35, u_time);
  float grey = dot(ink.rgb, vec3(.2126, .7152, .0722));
  body = mix(vec4(vec3(grey * .7), ink.a), fragColor, ignition);
  // Heat gathers once in the painted fibres. The artwork never scales or oscillates.
  float charge = smoothstep(.4, 1.1, u_time) * (1.0 - smoothstep(1.25, 1.75, u_time));
  body.rgb += vec3(.32, .19, .025) * grey * charge;
  body.rgb = min(body.rgb, vec3(body.a));
  float age = max(0.0, u_time - 1.25);
  float envelope = smoothstep(0.0, .09, age) * (1.0 - smoothstep(.2, 1.4, age));
  float distance = 1.0;
  if (all(greaterThanEqual(uv, vec2(0))) && all(lessThanEqual(uv, vec2(1)))) {
    distance = texture(u_emission, uv).r;
  }
  vec2 fireUV = uv * vec2(40.0, 40.0 / max(u_canvasAspect, .1));
  float flow = noise(fireUV + vec2(0, u_time * 2.0)) * .7
             + noise(fireUV * 1.8 + vec2(u_time * .3, u_time * 3.0)) * .3;
  float reach = .08 + (1.0 - exp(-age * 5.0)) * .5;
  float alpha = (1.0 - smoothstep(.015, reach * (.65 + flow * .55), distance)) * envelope * .75;
  float heat = 1.0 - smoothstep(0.0, reach, distance);
  vec3 color = mix(vec3(1.0, .3, .035), vec3(1.0, .84, .42), heat * heat);
  body = over(body, vec4(color * alpha, alpha));
  }

  vec2 titleUV = (v_uv - u_titleRect.xy) / u_titleRect.zw;
  vec4 lettering = vec4(0);
  if (all(greaterThanEqual(titleUV, vec2(0))) && all(lessThanEqual(titleUV, vec2(1)))) {
  vec4 oldName = nameAt(titleUV, 0.0);
  vec4 newName = nameAt(titleUV, 1.0);
  // Keep whole glyphs legible. Fire covers the change rather than cutting noisy holes in letters.
  float consumed = smoothstep(1.2, 1.5, u_time);
  float revealed = smoothstep(1.55, 1.95, u_time);
  lettering = over(newName * revealed, oldName * (1.0 - consumed));
  // Backtrace rising flame to the glyphs. Only letter strokes emit fire.
  float titleFire = 0.0;
  for (int i = 1; i <= 10; i++) {
    float trail = float(i) / 10.0;
    vec2 offset = vec2(sin(titleUV.x * 54.0 + u_time * 5.0 + trail * 3.0) * .006, trail * .19);
    float source = max(nameAt(titleUV + offset, 0.0).a, nameAt(titleUV + offset, 1.0).a);
    float turbulence = noise((titleUV + offset) * vec2(65, 18) + vec2(0, u_time * 4.0));
    titleFire += source * (1.0 - trail) * smoothstep(.25, .75, turbulence) * .22;
  }
  float titleHeat = smoothstep(1.1, 1.35, u_time) * (1.0 - smoothstep(1.7, 2.35, u_time));
  float titleAlpha = clamp(titleFire * titleHeat, 0.0, .8);
  lettering = over(lettering, vec4(vec3(1.0, .45, .06) * titleAlpha, titleAlpha));
  }

  float visibility = 1.0 - smoothstep(3.7, 4.5, u_time);
  vec4 veil = vec4(vec3(.008, .012, .016) * .95, .95);
  fragColor = over(lettering, over(body, veil)) * visibility;
}`
  );
};
