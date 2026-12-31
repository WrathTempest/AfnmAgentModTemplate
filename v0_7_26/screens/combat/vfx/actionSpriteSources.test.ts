// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  acquireActionSpriteRenderer,
  clearActionSpriteRenderer,
  createActionSpriteRenderer,
  preloadActionProgram,
} from './actionSpriteRenderer';
import * as combatBitmap from './combatBitmap';

const gl = vi.hoisted(() => ({
  VERTEX_SHADER: 1,
  FRAGMENT_SHADER: 2,
  COMPILE_STATUS: 3,
  LINK_STATUS: 4,
  ARRAY_BUFFER: 5,
  FLOAT: 6,
  TEXTURE_2D: 7,
  TEXTURE0: 8,
  TEXTURE1: 9,
  UNPACK_PREMULTIPLY_ALPHA_WEBGL: 10,
  UNPACK_FLIP_Y_WEBGL: 11,
  TEXTURE_MIN_FILTER: 12,
  TEXTURE_MAG_FILTER: 13,
  LINEAR: 14,
  TEXTURE_WRAP_S: 15,
  TEXTURE_WRAP_T: 16,
  CLAMP_TO_EDGE: 17,
  RGBA: 18,
  UNSIGNED_BYTE: 19,
  NO_ERROR: 0,
  COLOR_BUFFER_BIT: 20,
  DYNAMIC_DRAW: 21,
  BLEND: 22,
  ONE: 23,
  ONE_MINUS_SRC_ALPHA: 24,
  TRIANGLES: 25,
  LINEAR_MIPMAP_LINEAR: 26,
  createShader: () => ({}),
  shaderSource: vi.fn(),
  compileShader: vi.fn(),
  getShaderParameter: () => true,
  deleteShader: vi.fn(),
  createProgram: () => ({}),
  attachShader: vi.fn(),
  linkProgram: vi.fn(),
  getProgramParameter: () => true,
  deleteProgram: vi.fn(),
  createBuffer: () => ({}),
  createVertexArray: () => ({}),
  bindVertexArray: vi.fn(),
  bindBuffer: vi.fn(),
  getAttribLocation: () => 0,
  enableVertexAttribArray: vi.fn(),
  vertexAttribPointer: vi.fn(),
  getUniformLocation: () => null,
  activeTexture: vi.fn(),
  createTexture: () => ({}),
  bindTexture: vi.fn(),
  pixelStorei: vi.fn(),
  texParameteri: vi.fn(),
  texParameterf: vi.fn(),
  generateMipmap: vi.fn(),
  getExtension: vi.fn((): EXT_texture_filter_anisotropic | null => null),
  getParameter: vi.fn(() => 8),
  texImage2D: vi.fn(),
  getError: vi.fn(() => 0),
  isContextLost: () => false,
  viewport: vi.fn(),
  clearColor: vi.fn(),
  clear: vi.fn(),
  useProgram: vi.fn(),
  bufferData: vi.fn(),
  uniform2f: vi.fn(),
  uniform1i: vi.fn(),
  enable: vi.fn(),
  blendFunc: vi.fn(),
  drawArrays: vi.fn(),
  deleteTexture: vi.fn(),
  deleteBuffer: vi.fn(),
  deleteVertexArray: vi.fn(),
}));
vi.mock('../../../components/contexts/vfx/webglGate', () => ({
  acquireGLContext: () => gl,
  releaseGLContext: vi.fn(),
}));

function bitmap(width = 32, height = 32): ImageBitmap {
  return { width, height, close: vi.fn() };
}
function image(size = 32) {
  return Object.assign(new Image(), { width: size, height: size });
}
function renderer() {
  const value = createActionSpriteRenderer(document.createElement('canvas'));
  if (!value) throw new Error('Expected sprite renderer');
  return value;
}
beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

it('reuses the shader program submitted by background preload on the first draw', () => {
  try {
    preloadActionProgram();
    preloadActionProgram();
    expect(gl.linkProgram).toHaveBeenCalledOnce();
    expect(acquireActionSpriteRenderer()).toBeDefined();
    expect(gl.linkProgram).toHaveBeenCalledOnce();
  } finally {
    clearActionSpriteRenderer();
  }
  expect(gl.deleteProgram).toHaveBeenCalledOnce();
});

it('uploads the shared worker bitmap without decoding or closing it', async () => {
  const prepared = bitmap();
  const lookup = vi.spyOn(combatBitmap, 'getCombatBitmap').mockReturnValue(prepared);
  const create = vi.fn();
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer();
  try {
    const source = image();
    await r.prepareSources([source]);
    r.commands.drawImage(source, 0, 0);
    expect(r.render(r.commands)).toBe(true);
    expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(prepared);
    expect(create).not.toHaveBeenCalled();
  } finally {
    r.dispose();
    lookup.mockRestore();
  }
  expect(prepared.close).not.toHaveBeenCalled();
});

it('shares preparation, uploads once and releases the bitmap immediately', async () => {
  const prepared = bitmap();
  const create = vi.fn(async () => prepared);
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer(),
    source = image();
  await Promise.all([r.prepareSources([source]), r.prepareSources([source])]);
  expect(create).toHaveBeenCalledTimes(1);
  expect(create).toHaveBeenCalledWith(source, {
    premultiplyAlpha: 'premultiply',
    imageOrientation: 'none',
  });
  r.commands.drawImage(source, 0, 0);
  r.render(r.commands);
  expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(prepared);
  expect(prepared.close).toHaveBeenCalledTimes(1);
  await r.prepareSources([source]);
  r.render(r.commands);
  expect(create).toHaveBeenCalledTimes(1);
  expect(gl.texImage2D).toHaveBeenCalledTimes(1);
  r.dispose();
});

it('keeps native uploads available if bitmap preparation fails', async () => {
  vi.stubGlobal('createImageBitmap', () => {
    throw new Error('Bitmap unsupported');
  });
  const r = renderer(),
    source = image();
  await r.prepareSources([source]);
  r.commands.drawImage(source, 0, 0);
  expect(r.render(r.commands)).toBe(true);
  expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(source);
  r.dispose();
});

it('finishes a shared GPU warmup before reporting a cast ready', async () => {
  const prepared = bitmap();
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => prepared),
  );
  const uploads: (() => void)[] = [];
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => uploads.push(callback));
  const r = renderer(),
    source = image();
  let ready = false;
  const loading = Promise.all([
    r.prepareSources([source], Infinity),
    r.prepareSources([source], Infinity),
  ]).then(() => {
    ready = true;
  });
  await vi.waitFor(() => expect(uploads).toHaveLength(1));
  expect(ready).toBe(false);
  expect(gl.texImage2D).not.toHaveBeenCalled();
  uploads[0]();
  await loading;
  expect(ready).toBe(true);
  expect(gl.texImage2D).toHaveBeenCalledOnce();
  r.commands.drawImage(source, 0, 0);
  r.render(r.commands);
  expect(gl.texImage2D).toHaveBeenCalledOnce();
  r.dispose();
});

it('does not upload a scheduled warmup after the renderer is disposed', async () => {
  const prepared = bitmap();
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => prepared),
  );
  const uploads: (() => void)[] = [];
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => uploads.push(callback));
  const r = renderer();
  const loading = r.prepareSources([image()], Infinity);
  await vi.waitFor(() => expect(uploads).toHaveLength(1));
  r.dispose();
  uploads[0]();
  await loading;
  expect(gl.texImage2D).not.toHaveBeenCalled();
  expect(prepared.close).toHaveBeenCalledOnce();
});

it('schedules cold atlases one at a time instead of expiring all uploads in one task', async () => {
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => bitmap()),
  );
  const uploads: (() => void)[] = [];
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => uploads.push(callback));
  const r = renderer();
  const loading = r.prepareSources([image(), image(), image()], Infinity);
  await vi.waitFor(() => expect(uploads).toHaveLength(1));
  for (let index = 0; index < 3; index++) {
    expect(gl.texImage2D).toHaveBeenCalledTimes(index);
    expect(uploads).toHaveLength(index + 1);
    uploads[index]();
  }
  await loading;
  expect(gl.texImage2D).toHaveBeenCalledTimes(3);
  r.dispose();
});

it('filters isolated ribbon frames without sampling neighbouring sheet frames', () => {
  const extension: EXT_texture_filter_anisotropic = {
    TEXTURE_MAX_ANISOTROPY_EXT: 0x84fe,
    MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84ff,
  };
  gl.getExtension.mockReturnValueOnce(extension);
  const r = renderer();
  expect(gl.getParameter).toHaveBeenCalledExactlyOnceWith(extension.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  gl.getParameter.mockClear();
  const frame = document.createElement('canvas');
  frame.width = 800;
  frame.height = 160;
  r.commands.drawImage(frame, 0, 0, 600, 8);
  r.commands.drawImage(image(), 0, 0);
  expect(r.render(r.commands)).toBe(true);
  expect(gl.getParameter).not.toHaveBeenCalled();
  expect(gl.getError).not.toHaveBeenCalled();
  expect(gl.generateMipmap).toHaveBeenCalledExactlyOnceWith(gl.TEXTURE_2D);
  expect(gl.texParameterf).toHaveBeenCalledWith(
    gl.TEXTURE_2D,
    extension.TEXTURE_MAX_ANISOTROPY_EXT,
    8,
  );
  expect(gl.texParameteri.mock.calls.filter((call) => call[1] === gl.TEXTURE_MIN_FILTER)).toEqual([
    [gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  ]);
  r.dispose();
});

it('decodes encoded image bytes instead of restoring an evicted image on the main thread', async () => {
  const encoded = new Blob(['encoded sprite'], { type: 'image/webp' });
  const fetchSource = vi.fn(async () => ({ ok: true, blob: async () => encoded }));
  const prepared = bitmap();
  const create = vi.fn(async () => prepared);
  vi.stubGlobal('fetch', fetchSource);
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer();
  const source = image();
  source.src = 'https://example.com/sprite.webp';
  await r.prepareSources([source]);
  expect(fetchSource).toHaveBeenCalledWith(source.src, { signal: expect.any(AbortSignal) });
  expect(create).toHaveBeenCalledWith(encoded, {
    premultiplyAlpha: 'premultiply',
    imageOrientation: 'none',
  });
  r.commands.drawImage(source, 0, 0);
  expect(r.render(r.commands)).toBe(true);
  expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(prepared);
  r.dispose();
});

it('keeps the original source if fetching encoded bytes fails', async () => {
  const create = vi.fn();
  vi.stubGlobal('fetch', async () => ({ ok: false }));
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer();
  const source = image();
  source.src = 'https://example.com/unavailable.webp';
  await r.prepareSources([source]);
  expect(create).not.toHaveBeenCalled();
  r.commands.drawImage(source, 0, 0);
  expect(r.render(r.commands)).toBe(true);
  expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(source);
  r.dispose();
});

it('prepares an uploaded portrait from the loaded image when the worker bitmap is unavailable', async () => {
  const prepared = bitmap();
  const create = vi.fn(async () => prepared);
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer();
  const source = image();
  source.src = 'blob:null/already-revoked';
  await r.prepareSources([source]);
  r.commands.drawImage(source, 0, 0);
  expect(r.render(r.commands, 1, true)).toBe(true);
  expect(create).toHaveBeenCalledWith(source, expect.anything());
  expect(gl.texImage2D.mock.calls[0]?.at(-1)).toBe(prepared);
  r.dispose();
});

it('closes a preparation that finishes after the combat renderer was disposed', async () => {
  let finish: ((value: ImageBitmap) => void) | undefined;
  vi.stubGlobal(
    'createImageBitmap',
    () =>
      new Promise<ImageBitmap>((resolve) => {
        finish = resolve;
      }),
  );
  const r = renderer(),
    prepared = bitmap();
  const ready = r.prepareSources([image()]);
  await Promise.resolve();
  r.dispose();
  finish?.(prepared);
  await ready;
  expect(prepared.close).toHaveBeenCalledTimes(1);
  expect(gl.texImage2D).not.toHaveBeenCalled();
});

it('bounds unused prepared sources and falls back to the original after eviction', async () => {
  const first = bitmap(4096, 4096),
    second = bitmap(4096, 4096);
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(second),
  );
  const r = renderer(),
    a = image(4096),
    b = image(4096);
  await r.prepareSources([a, b]);
  expect(first.close).toHaveBeenCalledTimes(1);
  expect(second.close).not.toHaveBeenCalled();
  r.commands.drawImage(a, 0, 0);
  r.commands.drawImage(b, 0, 0);
  r.render(r.commands);
  expect(gl.texImage2D.mock.calls.map((args) => args.at(-1))).toEqual([a, second]);
  expect(second.close).toHaveBeenCalledTimes(1);
  r.dispose();
});

it('shares the in-flight decode budget across simultaneous large atlas warmups', async () => {
  let finish: ((value: ImageBitmap) => void) | undefined;
  const create = vi.fn(
    () =>
      new Promise<ImageBitmap>((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal('createImageBitmap', create);
  const r = renderer();
  try {
    const first = r.prepareSources([image(4096)]);
    const second = r.prepareSources([image(4096)]);
    await Promise.resolve();
    expect(create).toHaveBeenCalledTimes(1);
    finish?.(bitmap(4096, 4096));
    await first;
    expect(create).toHaveBeenCalledTimes(2);
    finish?.(bitmap(4096, 4096));
    await second;
  } finally {
    r.dispose();
  }
});
