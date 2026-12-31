// @vitest-environment jsdom
/**
 * Regression test for issue #10387: harmony option cards clipped the
 * "Complexity Requirement" line because the header row had a fixed
 * `height: 68` that did not scale with font size. The fix swaps the
 * fixed height for `min-height: 68` so the row grows with its content.
 */
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { HarmonySelectDialog } from './HarmonySelectDialog';
import { harmonyConfigs } from '../../../harmony';
import { oreExtractorMapS } from '../../../data/items/oreExtractor/oreExtractors';
import type { RecipeHarmonyType } from '../../../types/crafting';
import { ThemeContext } from '../../contexts/theme/ThemeContext';
import '../../../mod/registerModComponents';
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

const themeValue = {
  fontSize: 15,
  setFontSize: () => {},
  textSpeed: 'normal' as const,
  setTextSpeed: () => {},
  darkMode: true,
  setDarkMode: () => {},
};

afterEach(() => {
  cleanup();
});

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const renderDialog = (store: ReturnType<typeof makeStore>) => {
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
      createElement(PlayerEntitiesProvider, null, createElement(
        ThemeContext.Provider as unknown as React.ComponentType<{
          value: typeof themeValue;
          children?: React.ReactNode;
        }>,
        { value: themeValue },
        createElement(HarmonySelectDialog, {
          unlockedHarmonies: UNLOCKED,
          item,
          recipe,
          days: 5,
          onSelect: () => {},
          onSelectBasic: () => {},
          basicItem: item,
          onClose: () => {},
        }),
      )),
    ),
  );
};

// Locate the header row by finding the title text and walking up to the
// flex ancestor whose children include the circular icon (border-radius 50%).
const findCardHeader = (
  container: HTMLElement,
  harmonyName: string,
  getByText: (text: string) => HTMLElement,
): HTMLElement | null => {
  const titleEl = getByText(harmonyName);
  let current: HTMLElement | null = titleEl.parentElement;
  while (current && current !== container) {
    const computed = window.getComputedStyle(current);
    if (computed.display === 'flex') {
      for (const child of Array.from(current.children)) {
        const childComputed = window.getComputedStyle(child as HTMLElement);
        if (childComputed.borderRadius.includes('50%')) {
          return current;
        }
      }
    }
    current = current.parentElement;
  }
  return null;
};

describe('HarmonySelectDialog card header (issue #10387)', () => {
  it('does not clip the complexity text with a fixed height header row', () => {
    const store = makeStore();
    const { container, getByText } = renderDialog(store);

    const header = findCardHeader(container, harmonyConfigs.formless.name, getByText);
    expect(header, 'expected to find the formless way card header').not.toBeNull();

    const computed = window.getComputedStyle(header as HTMLElement);
    expect(computed.height).not.toBe('68px');
    expect(computed.minHeight).toBe('68px');
  });

  it('renders each harmony name so the header height check has something to inspect', () => {
    const store = makeStore();
    const { container, getByText } = renderDialog(store);

    for (const harmony of UNLOCKED) {
      expect(
        findCardHeader(container, harmonyConfigs[harmony].name, getByText),
        `header for "${harmonyConfigs[harmony].name}" must exist`,
      ).not.toBeNull();
    }
  });
});
