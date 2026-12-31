// @vitest-environment jsdom
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EventCharacterSprite } from './EventCharacterSprite';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderSprite() {
  const loading: HTMLImageElement[] = [];
  vi.stubGlobal('Image', function () {
    const image = document.createElement('img');
    loading.push(image);
    return image;
  });
  const sprite = (image: string, active = true) => (
    <EventCharacterSprite image={image} active={active} />
  );
  const { container, rerender } = render(sprite('default.png'));
  const bounce = vi.fn();
  const layers = container.querySelector('img')?.parentElement;
  if (!layers) throw new Error('Missing sprite layers');
  Object.defineProperty(layers, 'animate', { value: bounce });
  return {
    bounce,
    images: () => Array.from(container.querySelectorAll('img'), (img) => img.getAttribute('src')),
    change: (image: string, active = true) => rerender(sprite(image, active)),
    load: (index: number) =>
      act(() => {
        loading[index].dispatchEvent(new Event('load'));
      }),
  };
}

it('holds the old sprite until ready, crossfades both layers and settles on the new pose', async () => {
  const { change, images, load, bounce } = renderSprite();
  change('blushing.png');
  expect(images()).toEqual(['default.png']);
  load(0);
  expect(images()).toEqual(['default.png', 'blushing.png']);
  await waitFor(() => expect(images()).toEqual(['blushing.png']));
  change('blushing.png');
  expect(bounce).toHaveBeenCalledTimes(1);
});

it('ignores a slow load from a skipped line and keeps an inactive speaker still', async () => {
  const { change, images, load, bounce } = renderSprite();
  change('smiling.png');
  change('stern.png');
  load(1);
  load(0);
  await waitFor(() => expect(images()).toEqual(['stern.png']));
  change('default.png', false);
  load(2);
  await waitFor(() => expect(images()).toEqual(['default.png']));
  expect(bounce).toHaveBeenCalledTimes(1);
});
