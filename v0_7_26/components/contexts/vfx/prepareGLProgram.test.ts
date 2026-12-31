import { afterEach, expect, it, vi } from 'vitest';
import { prepareGLProgram } from './prepareGLProgram';

afterEach(() => vi.unstubAllGlobals());

function fixture(parallel = true) {
  const Context = vi.fn<new () => WebGL2RenderingContext>();
  const gl = new Context();
  const program = {};
  gl.isContextLost = vi.fn(() => false);
  gl.createShader = vi.fn(() => ({}));
  gl.createProgram = vi.fn(() => program);
  gl.shaderSource = vi.fn();
  gl.compileShader = vi.fn();
  gl.attachShader = vi.fn();
  gl.linkProgram = vi.fn();
  gl.deleteShader = vi.fn();
  gl.deleteProgram = vi.fn();
  Object.defineProperty(gl, 'getExtension', {
    value: vi.fn(() => (parallel ? { COMPLETION_STATUS_KHR: 123 } : null)),
  });
  const status = vi.fn(() => false);
  gl.getProgramParameter = status;
  gl.getProgramInfoLog = vi.fn(() => 'invalid shader');
  const frames = new Map<number, FrameRequestCallback>();
  let next = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++next, callback);
    return next;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const frame = () => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(0));
  };
  return { gl, program, status, frame, frames };
}

it('waits for parallel completion before querying link status', async () => {
  const { gl, program, status, frame } = fixture();
  const ready = prepareGLProgram(gl, '', '', new AbortController().signal);
  expect(status).not.toHaveBeenCalled();
  frame();
  expect(status.mock.calls).toEqual([[program, 123]]);
  status.mockReturnValue(true);
  frame();
  expect(await ready).toBe(program);
  expect(status).toHaveBeenLastCalledWith(program, gl.LINK_STATUS);
  expect(gl.deleteProgram).not.toHaveBeenCalled();
});

it('cancels an unfinished program and its polling frame', async () => {
  const { gl, program, status, frames } = fixture();
  const controller = new AbortController();
  const ready = prepareGLProgram(gl, '', '', controller.signal);
  controller.abort();
  expect(await ready).toBeNull();
  expect(gl.deleteProgram).toHaveBeenCalledExactlyOnceWith(program);
  expect(status).not.toHaveBeenCalled();
  expect(frames.size).toBe(0);
});

it('supports drivers without parallel compilation', async () => {
  const { gl, program, status, frame } = fixture(false);
  status.mockReturnValue(true);
  const ready = prepareGLProgram(gl, '', '', new AbortController().signal);
  expect(status).not.toHaveBeenCalled();
  frame();
  expect(await ready).toBe(program);
  expect(status).toHaveBeenCalledExactlyOnceWith(program, gl.LINK_STATUS);
});
