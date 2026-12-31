import { describe, expect, it } from 'vitest';
import { barbedCuirassIIIRecipe } from '../data/items/recipes/clothing/barbedCuirassRecipe';
import { controlCondition } from '../data/crafting/conditions';
import {
  calcSublimeQuality,
  getBonusAndChance,
  getMaxPerfection,
  getMaxQualityTier,
} from './craftingUtils';
import { CraftingRecipeStats } from '../types/craftingTechnique';

describe('sublime quality maximum without a sublime result - issue #8042', () => {
  it('pins Barbed Cuirass to six attainable quality tiers', () => {
    expect(barbedCuirassIIIRecipe.sublimeItem).toBeUndefined();

    const recipe = { ...barbedCuirassIIIRecipe, canOvercraft: true };
    const stats: CraftingRecipeStats = {
      completion: 100,
      perfection: 100,
      stability: 60,
      conditionType: controlCondition,
      harmonyType: 'formless',
    };
    const maxPerfection = getMaxPerfection(recipe, stats, 'qiCondensation');
    const maxPerfectionSuccess = getBonusAndChance(maxPerfection.flat, stats.perfection).guaranteed;
    const maxQuality = calcSublimeQuality(maxPerfectionSuccess, !!recipe.sublimeItem);

    expect(maxPerfection.percentage).toBe(700);
    expect(maxQuality).toBe(6);
    expect(getMaxQualityTier(recipe, 'qiCondensation')).toBe(6);
    expect(
      getMaxQualityTier({ ...recipe, sublimeItem: recipe.perfectItem }, 'qiCondensation'),
    ).toBe(6);
  });
});
