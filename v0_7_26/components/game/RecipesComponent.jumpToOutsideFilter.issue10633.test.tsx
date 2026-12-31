// @vitest-environment jsdom
// Regression test for issue #10633. The jump-to arrow on a recipe ingredient
// must surface even when the producing recipe lives in a different category.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import characterUiReducer from '../../store/slices/characterUiPreferencesSlice';
import type { GroupedRecipes, RecipeIngredientsProps } from '../../types/components';
import type { RecipeItem } from '../../types/item';
import { findProducingRecipe } from '../../util/recipeProducingRecipe';
import { RecipesComponent } from './RecipesComponent';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';

const receivedByRecipeIngredients: {
  current:
    | {
        selected?: RecipeItem;
        groupedRecipes?: GroupedRecipes;
        lookupRecipes?: RecipeItem[];
      }
    | undefined;
} = { current: undefined };
const receivedByVirtuoso: { current: number[] } = { current: [] };

vi.mock('./GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) => createElement('div', null, children),
}));

vi.mock('./ItemComponent', () => ({
  default: () => null,
}));

vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('./recipes/HarmonySelectDialog', () => ({
  HarmonySelectDialog: () => null,
}));

vi.mock('./recipes/InstantCraftDialog', () => ({
  default: () => null,
}));

vi.mock('./recipes/BulkInstantCraftDialog', () => ({
  default: () => null,
}));

vi.mock('./recipes/RecipeCraftButtons', () => ({
  RecipeCraftButtons: () => null,
  default: () => null,
}));

vi.mock('./recipes/RecipeCraftingBuffs', () => ({
  default: () => null,
}));

vi.mock('./RealmGroupHeader', () => ({
  RealmGroupHeader: () => null,
}));

vi.mock('../tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children?: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
  createPlayerCombatTooltipEntity: () => ({}),
}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({
    techniques: [],
    stats: { maxpool: 100, pool: 100, toxicity: 0, maxtoxicity: 100 },
    buffs: [],
  }),
}));

vi.mock('../../util/deriveRecipeDifficulty', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/deriveRecipeDifficulty')>();
  return {
    ...actual,
    deriveRecipeDifficulty: () => ({
      completion: 100,
      perfection: 100,
      stability: 60,
      conditionType: { name: 'basic', displayName: 'Basic' },
      harmonyType: 'formless',
    }),
    estimateRecipeStars: () => ({ base: 2, perfect: 1 }),
    estimateProgressFromStats: () => 7,
    getRealmCraftSkillMult: () => 1,
  };
});

vi.mock('../../util/entityUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/entityUtils')>();
  return {
    ...actual,
    getExpectedPhysicalStat: () => 1,
    getScaledStat: () => 1,
  };
});

vi.mock('../hooks/keybinding/useKeybinding', () => ({
  useKeybinding: () => {},
}));

vi.mock('../../data/quests/quests', () => ({
  questMap: {},
}));

vi.mock('../../data/manifestation/manifestationBuffs', () => ({
  buildEmpathyPresenceCrafting: () => ({}),
  getManifestationVisuals: () => undefined,
}));

vi.mock('../../util/getUpgradeMap', () => ({
  getUpgradeMap: () => new Map(),
}));

vi.mock('../../screens/reforge/reforgePinUtils', () => ({
  isPinnedReforgeItemObsolete: () => false,
  shouldShowPinnedUpgradeRow: () => true,
}));

vi.mock('../mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupCounts,
    groupContent,
    itemContent,
  }: {
    groupCounts: number[];
    groupContent: (groupIndex: number) => React.ReactNode;
    itemContent: (index: number, groupIndex: number) => React.ReactNode;
  }) => {
    receivedByVirtuoso.current = groupCounts;
    const out: React.ReactNode[] = [];
    let flatIndex = 0;
    groupCounts.forEach((count, groupIndex) => {
      out.push(
        createElement(React.Fragment, { key: `group-${groupIndex}` }, groupContent(groupIndex)),
      );
      for (let row = 0; row < count; row += 1) {
        const currentIndex = flatIndex;
        flatIndex += 1;
        out.push(
          createElement(
            'div',
            { key: `row-${groupIndex}-${row}` },
            itemContent(currentIndex, groupIndex),
          ),
        );
      }
    });
    return createElement('div', null, out);
  },
}));

vi.mock('./recipes/RecipeIngredients', () => ({
  default: (props: RecipeIngredientsProps) => {
    receivedByRecipeIngredients.current = {
      selected: props.selected,
      groupedRecipes: props.groupedRecipes,
      lookupRecipes: props.recipesForLookup,
    };
    return createElement('div', null);
  },
}));

afterEach(() => {
  cleanup();
  receivedByRecipeIngredients.current = undefined;
  receivedByVirtuoso.current = [];
});

const { catalog, SHARED_REALM, SHARED_PROGRESS, PRODUCING_RECIPE_NAME } = vi.hoisted(() => {
  const SHARED_REALM = 'meridianOpening';
  const SHARED_PROGRESS = 'Middle';
  const PRODUCING_RECIPE_NAME = 'test_reagent_a';

  const makeRecipe = (overrides: Partial<RecipeItem> & { name: string }): RecipeItem =>
    ({
      kind: 'recipe',
      displayName: overrides.name,
      realm: SHARED_REALM,
      realmProgress: SHARED_PROGRESS,
      difficulty: 'hard',
      baseItem: { kind: 'material', name: `${overrides.name}_base`, stacks: 1 },
      perfectItem: { kind: 'material', name: `${overrides.name}_perfect`, stacks: 1 },
      sublimeItem: undefined,
      ingredients: [],
      perfectionEffectOverride: 'none',
      ...overrides,
    }) as unknown as RecipeItem;

  // `test_clothing_a` lives in the clothing category, requires the reagent
  // produced by `test_reagent_a`, and is the selected recipe in the test.
  const crossCategoryIngredient = {
    kind: 'reagent',
    name: 'test_reagent_a_base',
    stacks: 1,
  } as never;

  return {
    SHARED_REALM,
    SHARED_PROGRESS,
    PRODUCING_RECIPE_NAME,
    catalog: [
      makeRecipe({
        name: PRODUCING_RECIPE_NAME,
        baseItem: { kind: 'reagent', name: 'test_reagent_a_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'test_reagent_a_perfect', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'test_reagent_b',
        baseItem: { kind: 'reagent', name: 'test_reagent_b_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'test_reagent_b_perfect', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'test_clothing_a',
        baseItem: { kind: 'clothing', name: 'test_clothing_a_base', stacks: 1 } as never,
        perfectItem: { kind: 'clothing', name: 'test_clothing_a_perfect', stacks: 1 } as never,
        ingredients: [{ item: crossCategoryIngredient, quantity: 1 }],
      }),
      makeRecipe({
        name: 'test_clothing_b',
        baseItem: { kind: 'clothing', name: 'test_clothing_b_base', stacks: 1 } as never,
        perfectItem: { kind: 'clothing', name: 'test_clothing_b_perfect', stacks: 1 } as never,
      }),
    ] as RecipeItem[],
  };
});

vi.mock('../../data/items/items', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/items/items')>();
  const map: Record<string, unknown> = {
    ...((actual as { itemMap?: Record<string, unknown> }).itemMap ?? {}),
  };
  for (const recipe of catalog) {
    map[recipe.name] = recipe;
  }
  return {
    ...actual,
    itemMap: map,
  };
});

vi.mock('../../util/fuzzyMatch', () => ({
  fuzzyMatch: (haystack: string, needle: string) =>
    !needle || haystack.toLowerCase().includes(needle.toLowerCase()),
}));

const makeStore = (
  category: 'all' | 'clothing' | 'reagent',
  selectedName: string,
  hideCompleted = false,
  completeProducingRecipe = false,
) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const inventorySliceInitial = inventoryReducer(undefined, { type: '@@INIT' } as never);
  const characterUiInitial = characterUiReducer(undefined, { type: '@@INIT' } as never);
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: {
        ...playerSliceInitial,
        player: {
          ...playerSliceInitial.player,
          realm: SHARED_REALM,
          realmProgress: SHARED_PROGRESS,
        },
      },
      inventory: {
        ...inventorySliceInitial,
        recipes: catalog.map((recipe) => ({
          name: recipe.name,
          basicDone: completeProducingRecipe && recipe.name === PRODUCING_RECIPE_NAME,
          perfectDone: completeProducingRecipe && recipe.name === PRODUCING_RECIPE_NAME,
          sublimeDone: false,
          basicCount: 0,
          perfectCount: 0,
          sublimeCount: 0,
          basicBestResult: 0,
          perfectBestResult: 0,
          sublimeBestResult: 0,
          basicBestCompletion: 0,
          perfectBestCompletion: 0,
          sublimeBestCompletion: 0,
        })),
        items: [],
        storage: [],
      },
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: gameDataReducer(undefined, { type: '@@INIT' } as never),
      characterUiPreferences: {
        ...characterUiInitial,
        recipeFilters: {
          ...characterUiInitial.recipeFilters,
          category,
          selectedRecipe: selectedName,
          hideCompleted,
        },
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

describe('RecipesComponent jump-to outside filter (issue #10633)', () => {
  it('hands RecipeIngredients a lookup list that includes producing recipes from other categories', async () => {
    const store = makeStore('clothing', 'test_clothing_a');

    render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(
          PlayerEntitiesProvider,
          null,
          createElement(RecipesComponent, { canStartCraft: true }),
        ),
      ),
    );

    await waitFor(() => {
      expect(receivedByRecipeIngredients.current).toBeDefined();
    });

    const ingredientsProps = receivedByRecipeIngredients.current;
    expect(ingredientsProps, 'RecipeIngredients was not rendered').toBeDefined();

    const lookupNames = ingredientsProps?.lookupRecipes?.map((r) => r.name) ?? [];
    const groupedNames = ingredientsProps?.groupedRecipes?.items.map((r) => r.name) ?? [];

    expect(lookupNames, 'lookup list missing the cross-category producing recipe').toContain(
      PRODUCING_RECIPE_NAME,
    );
    expect(groupedNames, 'groupedRecipes unexpectedly contains the producing recipe').not.toContain(
      PRODUCING_RECIPE_NAME,
    );
    expect(ingredientsProps?.groupedRecipes).toBeDefined();
  });
});

describe('RecipesComponent completed-recipe jumps (issue #14755)', () => {
  it('keeps completed producing recipes available to ingredient links when hidden from the list', async () => {
    const store = makeStore('all', 'test_clothing_a', true, true);

    render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(
          PlayerEntitiesProvider,
          null,
          createElement(RecipesComponent, { canStartCraft: true }),
        ),
      ),
    );

    await waitFor(() => {
      expect(receivedByRecipeIngredients.current).toBeDefined();
    });

    const ingredientsProps = receivedByRecipeIngredients.current;
    const lookupNames = ingredientsProps?.lookupRecipes?.map((recipe) => recipe.name) ?? [];
    const groupedNames = ingredientsProps?.groupedRecipes?.items.map((recipe) => recipe.name) ?? [];

    expect(lookupNames, 'ingredient links cannot find the completed producing recipe').toContain(
      PRODUCING_RECIPE_NAME,
    );
    expect(
      groupedNames,
      'the completed producing recipe should stay hidden from the list',
    ).not.toContain(PRODUCING_RECIPE_NAME);

    const producingRecipe = findProducingRecipe(
      ingredientsProps?.lookupRecipes ?? [],
      'test_reagent_a_base',
      new Set(['test_clothing_a']),
      store.getState().inventory,
    );
    expect(producingRecipe?.name, 'the ingredient should retain its jump target').toBe(
      PRODUCING_RECIPE_NAME,
    );
  });

  it('restores a selected completed recipe even while the list hides it', async () => {
    const store = makeStore('all', PRODUCING_RECIPE_NAME, true, true);

    render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(
          PlayerEntitiesProvider,
          null,
          createElement(RecipesComponent, { canStartCraft: true }),
        ),
      ),
    );

    await waitFor(() => {
      expect(receivedByRecipeIngredients.current?.selected?.name).toBe(PRODUCING_RECIPE_NAME);
    });

    const groupedNames = receivedByRecipeIngredients.current?.groupedRecipes?.items.map(
      (recipe) => recipe.name,
    );
    expect(groupedNames).not.toContain(PRODUCING_RECIPE_NAME);
  });
});
