import { acquireGLContext, releaseGLContext } from '../../../components/contexts/vfx/webglGate';
import { combatDrawSource } from '../vfx/combatBitmap';

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface Texture {
  texture: WebGLTexture;
  bytes: number;
}
const MAX_BYTES = 64 * 1024 * 1024;
const vertexSource = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position;
  gl_Position = vec4(a_position.x * 2. - 1., 1. - a_position.y * 2., 0., 1.);
}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D u_mask;
uniform sampler2D u_pattern;
uniform vec4 u_crop;
uniform vec2 u_size;
uniform vec2 u_tile;
uniform float u_scroll;
uniform float u_alpha;
in vec2 v_uv;
out vec4 colour;
void main() {
  float mask = texture(u_mask, u_crop.xy + v_uv * u_crop.zw).a;
  vec2 pixels = v_uv * u_size - vec2(0., u_scroll);
  colour = texture(u_pattern, pixels / u_tile) * (mask * u_alpha);
}`;

function shader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const result = gl.createShader(type);
  if (!result) throw new Error('Combat overlay shader unavailable');
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(result);
    gl.deleteShader(result);
    throw new Error(error ?? 'Combat overlay shader failed');
  }
  return result;
}

/** A scrolling texture and portrait alpha are composed in one GPU pass.
 * This replaces repeated Canvas source-in fills, without changing their clock or opacity.
 */
export class ArenaOverlayMaterial {
  readonly canvas: HTMLCanvasElement;
  private textures = new Map<HTMLImageElement, Texture>();
  private pending = new WeakSet<HTMLImageElement>();
  private failed = new WeakSet<HTMLImageElement>();
  private bytes = 0;
  private lost = false;
  private closed = false;
  private painted?: {
    portrait: HTMLImageElement;
    pattern: HTMLImageElement;
    bounds: Bounds;
    width: number;
    height: number;
    tile: number;
    scroll: number;
    alpha: number;
  };
  private readonly crop;
  private readonly size;
  private readonly tile;
  private readonly scroll;
  private readonly alpha;
  private readonly onLost = (event: Event) => {
    event.preventDefault();
    this.lost = true;
  };

  private constructor(
    private gl: WebGL2RenderingContext,
    canvas: HTMLCanvasElement,
    private program: WebGLProgram,
    private buffer: WebGLBuffer,
    private vao: WebGLVertexArrayObject,
    private maskSampler: WebGLSampler,
    private patternSampler: WebGLSampler,
  ) {
    this.canvas = canvas;
    this.crop = gl.getUniformLocation(program, 'u_crop');
    this.size = gl.getUniformLocation(program, 'u_size');
    this.tile = gl.getUniformLocation(program, 'u_tile');
    this.scroll = gl.getUniformLocation(program, 'u_scroll');
    this.alpha = gl.getUniformLocation(program, 'u_alpha');
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, 'u_mask'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'u_pattern'), 1);
    gl.bindSampler(0, maskSampler);
    gl.bindSampler(1, patternSampler);
    canvas.addEventListener('webglcontextlost', this.onLost);
  }

  static create(): ArenaOverlayMaterial | undefined {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const gl = acquireGLContext(canvas, 'webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let maskSampler: WebGLSampler | null = null;
    let patternSampler: WebGLSampler | null = null;
    let vertex: WebGLShader | undefined;
    let fragment: WebGLShader | undefined;
    try {
      vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
      fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
      program = gl.createProgram();
      buffer = gl.createBuffer();
      vao = gl.createVertexArray();
      maskSampler = gl.createSampler();
      patternSampler = gl.createSampler();
      if (!program || !buffer || !vao || !maskSampler || !patternSampler)
        throw new Error('Combat overlay GPU resources unavailable');
      for (const [sampler, wrap] of [
        [maskSampler, gl.CLAMP_TO_EDGE],
        [patternSampler, gl.REPEAT],
      ] satisfies [WebGLSampler, number][]) {
        gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, wrap);
        gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, wrap);
      }
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) ?? 'Combat overlay program failed');
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
        gl.STATIC_DRAW,
      );
      const position = gl.getAttribLocation(program, 'a_position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      return new ArenaOverlayMaterial(
        gl,
        canvas,
        program,
        buffer,
        vao,
        maskSampler,
        patternSampler,
      );
    } catch (error: unknown) {
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      if (vao) gl.deleteVertexArray(vao);
      if (maskSampler) gl.deleteSampler(maskSampler);
      if (patternSampler) gl.deleteSampler(patternSampler);
      releaseGLContext(gl);
      console.warn('Combat overlay retained its canvas fallback', error);
    } finally {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
    }
  }

  private prepare(image: HTMLImageElement, repeat: boolean): Texture | undefined {
    const cached = this.textures.get(image);
    if (cached) {
      this.textures.delete(image);
      this.textures.set(image, cached);
      return cached;
    }
    if (this.pending.has(image) || this.failed.has(image) || this.closed || this.lost) return;
    this.pending.add(image);
    // Uploaded portraits release their blob URL after decoding. Build from the
    // loaded pixels so every fight can reuse them, including after that release.
    void (async () => {
      const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
      const bitmap = await createImageBitmap(combatDrawSource(image), {
        premultiplyAlpha: 'premultiply',
        imageOrientation: 'none',
        ...(scale < 1
          ? {
              resizeWidth: Math.max(1, Math.round(image.width * scale)),
              resizeHeight: Math.max(1, Math.round(image.height * scale)),
              resizeQuality: 'high',
            }
          : {}),
      });
      try {
        if (this.closed || this.lost) return;
        const { gl } = this;
        const texture = gl.createTexture();
        if (!texture) throw new Error('Combat overlay texture unavailable');
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        gl.generateMipmap(gl.TEXTURE_2D);
        const bytes = Math.ceil((bitmap.width * bitmap.height * 4 * 4) / 3);
        this.textures.set(image, { texture, bytes });
        this.bytes += bytes;
        for (const [oldImage, entry] of this.textures) {
          if (this.bytes <= MAX_BYTES) break;
          if (oldImage === image) continue;
          gl.deleteTexture(entry.texture);
          this.bytes -= entry.bytes;
          this.textures.delete(oldImage);
        }
      } finally {
        bitmap.close();
      }
    })()
      .catch((error: unknown) => {
        this.failed.add(image);
        // Chromium retains logged exceptions and their calling frames, which
        // can keep the entire finished fight alive after leaving the arena.
        console.warn('Combat overlay texture retained its canvas fallback', String(error));
      })
      .finally(() => this.pending.delete(image));
    return;
  }

  draw(
    portrait: HTMLImageElement,
    bounds: Bounds,
    pattern: HTMLImageElement,
    width: number,
    height: number,
    tile: number,
    scroll: number,
    alpha: number,
  ): boolean {
    if (this.closed || this.lost) return false;
    const previous = this.painted;
    if (
      previous &&
      previous.portrait === portrait &&
      previous.pattern === pattern &&
      previous.width === width &&
      previous.height === height &&
      previous.tile === tile &&
      previous.scroll === scroll &&
      previous.alpha === alpha &&
      previous.bounds.x === bounds.x &&
      previous.bounds.y === bounds.y &&
      previous.bounds.width === bounds.width &&
      previous.bounds.height === bounds.height
    )
      return true;
    const mask = this.prepare(portrait, false),
      source = this.prepare(pattern, true);
    if (!mask || !source) return false;
    const { gl } = this;
    gl.viewport(0, this.canvas.height - height, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, mask.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform4f(
      this.crop,
      bounds.x / portrait.width,
      bounds.y / portrait.height,
      bounds.width / portrait.width,
      bounds.height / portrait.height,
    );
    gl.uniform2f(this.size, width, height);
    gl.uniform2f(this.tile, (tile * pattern.width) / pattern.height, tile);
    gl.uniform1f(this.scroll, scroll);
    gl.uniform1f(this.alpha, alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    this.painted = { portrait, pattern, bounds: { ...bounds }, width, height, tile, scroll, alpha };
    return true;
  }

  dispose(): void {
    this.closed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    for (const entry of this.textures.values()) this.gl.deleteTexture(entry.texture);
    this.textures.clear();
    this.gl.deleteProgram(this.program);
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteSampler(this.maskSampler);
    this.gl.deleteSampler(this.patternSampler);
    releaseGLContext(this.gl);
  }
}
