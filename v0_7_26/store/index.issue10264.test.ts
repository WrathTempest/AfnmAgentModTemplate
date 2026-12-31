import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, afterEach } from 'vitest';
import { enhancedReducer, rootReducer, type RootState } from './index';
import { modHooksRegistry } from '../mod/modHooks';

const createStore = () =>
  configureStore({
    reducer: enhancedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

describe('RESTORE_STATE with mod hook returning a frozen state (issue 10264)', () => {
  let unregister: (() => void) | undefined;

  afterEach(() => {
    unregister?.();
    unregister = undefined;
  });

  it('does not throw when an onGameLoad mod hook returns a frozen state', () => {
    const store = createStore();
    const initial: RootState = JSON.parse(
      JSON.stringify(rootReducer(undefined, { type: '@@INIT' })),
    );

    unregister = modHooksRegistry.registerOnGameLoad((state) => Object.freeze({ ...state }));

    expect(() => store.dispatch({ type: 'RESTORE_STATE', payload: initial })).not.toThrow();

    const after = store.getState();
    expect(after.sect).toBeDefined();
    expect(Array.isArray(after.sect.disciples)).toBe(true);
    expect(Object.isFrozen(after.sect.disciples)).toBe(true);
    expect(Object.isFrozen(after.inventory.items)).toBe(true);
  });
});
