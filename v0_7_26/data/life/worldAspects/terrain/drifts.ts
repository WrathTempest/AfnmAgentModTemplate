import { acquireGLContext, isWebGLEnabled } from '../../../../components/contexts/vfx/webglGate';
import * as T from 'three';

// Resolve the snow cover and dry grass at screen resolution. The two
// survey maps are continuous samples. No province edge enters the shader.
const fragmentShader = `
  varying vec2 ground;
  uniform sampler2D field;
  uniform sampler2D relief;
  uniform float width;
  float hash(vec2 p){
    vec3 n=fract(p.xyx*vec3(.1077,.1031,.0973));
    n+=dot(n,n.zyx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  float grain(vec2 p){
    vec2 n=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return 2.*mix(mix(hash(n),hash(n+vec2(1.,0.)),f.x),
      mix(hash(n+vec2(0.,1.)),hash(n+vec2(1.)),f.x),f.y)-1.;
  }
  void main(){
    vec2 uv=.5+ground/width;
    vec3 climate=texture2D(field,uv).rgb;
    float front=max(climate.r,climate.g);
    if(front<.006)discard;
    vec3 land=texture2D(relief,uv).rgb;
    float wet=land.g;
    float crag=land.r;
    float wood=land.b;
    float reach=smoothstep(.01,.22,front)*smoothstep(.01,.38,climate.b);
    vec2 p=ground;
    float dip=grain(p/vec2(38.,24.));
    float wind=grain(p/vec2(58.,42.)+vec2(0.,14.));
    float across=p.y+.28*p.x+12.*wind+4.*dip+13.*crag-10.*wet;
    vec2 uvBrush=vec2(p.x,across);
    float fold=grain(uvBrush/vec2(31.,9.))+.37*grain(uvBrush/vec2(10.,4.4));
    float chips=grain(vec2(p.x,across+1.5*fold)/vec2(5.8,2.5));
    float cut=grain(p/vec2(1.76,1.25)+chips*.27);
    float brush=grain(vec2(p.x*.86,across+fold));
    float rock=fold*.48+wind*.28+.15*dip+.11*chips+.045*cut+.015*brush;
    float flow=front+.55*rock+.073*wet-.09*wood;
    vec3 col;
    float alpha;
    float pigment=.042*chips+.025*cut+.024*wind+.021*brush;
    if(climate.r>climate.g){
      // Broken drifts taper from compact ice to a fringe of cold grass.
      float edge=flow-.311;
      float frost=smoothstep(-.036,.09,edge);
      float lip=1.-smoothstep(.004,.057,abs(edge+.009));
      float snow=smoothstep(.003,.043,edge);
      vec3 turf=mix(vec3(.49,.58,.48),vec3(.34,.51,.59),clamp(front*1.4+.48*wet,0.,1.));
      vec3 moraine=mix(turf,vec3(.62,.76,.79),frost);
      vec3 white=vec3(.85,.905,.939)+vec3(.065,.05,.036)*fold;
      col=mix(moraine,white,snow)-vec3(.092,.066,.041)*lip+pigment;
      alpha=reach*(.19+.35*frost+.32*snow+.15*lip);
    } else {
      // Dry stems turn gold before the ash line. Only a bank heated
      // by molten water can darken all the way to charcoal.
      float edge=flow+.08*wet-.34;
      float burn=smoothstep(-.1,.22,edge);
      float coal=smoothstep(.03,.18,edge)*smoothstep(.16,.52,wet);
      vec3 straw=vec3(.78,.59,.25);
      vec3 ash=mix(vec3(.58,.33,.20),vec3(.28,.19,.2),coal);
      col=mix(straw,ash,burn)+pigment;
      alpha=reach*(.25+.17*burn+.26*coal);
    }
    // The fine strokes split and turn with the broad fan of debris,
    // including where neighbouring catchments merge in one low saddle.
    float interior=smoothstep(.38,.87,front);
    if(interior>0.){
      vec2 fanUV=uv+vec2(8.*dip+1.9*chips,8.*wind+5.*fold+1.1*chips+.42*cut)/width;
      float mass=texture2D(relief,fanUV).a;
      float down=texture2D(relief,fanUV+vec2(3.9,6.2)/width).a;
      float light=clamp((down-mass)*3.8,-1.,1.);
      float bed=mass+.113*fold+.087*dip+.037*chips+.019*cut;
      float rim=1.-smoothstep(.001,.041,abs(bed-.378));
      float face=smoothstep(.39,.435,bed)*(1.-smoothstep(.46,.63,bed));
      float trench=smoothstep(.45,.78,bed);
      float veil=interior*smoothstep(.01,.32,mass)*(1.-smoothstep(.38,.88,crag));
      vec3 deposit;
      float amount;
      if(climate.r>climate.g){
        // Ice compacts blue in deep troughs. Fresh powder collects
        // along the lip and breaks at exposed points of rock.
        deposit=mix(vec3(.67,.81,.86),vec3(.23,.54,.69),trench);
        deposit=mix(deposit,vec3(.25,.47,.63),face*.68);
        deposit=mix(deposit,vec3(.94,.99,1.),.89*rim);
        deposit+=vec3(.23,.19,.13)*light+pigment;
        amount=.14+.26*trench+.27*face+.34*rim+.17*abs(light);
      }else{
        // The deepest hollows collect dark fines. Light catches
        // the uphill face of a step only where the ash thins.
        float rockBed=texture2D(relief,uv).a;
        float channel=mass*.6+.4*rockBed;
        vec2 slope=vec2(p.x+6.*wind,p.y+42.*rockBed-18.*wet+.25*p.x+dip*6.);
        float strata=grain(slope/vec2(37.,9.1))+.22*grain(slope/vec2(16.,3.6));
        float scour=channel+.19*strata+.092*dip+.037*chips+.024*cut;
        float basalt=smoothstep(.16,.42,scour);
        float lens=smoothstep(.285,.365,scour)*(1.-smoothstep(.39,.58,scour));
        float sun=smoothstep(-.05,.26,light+.31*dip+.09*fold);
        float glint=(1.-smoothstep(.003,.02,abs(scour-.31)))*sun;
        veil=interior*smoothstep(0.,.23,channel+.28*wet)*(1.-smoothstep(.43,.92,crag));
        deposit=mix(vec3(.61,.34,.23),vec3(.27,.16,.17),basalt);
        deposit=mix(deposit,vec3(.135,.096,.13),.85*lens);
        deposit=mix(deposit,vec3(.95,.55,.243),.54*glint);
        deposit+=vec3(.24,.15,.095)*light+pigment+.041*strata;
        amount=.1+.18*basalt+.14*lens+.22*glint+.12*abs(light);
      }
      float m=amount*veil;
      float opacity=alpha*(1.-m)+m;
      col=mix(col,deposit,m/max(.00001,opacity));
      alpha=opacity;
    }
    // At a three-way contact, let the existing bed and steam show
    // through the narrow belt where fire and ice cancel each other.
    float balance=abs(climate.r-climate.g);
    alpha*=1.-smoothstep(.44,.97,wet);
    alpha*=mix(1.,smoothstep(0.,.26,balance),smoothstep(.001,.09,min(climate.r,climate.g)));
    gl_FragColor=vec4(col*alpha,alpha);
  }
`;

export function driftPainter(n: number, step: number, pitch: number, features: Uint8Array) {
  const sheet = document.createElement('canvas');
  const gl = acquireGLContext(sheet, 'webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas: sheet,
    context: gl,
    alpha: true,
    antialias: false,
  });
  renderer.setClearColor(0, 0);
  const texture = (data) => {
    const map = new T.DataTexture(data, n, n);
    map.minFilter = map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  };
  const samples = new Uint8Array(4 * n * n);
  const field = texture(samples);
  const box = new T.Vector4();
  const material = new T.ShaderMaterial({
    uniforms: {
      field: { value: field },
      relief: { value: texture(features) },
      width: { value: n * step },
      rect: { value: box },
    },
    vertexShader: `
      varying vec2 ground;
      uniform vec4 rect;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
        ground=rect.xy+rect.zw*vec2(uv.x,1.-uv.y);
      }`,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  let active = false;
  function update(
    frost: ArrayLike<number>,
    cinder: ArrayLike<number>,
    meadow: ArrayLike<number>,
    total: ArrayLike<number>,
  ) {
    active = false;
    for (let k = 0; k < total.length; k++) {
      const m = total[k] > 0 ? 255 / total[k] : 0;
      samples[k * 4] = Math.round(frost[k] * m);
      samples[k * 4 + 1] = Math.round(cinder[k] * m);
      samples[k * 4 + 2] = Math.round(meadow[k] * m);
      if (frost[k] > 0 || cinder[k] > 0) active = true;
    }
    field.needsUpdate = true;
  }
  function draw(ctx: CanvasRenderingContext2D) {
    if (!active || !isWebGLEnabled() || renderer.getContext().isContextLost()) return;
    const { width, height } = ctx.canvas;
    if (sheet.width !== width || sheet.height !== height) renderer.setSize(width, height, false);
    const { a, d, e, f } = ctx.getTransform();
    box.set((-e * pitch) / a + step * 0.5, -f / d + step * 0.5, (width * pitch) / a, height / d);
    renderer.render(scene, camera);
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(sheet, 0, 0);
    ctx.restore();
  }
  return { update, draw };
}
