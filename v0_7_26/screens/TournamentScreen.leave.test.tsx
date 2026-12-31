// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { TournamentSliceState } from '../types/reduxState';
import { TournamentScreen } from './TournamentScreen';

const mocks = vi.hoisted(() => {
  const tournament: TournamentSliceState = {};
  return {
    dispatch: vi.fn(),
    complete: vi.fn((result: string, options: { placement: number }) => ({
      type: 'complete',
      result,
      options,
    })),
    skip: vi.fn(),
    playback: false,
    tournament,
  };
});

vi.mock('react-redux', () => ({
  useDispatch: () => mocks.dispatch,
  useSelector: (select: (state: object) => unknown) =>
    select({
      tournament: mocks.tournament,
      location: { current: 'arena' },
      player: { player: { realm: 'mundane', forename: 'Test', surname: 'Player' } },
      breakthrough: {},
      characters: {},
      gameEvent: {},
    }),
}));
vi.mock('../data/locations/locations', () => ({ locationMap: { arena: {} } }));
vi.mock('../components/hooks/useGameFlags', () => ({ useGameFlags: () => ({ flags: {} }) }));
vi.mock('../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: vi.fn() }));
vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
vi.mock('../util/translation', () => ({ t: (text: string) => text, tr: (text: string) => text }));
vi.mock('../store/slices/event/eventSlice', () => ({ completeTournament: mocks.complete }));
vi.mock('../store/slices/tournamentSlice', () => ({
  cleanupTournament: () => ({ type: 'cleanup' }),
  watchNextRound: () => ({ type: 'watch' }),
  markPrizesShown: vi.fn(),
  randomizePendingThirdPlace: vi.fn(),
  beginCraftChallenge: vi.fn(),
  markCraftRoundResolved: vi.fn(),
}));
vi.mock('../store/slices/combatSlice', () => ({ initCombat: vi.fn() }));
vi.mock('../store/slices/crafting/craftingSlice', () => ({ initCrafting: vi.fn() }));
vi.mock('../util/createEnemyCombatEntity', () => ({ createEnemyCombatEntity: vi.fn() }));
vi.mock('../util/createPlayerCombatEntity', () => ({ createPlayerCombatEntity: vi.fn() }));
vi.mock('../util/createPlayerCraftingEntity', () => ({ createPlayerCraftingEntity: vi.fn() }));
vi.mock('../data/tournament/tournamentEntrants', () => ({ entrant: vi.fn() }));
vi.mock('../data/tournament/tournamentCraftRecipe', () => ({
  buildTournamentCraftRecipe: vi.fn(),
}));
vi.mock('./tournament/useTournament', () => ({
  useTournamentConfig: () => ({ rosterOnly: true, realm: 'mundane' }),
  useTournamentEntrants: () => [],
}));
vi.mock('../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    onClick,
    disabled,
  }: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
  }) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));
vi.mock('./tournament/TournamentFightBar', () => ({
  TournamentFightBar: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('./tournament/TournamentBracket', () => ({
  TournamentBracket: ({
    onPlaybackActiveChange,
    onSkipChange,
  }: {
    onPlaybackActiveChange: (active: boolean) => void;
    onSkipChange: (skip: (() => void) | null) => void;
  }) => {
    React.useEffect(() => {
      onPlaybackActiveChange(mocks.playback);
      onSkipChange(mocks.playback ? mocks.skip : null);
    }, [onPlaybackActiveChange, onSkipChange, mocks.playback]);
    return <div data-testid="bracket" />;
  },
}));
vi.mock('./tournament/TournamentBoostRow', () => ({ TournamentBoostRow: () => null }));
vi.mock('./tournament/TournamentRank', () => ({ TournamentRank: () => null }));
vi.mock('./tournament/TournamentCurrentRewards', () => ({ TournamentCurrentRewards: () => null }));
vi.mock('./tournament/TournamentRewardsDialog', () => ({ TournamentRewardsDialog: () => null }));
vi.mock('./tournament/TournamentCraftChallengeDialog', () => ({
  TournamentCraftChallengeDialog: () => null,
}));

const lostSemifinal: TournamentSliceState = {
  tournamentId: 'ordinary',
  prizesShown: true,
  previousRounds: [
    {
      matches: [
        { isPlayer: true, secondKey: 'a', victor: 'second' },
        { isPlayer: false, firstKey: 'b', secondKey: 'c', victor: 'first' },
      ],
    },
  ],
  currentRound: { matches: [{ isPlayer: false, firstKey: 'a', secondKey: 'b' }] },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.playback = false;
  mocks.tournament = structuredClone(lostSemifinal);
});
afterEach(cleanup);

describe('leaving a tournament after elimination', () => {
  it('leaves a roster tournament immediately with the earned placement', () => {
    render(<TournamentScreen />);
    expect(screen.queryByRole('button', { name: /watch|skip/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(mocks.complete).toHaveBeenCalledWith('defeat', { placement: 3 });
    expect(mocks.dispatch).toHaveBeenCalledWith({ type: 'cleanup' });
    expect(mocks.dispatch).not.toHaveBeenCalledWith({ type: 'watch' });
  });

  it('completes promotion standings invisibly and exits without a second click', () => {
    mocks.tournament.tournamentId = 'nine-mountain-outer-promotion';
    const view = render(<TournamentScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(mocks.dispatch).toHaveBeenCalledWith({ type: 'watch' });
    expect(mocks.complete).not.toHaveBeenCalled();
    expect(getComputedStyle(screen.getByTestId('bracket')).visibility).toBe('hidden');

    mocks.playback = true;
    view.rerender(<TournamentScreen />);
    expect(mocks.skip).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();

    const finalRound: NonNullable<TournamentSliceState['currentRound']> = {
      matches: [
        {
          isPlayer: false,
          firstKey: 'a',
          secondKey: 'b',
          victor: 'first',
        },
      ],
    };
    mocks.tournament = {
      ...mocks.tournament,
      currentRound: undefined,
      previousRounds: [...(mocks.tournament.previousRounds ?? []), finalRound],
      awaitingPlayback: false,
    };
    mocks.playback = false;
    view.rerender(<TournamentScreen />);
    expect(mocks.complete).toHaveBeenCalledExactlyOnceWith('defeat', { placement: 4 });
    expect(mocks.dispatch).toHaveBeenCalledWith({ type: 'cleanup' });
  });
});
