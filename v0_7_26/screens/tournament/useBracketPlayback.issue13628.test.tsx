// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { computeBracketLayout } from './bracketLayout';
import { useBracketPlayback } from './useBracketPlayback';
import type { TournamentRound } from '../../types/tournament';
import { resolveMatch } from '../../store/slices/tournamentSlice';

const mocks = vi.hoisted(() => ({ dispatch: vi.fn(), playSfx: vi.fn(), simulate: vi.fn() }));
vi.mock('react-redux', () => ({ useDispatch: () => mocks.dispatch }));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => mocks.playSfx }));
vi.mock('../../combat/simulateEnemyMatch', () => ({ simulateEnemyMatch: mocks.simulate }));

afterEach(() => vi.useRealTimers());

it('resumes a saved partial round after Skip without changing committed results', async () => {
  vi.useFakeTimers();
  const round: TournamentRound = {
    matches: [
      { isPlayer: true, secondKey: 'opponent', victor: 'second' },
      { isPlayer: false, firstKey: 'bye-winner' },
    ],
  };
  const onPlaybackActiveChange = vi.fn();
  const { result, unmount } = renderHook(() =>
    useBracketPlayback({
      layout: computeBracketLayout([2, 1]),
      barLayout: null,
      allLiveRounds: [round],
      previousRounds: [round],
      currentCol: 1,
      awaitingPlayback: false,
      vp: { w: 1280, h: 720 },
      focusScale: 1,
      overviewScale: 1,
      setCamera: vi.fn(),
      onPlaybackActiveChange,
      flags: {},
      entrants: [],
      fighterHealth: {
        player: { hp: 0, maxHp: 100 },
        opponent: { hp: 35, maxHp: 100 },
      },
      tournamentBuffs: {},
      pendingPlayerResult: undefined,
      pendingPlayerCraft: undefined,
      config: undefined,
      seed: 1,
      totalRounds: 2,
    }),
  );

  act(() => result.current.finishToSteady());
  await act(async () => vi.runAllTimersAsync());

  expect(mocks.dispatch).toHaveBeenCalledWith(
    resolveMatch({
      matchIndex: 0,
      victor: 'second',
      firstKey: 'player',
      secondKey: 'opponent',
      craft: undefined,
      health: { firstHp: 0, firstMaxHp: 100, secondHp: 35, secondMaxHp: 100 },
    }),
  );
  expect(mocks.dispatch).toHaveBeenCalledWith(
    resolveMatch({ matchIndex: 1, victor: 'first', firstKey: 'bye-winner', secondKey: '' }),
  );
  expect(result.current.resolvingRound).toBeNull();
  expect(onPlaybackActiveChange).toHaveBeenLastCalledWith(false);
  expect(mocks.simulate).not.toHaveBeenCalled();
  unmount();
});
