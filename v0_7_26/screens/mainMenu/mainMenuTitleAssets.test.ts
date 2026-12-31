// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { preloadLocationArt } from '../../util/preloadLocationArt';
import { preloadMainMenuTitle } from './mainMenuTitleAssets';

it('retains the decoded title after location art evicts older images', async () => {
  const images: HTMLImageElement[] = [];
  const constructor = vi.spyOn(globalThis, 'Image').mockImplementation(function () {
    const image = document.createElement('img');
    image.decode = async () => {};
    images.push(image);
    return image;
  });
  try {
    const title = preloadMainMenuTitle('en');
    const titleImage = images[0];
    titleImage.dispatchEvent(new Event('load'));
    await title;
    for (let index = 0; index < 10; index++) {
      const location = preloadLocationArt(`/title-cache-location-${index}.webp`);
      images[images.length - 1].dispatchEvent(new Event('load'));
      await location;
    }
    expect(preloadMainMenuTitle('en')).toBe(title);
    expect(await preloadMainMenuTitle('en')).toBe(titleImage);
    expect(constructor).toHaveBeenCalledTimes(11);
  } finally {
    constructor.mockRestore();
  }
});
