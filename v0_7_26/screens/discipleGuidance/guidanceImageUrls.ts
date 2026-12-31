import type { EntityImage, ImagePack } from '../../types/entityImage';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';

const isAbsoluteUrl = /^(?:[a-z][a-z\d+.-]*:|\/|\.\.?\/)/i;

const assetName = (url: string): string | undefined =>
  url
    .split(/[?#]/, 1)[0]
    .split('/')
    .pop()
    ?.replace(/\.[^.]+$/, '');

const bundledGuidanceAssets = Object.values(sectDiscipleVisuals).flatMap((visuals) => [
  visuals.image,
  visuals.hitImage,
  visuals.aggressiveImage,
]);

export const getGuidanceAssetUrl = (url: string): string => {
  if (isAbsoluteUrl.test(url)) return url;
  const name = assetName(url);
  const bundledUrl = bundledGuidanceAssets.find((asset) => assetName(asset) === name) ?? url;
  return isAbsoluteUrl.test(bundledUrl) ? bundledUrl : `./${bundledUrl}`;
};

const normalizePack = (pack: ImagePack): ImagePack => ({
  ...pack,
  ...(pack.idle && { idle: getGuidanceAssetUrl(pack.idle) }),
  ...(pack.hit && { hit: getGuidanceAssetUrl(pack.hit) }),
  ...(pack.aggressive && { aggressive: getGuidanceAssetUrl(pack.aggressive) }),
  ...(pack.offensive && { offensive: getGuidanceAssetUrl(pack.offensive) }),
});

export const normalizeGuidanceEntityImage = (
  images: EntityImage | undefined,
): EntityImage | undefined => {
  if (!images) return undefined;
  return {
    ...normalizePack(images),
    ...(images.variants && { variants: images.variants.map(normalizePack) }),
  };
};
