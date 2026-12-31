/**
 * Regression test for issue #8815: "shouldnt be getting the recipes once we
 * know them".
 *
 * Background:
 *   The player wins the arena tournament at Core Formation. The champion's
 *   rung hands out the Stillwater Mirror and Thunderpeal Gong recipes (see
 *   arenaRewards.ts). If the player has already learned those recipes from a
 *   prior tournament win, the existing `handleAddMultipleItem` recipe branch
 *   added the duplicate recipe scrolls to the player's inventory rather than
 *   dropping them. The recipes then sat in the inventory with a red "Known"
 *   badge, surfaced in the Market's SELL tab, and could be sold off as
 *   duplicate goods.
 *
 *   Combat technique scrolls (`kind === 'technique', subKind === 'technique'`)
 *   and crafting action scrolls (`kind === 'action'`) already drop silently
 *   when the player already knows them - see the matching assertions in
 *   handleAddMultipleItem.issue8246.test.ts. Recipes need the same
 *   treatment: once a recipe is known, additional reward copies must be
 *   discarded rather than entering the inventory.
 *
 *   This test pins that behaviour. With the bug present, the recipe ends up
 *   in `state.inventory.items` and the assertion below fails.
 */

import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import { stillwaterMirrorRecipeMap } from '../../../../data/items/recipes/artefact/stillwaterMirrorRecipes';
import { thunderpealGongRecipeMap } from '../../../../data/items/recipes/mount/thunderpealGongRecipes';
import type { AddMultipleItemStep } from '../../../../types/event';
import { handleAddMultipleItem } from './handleAddMultipleItem';

const makeState = (): RootState =>
  ({
    inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0, favoritedItems: [] },
    player: {
      player: {
        knownTechniques: [],
        craftingTechniques: [],
        craftingLoadout: [],
        realm: 'coreFormation',
        socialStats: { craftskill: 0 },
      },
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleAddMultipleItem - already-known recipe drops silently (issue #8815)', () => {
  it('does not add an already-known Stillwater Mirror recipe scroll to inventory', () => {
    const state = makeState();
    const recipe = stillwaterMirrorRecipeMap.coreFormation;
    expect(recipe).toBeDefined();
    if (!recipe) throw new Error('Expected the Core Formation Stillwater Mirror recipe');
    state.inventory.recipes.push({
      name: recipe.name,
      basicCount: 0,
      perfectCount: 0,
      sublimeCount: 0,
      basicDone: false,
      perfectDone: false,
      sublimeDone: false,
    });

    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: recipe.name }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    // The duplicate recipe scroll must not enter the inventory. With the bug
    // present, the recipe lands in inventory.items and can be sold at the
    // Market's SELL tab even though the player already knows it.
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
    // The learned entry must not be duplicated either.
    expect(
      state.inventory.recipes.filter((entry) => entry.name === recipe.name),
    ).toHaveLength(1);
  });

  it('does not add an already-known Thunderpeal Gong recipe scroll to inventory', () => {
    const state = makeState();
    const recipe = thunderpealGongRecipeMap.coreFormation;
    expect(recipe).toBeDefined();
    if (!recipe) throw new Error('Expected the Core Formation Thunderpeal Gong recipe');
    state.inventory.recipes.push({
      name: recipe.name,
      basicCount: 0,
      perfectCount: 0,
      sublimeCount: 0,
      basicDone: false,
      perfectDone: false,
      sublimeDone: false,
    });

    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: recipe.name }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
    expect(
      state.inventory.recipes.filter((entry) => entry.name === recipe.name),
    ).toHaveLength(1);
  });

  it('still auto-learns an unknown recipe rather than adding it to inventory (no regression)', () => {
    const state = makeState();
    const recipe = stillwaterMirrorRecipeMap.coreFormation;
    expect(recipe).toBeDefined();
    if (!recipe) throw new Error('Expected the Core Formation Stillwater Mirror recipe');
    // Note: state.inventory.recipes intentionally does NOT contain the recipe.
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: recipe.name }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(state.inventory.recipes).toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
  });
});