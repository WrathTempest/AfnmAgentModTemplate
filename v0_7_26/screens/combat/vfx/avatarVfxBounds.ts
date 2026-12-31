import { combatDrawSource } from './combatBitmap';
import { measureAlphaBounds, type AlphaBounds } from './alphaBounds';
import { bakedAvatarBounds } from './bakedCombatArt';

const cache = new WeakMap<HTMLImageElement, AlphaBounds | undefined>();

/** Front and back layers share one measurement of the idle silhouette. */
export function avatarVfxBounds(image: HTMLImageElement): AlphaBounds | undefined {
  if (cache.has(image)) return cache.get(image);
  const baked = bakedAvatarBounds(image);
  if (baked) {
    const bounds = baked.value && baked.value.top < baked.value.bottom ? baked.value : undefined;
    cache.set(image, bounds);
    return bounds;
  }
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.drawImage(combatDrawSource(image), 0, 0);
  const alpha = ctx.getImageData(0, 0, image.width, image.height).data;
  const measured = measureAlphaBounds(alpha, image.width, image.height, 32);
  const bounds = measured && measured.top < measured.bottom ? measured : undefined;
  cache.set(image, bounds);
  return bounds;
}
