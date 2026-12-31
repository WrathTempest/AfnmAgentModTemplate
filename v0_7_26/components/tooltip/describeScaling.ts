import { Scaling } from '../../types/stat';
import {
  asAmount,
  asName,
  asStacks,
  calculateActualNumber,
  scalingBonusSuffix,
} from './tooltipUtils';

/**
 * Describes scaling for technique tooltips.
 * Returns a RAW template string (not translated) for consistent template generation.
 * Translation happens once at the final tooltip level, not on sub-parts.
 */
export const describeScaling = (
  scaling: Scaling,
  variables: Record<string, number>,
  maxRender?: 'percentage' | 'percentageScaled' | 'defense' | 'stacks',
): string => {
  let maxAmount: string;
  if (maxRender === 'stacks' && scaling.max && scaling.value > 0) {
    const stackCount = Math.round(scaling.max.value / scaling.value);
    maxAmount = asStacks(stackCount);
  } else {
    maxAmount = scaling.max
      ? asAmount(
          maxRender === 'percentageScaled'
            ? (() => {
                let maxValue = scaling.max!.value;
                if (scaling.max!.isItem) {
                  maxValue *= 1 + (variables['itemEffectiveness'] ?? 0) / 100;
                }
                if (scaling.max!.scalesWithRoomEffectiveness)
                  maxValue *= 1 + (variables.roomEffectiveness ?? 0) / 100;
                return `${Math.floor(maxValue * 100)}%`;
              })()
            : maxRender === 'defense'
              ? `${Math.floor(scaling.max.value * 10)}%`
              : maxRender === 'percentage'
                ? `${calculateActualNumber(scaling.max, variables)}%`
                : calculateActualNumber(scaling.max, variables),
        ) + scalingBonusSuffix(scaling.max, variables)
      : '';
  }
  const max = maxAmount ? ` up to a maximum of ${maxAmount}` : '';

  const scalingMaxSuffix = scaling.scalingMax
    ? ` (up to ${asStacks(Math.round(scaling.scalingMax.value))})`
    : '';

  if (scaling.scaling) {
    if (scaling.scaling === 'stacks') {
      return ` per stack${scalingMaxSuffix}${max}`;
    } else if (scaling.scaling === 'converted') {
      return ` per converted${scalingMaxSuffix}${max}`;
    }

    if (scaling.scaling.startsWith('target.')) {
      return ` per ${asName(scaling.scaling.slice(7))} on opponent${scalingMaxSuffix}${max}`;
    }

    return ` per ${asName(scaling.scaling)}${scalingMaxSuffix}${max}`;
  }

  if (scaling.eqn === 'toxicity/maxtoxicity') {
    return ' based on toxicity, gaining maximum when <name>Toxicity</name> is full.';
  }

  if (scaling.customScaling) {
    const pct = Math.floor(scaling.customScaling.multiplier * 100);
    const rawScaling = scaling.customScaling.scaling;
    const isTarget = rawScaling.startsWith('target.');
    const buff = asName(isTarget ? rawScaling.slice(7) : rawScaling);
    const suffix = isTarget ? ' on opponent' : '';
    return `, increased by <num>+${pct}%</num> per ${buff}${suffix}${max}`;
  }

  if (scaling.multiplyByStanceLength) {
    return ` (scales with stance length)${max}`;
  }

  return max ? ` ${max}` : '';
};
