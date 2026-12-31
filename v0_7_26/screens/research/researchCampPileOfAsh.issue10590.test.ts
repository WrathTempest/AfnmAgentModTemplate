import { describe, expect, it } from 'vitest';
import { longTrialAsh } from '../../data/items/treasure/longTrialResults';
import { densityPillRecipe } from '../../data/items/recipes/pill/densityPillRecipe';
import { efficientImbuementPillRecipe } from '../../data/items/recipes/pill/efficientImbuementPillRecipe';
import { empoweringPillRecipe } from '../../data/items/recipes/pill/empoweringPillRecipe';
import { energyExpansionPillRecipe } from '../../data/items/recipes/pill/energyExpansionPillRecipe';
import { artefactPowerPill } from '../../data/items/pills/consumablePills/artefactPowerPill';
import { maxHPPill } from '../../data/items/pills/consumablePills/maxHPPill';
import { maxQiPoolPill } from '../../data/items/pills/consumablePills/maxQiPoolPill';
import { powerPill } from '../../data/items/pills/consumablePills/powerPill';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import { researchResultItem } from './researchUtils';

const expectRecipeShowsPill = (recipe: typeof densityPillRecipe, pillName: string) => {
  expect(recipe.baseItem.name).toBe(longTrialAsh.name);
  expect(recipe.perfectItem.name).toBe(longTrialAsh.name);
  expect(recipe.sublimeItem?.name).toBe(pillName);
  expect(researchResultItem(recipe).name).toBe(pillName);
  expect(getRecipeDisplayItem(recipe).name).toBe(pillName);
};

describe('research camp pill recipes (issue #10590)', () => {
  it('shows the Energy Expansion Pill instead of the longTrialAsh gate', () => {
    expectRecipeShowsPill(energyExpansionPillRecipe, maxQiPoolPill.name);
  });

  it('shows the Density Pill instead of the longTrialAsh gate', () => {
    expectRecipeShowsPill(densityPillRecipe, maxHPPill.name);
  });

  it('shows the Empowering Pill instead of the longTrialAsh gate', () => {
    expectRecipeShowsPill(empoweringPillRecipe, powerPill.name);
  });

  it('shows the Efficient Imbuement Pill instead of the longTrialAsh gate', () => {
    expectRecipeShowsPill(efficientImbuementPillRecipe, artefactPowerPill.name);
  });
});