// @vitest-environment jsdom
// Regression test for issue #10523. Asserts RecipeDetails and the Virtuoso
// receive lists of the same length so scrollToIndex cannot overshoot.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import characterUiReducer from '../../store/slices/characterUiPreferencesSlice';
import type { GroupedRecipes, RecipeDetailsProps } from '../../types/components';
import type { RecipeItem } from '../../types/item';
import { RecipesComponent } from './RecipesComponent';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';
import { GameDialogDepthContext } from './GameDialogDepthContext';

const { registeredKeybindings } = vi.hoisted(() => ({
  registeredKeybindings: [] as Array<{
    priority: number;
    bindings: Record<string, () => void> | undefined;
  }>,
}));

const receivedByRecipeDetails: { current: GroupedRecipes | undefined } = {
  current: undefined,
};
const receivedByVirtuoso: { current: number[] } = { current: [] };

vi.mock('./GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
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
  default: ({ children }: { children: React.ReactNode }) =>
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
 createPlayerCombatTooltipEntity: () => ({})}));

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
  useKeybinding: (priority: number, bindings: Record<string, () => void> | undefined) => {
    registeredKeybindings.push({ priority, bindings });
  },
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
        createElement(
          React.Fragment,
          { key: `group-${groupIndex}` },
          groupContent(groupIndex),
        ),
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

vi.mock('./recipes/RecipeDetails', () => ({
  default: (props: RecipeDetailsProps) => {
    receivedByRecipeDetails.current = props.groupedRecipes;
    return createElement('div', null);
  },
}));

afterEach(() => {
  cleanup();
  receivedByRecipeDetails.current = undefined;
  receivedByVirtuoso.current = [];
  registeredKeybindings.length = 0;
});

const { catalog, SHARED_REALM, SHARED_PROGRESS } = vi.hoisted(() => {
  const SHARED_REALM = 'meridianOpening';
  const SHARED_PROGRESS = 'Middle';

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

  return {
    SHARED_REALM,
    SHARED_PROGRESS,
    catalog: [
      makeRecipe({
        name: 'test_reagent_a',
        baseItem: { kind: 'reagent', name: 'test_reagent_base_a', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'test_reagent_perfect_a', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'test_reagent_b',
        baseItem: { kind: 'reagent', name: 'test_reagent_base_b', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'test_reagent_perfect_b', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'test_clothing_a',
        baseItem: { kind: 'clothing', name: 'test_clothing_base_a', stacks: 1 } as never,
        perfectItem: { kind: 'clothing', name: 'test_clothing_perfect_a', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'test_clothing_b',
        baseItem: { kind: 'clothing', name: 'test_clothing_base_b', stacks: 1 } as never,
        perfectItem: { kind: 'clothing', name: 'test_clothing_perfect_b', stacks: 1 } as never,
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

const makeStore = (category: 'all' | 'clothing' | 'reagent') => {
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
          basicDone: false,
          perfectDone: false,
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
        },
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

describe('RecipesComponent "Jump to" wiring (issue #10523)', () => {
  it('uses the enclosing dialog priority when it overrides its depth priority', () => {
    const store = makeStore('all');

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
          createElement(
            GameDialogDepthContext.Provider,
            { value: { id: 'journal', depth: 1, priority: 0.1 } },
            createElement(RecipesComponent, { canStartCraft: true }),
          ),
        ),
      ),
    );

    expect(
      registeredKeybindings.some(
        ({ priority, bindings }) => priority === 0.1 && typeof bindings?.ArrowUp === 'function',
      ),
    ).toBe(true);
  });

  it('hands the filtered grouped list to RecipeDetails when a category filter is active', () => {
    const store = makeStore('clothing');

    render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(RecipesComponent, { canStartCraft: true })),
      ),
    );

    const recipeDetailsList = receivedByRecipeDetails.current;
    const virtuosoCounts = receivedByVirtuoso.current;

    expect(recipeDetailsList, 'RecipeDetails was not rendered').toBeDefined();
    expect(virtuosoCounts.length).toBeGreaterThan(0);

    const virtuosoTotal = virtuosoCounts.reduce((sum, count) => sum + count, 0);
    expect(recipeDetailsList?.items.length).toBe(virtuosoTotal);
  });

  it('keeps the lists aligned when no filter is active', () => {
    const store = makeStore('all');

    render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(RecipesComponent, { canStartCraft: true })),
      ),
    );

    const recipeDetailsList = receivedByRecipeDetails.current;
    const virtuosoCounts = receivedByVirtuoso.current;

    expect(recipeDetailsList, 'RecipeDetails was not rendered').toBeDefined();
    const virtuosoTotal = virtuosoCounts.reduce((sum, count) => sum + count, 0);
    expect(recipeDetailsList?.items.length).toBe(virtuosoTotal);
  });
});
