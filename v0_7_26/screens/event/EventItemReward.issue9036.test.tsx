// @vitest-environment jsdom
/**
 * Regression test for issue #9036:
 *   "Last reward icon on reward screen lingers at center and does not go to
 *    bottom left, no animation"
 *
 * When the player completes the final step of an event (e.g. a Star Observer
 * request) and the reward is the LAST thing on the screen, with `atEnd`
 * true, `currentStep` undefined, and no follow-up step pushing a new
 * `textHistory` entry, the displayed sect favour pile lingers forever at
 * the screen centre. No subsequent step bumps the change-detection key
 * inside EventItemReward's `useEffect`, so the fly-away animation never
 * fires and the pile only disappears when the player closes the event
 * screen.
 *
 * The fix has the EventItemReward auto-fly the displayed rewards after a
 * short delay once it detects the event has ended.
 *
 * The test:
 *   1. Mounts EventItemReward with an empty `eventStepStack` and saturated
 *      `indexStack` so isEventAtEnd reports true, and a `favour` entry at
 *      the tail of `textHistory`. This is the screenshot scenario.
 *   2. Asserts the sect favour pile was rendered (the static pile is
 *      mounted via SpiritStonePile).
 *   3. Advances fake timers past the auto-fly delay.
 *   4. Asserts the static pile has unmounted. Before the fix, neither
 *      happens: the static pile lingers.
 *
 * jsdom performs no layout, so the `useEffect` that captures wrapper
 * positions via `getBoundingClientRect` no-ops on the zero rect. The
 * animation is not driven by a position; it just needs the FlyingPile
 * component to be queued, which is what this test asserts.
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
import type { EventStep } from '../../types';
import { getNumericReward } from '../../util/getNumericReward';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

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

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
 createPlayerCombatTooltipEntity: () => ({})}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({}),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

// Replace the WebGL pile renderer with an identifiable stub. The
// displayed pile is rendered through SpiritStonePile; the flying pile is
// rendered by the locally-defined FlyingPile component which cannot be
// patched via vi.mock. Once the fix runs, displayedFavourPile becomes
// null and the previously-rendered sectFavour stub disappears from the
// DOM, which is exactly what the test asserts.
vi.mock('./SpiritStonePile', () => ({
  SpiritStonePile: ({
    textureKind,
    count,
  }: {
    textureKind: string;
    count: number;
  }) =>
    createElement('div', {
      'data-testid': 'spirit-pile',
      'data-texture-kind': textureKind,
      'data-count': count,
    }),
  default: ({
    textureKind,
    count,
  }: {
    textureKind: string;
    count: number;
  }) =>
    createElement('div', {
      'data-testid': 'spirit-pile',
      'data-texture-kind': textureKind ?? 'spiritStone',
      'data-count': count,
    }),
}));

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
const realRequestAnimationFrame = globalThis.requestAnimationFrame;
const realCancelAnimationFrame = globalThis.cancelAnimationFrame;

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
  if (typeof globalThis.requestAnimationFrame !== 'function') {
    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) =>
      setTimeout(() => cb(performance.now()), 0) as unknown as number) as typeof globalThis.requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((id: number) => clearTimeout(id)) as typeof globalThis.cancelAnimationFrame;
  }
  // Use a deterministic numeric reward so pile counts are predictable.
  vi.mocked(getNumericReward).mockReturnValue(1);
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  if (realRequestAnimationFrame) globalThis.requestAnimationFrame = realRequestAnimationFrame;
  if (realCancelAnimationFrame) globalThis.cancelAnimationFrame = realCancelAnimationFrame;
  cleanup();
  vi.useRealTimers();
});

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

describe('EventItemReward last-reward animation on event end (issue #9036)', () => {
  it('flies the displayed sect favour pile away after a delay when the event has ended', () => {
    // Empty eventStepStack with indexStack pointing past the only empty
    // stack makes isEventAtEnd return true. currentStep resolves to
    // undefined because the stack is empty.
    const textHistory = [
      { text: 'You gain 1939 Sect Favour.', sfx: 'Favour' as const, favour: 1939 },
    ];
    const store = makeStore({
      textHistory,
      eventStepStack: [[]],
      indexStack: [0],
    });

    vi.useFakeTimers();

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventItemReward)),
      ),
    );

    // The sect favour pile should be on screen while the event is still
    // open. Before the fix it lingers here indefinitely; the test asserts
    // it leaves after enough time for the auto-fly to fire.
    const initialPiles = Array.from(container.querySelectorAll('[data-testid="spirit-pile"]'));
    expect(
      initialPiles.filter((p) => p.getAttribute('data-texture-kind') === 'sectFavour').length,
      'sect favour pile must be shown at the end of the event',
    ).toBeGreaterThan(0);

    // Advance well past the auto-fly delay. The fix uses a setTimeout to
    // trigger the animation, so advancing fake timers runs it.
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    const remainingFavourPiles = Array.from(
      container.querySelectorAll('[data-testid="spirit-pile"]'),
    ).filter((p) => p.getAttribute('data-texture-kind') === 'sectFavour');
    expect(
      remainingFavourPiles.length,
      'the displayed sect favour pile must be cleared once the event ends',
    ).toBe(0);
  });

  it('keeps the displayed spirit stone pile when the event is not yet at the end', () => {
    // With a non-empty step stack and a current step still mid-dialogue
    // (more steps remain after the index), isEventAtEnd is false and the
    // auto-fly never fires. Pile stays rendered until the player advances
    // the dialogue themselves.
    const textHistory = [
      { text: 'You gain 500 Spirit Stones.', sfx: 'Money' as const, money: 500 },
    ];
    const nonTerminalStep: EventStep = { kind: 'text', text: 'A breeze stirs.' };
    const laterStep: EventStep = { kind: 'text', text: 'More dialogue follows.' };
    const store = makeStore({
      textHistory,
      eventStepStack: [[nonTerminalStep, laterStep]],
      indexStack: [0],
    });

    vi.useFakeTimers();

    const { container } = render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(PlayerEntitiesProvider, null, createElement(EventItemReward)),
      ),
    );

    const initialPiles = Array.from(container.querySelectorAll('[data-testid="spirit-pile"]'));
    expect(
      initialPiles.filter((p) => p.getAttribute('data-texture-kind') === 'spiritStone').length,
      'spirit stone pile must be shown when the event is mid-dialogue',
    ).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    const remainingPiles = Array.from(
      container.querySelectorAll('[data-testid="spirit-pile"]'),
    ).filter((p) => p.getAttribute('data-texture-kind') === 'spiritStone');
    expect(
      remainingPiles.length,
      'spirit stone pile must NOT auto-fly while the event is still mid-dialogue',
    ).toBeGreaterThan(0);
  });
});
