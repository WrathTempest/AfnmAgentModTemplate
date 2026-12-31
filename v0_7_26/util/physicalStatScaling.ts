import { getThresholds } from '../types/forgeThreshold';
import { physicalStatDefinitions } from '../data/physicalStats';
import {
  baseStatNumber,
  physicalStatistics,
  physicalStatEffects,
  type PhysicalStatistic,
  type PhysicalStatScaleStep,
  type PhysicalStatScaling,
  type ForgedPhysicalStats,
  type PhysicalStatEffect,
} from '../types/stat';

/** Build a live output view. Mods can replace a definition without stale caches. */
export function getPhysicalStatScaling(effect: PhysicalStatEffect): PhysicalStatScaling {
  const contributors = physicalStatistics.flatMap((stat) => {
    const definition = physicalStatDefinitions[stat];
    const scaling = definition.scaling[effect];
    return scaling ? [{ stat, scaling, forging: definition.forging }] : [];
  });
  const first = contributors[0];
  if (!first) return { base: 0, label: effect, scalingMode: 'percentagePoints', steps: {} };
  const base = contributors.reduce((total, { scaling }) => total + scaling.base, 0);
  const result: PhysicalStatScaling = {
    base,
    label: first.scaling.label,
    scalingMode: first.scaling.scalingMode,
    usesBaseStats: first.scaling.usesBaseStats,
    steps: {},
  };
  for (const { stat, scaling, forging } of contributors) {
    if (
      scaling.scalingMode !== result.scalingMode ||
      Boolean(scaling.usesBaseStats) !== Boolean(result.usesBaseStats)
    ) {
      throw new Error(`Incompatible physical stat contributors for ${effect}`);
    }
    const share =
      scaling.scalingMode === 'percentagePoints'
        ? 1
        : base === 0
          ? 0
          : (scaling.scalingBase ?? scaling.base) / base;
    const override = forging.scaling?.[effect];
    result.steps[stat] = {
      percentPerPoint: scaling.percentPerPoint * share,
      forgedPercentPerPoint: override === undefined ? undefined : override.percentPerPoint * share,
      minorThreshold: override?.minorThreshold,
      thresholds: forging.thresholds,
    };
  }
  return result;
}

export const getAllPhysicalStatScaling = () =>
  physicalStatEffects.map((effect) => ({ effect, definition: getPhysicalStatScaling(effect) }));

export const getPhysicalStatScaleStep = (
  step: PhysicalStatScaleStep,
  forged = false,
  statValue: number,
): number => {
  const perPoints = forged
    ? (step.forgedPercentPerPoint ?? step.percentPerPoint)
    : step.percentPerPoint;
  let thresholdBonus = 0;
  const numThreshold = getThresholds(statValue, step.thresholds).currentMinor + 1;
  if (numThreshold > 0) {
    thresholdBonus = numThreshold * (forged ? (step.minorThreshold ?? 0) : 0);
  }
  const totalReturn = perPoints * (1 + thresholdBonus / 100);
  return totalReturn;
};

/** Signed contribution from one physical stat, measured relative to 10. */
export const getPhysicalStatBonus = (
  value: number,
  step: PhysicalStatScaleStep,
  forged = false,
): number => (value - baseStatNumber) * getPhysicalStatScaleStep(step, forged, value);

export const calculatePhysicalStat = (
  definition: PhysicalStatScaling,
  stats: Record<PhysicalStatistic, number>,
  forged: ForgedPhysicalStats = {},
): number => {
  let result = definition.base;
  let magnitude = Math.abs(result);
  for (const stat of physicalStatistics) {
    const step = definition.steps[stat];
    if (!step) continue;
    const value = stats[stat];
    const bonus = getPhysicalStatBonus(value, step, forged[stat]);
    const contribution =
      definition.scalingMode === 'percentagePoints' ? bonus : (definition.base * bonus) / 100;
    result += contribution;
    magnitude += Math.abs(contribution);
  }
  // Include both sides of cancellation in the error bound, so a small result
  // like 10000 - 9960 rounds to 40 before callers floor it.
  const rounded = Math.round(result);
  return Math.abs(result - rounded) <= Number.EPSILON * Math.max(1, magnitude) * 4
    ? rounded
    : result;
};

/**
 * Returns the physical-stat contribution before realm, age, skill or equipment
 * modifiers. Pass all six stats so new contributors cannot be silently omitted.
 * Combat/crafting use effective stats. Progression uses the player's base stats.
 * Forged flags select each step's optional forgedPercentPerPoint override.
 * @example getPhysicalStatValue('power', player.physicalStats, { muscles: true })
 */
export const getPhysicalStatValue = (
  effect: PhysicalStatEffect,
  stats: Record<PhysicalStatistic, number>,
  forged: ForgedPhysicalStats = {},
): number => calculatePhysicalStat(getPhysicalStatScaling(effect), stats, forged);
