import type { EntityImage, ImageOffset } from '../types/entityImage';
import { convertToObjectURL, convertUploadedEntityImage } from './customImageUrl';
import { resolveImagePack } from './resolveImagePack';

/**
 * A resolved pose image. `scale` is required so the shape matches the
 * CombatEntity pose-image fields directly.
 */
export interface FigmentPoseImage {
  image: string;
  scale: number;
  imageOffset?: ImageOffset;
  flipX?: boolean;
}

/** The full set of combat pose images resolved from a figment's custom package. */
export interface FigmentCombatImages {
  image: string;
  imageFlipX?: boolean;
  supportImage: FigmentPoseImage;
  defensiveImage: FigmentPoseImage;
  utilityImage: FigmentPoseImage;
  aggressiveImage: FigmentPoseImage;
  offensiveImage: FigmentPoseImage;
  hitImage: FigmentPoseImage;
}

/**
 * Resolve a figment's uploaded combat image package into the pose-image fields a
 * combat entity expects, evaluating any conditional variants against `variables`.
 * Returns null when no package is uploaded (no idle), so callers fall back to the
 * primary species art. The uploaded filenames are converted to renderable URLs
 * and the empty slots filled via the shared `resolveImagePack` derivation.
 */
export const getFigmentCombatImagesFromCustom = (
  customImages: EntityImage | undefined,
  variables: Record<string, number> = {},
): FigmentCombatImages | null => {
  if (!customImages) return null;

  const pack = resolveImagePack(convertUploadedEntityImage(customImages), variables);
  if (!pack.idle) return null;

  return {
    image: pack.idle,
    imageFlipX: pack.flipX,
    supportImage: { image: pack.support, scale: pack.supportScale, imageOffset: pack.supportOffset, flipX: pack.flipX },
    defensiveImage: {
      image: pack.defensive,
      scale: pack.defensiveScale,
      imageOffset: pack.defensiveOffset,
      flipX: pack.flipX,
    },
    utilityImage: { image: pack.utility, scale: pack.utilityScale, imageOffset: pack.utilityOffset, flipX: pack.flipX },
    aggressiveImage: {
      image: pack.aggressive,
      scale: pack.aggressiveScale,
      imageOffset: pack.aggressiveOffset,
      flipX: pack.flipX,
    },
    offensiveImage: {
      image: pack.offensive,
      scale: pack.offensiveScale,
      imageOffset: pack.offensiveOffset,
      flipX: pack.flipX,
    },
    hitImage: { image: pack.hit, scale: pack.hitScale, imageOffset: pack.hitOffset, flipX: pack.flipX },
  };
};

/**
 * The renderable idle URL for a figment's custom package, or undefined when no
 * package is uploaded. Used by the Life-screen avatars and the world-map
 * manifestation to show the player's chosen figment art.
 */
export const getFigmentCustomIdleUrl = (
  customImages: EntityImage | undefined,
): string | undefined => {
  return customImages?.idle ? convertToObjectURL(customImages.idle) : undefined;
};
