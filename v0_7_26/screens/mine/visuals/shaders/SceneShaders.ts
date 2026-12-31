import type { MineTheme } from '../VisualTypes';
import { paintedStoneSamplingGLSL } from './PaintedStone';
const vertex =
  'attribute vec2 aPosition;varying vec2 vUv;void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}';
const precision = String.raw`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
`;
// Smooth the small, cached field once per bake. The lighting pass still takes
// one material sample per screen pixel, including while the cursor moves.
const materialFilterFragment =
  precision +
  String.raw`
uniform sampler2D uRawMaterial;
uniform vec2 uTexel;
void main(){
 vec2 offset=uTexel*.5;
 gl_FragColor=(texture2D(uRawMaterial,vUv+offset)+
               texture2D(uRawMaterial,vUv-offset)+
               texture2D(uRawMaterial,vUv+vec2(offset.x,-offset.y))+
               texture2D(uRawMaterial,vUv+vec2(-offset.x,offset.y)))*.25;
}
`;
const yinyingMaterialFragment =
  precision +
  String.raw`
uniform sampler2D uGrain;
uniform vec2 uOrigin;
uniform vec2 uWorldSize;
uniform vec2 uSize;
uniform float uStep;
uniform float uTime;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){
 mat2 turn=mat2(.8,-.6,.6,.8);
 float v=noise(p)*.58;p=turn*p*2.07+7.3;
 v+=noise(p)*.28;p=turn*p*2.03+3.1;return v+noise(p)*.14;
}
float body(vec2 world){
 vec2 p=world/255.;
 p+=vec2(.008,-.006)*uTime;
 p+=vec2(sin(p.y*.57+uTime*.043),cos(p.x*.49-uTime*.037))*.21;
 vec2 warp=vec2(fbm(p*.61+vec2(3.1,8.7)),fbm(p*.61+vec2(17.8,2.3)));
 vec2 flow=p+(warp-.5)*2.7;flow.y*=.67;
 vec2 wrinkles=vec2(fbm(flow*1.36+vec2(8.3,1.7)),fbm(flow*1.36+vec2(2.9,12.8)));
 vec2 folded=flow+(wrinkles-.5)*2.;
 float broad=fbm(folded*1.1);
 float fineFold=fbm(folded*vec2(3.7,1.6)+warp*2.1);
 return clamp(broad*.82+fineFold*.18,0.,1.);
}
float grain(vec2 world){
 vec2 uv=fract(world/640.);
 float a=dot(texture2D(uGrain,uv).rgb,vec3(.2126,.7152,.0722));
 float b=dot(texture2D(uGrain,fract(uv+vec2(.002,.001))).rgb,vec3(.2126,.7152,.0722));
 float c=dot(texture2D(uGrain,fract(uv-vec2(.001,.002))).rgb,vec3(.2126,.7152,.0722));
 return (a*.5+(b+c)*.25-.5)*.12;
}
float largeMass(vec2 world){
 // A second, much larger scale carries the structure across several node groups.
 vec2 p=world/vec2(640.,1150.);
 vec2 warp=vec2(noise(p*.7+vec2(5.1,9.3)),noise(p*.7+vec2(11.2,3.7)));
 return fbm(p+warp*1.8+vec2(.0015,-.003)*uTime);
}
void main(){
 // Global cell indices preserve both sample centers and derivative-quad parity on re-bake.
 vec2 world=(uOrigin+vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y))*uStep;
 float height=body(world);
 vec2 slope;
#ifdef USE_DERIVATIVES
 slope=vec2(dFdx(height),-dFdy(height))/uStep;
#else
 vec2 stepWorld=vec2(uStep);
 slope=vec2((body(world+vec2(stepWorld.x,0.))-height)/stepWorld.x,
            (body(world+vec2(0.,stepWorld.y))-height)/stepWorld.y);
#endif
 vec3 normal=normalize(vec3(-slope*27.5,1.));
 gl_FragColor=vec4(height+grain(world)*.18,normal.xy*.5+.5,largeMass(world));
}
`;
const yinyingLightingFragment =
  precision +
  String.raw`
uniform sampler2D uArtwork;
uniform float uArtworkEnabled;
uniform sampler2D uMaterial;
uniform sampler2D uMask;
uniform sampler2D uEmission;
uniform float uStoneEnabled;
uniform float uShadowsEnabled;
uniform vec2 uResolution;
uniform vec2 uView;
uniform float uScale;
uniform vec2 uMaterialOrigin;
uniform vec2 uMaterialWorldSize;
uniform float uMaterialStep;
uniform vec2 uMaskOrigin;
uniform vec2 uMaskWorldSize;
uniform float uMaskMode;
uniform float uPressureTime;
uniform vec2 uEmissionOrigin;
uniform vec2 uEmissionWorldSize;
uniform float uEmissionEnabled;
uniform float uDebug;
uniform vec3 uPointer;
uniform int uCount;
uniform vec4 uGeo[12];
uniform vec3 uColor[12];
${paintedStoneSamplingGLSL}
vec3 light(vec3 normal,vec2 pixel,vec2 location,float radius,float power,vec3 tint,float elevation,float height){
 vec2 delta=(location-pixel)/max(radius,1.);
 float reach=exp(-dot(delta,delta)*2.35)*smoothstep(.13,.47,height);
 vec3 direction=normalize(vec3(delta,elevation/max(radius,1.)));
 float diffuse=max(dot(normal,direction),0.);
 return tint*power*reach*(.30+diffuse*.78)*(.75+.25*normal.z);
}
void main(){
 vec2 pixel=vec2(vUv.x,1.-vUv.y)*uResolution;
 vec2 world=uView+pixel/max(uScale,.04);
 vec2 materialUv=(world/uMaterialStep-uMaterialOrigin)/uMaterialWorldSize;
 vec4 material=texture2D(uMaterial,vec2(materialUv.x,1.-materialUv.y));
 float height=material.r;
 vec2 xy=material.gb*2.-1.;
 vec3 normal=vec3(xy,sqrt(max(.001,1.-dot(xy,xy))));
 float ridge=smoothstep(.22,.82,height);
 vec3 pigment=mix(vec3(.027,.022,.043),vec3(.34,.315,.39),pow(ridge,1.12));
 float radius=clamp(min(uResolution.x,uResolution.y)*.47,220.,350.);
 vec3 illumination=light(normal,pixel,uPointer.xy,radius,uPointer.z*2.2,vec3(1.,.80,.59),91.,height);
 vec3 sourceIrradiance=vec3(0.);
 if(uEmissionEnabled>.5){
  vec2 emissionUv=(world-uEmissionOrigin)/uEmissionWorldSize;
  float inside=step(0.,emissionUv.x)*step(0.,emissionUv.y)*step(emissionUv.x,1.)*step(emissionUv.y,1.);
  vec3 irradiance=texture2D(uEmission,vec2(emissionUv.x,1.-emissionUv.y)).rgb*inside;
  sourceIrradiance=irradiance;
  illumination+=irradiance*1.8*(.35+.65*normal.z);
 }else{
  for(int i=0;i<12;i++)if(i<uCount){
   vec4 point=uGeo[i];
   illumination+=light(normal,pixel,point.xy,point.z,point.w*3.1,uColor[i],max(38.,point.z*.32),height);
  }
 }
 float gate=1.,ambient=.006;
 if(uMaskMode>.5){
  // Advect the cached boundary in world space. The mask itself stays static,
  // so pressure moves smoothly without re-rasterising nodes on every frame.
  vec2 drift=uMaskMode>1.5?vec2(sin(world.y/112.-uPressureTime*.47),cos(world.x/137.+uPressureTime*.39))*7.:vec2(0.);
  vec2 maskUv=(world+drift-uMaskOrigin)/uMaskWorldSize;
  float inside=step(0.,maskUv.x)*step(0.,maskUv.y)*step(maskUv.x,1.)*step(maskUv.y,1.);
  float mask=texture2D(uMask,vec2(maskUv.x,1.-maskUv.y)).r*inside;
  if(uMaskMode>1.5){
   float front=.5+.5*sin(world.x/105.+world.y/155.-uPressureTime*.85+sin(world.y/90.+uPressureTime*.23)*1.1);
   float edge=4.*mask*(1.-mask);
   // Travelling fronts continuously encroach on the feather, leaving the
   // protected centre stable instead of making every clearing pulse together.
   mask=clamp(mask-edge*(.035+front*.055),0.,1.);
  }
  // Pressure attenuates the material gradually instead of cutting out corridors.
  // A small remnant keeps broad folds connected through the graph clearings.
  gate=uMaskMode<1.5?mask:1.-mask*.94;
  ambient=uMaskMode<1.5?.20:.36;
 }
 // Large masses come from the existing continuous field, never from the mask.
 // Let deep troughs disappear so the remaining ridges read as one large structure.
 float mass=smoothstep(.30,.64,material.a);
 vec3 color=pigment*(vec3(ambient*(.25+mass*.75))+illumination*.78)*gate;
 if(uStoneEnabled>.5){
  // The removed flat metadata texture stored .5 in RGBA8 as 128/255.
  vec3 stoneNormal=vec3(0.,0.,1.);
  vec3 structure=vec3(256./255.);
  vec3 stoneAlbedo=vec3(.145)*structure;
  if(uAtlasEnabled>.5||uRockReady>.5){
   vec3 a,b;float blend;stoneDepthBlend(world,a,b,blend);
   vec3 centerRgb=stoneBlendedSample(world,a,b,blend);
   float center=dot(centerRgb,vec3(.2126,.7152,.0722));
   float right=dot(stoneBlendedSample(world+vec2(2.5,0.),a,b,blend),vec3(.2126,.7152,.0722));
   float down=dot(stoneBlendedSample(world+vec2(0.,2.5),a,b,blend),vec3(.2126,.7152,.0722));
   stoneAlbedo=centerRgb*structure;
   float roughness=mix(stoneRoughness(a),stoneRoughness(b),blend);
   stoneNormal=normalize(stoneNormal+vec3((center-right)*.20,(center-down)*.20,0.)*roughness);
  }
  vec3 stoneLight=light(stoneNormal,pixel,uPointer.xy,radius,uPointer.z*1.45,vec3(1.,.80,.59),91.,.6);
  stoneLight+=sourceIrradiance*1.65*(.35+.65*stoneNormal.z);
  float coverage=clamp(gate*(.38+mass*.60+ridge*.14)*1.35*uShadowsEnabled,0.,.96);
  vec3 stoneColor=stoneAlbedo*(vec3(.30)+stoneLight*.62);
  // Retain the native stone grain under dense fog instead of exposing a flat
  // patch of the enlarged material cache when the cursor lights it.
  color=stoneColor*(1.-coverage*.80)+color*coverage*.43;
 }
 if(uArtworkEnabled>.5){
  vec4 art=texture2D(uArtwork,vUv);
  vec3 artLight=light(vec3(0.,0.,1.),pixel,uPointer.xy,radius,uPointer.z*1.45,vec3(1.,.80,.59),91.,.6);
  artLight+=sourceIrradiance*1.65;
  color=mix(color,art.rgb*(vec3(1.)+artLight*(.62/.30)),art.a);
 }
 if (uDebug>.5) color=pigment*(.72+normal.z*.28);
 gl_FragColor=vec4(color,1.);
}
`;

const yumaiMaterialFragment =
  precision +
  String.raw`
uniform sampler2D uGrain;
uniform vec2 uOrigin;
uniform vec2 uWorldSize;
uniform vec2 uSize;
uniform float uStep;
uniform float uTime;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){
 mat2 turn=mat2(.8,-.6,.6,.8);
 float v=noise(p)*.58;p=turn*p*2.07+7.3;
 v+=noise(p)*.28;p=turn*p*2.03+3.1;return v+noise(p)*.14;
}
float planarNoise(vec2 p){
 vec2 cell=floor(p),f=fract(p);
 float a=hash(cell),b=hash(cell+vec2(1.,0.)),c=hash(cell+vec2(0.,1.)),d=hash(cell+vec2(1.,1.));
 if(f.x+f.y<1.)return a+(b-a)*f.x+(c-a)*f.y;
 return d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);
}
float body(vec2 world){
 vec2 p=mat2(.91,-.41,.41,.91)*(world/vec2(295.,380.));
 p+=vec2(.008,-.006)*uTime;
 vec2 warp=vec2(noise(p*.61+vec2(3.1,8.7)),noise(p*.67+vec2(17.8,2.3)))-.5;
 vec2 growing=p+warp*.62;
 float planes=planarNoise(growing);
 float facets=planarNoise(growing*2.1+vec2(8.3,1.7));
 float soften=noise(growing*.86+7.2);
 return clamp(planes*.64+facets*.19+soften*.17,0.,1.);
}
float grain(vec2 world){
 vec2 uv=fract(world/640.);
 float a=dot(texture2D(uGrain,uv).rgb,vec3(.2126,.7152,.0722));
 float b=dot(texture2D(uGrain,fract(uv+vec2(.002,.001))).rgb,vec3(.2126,.7152,.0722));
 float c=dot(texture2D(uGrain,fract(uv-vec2(.001,.002))).rgb,vec3(.2126,.7152,.0722));
 return (a*.5+(b+c)*.25-.5)*.12;
}
float largeMass(vec2 world){
 // Faceted growth masses remain continuous without Yinying's round folded smoke.
 vec2 p=mat2(.91,-.41,.41,.91)*(world/vec2(790.,1260.));
 vec2 warp=vec2(noise(p*.7+vec2(5.1,9.3)),noise(p*.7+vec2(11.2,3.7)))-.5;
 return planarNoise(p+warp*.52+vec2(.0015,-.003)*uTime)*.78+noise(p*1.8+4.1)*.22;
}
void main(){
 // Global cell indices preserve both sample centers and derivative-quad parity on re-bake.
 vec2 world=(uOrigin+vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y))*uStep;
 float height=body(world);
 vec2 slope;
#ifdef USE_DERIVATIVES
 slope=vec2(dFdx(height),-dFdy(height))/uStep;
#else
 vec2 stepWorld=vec2(uStep);
 slope=vec2((body(world+vec2(stepWorld.x,0.))-height)/stepWorld.x,
            (body(world+vec2(0.,stepWorld.y))-height)/stepWorld.y);
#endif
 vec3 normal=normalize(vec3(-slope*27.5,1.));
 gl_FragColor=vec4(height+grain(world)*.18,normal.xy*.5+.5,largeMass(world));
}
`;
const yumaiLightingFragment =
  precision +
  String.raw`
uniform sampler2D uArtwork;
uniform float uArtworkEnabled;
uniform sampler2D uMaterial;
uniform sampler2D uMask;
uniform sampler2D uEmission;
uniform float uStoneEnabled;
uniform float uShadowsEnabled;
uniform vec2 uResolution;
uniform vec2 uView;
uniform float uScale;
uniform vec2 uMaterialOrigin;
uniform vec2 uMaterialWorldSize;
uniform float uMaterialStep;
uniform vec2 uMaskOrigin;
uniform vec2 uMaskWorldSize;
uniform float uMaskMode;
uniform float uPressureTime;
uniform vec2 uEmissionOrigin;
uniform vec2 uEmissionWorldSize;
uniform float uEmissionEnabled;
uniform float uDebug;
uniform vec3 uPointer;
uniform int uCount;
uniform vec4 uGeo[12];
uniform vec3 uColor[12];
${paintedStoneSamplingGLSL}
vec3 light(vec3 normal,vec2 pixel,vec2 location,float radius,float power,vec3 tint,float elevation,float height){
 vec2 delta=(location-pixel)/max(radius,1.);
 float reach=exp(-dot(delta,delta)*2.35)*smoothstep(.13,.47,height);
 vec3 direction=normalize(vec3(delta,elevation/max(radius,1.)));
 float diffuse=max(dot(normal,direction),0.);
 return tint*power*reach*(.30+diffuse*.78)*(.75+.25*normal.z);
}
void main(){
 vec2 pixel=vec2(vUv.x,1.-vUv.y)*uResolution;
 vec2 world=uView+pixel/max(uScale,.04);
 vec2 materialUv=(world/uMaterialStep-uMaterialOrigin)/uMaterialWorldSize;
 vec4 material=texture2D(uMaterial,vec2(materialUv.x,1.-materialUv.y));
 float height=material.r;
 vec2 xy=material.gb*2.-1.;
 vec3 normal=vec3(xy,sqrt(max(.001,1.-dot(xy,xy))));
 float ridge=smoothstep(.22,.82,height);
 vec3 pigment=mix(vec3(.019,.034,.030),vec3(.23,.30,.265),pow(ridge,1.12));
 float radius=clamp(min(uResolution.x,uResolution.y)*.47,220.,350.);
 vec3 illumination=light(normal,pixel,uPointer.xy,radius,uPointer.z*2.2,vec3(.88,1.,.92),91.,height);
 vec3 sourceIrradiance=vec3(0.);
 if(uEmissionEnabled>.5){
  vec2 emissionUv=(world-uEmissionOrigin)/uEmissionWorldSize;
  float inside=step(0.,emissionUv.x)*step(0.,emissionUv.y)*step(emissionUv.x,1.)*step(emissionUv.y,1.);
  vec3 irradiance=texture2D(uEmission,vec2(emissionUv.x,1.-emissionUv.y)).rgb*inside;
  sourceIrradiance=irradiance;
  illumination+=irradiance*1.8*(.35+.65*normal.z);
 }else{
  for(int i=0;i<12;i++)if(i<uCount){
   vec4 point=uGeo[i];
   illumination+=light(normal,pixel,point.xy,point.z,point.w*3.1,uColor[i],max(38.,point.z*.32),height);
  }
 }
 float gate=1.,ambient=.006;
 if(uMaskMode>.5){
  // Advect the cached boundary in world space. The mask itself stays static,
  // so pressure moves smoothly without re-rasterising nodes on every frame.
  vec2 drift=uMaskMode>1.5?vec2(sin(world.y/112.-uPressureTime*.47),cos(world.x/137.+uPressureTime*.39))*7.:vec2(0.);
  vec2 maskUv=(world+drift-uMaskOrigin)/uMaskWorldSize;
  float inside=step(0.,maskUv.x)*step(0.,maskUv.y)*step(maskUv.x,1.)*step(maskUv.y,1.);
  float mask=texture2D(uMask,vec2(maskUv.x,1.-maskUv.y)).r*inside;
  if(uMaskMode>1.5){
   float front=.5+.5*sin(world.x/105.+world.y/155.-uPressureTime*.85+sin(world.y/90.+uPressureTime*.23)*1.1);
   float edge=4.*mask*(1.-mask);
   // Travelling fronts continuously encroach on the feather, leaving the
   // protected centre stable instead of making every clearing pulse together.
   mask=clamp(mask-edge*(.035+front*.055),0.,1.);
  }
  // Pressure attenuates the material gradually instead of cutting out corridors.
  // A small remnant keeps broad folds connected through the graph clearings.
  gate=uMaskMode<1.5?mask:1.-mask*.94;
  ambient=uMaskMode<1.5?.20:.36;
 }
 // Large masses come from the existing continuous field, never from the mask.
 // Let deep troughs disappear so the remaining ridges read as one large structure.
 float mass=smoothstep(.30,.64,material.a);
 vec3 color=pigment*(vec3(ambient*(.25+mass*.75))+illumination*.78)*gate;
 // Pearl catches use existing light only. They never raise the ambient green floor.
 float pearl=pow(clamp(1.-normal.z,0.,1.),.45)*min(dot(illumination,vec3(.2126,.7152,.0722)),.8);
 color+=vec3(.42,.59,.49)*pearl*.10*gate;
 if(uStoneEnabled>.5){
  // The removed flat metadata texture stored .5 in RGBA8 as 128/255.
  vec3 stoneNormal=vec3(0.,0.,1.);
  vec3 structure=vec3(256./255.);
  vec3 stoneAlbedo=vec3(.145)*structure;
  if(uAtlasEnabled>.5||uRockReady>.5){
   vec3 a,b;float blend;stoneDepthBlend(world,a,b,blend);
   vec3 centerRgb=stoneBlendedSample(world,a,b,blend);
   float center=dot(centerRgb,vec3(.2126,.7152,.0722));
   float right=dot(stoneBlendedSample(world+vec2(2.5,0.),a,b,blend),vec3(.2126,.7152,.0722));
   float down=dot(stoneBlendedSample(world+vec2(0.,2.5),a,b,blend),vec3(.2126,.7152,.0722));
   stoneAlbedo=centerRgb*structure;
   float roughness=mix(stoneRoughness(a),stoneRoughness(b),blend);
   stoneNormal=normalize(stoneNormal+vec3((center-right)*.20,(center-down)*.20,0.)*roughness);
  }
  vec3 stoneLight=light(stoneNormal,pixel,uPointer.xy,radius,uPointer.z*1.45,vec3(.88,1.,.92),91.,.6);
  stoneLight+=sourceIrradiance*1.65*(.35+.65*stoneNormal.z);
  float coverage=clamp(gate*(.38+mass*.60+ridge*.14)*1.35*uShadowsEnabled,0.,.96);
  vec3 stoneColor=stoneAlbedo*(vec3(.30)+stoneLight*.62);
  // Match Yinying's retained stone detail beneath dense fog.
  color=stoneColor*(1.-coverage*.80)+color*coverage*.43;
 }
 if(uArtworkEnabled>.5){
  vec4 art=texture2D(uArtwork,vUv);
  vec3 artLight=light(vec3(0.,0.,1.),pixel,uPointer.xy,radius,uPointer.z*1.45,vec3(.88,1.,.92),91.,.6);
  artLight+=sourceIrradiance*1.65;
  color=mix(color,art.rgb*(vec3(1.)+artLight*(.62/.30)),art.a);
 }
 if (uDebug>.5) color=pigment*(.72+normal.z*.28);
 gl_FragColor=vec4(color,1.);
}
`;

export function sceneShaders(theme: MineTheme): {
  vertex: string;
  material: string;
  filter: string;
  lighting: string;
} {
  return theme === 'yumai'
    ? {
        vertex,
        material: yumaiMaterialFragment,
        filter: materialFilterFragment,
        lighting: yumaiLightingFragment,
      }
    : {
        vertex,
        material: yinyingMaterialFragment,
        filter: materialFilterFragment,
        lighting: yinyingLightingFragment,
      };
}
