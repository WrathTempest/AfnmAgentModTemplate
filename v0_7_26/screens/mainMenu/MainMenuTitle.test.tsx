// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MainMenuTitle } from './MainMenuTitle';

let language = 'en';
const cached = new Map<string, HTMLImageElement>();
const pending = new Map<string, (image: HTMLImageElement) => void>();
vi.mock('../../components/contexts/translation/useTranslation', () => ({
  useTranslation: () => ({ language, t: (text: string) => text }),
}));
vi.mock('./mainMenuTitleAssets', () => ({
  getMainMenuTitleImage: (language: string) => `/title-${language}.png`,
  getPreloadedMainMenuTitle: (language: string) => cached.get(language),
  preloadMainMenuTitle: (language: string) =>
    new Promise<HTMLImageElement>((resolve) => pending.set(language, resolve)),
}));
vi.mock('./TitleShimmer', () => ({
  TitleShimmer: ({ image }: { image: string }) => <div data-testid="shimmer" data-image={image} />,
}));

afterEach(() => {
  cleanup();
  language = 'en';
  cached.clear();
  pending.clear();
});

function decodedImage(language: string) {
  const image = document.createElement('img');
  image.src = `/title-${language}.png`;
  return image;
}

it('attaches the preloaded image before showing the shimmer and reuses it on return', async () => {
  const first = render(<MainMenuTitle />);
  expect(first.queryByTestId('shimmer')).toBeNull();
  const image = decodedImage('en');
  cached.set('en', image);
  await act(async () => pending.get('en')?.(image));
  expect(first.getByRole('img')).toBe(image);
  expect(first.queryByTestId('shimmer')).not.toBeNull();
  first.unmount();
  const returned = render(<MainMenuTitle />);
  expect(returned.getByRole('img')).toBe(image);
  expect(returned.queryByTestId('shimmer')).not.toBeNull();
});

it('does not attach an older language when its preload finishes', async () => {
  const view = render(<MainMenuTitle />);
  language = 'fr';
  view.rerender(<MainMenuTitle />);
  await act(async () => pending.get('en')?.(decodedImage('en')));
  expect(view.queryByRole('img')).toBeNull();
  expect(view.queryByTestId('shimmer')).toBeNull();
  const french = decodedImage('fr');
  await act(async () => pending.get('fr')?.(french));
  expect(view.getByRole('img')).toBe(french);
  expect(view.queryByTestId('shimmer')?.getAttribute('data-image')).toBe('/title-fr.png');
});
