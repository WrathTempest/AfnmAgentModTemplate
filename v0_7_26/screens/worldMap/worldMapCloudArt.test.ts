// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';

const contextDescriptor = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype,
  'getContext',
);
afterEach(() => {
  if (contextDescriptor)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', contextDescriptor);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

function artFixture() {
  const decode = vi.fn(async () => {});
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 4;
      naturalHeight = 4;
      decode = decode;
    },
  );
  vi.stubGlobal(
    'ImageData',
    class {
      constructor(
        public data: Uint8ClampedArray,
        public width: number,
        public height: number,
      ) {}
    },
  );
  const gradient = { addColorStop: vi.fn() };
  const context = {
    drawImage: vi.fn(),
    clearRect: vi.fn(),
    putImageData: vi.fn(),
    getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(64), width: 4, height: 4 })),
    save: vi.fn(),
    restore: vi.fn(),
    createLinearGradient: () => gradient,
    fillRect: vi.fn(),
  };
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
  });

  const frames = vi.fn((callback: FrameRequestCallback) => {
    queueMicrotask(() => callback(performance.now()));
    return 1;
  });
  vi.stubGlobal('requestAnimationFrame', frames);
  return { decode, frames, pixels: context.getImageData };
}

it('shares four immutable, correctly oriented layers across map mounts and yields between preparations', async () => {
  const { decode, pixels, frames } = artFixture();
  const { prepareWorldMapCloudLayers } = await import('./worldMapCloudArt');
  const first = prepareWorldMapCloudLayers();
  expect(prepareWorldMapCloudLayers()).toBe(first);
  const layers = await first;
  expect(layers).toHaveLength(4);
  expect(await prepareWorldMapCloudLayers()).toBe(layers);
  expect(decode).toHaveBeenCalledOnce();
  expect(pixels).toHaveBeenCalledTimes(5);
  expect(layers.every((layer) => layer instanceof Uint8Array)).toBe(true);
  expect(frames).toHaveBeenCalledTimes(4);
});

it('allows failed pixel preparation to be retried', async () => {
  const { pixels, decode } = artFixture();
  pixels.mockImplementationOnce(() => {
    throw new Error('Snapshot unavailable');
  });
  const { prepareWorldMapCloudLayers } = await import('./worldMapCloudArt');
  await expect(prepareWorldMapCloudLayers()).rejects.toThrow('Snapshot unavailable');
  await expect(prepareWorldMapCloudLayers()).resolves.toHaveLength(4);
  expect(decode).toHaveBeenCalledTimes(2);
});

it('flips rows and premultiplies colors without changing alpha', async () => {
  const { cloudUploadPixels } = await import('./worldMapCloudArt');
  const source = new Uint8ClampedArray([200, 100, 50, 128, 10, 20, 30, 255]);
  const pixels = cloudUploadPixels({ data: source, width: 1, height: 2, colorSpace: 'srgb' });
  expect([...pixels]).toEqual([10, 20, 30, 255, 100, 50, 25, 128]);
  expect([...source]).toEqual([200, 100, 50, 128, 10, 20, 30, 255]);
});
