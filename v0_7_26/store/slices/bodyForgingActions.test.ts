import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '..';
import { forgingInfusions, forgingPrimers } from '../../util/bodyForging';
import type { PhysicalStatistic } from '../../types/stat';
import { forgeBodyStat } from './bodyForgingActions';
import { updatePlayer } from './playerSlice';
import { updateBreakthrough } from './breakthroughSlice';
import { addItem, clearInventory, removeItem } from './inventorySlice';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { physicalStatistics } from '../../types/stat';

function setup() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayer({ ...store.getState().player.player, realm: 'bodyForging', qi: 10000 }),
  );
  store.dispatch(updateBreakthrough({ previous: {} }));
  store.dispatch(clearInventory());
  for (const primer of forgingPrimers) store.dispatch(addItem({ name: primer.name, stacks: 2 }));
  for (const infusion of Object.values(forgingInfusions))
    store.dispatch(addItem({ name: infusion.name, stacks: 2 }));
  return store;
}

describe('Body Forging transactions', () => {
  it.each(physicalStatistics)('charges half the breakthrough qi to forge %s', (stat) => {
    for (const realmProgress of ['Early', 'Middle', 'Late'] as const) {
      const store = setup();
      const requiredQi = getBreakthroughQi('bodyForging', realmProgress) / 2;
      store.dispatch(
        updatePlayer({ ...store.getState().player.player, realmProgress, qi: requiredQi }),
      );
      expect(store.dispatch(forgeBodyStat(stat, 0))).toBe(true);
      expect(store.getState().player.player.qi).toBe(0);
    }
  });

  it('rejects insufficient live qi without consuming items or forging', () => {
    const store = setup();
    const player = store.getState().player.player;
    const requiredQi = getBreakthroughQi(player.realm, player.realmProgress) / 2;
    store.dispatch(updatePlayer({ ...player, qi: requiredQi - 1 }));
    const before = store.getState();
    expect(store.dispatch(forgeBodyStat('eyes', 0))).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it('initializes forging and spends the correct primer and infusion once per forging', () => {
    const store = setup();
    const stats: PhysicalStatistic[] = ['eyes', 'dantian', 'muscles'];
    for (const [index, stat] of stats.entries()) {
      expect(store.dispatch(forgeBodyStat(stat, index))).toBe(true);
      expect(store.getState().breakthrough.bodyForging?.forging?.count).toBe(index + 1);
      expect(store.getState().breakthrough.bodyForging?.forging?.forgedStats[stat]).toBe(true);
      for (const name of [forgingPrimers[index].name, forgingInfusions[stat].name])
        expect(store.getState().inventory.items.find((item) => item.name === name)?.stacks).toBe(1);
      const committed = store.getState();
      expect(store.dispatch(forgeBodyStat(stat, index))).toBe(false);
      expect(store.getState()).toBe(committed);
    }
    const completed = store.getState();
    expect(store.dispatch(forgeBodyStat('flesh', 3))).toBe(false);
    expect(store.getState()).toBe(completed);
  });

  it('rejects a stale reveal without consuming another primer or infusion', () => {
    const store = setup();
    store.dispatch(forgeBodyStat('eyes', 0));
    const before = store.getState();
    expect(store.dispatch(forgeBodyStat('dantian', 0))).toBe(false);
    expect(store.dispatch(forgeBodyStat('eyes', 1))).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it.each(['primer', 'infusion'])('checks live %s stock when committing', (missing) => {
    const store = setup();
    const name = missing === 'primer' ? forgingPrimers[0].name : forgingInfusions.eyes.name;
    store.dispatch(removeItem({ name, stacks: 2 }));
    const before = store.getState();
    expect(store.dispatch(forgeBodyStat('eyes', 0))).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it('keeps forgings permanent after leaving Body Forging', () => {
    const store = setup();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'meridianOpening' }));
    const before = store.getState();
    expect(store.dispatch(forgeBodyStat('eyes', 0))).toBe(false);
    expect(store.getState()).toBe(before);
  });
});
