import { acquireGLContext, isWebGLEnabled } from '../../../../../components/contexts/vfx/webglGate';
import type { RiverView } from '../../../../../screens/worldShaping/terrain/water/cloudWater';
import {
  type RiverTexture,
  textureFields,
} from '../../../../../screens/worldShaping/terrain/water/textures';
import * as T from 'three';
import { loadRiverArt } from '../../../../../screens/worldShaping/terrain/water/riverArt';
import bounds from '../../../../../assets/worldShaping/terrain/water/land-bounds.json';
import { scenePitch } from '../../../../../util/worldSceneSite';

// Stations on the surveyed channels. A few outcrops break the surface in
// pairs, leaving the intervening lengths of river open.
const outcrops = {
  2: [[0.69, -0.13, 0.07, 4]],
  3: [
    [0.45, 0.15, 0.08, 0],
    [0.463, -0.18, 0.048, 3],
  ],
  6: [
    [0.255, -0.22, 0.086, 2],
    [0.266, 0.2, 0.046, 1],
    [0.6, 0.13, 0.08, 0],
    [0.613, -0.26, 0.043, 5],
    [0.86, 0.18, 0.068, 4],
  ],
  8: [
    [0.57, -0.14, 0.099, 4],
    [0.58, 0.3, 0.051, 3],
  ],
  11: [[0.44, 0.19, 0.083, 3]],
};

const vertexShader = `
  uniform vec2 centre,extent;
  attribute vec3 channel;

  varying vec3 water;
  varying vec2 world;
  void main(){
    water=channel;world=position.xy;
    gl_Position=vec4((world-centre)/extent*vec2(1.,-1.),0.,1.);
  }`;

const fragmentShader = `
  uniform sampler2D lakeMask,planes,networkInk,bendInk,inletInk,stones,waterlines,thread,bendThread,paper,shore,pigment,velocity;
  uniform vec4 networkRect,bendRect,inletRect;
  uniform vec4 mapRect;
  #ifdef SURVEYED_PASS
  uniform sampler2D paintCoordinates;
  uniform vec4 originalRect;
  uniform vec2 basinOffset;
  #endif
  uniform vec4 obstacles[5],sprites[5];
  uniform float seconds;
  varying vec3 water;
  varying vec2 world;

  float band(float d,float w){return 1.-smoothstep(w,w+max(.001,fwidth(d)),abs(d));}
  vec4 plate(sampler2D ink,vec2 xy,vec4 rect){
    vec2 uv=(xy-rect.xy)/rect.zw;
    return texture2D(ink,vec2(uv.x,1.-uv.y));
  }
  float coverage(vec2 xy,vec4 rect){
    vec2 edges=min(xy-rect.xy,rect.xy+rect.zw-xy);
    return smoothstep(.06,.86,min(edges.x,edges.y));
  }
  vec4 artwork(vec2 xy){
    vec4 outInk=plate(networkInk,xy,networkRect);
    float bend=coverage(xy,bendRect),inlet=coverage(xy,inletRect);
    if(bend>0.)outInk=mix(outInk,plate(bendInk,xy,bendRect),bend);
    if(inlet>0.)outInk=mix(outInk,plate(inletInk,xy,inletRect),inlet);
    return outInk;
  }
  vec2 speed(vec2 xy){
    vec2 st=(xy-mapRect.xy)/mapRect.zw;
    return (texture2D(velocity,vec2(st.x,1.-st.y)).rg*255.-128.)/126.*vec2(1.,.655);
  }
  // Sample several neighbouring brush impressions along the local streamline.
  // Both samples in the crossfade travel downstream. Only the invisible sample resets.
  float surfaceWash(vec2 pos,vec2 axis){
    vec2 uv=pos*vec2(.86,1.31);
    vec2 stepUV=axis*vec2(.18,.27);
    return .40*texture2D(pigment,uv).r+.30*texture2D(pigment,uv-stepUV).r
      +.30*texture2D(pigment,uv+stepUV).r;
  }
  vec2 sampleSeed(vec2 cell){
    vec3 h=fract(cell.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.xx+h.yz)*h.zy);
  }
  float brokenLight(vec2 xy,float t){
    // One reflection can straddle its placement cell as it travels around a bend.
    float light=0.;
    const float cellSize=.79;
    float aa=.65*max(fwidth(xy.x),fwidth(xy.y));
    vec2 grid=floor(xy/cellSize);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 cell=grid+vec2(float(i),float(j));
      vec2 seed=sampleSeed(cell+vec2(53.,91.));
      vec2 anchor=(cell+.13+.74*seed)*cellSize;
      vec2 drift=speed(anchor);
      float river=smoothstep(.070,.29,length(drift/vec2(1.,.655)));
      float cycle=fract(t*(.062+.019*seed.x)+seed.y);
      vec2 middle=anchor+(cycle-.5)*drift*1.2;
      vec2 axis=normalize(mix(vec2(1.,.03*(seed.x-.5)),speed(middle),river)+vec2(.0001,0.));
      vec2 centre=anchor+(cycle-.5)*mix(vec2(.095,.009),speed(middle)*2.25,river);
      vec2 q=xy-centre;
      float along=dot(q,axis), side=dot(q,vec2(-axis.y,axis.x));
      float span=mix(.10,.24,seed.x)*mix(.65,1.,river);
      float u=along/span;
      float taper=max(0.,1.-u*u);
      float arc=(.014+.014*seed.y)*taper*mix(.32,1.,river);
      float width=.001+.006*taper;
      float line=(1.-smoothstep(width,width+aa,abs(side-arc)))*taper;
      float twin=(1.-smoothstep(.003,.003+aa,abs(side-arc-.024)))*max(0.,1.-abs(u+.36)*2.6);
      float exposure=sin(cycle*3.14159);
      light=max(light,(line+.48*twin)*exposure*exposure*mix(.26,.64,river)*(.50+.5*seed.y));
    }
    return light;
  }
  vec2 mineralUV(vec2 delta,vec4 sprite){
    vec2 uv=clamp(.5+delta/(sprite.z*4.5),.040,.960);
    vec2 cell=vec2(mod(sprite.w,4.),floor(sprite.w/4.));
    vec2 atlas=(cell+uv)/vec2(4.,3.);
    return vec2(atlas.x,1.-atlas.y);
  }
  float bankGrain(vec2 p){
    // Smoothly varying strata run at a slant to the bank. This remains
    // continuous even on GPUs whose trigonometric approximations vary.
    return .5+.24*sin(p.x*2.3+p.y*1.9)+.16*cos(p.x*1.7-p.y*2.5)+.10*sin(p.x*3.8-p.y*.7);
  }
  void main(){
    float t=seconds;
    vec2 st=(world-mapRect.xy)/mapRect.zw;
    vec2 distances=texture2D(shore,vec2(st.x,1.-st.y)).rg;
    float distanceToBank=distances.r*.24-.10;
    if(distanceToBank<-.094)discard;
    float depth=distances.g*.90;
    float tooth=texture2D(paper,world*vec2(.37,.66)).r-.5;
    float bloom=texture2D(paper,world*vec2(.042,.075)).r-.5;
    float shelf=texture2D(pigment,world*.34).r;
    float fine=texture2D(pigment,world*.92).r-.5;
    vec2 painted=world;
    vec4 plateRect=mapRect;
    #ifdef SURVEYED_PASS
    vec4 encoded=texture2D(paintCoordinates,vec2(st.x,1.-st.y));
    vec2 originalUV=(encoded.rb*256.+encoded.ga)/257.;
    painted=originalRect.xy+originalUV*originalRect.zw;
    plateRect=originalRect;
    #endif
    vec4 fixedInk=artwork(painted);
    #ifdef SURVEYED_PASS
    float lake=texture2D(shore,vec2(st.x,1.-st.y)).b;
    vec2 basinPoint=world+basinOffset;
    fixedInk=mix(fixedInk,artwork(basinPoint),lake);
    #endif
    vec2 v=speed(world);
    float current=smoothstep(.072,.31,length(v/vec2(1.,.655)));
    #ifndef SURVEYED_PASS
    float lake=texture2D(lakeMask,vec2(st.x,1.-st.y)).r;
    #endif
    vec2 flow=v;
    #if defined(ROCK_PASS) || defined(SURVEY_ROCKS)
    for(int i=0;i<5;i++){
      vec4 rock=sprites[i];
      if(rock.z<=0.)continue;
      vec2 delta=(world-rock.xy)/vec2(1.,.76)/rock.z;
      float radius2=max(dot(delta,delta),.82);
      vec2 n=delta*inversesqrt(radius2);
      vec2 incoming=speed(rock.xy)/vec2(1.,.76);
      // Potential flow around an outcrop diverts the surface at both shoulders.
      flow+=(incoming-2.*dot(incoming,n)*n)/radius2
        *(1.-smoothstep(2.2,3.8,sqrt(radius2)))*vec2(1.,.76);
    }
    #endif
    vec2 axis=normalize(flow+vec2(.0001,0.));
    float cycle=fract(t/24.);
    float other=fract(cycle+.5);
    float weight=.5-.5*cos(cycle*6.2831853);
    vec2 travel=flow*2.15;
    float wash=mix(surfaceWash(world-(other-.5)*travel,axis),
                   surfaceWash(world-(cycle-.5)*travel,axis),weight);
    // Wind on the lake lifts short, nearly horizontal facets in place.
    vec2 breeze=vec2(.032*sin(t*.38+world.y*.57),.014*cos(t*.29+world.x*.36));
    float still=surfaceWash((world+breeze)*vec2(.56,1.32),vec2(1.,0.));
    vec3 col=mix(fixedInk.rgb,vec3(.475,.563,.602),.13);
    vec2 grain=vec2(bloom,fine)*vec2(.078,.031);
    vec2 bedUV=(painted+grain-plateRect.xy)/plateRect.zw;
    vec3 washes=texture2D(planes,vec2(bedUV.x,1.-bedUV.y)).rgb;
    #ifdef SURVEYED_PASS
    vec2 basinUV=(basinPoint+grain-plateRect.xy)/plateRect.zw;
    washes=mix(washes,texture2D(planes,vec2(basinUV.x,1.-basinUV.y)).rgb,lake);
    #endif
    col=mix(col,vec3(.268,.386,.444),washes.r*.63);
    col=mix(col,vec3(.389,.547,.551),washes.g*.56);
    col=mix(col,vec3(.650,.733,.761),washes.b*.66);
    // The lake has a broad depth wash. Keep most of its value range
    // for the river tongue and the narrow shelf just inside the shore.
    vec3 basin=mix(vec3(.52,.627,.646),vec3(.413,.548,.599),smoothstep(.0,.89,depth));
    col=mix(col,basin,lake*(.74+.10*(1.-current)));
    float skin=mix((still-.5)*.036,(wash-.5)*.19,current)*(1.-lake*.57);
    col+=skin*vec3(.76,.94,1.);
    float crest=smoothstep(.57,.76,wash);
    float windLight=smoothstep(.60,.76,still)*(.46+.19*sin(t*.37+world.y*2.1));
    col=mix(col,vec3(.77,.84,.85),mix(windLight*.07,crest*.125,current));
    col=mix(col,vec3(.84,.89,.89),brokenLight(world,t)*.55*(1.-.92*lake));
    // Give quiet bays a little transmitted paper at the very edge. The bed
    // and shoal shapes themselves are painted in the map plane.
    col+=vec3(.018,.017,.012)*(1.-smoothstep(.018,.12,depth))*(.48+.52*shelf);
    vec2 bankUV=vec2(st.x,1.-st.y);
    vec2 stepUV=.045/mapRect.zw;
    vec2 wetNormal=vec2(
      texture2D(shore,bankUV+vec2(stepUV.x,0.)).r-texture2D(shore,bankUV-vec2(stepUV.x,0.)).r,
      texture2D(shore,bankUV-vec2(0.,stepUV.y)).r-texture2D(shore,bankUV+vec2(0.,stepUV.y)).r);
    float facing=wetNormal.y/max(length(wetNormal),.001);
    // These discrete strokes follow the surveyed bank and swing outward at bends.
    // A returning thread eases into a quieter pocket beside its companion.
    vec2 tongue=(.023*sin(t*.30+world.y*.67)+.013*sin(t*.49-world.x*.52))*axis;
    vec2 fold=vec2(-axis.y,axis.x)*.007*sin(world.x*3.3+world.y*1.8-t*.38);
    vec2 uv0=(painted-tongue-fold-plateRect.xy)/plateRect.zw;
    vec2 uv1=(painted+tongue*.69-fold*.53-plateRect.xy)/plateRect.zw;
    vec3 skyThread=texture2D(thread,vec2(uv0.x,1.-uv0.y)).rgb;
    float echo=texture2D(thread,vec2(uv1.x,1.-uv1.y)).g;
    #ifdef SURVEYED_PASS
    vec2 windUV=(basinPoint-tongue-fold-plateRect.xy)/plateRect.zw;
    skyThread.b=texture2D(thread,vec2(windUV.x,1.-windUV.y)).b;
    #endif
    vec4 filaments=vec4(5.13-497./168.,-4.76*.654924-465./168.,1000./168.,980./168.);
    float closeBend=coverage(painted,filaments);
    if(closeBend>0.){
      skyThread.r=mix(skyThread.r,plate(bendThread,painted-tongue-fold,filaments).r,closeBend);
      echo=mix(echo,plate(bendThread,painted+tongue*.69-fold*.53,filaments).g,closeBend);
    }
    float strand=max(skyThread.r,echo)*(.67+.15*sin(world.x*2.4+world.y*.91-t*.31));
    col=mix(col,vec3(.83,.875,.873),strand*(1.-lake*.91)*smoothstep(.014,.060,depth));
    col=mix(col,vec3(.82,.85,.86),skyThread.b*lake*(.31+.09*sin(world.y*2.7+t*.34)));
    float head=bankGrain(world*1.22);
    float block=bankGrain(world*3.7);
    float chips=bankGrain(world*12.5);
    float ledge=abs(fract(dot(world,vec2(2.1,-1.6))+.29*sin(world.y*5.))*2.-1.);
    distanceToBank+=(head-.5)*.036+(block-.5)*.027+(chips-.5)*.010;
    distanceToBank+=(ledge-.5)*(.008+.014*head);
    float edgeAA=max(.001,fwidth(distanceToBank));
    float relief=smoothstep(.26,.76,.58*head+.30*block+.28*facing);
    float hero=max(coverage(world,bendRect),coverage(world,inletRect));
    float shadeMask=smoothstep(.11,.68,facing*.45+head*.37+block*.20);
    float edgeShade=(1.-smoothstep(.004,.025+.065*head,depth))*shadeMask;
    col=mix(col,vec3(.258,.325,.327),edgeShade*.48);
    float gravelLight=(1.-smoothstep(.015,.095,depth))*smoothstep(.39,.79,block-facing*.18);
    col=mix(col,vec3(.603,.661,.616),gravelLight*.39);
    float faceWidth=.18*(1.-hero*.89)*max(0.,facing+.22)*relief*(.023+.069*block);
    float faceDepth=clamp(-distanceToBank/max(faceWidth,.001),0.,1.);
    float cut=smoothstep(-edgeAA,edgeAA,-distanceToBank);
    // Exposed soil varies from a wet undercut to a dry plane. The top edge
    // is the contour of the turf, and disappears into it on low banks.
    float seam=bankGrain(vec2(world.x*28.+world.y*8.,world.y*4.));
    float fissure=smoothstep(.68,.84,seam)*smoothstep(.007,.037,faceWidth);
    vec3 earth=mix(vec3(.39,.36,.32),vec3(.59,.545,.454),
      .22+.47*faceDepth+.20*block+.10*chips);
    earth-=vec3(.14,.13,.105)*fissure*(1.-.55*faceDepth);
    col=mix(col,earth,cut);
    float lineWidth=(.0020+.0039*block+.0025*(1.-relief));
    float foot=1.-smoothstep(lineWidth,lineWidth+edgeAA,abs(distanceToBank));
    float lip=1.-smoothstep(.001,.0018+edgeAA,abs(distanceToBank+faceWidth));
    col=mix(col,vec3(.168,.163,.154),max(foot*(.75-.35*relief),lip*(.69+.23*head)));
    #if defined(ROCK_PASS) || defined(SURVEY_ROCKS)
    #ifdef ROCK_PASS
    float nearRock=100.;
    for(int i=0;i<5;i++)if(sprites[i].z>0.)nearRock=min(nearRock,length(world-sprites[i].xy)/sprites[i].z);
    if(nearRock>4.)discard;
    #endif
    for(int i=0;i<5;i++){
      vec4 sprite=sprites[i];
      if(sprite.z<=0.)continue;
      vec2 delta=world-sprite.xy;
      if(max(abs(delta.x),abs(delta.y))>sprite.z*2.10)continue;
      vec4 texel=texture2D(stones,mineralUV(delta,sprite));
      float sd=(texel.a*255.-128.)*(4.5/512.);
      float aa=clamp(fwidth(sd)*.65,.016,.14);
      float foot=1.-smoothstep(-aa,aa,sd);
      vec2 dir=normalize(speed(sprite.xy)+vec2(.0001,0.));
      vec2 n=vec2(-dir.y,dir.x);
      vec2 local=delta/sprite.z;
      float eddy=sin(t*.64+dot(local,n)*1.35+sprite.w);
      float give=smoothstep(.0,.72,sd);
      vec2 wornPaint=texture2D(waterlines,mineralUV(delta-(dir*(.061*eddy)+n*(.034*sin(t*.53+dot(local,dir))))*sprite.z*give,sprite)).rg;
      // The shaded recess below the rock is darker. Its soft downstream
      // reflection extends beyond the chipped and intermittently visible rim.
      float aft=dot(local,dir),side=dot(local,n);
      float drift=clamp(aft,.0,3.);
      float lee=exp(-pow((aft-.73)/1.17,2.)-pow((side-.08*sin(2.3*drift))/(.44+.12*drift),2.));
      float toe=exp(-max(0.,sd)*5.)*smoothstep(-.33,.44,local.y-.21*local.x);
      col=mix(col,vec3(.231,.303,.331),.50*wornPaint.g+.15*lee+.21*toe);
      float slip=(1.-smoothstep(.013,.045+aa,abs(sd-.048)))*smoothstep(.06,.49,local.y)
        *smoothstep(-.28,.03,-local.x)*(.33+.12*eddy);
      col=mix(col,vec3(.77,.83,.82),slip);
      col=mix(col,vec3(.858,.889,.88),wornPaint.r*(.74+.14*eddy));
      float tide=smoothstep(-.31,.02,sd)*smoothstep(-.45,.32,local.y);
      vec3 mineral=mix(texel.rgb,vec3(.25,.31,.316),.22*tide);
      mineral=mix(mineral,col,.042+.11*tide);
      col=mix(col,mineral,foot);
    }
    #endif
    gl_FragColor=vec4(col*(1.+.058*tooth),(1.-smoothstep(faceWidth+.003,faceWidth+.003+edgeAA,-distanceToBank)));
  }`;

export async function createRiverRenderer(ribbons: number[][][]) {
  const surface = document.createElement('canvas');
  const gl = acquireGLContext(surface, 'webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({
    canvas: surface,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0, 0);
  const {
    lakeMask,
    planes,
    networkInk,
    bendInk,
    inletInk,
    stones,
    waterlines,
    thread,
    bendThread,
    paper,
    shore,
    velocity,
    pigment,
  } = await loadRiverArt();
  const [x0, z0, x1, z1] = bounds;
  const mapRect = new T.Vector4(x0, z0 * scenePitch, x1 - x0, (z1 - z0) * scenePitch);
  const scene = new T.Scene(),
    camera = new T.Camera(),
    centre = new T.Vector2(),
    extent = new T.Vector2();
  const time = { value: 0 };
  const sheetHeight = (69 * networkInk.image.height) / networkInk.image.width;
  const networkRect = new T.Vector4(-34, -sheetHeight / 2, 69, sheetHeight);
  const bendRect = new T.Vector4(1.8, -8.2 * scenePitch, 7, 7);
  const inletRect = new T.Vector4(11.8, 0.1 * scenePitch, 9.6, 9.6);
  function surfaceMesh(
    geometry,
    obstacles,
    sprites,
    rocks,
    destination = scene,
    survey?: RiverTexture,
  ) {
    const uniforms: T.ShaderMaterial['uniforms'] = {
      centre: { value: centre },
      extent: { value: extent },
      seconds: time,
      lakeMask: { value: lakeMask },
      planes: { value: planes },
      networkInk: { value: networkInk },
      bendInk: { value: bendInk },
      inletInk: { value: inletInk },
      networkRect: { value: networkRect },
      bendRect: { value: bendRect },
      inletRect: { value: inletRect },
      stones: { value: stones },
      waterlines: { value: waterlines },
      thread: { value: thread },
      bendThread: { value: bendThread },
      paper: { value: paper },
      shore: { value: shore },
      pigment: { value: pigment },
      velocity: { value: velocity },
      mapRect: { value: mapRect },
      obstacles: { value: obstacles },
      sprites: { value: sprites },
    };
    if (survey) {
      uniforms.originalRect = { value: mapRect };
      uniforms.basinOffset = { value: new T.Vector2(...survey.basinOffset) };
      uniforms.mapRect = { value: new T.Vector4(...survey.rect) };
      for (const name of textureFields) {
        const texture = new T.DataTexture(survey[name], survey.width, survey.height);
        texture.flipY = true;
        texture.magFilter = texture.minFilter = T.LinearFilter;
        texture.needsUpdate = true;
        uniforms[name] = { value: texture };
      }
    }
    const mesh = new T.Mesh(
      geometry,
      new T.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        defines: survey
          ? { SURVEYED_PASS: 1, ...(survey.rocks?.length ? { SURVEY_ROCKS: 1 } : {}) }
          : rocks
            ? { ROCK_PASS: 1 }
            : {},
        side: T.DoubleSide,
        transparent: true,
        forceSinglePass: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = rocks ? 1 : 0;
    destination.add(mesh);
  }
  const surfaceGeometry = new T.PlaneGeometry(mapRect.z, mapRect.w);
  surfaceGeometry.translate(x0 + mapRect.z / 2, z0 * scenePitch + mapRect.w / 2, 0);
  surfaceGeometry.setAttribute('channel', new T.Float32BufferAttribute(new Float32Array(12), 3));
  const empty = Array.from({ length: 5 }, () => new T.Vector4());
  surfaceMesh(surfaceGeometry, empty, empty, false);
  ribbons.forEach((rows, index) => {
    if (!outcrops[index]) return;
    const positions: number[] = [],
      channels: number[] = [],
      indices: number[] = [];
    for (const [s, x, z, lx, lz, rx, rz] of rows) {
      const j = positions.length / 3;
      for (const [px, pz, side] of [
        [rx, rz, -1],
        [x, z, 0],
        [lx, lz, 1],
      ]) {
        const half = Math.hypot(px - x, pz - z),
          extend = half ? 1 + 0.07 / half : 1;
        positions.push(x + (px - x) * extend, (z + (pz - z) * extend) * scenePitch, 0);
        channels.push(s, side * half * extend, side * extend);
      }
      if (j)
        indices.push(j - 3, j, j - 2, j, j + 1, j - 2, j - 2, j + 1, j - 1, j + 1, j + 2, j - 1);
    }
    const obstacles = Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0));
    const sprites = obstacles.map(() => new T.Vector4(0, 0, 0, 0));
    for (const [i, [fraction, offset, radius, variant]] of (outcrops[index] ?? []).entries()) {
      const [s, x, z, lx, lz, rx, rz] = rows[Math.round(fraction * (rows.length - 1))];
      const dx = offset > 0 ? lx - x : x - rx,
        dz = offset > 0 ? lz - z : z - rz;
      obstacles[i].set(s, offset * Math.hypot(dx, dz), radius, i * 1.8);
      sprites[i].set(x + offset * dx, (z + offset * dz) * scenePitch, radius, variant);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('channel', new T.Float32BufferAttribute(channels, 3));
    geometry.setIndex(indices);
    surfaceMesh(geometry, obstacles, sprites, true);
  });
  // A slate shelf breaks the lake-mouth jet into two short wakes.
  const shoals = [
    [15.14, 6.05, 0.096, 0],
    [15.39, 5.94, 0.051, 3],
  ];
  const shoalRocks = empty.map(() => new T.Vector4());
  const shoalSprites = empty.map(() => new T.Vector4());
  for (const [i, [x, z, r, kind]] of shoals.entries()) {
    shoalRocks[i].set(x, z, r, i);
    shoalSprites[i].set(x, z * scenePitch, r, kind);
  }
  const shoal = new T.PlaneGeometry(1.6, 1.1);
  shoal.translate(15.23, 6.04 * scenePitch, 0);
  shoal.setAttribute('channel', new T.Float32BufferAttribute(new Float32Array(12), 3));
  surfaceMesh(shoal, shoalRocks, shoalSprites, true);
  function render(ctx: CanvasRenderingContext2D, nav: RiverView, seconds: number, layer = scene) {
    if (!isWebGLEnabled() || renderer.getContext().isContextLost()) return;
    const { width, height } = ctx.canvas;
    if (surface.width !== width || surface.height !== height)
      renderer.setSize(width, height, false);
    centre.set(nav.x, nav.y);
    extent.set(nav.w / (2 * nav.scale), nav.h / (2 * nav.scale));
    time.value = seconds;
    renderer.render(layer, camera);
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(surface, 0, 0);
    ctx.restore();
  }
  // Extra catchments use the same renderer, materials and device pixel grid.
  // Their shoreline and velocities follow the generated map rather than the old survey.
  render.addCatchments = (surveys: RiverTexture[]) => {
    const layer = new T.Scene();
    for (const survey of surveys) {
      const [x, y, w, h] = survey.rect;
      const geometry = new T.PlaneGeometry(w, h);
      geometry.translate(x + w / 2, y + h / 2, 0);
      geometry.setAttribute('channel', new T.Float32BufferAttribute(new Float32Array(12), 3));
      const rocks = empty.map((_, i) => new T.Vector4(...(survey.rocks?.[i] ?? [0, 0, 0, 0])));
      surfaceMesh(geometry, empty, rocks, false, layer, survey);
    }
    return (ctx: CanvasRenderingContext2D, nav: RiverView, seconds: number) => {
      if (!isWebGLEnabled() || renderer.getContext().isContextLost()) return;
      const dx = nav.w / (2 * nav.scale),
        dy = nav.h / (2 * nav.scale);
      if (
        surveys.some(
          ({ rect: [x, y, w, h] }) =>
            x <= nav.x + dx && x + w >= nav.x - dx && y <= nav.y + dy && y + h >= nav.y - dy,
        )
      ) {
        const size = 1024;
        let left = nav.w,
          top = nav.h,
          right = 0,
          bottom = 0;
        for (const {
          rect: [x, y, w, h],
        } of surveys) {
          const u = (x - nav.x) * nav.scale + nav.w / 2;
          const v = (y - nav.y) * nav.scale + nav.h / 2;
          if (u >= nav.w || v >= nav.h || u + w * nav.scale <= 0 || v + h * nav.scale <= 0)
            continue;
          left = Math.min(left, Math.max(0, Math.floor(u) - 1));
          top = Math.min(top, Math.max(0, Math.floor(v) - 1));
          right = Math.max(right, Math.min(nav.w, Math.ceil(u + w * nav.scale) + 1));
          bottom = Math.max(bottom, Math.min(nav.h, Math.ceil(v + h * nav.scale) + 1));
        }
        if (left >= right || top >= bottom) return;
        if (surface.width !== size || surface.height !== size) renderer.setSize(size, size, false);
        centre.set(nav.x, nav.y);
        extent.set(dx, dy);
        time.value = seconds;
        ctx.save();
        ctx.resetTransform();
        renderer.setScissorTest(true);
        try {
          for (let y = top; y < bottom; y += size)
            for (let x = left; x < right; x += size) {
              const w = Math.min(size, right - x),
                h = Math.min(size, bottom - y);
              renderer.setViewport(-x, size - nav.h + y, nav.w, nav.h);
              renderer.setScissor(0, size - h, w, h);
              renderer.render(layer, camera);
              ctx.drawImage(surface, 0, 0, w, h, x, y, w, h);
            }
        } finally {
          renderer.setScissorTest(false);
          renderer.setViewport(0, 0, size, size);
          ctx.restore();
        }
      }
    };
  };
  return render;
}
