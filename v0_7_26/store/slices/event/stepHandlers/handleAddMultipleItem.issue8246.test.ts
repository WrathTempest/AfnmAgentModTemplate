import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import { stillwaterMirrorRecipeMap } from '../../../../data/items/recipes/artefact/stillwaterMirrorRecipes';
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
        realm: 'bodyForging',
        socialStats: { craftskill: 0 },
      },
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleAddMultipleItem - tournament recipe rewards (issue #8246)', () => {
  it('auto-learns an unknown recipe instead of adding it to inventory', () => {
    const state = makeState();
    const recipe = stillwaterMirrorRecipeMap.coreFormation;
    expect(recipe).toBeDefined();
    if (!recipe) throw new Error('Expected the Core Formation tournament recipe');
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: recipe.name }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(state.inventory.recipes).toContainEqual({
      name: recipe.name,
      basicCount: 0,
      perfectCount: 0,
      sublimeCount: 0,
      basicDone: false,
      perfectDone: false,
      sublimeDone: false,
    });
    expect(state.inventory.items).not.toContainEqual(expect.objectContaining({ name: recipe.name }));
    expect(state.gameEvent.textHistory).toContainEqual(
      expect.objectContaining({ recipe: recipe.name, sfx: 'Learn' }),
    );
  });

  it('drops an already-known recipe scroll without duplicating its learned entry (issue #8815)', () => {
    const state = makeState();
    const recipe = stillwaterMirrorRecipeMap.coreFormation;
    expect(recipe).toBeDefined();
    if (!recipe) throw new Error('Expected the Core Formation tournament recipe');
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

    expect(state.inventory.recipes.filter((entry) => entry.name === recipe.name)).toHaveLength(1);
    // The duplicate scroll must not enter inventory. Previously (pre-#8815)
    // it was added to inventory.items and surfaced in the Market's SELL tab.
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: recipe.name }),
    );
    expect(state.gameEvent.textHistory).not.toContainEqual(
      expect.objectContaining({ items: [expect.objectContaining({ name: recipe.name })] }),
    );
  });

  it('auto-learns an unknown technique scroll instead of adding it to inventory', () => {
    const state = makeState();
    const techniqueName = 'Advancing Fist';
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: techniqueName }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(state.player.player.knownTechniques).toContainEqual({ name: techniqueName });
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: techniqueName }),
    );
    expect(state.gameEvent.textHistory).toContainEqual(
      expect.objectContaining({ technique: techniqueName, sfx: 'Destiny' }),
    );
  });

  it('drops a tournament technique scroll the player already knows without adding it to inventory', () => {
    const state = makeState();
    const techniqueName = 'Advancing Fist';
    state.player.player.knownTechniques.push({ name: techniqueName });
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: techniqueName }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(
      state.player.player.knownTechniques.filter((entry) => entry.name === techniqueName),
    ).toHaveLength(1);
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: techniqueName }),
    );
  });

  it('auto-learns an unknown crafting action scroll instead of adding it to inventory', () => {
    const state = makeState();
    const actionName = 'Energised Fusion';
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: actionName }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(state.player.player.craftingTechniques).toContainEqual({ technique: actionName });
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: actionName }),
    );
    expect(state.gameEvent.textHistory).toContainEqual(
      expect.objectContaining({ technique: actionName, sfx: 'Learn' }),
    );
  });

  it('drops a tournament crafting action scroll the player already knows without adding it to inventory', () => {
    const state = makeState();
    const actionName = 'Energised Fusion';
    state.player.player.craftingTechniques.push({ technique: actionName });
    const step: AddMultipleItemStep = {
      kind: 'addMultipleItem',
      items: [{ item: { name: actionName }, amount: '1' }],
    };

    handleAddMultipleItem(state, step, {});

    expect(
      state.player.player.craftingTechniques.filter((entry) => entry.technique === actionName),
    ).toHaveLength(1);
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: actionName }),
    );
  });
});
