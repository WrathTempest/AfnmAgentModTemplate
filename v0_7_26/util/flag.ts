// Memoise flags globally. flag() runs a regex per call which dominates hot
// loops in combat (preTriggerSnapshot, getActualStat slow path, executeBuff
// debuff path), so each name is interned here and the regex runs once.
const stringFlagCache = new Map<string, string>();

export const flag = (name: string): string => {
  let cached = stringFlagCache.get(name);
  if (cached === undefined) {
    cached = name.replace(/[^\w]/gi, '_');
    stringFlagCache.set(name, cached);
  }
  return cached;
};

// Named subset of mature plant instances used by Second Spring stance conditions.
export const SECOND_SPRING_ELIGIBLE_GROUP_PREFIX = 'Second Spring eligible ';

export const itemFlag = (item: string): string => {
  return flag(item);
};

export const explorationFlag = (location: string): string => `exploration_${flag(location)}`;

export const learnedManualFlag = (manual: string): string => `learnedManual_${flag(manual)}`;

export const backgroundFlag = (background: string): string => `background_${flag(background)}`;

export const techniqueMasteryFlag = (technique: string): string => {
  return `mastery_${flag(technique)}`;
};

export const craftingActionLoadoutFlag = (action: string): string =>
  `craftingLoadout_${flag(action)}`;

export const craftingActionMasteryFlag = (action: string): string =>
  `craftingMastery_${flag(action)}`;
