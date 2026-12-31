import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, expect, it, vi } from 'vitest';
import { activityMetricsMiddleware } from './activityMetrics';
import { enhancedReducer } from './index';
import { updatePlayer } from './slices/playerSlice';
import { markCharacterCreated } from './slices/newGameSlice';
import { updateBuildingState } from './slices/locationSlice';
import {
  createNewFigment,
  forgeStat,
  shatterForge,
  updateBreakthrough,
} from './slices/breakthroughSlice';
import { addMetric, maxMetric } from '../util/playerMetrics';

vi.mock('../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  minMetric: vi.fn(),
}));

function buildStore() {
  const store = configureStore({
    reducer: enhancedReducer,
    middleware: (defaults) => defaults().concat(activityMetricsMiddleware),
  });
  store.dispatch(markCharacterCreated());
  return store;
}

beforeEach(() => vi.clearAllMocks());

it('records real realm advances and repeat forging after a reset', () => {
  const store = buildStore();
  const initial = store.getState();
  const forging = {
    count: 0,
    forgedStats: {
      eyes: false,
      meridians: false,
      dantian: false,
      muscles: false,
      digestion: false,
      flesh: false,
    },
  };
  store.dispatch({
    type: 'RESTORE_STATE',
    payload: { ...initial, breakthrough: { ...initial.breakthrough, bodyForging: { forging } } },
  });
  expect(addMetric).not.toHaveBeenCalled();
  store.dispatch(updatePlayer({ ...initial.player.player, realm: 'bodyForging' }));
  store.dispatch(updatePlayer({ ...store.getState().player.player, realmProgress: 'Middle' }));
  store.dispatch(forgeStat('eyes'));
  store.dispatch(forgeStat('eyes'));
  store.dispatch(shatterForge());
  store.dispatch(forgeStat('eyes'));
  expect(addMetric).toHaveBeenCalledWith('majorBreakthroughs/bodyForging');
  expect(addMetric).toHaveBeenCalledWith('bottlenecksBroken/bodyForging/Middle');
  expect(addMetric).toHaveBeenCalledWith('bodyForgesShattered');
  expect(
    vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'bodyPartsForged/eyes'),
  ).toHaveLength(2);
});

it('keeps generated figment IDs out of annual progress keys and counts altar gains once', () => {
  const store = buildStore();
  store.dispatch(createNewFigment(undefined));
  store.dispatch(createNewFigment(undefined));
  store.dispatch(
    updateBreakthrough({
      ...store.getState().breakthrough,
      coreFormation: { compressions: 2, beatenAltars: ['Test Altar'] },
    }),
  );
  store.dispatch(updateBreakthrough({ ...store.getState().breakthrough }));
  expect(vi.mocked(addMetric).mock.calls.filter(([key]) => key.startsWith('figments'))).toEqual([
    ['figmentsAdded', 1],
    ['figmentsAdded', 1],
  ]);
  expect(maxMetric).toHaveBeenCalledWith('largestFigmentCollection', 2);
  expect(addMetric).toHaveBeenCalledWith('successfulCoreCompressions', 2);
  expect(addMetric).toHaveBeenCalledWith('compressionAltarsConquered/Test Altar');
  expect(
    vi
      .mocked(addMetric)
      .mock.calls.filter(([key]) => key === 'compressionAltarsConquered/Test Altar'),
  ).toHaveLength(1);
});

it('counts construction, demolition, and formation changes independently of calendar ticks', () => {
  const store = buildStore();
  const updateHouse = (rooms: ({ name: string; buildingMonths: number } | undefined)[]) =>
    store.dispatch(
      updateBuildingState({
        location: 'Test House',
        building: 'house',
        state: {
          kind: 'house',
          houseData: { rooms, densityFormation: { name: 'Test Formation' } },
        },
      }),
    );
  updateHouse([{ name: 'Test Room', buildingMonths: 2 }]);
  updateHouse([{ name: 'Test Room', buildingMonths: 1 }]);
  updateHouse([]);
  expect(vi.mocked(addMetric).mock.calls).toEqual([
    ['houseFormationsInstalled/Test Formation'],
    ['houseRoomProjects/Test Room'],
    ['houseRoomsDemolished/Test Room'],
  ]);
});
