// @vitest-environment jsdom
// Regression test for issue #10881: Escape closing a menu while a tooltip
// inside it is locked stranded the lock UI over an empty viewport.

import React, { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import KeybindingProvider from '../hooks/keybinding/KeybindingProvider';
import { KeybindingsProvider } from '../contexts/keybindings/KeybindingsContext';
import { TooltipPortal } from './TooltipPortal';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { CraftingTechniqueTooltip } from './CraftingTechniqueTooltip';
import { harmoniousStabilize } from '../../data/crafting/conditionActions';
import {
  defaultCraftingEntity,
  defaultProgressState,
  defaultRecipeStats,
} from './defaultCraftingState';
import { trueBifangFlameConsuming } from '../../data/items/flames/trueBifangFlame';
import { GameTooltip } from './GameTooltip';
import { GameTooltipBox } from './GameTooltipBox';

vi.mock('../hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

const gameSettingsValue = {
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
  tooltipLockTimeMs: 100,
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

function FlameBuffTooltip() {
  const buff = trueBifangFlameConsuming.buffs?.[0]?.buff;
  if (!buff) throw new Error('Expected the True Bifang Flame crafting buff');
  return (
    <CraftingBuffTooltip
      buff={buff}
      entity={defaultCraftingEntity}
      progressState={defaultProgressState}
      recipe={defaultRecipeStats}
    />
  );
}

const theme = createTheme();

// jsdom ships no ResizeObserver, so stub one to drive overflow detection.
const liveObservers = new Set<StubResizeObserver>();
const stubPanelSize = { width: 400, height: 5000 };

class StubResizeObserver {
  private readonly callback: ResizeObserverCallback;
  private readonly targets = new Set<Element>();

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element) {
    this.targets.add(target);
    liveObservers.add(this);
    this.deliver();
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.targets.clear();
    liveObservers.delete(this);
  }
  deliver() {
    const size: ResizeObserverSize = {
      blockSize: stubPanelSize.height,
      inlineSize: stubPanelSize.width,
    };
    const entries: ResizeObserverEntry[] = [...this.targets].map((target) => ({
      target,
      contentRect: new DOMRect(0, 0, stubPanelSize.width, stubPanelSize.height),
      borderBoxSize: [size],
      contentBoxSize: [size],
      devicePixelContentBoxSize: [size],
    }));
    if (entries.length > 0) {
      this.callback(entries, this);
    }
  }
}

// jsdom reports scrollHeight=0; stub it so the lock state machine engages.
let scrollHeightStubActive = false;
const originalScrollHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
  configurable: true,
  get(this: HTMLElement) {
    if (scrollHeightStubActive) {
      return stubPanelSize.height;
    }
    return originalScrollHeight?.get?.call(this) ?? 0;
  },
});

describe('TooltipPortal locking', () => {
  let originalInnerHeight: number;
  let originalResizeObserver: typeof ResizeObserver | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    stubPanelSize.height = 5000;
    originalInnerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 400,
    });
    originalResizeObserver = (globalThis as { ResizeObserver?: typeof ResizeObserver })
      .ResizeObserver;
    (globalThis as unknown as { ResizeObserver: typeof ResizeObserver }).ResizeObserver =
      StubResizeObserver as unknown as typeof ResizeObserver;
    scrollHeightStubActive = true;
  });

  afterEach(() => {
    scrollHeightStubActive = false;
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: originalInnerHeight,
    });
    if (originalResizeObserver) {
      (globalThis as unknown as { ResizeObserver: typeof ResizeObserver }).ResizeObserver =
        originalResizeObserver;
    } else {
      delete (globalThis as unknown as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    }
    liveObservers.clear();
    cleanup();
    vi.useRealTimers();
  });

  it('keeps Harmonious Stabilize above the crafting action in issue 15100', () => {
    window.innerHeight = 1080;
    stubPanelSize.height = 220;
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.id === 'aux-tooltip-column' ? 0 : 416;
      },
    );
    try {
      const { getByRole, getByText, queryByText } = render(
        <KeybindingsProvider>
          <KeybindingProvider>
            <TooltipPortal>
              <GameTooltip minimal provider={() => (
                <CraftingTechniqueTooltip
                  minimal
                  technique={harmoniousStabilize}
                  entity={defaultCraftingEntity}
                  recipe={defaultRecipeStats}
                  progressState={defaultProgressState}
                />
              )}>
                <button>trigger</button>
              </GameTooltip>
            </TooltipPortal>
          </KeybindingProvider>
        </KeybindingsProvider>,
      );
      const button = getByRole('button');
      vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(960, 904, 80, 80));
      fireEvent.mouseEnter(button);
      const card = getByText('Harmonious Stabilize').closest('.MuiPaper-root');
      const column = card?.parentElement?.parentElement;
      expect(column?.parentElement?.style.top).toBe('684px');
      expect(column?.style.getPropertyValue('--afnm-finish-tooltipportal-7-0')).toBe('220px');
      expect(queryByText('Press L to lock')).toBeNull();
    } finally {
      width.mockRestore();
    }
  });

  it('leaves room for the equipped buff when comparison opens during a hover', () => {
    stubPanelSize.height = 120;
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(250);
    const comparison = (showEquipped: boolean) => (
      <KeybindingsProvider>
        <KeybindingProvider>
          <TooltipPortal>
            <GameTooltip
              provider={() => (
                <>
                  <GameTooltipBox>Shop cauldron</GameTooltipBox>
                  <GameTooltipBox isAux>Shop buff</GameTooltipBox>
                  {showEquipped && <GameTooltipBox isAux>Equipped buff</GameTooltipBox>}
                </>
              )}
            >
              <button>trigger</button>
            </GameTooltip>
          </TooltipPortal>
        </KeybindingProvider>
      </KeybindingsProvider>
    );
    try {
      const { getByRole, getByText, rerender } = render(comparison(false));
      fireEvent.mouseEnter(getByRole('button'));
      rerender(comparison(true));
      const slot = getByText('Equipped buff').parentElement;
      expect(slot).toBe(getByText('Shop buff').parentElement);
      expect(slot?.style.flexShrink).toBe('0');
      expect(slot?.parentElement?.style.maxHeight).toBe('400px');
    } finally {
      width.mockRestore();
    }
  });

  it.each([
    { height: 88, detail: true, hint: false },
    { height: 200, detail: true, hint: false },
    { height: 200, detail: false, hint: false },
    { height: 400, detail: true, hint: false },
    { height: 401, detail: true, hint: true },
    { height: 5000, detail: false, hint: true },
  ])(
    'only offers locking above viewport height ($height px, detail=$detail)',
    ({ height, detail, hint }) => {
      stubPanelSize.height = height;
      const { getByRole, queryByText, queryByRole } = render(
        <KeybindingsProvider>
          <KeybindingProvider>
            <GameSettings.Provider value={{ ...gameSettingsValue, tooltipLockTimeMs: 0 }}>
              <TooltipPortal>
                <GameTooltip
                  provider={() =>
                    detail ? <FlameBuffTooltip /> : <GameTooltipBox>stat breakdown</GameTooltipBox>
                  }
                >
                  <button>trigger</button>
                </GameTooltip>
              </TooltipPortal>
            </GameSettings.Provider>
          </KeybindingProvider>
        </KeybindingsProvider>,
      );
      fireEvent.mouseEnter(getByRole('button'));
      act(() => vi.advanceTimersByTime(550));
      expect(Boolean(queryByText('Press L to lock'))).toBe(hint);
      expect(queryByRole('progressbar')).toBeNull();
      act(() => vi.advanceTimersByTime(1000));
      expect(queryByText('Click anywhere to clear tooltip')).toBeNull();
      fireEvent.keyDown(window, { key: 'l', code: 'KeyL' });
      fireEvent.keyUp(window, { key: 'l', code: 'KeyL' });
      expect(Boolean(queryByText('Click anywhere to clear tooltip'))).toBe(hint);
    },
  );

  it('cancels auto-lock and restores the custom delay on the same tooltip', () => {
    function Controls() {
      const [tooltipLockTimeMs, setTooltipLockTimeMs] = React.useState(850);
      return (
        <GameSettings.Provider
          value={{ ...gameSettingsValue, tooltipLockTimeMs, setTooltipLockTimeMs }}
        >
          <TooltipPortal>
            <GameTooltip provider={() => <GameTooltipBox>stat breakdown</GameTooltipBox>}>
              <button>trigger</button>
            </GameTooltip>
          </TooltipPortal>
        </GameSettings.Provider>
      );
    }
    const { getByRole, getByText, queryByRole } = render(
      <KeybindingsProvider>
        <KeybindingProvider>
          <Controls />
        </KeybindingProvider>
      </KeybindingsProvider>,
    );
    const toggle = () => {
      fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
      fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
    };
    fireEvent.mouseEnter(getByRole('button'));
    act(() => vi.advanceTimersByTime(600));
    getByText('Press A to disable auto-lock');
    getByRole('progressbar');
    toggle();
    act(() => vi.advanceTimersByTime(2000));
    getByText('Press A to enable auto-lock');
    expect(queryByRole('progressbar')).toBeNull();
    toggle();
    act(() => vi.advanceTimersByTime(1250));
    getByRole('progressbar');
    act(() => vi.advanceTimersByTime(200));
    getByText('Click anywhere to clear tooltip');
  });

  it('clears the lock indicator when the trigger unmounts via menu Escape', () => {
    const triggerRef = createRef<HTMLButtonElement>();

    let menuOpen = true;
    const App = () => (
      <ThemeProvider theme={theme}>
        <KeybindingsProvider>
          <KeybindingProvider>
            <GameSettings.Provider value={gameSettingsValue}>
              <TooltipPortal>
                {menuOpen ? (
                  <div data-testid="menu">
                    <GameTooltip provider={() => <FlameBuffTooltip />}>
                      <button ref={triggerRef} data-testid="menu-trigger">
                        trigger
                      </button>
                    </GameTooltip>
                  </div>
                ) : null}
              </TooltipPortal>
            </GameSettings.Provider>
          </KeybindingProvider>
        </KeybindingsProvider>
      </ThemeProvider>
    );

    const { getByTestId, queryByTestId, rerender } = render(<App />);
    const triggerEl = getByTestId('menu-trigger');

    act(() => {
      fireEvent.mouseEnter(triggerEl);
    });

    act(() => {
      vi.runAllTimers();
    });

    act(() => {
      fireEvent.keyDown(window, { key: 'l' });
      vi.runAllTimers();
    });

    expect(document.body.textContent).toContain('Click anywhere to clear tooltip');

    // Simulate Escape closing the menu: rerender without the menu wrapper
    // so the trigger unmounts. The fix must clear the stranded lock UI.
    menuOpen = false;
    act(() => {
      rerender(<App />);
    });

    expect(queryByTestId('menu')).toBeNull();
    expect(document.body.textContent).not.toContain('Click anywhere to clear tooltip');
  });
});
