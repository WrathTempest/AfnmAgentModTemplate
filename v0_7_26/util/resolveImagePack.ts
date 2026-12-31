import { EntityImage, ImageOffset, ImagePack, ResolvedImagePack } from '../types/entityImage';
import { evalExp } from './evalExpNoFloor';

/** A single resolved pose: its image plus the scale and offset to render it at. */
interface ResolvedSlot {
  image: string;
  scale: number;
  offset?: ImageOffset;
}

/**
 * Pick the active pack from an `EntityImage` for the supplied variables: the
 * first variant whose `condition` evaluates non-zero (or is empty) wins, merged
 * over the base so any slot the variant omits inherits the base. When no variant
 * matches, the base pack is returned. Does not auto-expand empty slots, so the
 * returned pack contains only the slots the active variant or base actually
 * define.
 */
export const selectActiveImagePack = (
  entityImage: EntityImage,
  variables: Record<string, number> = {},
): ImagePack => {
  const { variants, ...base } = entityImage;
  for (const variant of variants ?? []) {
    if (!variant.condition || evalExp(variant.condition, variables) !== 0) {
      // Variant overrides the base per slot; omitted slots inherit the base.
      return { ...base, ...variant };
    }
  }
  return base;
};

/**
 * Resolve an `EntityImage` to a fully-filled pose pack for the supplied
 * variables. This is the single entry point for every entity's image logic.
 *
 * 1. Pick the active pack via `selectActiveImagePack`.
 * 2. Auto-expand: every empty stance slot is filled from the nearest defined
 *    technique-priority slot, falling back to idle. Each crafting slot falls
 *    back to its matching combat pose, then idle. A slot's `scale`/`offset`
 *    travel with whichever image fills it (scale defaults to 1).
 *
 * The returned pack always has every slot populated, so callers never guard
 * against an undefined image.
 */
export const resolveImagePack = (
  entityImage: EntityImage,
  variables: Record<string, number> = {},
): ResolvedImagePack => {
  const pack: ImagePack = selectActiveImagePack(entityImage, variables);

  const idleSlot: ResolvedSlot = {
    image: pack.idle ?? '',
    scale: pack.idleScale ?? 1,
    offset: pack.idleOffset,
  };

  // techniquePriorities order: support(1), defensive(2), utility(3),
  // aggressive(4), offensive(5). Index 0 is unused so the closest-priority
  // search below can use 1-based distances.
  const stanceSlots: Array<ResolvedSlot | undefined> = [
    undefined,
    pack.support !== undefined
      ? { image: pack.support, scale: pack.supportScale ?? 1, offset: pack.supportOffset }
      : undefined,
    pack.defensive !== undefined
      ? { image: pack.defensive, scale: pack.defensiveScale ?? 1, offset: pack.defensiveOffset }
      : undefined,
    pack.utility !== undefined
      ? { image: pack.utility, scale: pack.utilityScale ?? 1, offset: pack.utilityOffset }
      : undefined,
    pack.aggressive !== undefined
      ? { image: pack.aggressive, scale: pack.aggressiveScale ?? 1, offset: pack.aggressiveOffset }
      : undefined,
    pack.offensive !== undefined
      ? { image: pack.offensive, scale: pack.offensiveScale ?? 1, offset: pack.offensiveOffset }
      : undefined,
  ];

  // For an empty stance slot, take the nearest priority that has an image,
  // then fall back to idle. The chosen slot's scale/offset come along with it.
  const resolveStance = (targetPriorityIndex: number): ResolvedSlot => {
    const direct = stanceSlots[targetPriorityIndex];
    if (direct) return direct;

    let minDistance = Infinity;
    let closest: ResolvedSlot | undefined;
    for (let i = 1; i < stanceSlots.length; i++) {
      const slot = stanceSlots[i];
      if (slot) {
        const distance = Math.abs(i - targetPriorityIndex);
        if (distance < minDistance) {
          minDistance = distance;
          closest = slot;
        }
      }
    }
    return closest ?? idleSlot;
  };

  const support = resolveStance(1);
  const defensive = resolveStance(2);
  const utility = resolveStance(3);
  const aggressive = resolveStance(4);
  const offensive = resolveStance(5);
  const hit: ResolvedSlot =
    pack.hit !== undefined
      ? { image: pack.hit, scale: pack.hitScale ?? 1, offset: pack.hitOffset }
      : idleSlot;

  return {
    flipX: pack.flipX,
    dualCultivationImageOverrides:
      pack.dualCultivationIdle || pack.dualCultivationSatisfaction || pack.dualCultivationPain
        ? [
            {
              image: pack.dualCultivationIdle,
              givingImages: {
                ...(pack.dualCultivationSatisfaction && {
                  satisfaction: pack.dualCultivationSatisfaction,
                }),
                ...(pack.dualCultivationPain && { pain: pack.dualCultivationPain }),
              },
            },
            ...(pack.dualCultivationImageOverrides ?? []),
          ]
        : pack.dualCultivationImageOverrides,
    idle: idleSlot.image,
    idleScale: idleSlot.scale,
    idleOffset: idleSlot.offset,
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
    craftingSupport: pack.craftingSupport ?? support.image,
    craftingStabilize: pack.craftingStabilize ?? defensive.image,
    craftingRefine: pack.craftingRefine ?? utility.image,
    craftingFusion: pack.craftingFusion ?? aggressive.image,
  };
};
