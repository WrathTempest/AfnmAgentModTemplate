import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createContinuousShadow, type ContinuousLightingFrame } from './ContinuousShadow';

interface GlCall {
  name: string;
  args: unknown[];
}
let calls: GlCall[], failCompilation: boolean;
let surfaces: TestSurface[];
function mockWebGL() {
  const constants = new Map<string, number>();
  const constant = (name: string): number => {
    if (!constants.has(name)) constants.set(name, constants.size + 100);
    return constants.get(name) ?? 0;
  };
  return new Proxy(
    {},
    {
      get(_target, property) {
        const name = String(property);
        if (/^[A-Z0-9_]+$/.test(name)) return constant(name);
        return (...args: unknown[]) => {
          calls.push({ name, args });
          if (name.startsWith('create')) return {};
          if (name === 'getShaderParameter' || name === 'getProgramParameter')
            return !failCompilation;
          if (name === 'getUniformLocation') return { name: args[1] };
          if (name === 'getAttribLocation') return 0;
          if (name === 'getExtension') return { loseContext() {} };
          if (name === 'checkFramebufferStatus') return constant('FRAMEBUFFER_COMPLETE');
          if (name === 'isContextLost') return false;
          return undefined;
        };
      },
    },
  );
}
class TestSurface extends EventTarget {
  width = 512;
  height = 512;
  getContext() {
    return gl;
  }
}
let gl: ReturnType<typeof mockWebGL>;
const count = (name: string): number => calls.filter((call) => call.name === name).length;
const frame = (): ContinuousLightingFrame => ({
  width: 1200,
  height: 850,
  viewX: 0,
  viewY: 0,
  scale: 1.5,
  time: 2000,
  motion: false,
  pointer: { x: 400, y: 300, strength: 0.65 },
  lights: [],
  stone: {
    count: 1,
    revision: 1,
    depths: document.createElement('canvas'),
    grain: undefined,
    materialCount: 0,
  },
});
beforeEach(() => {
  calls = [];
  surfaces = [];
  failCompilation = false;
  gl = mockWebGL();
  vi.stubGlobal('window', { devicePixelRatio: 1 });
  vi.stubGlobal('HTMLImageElement', class {});
  vi.stubGlobal('document', {
    createElement: () => {
      const surface = new TestSurface();
      surfaces.push(surface);
      return surface;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('mine backdrop GPU lifecycle', () => {
  it('filters each material bake once and reuses it while the cursor moves', () => {
    const renderer = createContinuousShadow('yinying');
    if (!renderer) throw new Error('Mock GPU failed to initialize');
    const detail = document.createElement('canvas'),
      input = frame();
    expect(renderer.render(detail, input, false)).toBeDefined();
    expect(count('createProgram')).toBe(3);
    expect(count('createTexture')).toBe(9);
    expect(count('drawArrays')).toBe(3);
    expect(renderer.diagnostics()).toMatchObject({
      outputWidth: 1200,
      outputHeight: 850,
      detailUploads: 1,
    });
    const uploads = count('texImage2D');
    renderer.render(detail, { ...input, pointer: { ...input.pointer, x: 500 } }, false);
    expect(count('drawArrays')).toBe(4);
    expect(count('texImage2D')).toBe(uploads);
    expect(renderer.diagnostics().materialRenders).toBe(1);
    renderer.render(detail, { ...input, motion: true, time: input.time + 200 }, false);
    expect(count('drawArrays')).toBe(7);
    expect(count('texImage2D')).toBe(uploads);
    expect(renderer.diagnostics().materialRenders).toBe(2);
    renderer.dispose();
    expect(count('deleteProgram')).toBe(3);
    expect(count('deleteTexture')).toBe(9);
  });

  it('falls back during context loss and requests a rebuild after restoration', () => {
    const invalidate = vi.fn(),
      restore = vi.fn();
    const renderer = createContinuousShadow('yumai', invalidate, restore);
    if (!renderer) throw new Error('Mock GPU failed to initialize');
    const surface = surfaces[0],
      detail = document.createElement('canvas');
    surface?.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    expect(renderer.render(detail, frame(), false)).toBeUndefined();
    expect(invalidate).toHaveBeenCalledOnce();
    surface?.dispatchEvent(new Event('webglcontextrestored'));
    expect(restore).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledTimes(2);
    renderer.dispose();
    surface?.dispatchEvent(new Event('webglcontextrestored'));
    expect(restore).toHaveBeenCalledOnce();
  });

  it('recentres before the clamped filter boundary reaches the visible map', () => {
    const renderer = createContinuousShadow('yinying');
    if (!renderer) throw new Error('Mock GPU failed to initialize');
    const detail = document.createElement('canvas'),
      input = frame();
    renderer.render(detail, input, false);
    const uniform = (name: string) =>
      calls.find((call) => {
        const location = call.args[0];
        return (
          typeof location === 'object' &&
          location !== null &&
          'name' in location &&
          location.name === name
        );
      });
    const origin = uniform('uOrigin')?.args[1],
      step = uniform('uStep')?.args[1];
    if (typeof origin !== 'number' || typeof step !== 'number')
      throw new Error('Missing material lattice');
    renderer.render(detail, { ...input, viewX: (origin + 3) * step }, false);
    expect(renderer.diagnostics().materialRenders).toBe(1);
    renderer.render(detail, { ...input, viewX: (origin + 1) * step }, false);
    expect(renderer.diagnostics().materialRenders).toBe(2);
    renderer.dispose();
  });

  it('releases partial resources when shader compilation fails', () => {
    failCompilation = true;
    expect(createContinuousShadow('yinying')).toBeUndefined();
    expect(count('deleteShader')).toBe(count('createShader'));
    expect(count('deleteTexture')).toBe(count('createTexture'));
    expect(count('deleteBuffer')).toBe(count('createBuffer'));
    expect(count('deleteFramebuffer')).toBe(count('createFramebuffer'));
  });
});

it('uploads vault artwork only when it changes, not when the cursor moves', () => {
  const renderer = createContinuousShadow('yinying');
  if (!renderer) throw new Error('Mock GPU failed to initialize');
  const detail = document.createElement('canvas');
  const artwork = { canvas: document.createElement('canvas'), revision: 1 };
  const input = { ...frame(), artwork };
  const uploads = () =>
    calls.filter((call) => call.name === 'texImage2D' && call.args.includes(artwork.canvas)).length;
  renderer.render(detail, input, false);
  expect(uploads()).toBe(1);
  renderer.render(detail, { ...input, pointer: { x: 700, y: 450, strength: 0.65 } }, false);
  expect(uploads()).toBe(1);
  artwork.revision++;
  renderer.render(detail, input, false);
  expect(uploads()).toBe(2);
  renderer.dispose();
});
