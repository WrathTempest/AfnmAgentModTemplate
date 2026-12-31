import { Character } from '../types';
import type { SpeechPose, SpeechPoses } from '../types/character';
import type { GameEventState } from '../types/reduxState';
import type { DualCultivationArtOverride, DualCultivationReceivingImages } from '../types/dualCultivation';
import { evalExp } from './evalExpNoFloor';

export function getCharacterVisuals(
  character: Character,
  flags: Record<string, number>,
): {
  image: string;
  portrait: string;
  poses?: SpeechPoses;

  supportImage?: { image: string; scale: number };
  defensiveImage?: { image: string; scale: number };
  utilityImage?: { image: string; scale: number };
  aggressiveImage?: { image: string; scale: number };
  offensiveImage?: { image: string; scale: number };
  hitImage?: { image: string; scale: number };
} {
  if (character.imageOverride && character.imageOverride.length > 0) {
    // Find the last override whose condition matches a string in flags
    for (let i = character.imageOverride.length - 1; i >= 0; i--) {
      const override = character.imageOverride[i];
      if (evalExp(override.condition, flags)) {
        return override;
      }
    }
  }
  return {
    image: character.image,
    portrait: character.portrait,
    poses: character.poses,
    supportImage: character.supportImage,
    defensiveImage: character.defensiveImage,
    utilityImage: character.utilityImage,
    aggressiveImage: character.aggressiveImage,
    offensiveImage: character.offensiveImage,
    hitImage: character.hitImage,
  };
}

/** Unposed narration and rewards keep the last expression. Speech can reset it. */
export function getEventCharacterPose(
  { character, textHistory, poseOverrides }: GameEventState,
  key = character,
) {
  if (!key) return undefined;
  if (poseOverrides?.[key]) return poseOverrides[key];
  if (key !== character) return undefined;
  const line = textHistory.findLast((item) => item.character !== undefined);
  return line?.character === key ? line.pose : undefined;
}

/** An alternate costume or form must opt into its own set of poses. */
export function getSpeechImage(
  character: Character,
  flags: Record<string, number>,
  pose?: SpeechPose,
) {
  const visuals = getCharacterVisuals(character, flags);
  return (pose && visuals.poses?.[pose]) ?? visuals.image;
}

/** Resolve character art for combat while honoring an authored combat idle image. */
export function getCharacterCombatVisuals(
  character: Character,
  flags: Record<string, number>,
): ReturnType<typeof getCharacterVisuals> {
  const visuals = getCharacterVisuals(character, flags);
  if (!character.combatIdleImage) return visuals;

  return {
    ...visuals,
    image: character.combatIdleImage,
    supportImage: visuals.supportImage ?? character.supportImage,
    defensiveImage: visuals.defensiveImage ?? character.defensiveImage,
    utilityImage: visuals.utilityImage ?? character.utilityImage,
    aggressiveImage: visuals.aggressiveImage ?? character.aggressiveImage,
    offensiveImage: visuals.offensiveImage ?? character.offensiveImage,
    hitImage: visuals.hitImage ?? character.hitImage,
  };
}

export function selectDualCultivationArtOverride<T extends DualCultivationArtOverride>(
  overrides: T[] | undefined,
  flags: Record<string, number>,
  localVariables: Record<string, number>,
  lastUsedTechnique?: string,
): T | undefined {
  if (!overrides?.length) return undefined;
  const variables = { ...flags, ...localVariables };
  for (let i = overrides.length - 1; i >= 0; i--) {
    const override = overrides[i];
    if (
      (override.lastUsedTechnique === undefined || override.lastUsedTechnique === lastUsedTechnique) &&
      (override.condition === undefined || evalExp(override.condition, variables))
    ) return override;
  }
}

export function getDualCultivationPartnerVisuals(
  character: Character,
  flags: Record<string, number>,
  localVariables: Record<string, number>,
  lastUsedTechnique?: string,
): { image: string; receivingImages?: DualCultivationReceivingImages } {
  if (!character.dualCultivationImageOverrides?.length) {
    return { image: getSpeechImage(character, flags, 'blushing') };
  }

  const override = selectDualCultivationArtOverride(
    character.dualCultivationImageOverrides, flags, localVariables, lastUsedTechnique,
  );
  return {
    image: override?.image ?? getCharacterVisuals(character, flags).image,
    receivingImages: override?.receivingImages,
  };
}
