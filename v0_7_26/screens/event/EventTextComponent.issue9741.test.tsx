// @vitest-environment jsdom
/**
 * Regression test for issue #9741: with SKIP: ALL on, a silent step
 * (returns needsAdvance=true without pushing to textHistory) leaves
 * the next Continue waiting on manual input. The fix re-runs the skip
 * effect when the event index advances.
 */
import React, { createElement, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { advanceEvent } from '../../store/slices/event/eventSlice';
import type { EventStep, TextStep } from '../../types';
import EventTextComponent from './EventTextComponent';
import useEventData from './useEventData';
import useEventContinueAction from './useEventContinueAction';

const TestHost: React.FC = () => {
  const [complete, setComplete] = useState(false);
  return createElement(EventTextComponent, {
    isAnimationComplete: complete,
    setIsAnimationComplete: setComplete,
  });
};

vi.mock('./useEventData', () => ({
  default: vi.fn(),
  useEventData: vi.fn(),
}));

vi.mock('./useEventContinueAction', () => ({
  default: vi.fn(),
}));

vi.mock('../../components/hooks/keybinding/useKeybinding', () => ({
  useKeybinding: () => {},
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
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
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  if (realRequestAnimationFrame) globalThis.requestAnimationFrame = realRequestAnimationFrame;
  if (realCancelAnimationFrame) globalThis.cancelAnimationFrame = realCancelAnimationFrame;
  cleanup();
  vi.useRealTimers();
  vi.mocked(useEventData).mockReset();
  vi.mocked(useEventContinueAction).mockReset();
});

const textStep = (body: string): TextStep => ({ kind: 'text', text: body });
const moneyStep = (amount: string): EventStep => ({
  kind: 'money',
  amount,
});
const flagStep = (flag: string, value: string): EventStep => ({
  kind: 'flag',
  global: false,
  flag,
  value,
});

const makeStore = (gameEventOverride: Partial<RootState['gameEvent']>) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: playerSliceInitial,
      inventory: inventoryReducer(undefined, { type: '@@INIT' } as never),
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
      characters: charactersReducer(undefined, { type: '@@INIT' } as never),
      gameData: gameDataReducer(undefined, { type: '@@INIT' } as never),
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
        eventHash: 'mock-event-hash-9741',
        statusDisplay: undefined,
        persistentEventLog: [],
        ...gameEventOverride,
      },
    } as unknown as RootState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const installUseEventDataMock = (store: ReturnType<typeof makeStore>) => {
  vi.mocked(useEventData).mockImplementation(() => {
    const eventData = store.getState().gameEvent;
    const stack = eventData.eventStepStack;
    const top = stack?.[stack.length - 1];
    const idx = eventData.indexStack?.[eventData.indexStack.length - 1] ?? 0;
    const currentStep = top?.[idx];
    return {
      dispatch: store.dispatch,
      currentStep,
      player: store.getState().player.player,
      flags: {},
      eventData,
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
        advanceEvent: () => store.dispatch(advanceEvent()),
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
    };
  });
};

const themeValue = {
  textSpeed: 'instant' as const,
  setTextSpeed: () => {},
};

const skipAllSettings = {
  enableStancePreview: false,
  setEnableStancePreview: () => {},
  removeCombatNumbers: false,
  setRemoveCombatNumbers: () => {},
  fastRewardAnimations: false,
  setFastRewardAnimations: () => {},
  showCraftingRawNumbers: false,
  setShowCraftingRawNumbers: () => {},
  skipSeenDialogue: true,
  setSkipSeenDialogue: () => {},
  skipDialogueMode: 'flash' as const,
  setSkipDialogueMode: () => {},
  skipAllDialogue: true,
  setSkipAllDialogue: () => {},
  hideEmptySlotWarnings: false,
  setHideEmptySlotWarnings: () => {},
  pauseAutoBattleOnLowHealth: false,
  setPauseAutoBattleOnLowHealth: () => {},
  sexuality: 'bisexual' as const,
  setSexuality: () => {},
  eventHistoryLimit: 20,
  setEventHistoryLimit: () => {},
  tooltipLockTimeMs: 1500,
  setTooltipLockTimeMs: () => {},
  combatZoom: 1,
  setCombatZoom: () => {},
  vfxScale: 1,
  setVfxScale: () => {},
  rightClickTravelEnabled: false,
  setRightClickTravelEnabled: () => {},
  hideBugReportButton: false,
  setHideBugReportButton: () => {},
  confirmUnlockDelayMs: 500,
  setConfirmUnlockDelayMs: () => {},
};

const renderWithProviders = (store: ReturnType<typeof makeStore>) => {
  installUseEventDataMock(store);
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        PlayerEntitiesProvider,
        null,
        createElement(
          ThemeContext.Provider as unknown as React.ComponentType<{
            value: typeof themeValue;
            children?: React.ReactNode;
          }>,
          { value: themeValue },
          createElement(
            GameSettings.Provider as unknown as React.ComponentType<{
              value: typeof skipAllSettings;
              children?: React.ReactNode;
            }>,
            { value: skipAllSettings },
            createElement(TestHost),
          ),
        ),
      ),
    ),
  );
};

describe('EventTextComponent skip-all effect re-fires on silent step advance (#9741)', () => {
  it('auto-advances through a silent flag step instead of waiting on a manual Continue', () => {
    vi.useFakeTimers();

    const intro = textStep('You take a token.');
    const reward = moneyStep('100');
    const silent = flagStep('pickupComplete', '1');
    const steps = [intro, reward, silent];

    const store = makeStore({
      eventStepStack: [steps],
      indexStack: [1],
      textHistory: [
        { text: intro.text, sfx: 'Text' as const },
        { text: 'You gain 100 Spirit Stones.', money: 100, sfx: 'Money' as const },
      ],
    });

    const onContinue = vi.fn(() => store.dispatch(advanceEvent()));
    vi.mocked(useEventContinueAction).mockReturnValue({
      onContinue,
      continueName: 'Continue',
    });

    renderWithProviders(store);

    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(
      store.getState().gameEvent.indexStack,
      'first advanceEvent should walk past the silent flag and exit the stack',
    ).toEqual([]);

    // With the bug, no second setTimeout fires because currentText did
    // not change as the silent step advanced the index.
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(
      onContinue.mock.calls.length,
      'skip-all effect must fire onContinue again after a silent step transitions the index',
    ).toBe(2);
  });
});
