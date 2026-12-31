import { describe, it, expect } from 'vitest';
import {
  getBonusAndChance,
  calcPerfectionStacks,
  calcPerfectionStacksRange,
  calcSublimeQuality,
  rescaleValueToTarget,
  getCraftDaysForCompletion,
  getBulkCraftDaysForCompletion,
  COMPLETION_100_PERCENT_SPEEDUP_PERCENT,
  MIN_CRAFT_DAYS,
  getCraftTimeReduction,
  getMaxCompletion,
  getMaxPerfection,
  shouldAutoCompleteCraft,
  shouldReclaimMaterials,
} from './craftingUtils';
import type { CraftingRecipeStats } from '../types';
import type { ProgressState } from '../types';
import type { RecipeItem, Item } from '../types';

// getBonusAndChance uses an exponential scaling factor of 1.3:
// threshold(n) = floor(threshold(n-1) * 1.3)
// threshold(0)=target, threshold(1)=floor(target*1.3), etc.

describe('getBonusAndChance', () => {
  it('returns 0 guaranteed and full remaining when value < target', () => {
    const result = getBonusAndChance(5, 10);
    expect(result.guaranteed).toBe(0);
    expect(result.bonusChance).toBeCloseTo(0.5);
    expect(result.nextThreshold).toBe(10); // value + (target - remaining) = 5 + (10 - 5) = 10
  });

  it('returns 1 guaranteed with zero bonus when value exactly equals target', () => {
    const result = getBonusAndChance(10, 10);
    expect(result.guaranteed).toBe(1);
    // remaining=0, next target=floor(10*1.3)=13; bonusChance=0/13=0
    expect(result.bonusChance).toBe(0);
    // nextThreshold = 10 + 13 = 23
    expect(result.nextThreshold).toBe(23);
  });

  it('returns 0 guaranteed when value is 0', () => {
    const result = getBonusAndChance(0, 10);
    expect(result.guaranteed).toBe(0);
    expect(result.bonusChance).toBe(0);
    expect(result.nextThreshold).toBe(10);
  });

  it('returns 2 guaranteed for two threshold crossings', () => {
    // threshold(0)=10, threshold(1)=floor(10*1.3)=13, total to reach guaranteed=2: 10+13=23
    const result = getBonusAndChance(23, 10);
    expect(result.guaranteed).toBe(2);
    // remaining=0, next target=floor(13*1.3)=16; bonusChance=0
    expect(result.bonusChance).toBe(0);
    expect(result.nextThreshold).toBe(39); // 23 + 16
  });

  it('returns correct partial bonus chance between thresholds', () => {
    // value=15, target=10: 15>=10 → guaranteed=1, remaining=5, next=13; bonusChance=5/13
    const result = getBonusAndChance(15, 10);
    expect(result.guaranteed).toBe(1);
    expect(result.bonusChance).toBeCloseTo(5 / 13);
    expect(result.nextThreshold).toBe(15 + (13 - 5)); // 15 + 8 = 23
  });

  it('handles large value with multiple guaranteed crossings', () => {
    // t0=20, t1=floor(20*1.3)=26, t2=floor(26*1.3)=33
    // value=50: 50>=20 → r=30,g=1; 30>=26 → r=4,g=2; 4<33 → done
    const result = getBonusAndChance(50, 20);
    expect(result.guaranteed).toBe(2);
    expect(result.bonusChance).toBeCloseTo(4 / 33);
  });

  it('handles target=1 with multiple consecutive crossings', () => {
    // t0=1, t1=1, t2=1 (floor(1*1.3)=1), so each step = 1 guaranteed
    // value=5: 5 threshold crossings
    const result = getBonusAndChance(5, 1);
    expect(result.guaranteed).toBeGreaterThanOrEqual(4);
  });
});

/**
 * Tests for issue #8867: "Crafting takes too much in-game time". The maintainer
 * agreed to reduce the in-game day cost of a craft by 3% per full 100%
 * Completion the player achieves, floored at 1 day. These tests pin the helper
 * so future edits cannot add a cap, raise the minimum, or change the rounding direction
 * without also updating this test.
 */
describe('getCraftDaysForCompletion (issue #8867)', () => {
  // The recipe `completion` value used as the divisor for `getBonusAndChance`.
  // The exact value does not matter; we just need something so the player's
  // best completion maps to a known number of full 100% crossings.
  const RECIPE_COMPLETION = 100;

  it('pins the agreed percent and floor so reviewers can see the values', () => {
    expect(COMPLETION_100_PERCENT_SPEEDUP_PERCENT).toBe(3);
    expect(MIN_CRAFT_DAYS).toBe(1);
  });

  it('returns base days unchanged when the player has no completion yet', () => {
    // No full 100% Completion means 0% off, so the full base days are kept.
    expect(getCraftDaysForCompletion(30, 0, RECIPE_COMPLETION)).toBe(30);
  });

  it('returns base days unchanged below the first full 100% Completion', () => {
    // bestCompletion=50 with target=100 means guaranteed=0, so 0% off.
    expect(getCraftDaysForCompletion(20, 50, RECIPE_COMPLETION)).toBe(20);
  });

  it('applies 3% off for one full 100% Completion', () => {
    // bestCompletion=100 with target=100 means guaranteed=1, so 1*3%=3% off.
    // 20 * 0.97 = 19.4, then floored to 19.
    expect(getCraftDaysForCompletion(20, 100, RECIPE_COMPLETION)).toBe(19);
  });

  it('applies 3% for every full 100% Completion reached', () => {
    // Thresholds with target=100: 100, 130, 169, 219, 284. Their sum is 902,
    // so bestCompletion=1000 has crossed five full Completion thresholds.
    // 5*3%=15% off, so 20 * 0.85 = 17, then floored to 17.
    expect(getCraftDaysForCompletion(20, 1000, RECIPE_COMPLETION)).toBe(17);
  });

  it('continues reducing the time beyond 10 completed hundreds', () => {
    const reduction = getCraftTimeReduction(10000, RECIPE_COMPLETION);
    expect(reduction.completionMultiples).toBeGreaterThan(10);
    expect(reduction.percentage).toBeGreaterThan(30);
    expect(getCraftDaysForCompletion(20, 10000, RECIPE_COMPLETION)).toBeLessThan(14);
  });

  it('never goes below 1 day even when the math would round to 0', () => {
    // Even a reduction large enough to reach zero is clamped to 1 day.
    expect(getCraftDaysForCompletion(1, 10000, RECIPE_COMPLETION)).toBe(1);
    expect(getCraftDaysForCompletion(20, 1_000_000_000_000, RECIPE_COMPLETION)).toBe(1);
  });

  it('handles a room-discounted 1-day craft by keeping it at 1 day', () => {
    // The day-cost pipeline can already produce 1 day for cheap recipes; the
    // speedup must not push that below 1.
    expect(getCraftDaysForCompletion(1, 100, RECIPE_COMPLETION)).toBe(1);
  });

  it('returns non-positive base days unchanged as a defensive guard', () => {
    // Mirrors the `bulkCraftYearCap` pattern: bad recipe data should not be
    // silently "fixed" into a 1-day craft.
    expect(getCraftDaysForCompletion(0, 10000, RECIPE_COMPLETION)).toBe(0);
    expect(getCraftDaysForCompletion(-5, 10000, RECIPE_COMPLETION)).toBe(-5);
  });

  it('treats a zero-recipe-completion as no speedup', () => {
    // getBonusAndChance returns guaranteed=0 when target=0, so no reduction.
    expect(getCraftDaysForCompletion(10, 9999, 0)).toBe(10);
  });
});

describe('getCraftTimeReduction', () => {
  it('exposes the same full-Completion bonus used by the day calculation', () => {
    expect(getCraftTimeReduction(1000, 100)).toEqual({
      completionMultiples: 5,
      percentage: 15,
    });
  });

  it('does not cap the player-facing bonus', () => {
    const reduction = getCraftTimeReduction(10000, 100);
    expect(reduction.completionMultiples).toBeGreaterThan(10);
    expect(reduction.percentage).toBeGreaterThan(30);
  });

  it('reports no bonus before the first full 100% Completion', () => {
    expect(getCraftTimeReduction(99, 100)).toEqual({
      completionMultiples: 0,
      percentage: 0,
    });
  });
});

describe('getBulkCraftDaysForCompletion', () => {
  const RECIPE_COMPLETION = 100;

  it('keeps the room-adjusted time for one craft and combines it across the batch', () => {
    expect(getBulkCraftDaysForCompletion(4, 1, 0, RECIPE_COMPLETION, true)).toBe(4);
    expect(getBulkCraftDaysForCompletion(4, 2, 0, RECIPE_COMPLETION, true)).toBe(8);
    expect(getBulkCraftDaysForCompletion(4, 4, 0, RECIPE_COMPLETION, true)).toBe(16);
  });

  it('applies completion speedup once to the combined room batch duration', () => {
    expect(getBulkCraftDaysForCompletion(20, 2, 100, RECIPE_COMPLETION, true)).toBe(38);
  });

  it('matches the room recipe estimate for one craft before combining the batch', () => {
    // The room-adjusted base is 7 days. Eleven Completion crossings reduce
    // one craft to 4 days, and four crafts take 18 days after one batch-wide
    // speedup. The room discount must not be applied a second time here.
    expect(getBulkCraftDaysForCompletion(7, 1, 5595, RECIPE_COMPLETION, true)).toBe(4);
    expect(getBulkCraftDaysForCompletion(7, 4, 5595, RECIPE_COMPLETION, true)).toBe(18);
  });

  it('keeps the minimum day cost when combining room crafts', () => {
    expect(getBulkCraftDaysForCompletion(1, 1, 0, RECIPE_COMPLETION, true)).toBe(1);
    expect(getBulkCraftDaysForCompletion(1, 2, 0, RECIPE_COMPLETION, true)).toBe(2);
    expect(getBulkCraftDaysForCompletion(1, 4, 0, RECIPE_COMPLETION, true)).toBe(4);
    expect(getBulkCraftDaysForCompletion(1, 6, 0, RECIPE_COMPLETION, true)).toBe(6);
  });

  it('keeps existing per-craft completion timing when no crafting room is used', () => {
    expect(getBulkCraftDaysForCompletion(1, 4, 0, RECIPE_COMPLETION, false)).toBe(4);
    expect(getBulkCraftDaysForCompletion(20, 2, 100, RECIPE_COMPLETION, false)).toBe(38);
  });

  it('returns zero days for an empty batch', () => {
    expect(getBulkCraftDaysForCompletion(1, 0, 100, RECIPE_COMPLETION, true)).toBe(0);
  });
});

/**
 * Tests for the new craft-completion dispatch pattern (issue #8867). The
 * speedup used to be priced at Begin Craft from the player's previous best
 * completion, which made the time advance reflect what they earned LAST craft
 * rather than what they earn in the current one. The fix moves the day advance
 * to Craft Completion and re-prices it against the achievement recorded in
 * `crafting.progressState.completion`. These tests document the new caller
 * pattern: the achievement now comes from the just-completed craft, never the
 * player's saved high score.
 */
describe('getCraftDaysForCompletion (issue #8867 craft-completion dispatch)', () => {
  const RECIPE_COMPLETION = 100;

  it('prices this craft against itself, not the previous best', () => {
    // Simulate a player whose last craft crossed five Completion thresholds but this craft only
    // reached 50. Before the fix the Begin Craft dispatch would have given the
    // player 5*3 = 15% off because that the previous best; the fix instead
    // reads `progressState.completion = 50` and returns the unspeedup days.
    expect(getCraftDaysForCompletion(20, 50, RECIPE_COMPLETION)).toBe(20);

    // And the inverse: a craft that beat the previous best gets the speedup
    // it actually earned this time around, even if no earlier craft hit it.
    // bestCompletion (this craft) = 1000 → five full thresholds → 15% off.
    expect(getCraftDaysForCompletion(20, 1000, RECIPE_COMPLETION)).toBe(17);
  });

  it('floors at 1 day when the craft earns a very large reduction', () => {
    expect(getCraftDaysForCompletion(1, 10000, RECIPE_COMPLETION)).toBe(1);
  });
});

describe('calcPerfectionStacks', () => {
  it('returns baseStacks when success equals bonus (no extra crossings)', () => {
    expect(calcPerfectionStacks(10, 1, 1)).toBe(10);
  });

  it('adds 20% per extra crossing above the bonus baseline', () => {
    expect(calcPerfectionStacks(10, 2, 1)).toBe(12); // 10*(1+0.2)=12
    expect(calcPerfectionStacks(10, 3, 1)).toBe(14); // 10*(1+0.4)=14
    expect(calcPerfectionStacks(10, 4, 1)).toBe(16); // 10*(1+0.6)=16
  });

  it('reduces stacks when success is below bonus baseline', () => {
    expect(calcPerfectionStacks(10, 0, 1)).toBe(8); // 10*(1-0.2)=8
    expect(calcPerfectionStacks(10, 0, 2)).toBe(6); // 10*(1-0.4)=6
  });

  it('floors fractional results', () => {
    // 7*(1+1*0.2)=7*1.2=8.4 → floor=8
    expect(calcPerfectionStacks(7, 2, 1)).toBe(8);
    // 3*(1+1*0.2)=3.6 → floor=3
    expect(calcPerfectionStacks(3, 2, 1)).toBe(3);
  });

  it('works for sublime tier (perfectionBonus=2)', () => {
    expect(calcPerfectionStacks(10, 2, 2)).toBe(10); // no extra crossings
    expect(calcPerfectionStacks(10, 3, 2)).toBe(12); // 1 extra
    expect(calcPerfectionStacks(10, 4, 2)).toBe(14); // 2 extra
  });

  it('returns 0 when baseStacks is 0', () => {
    expect(calcPerfectionStacks(0, 5, 1)).toBe(0);
  });
});

describe('calcPerfectionStacksRange', () => {
  it('returns baseStacks for both min and max when no previous completion', () => {
    const result = calcPerfectionStacksRange(10, 50, false, 30, 1);
    expect(result.min).toBe(10);
    expect(result.max).toBe(10);
  });

  it('returns baseStacks for both when bestResult is undefined', () => {
    const result = calcPerfectionStacksRange(10, undefined, true, 30, 1);
    expect(result.min).toBe(10);
    expect(result.max).toBe(10);
  });

  it('returns equal min and max when bestResult exactly meets threshold (no bonus chance)', () => {
    // getBonusAndChance(30, 30) → guaranteed=1, bonusChance=0, so min=max
    const result = calcPerfectionStacksRange(10, 30, true, 30, 1);
    expect(result.min).toBe(result.max);
    // calcPerfectionStacks(10, 1, 1) = 10
    expect(result.min).toBe(10);
  });

  it('returns min < max when bestResult falls between thresholds', () => {
    // getBonusAndChance(15, 10) → guaranteed=1, bonusChance=5/13 > 0
    // min=calcPerfectionStacks(10,1,1)=10, max=calcPerfectionStacks(10,2,1)=12
    const result = calcPerfectionStacksRange(10, 15, true, 10, 1);
    expect(result.min).toBe(10);
    expect(result.max).toBe(12);
  });

  it('returns min > baseStacks when guaranteed crossings exceed bonus', () => {
    // getBonusAndChance(23, 10) → guaranteed=2, bonusChance=0
    // min=max=calcPerfectionStacks(10,2,1)=12
    const result = calcPerfectionStacksRange(10, 23, true, 10, 1);
    expect(result.min).toBe(12);
    expect(result.max).toBe(12);
  });

  it('handles sublime tier (perfectionBonus=2)', () => {
    // getBonusAndChance(5, 30) → guaranteed=0, bonusChance=5/30=1/6 > 0
    // min=calcPerfectionStacks(10,0,2)=6, max=calcPerfectionStacks(10,1,2)=8
    const result = calcPerfectionStacksRange(10, 5, true, 30, 2);
    expect(result.min).toBe(6);
    expect(result.max).toBe(8);
  });
});

describe('rescaleValueToTarget', () => {
  const score = (value: number, target: number) => {
    const result = getBonusAndChance(value, target);
    return result.guaranteed + result.bonusChance;
  };

  it('leaves the value untouched when both targets match', () => {
    expect(rescaleValueToTarget(1234, 500, 500)).toBe(1234);
  });

  it('preserves the achieved percentage when converting to a smaller target', () => {
    // A sublime craft against a 1.5x complexity target, recorded against the base target.
    const rescaled = rescaleValueToTarget(31270, 1500, 1000);
    expect(score(rescaled, 1000)).toBeCloseTo(score(31270, 1500), 2);
  });

  it('preserves the achieved percentage when converting to a larger target', () => {
    const rescaled = rescaleValueToTarget(4200, 900, 1000);
    expect(score(rescaled, 1000)).toBeCloseTo(score(4200, 900), 2);
  });
});

describe('calcSublimeQuality', () => {
  // Regression for issue #8046: sublime crafting a recipe without an explicit
  // `sublimeItem` (e.g. Barbed Cuirass III Recipe) used to produce 5 stars when
  // the player expected 6. The perfect to sublime upgrade normally consumes one
  // quality star, but with no dedicated sublime item there is no upgrade, so
  // the player should get the extra star they paid for.
  it('subtracts the sublime baseline when the recipe has a sublimeItem', () => {
    expect(calcSublimeQuality(7, true)).toBe(5); // perfectionSuccess - 2
    expect(calcSublimeQuality(3, true)).toBe(1);
  });

  it('grants one extra quality star when the recipe has no sublimeItem', () => {
    expect(calcSublimeQuality(7, false)).toBe(6); // perfectionSuccess - 1, not 5
    expect(calcSublimeQuality(3, false)).toBe(2);
  });

  it('returns 0 (or below) instead of going negative for low perfectionSuccess', () => {
    // Crossing both thresholds is required to enter the sublime branch, so
    // perfectionSuccess is at least 2 in practice. The helper itself does not
    // clamp: it returns whatever the formula says, the caller decides whether
    // to stamp the augment. Verify the no-sublime-item case stays non-negative
    // for the realistic minimum (perfectionSuccess = 2).
    expect(calcSublimeQuality(2, false)).toBe(1);
  });
});

/**
 * Tests for issue #9127: crafting used to auto-complete as soon as reclaim
 * hit its 80% cap (completion crosses five thresholds) and perfection was
 * maxed, cutting the player off before they could bank extra time-reduction
 * thresholds from further completion. The fix moves the auto-stop to require
 * BOTH the completion and perfection bars to be at their per-recipe caps.
 */
describe('shouldAutoCompleteCraft (issue #9127)', () => {
  // Recipe stats that put completionMaxFlat / perfectionMaxFlat well past
  // the five-threshold reclaim cap. With target=100 and maxSteps=6 the natural
  // cap is 100 + 130 + 169 + 219 + 284 + 369 = 1271; the reclaim cap is the
  // first five of those sums, 902.
  const RECIPE_STATS: CraftingRecipeStats = {
    completion: 100,
    perfection: 100,
    stability: 100,
    conditionType: 'none' as never,
    harmonyType: 'forge' as never,
  };

  // A minimal RecipeItem that only exercises the fields the helper reads:
  // canOvercraft, sublimeItem, and realm. Other fields stay at their defaults
  // so we can construct one inline without pulling in real item data.
  const placeholderItem = {} as Item;
  const RECIPE = {
    canOvercraft: true,
    sublimeItem: undefined,
    realm: 'bodyForging',
    perfectItem: placeholderItem,
    baseItem: placeholderItem,
  } as unknown as RecipeItem;

  const makeProgress = (overrides: Partial<ProgressState>): ProgressState => ({
    completion: 0,
    perfection: 0,
    stability: 100,
    stabilityPenalty: 0,
    condition: 'neutral' as never,
    nextConditions: [],
    harmony: 0,
    step: 0,
    effectTracking: {},
    actionTracking: {},
    pillTracking: {},
    ...overrides,
  });

  it('returns true when stability reaches 0 (failure still resolves)', () => {
    const progress = makeProgress({ completion: 100, perfection: 100, stability: 0 });
    expect(shouldAutoCompleteCraft(progress, RECIPE, RECIPE_STATS, 'coreFormation')).toBe(true);
  });

  it('returns true when both completion and perfection hit their caps', () => {
    // completionMaxFlat = perfectionMaxFlat = 1271 for this recipe.
    const cap = getMaxCompletion(RECIPE, RECIPE_STATS, 'coreFormation').flat;
    expect(cap).toBe(1271);
    const perfectCap = getMaxPerfection(RECIPE, RECIPE_STATS, 'coreFormation').flat;
    expect(perfectCap).toBe(1271);
    const progress = makeProgress({ completion: cap, perfection: perfectCap, stability: 17 });
    expect(shouldAutoCompleteCraft(progress, RECIPE, RECIPE_STATS, 'coreFormation')).toBe(true);
  });

  it('does NOT auto-complete when reclaim is at max but completion is below its cap (issue #9127)', () => {
    // completion=1000 with target=100: guaranteed=5 (reclaim at max),
    // but completionMaxFlat=1271, so completion < completionMaxFlat.
    // perfection=1271 (perfectionMaxFlat). This is the force stop scenario
    // from the bug report; the fix must return false here so the player can
    // keep grinding for more 3% time-reduction thresholds.
    const progress = makeProgress({ completion: 1000, perfection: 1271, stability: 17 });
    expect(shouldAutoCompleteCraft(progress, RECIPE, RECIPE_STATS, 'coreFormation')).toBe(false);
  });

  it('does NOT auto-complete when only perfection is at max', () => {
    const progress = makeProgress({ completion: 500, perfection: 1271, stability: 50 });
    expect(shouldAutoCompleteCraft(progress, RECIPE, RECIPE_STATS, 'coreFormation')).toBe(false);
  });

  it('does NOT auto-complete when only completion is at max', () => {
    const progress = makeProgress({ completion: 1271, perfection: 500, stability: 50 });
    expect(shouldAutoCompleteCraft(progress, RECIPE, RECIPE_STATS, 'coreFormation')).toBe(false);
  });

  it('does NOT auto-complete on a non-overcraft recipe when neither bar is capped', () => {
    // No canOvercraft drops the cap to a single threshold (100), so values
    // must stay under 100 to land below the cap on this recipe.
    const plainRecipe = { ...RECIPE, canOvercraft: false } as unknown as RecipeItem;
    const progress = makeProgress({ completion: 50, perfection: 50, stability: 50 });
    expect(shouldAutoCompleteCraft(progress, plainRecipe, RECIPE_STATS, 'coreFormation')).toBe(
      false,
    );
  });
});

describe('shouldReclaimMaterials (issue #10582)', () => {
  const placeholder = {} as Item;
  const makeRecipe = (
    overrides: Partial<RecipeItem> = {},
  ): RecipeItem =>
    ({
      isSublimeCraft: true,
      canOvercraft: true,
      realm: 'bodyForging',
      baseItem: placeholder,
      perfectItem: placeholder,
      ...overrides,
    }) as unknown as RecipeItem;

  it('refunds a normal sublime craft that crossed at least one completion threshold', () => {
    expect(shouldReclaimMaterials(makeRecipe(), 2)).toBe(true);
    expect(shouldReclaimMaterials(makeRecipe(), 5)).toBe(true);
  });

  it('does NOT refund when the recipe is not a sublime craft', () => {
    expect(shouldReclaimMaterials(makeRecipe({ isSublimeCraft: false }), 4)).toBe(false);
    expect(shouldReclaimMaterials(makeRecipe({ isSublimeCraft: undefined }), 4)).toBe(false);
  });

  it('does NOT refund when completion has not crossed its first threshold', () => {
    expect(shouldReclaimMaterials(makeRecipe(), 0)).toBe(false);
    expect(shouldReclaimMaterials(makeRecipe(), 1)).toBe(false);
  });

  it('does NOT refund on a research glyph inscription (issue #10582)', () => {
    const glyphRecipe = makeRecipe({ researchGlyphHarmony: 'captivatingCadence' });
    expect(shouldReclaimMaterials(glyphRecipe, 5)).toBe(false);
  });

  it('does NOT refund on a tournament contest craft (issue #10582)', () => {
    const contestRecipe = makeRecipe({ tournamentPill: 'ember' as never });
    expect(shouldReclaimMaterials(contestRecipe, 5)).toBe(false);
  });
});
