/**
 * Tests for the defensive guard inside `applyRecipeIngredientsHook`.
 *
 * Background: mod hooks (`onModifyRecipeIngredients`) are `any`-typed at the
 * boundary. A buggy mod could replace the recipe with an object that is
 * missing required fields like `baseItem` or `perfectItem`. Without the guard,
 * downstream code reading `recipeItem.kind` would crash with
 * "Cannot read properties of undefined (reading 'kind')".
 *
 * These tests cover the resilience contract: the hook must always return a
 * well-formed `RecipeItem`, logging a warning and falling back to the original
 * recipe when a mod returns a malformed one.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { applyRecipeIngredientsHook } from './deriveRecipeDifficulty';
import { modHooksRegistry } from '../mod/modHooks';
import type { RecipeItem } from '../types/item';

const makeRecipe = (overrides: Partial<RecipeItem> = {}): RecipeItem => {
  const baseItem = { kind: 'pill', name: 'base pill' };
  const perfectItem = { kind: 'pill', name: 'perfect pill' };
  return {
    kind: 'recipe',
    name: 'test recipe',
    description: '',
    icon: '',
    stacks: 1,
    baseItem: baseItem as unknown as RecipeItem['baseItem'],
    perfectItem: perfectItem as unknown as RecipeItem['perfectItem'],
    realmProgress: 'Early',
    difficulty: 'easy',
    ingredients: [],
    ...overrides,
  } as unknown as RecipeItem;
};

describe('applyRecipeIngredientsHook', () => {
  const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {
    /* noop */
  });

  const registeredUnsubs: Array<() => void> = [];

  const registerModifyIngredients = (
    interceptor: (recipe: RecipeItem, flags: Record<string, number>) => RecipeItem,
  ) => {
    const unregister = modHooksRegistry.registerOnModifyRecipeIngredients(interceptor);
    registeredUnsubs.push(unregister);
  };

  beforeEach(() => {
    warnSpy.mockClear();
    // Defensive: clear any hooks that may have been registered by previous
    // tests in this file (the registry is a singleton across the test run).
    registeredUnsubs.splice(0).forEach((unsub) => unsub());
  });

  afterEach(() => {
    registeredUnsubs.splice(0).forEach((unsub) => unsub());
  });

  it('returns the original recipe when no hooks are registered', () => {
    const recipe = makeRecipe();
    const result = applyRecipeIngredientsHook(recipe, {});
    expect(result).toBe(recipe);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('passes through a well-formed recipe from a hook', () => {
    const original = makeRecipe();
    const replacement = makeRecipe({ name: 'replaced recipe' });
    registerModifyIngredients(() => replacement);
    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(replacement);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('falls back to the previous valid recipe when a hook strips perfectItem', () => {
    const original = makeRecipe();
    registerModifyIngredients((recipe) => {
      // Buggy mod: returns an object missing perfectItem. This is exactly the
      // shape that caused the on-screen "Cannot read properties of undefined
      // (reading 'kind')" crash.
      return { ...recipe, perfectItem: undefined } as unknown as RecipeItem;
    });

    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(original);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('falls back to the previous valid recipe when a hook strips baseItem', () => {
    const original = makeRecipe();
    registerModifyIngredients((recipe) => {
      return { ...recipe, baseItem: undefined } as unknown as RecipeItem;
    });

    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(original);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('does not crash when a hook returns null', () => {
    const original = makeRecipe();
    registerModifyIngredients(() => {
      return null as unknown as RecipeItem;
    });

    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(original);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('does not crash when a hook returns a primitive', () => {
    const original = makeRecipe();
    registerModifyIngredients(() => {
      return 'not a recipe' as unknown as RecipeItem;
    });

    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(original);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('chains well: a bad hook is skipped, a later well-formed replacement wins', () => {
    const original = makeRecipe();
    const goodReplacement = makeRecipe({ name: 'good replacement' });

    registerModifyIngredients(() => {
      return null as unknown as RecipeItem;
    });
    registerModifyIngredients(() => goodReplacement);

    const result = applyRecipeIngredientsHook(original, {});
    expect(result).toBe(goodReplacement);
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
