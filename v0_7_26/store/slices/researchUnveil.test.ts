import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { researchableMap } from '../../data/items/researchable';
import { researchDaysForName } from '../../data/research/researchConfig';
import { rootReducer } from '../index';
import { addItem } from './inventorySlice';
import { advanceResearchDays, clearPendingDiscoveries, startResearch } from './researchSlice';

const [material, recipes] = Object.entries(researchableMap).find(([, list]) => list.length > 1)!;
const recipeNames = recipes.map((recipe) => recipe.name);

describe('research unveiling', () => {
  it('keeps completed research recipes locked until they are unveiled', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));

    const totalResearchDays = recipeNames.reduce(
      (sum, name) => sum + researchDaysForName(name),
      0,
    );
    store.dispatch(advanceResearchDays(totalResearchDays));

    expect(store.getState().research.queue[0].discovered).toEqual(recipeNames);
    for (const name of recipeNames) {
      expect(store.getState().inventory.recipes.some((recipe) => recipe.name === name)).toBe(false);
    }

    store.dispatch(clearPendingDiscoveries());

    for (const name of recipeNames) {
      expect(store.getState().inventory.recipes.some((recipe) => recipe.name === name)).toBe(true);
    }
  });

  it('keeps completed research material in the vault until it is unveiled', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));

    const totalResearchDays = recipeNames.reduce(
      (sum, name) => sum + researchDaysForName(name),
      0,
    );
    store.dispatch(advanceResearchDays(totalResearchDays));

    expect(store.getState().inventory.items.find((item) => item.name === material)).toBeUndefined();

    store.dispatch(clearPendingDiscoveries());

    expect(store.getState().inventory.items.find((item) => item.name === material)?.stacks).toBe(1);
  });
});
