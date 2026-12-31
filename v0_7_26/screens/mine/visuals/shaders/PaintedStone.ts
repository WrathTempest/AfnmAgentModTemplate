import { paintedAtlasGLSL } from './PaintedAtlas';

/** Shared real-depth pattern sampling for the quiet stone substrate and native detail. */
export const paintedStoneSamplingGLSL = String.raw`
uniform sampler2D uDepths;
uniform sampler2D uRockGrain;
uniform sampler2D uAtlas;
uniform float uDepthCount;
uniform float uRockReady;
uniform float uAtlasEnabled;
float shash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float snoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(shash(i),shash(i+vec2(1.,0.)),f.x),mix(shash(i+vec2(0.,1.)),shash(i+vec2(1.,1.)),f.x),f.y);}
${paintedAtlasGLSL}
vec2 mirrorUv(vec2 uv){return 1.-abs(fract(uv*.5)*2.-1.);}
vec3 depth(float row){float index=clamp(row,0.,uDepthCount-1.);return texture2D(uDepths,vec2(.5,1.-(index+.5)/uDepthCount)).rgb;}
vec2 stoneStretch(vec3 info){
 float theme=floor(info.r*4.+.5);vec2 stretch=vec2(1.);
 if(theme>.5)stretch=vec2(1.06,.96);
 if(theme>1.5)stretch=vec2(1.15,1.08);
 if(theme>2.5)stretch=vec2(.97,.91);
 if(theme>3.5)stretch=vec2(1.02,1.);
 return stretch*(1.+info.g*.04);
}
float stoneRoughness(vec3 info){
 float theme=floor(info.r*4.+.5),roughness=1.;
 if(theme>.5)roughness=.85;
 if(theme>1.5)roughness=.68;
 if(theme>2.5)roughness=.30;
 if(theme>3.5)roughness=.60;
 return roughness;
}
vec3 stoneSample(vec2 world,vec3 info){
 float theme=floor(info.r*4.+.5);
 // Slow world-space distortion breaks exact repeats while retaining one clear
 // painted composition. Overlaying offset paintings ghosts the large structures.
 vec2 warp=vec2(snoise(world/3200.+vec2(7.1,3.8)),snoise(world/2900.+vec2(13.2,8.4)))-.5;
 vec2 coordinate=((world+warp*vec2(420.,300.))*stoneStretch(info)+vec2(theme*137.,theme*71.))/1040.;
 if(uAtlasEnabled>.5)return wrappedPainting(coordinate,theme)*.43;

 if(uRockReady>.5)return texture2D(uRockGrain,mirrorUv(world/310.)).rgb;
 return vec3(.145);
}
void stoneDepthBlend(vec2 world,out vec3 a,out vec3 b,out float blend){
 float boundary=floor((world.y+337.5)/675.);
 float offset=(snoise(vec2(world.x/330.,boundary*1.73))-.5)*80.;
 blend=smoothstep(boundary*675.-120.+offset,boundary*675.+120.+offset,world.y);
 a=depth(boundary-1.);b=depth(boundary);
}
vec3 stoneBlendedSample(vec2 world,vec3 a,vec3 b,float blend){
 if(blend<.001)return stoneSample(world,a);
 if(blend>.999)return stoneSample(world,b);
 return mix(stoneSample(world,a),stoneSample(world,b),blend);
}
`;
