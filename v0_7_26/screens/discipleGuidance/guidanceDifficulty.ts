export interface GuidanceCombatResult {
  won: boolean;
  playerHealthRemaining: number;
  /** Remaining fraction of the encounter, including undefeated phases. */
  enemyHealthRemaining: number;
}

export interface GuidanceDifficulty {
  targetTier: number;
  weakeningFactor: number;
}

const minimumPuppetStrength = 0.75;

/** When the minimum strength produces a win, narrow the gap to the last loss. */
export const calibrateGuidanceDifficulty = (
  simulate: (difficulty: GuidanceDifficulty) => GuidanceCombatResult | undefined,
): GuidanceDifficulty | undefined => {
  let difficulty: GuidanceDifficulty = { targetTier: 1, weakeningFactor: 1 };
  let failedFactor = 1;
  for (let attempt = 0; attempt < 12; attempt++) {
    const result = simulate(difficulty);
    if (!result) return undefined;
    if (result.won) {
      if (difficulty.weakeningFactor === minimumPuppetStrength) {
        let winning = difficulty;
        for (let step = 0; step < 5 && failedFactor > winning.weakeningFactor * 1.05; step++) {
          const candidate = {
            targetTier: 1,
            weakeningFactor: Math.sqrt(winning.weakeningFactor * failedFactor),
          };
          const trial = simulate(candidate);
          if (!trial) break;
          if (trial.won) winning = candidate;
          else failedFactor = candidate.weakeningFactor;
        }
        return winning;
      }
      if (result.playerHealthRemaining <= 0.25) return difficulty;
      const remaining = Math.max(0, Math.min(1, result.playerHealthRemaining));
      const growth = Math.min(4, 1 / Math.sqrt(Math.max(0.05, 1 - remaining)));
      const correction: GuidanceDifficulty =
        difficulty.weakeningFactor < 1
          ? {
              targetTier: 1,
              weakeningFactor: Math.min(
                Math.sqrt(failedFactor * difficulty.weakeningFactor),
                difficulty.weakeningFactor * growth,
              ),
            }
          : {
              targetTier: Math.min(64, Math.max(2, Math.ceil(1 + (growth - 1) / 0.25))),
              weakeningFactor: 1,
            };
      // Never weaken an already-proven setting in the correction step.
      if (
        correction.targetTier === difficulty.targetTier &&
        correction.weakeningFactor <= difficulty.weakeningFactor
      )
        return difficulty;
      return simulate(correction)?.won ? correction : difficulty;
    }
    failedFactor = difficulty.weakeningFactor;
    const remaining = Math.max(0, Math.min(1, result.enemyHealthRemaining));
    const adjustment = Math.max(0.2, Math.min(0.95, Math.sqrt(1 - remaining) * 0.98));
    const weakeningFactor = Math.max(
      minimumPuppetStrength,
      difficulty.weakeningFactor * adjustment,
    );
    if (difficulty.weakeningFactor === minimumPuppetStrength) return difficulty;
    difficulty = { targetTier: 1, weakeningFactor };
  }
  return undefined;
};
