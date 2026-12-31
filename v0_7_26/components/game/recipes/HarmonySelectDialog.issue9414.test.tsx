// @vitest-environment jsdom
/**
 * Regression test for issue #9414: the Sublime picker for an ore extractor
 * showed only Formless Way, because that kind has no harmony stat table so
 * every other harmony fails `harmonyGrantsEffect`. Asserts the dialog renders
 * every unlocked harmony when `noUniqueReward` is set, and stays filtered
 * otherwise.
 */
import React, { createElement } from 'react';
import {
  marchingFistDrumMapS,
  marchingFistDrumMap,
  marchingFistDrumRecipeMap,
} from '../../../data/items/battleTreasures/marchingFistDrum';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { HarmonySelectDialog } from './HarmonySelectDialog';
import { harmonyConfigs } from '../../../harmony';
import { oreExtractorMapS } from '../../../data/items/oreExtractor/oreExtractors';
import type { RecipeHarmonyType } from '../../../types/crafting';
import { PlayerEntitiesProvider } from '../../contexts/playerEntities/PlayerEntitiesContext';



vi.mock('../GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

vi.mock('../../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('../ItemComponent', () => ({
  default: () => null,
}));

vi.mock('./RecipeCraftingBuffs', () => ({
  default: () => null,
}));

vi.mock('./CraftingLoadoutSelector', () => ({
  default: () => null,
}));

vi.mock('../../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('../../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({
    techniques: [],
    stats: { maxpool: 100, pool: 100, toxicity: 0, maxtoxicity: 100 },
    buffs: [],
  }),
}));

vi.mock('../../../util/deriveRecipeDifficulty', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../util/deriveRecipeDifficulty')>();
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
  };
});

vi.mock('../../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

const UNLOCKED: RecipeHarmonyType[] = [
  'forge',
  'alchemical',
  'inscription',
  'resonance',
  'formless',
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const renderDialog = (store: ReturnType<typeof makeStore>, noUniqueReward: boolean | undefined) => {
  const item = oreExtractorMapS.coreFormation;
  const recipe = {
    kind: 'recipe' as const,
    name: 'test-recipe',
    displayName: 'Test Recipe',
    description: 'A test recipe.',
    icon: '',
    stacks: 1,
    rarity: 'transcendent' as const,
    realm: item.realm,
    realmProgress: 'Middle' as const,
    difficulty: 'veryhard' as const,
    baseItem: item,
    perfectItem: item,
    sublimeItem: item,
    ingredients: [],
    perfectionEffectOverride: 'stacks' as const,
  };

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{
        store: unknown;
        children?: React.ReactNode;
      }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(HarmonySelectDialog, {
        unlockedHarmonies: UNLOCKED,
        item,
        recipe,
        days: 5,
        noUniqueReward,
        onSelect: () => {},
        onClose: () => {},
      })),
    ),
  );
};

const renderTreasureDialog = (unlockedHarmonies: RecipeHarmonyType[]) => {
  const item = marchingFistDrumMapS.coreFormation;
  const basicItem = marchingFistDrumMap.coreFormation;
  const recipe = marchingFistDrumRecipeMap.coreFormation;
  const store = makeStore();
  const onSelect = vi.fn();
  const onSelectBasic = vi.fn();
  const view = render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <HarmonySelectDialog
          unlockedHarmonies={unlockedHarmonies}
          item={item}
          recipe={recipe}
          days={5}
          onSelect={onSelect}
          onSelectBasic={onSelectBasic}
          basicItem={basicItem}
          onClose={() => {}}
        />
      </PlayerEntitiesProvider>
    </Provider>,
  );
  return { ...view, onSelect, onSelectBasic, store };
};

describe('HarmonySelectDialog unlocked-harmonies list (issue #9414)', () => {
  it('renders every unlocked harmony name when noUniqueReward is true', () => {
    expect(harmonyConfigs.formless.name).toBe('Formless Way');
    expect(UNLOCKED.length).toBe(5);

    const store = makeStore();
    const { getByText, queryByText } = renderDialog(store, true);

    for (const harmony of UNLOCKED) {
      expect(
        getByText(harmonyConfigs[harmony].name),
        `unlocked harmony "${harmonyConfigs[harmony].name}" must render when noUniqueReward is true`,
      ).not.toBeNull();
    }
    expect(queryByText('Enhancing Echo')).toBeNull();
  });

  it('renders every harmony the upgrade map covers when noUniqueReward is omitted (#9975)', () => {
    const store = makeStore();
    const { getByText } = renderDialog(store, undefined);

    for (const harmony of UNLOCKED) {
      expect(
        getByText(harmonyConfigs[harmony].name),
        `unlocked harmony "${harmonyConfigs[harmony].name}" must render even without noUniqueReward`,
      ).not.toBeNull();
    }
    expect(getByText(harmonyConfigs.formless.name)).not.toBeNull();
  });

  it('offers only supported treasure harmonies and selects the chosen effect', () => {
    const { getByText, queryByText, onSelect, onSelectBasic } = renderTreasureDialog(UNLOCKED);
    expect(getByText(harmonyConfigs.inscription.name)).not.toBeNull();
    expect(getByText(harmonyConfigs.resonance.name)).not.toBeNull();
    for (const harmony of ['forge', 'alchemical', 'formless'] as const)
      expect(queryByText(harmonyConfigs[harmony].name)).toBeNull();

    fireEvent.click(getByText(harmonyConfigs.inscription.name));
    expect(onSelect).toHaveBeenCalledWith('inscription');
    expect(onSelectBasic).not.toHaveBeenCalled();
  });

  it('uses the standard fallback when no unlocked harmony upgrades apply', () => {
    const { getByText, onSelect, onSelectBasic } = renderTreasureDialog([
      'formless',
      'alchemical',
    ]);
    expect(getByText(harmonyConfigs.formless.name)).not.toBeNull();
    expect(getByText(harmonyConfigs.alchemical.name)).not.toBeNull();

    // The game buttons share a 300 ms cooldown across separate dialogs.
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
    fireEvent.click(getByText('Basic Craft'));
    expect(onSelectBasic).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('lets the player favourite Basic Craft and sorts it before the harmony cards', () => {
    const { getAllByRole, getByRole, getByText, store } = renderTreasureDialog(UNLOCKED);

    const favouriteButtons = getAllByRole('button', { name: 'Favourite' });
    fireEvent.click(favouriteButtons[favouriteButtons.length - 1]);

    expect(store.getState().player.player.favouriteBasicCraft).toBe(true);
    expect(getAllByRole('button', { name: 'Unfavourite' })).toHaveLength(1);
    expect(
      getByText('Basic Craft').compareDocumentPosition(getByText(harmonyConfigs.inscription.name)) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Unfavourite' }));
    expect(store.getState().player.player.favouriteBasicCraft).toBe(false);
    expect(
      getByText(harmonyConfigs.inscription.name).compareDocumentPosition(getByText('Basic Craft')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
