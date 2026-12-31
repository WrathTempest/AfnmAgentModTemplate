// @vitest-environment jsdom
// Regression test for issue #10632. The "Hide fully completed recipes"
// filter must hide a recipe whose basic and perfect tiers are both done and
// which has no sublime tier to complete.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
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
import { battleTreasureRecipes } from '../../data/items/recipes/battleTreasureRecipes';
import { harmonyConfigs } from '../../harmony';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';
import type { RecipeHarmonyType } from '../../types/crafting';

const recipeCrafting: {
  flags: Record<string, number>;
  details?: RecipeDetailsProps;
  bulkConfirm?: (count: number) => void;
  begin?: (isSublime: boolean) => void;
  selectHarmony?: (harmony: RecipeHarmonyType) => void;
} = { flags: {} };

const receivedByRecipeDetails: { current: GroupedRecipes | undefined } = {
  current: undefined,
};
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
  HarmonySelectDialog: ({ onSelect }: { onSelect: (harmony: RecipeHarmonyType) => void }) => {
    recipeCrafting.selectHarmony = onSelect;
    return null;
  },
}));

vi.mock('./recipes/InstantCraftDialog', () => ({
  default: () => null,
}));

vi.mock('./recipes/BulkInstantCraftDialog', () => ({
  default: ({ onConfirm }: { onConfirm: (count: number) => void }) => {
    recipeCrafting.bulkConfirm = onConfirm;
    return null;
  },
}));

vi.mock('./recipes/RecipeCraftButtons', () => ({
  RecipeCraftButtons: () => null,
  default: ({ handleBeginCraft }: { handleBeginCraft: (isSublime: boolean) => void }) => {
    recipeCrafting.begin = handleBeginCraft;
    return null;
  },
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
  useGameFlags: () => ({ flags: recipeCrafting.flags, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: recipeCrafting.flags, flagsJSON: '' }),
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

vi.mock('../../util/recipePerfectionEffect', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/recipePerfectionEffect')>();
  return { ...actual, supportsInstantSublimeCraft: () => true };
});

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

vi.mock('./recipes/RecipeDetails', () => ({
  default: (props: RecipeDetailsProps) => {
    recipeCrafting.details = props;
    receivedByRecipeDetails.current = props.groupedRecipes;
    return createElement('div', null);
  },
}));

afterEach(() => {
  cleanup();
  receivedByRecipeDetails.current = undefined;
  receivedByVirtuoso.current = [];
  recipeCrafting.flags = {};
  recipeCrafting.details = undefined;
  recipeCrafting.bulkConfirm = undefined;
  recipeCrafting.begin = undefined;
  recipeCrafting.selectHarmony = undefined;
  vi.restoreAllMocks();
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
        name: 'completed_recipe',
        baseItem: { kind: 'reagent', name: 'completed_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'completed_perfect', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'incomplete_recipe',
        baseItem: { kind: 'reagent', name: 'incomplete_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'incomplete_perfect', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'sublime_completed_recipe',
        baseItem: { kind: 'reagent', name: 'sub_completed_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'sub_completed_perfect', stacks: 1 } as never,
        sublimeItem: { kind: 'reagent', name: 'sub_completed_sublime', stacks: 1 } as never,
      }),
      makeRecipe({
        name: 'sublime_incomplete_recipe',
        baseItem: { kind: 'reagent', name: 'sub_incomplete_base', stacks: 1 } as never,
        perfectItem: { kind: 'reagent', name: 'sub_incomplete_perfect', stacks: 1 } as never,
        sublimeItem: { kind: 'reagent', name: 'sub_incomplete_sublime', stacks: 1 } as never,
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

const makeStore = (flagsOverride: Record<string, unknown> = {}) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const inventorySliceInitial = inventoryReducer(undefined, { type: '@@INIT' } as never);
  const characterUiInitial = characterUiReducer(undefined, { type: '@@INIT' } as never);
  const gameDataInitial = gameDataReducer(undefined, { type: '@@INIT' } as never);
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
        recipes: [
          {
            name: 'completed_recipe',
            basicDone: true,
            perfectDone: true,
            sublimeDone: false,
            basicCount: 1,
            perfectCount: 1,
            sublimeCount: 0,
            basicBestResult: 1,
            perfectBestResult: 1,
            sublimeBestResult: 0,
            basicBestCompletion: 1,
            perfectBestCompletion: 1,
            sublimeBestCompletion: 0,
          },
          {
            name: 'incomplete_recipe',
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
          },
          {
            name: 'sublime_completed_recipe',
            basicDone: true,
            perfectDone: true,
            sublimeDone: true,
            basicCount: 1,
            perfectCount: 1,
            sublimeCount: 1,
            basicBestResult: 1,
            perfectBestResult: 1,
            sublimeBestResult: 1,
            basicBestCompletion: 1,
            perfectBestCompletion: 1,
            sublimeBestCompletion: 1,
          },
          {
            name: 'sublime_incomplete_recipe',
            basicDone: true,
            perfectDone: true,
            sublimeDone: false,
            basicCount: 1,
            perfectCount: 1,
            sublimeCount: 0,
            basicBestResult: 1,
            perfectBestResult: 1,
            sublimeBestResult: 0,
            basicBestCompletion: 1,
            perfectBestCompletion: 1,
            sublimeBestCompletion: 0,
          },
        ],
        items: [],
        storage: [],
      },
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: {
        ...gameDataInitial,
        flags: flagsOverride,
      },
      characterUiPreferences: {
        ...characterUiInitial,
        recipeFilters: {
          ...characterUiInitial.recipeFilters,
          category: 'all',
          hideCompleted: true,
        },
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const makeStoreWithFlag = (flagName: string, flagValue: unknown) =>
  makeStore({ [flagName]: flagValue });

describe('RecipesComponent "Hide fully completed" filter (issue #10632)', () => {
  it('hides a recipe whose basic and perfect tiers are done (no sublime tier)', () => {
    const store = makeStore();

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

    const recipeDetailsList = receivedByRecipeDetails.current;
    expect(recipeDetailsList, 'RecipeDetails was not rendered').toBeDefined();

    const renderedNames = (recipeDetailsList?.items ?? []).map((r) => r.name);
    expect(renderedNames).not.toContain('completed_recipe');
    expect(renderedNames).toContain('incomplete_recipe');
    expect(renderedNames).not.toContain('sublime_completed_recipe');
  });

  it('hides a recipe with a sublime tier when basic and perfect are done but sublime is not unlocked', () => {
    // Player has finished Normal + Perfect on a recipe whose Sublime tier they
    // cannot attempt yet (Path of Sublime Crafting is still in progress). The
    // player expects "Hide fully completed" to drop this recipe from the list.
    const store = makeStore();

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

    const recipeDetailsList = receivedByRecipeDetails.current;
    expect(recipeDetailsList, 'RecipeDetails was not rendered').toBeDefined();

    const renderedNames = (recipeDetailsList?.items ?? []).map((r) => r.name);
    expect(renderedNames).not.toContain('sublime_incomplete_recipe');
  });
});

const renderTreasureRecipe = (harmonies: RecipeHarmonyType[]) => {
  const recipe = battleTreasureRecipes.find(
    (entry) =>
      entry.realm === 'coreFormation' &&
      entry.baseItem.kind === 'battle_treasure' &&
      entry.baseItem.family === 'jadeSeedJar',
  );
  if (!recipe) throw new Error('Missing treasure recipe');
  const initial = rootReducer(undefined, { type: 'init' });
  recipeCrafting.flags = {
    [pathOfSublimeCraftingComplete]: 1,
    ...Object.fromEntries(harmonies.map((harmony) => [harmonyConfigs[harmony].unlockFlag, 1])),
  };
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      gameData: { ...initial.gameData, flags: recipeCrafting.flags },
      player: {
        ...initial.player,
        player: { ...initial.player.player, realm: 'coreFormation', realmProgress: 'Middle' },
      },
      inventory: {
        ...initial.inventory,
        money: 10000,
        items: recipe.ingredients.map(({ item, quantity }) => ({
          name: item.name,
          stacks: quantity * 2,
        })),
        recipes: [
          {
            name: recipe.name,
            basicDone: true,
            perfectDone: true,
            sublimeDone: true,
            basicCount: 1,
            perfectCount: 1,
            sublimeCount: 1,
            basicBestResult: 1000,
            perfectBestResult: 1000,
            sublimeBestResult: 1000,
            basicBestCompletion: 100,
            perfectBestCompletion: 100,
            sublimeBestCompletion: 100,
          },
        ],
      },
      characterUiPreferences: {
        ...initial.characterUiPreferences,
        recipeFilters: {
          ...initial.characterUiPreferences.recipeFilters,
          category: 'all',
          hideCompleted: false,
          hideLowerRealm: false,
          hideNoCraftSkill: false,
          selectedRecipe: recipe.name,
        },
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <RecipesComponent canStartCraft craftingCost={100} />
      </PlayerEntitiesProvider>
    </Provider>,
  );
  return { store, recipe };
};

it('uses a supported unlocked treasure harmony for every item in an instant batch', async () => {
  const { store, recipe } = renderTreasureRecipe(['alchemical']);
  await waitFor(() => expect(recipeCrafting.details?.selected?.name).toBe(recipe.name));
  const details = recipeCrafting.details;
  if (!details || !recipe.sublimeItem) throw new Error('Missing recipe controls');
  expect(details.getInstantCraftDisabled('sublime')).toBe(false);
  vi.spyOn(Math, 'random').mockReturnValue(0.99);
  act(() => details.openBulkCraft('sublime'));
  const confirm = recipeCrafting.bulkConfirm;
  if (!confirm) throw new Error('Missing bulk confirmation');
  act(() => confirm(2));
  const results = store
    .getState()
    .inventory.items.filter((item) => item.name === recipe.sublimeItem?.name);
  expect(results.reduce((total, item) => total + item.stacks, 0)).toBe(2);
  expect(results.every((item) => item.harmonyAugment?.type === 'alchemical')).toBe(true);
});
