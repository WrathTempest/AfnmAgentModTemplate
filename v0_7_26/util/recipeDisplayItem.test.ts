import { describe, expect, it } from 'vitest';

import { thousandYearArmourRecipe } from '../data/items/recipes/clothing/thousandYearArmourRecipe';
import { healingPillRecipeBodyForging } from '../data/items/recipes/pill/healingPillRecipe';
import { RecipeItem } from '../types/item';
import { groupRecipes } from './groupItems';
import { getRecipeDisplayItem } from './recipeDisplayItem';

/**
 * Regression tests for crash #8058:
 *
 *   TypeError: Cannot read properties of undefined (reading 'kind')
 *
 * `RecipeItem.baseItem` and `RecipeItem.perfectItem` are declared required, so
 * nothing in the type system stops code from reading them. At runtime a buggy
 * mod's `onModifyRecipeIngredients` hook can return a recipe object that lost
 * one of them (`deriveRecipeDifficulty.ts` guards its own call for exactly this
 * reason). Every recipe tile then has to survive the missing field, because the
 * first thing `ItemTooltip` does with an item is read `item.kind`.
 */

/**
 * Produces the runtime shape a buggy mod hook hands back: a recipe whose
 * `perfectItem` key is genuinely absent. `delete` is rejected by the compiler on
 * a required field, and casting the value would hide the very mismatch under
 * test, so drop the key reflectively instead.
 */
const withoutPerfectItem = (recipe: RecipeItem): RecipeItem => {
  const stripped: RecipeItem = { ...recipe };
  Reflect.deleteProperty(stripped, 'perfectItem');
  return stripped;
};

describe('getRecipeDisplayItem', () => {
  const sublimeItem = healingPillRecipeBodyForging.perfectItem;

  it('shows the sublime item when the recipe opts into displaySublime', () => {
    const recipe: RecipeItem = {
      ...healingPillRecipeBodyForging,
      sublimeItem,
      displaySublime: true,
    };

    expect(getRecipeDisplayItem(recipe)).toBe(sublimeItem);
  });

  it('gives displaySublime precedence over displayPerfect', () => {
    const recipe: RecipeItem = {
      ...thousandYearArmourRecipe,
      sublimeItem,
      displayPerfect: true,
      displaySublime: true,
    };

    expect(getRecipeDisplayItem(recipe)).toBe(sublimeItem);
  });

  it('falls back to the perfect item when displaySublime has no sublime item', () => {
    const recipe: RecipeItem = {
      ...thousandYearArmourRecipe,
      displayPerfect: true,
      displaySublime: true,
    };

    expect(recipe.sublimeItem).toBeUndefined();
    expect(getRecipeDisplayItem(recipe)).toBe(recipe.perfectItem);
  });

  it('shows the perfect item when the recipe opts into displayPerfect', () => {
    expect(thousandYearArmourRecipe.displayPerfect).toBe(true);
    expect(getRecipeDisplayItem(thousandYearArmourRecipe)).toBe(
      thousandYearArmourRecipe.perfectItem,
    );
  });

  it('shows the base item when the recipe does not opt in', () => {
    expect(healingPillRecipeBodyForging.displayPerfect).toBeFalsy();
    expect(getRecipeDisplayItem(healingPillRecipeBodyForging)).toBe(healingPillRecipeBodyForging.baseItem);
  });

  it('falls back to the base item when displayPerfect has lost its perfect item', () => {
    const broken = withoutPerfectItem(thousandYearArmourRecipe);

    expect(broken.perfectItem).toBeUndefined();
    expect(getRecipeDisplayItem(broken)).toBe(thousandYearArmourRecipe.baseItem);
    // The crash was a downstream `item.kind` read, so the returned item has to
    // be a real item rather than merely non-null.
    expect(getRecipeDisplayItem(broken).kind).toBe(thousandYearArmourRecipe.baseItem.kind);
  });

  it('still returns the base item when a recipe without displayPerfect loses its perfect item', () => {
    const broken = withoutPerfectItem(healingPillRecipeBodyForging);

    expect(getRecipeDisplayItem(broken)).toBe(healingPillRecipeBodyForging.baseItem);
  });
});

describe('groupRecipes with a recipe missing its perfect item', () => {
  it('does not throw while filtering by the category of a stripped recipe', () => {
    const broken = withoutPerfectItem(thousandYearArmourRecipe);
    const category = thousandYearArmourRecipe.baseItem.kind;

    expect(() =>
      groupRecipes([broken], broken.realm as Exclude<typeof broken.realm, 'any'>, category),
    ).not.toThrow();
  });

  it('files the stripped recipe under its base item category instead of dropping it', () => {
    const broken = withoutPerfectItem(thousandYearArmourRecipe);
    const category = thousandYearArmourRecipe.baseItem.kind;

    const grouped = groupRecipes(
      [broken],
      broken.realm as Exclude<typeof broken.realm, 'any'>,
      category,
    );

    expect(grouped.items).toHaveLength(1);
    expect(grouped.items[0].name).toBe(thousandYearArmourRecipe.name);
  });

  it('does not throw while sorting a stripped recipe against an intact one', () => {
    const broken = withoutPerfectItem(thousandYearArmourRecipe);

    expect(() =>
      groupRecipes(
        [broken, thousandYearArmourRecipe],
        broken.realm as Exclude<typeof broken.realm, 'any'>,
        'all',
      ),
    ).not.toThrow();
  });
});
