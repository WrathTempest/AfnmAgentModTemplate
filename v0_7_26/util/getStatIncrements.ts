import { PhysicalStatistic, ForgedPhysicalStats, type PhysicalStatEffect } from '../types/stat';
import {
  getPhysicalStatBonus,
  getPhysicalStatScaleStep,
  getAllPhysicalStatScaling,
} from './physicalStatScaling';
import { getGlobalLanguage, t } from './translation';
import type { BreakthroughState } from '../types/breakthrough';
import { getMinorRewardValue, getThresholds, type StatReward } from '../types/forgeThreshold';
import { physicalStatDefinitions } from '../data/physicalStats';
import { getAwakenedPath } from './getMeridianEffects';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from './getThresholdBuffs';
import {
  combatStatToName,
  craftingStatToName,
  percentageCombatStats,
  percentageCraftingStats,
  combatStatistics,
  craftingStatistics,
} from '../types/stat';

export type CurrentStatSection = 'general' | 'combat' | 'crafting';

interface CurrentStatRow {
  effect: PhysicalStatEffect | StatReward['stat'];
  value: number;
  relative: boolean;
  text: string;
}

export const signedPercent = (value: number): string =>
  `${(Math.round(value * 100) / 100).toLocaleString(getGlobalLanguage(), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })}%`;

/** Rows come directly from the same contributor definitions as the calculation. */
export const getPhysicalStatScalingRows = (
  stat: PhysicalStatistic,
  {
    baseStats,
    effectiveStats = baseStats,
    forgedStats = {},
  }: {
    baseStats: Record<PhysicalStatistic, number>;
    effectiveStats?: Record<PhysicalStatistic, number>;
    forgedStats?: ForgedPhysicalStats;
  },
  compare?: boolean,
): { effect: string; text: string }[] =>
  getAllPhysicalStatScaling().flatMap(({ effect, definition }) => {
    const step = definition.steps[stat];
    if (!step) return [];
    const stats = definition.usesBaseStats ? baseStats : effectiveStats;
    const increment = signedPercent(getPhysicalStatScaleStep(step, forgedStats[stat], stats[stat]));
    const forgedIncrement = signedPercent(getPhysicalStatScaleStep(step, true, stats[stat]));
    return [
      {
        effect,
        text: t('{stat}: <num>{increment}</num>{compare}', {
          stat: definition.label,
          increment,
          compare:
            compare && increment !== forgedIncrement
              ? ` ➝ <success>${forgedIncrement}</success>`
              : '',
        }),
      },
    ];
  });

const getCurrentStatRows = (
  stat: PhysicalStatistic,
  {
    baseStats,
    effectiveStats = baseStats,
    forgedStats = {},
    breakthrough,
    section,
  }: {
    baseStats: Record<PhysicalStatistic, number>;
    effectiveStats?: Record<PhysicalStatistic, number>;
    forgedStats?: ForgedPhysicalStats;
    breakthrough?: BreakthroughState;
    section?: CurrentStatSection;
  },
): CurrentStatRow[] => {
  const rewards: StatReward[] = [];
  const { currentMinor } = getThresholds(
    effectiveStats[stat],
    physicalStatDefinitions[stat].forging.thresholds,
  );
  if (forgedStats[stat] && currentMinor >= 0) {
    const path = breakthrough ? getAwakenedPath(breakthrough, stat) : undefined;
    const combat = getThresholdCombatBuff(stat, 'minor', currentMinor, path);
    const crafting = getThresholdCraftingBuff(stat, 'minor', currentMinor, path);
    for (const reward of [
      ...(!section || section === 'combat' ? [combat, ...(combat.additional ?? [])] : []),
      ...(!section || section === 'crafting' ? [crafting, ...(crafting.additional ?? [])] : []),
    ]) {
      if (
        !rewards.some(
          (existing) =>
            existing.stat === reward.stat &&
            existing.increment.value === reward.increment.value &&
            existing.increment.stat === reward.increment.stat,
        )
      )
        rewards.push(reward);
    }
  }
  const used = new Set<StatReward>();
  const rows: CurrentStatRow[] = getAllPhysicalStatScaling().flatMap(({ effect, definition }) => {
    if (section) {
      const combatEffect =
        combatStatistics.some((stat) => stat === effect) ||
        effect === 'combatCritMultiplier' ||
        effect === 'startBarrier';
      const craftingEffect =
        craftingStatistics.some((stat) => stat === effect) || effect === 'craftingCritMultiplier';
      if (
        (section === 'combat' && !combatEffect) ||
        (section === 'crafting' && !craftingEffect) ||
        (section === 'general' && (combatEffect || craftingEffect))
      )
        return [];
    }
    const step = definition.steps[stat];
    if (!step) return [];
    const stats = definition.usesBaseStats ? baseStats : effectiveStats;
    let bonus = getPhysicalStatBonus(stats[stat], step, forgedStats[stat]);
    for (const reward of rewards) {
      if (reward.stat !== effect) continue;
      const increment = getMinorRewardValue(reward, currentMinor + 1);
      if (reward.increment.stat === effect && definition.scalingMode === 'percentOfBase') {
        bonus = (100 + bonus) * (1 + increment) - 100;
        used.add(reward);
      } else if (!reward.increment.stat && definition.scalingMode === 'percentagePoints') {
        bonus += increment;
        used.add(reward);
      }
    }
    return [
      {
        effect,
        value: bonus,
        relative: definition.scalingMode === 'percentOfBase',
        text: t('{stat}: <num>{current}</num>', {
          stat:
            section === 'combat' && effect === 'combatCritMultiplier'
              ? t(combatStatToName.critmultiplier, {}, 'combatStat')
              : section === 'crafting' && effect === 'craftingCritMultiplier'
                ? t(craftingStatToName.critmultiplier, {}, 'craftingStat')
                : definition.label,
          current: signedPercent(bonus),
        }),
      },
    ];
  });
  const names = { ...combatStatToName, ...craftingStatToName };
  const percentages = new Set<string>([...percentageCombatStats, ...percentageCraftingStats]);
  for (const reward of rewards) {
    if (used.has(reward)) continue;
    const value = getMinorRewardValue(reward, currentMinor + 1) * (reward.increment.stat ? 100 : 1);
    rows.push({
      effect: reward.stat,
      value,
      relative: Boolean(reward.increment.stat),
      text: t('{stat}: <num>{current}</num>', {
        stat: t(
          names[reward.stat],
          {},
          section === 'combat'
            ? 'combatStat'
            : reward.stat in craftingStatToName
              ? 'craftingStat'
              : 'combatStat',
        ),
        current:
          reward.increment.stat || percentages.has(reward.stat)
            ? signedPercent(value)
            : value.toLocaleString(getGlobalLanguage(), { signDisplay: 'exceptZero' }),
      }),
    });
  }
  return rows;
};

/** Equal bonuses shared by both modes belong in Current, once. */
export const getPerStatScalingRows = (
  stat: PhysicalStatistic,
  options: Parameters<typeof getCurrentStatRows>[1],
): string[] => {
  if (!options.section) return getCurrentStatRows(stat, options).map((row) => row.text);
  const combat = getCurrentStatRows(stat, { ...options, section: 'combat' });
  const crafting = getCurrentStatRows(stat, { ...options, section: 'crafting' });
  const equal = (a: (typeof combat)[number], b: (typeof combat)[number]) =>
    a.effect === b.effect && a.value === b.value && a.relative === b.relative;
  if (options.section === 'general') {
    return [
      ...getCurrentStatRows(stat, options),
      ...combat.filter((row) => crafting.some((other) => equal(row, other))),
    ].map((row) => row.text);
  }
  const rows = options.section === 'combat' ? combat : crafting;
  const otherRows = options.section === 'combat' ? crafting : combat;
  return rows.filter((row) => !otherRows.some((other) => equal(row, other))).map((row) => row.text);
};
