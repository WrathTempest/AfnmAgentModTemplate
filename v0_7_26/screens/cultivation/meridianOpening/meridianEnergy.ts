import { AVATAR_EFFECT_REGISTRY } from '../../../types/avatarEffects';

/** The same travelling pulse is used by the meridians and forged anatomy. */
export const MERIDIAN_FLOW_GLSL = `
float meridianFlow(float radius, float time, float phase) {
  return pow(.5+.5*sin(radius*135.-time*3.+phase),8.);
}
`;

export const MERIDIAN_ANATOMY_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_texA;
uniform float u_time;
uniform float u_canvasAspect;
out vec4 fragColor;
${MERIDIAN_FLOW_GLSL}
void main() {
  vec4 artwork = texture(u_texA,v_uv);
  float radius = length((v_uv-.5)*vec2(u_canvasAspect,1.))*.245;
  float flow = meridianFlow(radius,u_time,0.);
  float brightness = max(artwork.r,max(artwork.g,artwork.b))/max(artwork.a,.001);
  float core = smoothstep(.3,.8,brightness);
  vec3 pigment = artwork.rgb*(.85+flow*.55);
  pigment += vec3(1.,.62,.13)*artwork.a*core*flow*.12;
  // Keep the painted silhouette intact. Energy travels within the fibres,
  // without emitting flame or expanding the texture's alpha footprint.
  fragColor = vec4(min(pigment,vec3(artwork.a)),artwork.a);
}`;

AVATAR_EFFECT_REGISTRY.meridianEnergyFlow = { fragSrc: MERIDIAN_ANATOMY_FRAGMENT_SHADER };

/** Opening-only reveal. The wave uncovers the painted fibres, then settles into normal flow. */
export const MERIDIAN_ANATOMY_OPENING_FRAGMENT_SHADER = MERIDIAN_ANATOMY_FRAGMENT_SHADER.replace(
  'fragColor = vec4(min(pigment,vec3(artwork.a)),artwork.a);',
  `float progress = clamp((u_time - .9) / 1.2, 0., 1.);
  float distanceFromCore = length((v_uv - .5) * vec2(u_canvasAspect, 1.));
  float extent = length(vec2(u_canvasAspect, 1.)) * .5;
  float front = progress * (extent + .15);
  float reveal = smoothstep(distanceFromCore, distanceFromCore + .15, front);
  float crest = exp(-pow((distanceFromCore - front) * 22., 2.)) * sin(progress * 3.14159265);
  pigment += vec3(1., .8, .35) * artwork.a * crest * .6;
  fragColor = vec4(min(pigment,vec3(artwork.a)) * reveal, artwork.a * reveal);`,
);

AVATAR_EFFECT_REGISTRY.meridianEnergyOpening = {
  fragSrc: MERIDIAN_ANATOMY_OPENING_FRAGMENT_SHADER,
};
