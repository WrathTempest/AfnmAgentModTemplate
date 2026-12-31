import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../index';
import { researchDaysForName } from '../../data/research/researchConfig';
import { researchableMap } from '../../data/items/researchable';
import { addItem } from './inventorySlice';
import {
  advanceResearchDays,
  cancelResearch,
  clearPendingDiscoveries,
  inscribeResearchGlyph,
  reorderResearchQueue,
  startResearch,
} from './researchSlice';

const buildStore = () => configureStore({ reducer: rootReducer });

// Pick a real material with more than one researchable recipe so the queue has
// something to work through in stages.
const [material, recipes] = Object.entries(researchableMap).find(
  ([, list]) => list.length > 1,
)!;
const recipeNames = recipes.map((r) => r.name);

describe('researchSlice', () => {
  it('holds the material until the last recipe is unveiled', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));

    store.dispatch(startResearch(material, recipeNames));
    expect(store.getState().inventory.items.find((i) => i.name === material)).toBeUndefined();
    expect(store.getState().research.queue).toHaveLength(1);

    const total = recipeNames.reduce((sum, name) => sum + researchDaysForName(name), 0);
    store.dispatch(advanceResearchDays(total));

    const state = store.getState();
    // The material stays held with the entry until the player unveils its
    // discoveries.
    expect(state.inventory.items.find((i) => i.name === material)).toBeUndefined();
    expect(state.research.queue).toHaveLength(1);
    expect(state.research.queue[0].remaining).toEqual([]);
    expect(state.research.queue[0].discovered).toEqual(recipeNames);
    for (const name of recipeNames) {
      expect(state.inventory.recipes.some((r) => r.name === name)).toBe(false);
    }
  });

  it('drops a finished entry once its discoveries are unveiled', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(
      advanceResearchDays(recipeNames.reduce((sum, n) => sum + researchDaysForName(n), 0)),
    );

    store.dispatch(clearPendingDiscoveries());
    const state = store.getState();
    expect(state.research.queue).toHaveLength(0);
    for (const name of recipeNames) {
      expect(state.inventory.recipes.some((recipe) => recipe.name === name)).toBe(true);
    }
    // Unveiling must not hand out a second copy of the material.
    expect(state.inventory.items.find((i) => i.name === material)?.stacks).toBe(1);
  });

  it('keeps an unfinished entry running after its discoveries are unveiled', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(advanceResearchDays(researchDaysForName(recipeNames[0])));

    store.dispatch(clearPendingDiscoveries());
    const queue = store.getState().research.queue;
    expect(queue).toHaveLength(1);
    expect(queue[0].discovered).toEqual([]);
    expect(queue[0].remaining).toEqual(recipeNames.slice(1));
    expect(
      store.getState().inventory.recipes.some((recipe) => recipe.name === recipeNames[0]),
    ).toBe(true);
    for (const name of recipeNames.slice(1)) {
      expect(store.getState().inventory.recipes.some((recipe) => recipe.name === name)).toBe(false);
    }
  });

  it('uncovers recipes one at a time and keeps partial progress', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));

    const firstCost = researchDaysForName(recipeNames[0]);
    store.dispatch(advanceResearchDays(firstCost - 1));
    expect(store.getState().research.queue[0].discovered).toEqual([]);
    expect(store.getState().research.queue[0].progress).toBe(firstCost - 1);

    store.dispatch(advanceResearchDays(1));
    expect(store.getState().research.queue[0].discovered).toEqual([recipeNames[0]]);
    expect(store.getState().research.queue[0].remaining).toEqual(recipeNames.slice(1));
    expect(store.getState().research.queue[0].progress).toBe(0);
  });

  it('each glyph multiplies the research bought per calendar day', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(inscribeResearchGlyph('forge'));
    store.dispatch(inscribeResearchGlyph('alchemical'));

    store.dispatch(advanceResearchDays(10));
    expect(store.getState().research.queue[0].progress).toBeCloseTo(10 * 1.3 * 1.3, 5);
  });

  it('returns the material when the player pulls the entry back out', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(cancelResearch(material));

    expect(store.getState().research.queue).toHaveLength(0);
    expect(store.getState().inventory.items.find((i) => i.name === material)?.stacks).toBe(1);
  });

  it('keeps a partly researched entry until its discoveries are unveiled', () => {
    const store = buildStore();
    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(advanceResearchDays(researchDaysForName(recipeNames[0])));

    store.dispatch(cancelResearch(material));
    expect(store.getState().research.queue).toHaveLength(1);
    expect(store.getState().inventory.items.find((item) => item.name === material)).toBeUndefined();
    expect(store.getState().inventory.recipes.some((recipe) => recipe.name === recipeNames[0])).toBe(
      false,
    );

    store.dispatch(clearPendingDiscoveries());
    store.dispatch(cancelResearch(material));

    const state = store.getState();
    expect(state.research.queue).toHaveLength(0);
    expect(state.inventory.items.find((item) => item.name === material)?.stacks).toBe(1);
    expect(state.inventory.recipes.some((recipe) => recipe.name === recipeNames[0])).toBe(true);
  });

  it('reorders the queue by material', () => {
    const store = buildStore();
    const [otherMaterial, otherRecipes] = Object.entries(researchableMap).find(
      ([name]) => name !== material,
    )!;

    store.dispatch(addItem({ name: material, stacks: 1 }));
    store.dispatch(addItem({ name: otherMaterial, stacks: 1 }));
    store.dispatch(startResearch(material, recipeNames));
    store.dispatch(
      startResearch(
        otherMaterial,
        otherRecipes.map((r) => r.name),
      ),
    );

    store.dispatch(reorderResearchQueue({ material: otherMaterial, toIndex: 0 }));
    expect(store.getState().research.queue.map((e) => e.material)).toEqual([
      otherMaterial,
      material,
    ]);
  });
});
