/**
 * Regression test for issue #8815: "shouldnt be getting the recipes once we
 * know them".
 *
 * Background:
 *   When the player already knows a recipe and `handleAddItem` is called with
 *   that recipe (e.g. a quest or dialogue reward hands them a duplicate
 *   scroll), the existing code added the recipe scroll to the player's
 *   inventory. The recipe then sat in the inventory with a red "Known"
 *   badge, surfaced in the Market's SELL tab, and could be sold off as
 *   duplicate goods.
 *
 *   Combat technique scrolls (`kind === 'technique', subKind === 'technique'`)
 *   and crafting action scrolls (`kind === 'action'`) already drop silently
 *   in the same situation, see handleAddItem.issue8249.test.ts. Recipes need
 *   the same treatment. With the bug present, the assertion below fails.
 */

import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import { stillwaterMirrorRecipeMap } from '../../../../data/items/recipes/artefact/stillwaterMirrorRecipes';
import type { AddItemStep } from '../../../../types/event';
import { handleAddItem } from './handleAddItem';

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

describe('handleAddItem - already-known recipe drops silently (issue #8815)', () => {
  it('does not add an already-known recipe scroll to inventory', () => {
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

    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: recipe.name },
    };

    const advanced = handleAddItem(state, step, {});

    // handleAddItem returns true when the add was skipped so the event
    // handler can move on without waiting for an inventory entry.
    expect(advanced).toBe(true);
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

    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: recipe.name },
    };

    handleAddItem(state, step, {});

    expect(state.inventory.recipes).toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
  });
});