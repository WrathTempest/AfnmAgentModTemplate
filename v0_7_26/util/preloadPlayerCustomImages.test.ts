// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setPreloadedAvatarTextures } from '../components/game/WebGLRenderer';
import { preloadPlayerCustomImages } from './preloadPlayerCustomImages';

vi.mock('../components/game/WebGLRenderer', () => ({ setPreloadedAvatarTextures: vi.fn() }));

describe('player custom image preloading', () => {
  let loadedImages: HTMLImageElement[];

  beforeEach(() => {
    loadedImages = [];
    vi.spyOn(globalThis, 'Image').mockImplementation(function () {
      const image = document.createElement('img');
      image.decode = vi.fn(async () => undefined);
      loadedImages.push(image);
      return image;
    });
  });

  afterEach(() => {
    preloadPlayerCustomImages(undefined, undefined);
    vi.restoreAllMocks();
  });

  it('warms every pose and variant once, without treating metadata as an image', () => {
    const customImages = {
      idle: 'idle.webp',
      hit: 'idle.webp',
      craftingFusion: 'crafting.webp',
      variants: [{ title: 'Wounded', condition: 'hp < 10', idle: 'wounded.webp' }],
    };
    preloadPlayerCustomImages('unused-legacy.webp', customImages);
    preloadPlayerCustomImages(undefined, { ...customImages });
    expect(loadedImages.map((image) => image.getAttribute('src'))).toEqual([
      'customimg://idle.webp',
      'customimg://crafting.webp',
      'customimg://wounded.webp',
    ]);
    expect(setPreloadedAvatarTextures).toHaveBeenLastCalledWith([
      'customimg://idle.webp',
      'customimg://crafting.webp',
      'customimg://wounded.webp',
    ]);
    for (const image of loadedImages) {
      image.dispatchEvent(new Event('load'));
      expect(image.decode).toHaveBeenCalledOnce();
    }
  });

  it('supports legacy uploads and releases the previous player when images change', () => {
    preloadPlayerCustomImages('first.webp', undefined);
    preloadPlayerCustomImages('second.webp', undefined);
    expect(setPreloadedAvatarTextures).toHaveBeenLastCalledWith(['customimg://second.webp']);
    preloadPlayerCustomImages('first.webp', undefined);
    expect(loadedImages).toHaveLength(3);
  });

  it('retries failed image preloads and clears retained textures when custom images are removed', () => {
    preloadPlayerCustomImages('missing.webp', undefined);
    loadedImages[0].dispatchEvent(new Event('error'));
    preloadPlayerCustomImages('missing.webp', undefined);
    expect(loadedImages).toHaveLength(2);
    preloadPlayerCustomImages(undefined, undefined);
    expect(setPreloadedAvatarTextures).toHaveBeenLastCalledWith([]);
  });
});
