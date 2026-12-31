import type { AnimationType, EntityImage, ImagePack } from '../types/entityImage';

/**
 * Convert a stored custom-image filename into a renderable URL. Already-absolute
 * URLs (including bundled asset paths) pass through unchanged. Bare
 * filenames are served through the privileged customimg:// protocol.
 *
 * Shared by every uploaded-image source (player custom images, figment packages)
 * so the conversion rule lives in exactly one place.
 */
export const convertToObjectURL = (filename: string): string => {
  if (
    filename.startsWith('data:') ||
    filename.includes('://') ||
    filename.startsWith('/') ||
    filename.startsWith('./') ||
    filename.startsWith('../')
  )
    return filename;
  return `customimg://${filename}`;
};

const URL_SLOTS: AnimationType[] = [
  'idle',
  'hit',
  'support',
  'defensive',
  'utility',
  'offensive',
  'aggressive',
  'craftingSupport',
  'craftingStabilize',
  'craftingRefine',
  'craftingFusion',
  'dualCultivationIdle',
  'dualCultivationSatisfaction',
  'dualCultivationPain',
];

/** Include inactive variants so changing pose or condition never starts a cold load. */
export function getUploadedImageUrls(entityImage: EntityImage): string[] {
  const urls = new Set<string>();
  for (const pack of [entityImage, ...(entityImage.variants ?? [])]) {
    for (const override of pack.dualCultivationImageOverrides ?? []) {
      for (const url of [override.image, ...Object.values(override.givingImages ?? {})]) {
        if (url) urls.add(convertToObjectURL(url));
      }
    }
    for (const slot of URL_SLOTS) {
      const value = pack[slot];
      if (value) urls.add(convertToObjectURL(value));
    }
  }
  return [...urls];
}

/** Run every image-URL slot of a pack through `convertToObjectURL`, leaving
 * `condition` and any scale/offset fields untouched. */
const convertPackUrls = (pack: ImagePack): ImagePack => {
  const out: ImagePack = { ...pack };
  for (const slot of URL_SLOTS) {
    const value = pack[slot];
    if (typeof value === 'string') out[slot] = convertToObjectURL(value);
  }
  if (pack.dualCultivationImageOverrides) {
    out.dualCultivationImageOverrides = pack.dualCultivationImageOverrides.map(override => {
      const givingImages = { ...override.givingImages };
      if (givingImages.pain) givingImages.pain = convertToObjectURL(givingImages.pain);
      if (givingImages.satisfaction) givingImages.satisfaction = convertToObjectURL(givingImages.satisfaction);
      return { ...override, image: override.image && convertToObjectURL(override.image), givingImages };
    });
  }
  return out;
};

/**
 * Convert an uploaded custom-image `EntityImage` (whose slots hold stored
 * filenames) into one whose slots are final, renderable URLs. Applies to the
 * base pack and every variant. Used wherever an uploaded package (player or
 * figment) is resolved through `resolveImagePack`.
 */
export const convertUploadedEntityImage = (entityImage: EntityImage): EntityImage => {
  const { variants, ...base } = entityImage;
  return {
    ...convertPackUrls(base),
    variants: variants?.map(convertPackUrls),
  };
};
