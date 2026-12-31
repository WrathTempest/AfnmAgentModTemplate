import { getCombatBitmap } from '../screens/combat/vfx/combatBitmap';
import {
  acquireGLContext,
  isWebGLEnabled,
  releaseGLContext,
} from '../components/contexts/vfx/webglGate';
import type { BattleLight } from './actionLights';

const MAX_LIGHTS = 16;
const TEXTURE_BUDGET = 64 * 1024 * 1024;
const vertexSource = `#version 300 es
in vec2 a_position;
in vec2 a_uv;
in vec3 a_world;
in vec2 a_local;
uniform vec2 u_resolution;
out vec2 v_uv;
out vec3 v_world;
out vec2 v_local;
void main() {
  gl_Position = vec4(a_position / u_resolution * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  v_uv = a_uv;
  v_world = a_world;
  v_local = a_local;
}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform sampler2D u_normalMap;
uniform float u_hasNormalMap;
uniform float u_floorOffsetY;
uniform vec2 u_texel;
uniform vec2 u_facing;
uniform float u_ground;
uniform float u_opacity;
uniform int u_count;
uniform vec4 u_lights[${MAX_LIGHTS}];
uniform vec4 u_colours[${MAX_LIGHTS}];
in vec2 v_uv;
in vec3 v_world;
in vec2 v_local;
out vec4 colour;
float relief(vec2 uv, float centre) {
  vec4 sampleColour = texture(u_image, uv);
  // Transparent edges must not become artificial ridges.
  return mix(centre, dot(sampleColour.rgb, vec3(.2126, .7152, .0722)), sampleColour.a);
}
void main() {
  vec4 albedo = texture(u_image, v_uv);
  float alpha = albedo.a * u_opacity;
  if (alpha < .004) discard;
  float height = dot(albedo.rgb, vec3(.2126, .7152, .0722));
  vec2 gradient = vec2(
    relief(v_uv - vec2(u_texel.x, 0.), height) - relief(v_uv + vec2(u_texel.x, 0.), height),
    relief(v_uv - vec2(0., u_texel.y), height) - relief(v_uv + vec2(0., u_texel.y), height)
  );
  // Floor normals face upwards. Portraits use a rounded upright volume, with
  // small relief normals from the painting. These are inferred, not baked 3D normals.
  vec4 mappedNormal = texture(u_normalMap, v_uv);
  vec3 normal = u_ground > .5 && u_hasNormalMap > .5
    ? normalize(mappedNormal.rgb * 2. - 1.)
    : u_ground > .5
    ? normalize(vec3(gradient.x * 1.4, gradient.y * .8, 1.))
    : normalize(vec3((v_local.x - .5) * 1.4 * u_facing.x + gradient.x * u_facing.x,
        .9, (.5 - v_local.y) * .7 - gradient.y));
  vec3 illumination = vec3(0.);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= u_count) break;
    vec3 delta = u_lights[i].xyz - v_world;
    float distanceToLight = length(delta);
    float falloff = max(0., 1. - distanceToLight / u_lights[i].w);
    float diffuse = max(0., dot(normal, delta / max(distanceToLight, .001)));
    illumination += u_colours[i].rgb * u_colours[i].a * falloff * falloff * (diffuse * .9 + .1);
  }
  // Restrict the floor material to the painted battlefield, below the backdrop.
  float floorMask = u_ground > .5
    ? (u_hasNormalMap > .5 ? mappedNormal.a : smoothstep(330., 435., v_world.y * .48 + u_floorOffsetY))
    : 1.;
  illumination = illumination / (vec3(1.) + illumination * .6);
  vec3 reflected = (albedo.rgb * .85 + .045) * illumination * floorMask;
  colour = vec4(reflected * alpha, alpha);
}`;

interface Surface {
  image: HTMLImageElement;
  crop: { x: number; y: number; width: number; height: number };
  rect: { x: number; y: number; width: number; height: number };
  transform: DOMMatrix;
  opacity: number;
  floorY?: number;
  normalMap?: HTMLImageElement;
}
interface LightingTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
  frame: number;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Battle lighting shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message ?? 'Battle lighting shader failed');
  }
  return shader;
}

/** One light-only surface, composited before attacks and health bars. */
export class BattleLighting {
  private canvas?: HTMLCanvasElement;
  private gl?: WebGL2RenderingContext;
  private program?: WebGLProgram;
  private buffer?: WebGLBuffer;
  private textures = new Map<HTMLImageElement, LightingTexture>();
  private bytes = 0;
  private serial = 0;
  private failed = false;
  private surfaces: Surface[] = [];
  private lights: readonly BattleLight[] = [];
  private world?: DOMMatrix;
  private floorOffsetY = 0;
  private vertices = new Float32Array(6 * 9);

  begin(ctx: CanvasRenderingContext2D, lights: readonly BattleLight[], floorOffsetY = 0): void {
    this.surfaces.length = 0;
    this.lights = isWebGLEnabled() ? lights : [];
    this.world = this.lights.length ? ctx.getTransform().inverse() : undefined;
    this.floorOffsetY = floorOffsetY;
  }

  surface(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    crop: Surface['crop'],
    rect: Surface['rect'],
    floorY?: number,
    normalMap?: HTMLImageElement,
  ): void {
    if (!this.lights.length) return;
    this.surfaces.push({
      image,
      crop,
      rect,
      floorY,
      normalMap,
      transform: ctx.getTransform(),
      opacity: ctx.globalAlpha,
    });
  }

  private initialize(): boolean {
    if (this.failed) return false;
    if (this.gl) return !this.gl.isContextLost();
    const canvas = document.createElement('canvas');
    const gl = acquireGLContext(canvas, 'webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      this.failed = true;
      return false;
    }
    this.canvas = canvas;
    this.gl = gl;
    try {
      const program = gl.createProgram();
      if (!program) throw new Error('Battle lighting program unavailable');
      this.program = program;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vertexSource],
        [gl.FRAGMENT_SHADER, fragmentSource],
      ] satisfies [number, string][]) {
        const shader = compile(gl, type, source);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) ?? 'Battle lighting link failed');
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error('Battle lighting buffer unavailable');
      this.buffer = buffer;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const [name, size, offset] of [
        ['a_position', 2, 0],
        ['a_uv', 2, 2],
        ['a_world', 3, 4],
        ['a_local', 2, 7],
      ] satisfies [string, number, number][]) {
        const location = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 36, offset * 4);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    } catch (error: unknown) {
      this.dispose();
      this.failed = true;
      console.warn('Battle lighting unavailable', error);
      return false;
    }
  }

  private texture(image: HTMLImageElement, ground: boolean): LightingTexture | undefined {
    const gl = this.gl;
    if (!gl) return;
    const cached = this.textures.get(image);
    if (cached) {
      cached.frame = this.serial;
      return cached;
    }
    const texture = gl.createTexture();
    if (!texture) return;
    const scale = Math.min(1, (ground ? 2048 : 512) / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    let source: HTMLImageElement | HTMLCanvasElement = image;
    // Upload the straight-alpha canvas pixels expected by the lighting shader.
    // The decoded bitmap also avoids synchronously decoding WebP during this draw.
    const decoded = getCombatBitmap(image);
    if (scale < 1 || decoded) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        gl.deleteTexture(texture);
        return;
      }
      ctx.drawImage(decoded ?? image, 0, 0, width, height);
      source = canvas;
    }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    const result = { texture, width, height, frame: this.serial };
    this.textures.set(image, result);
    this.bytes += width * height * 4;
    return result;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.lights.length || !this.surfaces.length || !this.initialize()) return;
    const gl = this.gl,
      canvas = this.canvas,
      program = this.program,
      world = this.world;
    if (!gl || !canvas || !program || !world) return;
    this.serial++;
    // Bound the lighting surface independently of high-DPI displays and camera zoom.
    const scale = Math.min(1, 1800 / ctx.canvas.width, 1000 / ctx.canvas.height);
    const width = Math.max(1, Math.round(ctx.canvas.width * scale));
    const height = Math.max(1, Math.round(ctx.canvas.height * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform2f(
      gl.getUniformLocation(program, 'u_resolution'),
      ctx.canvas.width,
      ctx.canvas.height,
    );
    const lights = [...this.lights].sort((a, b) => b.power - a.power).slice(0, MAX_LIGHTS);
    gl.uniform1i(gl.getUniformLocation(program, 'u_count'), lights.length);
    gl.uniform4fv(
      gl.getUniformLocation(program, 'u_lights[0]'),
      lights.flatMap((light) => [light.x, light.y / 0.48, light.height, light.radius]),
    );
    gl.uniform4fv(
      gl.getUniformLocation(program, 'u_colours[0]'),
      lights.flatMap((light) => [...light.colour, light.power]),
    );
    gl.uniform1i(gl.getUniformLocation(program, 'u_image'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'u_normalMap'), 1);
    gl.uniform1f(gl.getUniformLocation(program, 'u_floorOffsetY'), this.floorOffsetY);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer ?? null);
    for (const surface of this.surfaces) {
      const texture = this.texture(surface.image, surface.floorY === undefined);
      if (!texture) continue;
      const normalMap = surface.normalMap ? this.texture(surface.normalMap, true) : undefined;
      const { rect, crop, transform: t } = surface;
      let offset = 0;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 1],
        [1, 0],
        [1, 1],
      ]) {
        const x = rect.x + u * rect.width,
          y = rect.y + v * rect.height;
        const px = t.a * x + t.c * y + t.e,
          py = t.b * x + t.d * y + t.f;
        const wx = world.a * px + world.c * py + world.e;
        const wy = world.b * px + world.d * py + world.f;
        this.vertices.set(
          [
            px,
            py,
            (crop.x + u * crop.width) / surface.image.width,
            (crop.y + v * crop.height) / surface.image.height,
            wx,
            (surface.floorY ?? wy) / 0.48,
            surface.floorY === undefined ? 0 : surface.floorY - wy,
            u,
            v,
          ],
          offset,
        );
        offset += 9;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, normalMap?.texture ?? texture.texture);
      gl.uniform1f(gl.getUniformLocation(program, 'u_hasNormalMap'), normalMap ? 1 : 0);
      gl.uniform2f(
        gl.getUniformLocation(program, 'u_texel'),
        1 / texture.width,
        1 / texture.height,
      );
      gl.uniform2f(gl.getUniformLocation(program, 'u_facing'), Math.sign(t.a), Math.sign(t.d));
      gl.uniform1f(
        gl.getUniformLocation(program, 'u_ground'),
        surface.floorY === undefined ? 1 : 0,
      );
      gl.uniform1f(gl.getUniformLocation(program, 'u_opacity'), surface.opacity);
      gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(canvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
    if (this.bytes > TEXTURE_BUDGET)
      for (const [image, entry] of this.textures) {
        if (entry.frame === this.serial) continue;
        gl.deleteTexture(entry.texture);
        this.textures.delete(image);
        this.bytes -= entry.width * entry.height * 4;
        if (this.bytes <= TEXTURE_BUDGET) break;
      }
  }

  dispose(): void {
    const gl = this.gl;
    if (gl) {
      for (const entry of this.textures.values()) gl.deleteTexture(entry.texture);
      if (this.program) gl.deleteProgram(this.program);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      releaseGLContext(gl);
    }
    this.gl = undefined;
    this.canvas = undefined;
    this.program = undefined;
    this.buffer = undefined;
    this.textures.clear();
    this.bytes = 0;
    this.surfaces.length = 0;
  }
}
