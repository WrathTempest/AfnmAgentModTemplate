import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '..';
import { realms, type Realm } from '../../types/realm';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getBreakthroughMigrationStage } from '../../util/breakthroughMigration';
import { updatePlayer } from './playerSlice';
import { updateBreakthrough } from './breakthroughSlice';
import {
  completeBreakthroughMigration,
  migrateForgedStat,
  migrateMeridianAwakening,
} from './breakthroughMigrationActions';

function setup(realm: Realm = 'qiCondensation') {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(updatePlayer({ ...store.getState().player.player, realm }));
  store.dispatch(updateBreakthrough({ previous: {} }));
  return store;
}

function forgeThree(store: ReturnType<typeof setup>) {
  for (const stat of ['eyes', 'dantian', 'muscles'] as const)
    expect(store.dispatch(migrateForgedStat(stat))).toBe(true);
}

describe('breakthrough save migration', () => {
  it.each(['Shining Meridians', 'Radiant Meridians'])(
    'preserves the lower-tier Meridian choice %s without forcing migration',
    (name) => {
      const store = setup();
      forgeThree(store);
      expect(store.dispatch(completeBreakthroughMigration())).toBe(true);
      store.dispatch(
        updateBreakthrough({
          ...store.getState().breakthrough,
          previous: {
            meridianOpening: {
              name,
              description: '',
              physicalStats: {},
              socialStats: {},
            },
          },
        }),
      );
      expect(
        getBreakthroughMigrationStage('qiCondensation', store.getState().breakthrough),
      ).toBeUndefined();
    },
  );

  it('resumes an awakening migration with its existing path choices intact', () => {
    const store = setup();
    forgeThree(store);
    store.dispatch(completeBreakthroughMigration());
    const path = Object.keys(forgedStats.eyes.paths)[0];
    store.dispatch(migrateMeridianAwakening('eyes', path));
    const resumed = setup();
    resumed.dispatch(updateBreakthrough(structuredClone(store.getState().breakthrough)));
    expect(getBreakthroughMigrationStage('qiCondensation', resumed.getState().breakthrough)).toBe(
      'meridianOpening',
    );
    expect(resumed.dispatch(completeBreakthroughMigration())).toBe(false);
    for (const stat of ['dantian', 'muscles'] as const)
      resumed.dispatch(migrateMeridianAwakening(stat, Object.keys(forgedStats[stat].paths)[0]));
    expect(resumed.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe(path);
    expect(resumed.dispatch(completeBreakthroughMigration())).toBe(true);
    expect(
      getBreakthroughMigrationStage('qiCondensation', resumed.getState().breakthrough),
    ).toBeUndefined();
  });
  it.each(realms)('requires BF only after its realm: %s', (realm) => {
    const store = setup(realm);
    const eligible = realms.indexOf(realm) > realms.indexOf('bodyForging');
    expect(getBreakthroughMigrationStage(realm, store.getState().breakthrough)).toBe(
      eligible ? 'bodyForging' : undefined,
    );
    expect(store.dispatch(migrateForgedStat('eyes'))).toBe(eligible);
  });

  it('resumes partial BF progress and prevents duplicates, early completion and a fourth forging', () => {
    const store = setup();
    expect(store.dispatch(completeBreakthroughMigration())).toBe(false);
    store.dispatch(migrateForgedStat('eyes'));
    const resumed = setup();
    resumed.dispatch(updateBreakthrough(structuredClone(store.getState().breakthrough)));
    expect(getBreakthroughMigrationStage('qiCondensation', resumed.getState().breakthrough)).toBe(
      'bodyForging',
    );
    expect(resumed.dispatch(migrateForgedStat('eyes'))).toBe(false);
    expect(resumed.dispatch(completeBreakthroughMigration())).toBe(false);
    resumed.dispatch(migrateForgedStat('dantian'));
    resumed.dispatch(migrateForgedStat('muscles'));
    expect(resumed.dispatch(migrateForgedStat('flesh'))).toBe(false);
    expect(resumed.dispatch(completeBreakthroughMigration())).toBe(true);
    expect(getBreakthroughMigrationStage('qiCondensation', resumed.getState().breakthrough)).toBe(
      'meridianOpening',
    );
  });

  it('never migrates MO for an existing MO character', () => {
    const store = setup('meridianOpening');
    forgeThree(store);
    store.dispatch(completeBreakthroughMigration());
    expect(
      getBreakthroughMigrationStage('meridianOpening', store.getState().breakthrough),
    ).toBeUndefined();
    expect(
      store.dispatch(migrateMeridianAwakening('eyes', Object.keys(forgedStats.eyes.paths)[0])),
    ).toBe(false);
    expect(store.getState().breakthrough.greaterMeridianOpening).toBeUndefined();
  });

  it('finishes both migrations without charging items, changing stats or replaying realm rewards', () => {
    const store = setup();
    const before = store.getState();
    forgeThree(store);
    store.dispatch(completeBreakthroughMigration());
    expect(store.dispatch(completeBreakthroughMigration())).toBe(false);
    expect(store.dispatch(migrateMeridianAwakening('eyes', 'invalid'))).toBe(false);
    expect(
      store.dispatch(migrateMeridianAwakening('flesh', Object.keys(forgedStats.flesh.paths)[0])),
    ).toBe(false);
    for (const stat of ['eyes', 'dantian', 'muscles'] as const)
      expect(
        store.dispatch(migrateMeridianAwakening(stat, Object.keys(forgedStats[stat].paths)[0])),
      ).toBe(true);
    expect(store.getState().breakthrough.greaterMeridianOpening?.count).toBe(3);
    expect(store.dispatch(completeBreakthroughMigration())).toBe(true);
    expect(
      getBreakthroughMigrationStage('qiCondensation', store.getState().breakthrough),
    ).toBeUndefined();
    expect(store.dispatch(migrateForgedStat('flesh'))).toBe(false);
    expect(store.getState().player).toBe(before.player);
    expect(store.getState().inventory).toBe(before.inventory);
    expect(store.getState().breakthrough.previous).toBe(before.breakthrough.previous);
  });

  it('preserves a new-system character who chose fewer than three forgings', () => {
    const store = setup();
    store.dispatch(migrateForgedStat('eyes'));
    store.dispatch(updateBreakthrough({ ...store.getState().breakthrough, migration: undefined }));
    expect(getBreakthroughMigrationStage('qiCondensation', store.getState().breakthrough)).toBe(
      'meridianOpening',
    );
    expect(store.dispatch(migrateForgedStat('dantian'))).toBe(false);
    store.dispatch(migrateMeridianAwakening('eyes', Object.keys(forgedStats.eyes.paths)[0]));
    store.dispatch(completeBreakthroughMigration());
    expect(
      getBreakthroughMigrationStage('qiCondensation', store.getState().breakthrough),
    ).toBeUndefined();
  });
});
