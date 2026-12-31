import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { enhancedReducer } from '../../store';
import { skipToRealm } from './debugRealmSkip';

const createStore = () =>
  configureStore({
    reducer: enhancedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

describe('debug realm skipping', () => {
  it('runs all preceding skips and publishes only the final state', () => {
    const store = createStore();
    const before = store.getState();
    let notifications = 0;
    store.subscribe(() => {
      notifications++;
    });
    store.dispatch(skipToRealm('coreFormation'));
    const after = store.getState();
    expect(after.player.player.realm).toBe('coreFormation');
    expect(after.player.player.realmProgress).toBe('Early');
    expect(after.player.player.socialStats.craftskill).toBeGreaterThanOrEqual(
      before.player.player.socialStats.craftskill + 100,
    );
    expect(after.inventory.money).toBe(before.inventory.money + 64000);
    expect(notifications).toBe(1);
    expect(before.player.player.realm).toBe('mundane');
    store.dispatch(skipToRealm('coreFormation'));
    store.dispatch(skipToRealm('bodyForging'));
    expect(store.getState()).toBe(after);
    expect(notifications).toBe(1);
  }, 60000);

  it('preserves progress when continuing from a previously skipped realm', () => {
    const store = createStore();
    store.dispatch(skipToRealm('meridianOpening'));
    const money = store.getState().inventory.money;
    store.dispatch(skipToRealm('qiCondensation'));
    expect(store.getState().player.player.realm).toBe('qiCondensation');
    expect(store.getState().inventory.money).toBe(money + 12000);
  }, 60000);
});
