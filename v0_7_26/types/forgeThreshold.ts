import { Buff } from './buff';
import { CraftingBuff } from './craftingBuff';
import {
  CombatStatistic,
  CraftingStatistic,
  PhysicalStatistic,
  PhysicalStatEffect,
  Scaling,
} from './stat';
import type { Translatable } from './translatable';

/** Shared definition for a forged stat's base path and each upgrade. */
export interface ForgedStatPath {
  name: string;
  displayName?: Translatable;
  tierNames?: { initial: Translatable; minor: Translatable; major: Translatable };
  icon: string;
  compareWithBase?: boolean | { combat: boolean; crafting: boolean };
  combatMajorIncrement?: Translatable;
  combatMinor: {
    stat: CombatStatistic;
    increment: Scaling;
    additional?: StatReward<CombatStatistic>[];
  };
  craftingMinor: {
    stat: CraftingStatistic;
    increment: Scaling;
    additional?: StatReward<CraftingStatistic>[];
  };
  /** One-based tier. Standard buff fields are filled by the threshold evaluator. */
  combat: (tier: number) => Partial<Buff>;
  crafting: (tier: number) => Partial<CraftingBuff>;
}

export interface ForgingThresholds {
  minor: { at: number; interval: number };
  major: { at: number; interval: number };
}

export const defaultForgingThresholds: ForgingThresholds = {
  minor: { at: 15, interval: 10 },
  major: { at: 20, interval: 10 },
};

export function getForgedPathDisplayName(
  path: ForgedStatPath,
  statValue: number,
  thresholds = defaultForgingThresholds,
): Translatable {
  if (!path.tierNames) return path.displayName ?? path.name;
  if (statValue >= thresholds.major.at) return path.tierNames.major;
  if (statValue >= thresholds.minor.at) return path.tierNames.minor;
  return path.tierNames.initial;
}

export interface ForgedStatDefinition {
  /** Omitted overrides inherit the normal per-point scaling. */
  scaling?: Partial<
    Record<PhysicalStatEffect, { percentPerPoint: number; minorThreshold?: number }>
  >;
  thresholds?: ForgingThresholds;
  majorIncrement?: Translatable;
  base: ForgedStatPath;
  /** Upgrade choices keyed by path name. */
  paths: Record<string, ForgedStatPath>;
}

export type StatReward<
  T extends CombatStatistic | CraftingStatistic = CombatStatistic | CraftingStatistic,
> = {
  stat: T;
  increment: Scaling;
  maxTiers?: number;
};

export function getMinorRewardValue(reward: StatReward, tiers: number) {
  return reward.increment.value * Math.min(tiers, reward.maxTiers ?? tiers);
}

export type ThresholdMode = 'minor' | 'major';

export interface CombatBuffThresholdEffects {
  buff: Buff;
}

export interface CraftingBuffThresholdEffects {
  buff: CraftingBuff;
}

export type ThresholdRewards =
  | {
      mode: 'minor';
      combat: StatReward;
      crafting: StatReward;
    }
  | {
      mode: 'major';
      combat: CombatBuffThresholdEffects;
      crafting: CraftingBuffThresholdEffects;
    };

export type ForgeThreshold = Record<PhysicalStatistic, ThresholdRewards>;

export function getThresholds(statValue: number, thresholds = defaultForgingThresholds) {
  const tier = ({ at, interval }: { at: number; interval: number }) =>
    interval > 0 ? Math.floor((statValue - at) / interval) : statValue >= at ? 0 : -1;
  const currentMinor = tier(thresholds.minor);
  const currentMajor = tier(thresholds.major);
  return {
    currentMinor,
    currentMajor,
    nextMinorThree: Array.from({ length: 3 }, (_, i) => currentMinor + i + 1),
    nextMajorThree: Array.from({ length: 3 }, (_, i) => currentMajor + i + 1),
  };
}
