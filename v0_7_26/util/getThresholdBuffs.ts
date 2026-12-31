import {
  getMinorRewardValue,
  getForgedPathDisplayName,
  defaultForgingThresholds,
} from '../types/forgeThreshold';
import { MeridianOpeningType, PhysicalStatistic } from '../types';
import {
  CombatBuffThresholdEffects,
  CraftingBuffThresholdEffects,
  ForgedStatPath,
  StatReward,
  ThresholdMode,
  ThresholdRewards,
} from '../types/forgeThreshold';
import { cloneDeep } from 'lodash';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import type { Buff, CraftingBuff } from '../types';
import {
  getPercentStackMultiplier,
  multiplicativePercentStats,
  type CombatStatistic,
  type CombatStatsMap,
} from '../types/stat';
import { evaluateScaling } from './evaluateScaling';

export function getMinorCombatBonus(
  reward: StatReward<CombatStatistic>,
  tiers: number,
  stats: CombatStatsMap,
): number {
  const { stat, increment } = reward;
  if (increment.scaling === 'stacks' && multiplicativePercentStats.has(stat)) {
    return 100 - 100 * getPercentStackMultiplier(increment.value, tiers);
  }

  const value = evaluateScaling(
    { ...increment, value: getMinorRewardValue(reward, tiers), eqn: undefined },
    { ...stats, stacks: 1 },
    1,
    undefined,
    false,
    true,
  );
  return stat === 'overcrit' ? value : Math.floor(value);
}

export function getThresholdCombatBuff(
  stat: PhysicalStatistic,
  mode: 'minor',
  threshold: number,
  meridianType?: MeridianOpeningType,
): ForgedStatPath['combatMinor'];

export function getThresholdCombatBuff(
  stat: PhysicalStatistic,
  mode: 'major',
  threshold: number,
  meridianType?: MeridianOpeningType,
): CombatBuffThresholdEffects;

export function getThresholdCombatBuff(
  stat: PhysicalStatistic,
  mode: ThresholdMode,
  threshold: number,
  meridianType?: MeridianOpeningType,
) {
  const definition = forgedStats[stat];
  const path =
    meridianType && Object.hasOwn(definition.paths, meridianType)
      ? definition.paths[meridianType]
      : definition.base;
  if (mode === 'minor') return path.combatMinor;
  const buff: Buff = {
    canStack: false,
    stacks: 1,
    stats: undefined,
    ...path.combat(threshold + 1),
    name: path.name,
    displayName: getForgedPathDisplayName(
      path,
      (definition.thresholds ?? defaultForgingThresholds).major.at,
      definition.thresholds,
    ),
    icon: path.icon,
  };
  return { buff: cloneDeep(buff) };
}

export function getThresholdCraftingBuff(
  stat: PhysicalStatistic,
  mode: 'minor',
  threshold: number,
  meridianType?: MeridianOpeningType,
): ForgedStatPath['craftingMinor'];

export function getThresholdCraftingBuff(
  stat: PhysicalStatistic,
  mode: 'major',
  threshold: number,
  meridianType?: MeridianOpeningType,
): CraftingBuffThresholdEffects;

export function getThresholdCraftingBuff(
  stat: PhysicalStatistic,
  mode: ThresholdMode,
  threshold: number,
  meridianType?: MeridianOpeningType,
) {
  const definition = forgedStats[stat];
  const path =
    meridianType && Object.hasOwn(definition.paths, meridianType)
      ? definition.paths[meridianType]
      : definition.base;
  if (mode === 'minor') return path.craftingMinor;
  const buff: CraftingBuff = {
    canStack: false,
    stacks: 1,
    stats: undefined,
    effects: [],
    displayLocation: 'none',
    ...path.crafting(threshold + 1),
    name: path.name,
    displayName: getForgedPathDisplayName(
      path,
      (definition.thresholds ?? defaultForgingThresholds).major.at,
      definition.thresholds,
    ),
    icon: path.icon,
  };
  return { buff: cloneDeep(buff) };
}

export const getThresholdBuffs = (
  stat: PhysicalStatistic,
  minorThreshold: number,
  majorThreshold: number,
) => {
  const minorEffects: ThresholdRewards = {
    mode: 'minor',
    combat: getThresholdCombatBuff(stat, 'minor', minorThreshold),
    crafting: getThresholdCraftingBuff(stat, 'minor', minorThreshold),
  };
  const majorBuffs: ThresholdRewards = {
    mode: 'major',
    combat: getThresholdCombatBuff(stat, 'major', majorThreshold),
    crafting: getThresholdCraftingBuff(stat, 'major', majorThreshold),
  };

  return {
    minorEffects,
    majorBuffs,
  };
};
