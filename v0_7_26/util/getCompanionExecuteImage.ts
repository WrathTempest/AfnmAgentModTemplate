import { getCharacterVisuals } from './getCharacterVisuals';

// Picks the highest-priority authored pose for a follower/companion buff's
// executeImage. BuffCompanion only swaps to an attack frame when executeImage
// is set, so every site that builds a companion buff for a character must
// run through this chain rather than picking one image by hand.
//
// Order mirrors addHordeBuffs in combatActions.ts.
export function getCompanionExecuteImage(
  visuals: ReturnType<typeof getCharacterVisuals>,
): { image: string; scale: number } {
  const candidate =
    visuals.aggressiveImage ??
    visuals.offensiveImage ??
    visuals.utilityImage ??
    visuals.defensiveImage ??
    visuals.supportImage;
  if (candidate) {
    return { image: candidate.image, scale: candidate.scale };
  }
  return { image: visuals.image, scale: 1 };
}
