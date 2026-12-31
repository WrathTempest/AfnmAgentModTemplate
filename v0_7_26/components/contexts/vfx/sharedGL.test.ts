// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const gl = vi.hoisted(() => ({
  VERTEX_SHADER: 1,
  FRAGMENT_SHADER: 2,
  COMPILE_STATUS: 3,
  LINK_STATUS: 4,
  SCISSOR_TEST: 5,
  COLOR_BUFFER_BIT: 6,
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
  getExtension: vi.fn(() => ({ COMPLETION_STATUS_KHR: 123 })),
}));
vi.mock('./webglGate', () => ({ acquireGLContext: () => gl }));

let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let time = 0;
let visibility: DocumentVisibilityState = 'visible';
let intersect: (entries: { target: Element; isIntersecting: boolean }[]) => void;
const observed = new Set<Element>();

function frame() {
  time += 16;
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((callback) => callback(time));
}
function display(width = 80, height = 40) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = { clearRect: vi.fn(), drawImage: vi.fn() };
  Object.defineProperty(canvas, 'getContext', { value: () => context });
  document.body.append(canvas);
  return { canvas, context };
}
beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  frames = new Map();
  observed.clear();
  nextFrame = 0;
  time = 0;
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof intersect) {
        intersect = callback;
      }
      observe(target: Element) {
        observed.add(target);
      }
      unobserve(target: Element) {
        observed.delete(target);
      }
      disconnect() {
        observed.clear();
      }
    },
  );
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('does not set up an asynchronous effect until its shader has finished linking', async () => {
  const { registerSharedGLEffectAsync } = await import('./sharedGL');
  const { canvas } = display();
  const setup = vi.fn(() => ({}));
  const render = vi.fn();
  gl.getProgramParameter.mockReturnValue(false);
  const pending = registerSharedGLEffectAsync(
    canvas,
    { key: 'async', fragSrc: '', setup, render },
    new AbortController().signal,
  );
  frame();
  expect(setup).not.toHaveBeenCalled();
  expect(render).not.toHaveBeenCalled();
  gl.getProgramParameter.mockReturnValue(true);
  frame();
  const registration = await pending;
  expect(setup).toHaveBeenCalledOnce();
  frame();
  expect(render).toHaveBeenCalledOnce();
  registration?.dispose();
});

it('does not register an effect whose mount was cancelled during shader preparation', async () => {
  const { registerSharedGLEffectAsync } = await import('./sharedGL');
  const { canvas } = display();
  const setup = vi.fn(() => ({}));
  const abort = new AbortController();
  const pending = registerSharedGLEffectAsync(
    canvas,
    { key: 'cancelled', fragSrc: '', setup, render: vi.fn() },
    abort.signal,
  );
  abort.abort();
  expect(await pending).toBeNull();
  expect(setup).not.toHaveBeenCalled();
  expect(frames.size).toBe(0);
  expect(gl.deleteProgram).toHaveBeenCalledOnce();
});

it('retains programs across unmounts but releases instance resources and stops drawing', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const { canvas } = display();
  const teardown = vi.fn();
  const effect = { key: 'retained', fragSrc: '', setup: () => ({}), render: vi.fn(), teardown };
  registerSharedGLEffect(canvas, effect)?.dispose();
  expect(teardown).toHaveBeenCalledOnce();
  expect(gl.deleteVertexArray).toHaveBeenCalledOnce();
  expect(gl.deleteProgram).not.toHaveBeenCalled();
  expect(frames.size).toBe(0);
  registerSharedGLEffect(canvas, effect)?.dispose();
  expect(gl.linkProgram).toHaveBeenCalledOnce();
  expect(teardown).toHaveBeenCalledTimes(2);
});

it('prepares without an instance and reuses the result for synchronous registration', async () => {
  const { prepareSharedGLProgram, registerSharedGLEffect } = await import('./sharedGL');
  const effect = { key: 'preload', fragSrc: '', setup: vi.fn(), render: vi.fn() };
  const pending = prepareSharedGLProgram(effect, new AbortController().signal);
  expect(effect.setup).not.toHaveBeenCalled();
  frame();
  expect(await pending).toBe(true);
  expect(frames.size).toBe(0);
  const registration = registerSharedGLEffect(display().canvas, effect);
  expect(registration).not.toBeNull();
  expect(gl.linkProgram).toHaveBeenCalledOnce();
  registration?.dispose();
});

it('shares pending compilation and lets each consumer cancel independently', async () => {
  const { registerSharedGLEffectAsync } = await import('./sharedGL');
  const effect = { key: 'shared', fragSrc: '', setup: vi.fn(), render: vi.fn() };
  const cancelled = new AbortController();
  const first = registerSharedGLEffectAsync(display().canvas, effect, cancelled.signal);
  const second = registerSharedGLEffectAsync(
    display().canvas,
    effect,
    new AbortController().signal,
  );
  expect(gl.linkProgram).toHaveBeenCalledOnce();
  cancelled.abort();
  expect(await first).toBeNull();
  expect(gl.deleteProgram).not.toHaveBeenCalled();
  frame();
  const registration = await second;
  expect(registration).not.toBeNull();
  expect(effect.setup).toHaveBeenCalledOnce();
  registration?.dispose();
});

it('completes an in-flight warmup for a synchronous consumer without recompiling', async () => {
  const { prepareSharedGLProgram, registerSharedGLEffect } = await import('./sharedGL');
  const effect = { key: 'handoff', fragSrc: '', setup: vi.fn(), render: vi.fn() };
  const pending = prepareSharedGLProgram(effect, new AbortController().signal);
  const registration = registerSharedGLEffect(display().canvas, effect);
  expect(await pending).toBe(true);
  expect(gl.linkProgram).toHaveBeenCalledOnce();
  expect(effect.setup).toHaveBeenCalledOnce();
  registration?.dispose();
  expect(gl.deleteProgram).not.toHaveBeenCalled();
});

it('does not confuse shader variants using the same descriptive key', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const effect = { key: 'variant', fragSrc: 'first', setup: vi.fn(), render: vi.fn() };
  const first = registerSharedGLEffect(display().canvas, effect);
  const second = registerSharedGLEffect(display().canvas, { ...effect, fragSrc: 'second' });
  frame();
  const firstProgram = effect.setup.mock.calls[0]?.[1];
  const secondProgram = effect.setup.mock.calls[1]?.[1];
  expect(firstProgram).not.toBe(secondProgram);
  expect(gl.useProgram.mock.calls).toEqual([[firstProgram], [secondProgram]]);
  first?.dispose();
  second?.dispose();
});

it('evicts the oldest idle programs while protecting active and recently used programs', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const effect = { key: 'active', fragSrc: '', setup: vi.fn(), render: vi.fn() };
  const { canvas } = display();
  const active = registerSharedGLEffect(canvas, effect);
  for (let i = 0; i < 64; i++) {
    registerSharedGLEffect(canvas, { ...effect, key: `idle-${i}` })?.dispose();
  }
  registerSharedGLEffect(canvas, { ...effect, key: 'idle-0' })?.dispose();
  registerSharedGLEffect(canvas, { ...effect, key: 'overflow' })?.dispose();
  expect(gl.deleteProgram).toHaveBeenCalledExactlyOnceWith(effect.setup.mock.calls[2]?.[1]);
  registerSharedGLEffect(canvas, { ...effect, key: 'idle-0' })?.dispose();
  expect(gl.linkProgram).toHaveBeenCalledTimes(66);
  active?.dispose();
});

it('drops warm programs and pending compilations on context loss', async () => {
  const { prepareSharedGLProgram, registerSharedGLEffect } = await import('./sharedGL');
  const effect = { key: 'restored', fragSrc: '', setup: vi.fn(), render: vi.fn() };
  const registration = registerSharedGLEffect(display().canvas, effect);
  const pending = prepareSharedGLProgram(
    { ...effect, key: 'pending' },
    new AbortController().signal,
  );
  const master = document.body.querySelector('canvas[style]');
  expect(master).not.toBeNull();
  master?.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  expect(await pending).toBe(false);
  master?.dispatchEvent(new Event('webglcontextrestored'));
  frame();
  expect(gl.linkProgram).toHaveBeenCalledTimes(3);
  expect(effect.setup).toHaveBeenCalledTimes(2);
  expect(effect.render).toHaveBeenCalledOnce();
  registration?.dispose();
});

it('releases a compilation cancelled after linking but before its promise is consumed', async () => {
  const { prepareSharedGLProgram } = await import('./sharedGL');
  const controller = new AbortController();
  const pending = prepareSharedGLProgram({ key: 'race', fragSrc: '' }, controller.signal);
  frame();
  controller.abort();
  expect(await pending).toBe(false);
  expect(gl.deleteProgram).toHaveBeenCalledOnce();
});

it('suspends offscreen effects, wakes on reentry, and does no synchronous layout reads', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
  const first = display();
  const second = display();
  const render = vi.fn();
  const effect = { key: 'test', fragSrc: '', setup: () => ({}), render };
  const a = registerSharedGLEffect(first.canvas, effect);
  const b = registerSharedGLEffect(second.canvas, effect);
  expect(observed.size).toBe(2);
  frame();
  expect(render).toHaveBeenCalledTimes(2);
  intersect([{ target: first.canvas, isIntersecting: false }]);
  frame();
  expect(render).toHaveBeenCalledTimes(3);
  intersect([{ target: second.canvas, isIntersecting: false }]);
  frame();
  expect(frames.size).toBe(0);
  a?.invalidate();
  frame();
  expect(render).toHaveBeenCalledTimes(3);
  time += 10000;
  intersect([{ target: first.canvas, isIntersecting: true }]);
  frame();
  expect(render).toHaveBeenCalledTimes(4);
  expect(render.mock.calls.at(-1)?.[3].dt).toBe(0.016);
  expect(bounds).not.toHaveBeenCalled();
  a?.dispose();
  b?.dispose();
  expect(observed.size).toBe(0);
  expect(frames.size).toBe(0);
});

it('redraws an invalidated static effect once when it becomes visible', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const { canvas } = display();
  const render = vi.fn();
  const registration = registerSharedGLEffect(canvas, {
    key: 'static',
    fragSrc: '',
    setup: () => ({}),
    render,
    shouldRenderContinuously: () => false,
  });
  intersect([{ target: canvas, isIntersecting: false }]);
  registration?.invalidate();
  frame();
  expect(render).not.toHaveBeenCalled();
  intersect([{ target: canvas, isIntersecting: true }]);
  frame();
  expect(render).toHaveBeenCalledOnce();
  expect(frames.size).toBe(0);
  registration?.dispose();
});

it('renders a detached arena shader target without observing its DOM visibility', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const { canvas, context } = display();
  canvas.remove();
  const render = vi.fn();
  const registration = registerSharedGLEffect(canvas, {
    key: 'arena-avatar',
    fragSrc: '',
    setup: () => ({}),
    render,
    trackVisibility: false,
    shouldRenderContinuously: () => false,
  });
  expect(observed.has(canvas)).toBe(false);
  frame();
  expect(render).toHaveBeenCalledOnce();
  expect(context.drawImage).toHaveBeenCalledOnce();
  frame();
  expect(render).toHaveBeenCalledOnce();
  registration?.invalidate();
  frame();
  expect(render).toHaveBeenCalledTimes(2);
  registration?.dispose();
  expect(frames.size).toBe(0);
});

it('keeps rendering at the same cadence while the document is hidden', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const { canvas } = display();
  const render = vi.fn();
  const registration = registerSharedGLEffect(canvas, {
    key: 'test',
    fragSrc: '',
    setup: () => ({}),
    render,
  });
  frame();
  visibility = 'hidden';
  document.dispatchEvent(new Event('visibilitychange'));
  frame();
  expect(render).toHaveBeenCalledTimes(2);
  registration?.invalidate();
  frame();
  expect(render).toHaveBeenCalledTimes(3);
  visibility = 'visible';
  document.dispatchEvent(new Event('visibilitychange'));
  frame();
  expect(render).toHaveBeenCalledTimes(4);
  expect(render.mock.calls.at(-1)?.[3].dt).toBe(0.016);
  registration?.dispose();
  document.dispatchEvent(new Event('visibilitychange'));
  expect(frames.size).toBe(0);
});

it('limits each clear to the effect dimensions, including after a larger effect', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const render = vi.fn();
  const effect = { key: 'test', fragSrc: '', setup: () => ({}), render };
  const large = display(1000, 800);
  const small = display(80, 40);
  const a = registerSharedGLEffect(large.canvas, effect);
  const b = registerSharedGLEffect(small.canvas, effect);
  frame();
  expect(gl.scissor.mock.calls).toEqual([
    [0, 0, 1000, 800],
    [0, 0, 80, 40],
  ]);
  expect(gl.disable).toHaveBeenCalledWith(gl.SCISSOR_TEST);
  expect(small.context.drawImage).toHaveBeenCalledWith(
    expect.any(HTMLCanvasElement),
    0,
    expect.any(Number),
    80,
    40,
    0,
    0,
    80,
    40,
  );
  a?.dispose();
  b?.dispose();
});

it('draws compatible instances together before copying distinct regions', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const order: string[] = [];
  const a = display();
  const b = display();
  a.context.drawImage.mockImplementation(() => order.push('copy-a'));
  b.context.drawImage.mockImplementation(() => order.push('copy-b'));
  const effect = {
    key: 'batch',
    fragSrc: '',
    setup: () => ({}),
    canBatch: () => true,
    render: () => {
      order.push('draw');
    },
  };
  const first = registerSharedGLEffect(a.canvas, effect);
  const second = registerSharedGLEffect(b.canvas, effect);
  frame();
  expect(order).toEqual(['draw', 'draw', 'copy-a', 'copy-b']);
  expect(gl.viewport.mock.calls).toEqual([
    [0, 0, 80, 40],
    [80, 0, 80, 40],
  ]);
  expect(b.context.drawImage.mock.calls[0]?.slice(1, 5)).toEqual([80, expect.any(Number), 80, 40]);
  first?.dispose();
  second?.dispose();
});

it('flushes before an incompatible effect or reusing a full surface', async () => {
  const { registerSharedGLEffect } = await import('./sharedGL');
  const order: string[] = [];
  const displays = [display(800, 600), display(800, 600), display(80, 40), display(80, 40)];
  const registrations = displays.map(({ canvas, context }, index) => {
    context.drawImage.mockImplementation(() => order.push('copy-' + index));
    return registerSharedGLEffect(canvas, {
      key: 'batch',
      fragSrc: '',
      setup: () => ({}),
      canBatch: () => index !== 2,
      render: () => {
        order.push('draw-' + index);
      },
    });
  });
  frame();
  expect(order).toEqual([
    'draw-0',
    'copy-0',
    'draw-1',
    'copy-1',
    'draw-2',
    'copy-2',
    'draw-3',
    'copy-3',
  ]);
  const master = displays[0].context.drawImage.mock.calls[0]?.[0];
  expect(master).toBeInstanceOf(HTMLCanvasElement);
  if (!(master instanceof HTMLCanvasElement)) throw new Error('Missing master');
  expect(master.width).toBe(window.innerWidth);
  expect(master.height).toBe(window.innerHeight);
  registrations.forEach((registration) => registration?.dispose());
});
