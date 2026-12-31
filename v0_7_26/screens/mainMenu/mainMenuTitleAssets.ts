import englishTitle from '../../../steam/title-en.png';
import { preloadLocationArt } from '../../util/preloadLocationArt';

// Use the original Steam artwork, including its localized title lockups.
const titleImages = import.meta.glob<string>('../../../steam/title-*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const getMainMenuTitleImage = (language: string): string =>
  titleImages[`../../../steam/title-${language}.png`] ?? englishTitle;

// Location art has a small LRU cache; keep title bitmaps for the whole session.
const decodedTitles = new Map<string, HTMLImageElement>();

export const getPreloadedMainMenuTitle = (language: string): HTMLImageElement | undefined =>
  decodedTitles.get(getMainMenuTitleImage(language));

const titlePreloads = new Map<string, Promise<HTMLImageElement>>();

export function preloadMainMenuTitle(language: string): Promise<HTMLImageElement> {
  const source = getMainMenuTitleImage(language);
  const cached = titlePreloads.get(source);
  if (cached) return cached;
  const pending = preloadLocationArt(source)
    .then((image) => {
      decodedTitles.set(source, image);
      return image;
    })
    .catch((error: unknown) => {
      titlePreloads.delete(source);
      throw error;
    });
  titlePreloads.set(source, pending);
  return pending;
}
