import type { EntityImage } from '../types/entityImage';
import { setPreloadedAvatarTextures } from '../components/game/WebGLRenderer';
import { convertToObjectURL, getUploadedImageUrls } from './customImageUrl';

const images = new Map<string, HTMLImageElement>();

/** Retain the current player's decoded portraits and GPU textures between screens. */
export function preloadPlayerCustomImages(
  customImagePath: string | undefined,
  customImages: EntityImage | undefined,
): void {
  const urls = customImages
    ? getUploadedImageUrls(customImages)
    : customImagePath
      ? [convertToObjectURL(customImagePath)]
      : [];
  const activeUrls = new Set(urls);
  for (const url of images.keys()) {
    if (!activeUrls.has(url)) images.delete(url);
  }
  for (const url of urls) {
    if (images.has(url)) continue;
    const image = new Image();
    images.set(url, image);
    image.decoding = 'async';
    image.onload = () => {
      void image.decode().catch(() => undefined);
    };
    image.onerror = () => {
      if (images.get(url) === image) images.delete(url);
    };
    image.src = url;
  }
  setPreloadedAvatarTextures(urls);
}
