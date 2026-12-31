import { getBattleArtImage } from './battleArtImages';

const images = new Map<string, HTMLImageElement>();

/** Keep decoded art icons ready when the player changes their selected build. */
export function preloadBattleIcons(urls: string[]): void {
  const active = new Set(urls.map(getBattleArtImage));
  for (const url of images.keys()) if (!active.has(url)) images.delete(url);
  for (const url of active) {
    if (images.has(url)) continue;
    const image = new Image();
    images.set(url, image);
    image.decoding = 'async';
    image.loading = 'eager';
    image.fetchPriority = 'high';
    image.onerror = () => {
      images.delete(url);
    };
    image.src = url;
    void image.decode().catch(() => undefined);
  }
}
