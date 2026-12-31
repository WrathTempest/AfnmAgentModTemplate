// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ArenaOverlayMaterial } from './overlayMaterial';
import { acquireGLContext, releaseGLContext } from '../../../components/contexts/vfx/webglGate';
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
  STATIC_DRAW: 27,
  REPEAT: 28,
  createSampler: () => ({}),
  samplerParameteri: vi.fn(),
  bindSampler: vi.fn(),
  deleteSampler: vi.fn(),
  disable: vi.fn(),
  uniform4f: vi.fn(),
  uniform1f: vi.fn(),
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
  getError: () => 0,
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
  acquireGLContext: vi.fn(() => gl),
  releaseGLContext: vi.fn(),
}));

function bitmap(): ImageBitmap {
  return { width: 64, height: 64, close: vi.fn() };
}
function image(name: string) {
  return Object.assign(new Image(), {
    width: 64,
    height: 64,
    src: 'https://example.test/' + name + '.png',
  });
}
const crop = { x: 0, y: 0, width: 64, height: 64 };
function material() {
  const result = ArenaOverlayMaterial.create();
  if (!result) throw new Error('Expected GPU overlay');
  return result;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => bitmap()),
  );
});
afterEach(() => vi.unstubAllGlobals());

it('keeps native fallback while loading, uploads immutable sources once and reuses settled output', async () => {
  const r = material(),
    portrait = image('portrait'),
    pattern = image('pattern');
  expect(acquireGLContext).toHaveBeenLastCalledWith(
    r.canvas,
    'webgl2',
    expect.objectContaining({ preserveDrawingBuffer: true }),
  );
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(false);
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(false);
  await vi.waitFor(() => expect(gl.texImage2D).toHaveBeenCalledTimes(2));
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(true);
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(true);
  expect(gl.drawArrays).toHaveBeenCalledTimes(1);
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 2, 0.3)).toBe(true);
  expect(gl.drawArrays).toHaveBeenCalledTimes(2);
  expect(gl.uniform1f).toHaveBeenCalledWith(null, 2);
  expect(gl.texImage2D).toHaveBeenCalledTimes(2);
  r.dispose();
  expect(gl.deleteTexture).toHaveBeenCalledTimes(2);
  expect(releaseGLContext).toHaveBeenCalledTimes(1);
});

it('retains native drawing when WebGL is unavailable or lost', async () => {
  vi.mocked(acquireGLContext).mockReturnValueOnce(null);
  expect(ArenaOverlayMaterial.create()).toBeUndefined();
  const r = material(),
    portrait = image('portrait'),
    pattern = image('pattern');
  r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3);
  await vi.waitFor(() => expect(gl.texImage2D).toHaveBeenCalledTimes(2));
  const lost = new Event('webglcontextlost', { cancelable: true });
  r.canvas.dispatchEvent(lost);
  expect(lost.defaultPrevented).toBe(true);
  expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(false);
  expect(gl.drawArrays).not.toHaveBeenCalled();
  r.dispose();
});

it('can reopen a fight with an uploaded portrait after its blob URL was revoked', async () => {
  const portrait = image('uploaded');
  portrait.src = 'blob:null/already-revoked';
  const pattern = image('pattern');
  const fetchSource = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  vi.stubGlobal('fetch', fetchSource);
  for (let fight = 1; fight <= 3; fight++) {
    const r = material();
    expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(false);
    await vi.waitFor(() => expect(gl.texImage2D).toHaveBeenCalledTimes(fight * 2));
    expect(r.draw(portrait, crop, pattern, 40, 60, 120, 0, 0.3)).toBe(true);
    r.dispose();
    expect(gl.deleteTexture).toHaveBeenCalledTimes(fight * 2);
  }
  expect(fetchSource).not.toHaveBeenCalled();
});

it('closes late decoding after disposal without uploading a texture', async () => {
  const finish: ((value: ImageBitmap) => void)[] = [];
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(() => new Promise<ImageBitmap>((resolve) => finish.push(resolve))),
  );
  const r = material();
  r.draw(image('portrait'), crop, image('pattern'), 40, 60, 120, 0, 0.3);
  await vi.waitFor(() => expect(finish).toHaveLength(2));
  r.dispose();
  const a = bitmap(),
    b = bitmap();
  finish[0](a);
  finish[1](b);
  await vi.waitFor(() => expect(a.close).toHaveBeenCalledTimes(1));
  expect(b.close).toHaveBeenCalledTimes(1);
  expect(gl.texImage2D).not.toHaveBeenCalled();
});

it('logs a decode failure as text so the console can release the fight', async () => {
  vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('decode failed')));
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const r = material();
  try {
    r.draw(image('portrait'), crop, image('pattern'), 40, 60, 120, 0, 0.3);
    await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(2));
    expect(warn).toHaveBeenCalledWith(
      'Combat overlay texture retained its canvas fallback',
      'Error: decode failed',
    );
  } finally {
    r.dispose();
    warn.mockRestore();
  }
});
