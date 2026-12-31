// Positions are fractions of the square cultivation body. The painted rings
// and the moving lights use the same ellipses, measured in planet radii.
export const planet = { y: 0.493, radius: 0.095 };
export const eclipse = { y: 0.1636, radius: 0.135 };
export const orbits = [
  { angle: 0.36, aspect: 0.34, radius: 1.29, speed: 0.53, phase: 0.62, intensity: 1 },
  { angle: 0.36, aspect: 0.34, radius: 1.35, speed: 0.53, phase: 3.76, intensity: 0.55 },
  { angle: -0.72, aspect: 0.52, radius: 1.23, speed: -0.36, phase: 2.5, intensity: 0.72 },
];

export const globeVertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
  uv = vec2(corner.x, 1. - corner.y);
}`;

export const globeFragment = `#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 uv;
out vec4 fragColor;
uniform sampler2D u_land;
uniform sampler3D u_noise;

const vec3 gold = vec3(1., .66, .22);
const vec3 ice = vec3(.27, .89, 1.);
mat2 spin(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

float grain(vec3 p) {
  return texture(u_noise, p / 64.).r - .5;
}
float turbulence(vec3 p) {
  return grain(p) + .52 * grain(p*2.1) + .28 * grain(p*4.3) +
         .16 * grain(p*8.9) + .1 * grain(p*18.7);
}

vec3 globe(vec3 n) {
  vec2 coast = vec2(turbulence(n*6.), turbulence(n*6.+12.));
  vec4 land = texture(u_land, .5 + n.xy*.54 + .086*coast);
  float rock = turbulence(n*17.);
  float ridge = 1.-abs(rock*2.);
  float ground = smoothstep(.32,.68,land.a);
  float elevation = ground * (.45 + .42*ridge + .36*coast.x);
  vec3 sun = normalize(vec3(-.52,-.85,.25));
  float light = max(0.,dot(n,sun));
  float relief = clamp(dFdy(elevation)+.56*dFdx(elevation),-.22,.24);
  vec3 soil = mix(land.rgb * vec3(.23,.48,.36),land.rgb*1.35,smoothstep(.04,.85,elevation));
  soil = mix(soil, vec3(.95,.97,.88),smoothstep(.78,1.,elevation));
  vec3 water = mix(vec3(.02,.14,.32), vec3(.04,.72,.78),.44+.4*coast.x+.25*rock);
  vec3 color = mix(water,soil,ground) * (.37+.85*light+relief);
  color += gold * .7 * land.a * (1.-land.a)*4.;
  // Bright, fine cloud bands over the terminator.
  vec3 air = n;
  air.xz = spin(.21*sin(n.y*6.)) * air.xz;
  float cloud = turbulence(air*vec3(4.,8.,4.) + coast.x*.72);
  float vapor = smoothstep(.14,.67,cloud+.15*rock);
  color = mix(color,vec3(.82,.94,1.)*(.27+light),.84*vapor);
  color += ice * (.64+light) * pow(1.-n.z,2.4);
  return color;
}

// The eclipse and its graduated circles share an axis with the globe.
vec3 eclipse(vec2 p) {
  float r = length(p);
  float rays = turbulence(vec3(p*14.,0.));
  float corona = exp(-abs(r-.236)*(16.+7.*rays));
  float engraving = exp(-abs(r-.365)*240.)+exp(-abs(r-.432)*180.);
  vec3 glow = gold * (.9*corona+engraving*.88+exp(-r*4.)*.42);
  glow += vec3(1.,.94,.67)*exp(-abs(r-.238)*140.)*2.;
  glow += gold * exp(-length(p-vec2(0,.24))*14.);
  return mix(vec3(.014,.033,.076),glow,smoothstep(.206,.24,r));
}

// Hide the far arc where it passes behind the planet.
vec3 orbit(vec2 p, float angle, float aspect, float radius) {
  vec2 q = spin(angle)*p;
  q.y /= aspect;
  float dist = abs(length(q)-radius);
  float front = smoothstep(-.02,.02, q.y) + step(1.,length(p));
  float line = exp(-dist*32.)*.35+exp(-dist*150.);
  return min(front,1.) * gold*line;
}

void main() {
  // Size the globe and its orbits to fit the narrower torso independently of the eclipse.
  vec2 body = uv * vec2(.56, .72) - vec2(.28, ${planet.y});
  vec2 p = body / ${planet.radius};
  float r = length(p);
  vec2 crown = (body + vec2(0., ${planet.y - eclipse.y})) / ${eclipse.radius};
  float axis = abs(crown.x);
  float beam = exp(-axis*18.)*.45 + exp(-axis*160.)*.85;
  vec3 glow = eclipse(crown);
  glow += gold*beam*smoothstep(.18,.25,crown.y);
  glow += ice*exp(-abs(r-1.)*8.)*.52;
  glow += gold*exp(-length(p+vec2(0,1.))*6.)*1.6;
  if(r<1.) {
    glow = globe(vec3(p,sqrt(1.-r*r)));
  }
  glow += ice*exp(-abs(r-1.)*130.);
  glow += vec3(1.,.85,.46)*exp(-length(p+vec2(0,1.))*12.);
  ${orbits
    .map(
      ({ angle, aspect, radius, intensity }) =>
        `glow += orbit(p, ${angle}, ${aspect}, ${radius}) * ${intensity.toFixed(2)};`,
    )
    .join('\n  ')}
  float alpha = max(step(r,1.),step(length(crown),.24));
  alpha = max(alpha, min(1.,max(glow.r,max(glow.g,glow.b))*1.7));
  fragColor = vec4(glow,alpha)*smoothstep(0.,.09,1.-uv.y);
}`;
