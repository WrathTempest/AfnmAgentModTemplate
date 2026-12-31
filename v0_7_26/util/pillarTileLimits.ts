export const MAX_PILLAR_BONUS_TILES = 10;

export const getPillarBonusTileCount = (flags: Record<string, number>): number => {
  const bonusTiles = flags?.bonusTiles ?? 0;
  if (!Number.isFinite(bonusTiles)) {
    return 0;
  }

  return Math.min(MAX_PILLAR_BONUS_TILES, Math.max(0, bonusTiles));
};
