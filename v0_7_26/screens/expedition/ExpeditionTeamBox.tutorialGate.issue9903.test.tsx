// @vitest-environment jsdom
// Regression test for issue #9903: Tai Kong expedition Enter button stuck
// on "Disabled For Tutorial" because the gate reads a flag nothing sets.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { ExpeditionTeamBox } from './ExpeditionTeamBox';
import '../../mod/registerModComponents';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
}));

vi.mock('../../util/companionProgression', () => ({
  getPlayerCompanionProgression: () => ({ capacity: 0, current: 0 }),
}));

vi.mock('../../util/isCharacterInParty', () => ({
  getActivePartyMembers: () => [],
}));

vi.mock('./BuffAndRoleDisplay', () => ({
  BuffAndRoleDisplay: () => null,
}));

vi.mock('../../data/locations/locations', () => ({
  locationMap: {
    'Heavenly Sword Sect': {
      name: 'Heavenly Sword Sect',
      buildings: [
        {
          kind: 'expedition',
          name: 'Tai Kong',
          teamCount: 3,
          realm: 'pillarCreation',
        },
      ],
    },
  },
}));

const makeStore = (flags: Record<string, number>) => {
  const preloadedState = {
    gameData: { flags, mapExploration: {} },
    player: {
      player: {
        forename: 'Test',
        surname: 'Player',
        hp: 1000,
        maxHp: 1000,
        realm: 'pillarCreation',
        realmProgress: 'Late',
      },
    },
    inventory: { money: 1_000_000 },
    location: {
      current: 'Heavenly Sword Sect',
      locations: {},
    },
    calendar: { year: 1100, month: 11, day: 13 },
    gameEvent: { gameEvent: undefined },
    characters: {
      characters: {},
      parties: {},
      relationships: {},
    },
    breakthrough: {},
  } as unknown as RootState;

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const renderBox = (flags: Record<string, number>) => {
  const store = makeStore(flags);
  const setExpeditionTeam = vi.fn();
  return {
    store,
    setExpeditionTeam,
    ...render(
      <Provider store={store}>
        <PlayerEntitiesProvider>
          <ExpeditionTeamBox
            setExpeditionTeam={setExpeditionTeam}
            expeditionName="Tai Kong"
            rngKey={1}
            index={0}
          />
        </PlayerEntitiesProvider>
      </Provider>,
    ),
  };
};

const findEnterButton = (container: HTMLElement): HTMLButtonElement | null => {
  const candidates = container.querySelectorAll<HTMLButtonElement>('button');
  for (const candidate of candidates) {
    const label = candidate.textContent ?? '';
    if (
      label === 'Disabled For Tutorial' ||
      label === 'Injured' ||
      label === 'Insufficient Spirit Stones' ||
      label === 'Confirm'
    ) {
      return candidate;
    }
  }
  return null;
};

afterEach(cleanup);

describe('ExpeditionTeamBox tutorial gate (issue #9903)', () => {
  it('enables the Enter button once the expedition team tutorial flag has been recorded', () => {
    const { container, getByText } = renderBox({ expeditionTeamTutorial: 1 });

    act(() => {
      getByText('Join Group').click();
    });

    const enterButton = findEnterButton(container);
    expect(enterButton, 'expected the Enter confirmation button to render').not.toBeNull();
    expect(enterButton!.disabled).toBe(false);
    expect(enterButton!.textContent).toBe('Confirm');
  });
});
