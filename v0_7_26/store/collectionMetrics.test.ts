import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, expect, it, vi } from 'vitest';
import { addMetric, maxMetric } from '../util/playerMetrics';
import { activityMetricsMiddleware } from './activityMetrics';
import { batch } from './batch';
import { enhancedReducer } from './index';
import { strikingDragonTrophy } from '../data/items/trophies/strikingDragonTrophy';
import { addItem, addRecipeBatch } from './slices/inventorySlice';
import { markCharacterCreated } from './slices/newGameSlice';
import { setCraftResult } from './slices/crafting/craftingSlice';
import { updateFullHerbField } from './slices/herbFieldSlice';

vi.mock('../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  minMetric: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

function createStore() {
  const store = configureStore({
    reducer: enhancedReducer,
    middleware: (defaults) => defaults().concat(activityMetricsMiddleware),
  });
  store.dispatch(markCharacterCreated());
  return store;
}

it('records new discoveries once, including discoveries earned inside a batch', () => {
  const store = createStore();
  store.dispatch(
    batch((dispatch) => {
      dispatch(addRecipeBatch(['First Recipe', 'First Recipe']));
      dispatch(addRecipeBatch(['First Recipe', 'Second Recipe']));
    }),
  );
  store.dispatch(addRecipeBatch(['Second Recipe']));
  expect(addMetric).toHaveBeenCalledTimes(2);
  expect(addMetric).toHaveBeenCalledWith('recipesLearned/First Recipe');
  expect(addMetric).toHaveBeenCalledWith('recipesLearned/Second Recipe');
});

it('counts acquiring a trophy once without counting subsequent copies', () => {
  const store = createStore();
  const trophy = addItem({ name: strikingDragonTrophy.name, stacks: 1 });
  store.dispatch(trophy);
  store.dispatch(trophy);
  expect(maxMetric).toHaveBeenCalledExactlyOnceWith('trophiesEarned/' + strikingDragonTrophy.name);
});

it('sums crop maturity from nested commits and discards it on rollback', () => {
  const store = createStore();
  const growHerbs = (count: number) =>
    updateFullHerbField({ locations: {} }, [['Lesser Spirit Grass', count]]);
  expect(() =>
    store.dispatch(
      batch((dispatch) => {
        dispatch(
          batch((inner) => {
            inner(growHerbs(3));
          }),
        );
        throw Error('rollback');
      }),
    ),
  ).toThrow('rollback');
  expect(addMetric).not.toHaveBeenCalled();
  store.dispatch(
    batch((dispatch) => {
      dispatch(
        batch((inner) => {
          inner(growHerbs(2));
        }),
      );
      dispatch(growHerbs(1));
    }),
  );
  expect(addMetric).toHaveBeenCalledExactlyOnceWith('herbsGrown/Lesser Spirit Grass', 3);
});

it('keeps successful furnace trials distinct from crafts that grant real items', () => {
  const store = createStore();
  const state = store.getState();
  store.dispatch({
    type: 'RESTORE_STATE',
    payload: {
      ...state,
      crafting: {
        ...state.crafting,
        trainingMode: { flagKey: 'test', recipeTypeId: 'basic', tier: 5, conditionName: 'Trial' },
      },
    },
  });
  const result = setCraftResult({
    state: 'perfect',
    item: { name: 'Training Reward', stacks: 1 },
    refund: [],
  });
  store.dispatch(result);
  store.dispatch(result);
  expect(addMetric).toHaveBeenCalledTimes(3);
  expect(addMetric).toHaveBeenCalledWith('furnaceTrialOutcomes/perfect');
  expect(addMetric).toHaveBeenCalledWith('furnaceTrialsCleared/basic');
  expect(addMetric).toHaveBeenCalledWith('furnaceConditionsCleared/Trial');
  expect(maxMetric).toHaveBeenCalledWith('highestFurnaceTier/basic', 5);
});
