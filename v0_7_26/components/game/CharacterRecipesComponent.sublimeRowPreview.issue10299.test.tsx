// @vitest-environment jsdom
// Regression test for issue #10299: Sublime % missing from row preview.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import type { RecipeItem } from '../../types/item';
import Prando from 'prando';
import { getFullItem } from '../../util/getFullItem';
import { harmonyConfigs } from '../../harmony';
import { CharacterRecipesComponent } from './CharacterRecipesComponent';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';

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

vi.mock('../mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    disabled,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) =>
    createElement(
      'button',
      { onClick: onClick ?? (() => {}), disabled: disabled ?? false },
      children,
    ),
}));

vi.mock('../mui/GestureGroupedVirtuoso', () => ({
  default: ({
    groupContent,
    itemContent,
    groupCounts,
  }: {
    groupContent: (groupIndex: number) => React.ReactNode;
    itemContent: (index: number, groupIndex: number) => React.ReactNode;
    groupCounts: number[];
  }) => {
    // Mirror react-virtuoso's flat-index computation across groups.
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

vi.mock('./RealmGroupHeader', () => ({
  RealmGroupHeader: () => null,
}));

vi.mock('../tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

const commission = vi.hoisted(() => ({ progress: 7, flags: {} as Record<string, number> }));

vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: commission.flags, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: commission.flags, flagsJSON: '' }),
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

// Pin difficulty so getSuccessChance produces predictable percentages.
vi.mock('../../util/deriveRecipeDifficulty', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/deriveRecipeDifficulty')>();
  return {
    ...actual,
    deriveRecipeDifficulty: () => ({
      completion: 10,
      perfection: 10,
      stability: 5,
      conditionType: { name: 'basic', displayName: 'Basic' },
      harmonyType: 'formless',
    }),
    estimateRecipeStars: () => ({ base: 2, perfect: 1 }),
    estimateProgressFromStats: () => commission.progress,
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

vi.mock('../../data/items/items', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/items/items')>();
  return {
    ...actual,
    itemMap: {
      ...(actual.itemMap ?? {}),
      equipment_commission: {
        kind: 'recipe', name: 'equipment_commission', realm: 'meridianOpening',
        difficulty: 'hard', description: 'Equipment commission',
        baseItem: { kind: 'talisman', name: 'commission_base' },
        perfectItem: { kind: 'talisman', name: 'commission_perfect' },
        sublimeItem: { kind: 'talisman', name: 'commission_charm', realm: 'meridianOpening' },
        ingredients: [{ item: { name: 'fake_ingredient' }, quantity: 0 }],
      },
      commission_charm: { kind: 'talisman', name: 'commission_charm', realm: 'meridianOpening', stats: {} },
      fake_recipe: {
        kind: 'recipe',
        name: 'fake_recipe',
        displayName: 'Fake Recipe',
        realm: 'meridianOpening',
        realmProgress: 'Middle',
        difficulty: 'hard',
        baseItem: { kind: 'material', name: 'fake_base' },
        perfectItem: { kind: 'material', name: 'fake_perfect' },
        sublimeItem: { kind: 'material', name: 'fake_sublime' },
        ingredients: [{ item: { name: 'fake_ingredient' }, quantity: 0 }],
        perfectionEffectOverride: 'none',
      },
      fake_recipe_no_sublime: {
        kind: 'recipe',
        name: 'fake_recipe_no_sublime',
        displayName: 'Fake Recipe Plain',
        realm: 'meridianOpening',
        realmProgress: 'Middle',
        difficulty: 'hard',
        baseItem: { kind: 'material', name: 'fake_base' },
        perfectItem: { kind: 'material', name: 'fake_perfect' },
        sublimeItem: undefined,
        ingredients: [{ item: { name: 'fake_ingredient' }, quantity: 1 }],
        perfectionEffectOverride: 'none',
      },
    },
  };
});

const makeStore = () => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: {
        ...playerSliceInitial,
        player: {
          ...playerSliceInitial.player,
          realm: 'meridianOpening',
          realmProgress: 'Middle',
        },
      },
      inventory: {
        ...inventoryReducer(undefined, { type: '@@INIT' } as never),
        recipes: [],
      },
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: gameDataReducer(undefined, { type: '@@INIT' } as never),
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  commission.progress = 7;
  commission.flags = {};
});

describe('CharacterRecipesComponent: sublime % on row preview (issue #10299)', () => {
  it('shows the Sublime percentage on the row when the recipe has a sublime result', () => {
    const store = makeStore();
    const recipes = [{ name: 'fake_recipe' }] as unknown as RecipeItem[];
    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(CharacterRecipesComponent, {
          characterName: 'Pi Lip',
          recipes,
          craftingPower: 7.5,
          realm: 'meridianOpening',
          realmProgress: 'Middle',
        })),
      ),
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Normal');
    expect(text).toContain('Perfect');
    expect(text).toContain('Sublime');
    expect(text).toMatch(/Sublime\s*[^a-zA-Z]*?\d+\s*%/);
  });

  it('does not render a Sublime row when the recipe has no sublime result', () => {
    const store = makeStore();
    const recipes = [{ name: 'fake_recipe_no_sublime' }] as unknown as RecipeItem[];
    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{
          store: unknown;
          children?: React.ReactNode;
        }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(CharacterRecipesComponent, {
          characterName: 'Pi Lip',
          recipes,
          craftingPower: 7.5,
          realm: 'meridianOpening',
          realmProgress: 'Middle',
        })),
      ),
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Normal');
    expect(text).toContain('Perfect');
    expect(text).not.toContain('Sublime');
  });
});
it.each([
  { recipeName: 'equipment_commission', progress: 167, roll: 50, harmonyIndex: 0, quality: 2, harmony: 'forge' },
  { recipeName: 'equipment_commission', progress: 167, roll: 51, harmonyIndex: 1, quality: 1, harmony: 'resonance' },
  { recipeName: 'equipment_commission', progress: 67, roll: 1, harmonyIndex: 0, quality: 0, harmony: undefined },
  { recipeName: 'equipment_commission', progress: 167, roll: 1, harmonyIndex: 0, quality: 0, harmony: undefined, locked: true },
  { recipeName: 'fake_recipe', progress: 167, roll: 1, harmonyIndex: 0, quality: 0, harmony: undefined },
])('resolves $recipeName at progress $progress with roll $roll and quality $quality', async (example) => {
  commission.progress = example.progress;
  commission.flags = example.locked ? {} : { [harmonyConfigs.forge.unlockFlag]: 1, [harmonyConfigs.resonance.unlockFlag]: 1 };
  vi.spyOn(Prando.prototype, 'nextInt').mockImplementation((min = 10, max = 100) => {
    if (min === 1 && max === 100) return example.roll;
    if (min === 0 && max === 1) return example.harmonyIndex;
    return min;
  });
  const store = makeStore();
  const recipe = getFullItem({ name: example.recipeName });
  if (recipe.kind !== 'recipe' || !recipe.sublimeItem) throw new Error('Missing test recipe');
  const view = render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <CharacterRecipesComponent characterName="Pi Lip" recipes={[recipe]} craftingPower={75}
          realm="meridianOpening" realmProgress="Middle" />
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const row = view.getByRole('button', { name: /Sublime/ });
  if (example.quality) expect(row.textContent).toContain('+1★ (50%)');
  fireEvent.click(row);
  fireEvent.click(view.getByRole('button', { name: 'Attempt Craft' }));
  fireEvent.click(await view.findByRole('button', { name: 'Take item' }, { timeout: 5000 }));
  const received = store.getState().inventory.items.find(item => item.name === recipe.sublimeItem?.name);
  expect(received).toBeDefined();
  expect(received?.harmonyAugment).toEqual(example.quality ? { type: example.harmony, quality: example.quality } : undefined);
});
