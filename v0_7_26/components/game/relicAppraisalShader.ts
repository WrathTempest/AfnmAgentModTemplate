export const APPRAISAL_CHARGE_MS = 1500;
export const APPRAISAL_REVEAL_MS = 850;
export const APPRAISAL_HOLD_MS = 1100;
export const APPRAISAL_FADE_MS = 450;
export const APPRAISAL_VISIBLE_LIMIT = 32;

export const appraisalDelay = (index: number, count: number): number =>
  count <= 1 ? 0 : (index / (count - 1)) * Math.min(1200, (count - 1) * 160);

export const appraisalRevealEnd = (count: number): number =>
  APPRAISAL_CHARGE_MS + appraisalDelay(count - 1, count) + APPRAISAL_REVEAL_MS;

export const appraisalVertexShader = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform vec4 u_cells[32];
out vec2 v_uv;
flat out int v_index;
const vec2 QUAD[6] = vec2[6](
  vec2(0,0), vec2(1,0), vec2(0,1),
  vec2(1,0), vec2(1,1), vec2(0,1)
);
void main() {
  v_index = gl_InstanceID;
  v_uv = QUAD[gl_VertexID];
  vec4 cell = u_cells[v_index];
  vec2 pixel = cell.xy + (v_uv - .5) * cell.z;
  vec2 clip = pixel / u_resolution * 2. - 1.;
  gl_Position = vec4(clip.x, -clip.y, 0., 1.);
}`;

export const appraisalFragmentShader = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray u_icons;
uniform vec4 u_cells[32];
uniform vec3 u_schools[32];
uniform vec3 u_rarities[32];
uniform float u_time;
uniform float u_end;
uniform int u_pass;
in vec2 v_uv;
flat in int v_index;
out vec4 fragColor;
const float PI = 3.14159265;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float ring(float r, float radius, float thickness) {
  return 1. - smoothstep(thickness, thickness + .004, abs(r-radius));
}

void main() {
  float t = u_time - u_cells[v_index].w;
  float charge = smoothstep(0., 1.5, t);
  float reveal = clamp((t - 1.5) / .85, 0., 1.);
  float release = max(t - 1.5, 0.);
  float enter = smoothstep(0., .35, t);
  float fade = 1. - smoothstep(u_end, u_end + .45, u_time);
  vec2 p = v_uv * 2. - 1.;
  float r = length(p);
  float angle = atan(p.y,p.x);
  vec3 school = u_schools[v_index];
  vec3 colour = mix(school, u_rarities[v_index], smoothstep(0., .6, reveal));

  if (u_pass == 0) {
    // A drawn formation tightens around the relic as its reservoirs fill.
    float tighten = mix(.79,.60,charge);
    float rotation = t * (.3 + charge * .8);
    float outer = ring(r,tighten,.003);
    float inner = ring(r,tighten-.055,.002);
    float ticks = pow(max(0.,cos((angle+rotation)*24.)),22.);
    float marks = ticks * (1.-smoothstep(.018,.023,abs(r-tighten+.027)));
    float brokenRing = ring(r,.47,.004) * smoothstep(-.25,.25,sin(angle*6.-rotation*3.));
    float hexRadius = .53 / cos(mod(angle-rotation+PI/6.,PI/3.)-PI/6.);
    float hexagon = ring(r,hexRadius,.002);
    float lattice = (outer + inner*.6 + marks + brokenRing + hexagon*.5)
      * (.35 + charge*.9) * (1.-smoothstep(0.,.7,reveal));

    // Six inward spirals deliver qi, then become outward streaks at release.
    float spiral = pow(max(0.,cos(angle*6.+r*16.-t*5.)),28.);
    float streams = spiral * smoothstep(.25,.55,r) * (1.-smoothstep(.7,1.,r));
    streams *= charge * (1.-smoothstep(0.,.35,reveal));
    float halo = exp(-r*r*6.) * (.12 + charge*.22);
    float wave = ring(r, .12 + release*.95, .012) * exp(-release*2.5) * step(1.5,t);
    float glowWave = exp(-abs(r-(.12+release*.95))*38.) * exp(-release*3.) * step(1.5,t);
    float rays = pow(max(0.,sin(angle*11.+.3)),18.) * exp(-r*2.8)
      * exp(-release*3.7) * step(1.5,t);
    float core = exp(-r*r*55.) * exp(-release*6.) * step(1.5,t);

    float sparks = 0.;
    for (int i=0;i<18;i++) {
      float seed = float(i) + float(v_index)*3.17;
      float a = seed*2.39996 + t*.2;
      float speed = .35 + hash(vec2(seed,3.))*.5;
      float radius = t < 1.5 ? mix(.90,.25,fract(t*.65+seed*.137)) : .2+release*speed;
      vec2 direction = vec2(cos(a),sin(a));
      vec2 d = p-direction*radius;
      float along = dot(d,direction);
      float across = dot(d,vec2(-direction.y,direction.x));
      sparks += exp(-abs(along)*90.-abs(across)*330.);
    }
    sparks *= mix(charge,exp(-release*2.),step(1.5,t));
    vec3 light = colour*(lattice + streams*.65 + halo + wave*1.3 + glowWave*.7 + sparks*2.);
    light += mix(colour,vec3(1.,.94,.76),.7)*(rays*.8+core*.7);
    light *= enter * fade * (1.-smoothstep(.9,1.,r));
    fragColor = vec4(light,clamp(max(light.r,max(light.g,light.b)),0.,.95));
    return;
  }

  // Sample the actual item silhouette, so the unveiling travels through the
  // artwork rather than replacing it with a rectangular flash.
  float scale = .40 * (1. + sin(reveal*PI)*.10);
  vec2 uv = p/(scale*2.)+.5;
  if (any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) discard;
  vec4 relic = texture(u_icons,vec3(uv,float(v_index*2)));
  vec4 result = texture(u_icons,vec3(uv,float(v_index*2+1)));
  float pattern = noise(uv*9.)*.65 + noise(uv*23.)*.20 + length(uv-.5)*.35;
  float threshold = mix(-.15,1.35,reveal);
  float consumed = 1.-smoothstep(threshold-.04,threshold+.04,pattern);
  float edge = (1.-smoothstep(.012,.075,abs(pattern-threshold))) * step(.001,reveal)
    * (1.-step(.999,reveal));
  float oldAlpha = relic.a*(1.-consumed);
  float newAlpha = result.a*smoothstep(.12,.75,reveal);
  vec3 oldRgb = relic.rgb*(.72+charge*.28) + school*charge*.12;
  vec3 rgb = result.rgb*newAlpha*(1.-oldAlpha) + oldRgb*oldAlpha;
  rgb += mix(school,vec3(1.,.94,.72),.65)*edge*relic.a*1.6;
  float alpha = oldAlpha + newAlpha*(1.-oldAlpha);
  fragColor = vec4(rgb*enter*fade,alpha*enter*fade);
}`;
