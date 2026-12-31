// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { cleanupCombat, initCombat } from '../../store/slices/combatSlice';
import { battleArenas } from '../../battle/arenas';
import {
  CombatContext,
  type CombatContextProps,
} from '../../components/contexts/combat/combatContext';
import type { CombatEntity } from '../../types/entity';
import type { EntityRoundState } from '../../types/combat';
import type { SectDisciple } from '../../types/sect';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import { makeGuidanceCombat, prepareDiscipleGuidance } from '../discipleGuidance/guidanceData';
import { CombatScreen } from './CombatScreen';
import { CombatReplay } from '../../combat/combatReplay';
import { getCurrentCombatState, setCombatState } from '../../mod/combatStateRegistry';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { GameSettingsProvider } from '../../components/contexts/gameSettings/GameSettingsProvider';
import { setStickyValue } from '../../util/stickyState';

vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children, onClick, disabled }: React.ComponentProps<'button'>) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));
vi.mock('../../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../../components/hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => {} }));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('./CombatEntityReadout', () => ({
  MemoCombatEntityReadout: ({
    entity,
    entityRound,
  }: {
    entity: CombatEntity;
    entityRound?: EntityRoundState;
  }) => <span data-used-techniques={entityRound?.used.length}>{entity.stats.hp}</span>,
}));
vi.mock('./CombatNameplate', () => ({ MemoCombatNameplate: () => null }));
vi.mock('./CombatArena', () => ({
  CombatArena: ({
    player,
    terrain,
    replayPlayback,
  }: React.ComponentProps<typeof import('./CombatArena').CombatArena>) => (
    <img
      data-testid="isometric-combat"
      data-terrain={terrain}
      onClick={() => replayPlayback?.onBusyChange(true)}
      alt={player.entityType}
      src={player.image}
    />
  ),
}));
vi.mock('./CombatEntityComponent', () => ({
  MemoCombatEntityComponent: ({ entity }: { entity: CombatEntity }) => (
    <img data-testid="classic-combat" alt={entity.entityType} src={entity.image} />
  ),
}));
vi.mock('./StanceSelectDialog', () => ({ StanceSelectDialog: () => null }));
vi.mock('./UseItemDialog', () => ({ UseItemDialog: () => null }));
vi.mock('./useCombatEntry', () => ({
  useCombatEntry: () => {},
  uiEntryMotion: () => ({ initial: {}, animate: {}, transition: {} }),
}));

const disciple: SectDisciple = {
  memberType: 'generated',
  id: 'guidance-combat-test',
  forename: 'Test',
  surname: 'Disciple',
  sex: 'female',
  visualId: 'femaleI',
  rank: 'outerDisciple',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  ageMonths: 240,
  aptitude: 0.5,
  coreCompressions: 0,
  monthsAtProgress: 0,
  monthsRequiredForProgress: 12,
  school: 'fist',
  inductedAt: { year: 1, month: 1, day: 1 },
  rankedAt: { year: 1, month: 1, day: 1 },
};
const manualContext: CombatContextProps = {
  speed: 'Manual',
  previousSpeed: 'Normal',
  speedMult: 1,
  setSpeed: () => {},
  openBuffPanelKeys: [],
  buffPanelPositions: {},
  toggleBuffPanel: () => {},
  closeBuffPanel: () => {},
  moveBuffPanel: () => {},
  bringBuffPanelToFront: () => {},
};

const CombatViewControl = () => {
  const settings = React.useContext(GameSettings);
  return (
    <button onClick={() => settings.setDisableIsometricCombat?.(!settings.disableIsometricCombat)}>
      Toggle combat view
    </button>
  );
};

const renderTrial = (
  legacySavedImages = false,
  background?: string,
  speed: CombatContextProps['speed'] = 'Manual',
) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
  const puppet = beastPuppetTypes.find((entry) => entry.baseRealm === disciple.realm);
  if (!puppet) throw new Error('Missing trial puppet');
  const guidanceCombat = makeGuidanceCombat(
    disciple,
    prepareDiscipleGuidance(disciple),
    puppet,
    1,
    {},
  );
  const player = guidanceCombat.player;
  const playerState = guidanceCombat.playerState;
  if (!player || !playerState) throw new Error('Missing guidance combat entities');
  const savedCombat = legacySavedImages
    ? {
        ...guidanceCombat,
        player: {
          ...player,
          customImages: {
            idle: 'nineMountainSectCultivatorFIII.webp',
            hit: 'nineMountainSectCultivatorFIII-hit.webp',
            aggressive: 'nineMountainSectCultivatorFIII-aggressive.webp',
            offensive: 'nineMountainSectCultivatorFIII-aggressive.webp',
          },
        },
        playerState: {
          ...playerState,
          image: 'customimg://nineMountainSectCultivatorFIII.webp',
        },
      }
    : guidanceCombat;
  store.dispatch(
    initCombat({
      ...savedCombat,
      background: background ?? savedCombat.background,
      pendingGuidanceTrial: { questName: 'guidance-test' },
    }),
  );
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <CombatContext.Provider value={{ ...manualContext, speed }}>
          <GameSettingsProvider>
            <CombatViewControl />
            <CombatScreen />
          </GameSettingsProvider>
        </CombatContext.Provider>
      </PlayerEntitiesProvider>
    </Provider>,
  );
  return store;
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  setStickyValue('DisableIsometricCombat', false);
  setStickyValue('DisableCombatRecording', false);
});

describe('disciple trial combat controls', () => {
  it('omits log and replay controls when the fight starts with recording disabled', () => {
    setStickyValue('DisableCombatRecording', true);
    renderTrial();
    const state = getCurrentCombatState();
    if (!state) throw new Error('Expected a live trial');
    expect(screen.queryByTestId('ListIcon')).toBeNull();
    act(() => setCombatState({ ...state, combatState: 'victory' }));
    expect(screen.getByRole('button', { name: 'Hide dialog' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Watch Replay' })).toBeNull();
    expect(screen.queryByTestId('ListIcon')).toBeNull();
  });

  it('opens a death replay with one frame read and jumps to the fatal hit after a revival', () => {
    renderTrial();
    const state = getCurrentCombatState();
    const player = state?.playerState;
    if (!state || !player) throw new Error('Expected a live trial');
    const dead = { ...player, stats: { ...player.stats, hp: 0 } };
    act(() => {
      setCombatState({ ...state, playerState: dead });
      setCombatState({ ...state, playerState: player });
      setCombatState({ ...state, playerState: dead });
      setCombatState({ ...state, playerState: dead, combatState: 'defeat', defeatReason: 'death' });
    });
    const frames = vi.spyOn(CombatReplay.prototype, 'getFrame');
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Watch Replay' }), { detail: 1 });
      expect(frames).toHaveBeenCalledTimes(1);
      const timeline = screen.getByRole<HTMLInputElement>('slider', { name: 'Combat replay timeline' });
      fireEvent.click(screen.getByRole('button', { name: 'Jump to death' }), { detail: 1 });
      expect(timeline.valueAsNumber).toBe(Number(timeline.max) - 1);
    } finally {
      frames.mockRestore();
    }
  });

  it.each<{ speed: CombatContextProps['speed']; classic: boolean }>([
    { speed: 'Instant', classic: true },
    { speed: 'Instant (Animated)', classic: true },
    { speed: 'Instant', classic: false },
    { speed: 'Normal', classic: false },
    { speed: 'Manual', classic: false },
  ])(
    'replays the completed $speed fight from its results (classic=$classic)',
    ({ speed, classic }) => {
      vi.useFakeTimers();
      setStickyValue('DisableIsometricCombat', classic);
      const store = renderTrial(false, undefined, speed);
      const header = document.getElementById('topBar');
      if (!header) throw new Error('Expected combat header');
      const round = within(header).getByText('Round').nextElementSibling;
      const health = () =>
        ['topBarPlayerInfo', 'topBarEnemyInfo'].map(
          (id) => document.getElementById(id)?.textContent,
        );
      const actions = within(header).getAllByRole('button');
      const [settingsButton, speedButton, statsButton, logButton] = actions;
      expect(within(settingsButton).getByTestId('SettingsIcon')).toBeTruthy();
      expect(within(statsButton).getByTestId('AccountCircleIcon')).toBeTruthy();
      expect(within(logButton).getByTestId('ListIcon')).toBeTruthy();
      const fighters = () => screen.getAllByTestId(classic ? 'classic-combat' : 'isometric-combat');
      const mounted = fighters();
      const click = (element: Element) => fireEvent.click(element, { detail: 1 });
      for (const roundNumber of [1, 2]) {
        click(screen.getByAltText('Use Current Stance'));
        if (speed === 'Manual') click(screen.getByRole('button', { name: 'Round End' }));
        for (let step = 0; Number(round?.textContent) === roundNumber && step < 50; step++) {
          if (speed === 'Manual') click(screen.getByRole('button', { name: 'Advance Round' }));
          else act(() => vi.advanceTimersByTime(1000));
        }
        expect(Number(round?.textContent)).toBe(roundNumber + 1);
      }
      click(screen.getByAltText('Flee'));
      click(
        within(screen.getByRole('dialog', { name: 'Flee' })).getByRole('button', { name: 'Flee' }),
      );
      const finished = store.getState();
      const finalRound = round?.textContent;
      const finalHealth = health();
      expect(Number(finalRound)).toBeGreaterThan(1);

      click(screen.getByRole('button', { name: 'Watch Replay' }));
      expect(screen.queryByAltText('Use Current Stance')).toBeNull();
      const timeline = screen.getByRole<HTMLInputElement>('slider', {
        name: 'Combat replay timeline',
      });
      expect(Number(timeline.max)).toBeGreaterThan(3);
      const replayControls = screen.getByRole('group', { name: 'Replay controls' });
      expect(replayControls.querySelectorAll('.MuiSlider-mark')).toHaveLength(2);
      const roundOneStart = timeline.value;
      act(() => vi.advanceTimersByTime(3000));
      expect(timeline.value).toBe(roundOneStart);
      expect(round?.textContent).toBe('1');
      expect(within(speedButton).getByTestId('PauseIcon')).toBeTruthy();
      const openingHealth = health();
      expect(screen.queryByRole('button', { name: 'Round End' })).toBeNull();
      expect(header.querySelectorAll('[data-used-techniques="0"]')).toHaveLength(2);
      expect(document.getElementById('topBar')).toBe(header);
      within(header)
        .getAllByRole('button')
        .forEach((button, index) => expect(button).toBe(actions[index]));
      fighters().forEach((fighter, index) => expect(fighter).toBe(mounted[index]));

      // Use the real header menu and log on the same battlefield as live combat.
      click(speedButton);
      click(screen.getByRole('menuitem', { name: 'Fast' }));
      act(() => vi.advanceTimersByTime(1500));
      expect(timeline.value).toBe(roundOneStart);
      click(screen.getByRole('button', { name: 'Play' }));
      act(() => vi.advanceTimersByTime(1500));
      expect(Number(timeline.value)).toBeGreaterThan(Number(roundOneStart));
      click(speedButton);
      click(screen.getByRole('menuitem', { name: 'Manual' }));
      const pausedAt = timeline.value;
      act(() => vi.advanceTimersByTime(1500));
      expect(timeline.value).toBe(pausedAt);
      click(logButton);
      expect(screen.getByRole('log', { name: 'Combat Log' })).toBeTruthy();
      click(logButton);

      fireEvent.change(timeline, { target: { value: timeline.max } });
      expect(round?.textContent).toBe('2');
      expect(health()).toEqual(finalHealth);
      fireEvent.change(timeline, { target: { value: roundOneStart } });
      act(() => vi.advanceTimersByTime(1500));
      expect(timeline.value).toBe(roundOneStart);
      expect(round?.textContent).toBe('1');
      expect(health()).toEqual(openingHealth);
      const frames = vi.spyOn(CombatReplay.prototype, 'getFrame');
      try {
        click(screen.getByRole('button', { name: 'Next action' }));
        const indices = frames.mock.calls.map(([index]) => index);
        expect(indices).toHaveLength(2);
        expect(indices[1]).toBe(indices[0] + 1);
      } finally {
        frames.mockRestore();
      }
      act(() => vi.advanceTimersByTime(1500));
      expect(Number(timeline.value)).toBe(Number(roundOneStart) + 1);
      expect(header.querySelector('[data-used-techniques="1"]')).toBeTruthy();
      click(screen.getByRole('button', { name: 'Play' }));
      click(screen.getByRole('button', { name: 'Go to round 2' }));
      const roundTwoStart = timeline.value;
      expect(Number(roundTwoStart)).toBeGreaterThan(1);
      expect(round?.textContent).toBe('2');
      act(() => vi.advanceTimersByTime(1500));
      expect(timeline.value).toBe(roundTwoStart);
      click(screen.getByRole('button', { name: 'Previous action' }));
      expect(round?.textContent).toBe('1');
      expect(replayControls.querySelector('[aria-haspopup=menu]')).toBeNull();
      click(replayControls.querySelectorAll('.MuiSlider-mark')[1]);
      act(() => vi.advanceTimersByTime(1500));
      expect(timeline.value).toBe(roundTwoStart);
      fighters().forEach((fighter, index) => expect(fighter).toBe(mounted[index]));
      click(screen.getByRole('button', { name: 'Play' }));
      if (!classic) {
        click(mounted[0]);
        act(() => vi.advanceTimersByTime(1500));
        expect(timeline.value).toBe(roundTwoStart);
        click(screen.getByRole('button', { name: 'Toggle combat view' }));
        act(() => vi.advanceTimersByTime(1500));
        expect(screen.getByRole<HTMLInputElement>('slider').valueAsNumber).toBeGreaterThan(
          Number(roundTwoStart),
        );
      }
      click(screen.getByRole('button', { name: 'Back to results' }));
      expect(round?.textContent).toBe(finalRound);
      expect(screen.getByRole('button', { name: 'Watch Replay' })).toBeTruthy();
      expect(store.getState()).toBe(finished);

      click(screen.getByRole('button', { name: 'Watch Replay' }));
      act(() => vi.advanceTimersByTime(3000));
      expect(screen.getByRole<HTMLInputElement>('slider').value).toBe(roundOneStart);
      click(screen.getByRole('button', { name: 'Back to results' }));
      click(screen.getByRole('button', { name: 'Return' }));
      expect(store.getState().combat.pendingGuidanceTrial?.won).toBe(false);
      expect(store.getState().combat.playerState).toBeUndefined();
    },
  );

  it('keeps the encounter terrain visible through combat cleanup', () => {
    const store = renderTrial(false, battleArenas.snowfield.image);
    const arena = () => screen.getByTestId('isometric-combat').getAttribute('data-terrain');
    expect(arena()).toBe('snowfield');
    act(() => {
      store.dispatch(cleanupCombat());
    });
    expect(arena()).toBe('snowfield');
  });

  it('defaults to isometric combat and switches views without restarting the round', () => {
    setStickyValue('IsometricCombat', false);
    renderTrial();
    expect(screen.getByTestId('isometric-combat')).toBeTruthy();
    expect(screen.queryByTestId('classic-combat')).toBeNull();
    fireEvent.click(screen.getByAltText('Use Current Stance'), { detail: 1 });
    expect(screen.getByRole('button', { name: 'Advance Round' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle combat view' }));
    expect(screen.getAllByTestId('classic-combat')).toHaveLength(2);
    expect(screen.queryByTestId('isometric-combat')).toBeNull();
    expect(screen.getByRole('button', { name: 'Advance Round' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle combat view' }));
    expect(screen.getByTestId('isometric-combat')).toBeTruthy();
    expect(screen.queryByTestId('classic-combat')).toBeNull();
    expect(screen.getByRole('button', { name: 'Advance Round' })).toBeTruthy();
  });

  it('shows the action bar and disciple image without starting a round automatically', () => {
    vi.useFakeTimers();
    renderTrial();
    const useStance = screen.getByAltText('Use Current Stance');
    expect(window.getComputedStyle(useStance).visibility).toBe('visible');
    expect(screen.getByAltText('Player').getAttribute('src')).toBe(
      sectDiscipleVisuals[disciple.visualId].image,
    );
    expect(screen.queryByRole('button', { name: 'Advance Round' })).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('button', { name: 'Advance Round' })).toBeNull();
    expect(window.getComputedStyle(useStance).visibility).toBe('visible');
  });

  it('lets the player start a round and respects Manual combat speed', () => {
    vi.useFakeTimers();
    renderTrial();
    fireEvent.click(screen.getByAltText('Use Current Stance'), { detail: 1 });
    expect(screen.getByRole('button', { name: 'Advance Round' })).toBeTruthy();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('button', { name: 'Advance Round' })).toBeTruthy();
  });

  it('repairs bundled image URLs in a saved guidance trial', () => {
    renderTrial(true);
    expect(screen.getByAltText('Player').getAttribute('src')).toBe(
      sectDiscipleVisuals.femaleIII.image,
    );
  });
});
