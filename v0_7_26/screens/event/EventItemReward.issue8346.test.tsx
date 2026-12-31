// @vitest-environment jsdom
/**
 * Regression test for issue #8346:
 *   "Patreon - Tournament 1st place rewards linger on screen obscuring
 *    dialogue menu options"
 *
 * `completeTournament` injects an `addMultipleItem` step at the end of a
 * tournament. EventItemReward's `useEffect` only re-evaluates the displayed
 * reward row when `textHistory.length` changes. A `choice` step does not push
 * a textHistory entry, so once the festival hub menu comes up the items stay
 * parked at top:38%, exactly where the top choice button sits.
 *
 * The fix makes the effect's change-detection key aware of `currentStep.kind`.
 * When the current step is a `choice`, the key bumps and the rewards are
 * suppressed (and any previously-displayed rewards fly away).
 *
 * This test:
 *   1. Mounts EventItemReward with an `addMultipleItem` history entry as the
 *      latest item. Items are expected to be displayed.
 *   2. Re-renders with the current step flipped to a `choice` step. The same
 *      textHistory is still present (no advance has happened), so without the
 *      fix the items would remain visible. With the fix, no item icons are
 *      present in the rendered output.
 *
 * jsdom performs no layout, so `getBoundingClientRect` returns zeros. The
 * fly-away animation just no-ops on those zeros; the items unmount via the
 * effect's setDisplayed(null) call, which is what the test asserts on.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import EventItemReward from './EventItemReward';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import type { EventStep, ItemDesc } from '../../types';
import type { AddMultipleItemStep } from '../../types/event';
import { getFullItem } from '../../util/getFullItem';
import { getNumericReward } from '../../util/getNumericReward';
import { itemMap } from '../../data/items/items';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

// GameTooltip mounts via a portal in real DOM. The reward row wraps each
// item in a GameTooltip; for this test we don't care about the tooltip, only
// about whether the icon row is rendered, so we render the provider output
// inline and let the Box flow into the DOM.
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({
    children,
  }: {
    provider?: () => React.ReactNode;
    children: React.ReactNode;
  }) => createElement('div', null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/SpiritStoneTooltip', () => ({
  SpiritStoneTooltip: () => null,
}));

vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

// Stub the entity-creation helpers so we don't need a fully-formed player to
// render the component. The reward row only needs the rendered item icon, not
// the combat/crafting entities for tooltips (which are mocked above).
vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

// Stub the audio SFX hook so the event screen context can be omitted.
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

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
  // jsdom does not provide requestAnimationFrame by default; provide a
  // no-op shim so the flying-item effect cleanup does not blow up.
  if (typeof globalThis.requestAnimationFrame !== 'function') {
    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) =>
      setTimeout(() => cb(performance.now()), 0) as unknown as number) as typeof globalThis.requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((id: number) => clearTimeout(id)) as typeof globalThis.cancelAnimationFrame;
  }
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
});

// Stub the numeric reward to keep `computePileCount` deterministic. The test
// does not exercise piles, but the call is in the path.
vi.mock('../../util/getNumericReward', () => ({
  getNumericReward: vi.fn(() => 1),
}));

const makeStore = (gameEventOverride: Partial<RootState['gameEvent']>) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const player = {
    ...playerSliceInitial.player,
    realm: 'mundane' as const,
    realmProgress: 'Early' as const,
  };
  const initial = configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: { ...playerSliceInitial, player },
      gameData: gameDataReducer(undefined, { type: '@@INIT' } as never),
      inventory: inventoryReducer(undefined, { type: '@@INIT' } as never),
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      gameEvent: {
        gameEvent: undefined,
        eventStepStack: [],
        indexStack: [],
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
        ...gameEventOverride,
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  return initial;
};

/**
 * Pick the first item from the in-game item map. Returns the full
 * `ItemDesc & { stacks: number }` shape that the `textHistory` items array
 * uses (rather than the addMultipleItem step's `{ item, amount }` shape).
 */
const pickAnyResolvedItem = (): ItemDesc & { stacks: number } => {
  const keys = Object.keys(itemMap);
  const first = keys[0];
  return { name: first, stacks: 1 };
};

const pickAnyItem = (): AddMultipleItemStep['items'][number] => {
  const keys = Object.keys(itemMap);
  const first = keys[0];
  return { item: { name: first }, amount: '1' };
};

const addMultipleItemStep = (items: AddMultipleItemStep['items']): EventStep => ({
  kind: 'addMultipleItem',
  items,
});

const choiceStep: EventStep = {
  kind: 'choice',
  choices: [
    { text: 'Continue', children: [] },
  ],
};

describe('EventItemReward clear-on-choice (issue #8346)', () => {
  it('hides tournament item rewards once the festival hub choice step appears', () => {
    // Pre-condition: pre-seed the textHistory with an addMultipleItem entry,
    // simulating the state right after the tournament reward injection.
    // The current step is the choice step (festival hub menu), the bug.
    const resolved = [pickAnyResolvedItem(), pickAnyResolvedItem()];
    const history = [
      { text: 'You claim your winnings.', sfx: 'Text' as const },
      { text: 'On your way out, the tournament stewards tally how far you climbed and press your winnings into your hands.', sfx: 'Text' as const },
      {
        text: '',
        sfx: 'Text' as const,
        items: resolved,
      },
    ];
    const stepStack: EventStep[][] = [[choiceStep]];
    const indexStack: number[] = [0];

    const store = makeStore({
      textHistory: history,
      eventStepStack: stepStack,
      indexStack,
    });

    // Sanity: at least one item is a fully-formed item (so the icon renders
    // something to query). This avoids the test silently passing because of
    // a bad item name.
    const probe = getFullItem(history[2].items![0]);
    expect(probe.icon).toBeTruthy();

    vi.mocked(getNumericReward).mockReturnValue(0);

    const { container, rerender } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventItemReward)),
      ),
    );

    // The reward row at top:38% wraps each item in a Box keyed by index.
    // ItemComponent renders the icon as a CSS background-image, not an
    // <img> tag, so the test scans the DOM for any element whose computed
    // background-image references the item's icon path. Before the fix,
    // the row would still be mounted at this point (textHistory has not
    // changed, so the effect does not run again, and the previous display
    // lingers). After the fix, no element carries that background image.
    const itemIcons = Array.from(container.querySelectorAll('*')).filter((el) => {
      const bg = window.getComputedStyle(el as Element).backgroundImage;
      return bg.includes(probe.icon);
    });
    expect(itemIcons.length, 'item icons must be hidden while a choice step is on screen').toBe(0);

    act(() => {
      rerender(
        createElement(
          Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
          { store },
          createElement(PlayerEntitiesProvider, null, createElement(EventItemReward)),
        ),
      );
    });
    const itemIconsAfter = Array.from(container.querySelectorAll('*')).filter((el) => {
      const bg = window.getComputedStyle(el as Element).backgroundImage;
      return bg.includes(probe.icon);
    });
    expect(itemIconsAfter.length, 'item icons must stay hidden across re-renders while on a choice step').toBe(0);
  });

  it('shows item rewards when the current step is not a choice', () => {
    // The latest history entry holds items, and the current step is the
    // addMultipleItem step itself (not a choice). The reward row should
    // render the icons.
    const resolved = [pickAnyResolvedItem()];
    const history = [
      { text: 'You claim your winnings.', sfx: 'Text' as const },
      {
        text: '',
        sfx: 'Text' as const,
        items: resolved,
      },
    ];
    const addItem: EventStep = addMultipleItemStep([pickAnyItem()]);
    const stepStack: EventStep[][] = [[addItem]];
    const indexStack: number[] = [0];

    const store = makeStore({
      textHistory: history,
      eventStepStack: stepStack,
      indexStack,
    });

    const probe = getFullItem(history[1].items![0]);
    expect(probe.icon).toBeTruthy();

    vi.mocked(getNumericReward).mockReturnValue(0);

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventItemReward)),
      ),
    );

    const itemIcons = Array.from(container.querySelectorAll('*')).filter((el) => {
      const bg = window.getComputedStyle(el as Element).backgroundImage;
      return bg.includes(probe.icon);
    });
    expect(itemIcons.length, 'item icons must be shown while the addMultipleItem step is current').toBeGreaterThan(0);
  });
});
