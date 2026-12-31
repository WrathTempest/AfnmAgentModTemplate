// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { preloadLocationArt } from './preloadLocationArt';

it('reuses image loads and finishes decoding before the preload resolves', async () => {
  const image = document.createElement('img');
  const decode = vi.fn(async () => undefined);
  image.decode = decode;
  const constructor = vi.spyOn(globalThis, 'Image').mockImplementation(function () { return image; });
  try {
    const first = preloadLocationArt('/location-preload-test.webp');
    const second = preloadLocationArt('/location-preload-test.webp');
    expect(second).toBe(first);
    expect(constructor).toHaveBeenCalledTimes(1);
    expect(decode).not.toHaveBeenCalled();
    image.dispatchEvent(new Event('load'));
    expect(await first).toBe(image);
    expect(decode).toHaveBeenCalledTimes(1);
    expect(await preloadLocationArt('/location-preload-test.webp')).toBe(image);
    expect(constructor).toHaveBeenCalledTimes(1);
  } finally {
    constructor.mockRestore();
  }
});
