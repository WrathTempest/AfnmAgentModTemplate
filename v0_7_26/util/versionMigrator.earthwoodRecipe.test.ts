import { describe, expect, it } from 'vitest';
import { earthwoodNectarRecipe } from '../data/items/recipes/breakthrough/earthwoodNectarRecipe';
import { tutorialComplete } from '../data/quests/questFlags';
import { rootReducer } from '../store';
import { migrateVersion } from './versionMigrator';

const makeSavedState = () => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.version.version = '0.7.20';
  return state;
};

describe('Earthwood Nectar recipe migration', () => {
  it('grants the recipe to players who completed the tutorial', async () => {
    const state = makeSavedState();
    state.gameData.flags = { [tutorialComplete]: 1 };

    const migrated = await migrateVersion(state, '0.7.21');

    expect(migrated?.inventory.recipes).toContainEqual({
      name: earthwoodNectarRecipe.name,
      basicCount: 0,
      perfectCount: 0,
      sublimeCount: 0,
      basicDone: false,
      perfectDone: false,
      sublimeDone: false,
    });
  });

  it('does not grant the recipe before tutorial completion', async () => {
    const state = makeSavedState();

    const migrated = await migrateVersion(state, '0.7.21');

    expect(
      migrated?.inventory.recipes.some((recipe) => recipe.name === earthwoodNectarRecipe.name),
    ).toBe(false);
  });

  it('preserves an already known recipe and its progress', async () => {
    const state = makeSavedState();
    state.gameData.flags = { [tutorialComplete]: 1 };
    const knownRecipe = {
      name: earthwoodNectarRecipe.name,
      basicCount: 2,
      perfectCount: 1,
      sublimeCount: 0,
      basicDone: true,
      perfectDone: true,
      sublimeDone: false,
    };
    state.inventory.recipes.push(knownRecipe);

    const migrated = await migrateVersion(state, '0.7.21');

    expect(migrated?.inventory.recipes.filter((recipe) => recipe.name === knownRecipe.name)).toEqual(
      [knownRecipe],
    );
  });
});
