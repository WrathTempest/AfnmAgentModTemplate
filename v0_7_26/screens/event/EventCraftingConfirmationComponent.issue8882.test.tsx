// @vitest-environment jsdom
/**
 * Regression test for issue #8882:
 *   "[spelling] не выходит ничего"
 *
 * When the player opens the event crafting confirmation dialog with no
 * crafting actions assigned, the "Begin Craft" button is disabled and reads
 * "(No Crafting Actions Set)". The button does nothing on click, so a player
 * who has never opened the crafting loadout screen concludes that the dialog
 * is broken ("ничего не выходит" = "nothing happens").
 *
 * The dialog must surface a hint above the disabled button directing the
 * player to open the crafting loadout and assign some crafting actions.
 *
 * What is asserted: when `player.craftingLoadout` is empty, the rendered
 * dialog contains a Typography whose text reads (after `t()` resolution,
 * English fallback for unmatched keys) "Open the crafting loadout and assign
 * some crafting actions to begin." and is positioned above the disabled
 * GameButton. When crafting actions are assigned, that message is not
 * present.
 */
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
      completion: 100,
      stability: 60,
      conditionType: { name: 'basic', displayName: 'Basic' },
    }),
    estimateRecipeStars: () => ({ base: 2, perfect: 1 }),
  };
});

vi.mock('../../harmony', () => ({
  harmonyConfigs: {},
  getUnlockedHarmonies: () => [],
}));

vi.mock('../../util/harmonyAugment', () => ({
  itemKindHasHarmonyStat: () => true,
}));

vi.mock('../../data/items/items', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/items/items')>();
  return {
    ...actual,
    itemMap: {
      ...(actual.itemMap ?? {}),
      fake_recipe: {
        name: 'fake_recipe',
        displayName: 'Test Recipe',
        baseItem: { name: 'fake_base' },
        perfectItem: { name: 'fake_perfect' },
        sublimeItem: undefined,
        realm: 'mundane',
        perfectionEffectOverride: 'none',
      },
    },
  };
});

vi.mock('../../data/crafting/allActions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/crafting/allActions')>();
  return {
    ...actual,
    craftingTechniqueMap: {},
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
  recipe: 'fake_recipe',
  basicCraftSkill: 0,
  perfectCraftSkill: 0,
  perfect: [],
  basic: [],
  failed: [],
};

const TEST_FLAG = pathOfSublimeCraftingComplete;

const makeStore = (override: { craftingLoadout: string[] }) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const initial = configureStore({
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
        gameEvent: {
          flags: { [TEST_FLAG]: 1 },
        },
      },
      gameEvent: {
        gameEvent: undefined,
        eventStepStack: [[craftingStep]] as EventStep[][],
        indexStack: [0],
        textHistory: [],
        eventBuffs: [],
        locationOverride: undefined,
        flags: { [TEST_FLAG]: 1 },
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
  return initial;
};

const installMockedHook = (store: ReturnType<typeof makeStore>) => {
  vi.mocked(useEventData).mockReturnValue({
    dispatch: store.dispatch,
    currentStep: craftingStep,
    player: store.getState().player.player,
    flags: { [TEST_FLAG]: 1 },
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

const MESSAGE_EN = 'Open the crafting loadout and assign some crafting actions';

describe('EventCraftingConfirmationComponent missing loadout hint (issue #8882)', () => {
  it('shows an instructional hint above the disabled Begin Craft button when the crafting loadout is empty', () => {
    const store = makeStore({ craftingLoadout: [] });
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
    expect(button!.textContent ?? '', 'Begin Craft button must be disabled').toContain(
      'No Crafting Actions Set',
    );

    // Walk the DOM to confirm the hint Typography is rendered, and that it
    // sits ABOVE the disabled Begin Craft button in document order. The hint
    // is the entire point of the fix; if it is missing or placed below the
    // button, a player who only scans downward from the top will see the
    // disabled button before any clue why.
    const hint = Array.from(container.querySelectorAll('p')).find((node) =>
      (node.textContent ?? '').includes(MESSAGE_EN),
    );
    expect(
      hint,
      'expected a hint Typography containing the loadout instruction above the button',
    ).toBeTruthy();

    expect(
      hint!.compareDocumentPosition(button! as Node) & Node.DOCUMENT_POSITION_FOLLOWING,
      'hint must precede the Begin Craft button in DOM order',
    ).toBeTruthy();
  });

  it('does not show the hint when the crafting loadout has assigned actions', () => {
    const store = makeStore({ craftingLoadout: ['some_action'] });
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
      (button!.textContent ?? '').includes('No Crafting Actions Set'),
      'Begin Craft button must NOT carry the disabled label when loadout is populated',
    ).toBe(false);

    const hint = Array.from(container.querySelectorAll('p')).find((node) =>
      (node.textContent ?? '').includes(MESSAGE_EN),
    );
    expect(hint, 'hint must be hidden once the loadout has actions').toBeUndefined();
  });
});
