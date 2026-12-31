export const getCraftSkillBonus = (craftSkill: number): number => {
  if (craftSkill <= 0) return 0;

  // Constants for the falloff calculation
  const BASE_INCREASE = 33; // Base increase per segment (adjustable)
  const FALLOFF_FACTOR = 0.9; // Falloff multiplier per segment (adjustable)

  // Determine which segment (0-100, 100-200, etc.) and position within it
  const segment = Math.floor(craftSkill / 100);
  const positionInSegment = craftSkill % 100;

  // Calculate cumulative increase from all complete segments
  let totalIncrease = 0;
  for (let i = 0; i < segment; i++) {
    totalIncrease += BASE_INCREASE * Math.pow(FALLOFF_FACTOR, i);
  }

  // Add partial increase for current segment
  const currentSegmentRate = BASE_INCREASE * Math.pow(FALLOFF_FACTOR, segment);
  totalIncrease += (positionInSegment / 100) * currentSegmentRate;

  return totalIncrease / 100;
};
