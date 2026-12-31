// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { ScreenType } from '../../types/GameScreen';
import { addMetric, maxMetric, recordPuzzleTime, startMetricClock } from '../../util/playerMetrics';
import { usePlayerMetricTime } from './usePlayerMetricTime';

const state = {
  newGame: { realmJourney: { characterKey: 'player' } },
  player: { player: { affinities: { blood: 10 }, stances: [] } },
  combat: { pendingGuidanceTrial: false },
  gameEvent: { flags: { chasmLoops: 5 } },
  formationPuzzle: { active: { flagPrefix: 'ward' } },
  crafting: { inCraftingRoom: false },
  house: { inHouse: true },
};

vi.mock('react-redux', () => ({
  useSelector: (select: (value: typeof state) => unknown) => select(state),
}));
vi.mock('../../screens/combat/useCombatCommentary', () => ({ dominantSchool: () => 'none' }));
vi.mock('../../data/techniques/techniques', () => ({ techniqueMap: {} }));
vi.mock('../../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  recordPuzzleTime: vi.fn(),
  recordPlayedDay: vi.fn(),
  startMetricClock: vi.fn(),
}));

it('includes chasm battles and disciple puppet trials, and assigns each screen sample to its local month', () => {
  const at = new Date(2026, 11, 31, 22).getTime();
  vi.mocked(startMetricClock).mockImplementation((record) => () => record(1500, at));
  const { rerender, unmount } = renderHook((screen: ScreenType) => usePlayerMetricTime(screen), {
    initialProps: 'event',
  });
  rerender('combat');
  state.combat.pendingGuidanceTrial = true;
  state.gameEvent.flags.chasmLoops = 0;
  rerender('combat');
  rerender('formationPuzzle');
  unmount();
  expect(vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'shugouChasmMs')).toHaveLength(
    2,
  );
  expect(addMetric).toHaveBeenCalledWith('puppetCombatMs', 1500, at);
  expect(recordPuzzleTime).toHaveBeenCalledWith({
    character: 'player',
    id: 'legacy-ward',
    ms: 1500,
    at,
  });
  expect(maxMetric).toHaveBeenCalledWith('deepestShugouDive', 5);
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'playtimeByMonthMs/12'),
  ).toHaveLength(4);
});
