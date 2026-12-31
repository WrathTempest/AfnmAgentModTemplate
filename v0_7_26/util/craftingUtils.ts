import { combineCraftingCostStat } from './craftingCostStats';
import { craftingCostReductionStats, craftingCostPenaltyStats } from '../types/stat';
import {
  CraftingStatistic,
  CraftingEntity,
  CraftingRecipeStats,
  craftingStatistics,
  CraftingTechniqueCondition,
  Realm,
  realms,
  RecipeItem,
  CraftingState,
  ProgressState,
} from '../types';
import type { CraftingBuff } from '../types/craftingBuff';
import { evaluateScaling } from './evaluateScaling';
import { CraftingCondition, RecipeConditionEffect } from '../types/crafting';
import { harmonyConditionKey, recipeConditionKey, currentConditionKey } from './craftingRuleUtils';
import { evalExpNoFloor } from './evalExpNoFloor';
import { flag } from './flag';
import { getEffectivePerfectionEffect } from './recipePerfectionEffect';

const EXPONENTIAL_SCALING_FACTOR = 1.3;

export const getBonusAndChance = (
  value: number,
  target: number,
): { guaranteed: number; bonusChance: number; nextThreshold: number } => {
  let currentTarget = target;
  let remainingValue = value;
  let guaranteed = 0;

  while (remainingValue > 0 && currentTarget > 0 && remainingValue >= currentTarget) {
    remainingValue -= currentTarget;
    guaranteed++;
    currentTarget = Math.floor(currentTarget * EXPONENTIAL_SCALING_FACTOR);
  }

  const bonusChance = remainingValue / currentTarget;
  const nextThreshold = value + (currentTarget - remainingValue);

  return {
    guaranteed,
    bonusChance,
    nextThreshold,
  };
};

/**
 * Percentage of the base day cost removed for each full 100% Completion.
 */
export const COMPLETION_100_PERCENT_SPEEDUP_PERCENT = 3;

/** Floor for the speedup-adjusted day cost. Recipes never go below 1 day. */
export const MIN_CRAFT_DAYS = 1;

/**
 * Convert a completion result into the part of the crafting-time bonus that it
 * earns. Kept separate from the day calculation so UI surfaces can describe
 * the exact same completed multiples and percentage used by the gameplay logic.
 */
export const getCraftTimeReduction = (
  completion: number,
  recipeCompletion: number,
): { completionMultiples: number; percentage: number } => {
  const completionMultiples = Math.max(
    0,
    getBonusAndChance(completion ?? 0, recipeCompletion).guaranteed,
  );

  return {
    completionMultiples,
    percentage: completionMultiples * COMPLETION_100_PERCENT_SPEEDUP_PERCENT,
  };
};

/**
 * Compute the effective in-game day cost for a craft after applying the
 * completion-based speedup from issue #8867. The player's best completion on
 * the recipe (`basicBestCompletion`/`perfectBestCompletion`/`sublimeBestCompletion`)
 * is converted to full 100% Completion crossings via
 * `getBonusAndChance(...).guaranteed`, then each crossing removes
 * `COMPLETION_100_PERCENT_SPEEDUP_PERCENT` from the base day cost. The result is
 * floored to the nearest whole day and clamped to `MIN_CRAFT_DAYS` so a
 * mastered recipe never drops below 1 day per craft.
 *
 * Returns the base days unchanged when the base is non-positive (defensive
 * guard against broken recipe data, mirrors the `bulkCraftYearCap` pattern).
 */
export const getCraftDaysForCompletion = (
  baseDays: number,
  bestCompletion: number,
  recipeCompletion: number,
): number => {
  if (baseDays <= 0) return baseDays;

  const { completionMultiples, percentage } = getCraftTimeReduction(
    bestCompletion,
    recipeCompletion,
  );

  if (completionMultiples <= 0) {
    return Math.max(MIN_CRAFT_DAYS, baseDays);
  }

  const speedupMultiplier = 1 - percentage / 100;
  const reducedDays = Math.floor(baseDays * speedupMultiplier);

  return Math.max(MIN_CRAFT_DAYS, reducedDays);
};

/**
 * Calculate instant-craft time for a batch. `baseDays` already includes the
 * crafting room discount when a room is active, so combine those adjusted days
 * without applying the room discount again. The completion speedup and its
 * one-day minimum are then applied to the combined room batch duration.
 */
export const getBulkCraftDaysForCompletion = (
  baseDays: number,
  count: number,
  bestCompletion: number,
  recipeCompletion: number,
  hasCraftingRoom: boolean,
): number => {
  if (count <= 0) return 0;

  if (!hasCraftingRoom) {
    return getCraftDaysForCompletion(baseDays, bestCompletion, recipeCompletion) * count;
  }

  const batchBaseDays = baseDays * count;
  return getCraftDaysForCompletion(batchBaseDays, bestCompletion, recipeCompletion);
};

/** Extra stacks granted per perfection threshold crossed above the tier baseline. */
export const PERFECTION_BONUS_MULTIPLIER = 0.2;

export const getMaxSublimeSteps = (
  recipe: Pick<RecipeItem, 'realm' | 'sublimeItem'>,
  playerRealm: Realm,
  maxStepsBoost = 0,
): number => {
  const recipeRealm = recipe.realm === 'any' ? 'bodyForging' : recipe.realm;
  return (
    (recipe.sublimeItem ? 2 : 1) +
    realms.indexOf(playerRealm) +
    realms.indexOf(recipeRealm) +
    maxStepsBoost
  );
};

/**
 * Calculate the stack count for a crafted item based on perfection score.
 * Each perfection threshold crossing above the craft tier baseline adds 20% more stacks.
 * @param baseStacks - The item's base stack count
 * @param perfectionSuccess - Number of threshold crossings achieved (guaranteed + bonus roll)
 * @param perfectionBonus - Baseline crossings for the craft tier (1 for perfect, 2 for sublime)
 */
/** Production only applies when the current craft result contains multiple items. */
export const applyProduction = (
  baseStacks: number,
  production: number,
  resultStacks = baseStacks,
): number =>
  resultStacks > 1 ? Math.floor(resultStacks * (1 + Math.max(0, production) / 100)) : resultStacks;

export const calcPerfectionStacks = (
  baseStacks: number,
  perfectionSuccess: number,
  perfectionBonus: number,
  production = 0,
): number =>
  applyProduction(
    baseStacks,
    production,
    Math.floor(
      baseStacks * (1 + (perfectionSuccess - perfectionBonus) * PERFECTION_BONUS_MULTIPLIER),
    ),
  );

/**
 * Calculate the harmony augment quality for a sublime craft.
 *
 * The base formula is `perfectionSuccess - 2`; the two baselines are the
 * thresholds the player must cross to enter the sublime tier. When the recipe
 * has no dedicated `sublimeItem`, the sublime branch produces the perfect item
 * instead. There is no perfect to sublime upgrade to consume a star in that
 * case, so the result gets one extra star (`perfectionSuccess - 1`).
 *
 * @param perfectionSuccess - Number of threshold crossings achieved (guaranteed + bonus roll)
 * @param hasSublimeItem - Whether the recipe defines an explicit `sublimeItem`
 * @returns The harmony augment quality to stamp on the crafted item
 */
export const calcSublimeQuality = (perfectionSuccess: number, hasSublimeItem: boolean): number =>
  perfectionSuccess - (hasSublimeItem ? 2 : 1);

/** The maximum quality includes any bonus stars awarded at the cap. */
export const getMaxQualityTier = (
  recipe: Pick<RecipeItem, 'realm' | 'sublimeItem'>,
  playerRealm: Realm,
  maxQualityBoost = 0,
): number =>
  calcSublimeQuality(getMaxSublimeSteps(recipe, playerRealm), !!recipe.sublimeItem) + maxQualityBoost;

/**
 * Calculate the min/max stack range for a craft preview based on best recorded score.
 * Min uses guaranteed crossings, max uses guaranteed+1 (only shown when bonusChance > 0).
 */
export const calcPerfectionStacksRange = (
  baseStacks: number,
  bestResult: number | undefined,
  hasPreviousCompletion: boolean,
  perfectionTarget: number,
  perfectionBonus: number,
  production = 0,
): { min: number; max: number } => {
  if (!hasPreviousCompletion || !bestResult) {
    return {
      min: applyProduction(baseStacks, production),
      max: applyProduction(baseStacks, production),
    };
  }
  const score = getBonusAndChance(bestResult, perfectionTarget);
  const min = calcPerfectionStacks(baseStacks, score.guaranteed, perfectionBonus, production);
  if (score.bonusChance === 0) {
    return { min, max: min };
  }
  const max = calcPerfectionStacks(baseStacks, score.guaranteed + 1, perfectionBonus, production);
  return { min, max };
};

/**
 * Inverse of getBonusAndChance: the raw value that grades to exactly `score`
 * threshold crossings (whole crossings plus the fraction into the next one)
 * against `target`.
 */
export const getValueForScore = (score: number, target: number): number => {
  if (score <= 0 || target <= 0) {
    return 0;
  }

  let currentTarget = target;
  let remaining = score;
  let value = 0;

  while (remaining >= 1 && currentTarget > 0) {
    value += currentTarget;
    remaining -= 1;
    currentTarget = Math.floor(currentTarget * EXPONENTIAL_SCALING_FACTOR);
  }

  return Math.round(value + remaining * currentTarget);
};

/**
 * Convert a value graded against one target into the value that grades to the
 * same percentage against another target. Sublime crafts run against a
 * harmony-scaled target (see craftingSlice) while the recipe screens grade
 * recorded bests against the unscaled recipe target, so recorded results are
 * converted on craft end to keep the two percentages identical.
 */
export const rescaleValueToTarget = (
  value: number,
  fromTarget: number,
  toTarget: number,
): number => {
  if (value <= 0 || fromTarget <= 0 || toTarget <= 0 || fromTarget === toTarget) {
    return value;
  }
  const score = getBonusAndChance(value, fromTarget);
  return getValueForScore(score.guaranteed + score.bonusChance, toTarget);
};

// Issue #9613: crafting variables mirror combat's buffAggregations.
export const injectCraftingBuffVariables = (
  buffs: CraftingBuff[] | undefined,
  variables: Record<string, number>,
): void => {
  const distinctNamesByGroup = new Map<string, Set<string>>();
  for (const buff of buffs ?? []) {
    if (buff.stacks <= 0) {
      continue;
    }

    variables[buff.name] = buff.stacks;
    variables[flag(buff.name)] = buff.stacks;

    if (buff.buffType) {
      const flaggedType = flag(buff.buffType);
      variables[flaggedType] = (variables[flaggedType] ?? 0) + buff.stacks;

      let names = distinctNamesByGroup.get(flaggedType);
      if (names === undefined) {
        names = new Set<string>();
        distinctNamesByGroup.set(flaggedType, names);
      }
      names.add(buff.name);
    }
  }

  for (const [flaggedType, names] of distinctNamesByGroup) {
    variables[`unique_${flaggedType}`] = names.size;
  }
};

const applyCraftingStatCondition = (
  stat: CraftingStatistic,
  value: number,
  condition: CraftingCondition,
  recipeConditionEffect: RecipeConditionEffect,
): number => {
  const conditionEffects = recipeConditionEffect.conditionEffects[condition].effects;

  if (stat === 'control') {
    conditionEffects.forEach((e) => {
      if (e.kind === 'control') {
        value *= 1 + e.multiplier;
      }
    });
  } else if (stat === 'intensity') {
    conditionEffects.forEach((e) => {
      if (e.kind === 'intensity') {
        value *= 1 + e.multiplier;
      }
    });
  } else if (craftingCostReductionStats.has(stat) || craftingCostPenaltyStats.has(stat)) {
    const kind = stat.startsWith('qi') ? 'pool' : 'stability';
    for (const effect of conditionEffects) {
      if (effect.kind !== kind) continue;
      if (craftingCostReductionStats.has(stat) && effect.multiplier < 1) {
        value = combineCraftingCostStat(stat, value, (1 - effect.multiplier) * 100);
      } else if (craftingCostPenaltyStats.has(stat) && effect.multiplier > 1) {
        value = combineCraftingCostStat(stat, value, (effect.multiplier - 1) * 100);
      }
    }
  }

  return value;
};

const calculateActualStat = (
  stat: CraftingStatistic,
  entity: CraftingEntity,
  condition: CraftingCondition,
  recipeConditionEffect: RecipeConditionEffect,
  progress: ProgressState,
  recipeStats: CraftingRecipeStats,
  buffContributions?: number[],
): number => {
  let value = entity.stats[stat] ?? 0;
  const variables: Record<string, number> = {
    ...entity.stats,
    charismaMultiplier: entity.charismaMultiplier ?? 1,
    completion: progress.completion,
    perfection: progress.perfection,
    stability: progress.stability,
    maxcompletion: recipeStats.completion,
    maxperfection: recipeStats.perfection,
    maxstability: recipeStats.stability,
    stabilitypenalty: progress.stabilityPenalty,
  };

  const completedChance = getBonusAndChance(progress.completion, recipeStats.completion);
  const perfectionChance = getBonusAndChance(progress.perfection, recipeStats.perfection);
  variables['completionPercentage'] = Math.floor(
    (completedChance.guaranteed + completedChance.bonusChance) * 100,
  );
  variables['perfectionPercentage'] = Math.floor(
    (perfectionChance.guaranteed + perfectionChance.bonusChance) * 100,
  );

  injectCraftingBuffVariables(entity.buffs, variables);

  // Fullness-dependent output bonuses use the effective capacity, including buffs.
  if (stat === 'completionBoost' || stat === 'perfectionBoost') {
    variables.maxpool = calculateActualStat(
      'maxpool',
      entity,
      condition,
      recipeConditionEffect,
      progress,
      recipeStats,
    );
  }

  // Buff equations that derive another stat need the fully accumulated action
  // success bonus. `entity.stats` holds only its base value, while the bonuses
  // from Fate's Favor, Harmonious Precision, and other buffs are evaluated in
  // this function's per-stat loop.
  if (stat !== 'successChanceBonus') {
    variables.successChanceBonus = entity.buffs.reduce((total, buff) => {
      const scaling = buff.stats?.successChanceBonus;
      if (!scaling || buff.stacks <= 0) {
        return total;
      }

      return (
        total +
        evaluateScaling(scaling, { ...variables, ...buff.internalState, stacks: buff.stacks }, 1)
      );
    }, variables.successChanceBonus ?? 0);
  }

  for (const buff of entity.buffs) {
    const scaling = buff.stats?.[stat];
    if (!scaling) {
      buffContributions?.push(0);
      continue;
    }

    // The buff's own internal state is in scope for its stat scalings, so a
    // stat can be driven by a counter the buff maintains rather than by its
    // stack count. `stacks` is written last and always wins, so a state key
    // that happens to be named `stacks` cannot shadow the real one.
    const rawVal = evaluateScaling(
      scaling,
      { ...variables, ...buff.additionalVariables, ...buff.internalState, stacks: buff.stacks },
      1,
    );
    const previousValue = value;

    if (craftingCostReductionStats.has(stat) || craftingCostPenaltyStats.has(stat)) {
      value = combineCraftingCostStat(stat, value, rawVal);
    } else {
      value += rawVal;
    }

    buffContributions?.push(value - previousValue);
  }

  return applyCraftingStatCondition(stat, value, condition, recipeConditionEffect);
};

export const getActualStat = (
  stat: CraftingStatistic,
  entity: CraftingEntity,
  condition: CraftingCondition,
  recipeConditionEffect: RecipeConditionEffect,
  progress: ProgressState,
  recipeStats: CraftingRecipeStats,
): number =>
  calculateActualStat(stat, entity, condition, recipeConditionEffect, progress, recipeStats);

export const getCraftingStatBreakdown = (
  stat: CraftingStatistic,
  entity: CraftingEntity,
  condition: CraftingCondition,
  recipeConditionEffect: RecipeConditionEffect,
  progress: ProgressState,
  recipeStats: CraftingRecipeStats,
): {
  base: number;
  buffs: { buff: CraftingBuff; value: number }[];
  conditionContribution: number;
} => {
  const contributions: number[] = [];
  const total = calculateActualStat(
    stat,
    entity,
    condition,
    recipeConditionEffect,
    progress,
    recipeStats,
    contributions,
  );
  const base = entity.stats[stat] ?? 0;
  const buffTotal = contributions.reduce((sum, value) => sum + value, 0);

  return {
    base,
    buffs: contributions.map((value, index) => ({ buff: entity.buffs[index], value })),
    conditionContribution: total - base - buffTotal,
  };
};

export const getVariablesFromCraftingEntity = (
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
): Record<string, number> => {
  const output: Record<string, number> = {
    charismaMultiplier: entity.charismaMultiplier ?? 1,
  };
  // Most stats have no buff equation. Only build the equation inputs for
  // stats that actually need them, using the current buffs on each resolution.
  const modifiedStats = new Set(entity.buffs.flatMap((buff) => Object.keys(buff.stats ?? {})));
  const condition = progress?.condition ?? 'neutral';
  for (const stat of craftingStatistics) {
    output[stat] = modifiedStats.has(stat)
      ? getActualStat(stat, entity, condition, recipe.conditionType, progress, recipe)
      : applyCraftingStatCondition(stat, entity.stats[stat] ?? 0, condition, recipe.conditionType);
  }

  output['maxcompletion'] = recipe?.completion ?? 10;
  output['maxperfection'] = recipe?.perfection ?? 10;
  output['maxstability'] = recipe?.stability ?? 10;

  output['completion'] = progress?.completion ?? 0;
  output['perfection'] = progress?.perfection ?? 0;
  output['stability'] = progress?.stability ?? 10;
  output['step'] = progress?.step ?? 0;

  output['qiDroplets'] = entity.stats.qiDroplets ?? 0;
  output['maxqiDroplets'] = entity.stats.maxqiDroplets ?? 0;

  // Crafting-state conditions for auto-use rules. Each specific harmony / recipe
  // condition archetype / polarity is a 0/1 flag variable; only the currently
  // active state gets set to 1, the rest read as 0 (evalExp treats unset symbols
  // as 0). This mirrors how buff-name conditions work - no numeric enum index.
  output['harmony'] = progress?.harmony ?? 0;
  if (recipe?.harmonyType) {
    output[flag(harmonyConditionKey(recipe.harmonyType))] = 1;
  }
  if (recipe?.conditionType?.name) {
    output[flag(recipeConditionKey(recipe.conditionType.name))] = 1;
  }
  output[flag(currentConditionKey(progress?.condition ?? 'neutral'))] = 1;

  const completedChance = getBonusAndChance(progress.completion, recipe.completion);
  const perfectionChance = getBonusAndChance(progress.perfection, recipe.perfection);

  output['completionPercentage'] = Math.floor(
    (completedChance.guaranteed + completedChance.bonusChance) * 100,
  );
  output['perfectionPercentage'] = Math.floor(
    (perfectionChance.guaranteed + perfectionChance.bonusChance) * 100,
  );

  injectCraftingBuffVariables(entity.buffs, output);

  return output;
};

/** @deprecated Use getVariablesFromCraftingEntity instead */
export const getCraftingVariables = getVariablesFromCraftingEntity;

export const evaluateCondition = (
  condition: CraftingTechniqueCondition,
  entity: CraftingEntity,
  variables: Record<string, number>,
  selfStacks: number,
  progress: ProgressState,
  state: CraftingState,
): boolean => {
  switch (condition.kind) {
    case 'buff':
      const buffCount =
        condition.buff === 'self' ? selfStacks : (variables[condition.buff.name] ?? 0);
      if (condition.mode === 'more') {
        return buffCount >= condition.count;
      } else if (condition.mode === 'less') {
        return buffCount < condition.count;
      } else {
        return buffCount === condition.count;
      }
    case 'pool':
      const poolPerc = (variables.pool / variables.maxpool) * 100;
      if (condition.mode === 'more') {
        return poolPerc >= condition.percentage;
      } else {
        return poolPerc < condition.percentage;
      }
    case 'perfection':
      const perfPerc = (progress.perfection / state.recipeStats!.perfection) * 100;
      if (condition.mode === 'more') {
        return perfPerc >= condition.percentage;
      } else {
        return perfPerc < condition.percentage;
      }
    case 'stability':
      const stabPerc = (progress.stability / state.recipeStats!.stability) * 100;
      if (condition.mode === 'more') {
        return stabPerc >= condition.percentage;
      } else {
        return stabPerc < condition.percentage;
      }
    case 'completion':
      const compPerc = (progress.completion / state.recipeStats!.completion) * 100;
      if (condition.mode === 'more') {
        return compPerc >= condition.percentage;
      } else {
        return compPerc < condition.percentage;
      }
    case 'toxicity':
      const toxicityPerc = (entity.stats.toxicity / state.player!.stats.maxtoxicity) * 100;
      if (condition.mode === 'more') {
        return toxicityPerc >= condition.percentage;
      } else {
        return toxicityPerc < condition.percentage;
      }
    case 'condition':
      return (
        evalExpNoFloor(condition.condition, {
          ...variables,
          stacks: selfStacks,
          count: condition.count ?? 0,
        }) > 0
      );
    case 'chance':
      return Math.random() * 100 < condition.percentage;
  }
};

const calculateMaxValueWithBonus = (
  baseValue: number,
  recipe: RecipeItem,
  realm: Realm,
  canBonus: boolean,
  maxStepsBoost: number = 0,
): { flat: number; percentage: number } => {
  const hasScalableReward =
    getEffectivePerfectionEffect(recipe) !== 'none' ||
    (recipe.customThreshold !== undefined && recipe.customThreshold.threshold > 0);
  const boost = hasScalableReward ? maxStepsBoost : 0;
  const maxSteps = Math.max(
    1,
    canBonus ? getMaxSublimeSteps(recipe, realm, boost) : (recipe.sublimeItem ? 2 : 1) + boost,
  );

  // Use the same logic as getBonusAndChance to calculate max value
  let currentTarget = baseValue;
  let totalValue = 0;

  for (let step = 0; step < maxSteps; step++) {
    totalValue += currentTarget;
    currentTarget = Math.floor(currentTarget * EXPONENTIAL_SCALING_FACTOR);
  }

  return {
    flat: Math.floor(totalValue),
    percentage: maxSteps * 100,
  };
};

/**
 * Sum every active buff's `bonusMaximumQuality` value into the step count that
 * will lift the perfection/completion cap. Mirrors the read path that
 * `CraftingScreen.completeCraft` uses for `bonusHiddenPotential`: each buff's
 * Scaling is evaluated against the live entity stats (the `eqn` is stripped so
 * a stack-driven multiplier is not double-applied) and the integer parts are
 * summed. Returns the boost to feed into `getMaxCompletion` /
 * `getMaxPerfection`; pass `0` when no player context is available.
 */
export const getMaxStepsBoost = (entity: Pick<CraftingEntity, 'buffs' | 'stats'>): number => {
  let boost = 0;
  for (const buff of entity.buffs ?? []) {
    if (buff.bonusMaximumQuality) {
      const value = evaluateScaling(
        { ...buff.bonusMaximumQuality, eqn: undefined },
        { ...entity.stats, stacks: 1 },
        1,
      );
      boost += Math.floor(value);
    }
  }
  return boost;
};

/**
 * Same shape as `getMaxStepsBoost`, but for the `bonusQuality` field that
 * awards potential stars only on a maximum-tier perfection finish. Returns the
 * total stars to award to the crafted item when the craft reaches its cap.
 */
export const getBonusQuality = (entity: Pick<CraftingEntity, 'buffs' | 'stats'>): number => {
  let bonus = 0;
  for (const buff of entity.buffs ?? []) {
    if (buff.bonusQuality) {
      const value = evaluateScaling(
        { ...buff.bonusQuality, eqn: undefined },
        { ...entity.stats, stacks: 1 },
        1,
      );
      bonus += Math.floor(value);
    }
  }
  return bonus;
};

/** Ceiling boost for previews: the lifted cap plus the stars for reaching it. */
export const getMaxQualityBoost = (entity: Pick<CraftingEntity, 'buffs' | 'stats'>): number =>
  getMaxStepsBoost(entity) + getBonusQuality(entity);

export const computeCraftCompletionBonuses = (
  entity: Pick<CraftingEntity, 'buffs' | 'stats'>,
  perfectionMaxStepsReached: boolean,
): { quality: number; hiddenPotential: number | undefined } => {
  let hiddenPotential = 0;
  for (const buff of entity.buffs ?? []) {
    if (buff.bonusHiddenPotential) {
      const value = evaluateScaling(
        { ...buff.bonusHiddenPotential, eqn: undefined },
        { ...entity.stats, stacks: 1 },
        1,
      );
      hiddenPotential += Math.floor(value);
    }
  }
  const quality = perfectionMaxStepsReached ? getBonusQuality(entity) : 0;
  return {
    quality,
    hiddenPotential: hiddenPotential > 0 ? hiddenPotential : undefined,
  };
};

export const getMaxCompletion = (
  recipe: RecipeItem,
  recipeStats: CraftingRecipeStats,
  realm: Realm,
  maxStepsBoost: number = 0,
): { flat: number; percentage: number } => {
  return calculateMaxValueWithBonus(
    recipeStats.completion,
    recipe,
    realm,
    recipe.canOvercraft ?? false,
    maxStepsBoost,
  );
};

/** The realm milestone that activates maximum-quality equipment effects. */
export const getPerfectionMilestone = (
  recipe: RecipeItem,
  recipeStats: CraftingRecipeStats,
  realm: Realm,
  maxStepsBoost: number = 0,
): { flat: number; percentage: number } => {
  return calculateMaxValueWithBonus(
    recipeStats.perfection,
    recipe,
    realm,
    recipe.canOvercraft ?? false,
    maxStepsBoost,
  );
};

export const getMaxPerfection = (
  recipe: RecipeItem,
  recipeStats: CraftingRecipeStats,
  realm: Realm,
  maxStepsBoost = 0,
): { flat: number; percentage: number } =>
  recipe.tournamentPill
    ? { flat: Infinity, percentage: Infinity }
    : getPerfectionMilestone(recipe, recipeStats, realm, maxStepsBoost);

/**
 * Decide whether the in-progress craft should auto-complete right now. Returns
 * true when stability has dropped to 0 (the craft failed and should resolve
 * immediately) or when BOTH the completion and perfection bars have reached
 * their per-recipe caps. Once both bars are maxed, additional bars only buy
 * Qi Control / quality tier bonuses, not more crafting-time reduction, so
 * there is nothing left for the player to grind for in the speedup math.
 *
 * Issue #9127: previously this also fired when reclaim hit its 80% cap
 * (completion crosses five thresholds) and perfection was maxed, which cut
 * the player off before they could bank extra time-reduction thresholds from
 * further completion. That shortcut was removed; auto-complete now requires
 * both bars at their natural caps.
 */
export const shouldAutoCompleteCraft = (
  progressState: ProgressState,
  recipe: RecipeItem,
  recipeStats: CraftingRecipeStats,
  realm: Realm,
  maxStepsBoost: number = 0,
): boolean => {
  if (progressState.stability <= 0) {
    return true;
  }

  const completionMaxFlat = getMaxCompletion(recipe, recipeStats, realm, maxStepsBoost).flat;
  const perfectionMaxFlat = getMaxPerfection(recipe, recipeStats, realm, maxStepsBoost).flat;

  return (
    progressState.completion >= completionMaxFlat && progressState.perfection >= perfectionMaxFlat
  );
};

/** Whether the completed craft should refund up to 80% of consumed ingredients. */
export const shouldReclaimMaterials = (
  recipe: Pick<RecipeItem, 'isSublimeCraft' | 'researchGlyphHarmony' | 'tournamentPill'>,
  completionSuccess: number,
): boolean =>
  recipe.isSublimeCraft === true &&
  completionSuccess > 1 &&
  recipe.researchGlyphHarmony === undefined &&
  recipe.tournamentPill === undefined;
