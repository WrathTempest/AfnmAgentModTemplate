// @vitest-environment jsdom
/**
 * Regression test for issue #8385:
 *   "After having hp go to zero in manual mode, you are unable to pull up
 *    the in-combat combat log"
 *
 * When the player's HP hits zero in Manual mode the screen flips to
 * `combatState.combatState === 'defeat'` immediately, but the victory/defeat
 * dialog only takes over once the round queue has finished draining. During
 * that window the arena is still on screen (the ADVANCE ROUND button included)
 * and the compact Combat Log dialog was rendered under
 *
 *   {showCombatLog && !combatState.combatState && (...)}
 *
 * so clicking the header icon appeared to do nothing. The fix swaps that guard
 * for "the completion dialog is not up", which keeps the log reachable while
 * the round plays out and stands it down once the dialog (which carries its own
 * log) covers the screen.
 *
 * This test exercises the production code path. `initCombat` is mocked to hand
 * back a controlled `CurrentCombatState` already in `defeat`, which lets the
 * test skip the long combat simulation pipeline (loseCombat -> timers ->
 * modifiers -> animation queue -> ...). The header toggle forwards
 * showCombatLog to CombatScreen, the L keybinding is stubbed via the keybinding
 * registry, and the Avatar / readout / name overlay sub-components are stubbed
 * to simple fragments so jsdom's layout-free rendering does not stub any of the
 * assertions.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { CombatScreen } from './CombatScreen';
import { CombatPresentation } from './presentation/playback';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { TooltipSystemContext } from '../../components/tooltip/TooltipSystemContext';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { KeybindingContext } from '../../components/hooks/keybinding/KeybindingContext';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { AnimationQueueContext } from './useAnimationQueue';
import type { CombatEntity, PlayerEntity } from '../../types/entity';
import type {
  CurrentCombatState,
  CombatStateSnapshot,
  CombatLogEntry,
  RoundState,
} from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

// Heavy module mocks so jsdom can run CombatScreen.

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '{}' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '{}' }),
}));

vi.mock('./useScreenShake', () => ({
  useScreenShake: () => ({ transform: 'translate3d(0, 0, 0)', isShaking: false }),
  SHAKE_PRESETS: { light: { intensity: 2, duration: 200, frequency: 15 } },
}));

vi.mock('./useAnimationQueue', async () => {
  const React = await vi.importActual<typeof import('react')>('react');
  return {
    AnimationQueueContext: React.createContext({
      addAnimation: () => {},
      subscribe: () => () => {},
      getSnapshot: () => [],
    }),
    useAnimationQueueManager: () => ({
      addAnimation: () => {},
      subscribe: () => () => {},
      getSnapshot: () => [],
    }),
  };
});

vi.mock('./useCombatCommentary', () => ({
  useCombatCommentary: () => ({ line: undefined, getIdleChatter: () => '' }),
}));

vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('./useCombatEntry', () => ({
  useCombatEntry: () => {},
  uiEntryMotion: () => ({ initial: {}, animate: {}, transition: {} }),
}));

// Stub the combat initializer to skip the long simulation pipeline and hand
// back a pre-defeated state. The bug is purely a render-time guard in
// CombatScreen, so the initial state shape alone is enough to exercise it.
const makeEntity = (entityType: 'Player' | 'Enemy'): CombatEntity =>
  ({
    entityType,
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {
      ...Object.fromEntries(combatStatistics.map((s) => [s, 0])),
      hp: 0,
      maxhp: 100,
      barrier: 0,
      maxbarrier: 0,
      temphp: 0,
    } as unknown as CombatEntity['stats'],
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
    party: [],
    name: entityType,
  }) as unknown as CombatEntity;

/** `roundInProgress: true` is the issue #8385 state: HP has hit zero, combat is
 *  decided, but the round queue still holds steps so the completion dialog has
 *  not mounted yet. `false` is the post-drain state where that dialog owns the
 *  screen. */
const makeDefeatedState = (roundInProgress: boolean): CurrentCombatState =>
  ({
    player: {
      forename: 'Test',
      surname: 'Player',
      stances: [],
    } as unknown as PlayerEntity,
    playerState: makeEntity('Player'),
    enemyState: makeEntity('Enemy'),
    enemies: [],
    foughtEnemies: [],
    roundNum: 1,
    consumedPills: 0,
    combatState: 'defeat',
    roundState: roundInProgress
      ? ({
          player: {},
          enemy: {},
          playerArtefacts: [],
          enemyArtefacts: [],
          playerParty: [],
          enemyParty: [],
          roundQueue: [{ kind: 'end' }],
          delay: 0,
        } as unknown as RoundState)
      : undefined,
    combatLog: [
      {
        path: 'test',
        entity: 'Player',
        message: 'A blow lands.',
        state: { player: { hp: 0, maxHp: 100, barrier: 0 } } as CombatStateSnapshot,
      } as CombatLogEntry,
    ],
    loot: [],
    kills: [],
    qi: 0,
    gameFlags: {},
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    playerStanceData: undefined,
    lastEnemyStance: undefined,
    breakthrough: undefined,
  }) as unknown as CurrentCombatState;

let activeInitState: CurrentCombatState = makeDefeatedState(true);

vi.mock('../../combat/combatActions', async () => {
  const actual = await vi.importActual<typeof import('../../combat/combatActions')>(
    '../../combat/combatActions',
  );
  return {
    ...actual,
    initCombat: () => activeInitState,
  };
});

// Heavy visual sub-components, stubbed to plain markers. They were already
// covered by their own tests; this file only needs them to not crash.
vi.mock('./CombatArena', () => ({
  CombatArena: () => null,
}));
vi.mock('./CombatEntityComponent', () => ({
  MemoCombatEntityComponent: () => null,
}));

vi.mock('./CombatEntityReadout', () => ({
  MemoCombatEntityReadout: () => null,
}));

vi.mock('./CombatRoundOrder', () => ({
  MemoCombatRoundOrder: () => null,
}));

vi.mock('./CombatActionBar', () => ({
  MemoCombatActionBar: () => null,
}));

vi.mock('./FloatingMessage', () => ({
  FloatingMessage: () => null,
}));

vi.mock('./CombatNameplate', () => ({
  MemoCombatNameplate: () => null,
}));

vi.mock('./LootBurst', () => ({
  default: () => null,
}));

// Marker stand-in for the real victory/defeat dialog: the test only needs to
// know whether CombatScreen decided to mount it.
vi.mock('./VictoryDialog', () => ({
  VictoryDialog: () => createElement('div', { 'data-testid': 'victory-dialog' }),
}));

vi.mock('./CombatCompleteStatsDialog', () => ({
  CombatCompleteStatsDialog: () => null,
}));

vi.mock('../tournament/TournamentCrowd', () => ({
  TournamentCrowd: () => null,
}));

vi.mock('../tournament/TournamentAnnouncer', () => ({
  TournamentAnnouncer: () => null,
}));

vi.mock('../../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../../mod/ModUISlot', () => ({
  ModUISlot: () => null,
}));

vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...rest }: { children?: React.ReactNode }) =>
      createElement('div', rest, children),
  },
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

// Harness.

const noop = () => {};

const renderScreen = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

  const tooltipSystem = {
    getSlotRefs: () => ({
      main: { current: null },
      aux: { current: null },
    }),
    isLocked: false,
    activeTooltipIds: new Set<string>(),
    onTooltipActive: noop,
    onTooltipInactive: noop,
  } as unknown as React.ContextType<typeof TooltipSystemContext>;

  const keyState = { keyDown: {} as Record<string, boolean> } as unknown as React.ContextType<
    typeof KeyStateContext
  >;

  const keybindings = {
    registerScope: () => 0,
    unregisterScope: noop,
  } as unknown as React.ContextType<typeof KeybindingContext>;

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(
        KeyStateContext.Provider,
        { value: keyState },
        createElement(
          KeybindingContext.Provider,
          { value: keybindings },
          createElement(
            TooltipSystemContext.Provider,
            { value: tooltipSystem },
            createElement(
              CombatContext.Provider,
              {
                value: {
                  speed: 'Manual',
                  setSpeed: noop,
                  previousSpeed: 'Manual',
                  speedMult: 1,
                  openBuffPanelKeys: [],
                  buffPanelPositions: {},
                  toggleBuffPanel: noop,
                  closeBuffPanel: noop,
                  moveBuffPanel: noop,
                  bringBuffPanelToFront: noop,
                },
              },
              createElement(
                UIVisibilityContext.Provider,
                { value: { hideUI: false, setHideUI: noop, toggleHideUI: noop } },
                createElement(
                  GameSettings.Provider,
                  {
                    value: {
                      appendLegacyPlayerImages: false,
                      setAppendLegacyPlayerImages: noop,
                      enableStancePreview: false,
                      setEnableStancePreview: noop,
                      removeCombatNumbers: false,
                      setRemoveCombatNumbers: noop,
                      fastRewardAnimations: false,
                      setFastRewardAnimations: noop,
                      showCraftingRawNumbers: false,
                      setShowCraftingRawNumbers: noop,
                      skipSeenDialogue: false,
                      setSkipSeenDialogue: noop,
                      skipAllDialogue: false,
                      setSkipAllDialogue: noop,
                      skipDialogueMode: 'flash',
                      setSkipDialogueMode: noop,
                      hideEmptySlotWarnings: false,
                      setHideEmptySlotWarnings: noop,
                      pauseAutoBattleOnLowHealth: false,
                      setPauseAutoBattleOnLowHealth: noop,
                      sexuality: 'bisexual',
                      setSexuality: noop,
                      eventHistoryLimit: 20,
                      setEventHistoryLimit: noop,
                      tooltipLockTimeMs: 1500,
                      setTooltipLockTimeMs: noop,
                      combatZoom: 1,
                      setCombatZoom: noop,
                      vfxScale: 1,
                      setVfxScale: noop,
                      rightClickTravelEnabled: false,
                      setRightClickTravelEnabled: noop,
                      hideBugReportButton: false,
                      setHideBugReportButton: noop,
                      hideCombatAvatars: false,
                      setHideCombatAvatars: noop,
                      confirmUnlockDelayMs: 500,
                      setConfirmUnlockDelayMs: noop,
                      useScientificNotation: false,
                      setUseScientificNotation: noop,
                    },
                  },
                  createElement(
                    VolumeManagerContext.Provider,
                    {
                      value: {
                        volume: 1,
                        muted: false,
                        muteItemSounds: false,
                        setVolume: noop,
                        setMuted: noop,
                        setMuteItemSounds: noop,
                        playSfx: () => {},
                        playAmbience: () => {},
                        stopAmbience: noop,
                      } as unknown as React.ContextType<typeof VolumeManagerContext>,
                    },
                    createElement(
                      AnimationQueueContext.Provider,
                      {
                        value: {
                          addAnimation: noop,
                          subscribe: () => noop,
                          getSnapshot: () => [],
                        },
                      },
                      createElement(CombatScreen),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      )),
    ),
  );
};

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: 720, configurable: true });
});

afterEach(() => cleanup());

const clickHeaderCombatLog = (container: HTMLElement): void => {
  // HEADER_SLOTS[3] = 70.3%; the rightmost header slot holds the Combat
  // Log icon button. Find it by checking the computed `left` of the
  // wrapping Box.
  const buttons = Array.from(container.querySelectorAll('button'));
  const target = buttons.find((btn) => {
    const parent = btn.closest('[class*="MuiBox-root"]');
    if (!parent) return false;
    return window.getComputedStyle(parent).left === '70.3%';
  });
  if (!target) {
    throw new Error('Combat Log header button not found');
  }
  act(() => {
    fireEvent.click(target);
  });
};

describe('CombatScreen combat log after defeat (issue #8385)', () => {
  it('opens the defeat dialog if the arena never presents the deciding hit (issue #14886)', () => {
    const outcome = vi
      .spyOn(CombatPresentation.prototype, 'setOutcome')
      .mockImplementation(() => {});
    try {
      activeInitState = makeDefeatedState(false);
      const { container } = renderScreen();
      expect(outcome).toHaveBeenCalledWith('defeat');
      expect(container.querySelector('[data-testid="victory-dialog"]')).not.toBeNull();
    } finally {
      outcome.mockRestore();
    }
  });

  it.each([true, false])(
    'opens victory before presentation finishes with roundInProgress=%s (issue #14069)',
    (roundInProgress) => {
      // Leave the presentation result pending, as when Instant has a visual backlog.
      const outcome = vi
        .spyOn(CombatPresentation.prototype, 'setOutcome')
        .mockImplementation(() => {});
      try {
        activeInitState = { ...makeDefeatedState(roundInProgress), combatState: 'victory' };
        const { container } = renderScreen();

        expect(outcome).toHaveBeenCalledWith('victory');
        expect(container.querySelector('[data-testid="victory-dialog"]')).not.toBeNull();
        expect(activeInitState.roundState?.roundQueue.length ?? 0).toBe(roundInProgress ? 1 : 0);
      } finally {
        outcome.mockRestore();
      }
    },
  );

  it('mounts the compact CombatLog when the header icon is clicked while the round plays out after defeat', () => {
    activeInitState = makeDefeatedState(true);
    const { container } = renderScreen();

    // The completion dialog has not taken over yet: the round queue is still draining.
    expect(container.querySelector('[data-testid="victory-dialog"]')).toBeNull();

    // Sanity: the log starts hidden.
    expect(container.querySelector('[role="log"]')).toBeNull();

    // The user (post-defeat, mid-round) clicks the Combat Log icon in the header.
    clickHeaderCombatLog(container);

    // The compact CombatLog renders a `role="log"` element. With the
    // pre-fix guard `!combatState.combatState`, it would not mount. With
    // the fix it does.
    expect(container.querySelector('[role="log"]')).not.toBeNull();
  });

  it('leaves the compact CombatLog closed once the victory/defeat dialog owns the screen', () => {
    activeInitState = makeDefeatedState(false);
    const { container } = renderScreen();

    // Round queue drained, so the completion dialog is up. It carries its own log.
    expect(container.querySelector('[data-testid="victory-dialog"]')).not.toBeNull();

    clickHeaderCombatLog(container);

    // The compact overlay must not paint over the completion dialog.
    expect(container.querySelector('[role="log"]')).toBeNull();
  });
});
