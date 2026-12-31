import { configureStore, isAction } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { enhancedReducer, rootReducer } from './index';
import type { RootState } from './index';
import { batch } from './batch';
import * as batching from './batch';
import { commitBatchState } from './batchState';
import { setFlag } from './slices/gameDataSlice';
import { advanceDays } from './slices/calendarSlice';
import { modHooksRegistry } from '../mod/modHooks';

const buildStore = (reducer = enhancedReducer) => {
  const actions: string[] = [];
  const observe: Middleware<{}, RootState> = () => (next) => (action) => {
    if (isAction(action)) actions.push(action.type);
    return next(action);
  };
  const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(observe),
  });
  return { store, actions };
};

describe('Redux batch', () => {
  it('preserves sequential thunk reads and nesting with one live commit', () => {
    const { store, actions } = buildStore();
    const notify = vi.fn();
    store.subscribe(notify);
    store.dispatch(
      batch((dispatch, getState) => {
        dispatch(setFlag({ flag: 'batchTest', value: 1 }));
        dispatch(
          batch((innerDispatch, innerGetState) => {
            innerDispatch(
              setFlag({ flag: 'batchTest', value: innerGetState().gameData.flags.batchTest + 1 }),
            );
          }),
        );
        expect(getState().gameData.flags.batchTest).toBe(2);
        expect(store.getState().gameData.flags?.batchTest).toBeUndefined();
      }),
    );
    expect(store.getState().gameData.flags.batchTest).toBe(2);
    expect(actions).toEqual([commitBatchState.type]);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it('does not commit partial state when an operation throws', () => {
    const { store, actions } = buildStore();
    const initialState = store.getState();
    const notify = vi.fn();
    store.subscribe(notify);
    expect(() =>
      store.dispatch(
        batch((dispatch) => {
          dispatch(setFlag({ flag: 'batchTest', value: 1 }));
          throw new Error('failed batch');
        }),
      ),
    ).toThrow('failed batch');
    expect(store.getState()).toBe(initialState);
    expect(actions).toEqual([]);
    expect(notify).not.toHaveBeenCalled();
  });

  it('runs mod hooks once per intermediate action without exposing the commit', () => {
    const { store } = buildStore();
    const seen: string[] = [];
    const unregister = modHooksRegistry.registerOnReduxAction((type, _before, after) => {
      seen.push(type);
      return after;
    });
    try {
      store.dispatch(
        batch((dispatch) => {
          dispatch(setFlag({ flag: 'batchTest', value: 1 }));
          dispatch(setFlag({ flag: 'batchTest', value: 2 }));
        }),
      );
      expect(seen).toEqual([setFlag.type, setFlag.type]);
    } finally {
      unregister();
    }
  });

  it('commits correctly through the root reducer used by game tests', () => {
    const { store } = buildStore(rootReducer);
    store.dispatch(
      batch((dispatch) => {
        dispatch(setFlag({ flag: 'batchTest', value: 3 }));
      }),
    );
    expect(store.getState().gameData.flags.batchTest).toBe(3);
  });

  it('advances a month with one middleware pass and one subscriber notification', () => {
    const { store, actions } = buildStore();
    store.dispatch(setFlag({ flag: 'month', value: 0 }));
    actions.length = 0;
    const notify = vi.fn();
    store.subscribe(notify);
    store.dispatch(advanceDays(30));
    expect(store.getState().calendar).toMatchObject({ year: 1066, month: 2, day: 1 });
    expect(store.getState().gameData.flags.month).toBe(1);
    expect(actions).toEqual([commitBatchState.type]);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  it('preserves the unbatched result across multiple months and a year boundary', () => {
    const { store: sequential } = buildStore();
    const { store: batched, actions } = buildStore();
    sequential.dispatch(setFlag({ flag: 'month', value: 0 }));
    batched.dispatch(setFlag({ flag: 'month', value: 0 }));
    actions.length = 0;
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const now = vi.spyOn(Date, 'now').mockReturnValue(1800000000000);
    const bypassBatch = vi.spyOn(batching, 'batch').mockImplementation((operation) => operation);
    try {
      sequential.dispatch(advanceDays(365));
      bypassBatch.mockRestore();
      batched.dispatch(advanceDays(365));
      expect(batched.getState()).toEqual(sequential.getState());
      expect(batched.getState().calendar).toMatchObject({ year: 1067, month: 1, day: 6 });
      expect(actions).toEqual([commitBatchState.type]);
    } finally {
      bypassBatch.mockRestore();
      random.mockRestore();
      now.mockRestore();
    }
  });
});
