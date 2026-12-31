// @vitest-environment jsdom
// Regression test for issue #9288: the event crafting confirmation must
// open the harmony picker for tier 4 material/recuperation recipes (no
// sublimeItem) once the Path of Sublime Crafting quest is complete.
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import gameEventReducer from '../../store/slices/event/eventSlice';
import type { CraftingStep, EventStep } from '../../types';
import { EventCraftingConfirmationComponent } from './EventCraftingConfirmationComponent';

vi.mock('./useEventData', () => ({
  default: vi.fn(),
  useEventData: vi.fn(),
}));

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/game/DifficultyStars', () => ({
  DifficultyStars: () => null,
}));

vi.mock('../../components/game/ItemComponent', () => ({
  default: () => null,
}));

vi.mock('../../components/game/CraftingActionComponent', () => ({
  default: () => null,
}));

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    disabled,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
  }) =>
    createElement(
      'button',
      { 'data-testid': 'begin-craft-button', disabled: disabled ?? false },
      children,
    ),
}));

vi.mock('../../components/mui/PopoverButton', () => ({
  PopoverButton: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/CraftingBuffTooltip', () => ({
  CraftingBuffTooltip: () => null,
}));

vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('../../components/tooltip/RecipeConditionEffectTooltip', () => ({
  RecipeConditionEffectTooltip: () => null,
}));

vi.mock('../../components/game/recipes/HarmonySelectDialog', () => ({
  HarmonySelectDialog: () => null,
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

vi.mock('../../util/deriveRecipeDifficulty', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/deriveRecipeDifficulty')>();
  return {
    ...actual,
    deriveRecipeDifficulty: () => ({
      completion: 7690,
      perfection: 100,
      stability: 60,
      conditionType: { name: 'stable', displayName: 'Stable' },
    }),
    estimateRecipeStars: () => ({ base: 3, perfect: 1 }),
  };
});

vi.mock('../../harmony', () => ({
  harmonyConfigs: {},
  getUnlockedHarmonies: () => [],
}));

vi.mock('../../util/harmonyAugment', () => ({
  itemKindHasHarmonyStat: () => false,
}));

vi.mock('../../data/items/items', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/items/items')>();
  return {
    ...actual,
    itemMap: {
      ...(actual.itemMap ?? {}),
      // tier 4 Shadowglass Distillation Vial Recipe: material, no sublimeItem, stacks effect.
      fake_material_recipe: {
        name: 'fake_material_recipe',
        displayName: 'Shadowglass Distillation Vial Recipe',
        baseItem: { name: 'fake_base' },
        perfectItem: { name: 'fake_perfect' },
        sublimeItem: undefined,
        realm: 'coreFormation',
        perfectionEffectOverride: 'stacks',
      },
    },
  };
});

vi.mock('../../data/crafting/allActions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/crafting/allActions')>();
  return {
    ...actual,
    craftingTechniqueMap: {
      some_action: { name: 'some_action', description: 'Mock action' },
    },
  };
});

vi.mock('../../util/generateLoadoutName', () => ({
  generateCraftingLoadoutName: () => 'Empty Loadout',
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

import useEventData from './useEventData';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function () {
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    } as DOMRect;
  };
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
  vi.mocked(useEventData).mockReset();
});

const craftingStep: CraftingStep = {
  kind: 'crafting',
  recipe: 'fake_material_recipe',
  basicCraftSkill: 1,
  perfectCraftSkill: 2,
  sublimeCraftSkill: 4,
  sublime: [],
  perfect: [],
  basic: [],
  failed: [],
};

const TEST_FLAG = pathOfSublimeCraftingComplete;

const makeStore = (override: {
  craftingLoadout: string[];
  sublimeComplete: boolean;
}) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const flags = override.sublimeComplete ? { [TEST_FLAG]: 1 } : {};
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: {
        ...playerSliceInitial,
        player: {
          ...playerSliceInitial.player,
          craftingLoadout: override.craftingLoadout,
          storedCraftingLoadouts: undefined,
        },
      },
      inventory: inventoryReducer(undefined, { type: '@@INIT' } as never),
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: {
        ...gameDataReducer(undefined, { type: '@@INIT' } as never),
        gameEvent: { flags },
      },
      gameEvent: {
        gameEvent: undefined,
        eventStepStack: [[craftingStep]] as EventStep[][],
        indexStack: [0],
        textHistory: [],
        eventBuffs: [],
        locationOverride: undefined,
        flags,
        sourceQuest: undefined,
        sourceChamber: undefined,
        character: undefined,
        multiCharacters: undefined,
        extractSlots: undefined,
        storedStates: {},
        analyticsToReport: [],
        teamUpOverride: undefined,
        craftingTeamUpOverride: undefined,
        empathyCraftingOverride: undefined,
        useLocationbg: undefined,
        musicOverride: undefined,
        eventHash: undefined,
        statusDisplay: undefined,
        persistentEventLog: [],
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const installMockedHook = (store: ReturnType<typeof makeStore>) => {
  vi.mocked(useEventData).mockReturnValue({
    dispatch: store.dispatch,
    currentStep: craftingStep,
    player: store.getState().player.player,
    flags: store.getState().gameEvent.flags,
    eventData: store.getState().gameEvent,
    calendar: store.getState().calendar,
    inventory: store.getState().inventory,
    characters: store.getState().characters,
    breakthrough: store.getState().breakthrough,
    playtime: 0,
    expedition: store.getState().expedition,
    playSfx: () => {},
    analytics: {
      analyticsConsent: false,
      setAnalyticsConsent: () => {},
      addErrorEvent: () => {},
      addDesignEvent: () => {},
      addProgressionEvent: () => {},
      addDeathEvent: () => {},
      trackScreenView: () => {},
      trackScreenTime: () => {},
    },
    actions: {
      advanceEvent: () => store.dispatch({ type: 'noop' } as never),
      appendToHistory: () => store.dispatch({ type: 'noop' } as never),
      endEvent: () => store.dispatch({ type: 'noop' } as never),
      pickChoice: () => store.dispatch({ type: 'noop' } as never),
      setFlag: () => store.dispatch({ type: 'noop' } as never),
      addItem: () => store.dispatch({ type: 'noop' } as never),
      addItemBatch: () => store.dispatch({ type: 'noop' } as never),
      removeMoney: () => store.dispatch({ type: 'noop' } as never),
      markExplored: () => store.dispatch({ type: 'noop' } as never),
      addCraftingTechnique: () => store.dispatch({ type: 'noop' } as never),
      addTechnique: () => store.dispatch({ type: 'noop' } as never),
      markQuestEventComplete: () => store.dispatch({ type: 'noop' } as never),
    },
  });
};

describe('EventCraftingConfirmationComponent sublime availability (issue #9288)', () => {
  it('offers the harmony picker on a sublime-unlocked, no-sublimeItem material recipe', () => {
    const store = makeStore({ craftingLoadout: ['some_action'], sublimeComplete: true });
    installMockedHook(store);

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventCraftingConfirmationComponent)),
      ),
    );

    const button = container.querySelector('[data-testid="begin-craft-button"]');
    expect(button, 'Begin Craft button must render').not.toBeNull();
    expect(
      (button!.textContent ?? '').includes('Choose Harmony'),
      'event crafting must advertise the harmony picker for sublime-eligible recipes without an explicit sublimeItem',
    ).toBe(true);
  });

  it('falls back to the plain Begin Craft label when the sublime quest is not complete', () => {
    const store = makeStore({ craftingLoadout: ['some_action'], sublimeComplete: false });
    installMockedHook(store);

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventCraftingConfirmationComponent)),
      ),
    );

    const button = container.querySelector('[data-testid="begin-craft-button"]');
    expect(button).not.toBeNull();
    expect(
      (button!.textContent ?? '').includes('Choose Harmony'),
      'plain Begin Craft label is correct when sublime crafting is not yet unlocked',
    ).toBe(false);
  });
});