import { describe, expect, it } from 'vitest';
import inventoryReducer, { addRecipe, addRecipeBatch } from './inventorySlice';
import playerReducer, {
  addCraftingTechnique,
  addCraftingTechniqueBatch,
  addTechnique,
  addTechniqueBatch,
} from './playerSlice';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import { techniques } from '../../data/techniques/techniques';
import { techniqueFromKnown } from '../../util/techniqueFromKnown';
import { passesTechniqueFilter } from '../../util/techniqueFilter';
import { groupTechniquesGrid } from '../../util/groupItems';

describe('debug bulk additions', () => {
  it('adds the LF Cloud manuals and includes them in the Cloud technique grid', () => {
    const state = playerReducer(undefined, { type: 'init' });
    const actual = playerReducer(
      state,
      addTechniqueBatch(techniques.map((technique) => ({ name: technique.name }))),
    );
    const resolved = actual.player.knownTechniques.map(techniqueFromKnown);
    const grid = groupTechniquesGrid(resolved, 14, (technique) =>
      passesTechniqueFilter(technique, 'cloud'),
    );
    const lifeFlourishing = grid.rows
      .flat()
      .filter((technique) => technique.realm === 'lifeFlourishing');
    expect(lifeFlourishing.map((technique) => technique.name)).toEqual(
      expect.arrayContaining(['Mist-wreathed Form', 'Monsoon Rupture']),
    );
  });

  it('matches individual combat additions while retaining upgrades and ignoring duplicates', () => {
    const state = playerReducer(undefined, addTechnique({ name: 'Known', enhancement: 3 }));
    const additions = [{ name: 'Known' }, { name: 'New', enhancement: 2 }, { name: 'New' }];
    const expected = additions.reduce(
      (current, technique) => playerReducer(current, addTechnique(technique)),
      state,
    );
    const actual = playerReducer(state, addTechniqueBatch(additions));

    expect(actual).toEqual(expected);
    expect(playerReducer(actual, addTechniqueBatch(additions))).toBe(actual);
  });

  it('matches individual crafting additions, including filling only the available loadout slots', () => {
    const state = playerReducer(undefined, addCraftingTechnique('Known'));
    const limit = getCraftingLoadoutLength(state.player.realm, state.player.socialStats.craftskill);
    const additions = [
      'Known',
      ...Array.from({ length: limit + 3 }, (_, index) => `New ${index}`),
      'New 0',
    ];
    const expected = additions.reduce(
      (current, technique) => playerReducer(current, addCraftingTechnique(technique)),
      state,
    );
    const actual = playerReducer(state, addCraftingTechniqueBatch(additions));

    expect(actual).toEqual(expected);
    expect(actual.player.craftingLoadout).toHaveLength(limit);
    expect(playerReducer(actual, addCraftingTechniqueBatch(additions))).toBe(actual);
  });

  it('matches individual recipe additions and preserves completion progress', () => {
    const initial = inventoryReducer(undefined, addRecipe('Known'));
    const state = {
      ...initial,
      recipes: initial.recipes.map((recipe) => ({ ...recipe, basicDone: true, basicCount: 4 })),
    };
    const additions = ['Known', 'New', 'New', 'Other'];
    const expected = additions.reduce(
      (current, recipe) => inventoryReducer(current, addRecipe(recipe)),
      state,
    );
    const actual = inventoryReducer(state, addRecipeBatch(additions));

    expect(actual).toEqual(expected);
    expect(inventoryReducer(actual, addRecipeBatch(additions))).toBe(actual);
  });
});
