// @vitest-environment jsdom

import React from 'react';
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { computeBracketLayout } from './bracketLayout';
import { useBracketPlayback } from './useBracketPlayback';
import type { EnemyEntity } from '../../types/entity';

const mocks = vi.hoisted(() => ({
  dispatch: vi.fn(),
  playSfx: vi.fn(),
  simulateEnemyMatch: vi.fn(),
}));

vi.mock('react-redux', () => ({
  useDispatch: () => mocks.dispatch,
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => mocks.playSfx,
}));

vi.mock('../../combat/simulateEnemyMatch', () => ({
  simulateEnemyMatch: mocks.simulateEnemyMatch,
}));

describe('bracket cascade unmount', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mocks.dispatch.mockReset();
    mocks.playSfx.mockReset();
    mocks.simulateEnemyMatch.mockReset();
  });

  const makeFighter = (name: string): EnemyEntity =>
    ({ name, realm: 'qiCondensation', stats: { maxhp: 100 } }) as unknown as EnemyEntity;

  it('resolves every still-undecided match when the bracket unmounts mid cascade', async () => {
    mocks.simulateEnemyMatch.mockReturnValue({
      winner: 'a',
      hpA: 30,
      maxHpA: 100,
      hpB: 0,
      maxHpB: 100,
    });

    const round = {
      matches: [
        { isPlayer: true, firstKey: undefined, secondKey: 'Opponent A' },
        { isPlayer: false, firstKey: 'Fighter B', secondKey: 'Fighter C' },
        { isPlayer: false, firstKey: 'Fighter D', secondKey: 'Fighter E' },
      ],
    };
    const layout = computeBracketLayout([round.matches.length]);

    const Harness = () => {
      useBracketPlayback({
        layout,
        barLayout: null,
        allLiveRounds: [round],
        previousRounds: [round],
        currentCol: 0,
        awaitingPlayback: true,
        vp: { w: 1280, h: 720 },
        focusScale: 1,
        overviewScale: 1,
        setCamera: vi.fn(),
        onPlaybackActiveChange: vi.fn(),
        flags: {},
        entrants: [makeFighter('Opponent A'), makeFighter('Fighter B'), makeFighter('Fighter C'), makeFighter('Fighter D'), makeFighter('Fighter E')],
        fighterHealth: {},
        tournamentBuffs: {},
        pendingPlayerResult: {
          playerWon: true,
          playerHp: 50,
          playerMaxHp: 100,
          opponentHp: 0,
          opponentMaxHp: 100,
        },
        pendingPlayerCraft: undefined,
        config: undefined,
        seed: 1,
        totalRounds: 1,
      });
      return null;
    };

    const { unmount } = render(<Harness />);

    await act(async () => {
      vi.advanceTimersByTimeAsync(800);
    });

    const dispatchedBeforeUnmount = mocks.dispatch.mock.calls
      .map(([action]) => action)
      .filter((action) => action.type === 'tournament/resolveMatch').length;

    unmount();

    const resolveActions = mocks.dispatch.mock.calls
      .map(([action]) => action)
      .filter((action) => action.type === 'tournament/resolveMatch');

    const resolvedIndices = resolveActions
      .map((action) => (action as { payload: { matchIndex: number } }).payload.matchIndex)
      .sort((a, b) => a - b);

    expect(dispatchedBeforeUnmount).toBeLessThan(3);
    expect(resolvedIndices).toEqual([0, 1, 2]);
  });
});