/** The sound's main bass impact is at 4.2s. Reveal follows the body pulse. */
export const BREAKTHROUGH_BOOM_MS = 4200;
export const BREAKTHROUGH_DURATION_MS = 4450;
export const BREAKTHROUGH_DISSOLVE_MS = 1400;
export const BOTTLENECK_SPEED = 4 / 3;
export const BOTTLENECK_DURATION_MS = BREAKTHROUGH_DURATION_MS / BOTTLENECK_SPEED;
export const BOTTLENECK_DISSOLVE_MS = BREAKTHROUGH_DISSOLVE_MS / BOTTLENECK_SPEED;
export const BREAKTHROUGH_STRIKES = [2.05, 2.55, 2.95, 3.4, 3.8];
export const BREAKTHROUGH_SHAKE = Object.fromEntries([
  ...Array.from({ length: 43 }, (_, index) => [
    `${((index * 100) / BREAKTHROUGH_DURATION_MS) * 100}%`,
    { transform: `translate3d(${index * 0.05 * (index % 2 ? -1 : 1)}px,0,0) scale(1)` },
  ]),
  [
    `${(BREAKTHROUGH_BOOM_MS / BREAKTHROUGH_DURATION_MS) * 100}%`,
    { transform: 'translate3d(0,0,0) scale(1)' },
  ],
  [
    `${((BREAKTHROUGH_BOOM_MS + 65) / BREAKTHROUGH_DURATION_MS) * 100}%`,
    { transform: 'translate3d(0,0,0) scale(1.045)' },
  ],
  [
    `${((BREAKTHROUGH_BOOM_MS + 155) / BREAKTHROUGH_DURATION_MS) * 100}%`,
    { transform: 'translate3d(0,0,0) scale(.99)' },
  ],
  ['100%', { transform: 'translate3d(0,0,0) scale(1)' }],
]);

export const BREAKTHROUGH_VERTEX_SHADER = `#version 300 es
in vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

/** Original gathering, lightning and gold fill, with procedural light/material. */
export const BREAKTHROUGH_FRAGMENT_SHADER = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_major;
uniform float u_dissolve;
uniform float u_seed;
uniform sampler2D u_mask;

// Keep hashing in a small numeric range. Large sine arguments produced
// discontinuities between neighbouring noise cells on some GPU drivers.
float hash2(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*0.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float hash(float p) { return hash2(vec2(p,p+17.0)); }
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),
             mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p) {
  float n=noise(p)*0.5;
  p=mat2(1.6,1.2,-1.2,1.6)*p;
  n+=noise(p)*0.25;
  p=mat2(1.6,1.2,-1.2,1.6)*p;
  return n+noise(p)*0.125;
}
float jagged(float p,float seed) {
  return mix(hash(floor(p)+seed),hash(floor(p)+1.0+seed),fract(p))-0.5;
}
vec3 filament(float d,float width) {
  width=max(width,fwidth(d)*0.7);
  float core=exp(-pow(d/width,2.0));
  float sheath=exp(-d/(width*3.0));
  float halo=exp(-d/(width*11.0));
  return vec3(0.86,0.97,1.0)*core*2.0
    +vec3(0.15,0.65,1.0)*sheath*0.8
    +vec3(0.03,0.20,0.8)*halo*0.25;
}
float boltOffset(float v,float seed) {
  return sin(clamp(v,0.0,1.0)*3.14159265) *
    (jagged(v*10.0,seed)*0.15+jagged(v*27.0,seed+43.0)*0.05);
}
vec3 bolt(vec2 p,float start,float seed) {
  float age=u_time-start;
  if(age<0.0 || age>0.65) return vec3(0);
  float energy=smoothstep(0.0,0.025,age)*exp(-age*8.0);
  energy+=0.35*exp(-pow((age-0.16)/0.045,2.0));
  seed+=u_seed;
  float angle=hash(seed+71.0)*6.2831853;
  vec2 axis=vec2(cos(angle),sin(angle));
  vec2 q=vec2(dot(p,vec2(-axis.y,axis.x)),dot(p,axis));
  // The channel travels from the perimeter to its endpoint at the core.
  // Only the positive half-axis is drawn, so it never cuts across the body.
  float reach=0.58+hash(seed+11.0)*0.12;
  float v=q.y/reach;
  float head=1.0-smoothstep(0.0,0.035,age);
  float gate=step(head,v)*step(v,1.0);
  float width=max(0.0012,0.65/min(u_resolution.x,u_resolution.y));
  // Measure distance to the finite channel instead of slicing it with a
  // half-plane. This rounds the moving tip and lets its corona wrap around it.
  float channelV=clamp(v,head,1.0);
  vec2 channelDistance=vec2(q.x-boltOffset(channelV,seed),(v-channelV)*reach);
  vec3 light=filament(length(channelDistance),width);
  float tipDistance=length(q-vec2(boltOffset(head,seed),head*reach));
  float tipSize=max(width*3.0,0.006);
  light+=vec3(0.90,0.98,1.0)*exp(-pow(tipDistance/tipSize,2.0))*1.2;
  light+=vec3(0.20,0.65,1.0)*exp(-pow(tipDistance/(tipSize*3.5),2.0))*0.55;
  for(int i=0;i<3;i++) {
    float id=float(i);
    float root=0.20+id*0.22;
    float local=(v-root)/0.22;
    float branch=boltOffset(root,seed)+(mod(id,2.0)*2.0-1.0)*local*0.16
      +boltOffset(clamp(local,0.0,1.0),seed+id*17.0)*0.45;
    float taper=(1.0-clamp(local,0.0,1.0))*step(0.0,local)*step(local,1.0);
    light+=filament(abs(q.x-branch),width*0.7)*taper*gate*0.65;
  }
  return light*energy;
}
float impactPulse(float r,float start) {
  float age=u_time-start-0.035;
  if(age<0.0 || age>1.0) return 0.0;
  float wave=exp(-pow((r-age*0.70)/0.022,2.0));
  return wave*exp(-age*2.4)*smoothstep(0.0,0.025,age);
}
void main() {
  vec2 uv=gl_FragCoord.xy/u_resolution;
  float body=texture(u_mask,uv).a;
  if(body<=0.0) { fragColor=vec4(0); return; }
  vec2 p=uv-vec2(0.5,0.47);
  float t=u_time;
  float build=smoothstep(1.0,4.0,t);
  vec3 gold=vec3(1.0,0.72,0.16);
  vec3 ivory=vec3(1.0,0.95,0.72);
  float r=length(p);
  float impacts=0.0;
  ${BREAKTHROUGH_STRIKES.map((start) => `impacts+=impactPulse(r,${start.toFixed(2)});`).join('\n  ')}
  impacts*=u_major;
  float boomAge=t-${(BREAKTHROUGH_BOOM_MS / 1000).toFixed(2)};
  float boom=boomAge<0.0 ? 0.0 : smoothstep(0.0,0.02,boomAge)*exp(-boomAge*11.0);
  float boomWave=impactPulse(r,${(BREAKTHROUGH_BOOM_MS / 1000 - 0.035).toFixed(3)});

  // The original gold fill becomes completely opaque, then stays covered
  // until cultivation applies the new state and releases the dissolve.
  // Low-amplitude moving highlights give the fill depth without changing
  // the original silhouette or replacing it with a new visual motif.
  vec2 warp=vec2(0);
  float material=0.4;
  if(u_major>0.5) {
    float angle=atan(p.y,p.x);
    float spin=angle-t*(0.40+exp(-r*7.0)*0.85)+r*3.0;
    vec2 flow=vec2(cos(spin),sin(spin))*(r+impacts*0.007+boomWave*0.012);
    warp=vec2(fbm(flow*4.0+vec2(2.0,t*0.06)),fbm(flow*4.5+vec2(t*0.05,7.0)));
    material=fbm(flow*vec2(6.0,8.0)+warp*0.7);
  }
  float centre=exp(-dot(p,p)*7.0);
  float sheen=smoothstep(0.35,0.65,material);
  vec3 surface=mix(vec3(0.63,0.33,0.045),vec3(1.0,0.82,0.30),
                   clamp(centre*0.6+material*0.7,0.0,1.0));
  surface+=ivory*sheen*0.12*build;
  surface+=ivory*(impacts*0.28+boomWave*0.35+boom*0.18);
  surface+=ivory*exp(-r*30.0)*(impacts*0.5+boom*1.3);
  vec3 light=surface*build;
  float opacity=build;

  // Fine inward-moving lights preserve the original gathering motion.
  vec3 motes=vec3(0);
  for(int i=0;i<40;i++) {
    float id=float(i);
    float phase=fract(t*(0.8+hash(id+5.0)*0.8)+hash(id+17.0));
    float angle=id*2.39996;
    vec2 direction=vec2(cos(angle),sin(angle));
    vec2 position=direction*mix(0.65,0.015,phase);
    vec2 d=p-position;
    float along=dot(d,direction), across=dot(d,vec2(-direction.y,direction.x));
    float spark=exp(-pow(across/0.0017,2.0)-pow(along/0.009,2.0));
    motes+=ivory*spark*sin(phase*3.14159265)*0.8;
  }
  light+=motes*(1.0-build*0.7)*smoothstep(0.0,0.3,t);

  vec3 lightning=vec3(0);
  ${BREAKTHROUGH_STRIKES.map((start, index) => `lightning+=bolt(p,${start.toFixed(2)},${(13 + index * 19).toFixed(1)});`).join('\n  ')}
  lightning*=u_major;
  light+=lightning;
  opacity=max(opacity,clamp(max(light.r,max(light.g,light.b)),0.0,1.0));
  // Lifeform-style organic frontier opens at the centre after the state swap.
  float progress=smoothstep(0.0,1.0,u_dissolve);
  float radius=mix(-0.025,0.78,progress);
  float dissolveNoise=fbm(uv*9.0+warp*1.5+vec2(t*0.08,-t*0.12));
  float frontier=length(p)-radius+(dissolveNoise-0.44)*0.09;
  float remaining=smoothstep(-0.015,0.015,frontier);
  float edge=exp(-pow(frontier/0.012,2.0));
  edge*=smoothstep(0.0,0.06,u_dissolve)*(1.0-smoothstep(0.88,1.0,u_dissolve));
  light=light*remaining+ivory*edge*0.9;
  opacity=max(opacity*remaining,edge);
  // Premultiplied colour and opacity are both clipped to the body.
  fragColor=vec4(min(light,vec3(1.0)),opacity)*body*mix(0.9,1.0,u_major);
}
`;
