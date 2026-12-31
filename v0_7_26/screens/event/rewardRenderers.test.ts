// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const gl = vi.hoisted(() => ({
  VERTEX_SHADER: 1,
  FRAGMENT_SHADER: 2,
  COMPILE_STATUS: 3,
  LINK_STATUS: 4,
  SCISSOR_TEST: 5,
  COLOR_BUFFER_BIT: 6,
  TRIANGLES: 7,
  ONE: 8,
  ONE_MINUS_SRC_ALPHA: 9,
  createShader: vi.fn(() => ({})),
  shaderSource: vi.fn(),
  compileShader: vi.fn(),
  getShaderParameter: vi.fn(() => true),
  deleteShader: vi.fn(),
  createProgram: vi.fn(() => ({})),
  attachShader: vi.fn(),
  linkProgram: vi.fn(),
  getProgramParameter: vi.fn(() => true),
  deleteProgram: vi.fn(),
  createVertexArray: vi.fn(() => ({})),
  bindVertexArray: vi.fn(),
  deleteVertexArray: vi.fn(),
  viewport: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  scissor: vi.fn(),
  clearColor: vi.fn(),
  clear: vi.fn(),
  useProgram: vi.fn(),
  isContextLost: vi.fn(() => false),
  createBuffer: vi.fn(() => ({})),
  bindBuffer: vi.fn(),
  bufferData: vi.fn(),
  deleteBuffer: vi.fn(),
  getAttribLocation: vi.fn(() => 0),
  getUniformLocation: vi.fn((_program: unknown, name: string) => name),
  createTexture: vi.fn(() => ({})),
  bindTexture: vi.fn(),
  texImage2D: vi.fn(),
  texParameteri: vi.fn(),
  pixelStorei: vi.fn(),
  blendFunc: vi.fn(),
  enableVertexAttribArray: vi.fn(),
  vertexAttribPointer: vi.fn(),
  activeTexture: vi.fn(),
  uniform1i: vi.fn(),
  uniform1f: vi.fn(),
  uniform2f: vi.fn(),
  uniform3f: vi.fn(),
  drawArrays: vi.fn(),
  drawArraysInstanced: vi.fn(),
}));
vi.mock('../../components/contexts/vfx/webglGate', () => ({ acquireGLContext: () => gl }));

const images: HTMLImageElement[] = [];
const frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;

function frame() {
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(16 * nextFrame));
}

function display(size = 280) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = { clearRect: vi.fn(), drawImage: vi.fn() };
  Object.defineProperty(canvas, 'getContext', { value: () => context });
  return { canvas, context };
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  frames.clear();
  images.length = 0;
  nextFrame = 0;
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal(
    'Image',
    class extends window.Image {
      constructor() {
        super();
        images.push(this);
      }
    },
  );
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('bounds sprite work, waits for textures, and updates flight without reallocating the canvas', async () => {
  const { registerSpiritStonePile } = await import('./spiritStoneRenderer');
  const { canvas } = display();
  const width = vi.spyOn(canvas, 'width', 'set');
  const height = vi.spyOn(canvas, 'height', 'set');
  const registration = registerSpiritStonePile(canvas, {
    width: 280,
    height: 280,
    count: 1000000,
    flyT: 0,
    pileCenter: [140, 140],
    target: [60, 240],
    stoneSize: 70,
    pileRadius: 70,
    burstRadius: 240,
    rarityColor: [1, 1, 1],
    textureKind: 'spiritStone',
    crumble: false,
  });
  expect(registration).not.toBeNull();
  frame();
  expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.TRIANGLES, 0, 6, 0);
  images.forEach((image) => image.dispatchEvent(new Event('load')));
  frame();
  expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.TRIANGLES, 0, 6, 120);
  expect(gl.drawArrays).not.toHaveBeenCalled();
  expect(gl.blendFunc).toHaveBeenLastCalledWith(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  width.mockClear();
  height.mockClear();
  registration?.update({ width: 280, height: 280, flyT: 0.5, crumble: true, count: 12 });
  frame();
  expect(width).not.toHaveBeenCalled();
  expect(height).not.toHaveBeenCalled();
  expect(gl.uniform1f).toHaveBeenCalledWith('u_flyT', 0.5);
  expect(gl.uniform1f).toHaveBeenCalledWith('u_crumble', 1);
  expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.TRIANGLES, 0, 6, 12);

  registration?.update({ width: 560, count: -1 });
  frame();
  expect(width).toHaveBeenCalledExactlyOnceWith(560);
  expect(height).not.toHaveBeenCalled();
  expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.TRIANGLES, 0, 6, 0);
  registration?.dispose();
  expect(frames.size).toBe(0);
  expect(gl.deleteBuffer).toHaveBeenCalledOnce();
});

it('batches multiple item shines before copying them to separate display canvases', async () => {
  const { registerItemShine } = await import('./itemShineRenderer');
  const first = display(210);
  const second = display(210);
  const order: string[] = [];
  gl.drawArrays.mockImplementation(() => order.push('draw'));
  first.context.drawImage.mockImplementation(() => order.push('copy-first'));
  second.context.drawImage.mockImplementation(() => order.push('copy-second'));
  const a = registerItemShine(first.canvas, 210, 100 / 210, [1, 0, 0]);
  const b = registerItemShine(second.canvas, 210, 100 / 210, [0, 1, 0]);
  frame();
  expect(order).toEqual(['draw', 'draw', 'copy-first', 'copy-second']);
  expect(gl.viewport.mock.calls).toEqual([
    [0, 0, 210, 210],
    [210, 0, 210, 210],
  ]);
  expect(gl.uniform3f).toHaveBeenCalledWith('u_rarityColor', 1, 0, 0);
  expect(gl.uniform3f).toHaveBeenCalledWith('u_rarityColor', 0, 1, 0);
  a?.dispose();
  b?.dispose();
  expect(frames.size).toBe(0);
});
