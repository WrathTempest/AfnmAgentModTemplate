// @vitest-environment jsdom
/**
 * Regression test for issue #8978:
 *   "Shen Tian Court Request - Stormward Prism capped to 200%/200%
 *    despite asking for 3* sublime"
 *
 * The Shen Tian Court commissions (e.g. the Stormward Commission) drive the
 * player into `EventCraftingConfirmationComponent` with a `customThreshold`
 * whose `threshold` is 3 (the commission wants the player to bank three
 * quality tiers). `craftingUtils.calculateMaxValueWithBonus` reads
 * `recipe.canOvercraft ?? false` to decide whether the Perfection cap may
 * climb past the `sublimeItem -> maxSteps = 2` branch (which pins the cap
 * at 200%/200% no matter the player's realm). Without the event lifting
 * that flag whenever the mark demands any quality beyond the basic tier,
 * the bar is held at 200%/200% and the commission mark is unreachable.
 *
 * The event lifts `recipe.canOvercraft = true` on the modified recipe copy
 * that it dispatches into the crafting slice whenever the step carries a
 * `customThreshold` (`threshold > 0`), so the cap climbs to the realm cap
 * the player can actually hit.
 *
 * What is asserted: when the crafting step carries a `customThreshold`,
 * the recipe sitting in `state.crafting.recipe` after Begin Craft runs has
 * `canOvercraft: true`.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore, type EnhancedStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import gameEventReducer from '../../store/slices/event/eventSlice';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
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
    onClick,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: () => void;
  }) =>
    createElement(
      'button',
      {
        'data-testid': 'begin-craft-button',
        disabled: disabled ?? false,
        onClick: disabled ? undefined : onClick,
      },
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
  // initCrafting mutates entity.techniques and entity.stats, so the mock
  // must hand back an object with the shape initCrafting reaches into.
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
  // A recipe that mirrors what the issue's commissions consume: a recipe
  // with a sublime item, no explicit canOvercraft flag, and no harmony
  // override. The flag is what the fix has to add; without it the cap
  // falls into the 200% branch.
  return {
    ...actual,
    itemMap: {
      ...(actual.itemMap ?? {}),
      fake_recipe_no_sublime: {
        name: 'fake_recipe_no_sublime',
        displayName: 'Test Recipe',
        baseItem: { name: 'fake_base' },
        perfectItem: { name: 'fake_perfect' },
        sublimeItem: undefined,
        realm: 'lifeFlourishing',
        perfectionEffectOverride: 'none',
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

const makeStore = (craftingStep: CraftingStep) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: {
        ...playerSliceInitial,
        player: {
          ...playerSliceInitial.player,
          // Non-empty loadout so the Begin Craft button is enabled and the
          // dispatched path actually runs initCrafting.
          craftingLoadout: ['some_action'],
          storedCraftingLoadouts: undefined,
        },
      },
      inventory: inventoryReducer(undefined, { type: '@@INIT' } as never),
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: {
        ...gameDataReducer(undefined, { type: '@@INIT' } as never),
        gameEvent: { flags: {} },
      },
      gameEvent: {
        gameEvent: undefined,
        eventStepStack: [[craftingStep]] as EventStep[][],
        indexStack: [0],
        textHistory: [],
        eventBuffs: [],
        locationOverride: undefined,
        flags: {},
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

/**
 * Wraps `store.dispatch` so we capture the `initCrafting` payload the event
 * crafting component dispatches without running the full reducer. The real
 * reducer reaches into craftingStats / entity equipment paths we are not
 * trying to exercise, so we want the recipe shape as the component hands
 * it over, not as the slice stores it after a downstream crash.
 */
const captureInitCrafting = (
  store: EnhancedStore<RootState>,
): {
  get dispatched(): ReturnType<typeof initCrafting> | undefined;
  restored: () => void;
} => {
  // EnhancedStore.dispatch is bound; binding the original keeps `this`
  // pointing at the store so the rest of the dispatch path still works
  // for actions we pass through.
  const originalDispatch = store.dispatch;
  let captured: ReturnType<typeof initCrafting> | undefined;
  const replacement = ((action: unknown) => {
    if (typeof action === 'object' && action !== null) {
      const t = (action as { type?: unknown }).type;
      if (typeof t === 'string' && t.endsWith('/initCrafting')) {
        captured = action as ReturnType<typeof initCrafting>;
        // Skip running the reducer; we only care about what the component
        // dispatched, not how the slice normalises it.
        return action;
      }
    }
    return originalDispatch(action as never);
  }) as typeof store.dispatch;
  // EnhancedStore.dispatch is a getter; reassigning the property is the
  // documented hook for swapping the dispatcher on a configured store.
  Object.defineProperty(store, 'dispatch', {
    value: replacement,
    configurable: true,
    writable: true,
  });
  return {
    get dispatched() {
      return captured;
    },
    restored: () => {
      Object.defineProperty(store, 'dispatch', {
        value: originalDispatch,
        configurable: true,
        writable: true,
      });
    },
  };
};

const installMockedHook = (store: ReturnType<typeof makeStore>, step: CraftingStep) => {
  vi.mocked(useEventData).mockReturnValue({
    dispatch: store.dispatch,
    currentStep: step,
    player: store.getState().player.player,
    flags: {},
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

describe('EventCraftingConfirmationComponent lifts canOvercraft for any customThreshold (#8978)', () => {
  it('sets canOvercraft=true on the crafting recipe when the mark asks for three stars', () => {
    // Three-star mark is what the Shen Tian Court commissions set. Without
    // the event lifting canOvercraft, calculateMaxValueWithBonus falls
    // through to the `sublimeItem -> maxSteps = 2` branch and pins the
    // Perfection cap at 200%, which is the bug the issue describes.
    const step: CraftingStep = {
      kind: 'crafting',
      recipe: 'fake_recipe_no_sublime',
      basicCraftSkill: 1,
      perfectCraftSkill: 2,
      sublimeCraftSkill: 4,
      customThreshold: {
        name: 'Commission Standard',
        threshold: 3,
        steps: [],
      },
      sublime: [],
      perfect: [],
      basic: [],
      failed: [],
    };
    const store = makeStore(step);
    // Capture must be installed before installMockedHook so the dispatched
    // function the component reaches for through useEventData is the wrapped
    // one.
    const capture = captureInitCrafting(store);
    installMockedHook(store, step);

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventCraftingConfirmationComponent)),
      ),
    );

    // The button is only clickable when the loadout is non-empty AND the
    // recipe has no sublime (so `harmonyAvailable` is false). The mock
    // recipe above has no `sublimeItem`, so Begin Craft is the direct path
    // and the click fires initCrafting without going through the harmony
    // picker.
    const button = container.querySelector('[data-testid="begin-craft-button"]');
    expect(button, 'Begin Craft button must render').not.toBeNull();
    expect(button!.hasAttribute('disabled')).toBe(false);

    fireEvent.click(button!);
    capture.restored();

    expect(
      capture.dispatched,
      'Begin Craft must dispatch initCrafting with the recipe payload',
    ).toBeDefined();
    const recipe = capture.dispatched!.payload.recipe;
    expect(
      recipe.canOvercraft,
      'event crafting must lift canOvercraft whenever the step carries a customThreshold',
    ).toBe(true);
  });

  it('lifts canOvercraft=true on the crafting recipe for the default perfect-tier mark', () => {
    // A threshold of 2 is the default perfect-tier mark. The event still
    // lifts canOvercraft because any quality mark demands Perfection past
    // the recipe's normal perfect/sublime thresholds; otherwise the cap
    // falls into the 200% branch in calculateMaxValueWithBonus.
    const step: CraftingStep = {
      kind: 'crafting',
      recipe: 'fake_recipe_no_sublime',
      basicCraftSkill: 1,
      perfectCraftSkill: 2,
      customThreshold: {
        name: 'Perfect Mark',
        threshold: 2,
        steps: [],
      },
      sublime: [],
      perfect: [],
      basic: [],
      failed: [],
    };
    const store = makeStore(step);
    const capture = captureInitCrafting(store);
    installMockedHook(store, step);

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventCraftingConfirmationComponent)),
      ),
    );

    const button = container.querySelector('[data-testid="begin-craft-button"]');
    expect(button).not.toBeNull();
    fireEvent.click(button!);
    capture.restored();

    expect(capture.dispatched).toBeDefined();
    const recipe = capture.dispatched!.payload.recipe;
    expect(
      recipe.canOvercraft,
      'event crafting lifts canOvercraft for every customThreshold with threshold > 0',
    ).toBe(true);
  });
});
