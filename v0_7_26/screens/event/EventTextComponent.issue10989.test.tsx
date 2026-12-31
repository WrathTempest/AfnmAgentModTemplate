// @vitest-environment jsdom
/**
 * Regression test for issue #10989: Ctrl always skips dialog regardless of
 * user preference, with no way to disable or rebind the key. The fix routes
 * the held-to-skip behaviour through the configurable keybindings system so
 * users can clear the binding or remap it.
 */
import React, { createElement, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider, useSelector } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import playerReducer from '../../store/slices/playerSlice';
import inventoryReducer from '../../store/slices/inventorySlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import charactersReducer from '../../store/slices/charactersSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import { ThemeContext, type TextSpeed } from '../../components/contexts/theme/ThemeContext';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import { defaultKeybindings } from '../../types/keybindings';
import { markDialogueSeen, clearSeenDialogue } from '../../util/seenDialogueStorage';
import { hashDialogueText } from '../../util/hashUtils';
import type { EventStep, TextStep } from '../../types';
import EventTextComponent from './EventTextComponent';
import useEventData from './useEventData';
import useEventContinueAction from './useEventContinueAction';
import { appendToHistory } from '../../store/slices/event/eventSlice';

const TestHost: React.FC<{ onReset?: () => void }> = ({ onReset }) => {
  useSelector((state: RootState) => state.gameEvent.textHistory);
  const [complete, setComplete] = useState(false);
  return createElement(EventTextComponent, {
    isAnimationComplete: complete,
    setIsAnimationComplete: (value) => {
      if (!value) onReset?.();
      setComplete(value);
    },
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

vi.mock('../../components/contexts/keybindings/KeybindingsContext', () => ({
  useKeybindings: vi.fn(),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
const realRequestAnimationFrame = globalThis.requestAnimationFrame;
const realCancelAnimationFrame = globalThis.cancelAnimationFrame;

beforeEach(() => {
  clearSeenDialogue();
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
      setTimeout(
        () => cb(performance.now()),
        0,
      ) as unknown as number) as typeof globalThis.requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((id: number) =>
      clearTimeout(id)) as typeof globalThis.cancelAnimationFrame;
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
  vi.mocked(useKeybindings).mockReset();
});

const textStep = (body: string): TextStep => ({ kind: 'text', text: body });
const silentStep = (): EventStep => ({ kind: 'flag', global: false, flag: 'ping', value: '1' });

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
        eventHash: 'mock-event-hash-10989',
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
    };
  });
};

const themeValue = {
  textSpeed: 'instant' as const,
  setTextSpeed: () => {},
};

const skipOffSettings = {
  appendLegacyPlayerImages: false,
  setAppendLegacyPlayerImages: () => {},
  enableStancePreview: false,
  setEnableStancePreview: () => {},
  removeCombatNumbers: false,
  setRemoveCombatNumbers: () => {},
  fastRewardAnimations: false,
  setFastRewardAnimations: () => {},
  showCraftingRawNumbers: false,
  setShowCraftingRawNumbers: () => {},
  skipSeenDialogue: false,
  setSkipSeenDialogue: () => {},
  skipDialogueMode: 'flash' as const,
  setSkipDialogueMode: () => {},
  skipAllDialogue: false,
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
  hideCombatAvatars: false,
  setHideCombatAvatars: () => {},
  confirmUnlockDelayMs: 500,
  setConfirmUnlockDelayMs: () => {},
  useScientificNotation: false,
  setUseScientificNotation: () => {},
};

const renderWithProviders = (
  store: ReturnType<typeof makeStore>,
  bindings: Record<string, string>,
  textSpeed: TextSpeed = 'instant',
  onReset?: () => void,
  onCommit: () => void = () => {},
) => {
  installUseEventDataMock(store);
  vi.mocked(useKeybindings).mockReturnValue({
    bindings,
    setKeybinding: () => {},
    resetKeybinding: () => {},
    resetAllKeybindings: () => {},
    registerKeybinding: () => {},
    getModKeybindingDefinitions: () => [],
    getModBindings: () => ({}),
  });
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        PlayerEntitiesProvider,
        null,
        createElement(
          ThemeContext.Provider as unknown as React.ComponentType<{
            value: { textSpeed: TextSpeed; setTextSpeed: () => void };
            children?: React.ReactNode;
          }>,
          { value: { ...themeValue, textSpeed } },
          createElement(
            GameSettings.Provider as unknown as React.ComponentType<{
              value: typeof skipOffSettings;
              children?: React.ReactNode;
            }>,
            { value: skipOffSettings },
            <React.Profiler id="dialogue" onRender={onCommit}>
              <TestHost onReset={onReset} />
            </React.Profiler>,
          ),
        ),
      ),
    ),
  );
};

it('resets a completed line before the next dialogue can paint (#16556)', () => {
  const store = makeStore({ textHistory: [{ text: 'First line.', sfx: 'Text' }] });
  const onReset = vi.fn();
  const onCommit = vi.fn();
  const view = renderWithProviders(store, { ...defaultKeybindings }, 'normal', onReset, onCommit);
  const advance = view.container.querySelector('[data-controller-event-advance]');
  if (!advance) throw new Error('Missing event advance control');
  fireEvent.click(advance);
  expect(view.container.querySelector('[style*="appearAnimation"]')).toBeNull();
  onReset.mockClear();

  onCommit.mockClear();
  act(() => {
    store.dispatch(appendToHistory({ text: 'Second line.', sfx: 'Text' }));
  });
  expect(onReset.mock.invocationCallOrder[0]).toBeLessThan(onCommit.mock.invocationCallOrder[0]);
  expect(view.container.querySelector('[style*="appearAnimation"]')).toBeTruthy();
});

describe('EventTextComponent held-skip respects configurable keybinding (#10989)', () => {
  it('keeps reward text revealed when continuing through a step with no new text (#13472)', () => {
    const line = 'You gain 100 Sect Favour.';
    const store = makeStore({ textHistory: [{ text: line, sfx: 'Favour' }] });
    const onContinue = vi.fn();
    vi.mocked(useEventContinueAction).mockReturnValue({ onContinue, continueName: 'Continue' });
    const view = renderWithProviders(store, { ...defaultKeybindings, dialogSkipHeld: '' });
    const advance = view.container.querySelector('[data-controller-event-advance]');
    if (!advance) throw new Error('Missing event advance control');
    fireEvent.click(advance);
    fireEvent.click(advance);
    expect(onContinue).toHaveBeenCalledTimes(2);
    expect(view.container.querySelector('[style*="appearAnimation"]')).toBeNull();
  });

  it('does NOT skip dialog on Ctrl when the dialog-skip-held binding is empty', () => {
    vi.useFakeTimers();
    const line = 'A line you have already read.';
    const intro = textStep(line);
    const silent = silentStep();

    markDialogueSeen('mock-event-hash-10989', hashDialogueText(line));

    const store = makeStore({
      eventStepStack: [[intro, silent]],
      indexStack: [0],
      textHistory: [{ text: intro.text, sfx: 'Text' as const }],
    });

    const onContinue = vi.fn();
    vi.mocked(useEventContinueAction).mockReturnValue({
      onContinue,
      continueName: 'Continue',
    });

    renderWithProviders(store, { ...defaultKeybindings, dialogSkipHeld: '' });

    act(() => {
      fireEvent.keyDown(window, { key: 'Control', code: 'ControlLeft', ctrlKey: true });
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(
      onContinue,
      'held Ctrl must not trigger skip when the user has cleared the dialog-skip-held binding',
    ).not.toHaveBeenCalled();
  });

  it('does skip dialog on Ctrl when the dialog-skip-held binding is the default Ctrl', () => {
    vi.useFakeTimers();
    const line = 'A line you have already read (default binding case).';
    const intro = textStep(line);
    const silent = silentStep();

    markDialogueSeen('mock-event-hash-10989', hashDialogueText(line));

    const store = makeStore({
      eventStepStack: [[intro, silent]],
      indexStack: [0],
      textHistory: [{ text: intro.text, sfx: 'Text' as const }],
    });

    const onContinue = vi.fn();
    vi.mocked(useEventContinueAction).mockReturnValue({
      onContinue,
      continueName: 'Continue',
    });

    renderWithProviders(store, { ...defaultKeybindings, dialogSkipHeld: 'Ctrl' });

    act(() => {
      fireEvent.keyDown(window, { key: 'Control', code: 'ControlLeft', ctrlKey: true });
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(
      onContinue,
      'held Ctrl must still trigger skip when the binding is left at its default',
    ).toHaveBeenCalled();
  });

  it('does NOT skip dialog on a rebound key when only the default Ctrl is held', () => {
    vi.useFakeTimers();
    const line = 'A line you have already read (rebound case).';
    const intro = textStep(line);
    const silent = silentStep();

    markDialogueSeen('mock-event-hash-10989', hashDialogueText(line));

    const store = makeStore({
      eventStepStack: [[intro, silent]],
      indexStack: [0],
      textHistory: [{ text: intro.text, sfx: 'Text' as const }],
    });

    const onContinue = vi.fn();
    vi.mocked(useEventContinueAction).mockReturnValue({
      onContinue,
      continueName: 'Continue',
    });

    renderWithProviders(store, { ...defaultKeybindings, dialogSkipHeld: 'F5' });

    act(() => {
      fireEvent.keyDown(window, { key: 'Control', code: 'ControlLeft', ctrlKey: true });
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(
      onContinue,
      'Ctrl alone must not trigger skip when the dialog-skip-held binding has been remapped to F5',
    ).not.toHaveBeenCalled();

    act(() => {
      fireEvent.keyUp(window, { key: 'Control', code: 'ControlLeft', ctrlKey: true });
    });

    act(() => {
      fireEvent.keyDown(window, { key: 'F5', code: 'F5' });
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(onContinue, 'the remapped F5 binding must trigger skip when held').toHaveBeenCalled();
  });
});
