// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

// Ground-mark simulation has its own tests. Loading textures does not use it.
vi.mock('./groundEffects', () => ({
  BattleGroundEffects: class {},
  groundNoise: () => 0.5,
}));

async function fixture() {
  vi.resetModules();
  const { BattleGroundRenderer } = await import('./groundEffectsRenderer');
  vi.useFakeTimers();
  const images: HTMLImageElement[] = [];
  const createElement = document.createElement.bind(document);
  let decoded: (() => void) | undefined;
  let failed: (() => void) | undefined;
  const ready = new Promise<void>((resolve, reject) => {
    decoded = resolve;
    failed = () => reject(new Error('Decode failed'));
  });
  const decode = vi.fn(() => ready);
  vi.stubGlobal('Image', function () {
    const image = createElement('img');
    Object.defineProperties(image, {
      naturalWidth: { value: 4 },
      naturalHeight: { value: 4 },
      decode: { value: decode },
    });
    images.push(image);
    return image;
  });
  const pixels = vi.fn(() => ({ data: new Uint8ClampedArray(4 * 4 * 4) }));
  vi.stubGlobal('document', {
    createElement: () => {
      const canvas = createElement('canvas');
      Object.defineProperty(canvas, 'getContext', {
        value: () => ({ drawImage: vi.fn(), getImageData: pixels }),
      });
      return canvas;
    },
  });
  const renderer = new BattleGroundRenderer();
  renderer.prepare();
  return { renderer, images, decode, decoded, failed, pixels };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('battle ground texture preparation', () => {
  it('waits for decoding, then yields between cells without duplicating pending loads', async () => {
    const { renderer, images, decode, decoded, pixels } = await fixture();
    const count = images.length;
    images[0].dispatchEvent(new Event('load'));
    renderer.prepare();
    expect(images).toHaveLength(count);
    expect(images[0].decoding).toBe('async');
    expect(decode).toHaveBeenCalledTimes(1);
    expect(pixels).not.toHaveBeenCalled();
    decoded?.();
    await Promise.resolve();
    expect(pixels).not.toHaveBeenCalled();
    await vi.runOnlyPendingTimersAsync();
    expect(pixels).toHaveBeenCalledTimes(1);
    renderer.prepare();
    expect(images).toHaveLength(count);
    await vi.runAllTimersAsync();
    expect(pixels).toHaveBeenCalledTimes(4);
    renderer.prepare();
    expect(images).toHaveLength(count);
  }, 15_000);

  it('allows a failed decode to retry without publishing a partial texture', async () => {
    const { renderer, images, failed, pixels } = await fixture();
    const count = images.length;
    images[0].dispatchEvent(new Event('load'));
    failed?.();
    await vi.runAllTimersAsync();
    expect(pixels).not.toHaveBeenCalled();
    renderer.prepare();
    expect(images).toHaveLength(count + 1);
    expect(images.at(-1)?.src).toBe(images[0].src);
  });
});
