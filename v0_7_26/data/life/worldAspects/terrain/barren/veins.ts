import { acquireGLContext, isWebGLEnabled } from '../../../../../components/contexts/vfx/webglGate';
// A patch starts with the transparent dry channel. Its alpha distinguishes
// the rock shelf from the basin. No province boundary or camera coordinates
// enter the growth field, even when the two banks belong to different lands.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  uv = vec2(p.x, 1.-p.y);
  gl_Position = vec4(p*2.-1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 region;
uniform sampler2D earth;
uniform sampler2D channel;
uniform sampler2D roots;
out vec4 col;

void main() {
  vec2 p = region.xy + uv * region.zw;
  vec4 silt = texture(channel, uv);
  vec3 pigment = mix(texture(earth,p/32.).rgb,texture(earth,p/6.).rgb,.19);
  vec3 rock = mix(pigment,silt.rgb,silt.a);
  // Probe the same length of bank at any scale, right down to
  // the sediment at the foot of a fissure.
  vec2 pixel = min(vec2(.018)/region.zw, vec2(3.)/vec2(textureSize(channel,0)) );
  vec4 deposit = texture(channel, uv+pixel*vec2(1.,2.));
  float ledge = mix(texture(earth,(p+vec2(.034,.073))/32.).g,deposit.g,deposit.a) - rock.g;

  // Shear the growth to follow folds in the ground. Fractures in a
  // sheltered bank expose the smaller vessels under the clay.
  vec2 bend = 2.3*sin(p.yx*.112 + sin(p*.093)) + 1.1*cos(p*.17 + p.yx*.11);
  vec2 warp = sin(p.yx*.91 + sin(p*1.81))*.135 + sin(p.yx*6.2+p*1.85)*.03;
  vec2 stone = vec2(texture(earth,p/3.7).g,texture(earth,p.yx/5.3).g)-.58;
  warp += .27*stone+.005*sin(p.yx*36.+sin(p*23.));
  vec2 q = (p+bend+warp+vec2(.034,-.06)*(rock.g-.5))/26.;
  vec3 vein = texture(roots,q).rgb;
  vec2 secondary = mat2(.68,-.73,.73,.68)*(p-bend*.45+warp*.72)/13.;
  float runners = texture(roots,secondary).g;
  float warmth = textureLod(roots,q,6.).b;
  float grit = texture(earth,p*.13+vec2(.23,.51)).g;
  float pulse = .49+.23*sin(p.x*1.28+p.y*2.57)+.20*cos(p.x*3.03-p.y*2.45);
  float rockFace = clamp(1.+.54*ledge+.68*(grit-.57),.53,1.3);
  float fracture = smoothstep(.038,.22,ledge);
  float hollow = (texture(channel,uv-pixel*vec2(1.,2.)).g+deposit.g+
                  texture(channel,uv+pixel*vec2(2.,-1.)).g+
                  texture(channel,uv+pixel*vec2(-2.,1.)).g)*.25 - rock.g;
  float mud = smoothstep(.048,.20,hollow)*silt.a*smoothstep(.11,.42,rock.g);
  float weather = mix(rockFace,.12+.52*fracture,silt.a);
  float depth = (.65+.42*pulse)*weather;
  float core = vein.b*depth;
  float spread = vein.b*.72 + warmth*.6;
  float cut = vein.g;
  float lip = texture(roots,q+vec2(.00065,.00155)).b-vein.b;

  vec3 ground = rock*vec3(.79,.69,.74) + vec3(.036,.006,.017);
  ground *= 1.-.31*spread*(1.-silt.a*.68);
  ground += vec3(.16,-.082,-.038)*spread*rock.g;
  ground += vec3(.17,.13,.10)*lip*weather;
  ground += vec3(.34,-.15,-.08)*fracture*spread*silt.a;
  // Beneath the bed the main vein is buried, with only its finest
  // branches showing in the open seams between the plates of clay.
  float clay = mud * smoothstep(.055,.57, warmth+spread*.5+runners*.6+.24*pulse);
  ground += vec3(.34,-.24,-.18) * clay;

  // The width is carried by the vein field alone. Brightness can vary
  // along a hairline without breaking it into a string of dots.
  float footprint = length(fwidth(q*vec2(textureSize(roots,0))));
  float lod = smoothstep(.7,5.,footprint);
  float aa = clamp(.64*fwidth(cut),.04,.24);
  float exposed = smoothstep(.50-aa-.18*lod,.50+aa-.18*lod,cut);
  exposed *= mix(1.,.026+.39*mud,silt.a);
  float edge = clamp(.64*fwidth(vein.r),.052,.26);
  float filament = smoothstep(.50-edge-.22*lod,.50+edge-.22*lod,vein.r);
  float blood = (.65+.35*core)*filament;
  vec3 wall = ground*vec3(.49,.27,.31)+vec3(.065,.008,.017);
  vec3 wound = mix(wall,vec3(.48,.036,.07),smoothstep(.55,.93,cut));
  wound += vec3(.46,.058,.038)*blood*depth;
  wound += vec3(.24,.24,.12)*pow(core,4.)*filament;
  col = vec4(mix(ground,wound,exposed),1.);
}`;

function program(gl: WebGL2RenderingContext) {
  const shader = gl.createProgram();
  const stages: [number, string][] = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ];
  for (const [kind, source] of stages) {
    const part = gl.createShader(kind);
    if (!part) throw new Error('Cannot create terrain shader.');
    gl.shaderSource(part, source);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(part) ?? 'Terrain shader compilation failed.');
    gl.attachShader(shader, part);
    gl.deleteShader(part);
  }
  gl.linkProgram(shader);
  if (!gl.getProgramParameter(shader, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(shader) ?? 'Terrain shader linking failed.');
  gl.useProgram(shader);
  return shader;
}

export function groundVeins(field: ImageBitmap, soil: ImageBitmap) {
  let shade: ReturnType<typeof pigment>;
  return (ctx: CanvasRenderingContext2D, left: number, top: number, w: number, h: number) => {
    if (!isWebGLEnabled()) return;
    shade ??= pigment(field, soil);
    shade?.(ctx, left, top, w, h);
  };
}

function pigment(field: ImageBitmap, soil: ImageBitmap) {
  const target = document.createElement('canvas');
  const gl = acquireGLContext(target, 'webgl2', { depth: false, antialias: false, alpha: false });
  if (!gl) return;
  if (field.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
  const shader = program(gl);
  const region = gl.getUniformLocation(shader, 'region');
  const tex = gl.TEXTURE_2D;
  const textureBindings: [number, string, number][] = [
    [2, 'earth', gl.REPEAT],
    [1, 'roots', gl.REPEAT],
    [0, 'channel', gl.CLAMP_TO_EDGE],
  ];
  for (const [unit, name, wrap] of textureBindings) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(tex, gl.createTexture());
    gl.texParameteri(tex, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(tex, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(tex, gl.TEXTURE_MIN_FILTER, unit ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(shader, name), unit);
    if (unit) {
      gl.texImage2D(tex, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, unit === 1 ? field : soil);
      gl.generateMipmap(tex);
    }
  }
  return (ctx: CanvasRenderingContext2D, left: number, top: number, w: number, h: number) => {
    const { width, height } = ctx.canvas;
    if (gl.isContextLost()) return;
    if (target.width !== width) target.width = width;
    if (target.height !== height) target.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform4f(region, left, top, w, h);
    gl.texImage2D(tex, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ctx.canvas);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(target, 0, 0);
    ctx.restore();
  };
}
