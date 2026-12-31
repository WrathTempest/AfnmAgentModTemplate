import { describe, expect, it } from 'vitest';
import { healingPillRecipeBodyForging } from '../../items/recipes/pill/healingPillRecipe';
import { sectRecipeHall } from './sectRecipeHall';

describe('sect recipe hall', () => {
  it('offers the Body Forging Healing Pill recipe', () => {
    expect(sectRecipeHall.recipePool.bodyForging).toContain(healingPillRecipeBodyForging.name);
  });
});
