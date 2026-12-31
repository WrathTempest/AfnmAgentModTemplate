// @vitest-environment jsdom

import React from 'react';
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { lingxiGianName } from '../../data/characters/lingxiGian/lingxiGianFlags';
import { shenHendaArenaIII } from '../../data/tournament/configs/shenHendaArenaIII';
import { computeBracketLayout } from './bracketLayout';
import { BracketPlayback, useBracketPlayback } from './useBracketPlayback';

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

describe('guaranteed tournament winner fallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mocks.dispatch.mockReset();
    mocks.playSfx.mockReset();
    mocks.simulateEnemyMatch.mockReset();
  });

  it.each([
    {
      name: 'keeps the simulated health when the champion wins on her own merits',
      result: { winner: 'a', hpA: 40, maxHpA: 100, hpB: 0, maxHpB: 100 },
      expectedHp: 40,
    },
    {
      name: 'rescues an upset as a one-health fallback',
      result: { winner: 'b', hpA: 0, maxHpA: 100, hpB: 60, maxHpB: 100 },
      expectedHp: 1,
    },
  ])('$name', async ({ result, expectedHp }) => {
    const [fighterTemplate, opponentTemplate] = shenHendaArenaIII.roster();
    const champion = { ...fighterTemplate, name: lingxiGianName };
    const opponent = { ...opponentTemplate, name: 'Opponent' };
    const finalRound = {
      matches: [
        {
          isPlayer: false,
          firstKey: champion.name,
          secondKey: opponent.name,
        },
      ],
    };
    const layout = computeBracketLayout([1]);
    let playback: BracketPlayback | undefined;

    mocks.simulateEnemyMatch.mockReturnValue(result);

    const Harness = () => {
      playback = useBracketPlayback({
        layout,
        barLayout: null,
        allLiveRounds: [finalRound],
        previousRounds: [finalRound],
        currentCol: 0,
        awaitingPlayback: true,
        vp: { w: 1280, h: 720 },
        focusScale: 1,
        overviewScale: 1,
        setCamera: vi.fn(),
        onPlaybackActiveChange: vi.fn(),
        flags: {},
        entrants: [champion, opponent],
        fighterHealth: {},
        tournamentBuffs: {},
        pendingPlayerResult: undefined,
        pendingPlayerCraft: undefined,
        config: shenHendaArenaIII,
        seed: 1,
        totalRounds: 1,
        guaranteedWinner: lingxiGianName,
      });
      return null;
    };

    render(<Harness />);
    act(() => playback?.finishToSteady());
    await act(async () => vi.runAllTimersAsync());

    const resolution = mocks.dispatch.mock.calls
      .map(([action]) => action)
      .find((action) => action.type === 'tournament/resolveMatch');

    expect(resolution?.payload.victor).toBe('first');
    expect(resolution?.payload.health.firstHp).toBe(expectedHp);
    expect(resolution?.payload.health.secondHp).toBe(0);
  });
});
