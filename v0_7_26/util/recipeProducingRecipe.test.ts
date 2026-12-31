import { describe, it, expect } from 'vitest';
import { temperedMarrowPillRecipes } from '../data/items/recipes/pill/temperedMarrowPillRecipes';
import { temperedMarrow } from '../data/items/material/temperedMarrow';
import { spiritCoreMap } from '../data/items/material/spiritCore';
import { findProducingRecipe, ProducingRecipeInventory } from './recipeProducingRecipe';
import { RecipeItem } from '../types/item';

const emptyInventory: ProducingRecipeInventory = { items: [], storage: [] };

const inventoryWith = (...names: string[]): ProducingRecipeInventory => ({
  items: names.map((name) => ({ name, stacks: 1 })),
  storage: [],
});

const marrowFromBase: Omit<RecipeItem, 'name'> = {
  ...temperedMarrowPillRecipes[0],
  displaySublime: undefined,
  perfectItem: { ...temperedMarrow, stacks: 1 },
  sublimeItem: undefined,
  baseItem: { ...temperedMarrow, stacks: 1 },
  ingredients: [],
};

describe('findProducingRecipe (issue #10298)', () => {
  const MARROW = temperedMarrow.name;
  const SPIRIT_CORE = spiritCoreMap.coreFormation.name;

  it('returns undefined when several recipes produce the same ingredient', () => {
    const match = findProducingRecipe(
      temperedMarrowPillRecipes,
      MARROW,
      new Set(),
      emptyInventory,
    );
    expect(match).toBeUndefined();
  });

  it('returns undefined for every stat pill recipe when looking up the marrow drop', () => {
    for (const pill of temperedMarrowPillRecipes) {
      const match = findProducingRecipe(
        temperedMarrowPillRecipes,
        MARROW,
        new Set([pill.name]),
        emptyInventory,
      );
      expect(match, `unexpected link for ${pill.name}`).toBeUndefined();
    }
  });

  it('returns undefined when no recipe produces the ingredient', () => {
    const match = findProducingRecipe(
      temperedMarrowPillRecipes,
      'An Item Nobody Makes',
      new Set(),
      emptyInventory,
    );
    expect(match).toBeUndefined();
  });

  it('skips the currently selected recipe and any breadcrumb ancestors', () => {
    const a: RecipeItem = { ...marrowFromBase, name: 'Recipe A' };
    const b: RecipeItem = { ...a, name: 'Recipe B' };
    const c: RecipeItem = { ...a, name: 'Recipe C' };

    const match = findProducingRecipe(
      [a, b, c],
      MARROW,
      new Set(['Recipe A', 'Recipe C']),
      emptyInventory,
    );
    expect(match?.name).toBe('Recipe B');
  });

  it('only checks the perfect tier when a recipe opts into displayPerfect', () => {
    const fooPlus = { ...spiritCoreMap.coreFormation, name: 'FooPlus' };
    const perfectRecipe: RecipeItem = {
      ...temperedMarrowPillRecipes[0],
      name: 'Perfect-Only Recipe',
      displaySublime: undefined,
      displayPerfect: true,
      baseItem: { ...spiritCoreMap.coreFormation, name: 'Foo', stacks: 1 },
      perfectItem: fooPlus,
      sublimeItem: undefined,
      ingredients: [],
    };

    expect(
      findProducingRecipe([perfectRecipe], 'Foo', new Set(), emptyInventory),
    ).toBeUndefined();
    expect(
      findProducingRecipe([perfectRecipe], 'FooPlus', new Set(), emptyInventory)?.name,
    ).toBe('Perfect-Only Recipe');
  });

  it('lets displaySublime take precedence over displayPerfect', () => {
    const sublime = { ...spiritCoreMap.coreFormation, name: 'Sublime Item' };
    const perfect = { ...spiritCoreMap.coreFormation, name: 'Perfect Item' };
    const bothFlags: RecipeItem = {
      ...temperedMarrowPillRecipes[0],
      name: 'Both Flags Recipe',
      displaySublime: true,
      displayPerfect: true,
      baseItem: spiritCoreMap.coreFormation,
      perfectItem: perfect,
      sublimeItem: sublime,
      ingredients: [],
    };

    expect(
      findProducingRecipe([bothFlags], 'Perfect Item', new Set(), emptyInventory),
    ).toBeUndefined();
    expect(
      findProducingRecipe([bothFlags], 'Sublime Item', new Set(), emptyInventory)?.name,
    ).toBe('Both Flags Recipe');
  });

  it('picks the first recipe when several candidates produce the same ingredient', () => {
    const first: RecipeItem = { ...marrowFromBase, name: 'First Producer' };
    const second: RecipeItem = { ...first, name: 'Second Producer' };

    expect(
      findProducingRecipe([first, second], MARROW, new Set(), emptyInventory)?.name,
    ).toBe('First Producer');
    expect(
      findProducingRecipe([second, first], MARROW, new Set(), emptyInventory)?.name,
    ).toBe('Second Producer');
  });

  it('prefers a candidate the player can craft right now over an empty pick', () => {
    const craftable: RecipeItem = {
      ...temperedMarrowPillRecipes[0],
      name: 'Craftable',
      displaySublime: undefined,
      perfectItem: spiritCoreMap.coreFormation,
      sublimeItem: undefined,
      baseItem: spiritCoreMap.coreFormation,
      ingredients: [{ item: spiritCoreMap.coreFormation, quantity: 1 }],
    };
    const empty: RecipeItem = {
      ...craftable,
      name: 'Empty',
      ingredients: [{ item: spiritCoreMap.coreFormation, quantity: 5 }],
    };

    const match = findProducingRecipe(
      [empty, craftable],
      SPIRIT_CORE,
      new Set(),
      inventoryWith(SPIRIT_CORE),
    );
    expect(match?.name).toBe('Craftable');
  });

  it('falls back to the first candidate when none can be crafted immediately', () => {
    const first: RecipeItem = {
      ...temperedMarrowPillRecipes[0],
      name: 'First Uncraftable',
      displaySublime: undefined,
      perfectItem: { ...temperedMarrow, stacks: 1 },
      sublimeItem: undefined,
      baseItem: { ...temperedMarrow, stacks: 1 },
      ingredients: [{ item: spiritCoreMap.coreFormation, quantity: 99 }],
    };
    const second: RecipeItem = { ...first, name: 'Second Uncraftable' };

    const match = findProducingRecipe(
      [first, second],
      MARROW,
      new Set(),
      emptyInventory,
    );
    expect(match?.name).toBe('First Uncraftable');
  });
});
