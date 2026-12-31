import type { EntityImage, ImageOffset } from '../types/entityImage';

/** One inline pose image as authored on enemies and lifeforms. */
interface InlinePose {
  image: string;
  scale?: number;
  imageOffset?: ImageOffset;
}

/**
 * The flat per-pose image fields hand-authored on `EnemyEntity` and lifeform
 * species data: a base `image` with an optional entity-wide `imageScale` /
 * `imageOffset`, plus optional per-pose overrides.
 */
export interface InlineCombatImages {
  image: string;
  imageScale?: number;
  imageOffset?: ImageOffset;
  supportImage?: InlinePose;
  defensiveImage?: InlinePose;
  utilityImage?: InlinePose;
  aggressiveImage?: InlinePose;
  offensiveImage?: InlinePose;
  hitImage?: InlinePose;
}

/**
 * Adapt inline combat-image fields into an `EntityImage` so enemies and
 * lifeforms resolve through the same `resolveImagePack` pipeline as players and
 * figments. The entity-wide `imageScale` / `imageOffset` seed each pose's
 * scale/offset. Pose scales are absolute by default, or multipliers of the root
 * scale in relative mode for monsters. Poses left unset are
 * filled by `resolveImagePack`'s closest-priority derivation.
 */
export const inlineImagesToEntityImage = (
  source: InlineCombatImages,
  poseScaleMode: 'absolute' | 'relative' = 'absolute',
): EntityImage => {
  const rootScale = source.imageScale;
  const rootOffset = source.imageOffset;

  const pose = (
    p: InlinePose | undefined,
  ): { image?: string; scale?: number; offset?: ImageOffset } =>
    p
      ? {
          image: p.image,
          scale:
            poseScaleMode === 'relative'
              ? (p.scale ?? 1) * (rootScale ?? 1)
              : (p.scale ?? rootScale),
          offset: p.imageOffset ?? rootOffset,
        }
      : {};

  const hit = pose(source.hitImage);
  const support = pose(source.supportImage);
  const defensive = pose(source.defensiveImage);
  const utility = pose(source.utilityImage);
  const aggressive = pose(source.aggressiveImage);
  const offensive = pose(source.offensiveImage);

  return {
    idle: source.image,
    idleScale: rootScale,
    idleOffset: rootOffset,
    hit: hit.image,
    hitScale: hit.scale,
    hitOffset: hit.offset,
    support: support.image,
    supportScale: support.scale,
    supportOffset: support.offset,
    defensive: defensive.image,
    defensiveScale: defensive.scale,
    defensiveOffset: defensive.offset,
    utility: utility.image,
    utilityScale: utility.scale,
    utilityOffset: utility.offset,
    aggressive: aggressive.image,
    aggressiveScale: aggressive.scale,
    aggressiveOffset: aggressive.offset,
    offensive: offensive.image,
    offensiveScale: offensive.scale,
    offensiveOffset: offensive.offset,
  };
};
