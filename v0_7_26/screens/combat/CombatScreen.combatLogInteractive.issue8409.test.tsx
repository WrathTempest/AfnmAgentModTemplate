// @vitest-environment jsdom
/**
 * Regression test for issue #8409:
 *   "Patreon - Can no longer select open advanced combat log in all combat"
 *
 * The compact CombatLog is rendered (in `CombatScreen`) inside a wrapper whose
 * `sx` is `position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none'`.
 * The wrapper itself needs `pointerEvents: 'none'` so the empty corners of the
 * arena around the log do not block clicks on the combat controls beneath.
 * But the CombatLog root Box MUST set `pointerEvents: 'auto'`, otherwise the
 * `none` cascades down and the log is painted on top of the screen yet
 * unreachable to the mouse. The player cannot click the Jump-to menu, the
 * Switch-to-Advanced-Log button, the Expand/Collapse-All buttons, or any
 * individual round row to inspect it.
 *
 * The bug is visible in all combat, but the user noticed it in a tournament
 * because the tournament announcer's speech bubble (z=5) sits behind the log
 * overlay (z=200) and the wrapper fix was added for the tournament case.
 * The fix should have re-enabled pointer events on the log itself.
 *
 * This test exercises the production code path. `initCombat` is mocked to
 * hand back a controlled `CurrentCombatState` (non-defeated, so the log can
 * be opened), the tournament slice is forced active via `initTournament`,
 * the L keybinding is stubbed via the keybinding registry, and the heavy
 * visual sub-components are stubbed to plain fragments so jsdom's layout-
 * free rendering does not interfere with the assertion.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { initTournament } from '../../store/slices/tournamentSlice';
import { CombatScreen } from './CombatScreen';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { TooltipSystemContext } from '../../components/tooltip/TooltipSystemContext';
import { KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import { KeybindingContext } from '../../components/hooks/keybinding/KeybindingContext';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { AnimationQueueContext } from './useAnimationQueue';
import type { CombatEntity, PlayerEntity } from '../../types/entity';
import type { CurrentCombatState, CombatLogEntry, RoundState } from '../../types/combat';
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

const makeEntity = (entityType: 'Player' | 'Enemy'): CombatEntity =>
  ({
    entityType,
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: {
      ...Object.fromEntries(combatStatistics.map((s) => [s, 0])),
      hp: 100,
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

const makeActiveState = (): CurrentCombatState =>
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
    combatState: 'fighting',
    // `roundState` is required for the compact CombatLog to mount: the
    // completion-dialog gate is `combatState.combatState &&
    // !combatState.roundState?.roundQueue.length`, so the roundQueue has to
    // exist (and be non-empty) for the log to be reachable during a normal
    // round. Empty/undefined roundState during 'fighting' would hide the log
    // and we would not be testing anything.
    roundState: {
      player: {},
      enemy: {},
      playerArtefacts: [],
      enemyArtefacts: [],
      playerParty: [],
      enemyParty: [],
      roundQueue: [{ kind: 'end' }],
      delay: 0,
    } as unknown as RoundState,
    combatLog: [
      {
        path: 'test',
        entity: 'Player',
        message: 'A blow lands.',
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

let activeInitState: CurrentCombatState = makeActiveState();

vi.mock('../../combat/combatActions', async () => {
  const actual = await vi.importActual<typeof import('../../combat/combatActions')>(
    '../../combat/combatActions',
  );
  return {
    ...actual,
    initCombat: () => activeInitState,
  };
});

// Heavy visual sub-components, stubbed to plain markers.
vi.mock('./CombatArena', () => ({
  CombatArena: () => null,
}));
vi.mock('./CombatEntityComponent', () => ({
  MemoCombatEntityComponent: () => <div data-testid="classic-combat-entity" />,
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

vi.mock('./VictoryDialog', () => ({
  VictoryDialog: () => createElement('div', { 'data-testid': 'victory-dialog' }),
}));

vi.mock('./CombatCompleteStatsDialog', () => ({
  CombatCompleteStatsDialog: () => null,
}));

// Mark the tournament overlays so we can prove they were mounted. The bug
// only surfaces when both are present (per the real-world report) but the
// wrapper cascade is the same regardless. The test asserts on the
// CombatLog's pointer-events, not on their presence, so stubbing them is
// fine.
vi.mock('../tournament/TournamentCrowd', () => ({
  TournamentCrowd: () => createElement('div', { 'data-testid': 'tournament-crowd' }),
}));

vi.mock('../tournament/TournamentAnnouncer', () => ({
  TournamentAnnouncer: () => createElement('div', { 'data-testid': 'tournament-announcer' }),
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

const buildTree = (store: ReturnType<typeof configureStore>) => {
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

  const gameSettings = {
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
    confirmUnlockDelayMs: 500,
    setConfirmUnlockDelayMs: noop,
  } as unknown as React.ContextType<typeof GameSettings>;

  const combatContext = {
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
  } as unknown as React.ContextType<typeof CombatContext>;

  const uiVisibility = { hideUI: false, setHideUI: noop, toggleHideUI: noop } as unknown as React.ContextType<
    typeof UIVisibilityContext
  >;

  const volumeManager = {
    volume: 1,
    muted: false,
    muteItemSounds: false,
    setVolume: noop,
    setMuted: noop,
    setMuteItemSounds: noop,
    playSfx: () => {},
    playAmbience: () => {},
    stopAmbience: noop,
  } as unknown as React.ContextType<typeof VolumeManagerContext>;

  const animationQueue = {
    addAnimation: noop,
    subscribe: () => noop,
    getSnapshot: () => [],
  } as unknown as React.ContextType<typeof AnimationQueueContext>;

  return createElement(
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
            { value: combatContext },
            createElement(
              UIVisibilityContext.Provider,
              { value: uiVisibility },
              createElement(
                GameSettings.Provider,
                { value: gameSettings },
                createElement(
                  VolumeManagerContext.Provider,
                  { value: volumeManager },
                  createElement(
                    AnimationQueueContext.Provider,
                    { value: animationQueue },
                    createElement(CombatScreen),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    )),
  );
};

const renderScreen = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  // Flip the tournament slice on so CombatScreen mounts the crowd/announcer
  // overlays. The original bug report fired inside a tournament, but the
  // root cause (wrapper `pointerEvents: 'none'` cascading to the CombatLog)
  // is independent of that. The test still covers the tournament case.
  store.dispatch(initTournament({ tournamentId: 'test-tournament', seed: 1 }));

  return render(buildTree(store));
};

const renderScreenNoTournament = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

  return render(buildTree(store));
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

const findCombatLogRoot = (container: HTMLElement): HTMLElement => {
  const log = container.querySelector('[role="log"]');
  if (!log) throw new Error('CombatLog ([role="log"]) not found');
  return log as HTMLElement;
};

describe('CombatScreen combat log interactivity (issue #8409)', () => {
  it('reports pointer-events: auto on the CombatLog root so it is clickable in a tournament', () => {
    activeInitState = makeActiveState();
    const { container } = renderScreen();

    // Sanity: tournament overlays are mounted.
    expect(container.querySelector('[data-testid="tournament-crowd"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="tournament-announcer"]')).not.toBeNull();

    // Open the compact CombatLog overlay.
    clickHeaderCombatLog(container);
    const logRoot = findCombatLogRoot(container);

    // The wrapper around the CombatLog keeps `pointerEvents: 'none'` so the
    // empty corners of the arena do not block combat controls. The CombatLog
    // itself MUST opt back into pointer events with `pointerEvents: 'auto'`,
    // otherwise the `none` cascades down and the log is visible but
    // unreachable. Pre-fix the computed value is `none`; post-fix it is
    // `auto`.
    expect(window.getComputedStyle(logRoot).pointerEvents).toBe('auto');
  });

  it('reports pointer-events: auto on the CombatLog root even when no tournament is active', () => {
    activeInitState = makeActiveState();
    const { container } = renderScreenNoTournament();

    // No tournament active.
    expect(container.querySelector('[data-testid="tournament-crowd"]')).toBeNull();
    expect(container.querySelector('[data-testid="tournament-announcer"]')).toBeNull();

    clickHeaderCombatLog(container);
    const logRoot = findCombatLogRoot(container);

    // Same expectation: the issue title says "in all combat", not just
    // tournaments, so the wrapper fix must keep the log interactive
    // regardless of whether the tournament overlays are mounted.
    expect(window.getComputedStyle(logRoot).pointerEvents).toBe('auto');
  });
});
