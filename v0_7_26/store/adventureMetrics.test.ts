import { addQuest, advanceQuestsMonth } from './slices/questSlice';
import { updateCalendar } from './slices/calendarSlice';
import { configureStore } from '@reduxjs/toolkit';
import { activityMetricsMiddleware } from './activityMetrics';
import { enhancedReducer } from './index';
import {
  collectMineExtractors,
  markChamberExtracting,
  accrueMineExtractors,
} from './slices/mineSlice';
import { markCharacterCreated } from './slices/newGameSlice';
import {
  advanceMysticalRegion,
  failMysticalRegion,
  initMysticalRegion,
  openReward,
} from './slices/mysticalRegionSlice';
import expedition from './slices/expeditionSlice';
import { beforeEach, expect, it, vi } from 'vitest';
import { emptyStatistics } from '../battle/rules';
import { addMetric, maxMetric, minMetric } from '../util/playerMetrics';
import {
  recordBattleReport,
  recordDelveMetrics,
  recordExpeditionMetrics,
} from './adventureMetrics';
import delve, {
  initDelve,
  startRun,
  addCurse,
  advanceStage,
  openRewardBatch,
  completeDelve,
  failDelve,
} from './slices/soulShardDelveSlice';
import type { BattleUnitResult } from '../types/battle';

vi.mock('../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  minMetric: vi.fn(),
}));
beforeEach(() => vi.clearAllMocks());

const grid = delve(undefined, initDelve('delve'));
const started = delve(
  grid,
  startRun({
    nodes: [
      {
        room: { id: 'fang', displayName: 'Fang', description: '', steps: [] },
        count: 4,
        icon: '',
        combatStrengthMult: 2,
      },
    ],
    progressQither: 10000,
    difficultyMultiplier: 2,
    initialRewards: [{ pool: 'jade', increasedRarity: false }],
  }),
);

it('counts merged vestiges, a defeated boss and actual banked qither once', () => {
  recordDelveMetrics(grid, started);
  const cursed = delve(started, addCurse('bleeding'));
  const room = delve(cursed, advanceStage({ stageCount: 1 }));
  const boss = delve(room, advanceStage({ stageCount: 1 }));
  const opened = delve(boss, openRewardBatch([0, 0, 8]));
  const repeated = delve(opened, openRewardBatch([0]));
  const finished = delve(
    repeated,
    completeDelve({ delveKey: 'delve', thresholdCount: 10, newClaimedIntensityCount: 2 }),
  );
  const states = [started, cursed, room, boss, opened, repeated, finished];
  states.slice(1).forEach((state, index) => recordDelveMetrics(states[index], state));
  expect(addMetric).toHaveBeenCalledWith('delveVestigesCleared/fang', 4);
  expect(maxMetric).toHaveBeenCalledWith('mostCursesSurvivedInDelve', 1);
  expect(addMetric).toHaveBeenCalledWith('delveBossesDefeated/delve');
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key.startsWith('delveRemnantsOpened')),
  ).toEqual([['delveRemnantsOpened/jade']]);
  expect(finished.progression.delve.accumulatedQither).toBeLessThan(10000);
  expect(addMetric).toHaveBeenCalledWith(
    'delveQitherBanked/delve',
    finished.progression.delve.accumulatedQither,
  );
});

it('does not award a boss or intensity record for failure', () => {
  const failed = delve(started, failDelve());
  recordDelveMetrics(started, failed);
  expect(addMetric).toHaveBeenCalledWith('delvesFailed/delve');
  expect(maxMetric).not.toHaveBeenCalled();
});

it('excludes summons from survivor counts and enemy actions from favourite arts', () => {
  const ally: BattleUnitResult = {
    unitId: 1,
    rosterUnitId: 'one',
    name: 'one',
    side: 'ally',
    survived: true,
    statistics: { ...emptyStatistics(), artUses: { shield: 2 } },
  };
  recordBattleReport('arena', {
    duration: 9,
    outcome: 'victory',
    rewards: { items: [] },
    units: [
      ally,
      { ...ally, unitId: 2, rosterUnitId: 'two', survived: false, consequence: 'injured' },
      { ...ally, unitId: 3, rosterUnitId: undefined, summoned: true },
      {
        ...ally,
        unitId: 4,
        side: 'enemy',
        statistics: { ...emptyStatistics(), artUses: { claw: 5 } },
      },
    ],
  });
  expect(addMetric).toHaveBeenCalledWith('tacticalLastSurvivorVictories');
  expect(addMetric).toHaveBeenCalledWith('tacticalBattleConsequences/injured');
  expect(addMetric).not.toHaveBeenCalledWith('tacticalVictoriesWithoutCasualties');
  expect(addMetric).not.toHaveBeenCalledWith('tacticalArtUses/claw', 5);
  expect(minMetric).toHaveBeenCalledWith('fastestTacticalVictorySeconds/arena', 9);
});

it('only credits pre-extracted loot on a failed expedition and excludes the arrival tile from surveying', () => {
  const state = {
    ...expedition(undefined, { type: 'init' }),
    name: 'valley',
    instability: 80,
    explored: ['0,0', '1,0', '2,0'],
    foundItems: [{ item: { name: 'ore' }, count: 7 }],
    extractedItems: [{ item: { name: 'silk' }, count: 3 }],
  };
  const finished = { ...state, finishExpedition: true };
  recordExpeditionMetrics(state, { ...finished, failedExpedition: true });
  expect(addMetric).toHaveBeenCalledWith('expeditionItemsSavedFromFailedRuns', 3);
  expect(maxMetric).not.toHaveBeenCalled();
  recordExpeditionMetrics(state, finished);
  recordExpeditionMetrics(finished, { ...finished });
  expect(maxMetric).toHaveBeenCalledWith('largestExpeditionPartyHaul', 10);
  expect(maxMetric).toHaveBeenCalledWith('mostExpeditionTilesSurveyed', 2);
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'soloExpeditionsCompleted/valley'),
  ).toHaveLength(1);
});

function buildStore() {
  const store = configureStore({
    reducer: enhancedReducer,
    middleware: (defaults) => defaults().concat(activityMetricsMiddleware),
  });
  store.dispatch(markCharacterCreated());
  return store;
}

it('credits ore only when extracted from storage, including on replacement', () => {
  const store = buildStore();
  const extractor = { mineId: 'mine', key: 'tile 1,2', ratePerMonth: 2.5, ore: 'Jade' };
  store.dispatch(markChamberExtracting(extractor));
  store.dispatch(accrueMineExtractors());
  expect(addMetric).not.toHaveBeenCalledWith('extractorOreCollected/Jade', expect.anything());
  store.dispatch(collectMineExtractors('mine'));
  store.dispatch(accrueMineExtractors());
  store.dispatch(markChamberExtracting({ ...extractor, ratePerMonth: 4 }));
  expect(addMetric).toHaveBeenCalledWith('extractorsInstalled/mine');
  expect(addMetric).toHaveBeenCalledWith('extractorsReplaced/mine');
  expect(addMetric).toHaveBeenCalledWith('extractorOreCollected/Jade', 2);
  expect(addMetric).toHaveBeenCalledWith('extractorOreCollected/Jade', 3);
  expect(maxMetric).toHaveBeenCalledWith('fastestMineExtractorPerMonth/Jade', 4);
});

it('counts mystical progress, failed runs and newly opened reward slots once', () => {
  const store = buildStore();
  store.dispatch(initMysticalRegion('region'));
  store.dispatch(
    advanceMysticalRegion({ newBlessings: ['buff'], newCurses: [], newRewards: ['pool'] }),
  );
  store.dispatch(openReward(0));
  store.dispatch(openReward(0));
  store.dispatch(failMysticalRegion());
  store.dispatch(failMysticalRegion());
  expect(maxMetric).toHaveBeenCalledWith('highestMysticalStage/region', 1);
  expect(addMetric).toHaveBeenCalledWith('mysticalBlessingsReceived/region', 1);
  expect(
    vi
      .mocked(addMetric)
      .mock.calls.filter(([key, value]) => key === 'mysticalRewardsOpened/region' && value === 1),
  ).toHaveLength(1);
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'mysticalRegionsFailed/region'),
  ).toHaveLength(1);
});

it('counts an accepted deadline mission once and expires it on the committed month change', () => {
  const store = buildStore();
  const calendar = { year: 1069, month: 1, day: 1, events: [], resetFlags: [] };
  store.dispatch(updateCalendar(calendar));
  store.dispatch(addQuest('The Lower Gap', { deadlineMonths: 1 }));
  store.dispatch(advanceQuestsMonth());
  expect(addMetric).toHaveBeenCalledWith('questsAccepted/vaultMission');
  expect(addMetric).not.toHaveBeenCalledWith('questsExpired/vaultMission');
  store.dispatch(updateCalendar({ ...calendar, month: 2 }));
  store.dispatch(advanceQuestsMonth());
  store.dispatch(advanceQuestsMonth());
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'questsExpired/vaultMission'),
  ).toHaveLength(1);
});
