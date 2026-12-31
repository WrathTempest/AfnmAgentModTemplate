import { startGLProgram } from '../../../components/contexts/vfx/prepareGLProgram';
import { combatDrawSource, getCombatBitmap } from './combatBitmap';
import { acquireGLContext, releaseGLContext } from '../../../components/contexts/vfx/webglGate';
import type { ActionDrawContext, ActionSpriteSample, SpriteRectangle } from './actionDrawContext';

const vertexSource = `#version 300 es
in vec2 a_position;
in vec2 a_uv;
in vec2 a_nextUv;
in vec2 a_blend;
uniform vec2 u_size;
uniform vec2 u_origin;
out vec2 v_uv;
out vec2 v_nextUv;
out vec2 v_blend;
void main() {
  gl_Position = vec4((a_position - u_origin) / u_size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  v_uv = a_uv;
  v_nextUv = a_nextUv;
  v_blend = a_blend;
}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform sampler2D u_nextImage;
in vec2 v_uv;
in vec2 v_nextUv;
in vec2 v_blend;
out vec4 colour;
void main() {
  colour = mix(texture(u_image, v_uv), texture(u_nextImage, v_nextUv), v_blend.y) * v_blend.x;
}`;

type SpriteImage = ActionSpriteSample['image'];
const textureCacheBytes = 96 * 1024 * 1024;
interface SpriteTexture {
  texture: WebGLTexture;
  bytes: number;
  frame: number;
}
interface PreparedSource {
  ready: Promise<void>;
  bitmap?: ImageBitmap;
  shared?: boolean;
}
interface DrawingState {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  globalAlpha: number;
  globalCompositeOperation: GlobalCompositeOperation;
  shadowBlur: number;
  shadowColor: string;
}
interface Batch {
  first: SpriteImage;
  next: SpriteImage;
  start: number;
  count: number;
}
const initialState = (): DrawingState => ({
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
  globalAlpha: 1,
  globalCompositeOperation: 'source-over',
  shadowBlur: 0,
  shadowColor: 'transparent',
});
const corners = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1];

/** Records source-over sprite quads and preserves their original painter order. */
export class ActionSpriteCommands implements ActionDrawContext {
  private state = initialState();
  private stack: DrawingState[] = [];
  private savedStates: DrawingState[] = [];
  private separateBatch = false;
  vertices = new Float32Array(48 * 128);
  length = 0;
  batches: Batch[] = [];
  supported = true;

  // Path effects use the existing native Canvas fallback instead of sprite quads.
  lineWidth = 1;
  strokeStyle: string | CanvasGradient | CanvasPattern = '#000';
  lineCap: CanvasLineCap = 'butt';
  lineJoin: CanvasLineJoin = 'miter';
  beginPath(): void {
    this.supported = false;
  }
  moveTo(_x: number, _y: number): void {
    this.supported = false;
  }
  lineTo(_x: number, _y: number): void {
    this.supported = false;
  }
  stroke(): void {
    this.supported = false;
  }

  reset(ratio: number): void {
    this.state = initialState();
    this.state.a = this.state.d = ratio;
    this.stack.length = 0;
    this.length = 0;
    this.batches.length = 0;
    this.supported = true;
    this.separateBatch = false;
  }
  breakBatch(): void {
    this.separateBatch = true;
  }
  /** Includes only retained vertices, including after a native action rolls back its batch. */
  bounds(width: number, height: number): SpriteRectangle | undefined {
    if (!this.length) return;
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    for (let i = 0; i < this.length; i += 8) {
      const x = this.vertices[i],
        y = this.vertices[i + 1];
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
    left = Math.max(0, Math.floor(left) - 2);
    top = Math.max(0, Math.floor(top) - 2);
    right = Math.min(width, Math.ceil(right) + 2);
    bottom = Math.min(height, Math.ceil(bottom) + 2);
    return right > left && bottom > top
      ? { x: left, y: top, width: right - left, height: bottom - top }
      : undefined;
  }
  get globalAlpha() {
    return this.state.globalAlpha;
  }
  set globalAlpha(value: number) {
    if (Number.isFinite(value) && value >= 0 && value <= 1) this.state.globalAlpha = value;
  }
  get globalCompositeOperation() {
    return this.state.globalCompositeOperation;
  }
  set globalCompositeOperation(value: GlobalCompositeOperation) {
    this.state.globalCompositeOperation = value;
    if (value !== 'source-over') this.supported = false;
  }
  get shadowBlur() {
    return this.state.shadowBlur;
  }
  set shadowBlur(value: number) {
    if (Number.isFinite(value) && value >= 0) this.state.shadowBlur = value;
  }
  get shadowColor() {
    return this.state.shadowColor;
  }
  set shadowColor(value: string) {
    this.state.shadowColor = value;
  }
  save(): void {
    const next = this.savedStates[this.stack.length] ?? initialState();
    this.savedStates[this.stack.length] = next;
    Object.assign(next, this.state);
    this.stack.push(this.state);
    this.state = next;
  }
  restore(): void {
    this.state = this.stack.pop() ?? this.state;
  }
  translate(x: number, y: number): void {
    const s = this.state;
    s.e += s.a * x + s.c * y;
    s.f += s.b * x + s.d * y;
  }
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void {
    Object.assign(this.state, { a, b, c, d, e, f });
  }
  scale(x: number, y: number): void {
    this.state.a *= x;
    this.state.b *= x;
    this.state.c *= y;
    this.state.d *= y;
  }
  rotate(angle: number): void {
    const s = this.state,
      cosine = Math.cos(angle),
      sine = Math.sin(angle);
    const { a, b, c, d } = s;
    s.a = a * cosine + c * sine;
    s.b = b * cosine + d * sine;
    s.c = c * cosine - a * sine;
    s.d = d * cosine - b * sine;
  }
  drawImage(image: CanvasImageSource, dx: number, dy: number): void;
  drawImage(image: CanvasImageSource, dx: number, dy: number, dw: number, dh: number): void;
  drawImage(
    image: CanvasImageSource,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
  drawImage(image: CanvasImageSource, ...values: number[]): void {
    if (!(image instanceof HTMLImageElement || image instanceof HTMLCanvasElement)) {
      this.supported = false;
      return;
    }
    let rect: SpriteRectangle = { x: 0, y: 0, width: image.width, height: image.height };
    let x = values[0],
      y = values[1],
      width = values[2] ?? image.width,
      height = values[3] ?? image.height;
    if (values.length === 8) {
      rect = { x: values[0], y: values[1], width: values[2], height: values[3] };
      [x, y, width, height] = values.slice(4);
    }
    const sample = { image, rect };
    this.drawSprite(sample, sample, 0, x, y, width, height);
  }
  drawSprite = (
    first: ActionSpriteSample,
    next: ActionSpriteSample,
    mix: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void => {
    const s = this.state;
    if (s.shadowColor !== 'transparent') this.supported = false;
    if (s.globalAlpha <= 0 || !width || !height) return;
    if (this.length + 48 > this.vertices.length) {
      const larger = new Float32Array(this.vertices.length * 2);
      larger.set(this.vertices);
      this.vertices = larger;
    }
    const previous = this.batches.at(-1);
    if (!this.separateBatch && previous?.first === first.image && previous.next === next.image)
      previous.count += 6;
    else
      this.batches.push({ first: first.image, next: next.image, start: this.length / 8, count: 6 });
    this.separateBatch = false;
    for (let index = 0; index < corners.length; index += 2) {
      const u = corners[index],
        v = corners[index + 1];
      const px = x + u * width,
        py = y + v * height;
      const offset = this.length;
      this.vertices[offset] = s.a * px + s.c * py + s.e;
      this.vertices[offset + 1] = s.b * px + s.d * py + s.f;
      this.vertices[offset + 2] = (first.rect.x + u * first.rect.width) / first.image.width;
      this.vertices[offset + 3] = (first.rect.y + v * first.rect.height) / first.image.height;
      this.vertices[offset + 4] = (next.rect.x + u * next.rect.width) / next.image.width;
      this.vertices[offset + 5] = (next.rect.y + v * next.rect.height) / next.image.height;
      this.vertices[offset + 6] = s.globalAlpha;
      this.vertices[offset + 7] = mix;
      this.length += 8;
    }
  };
}

function submitActionProgram(canvas: HTMLCanvasElement, background: boolean) {
  const gl = acquireGLContext(canvas, 'webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    depth: false,
    stencil: false,
  });
  if (!gl) return;
  const controller = new AbortController();
  const preparation = startGLProgram(gl, vertexSource, fragmentSource, controller.signal, background);
  if (!preparation) {
    releaseGLContext(gl);
    return;
  }
  return { canvas, gl, preparation, controller };
}

/** One context for all combat action sprites, with immutable source textures. */
export function createActionSpriteRenderer(
  canvas: HTMLCanvasElement,
  submitted = submitActionProgram(canvas, false),
) {
  if (!submitted) return;
  const { gl } = submitted;
  const textures = new Map<SpriteImage, SpriteTexture>();
  const preparedSources = new Map<SpriteImage, PreparedSource>();
  const sourceSizes = new WeakMap<SpriteImage, number>();
  const warmingSources = new WeakMap<SpriteImage, Promise<void>>();
  const uploads: (() => void)[] = [];
  let uploadScheduled = false;
  const scheduleUpload = () => {
    if (uploadScheduled || !uploads.length) return;
    uploadScheduled = true;
    const run = () => {
      uploadScheduled = false;
      uploads.shift()?.();
      scheduleUpload();
    };
    // Start the next deadline after the previous upload. A batch of expired
    // idle callbacks must not flush every cold atlas in a single long task.
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 100 });
    else setTimeout(run, 0);
  };
  let lost = false;
  let preparedBytes = 0;
  let decodingBytes = 0;
  let activeDecodes = 0;
  const waitingDecodes: { bytes: number; start: () => void }[] = [];
  const startDecodes = () => {
    while (waitingDecodes.length && (lost || activeDecodes < 4)) {
      const next = waitingDecodes[0];
      if (!lost && decodingBytes + next.bytes > textureCacheBytes) break;
      waitingDecodes.shift();
      decodingBytes += next.bytes;
      activeDecodes++;
      next.start();
    }
  };
  let residentBytes = 0;
  let renderedFrame = 0;
  const decodeController = new AbortController();
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    decodeController.abort();
    startDecodes();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  try {
    program = submitted.preparation.complete();
    if (!program) throw new Error('Combat sprite program failed.');
    buffer = gl.createBuffer();
    vao = gl.createVertexArray();
    if (!buffer || !vao) throw new Error('Combat sprite buffer unavailable.');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [index, name] of ['a_position', 'a_uv', 'a_nextUv', 'a_blend'].entries()) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 32, index * 8);
    }
  } catch (error: unknown) {
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    if (vao) gl.deleteVertexArray(vao);
    releaseGLContext(gl);
    console.warn('Combat sprite batching unavailable', error);
    return;
  }
  const size = gl.getUniformLocation(program, 'u_size');
  const origin = gl.getUniformLocation(program, 'u_origin');
  const imageUniform = gl.getUniformLocation(program, 'u_image');
  const nextUniform = gl.getUniformLocation(program, 'u_nextImage');
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  // This limit is constant for the context. Querying it after each upload
  // forces another GPU round trip while cold combat art is being prepared.
  const anisotropyLimit: unknown = anisotropy
    ? gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
    : 1;
  const maxAnisotropy = typeof anisotropyLimit === 'number' ? anisotropyLimit : 1;
  const releaseSource = (image: SpriteImage, source: PreparedSource): void => {
    if (source.bitmap) {
      preparedBytes -= source.bitmap.width * source.bitmap.height * 4;
      if (!source.shared) source.bitmap.close();
    }
    preparedSources.delete(image);
  };
  const prepareSource = (image: SpriteImage, maxSize = Infinity): Promise<void> => {
    sourceSizes.set(image, Math.min(sourceSizes.get(image) ?? Infinity, maxSize));
    maxSize = sourceSizes.get(image) ?? maxSize;
    if (lost || textures.has(image) || typeof createImageBitmap !== 'function')
      return Promise.resolve();
    const existing = preparedSources.get(image);
    if (existing) return existing.ready;
    const entry: PreparedSource = { ready: Promise.resolve() };
    preparedSources.set(image, entry);
    // Concurrent warmups share one decode budget. Checking only finished bitmaps
    // lets every atlas allocate its pixels before the cache can evict anything.
    const width =
      image instanceof HTMLImageElement ? image.naturalWidth || image.width : image.width;
    const height =
      image instanceof HTMLImageElement ? image.naturalHeight || image.height : image.height;
    const bytes = Math.min(textureCacheBytes, Math.max(1, width * height * 4));
    entry.ready = new Promise<void>((start) => {
      waitingDecodes.push({ bytes, start });
      startDecodes();
    })
      .then(async () => {
        if (lost) return;
        // Decoding an HTMLImageElement again can synchronously restore pixels
        // evicted from Chromium's decode cache. Encoded bytes let the bitmap
        // decoder do that work off the main thread, as for avatar textures.
        const shared = getCombatBitmap(image);
        if (shared && Math.max(shared.width, shared.height) <= maxSize) {
          entry.shared = true;
          return shared;
        }
        let source: Blob | SpriteImage | ImageBitmap = shared ?? image;
        const url = image instanceof HTMLImageElement ? image.currentSrc || image.src : undefined;
        // The custom portrait loader revokes blob URLs once their image is ready.
        if (source === image && url && !url.startsWith('blob:')) {
          const response = await fetch(url, { signal: decodeController.signal });
          if (!response.ok) throw new Error('Combat sprite source unavailable.');
          source = await response.blob();
          if (lost) return;
        }
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        return createImageBitmap(source, {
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
      })
      .then((bitmap) => {
        if (!bitmap) return;
        if (lost || preparedSources.get(image) !== entry) {
          if (!entry.shared) bitmap.close();
          return;
        }
        entry.bitmap = bitmap;
        preparedBytes += bitmap.width * bitmap.height * 4;
        // Sources only bridge preparation and upload. Bound unused prepared art
        // separately from GPU residency, and retain the original as a fallback.
        for (const [oldImage, oldSource] of preparedSources) {
          if (preparedBytes <= textureCacheBytes) break;
          if (oldSource.bitmap) releaseSource(oldImage, oldSource);
        }
      })
      .catch(() => {
        if (preparedSources.get(image) === entry) preparedSources.delete(image);
      })
      .finally(() => {
        decodingBytes -= bytes;
        activeDecodes--;
        startDecodes();
      });
    return entry.ready;
  };
  const bindImage = (image: SpriteImage, unit: number): void => {
    gl.activeTexture(unit);
    let entry = textures.get(image);
    if (!entry) {
      const created = gl.createTexture();
      if (!created) throw new Error('Combat sprite texture unavailable.');
      const source = preparedSources.get(image);
      const pixels = source?.bitmap ?? combatDrawSource(image);
      // Prepared canvas frames are isolated from their sheet neighbours, so
      // minification can use mipmaps without bleeding across animation frames.
      const mipmaps = image instanceof HTMLCanvasElement;
      entry = {
        texture: created,
        bytes: Math.ceil(pixels.width * pixels.height * 4 * (mipmaps ? 4 / 3 : 1)),
        frame: renderedFrame,
      };
      textures.set(image, entry);
      residentBytes += entry.bytes;
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        if (mipmaps) {
          gl.generateMipmap(gl.TEXTURE_2D);
          if (anisotropy)
            gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, maxAnisotropy);
        }
      } finally {
        // Retain smaller battle sources within the existing bitmap budget. If their
        // texture is evicted, uploading the full original atlas would undo the saving.
        if (source && pixels.width === image.width && pixels.height === image.height)
          releaseSource(image, source);
      }
    } else {
      entry.frame = renderedFrame;
      textures.delete(image);
      textures.set(image, entry);
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    }
  };
  return {
    commands: new ActionSpriteCommands(),
    async prepareSources(images: readonly SpriteImage[], maxSize?: number): Promise<void> {
      await Promise.all(images.map((image) => prepareSource(image, maxSize)));
      if (maxSize === undefined) return;
      // Readiness includes GPU upload, so a prepared cast cannot move the same
      // driver work back into its first animation frame. Share concurrent warmups.
      await Promise.all(
        images.map((image) => {
          if (lost || textures.has(image)) return;
          const pending = warmingSources.get(image);
          if (pending) return pending;
          const ready = new Promise<void>((resolve) => {
            const upload = () => {
              warmingSources.delete(image);
              const bitmap = preparedSources.get(image)?.bitmap;
              try {
                if (
                  !lost &&
                  !textures.has(image) &&
                  bitmap &&
                  residentBytes + bitmap.width * bitmap.height * 4 <= textureCacheBytes
                )
                  bindImage(image, gl.TEXTURE0);
              } catch (error: unknown) {
                console.warn('Combat texture preparation failed', error);
              } finally {
                resolve();
              }
            };
            uploads.push(upload);
            scheduleUpload();
          });
          warmingSources.set(image, ready);
          return ready;
        }),
      );
    },
    render(
      commands: ActionSpriteCommands,
      frame = renderedFrame + 1,
      preparedOnly = false,
      region?: SpriteRectangle,
    ): boolean {
      if (lost || gl.isContextLost() || !commands.supported) return false;
      if (preparedOnly) {
        let ready = true;
        for (const batch of commands.batches)
          for (const image of [batch.first, batch.next]) {
            if (textures.has(image) || preparedSources.get(image)?.bitmap) continue;
            void prepareSource(image, sourceSizes.get(image));
            ready = false;
          }
        if (!ready) return false;
      }
      renderedFrame = frame;
      const width = region?.width ?? canvas.width,
        height = region?.height ?? canvas.height;
      gl.viewport(0, canvas.height - height, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        commands.vertices.subarray(0, commands.length),
        gl.DYNAMIC_DRAW,
      );
      gl.uniform2f(size, width, height);
      gl.uniform2f(origin, region?.x ?? 0, region?.y ?? 0);
      gl.uniform1i(imageUniform, 0);
      gl.uniform1i(nextUniform, 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const batch of commands.batches) {
        bindImage(batch.first, gl.TEXTURE0);
        bindImage(batch.next, gl.TEXTURE1);
        gl.drawArrays(gl.TRIANGLES, batch.start, batch.count);
      }
      // Keep the current scene intact. Retire older textures only between frames.
      for (const [image, entry] of textures) {
        if (residentBytes <= textureCacheBytes) break;
        if (entry.frame === renderedFrame) continue;
        gl.deleteTexture(entry.texture);
        residentBytes -= entry.bytes;
        textures.delete(image);
      }
      return true;
    },
    dispose(): void {
      lost = true;
      decodeController.abort();
      startDecodes();
      while (uploads.length) uploads.shift()?.();
      canvas.removeEventListener('webglcontextlost', onLost);
      for (const entry of textures.values()) gl.deleteTexture(entry.texture);
      textures.clear();
      for (const [image, source] of preparedSources) releaseSource(image, source);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      releaseGLContext(gl);
    },
  };
}

let cached:
  | {
      canvas: HTMLCanvasElement;
      renderer: NonNullable<ReturnType<typeof createActionSpriteRenderer>>;
    }
  | undefined;
let unavailable = false;
let pendingProgram: ReturnType<typeof submitActionProgram>;

/** Submit shader compilation while combat art loads. The first cast uses the same context. */
export function preloadActionProgram(): void {
  if (cached || pendingProgram || unavailable) return;
  pendingProgram = submitActionProgram(document.createElement('canvas'), true);
}

export function acquireActionSpriteRenderer() {
  if (!cached && !unavailable) {
    const canvas = pendingProgram?.canvas ?? document.createElement('canvas');
    const renderer = createActionSpriteRenderer(canvas, pendingProgram);
    pendingProgram = undefined;
    if (renderer) cached = { canvas, renderer };
    else unavailable = true;
  }
  return cached;
}

export function clearActionSpriteRenderer(): void {
  if (pendingProgram) {
    const { gl, controller, preparation } = pendingProgram;
    controller.abort();
    const linked = preparation.complete();
    if (linked) gl.deleteProgram(linked);
    releaseGLContext(gl);
    pendingProgram = undefined;
  }
  cached?.canvas.remove();
  cached?.renderer.dispose();
  cached = undefined;
  unavailable = false;
}

export function disableActionSpriteRenderer(): void {
  clearActionSpriteRenderer();
  unavailable = true;
}
