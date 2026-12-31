import { ItemHarmonyUpgrade, RecipeHarmonyType } from '../types';

/** Shared +5% per-tier stat bonus every harmony carries for devices and ore extractors. */
const DEVICE_ALL_STATS_UPGRADE: ItemHarmonyUpgrade = {
  threshold: 1,
  upgradeKey: 'allStats',
  change: 0.05,
  tooltip: 'Increase all effects by <num>5%</num> for each quality tier.',
};

export const deviceHarmonyUpgrade: Partial<Record<RecipeHarmonyType, ItemHarmonyUpgrade>> = {
  forge: DEVICE_ALL_STATS_UPGRADE,
  alchemical: DEVICE_ALL_STATS_UPGRADE,
  inscription: DEVICE_ALL_STATS_UPGRADE,
  resonance: DEVICE_ALL_STATS_UPGRADE,
  formless: DEVICE_ALL_STATS_UPGRADE,
  enhancingEcho: DEVICE_ALL_STATS_UPGRADE,
  eccentricDecree: DEVICE_ALL_STATS_UPGRADE,
  captivatingCadence: DEVICE_ALL_STATS_UPGRADE,
  returningCycle: DEVICE_ALL_STATS_UPGRADE,
};
