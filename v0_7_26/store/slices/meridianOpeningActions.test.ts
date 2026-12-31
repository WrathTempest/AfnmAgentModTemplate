import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '..';
import {
  meridianCleansingNeedle,
  castellanMeridianCore,
} from '../../data/items/breakthrough/meridianOpening';
import { updatePlayer } from './playerSlice';
import { addItem } from './inventorySlice';
import { updateBreakthrough, undoMeridianOpening } from './breakthroughSlice';
import {
  awakenMeridianStat,
  openMeridianChannels,
  placeMeridianNeedle,
  withdrawMeridianNeedle,
} from './meridianOpeningActions';
import {
  shiningMeridians,
  radiantMeridians,
  incandescentMeridians,
  meridianOpeningBreakthroughs,
} from '../../data/breakthroughs/meridianOpening';
import {
  defaultCombatEntity,
  defaultCraftingEntity,
} from '../../components/tooltip/defaultCraftingState';
import { hasAwakenedAllForgedStats } from '../../util/getMeridianEffects';

function setup() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      realm: 'meridianOpening',
      realmProgress: 'Late',
    }),
  );
  store.dispatch(
    updateBreakthrough({
      previous: {},
      bodyForging: {
        forging: {
          count: 1,
          forgedStats: {
            eyes: true,
            meridians: false,
            dantian: false,
            muscles: false,
            digestion: false,
            flesh: false,
          },
        },
      },
    }),
  );
  return store;
}

describe('Meridian Opening transactions', () => {
  it('checks live needle stock and prevents duplicate placements and premature opening', () => {
    const store = setup();
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 2 }));
    expect(store.dispatch(openMeridianChannels())).toBe(false);
    expect(store.dispatch(placeMeridianNeedle(-1))).toBe(false);
    expect(store.dispatch(placeMeridianNeedle(0))).toBe(true);
    expect(store.dispatch(placeMeridianNeedle(0))).toBe(false);
    expect(store.dispatch(placeMeridianNeedle(1))).toBe(true);
    expect(store.dispatch(placeMeridianNeedle(2))).toBe(false);
    expect(store.getState().breakthrough.meridianOpening).toEqual([
      meridianCleansingNeedle.name,
      meridianCleansingNeedle.name,
    ]);
  });

  it('returns a needle once before opening and cannot withdraw from opened channels', () => {
    const store = setup();
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 27 }));
    store.dispatch(addItem({ name: castellanMeridianCore.name, stacks: 2 }));
    store.dispatch(placeMeridianNeedle(0));
    expect(store.dispatch(withdrawMeridianNeedle(0))).toBe(true);
    expect(store.dispatch(withdrawMeridianNeedle(0))).toBe(false);
    for (let i = 0; i < 27; i++) expect(store.dispatch(placeMeridianNeedle(i))).toBe(true);
    expect(store.dispatch(openMeridianChannels())).toBe(true);
    expect(store.dispatch(withdrawMeridianNeedle(0))).toBe(false);
  });

  it.each(['Early', 'Middle', 'Late'] as const)(
    'requires a core and opens at %s with all needles placed',
    (realmProgress) => {
      const store = setup();
      store.dispatch(updatePlayer({ ...store.getState().player.player, realmProgress }));
      store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 27 }));
      for (let i = 0; i < 27; i++) store.dispatch(placeMeridianNeedle(i));
      expect(store.dispatch(openMeridianChannels())).toBe(false);
      expect(store.dispatch(awakenMeridianStat('eyes', 'Empyrean Eyes'))).toBe(false);
      store.dispatch(addItem({ name: castellanMeridianCore.name, stacks: 1 }));
      expect(store.dispatch(openMeridianChannels())).toBe(true);
      expect(
        store.getState().inventory.items.some((item) => item.name === castellanMeridianCore.name),
      ).toBe(false);
      expect(store.dispatch(awakenMeridianStat('eyes', 'Empyrean Eyes'))).toBe(true);
      expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe(
        'Empyrean Eyes',
      );
      expect(store.dispatch(awakenMeridianStat('eyes', 'Worldpiercing Eyes'))).toBe(true);
      expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe(
        'Worldpiercing Eyes',
      );
    },
  );

  it('undoes opening without losing placed needles, chosen awakenings or inventory', () => {
    const store = setup();
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 27 }));
    store.dispatch(addItem({ name: castellanMeridianCore.name, stacks: 2 }));
    for (let i = 0; i < 27; i++) store.dispatch(placeMeridianNeedle(i));
    store.dispatch(openMeridianChannels());
    store.dispatch(awakenMeridianStat('eyes', 'Heavenjudging Eyes'));
    const before = store.getState();
    store.dispatch(undoMeridianOpening());
    expect(store.getState().breakthrough.greaterMeridianOpening).toEqual({
      open: false,
      count: 1,
      opened: { eyes: 'Heavenjudging Eyes' },
    });
    expect(store.getState().breakthrough.meridianOpening).toEqual(
      before.breakthrough.meridianOpening,
    );
    expect(store.getState().inventory).toEqual(before.inventory);
    expect(store.dispatch(openMeridianChannels())).toBe(true);
    expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe(
      'Heavenjudging Eyes',
    );
  });

  it('spends one core only on valid opening and awakens forged stats without items', () => {
    const store = setup();
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 27 }));
    store.dispatch(addItem({ name: castellanMeridianCore.name, stacks: 2 }));
    for (let i = 0; i < 27; i++) expect(store.dispatch(placeMeridianNeedle(i))).toBe(true);
    expect(store.dispatch(openMeridianChannels())).toBe(true);
    expect(store.dispatch(openMeridianChannels())).toBe(false);
    expect(store.dispatch(awakenMeridianStat('flesh', 'Boundless Flesh'))).toBe(false);
    expect(store.dispatch(awakenMeridianStat('eyes', 'Missing Path'))).toBe(false);
    expect(store.dispatch(awakenMeridianStat('eyes', ''))).toBe(false);
    expect(store.dispatch(awakenMeridianStat('eyes', 'Empyrean Eyes'))).toBe(true);
    const selected = store.getState();
    expect(store.dispatch(awakenMeridianStat('eyes', 'Empyrean Eyes'))).toBe(true);
    expect(store.getState()).toBe(selected);
    expect(
      store.getState().inventory.items.find((item) => item.name === castellanMeridianCore.name)
        ?.stacks,
    ).toBe(1);
    expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe('Empyrean Eyes');
    expect(hasAwakenedAllForgedStats(store.getState().breakthrough)).toBe(true);
    expect(hasAwakenedAllForgedStats({ previous: {} })).toBe(false);
  });
});

describe('Meridian Opening breakthrough progression', () => {
  it('requires 27 needles, opening and every forged stat awakened', () => {
    const store = setup();
    const initial = store.getState().breakthrough;
    const forging = initial.bodyForging?.forging;
    if (!forging) throw new Error('Missing forging state');
    store.dispatch(
      updateBreakthrough({
        ...initial,
        bodyForging: {
          forging: { ...forging, count: 2, forgedStats: { ...forging.forgedStats, muscles: true } },
        },
      }),
    );
    const args = () => ({
      player: store.getState().player.player,
      breakthrough: store.getState().breakthrough,
      combatEntity: defaultCombatEntity,
      craftingEntity: defaultCraftingEntity,
    });
    const requirements = () =>
      incandescentMeridians.requirements.map((requirement) => requirement(args()).done);
    const progress = () => incandescentMeridians.getNumDone(args());
    expect(meridianOpeningBreakthroughs).toEqual([
      shiningMeridians,
      radiantMeridians,
      incandescentMeridians,
    ]);
    expect(incandescentMeridians.totalRequirements).toBe(29);
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 27 }));
    store.dispatch(addItem({ name: castellanMeridianCore.name, stacks: 1 }));
    for (let i = 0; i < 26; i++) expect(store.dispatch(placeMeridianNeedle(i))).toBe(true);
    expect(store.dispatch(placeMeridianNeedle(27))).toBe(false);
    expect(store.dispatch(openMeridianChannels())).toBe(false);
    expect(requirements()).toEqual([false, false, false]);
    expect(progress()).toBe(26);
    expect(store.dispatch(placeMeridianNeedle(26))).toBe(true);
    expect(requirements()).toEqual([true, false, false]);
    expect(progress()).toBe(27);
    expect(store.dispatch(openMeridianChannels())).toBe(true);
    expect(requirements()).toEqual([true, true, false]);
    expect(progress()).toBe(28);
    expect(store.dispatch(awakenMeridianStat('eyes', 'Empyrean Eyes'))).toBe(true);
    expect(requirements()).toEqual([true, true, false]);
    expect(progress()).toBe(28);
    expect(store.dispatch(awakenMeridianStat('muscles', 'Numinous Muscles'))).toBe(true);
    expect(requirements()).toEqual([true, true, true]);
    expect(progress()).toBe(29);
    const complete = store.getState().breakthrough;
    store.dispatch(
      updateBreakthrough({
        ...complete,
        meridianOpening: [
          undefined,
          ...Array.from({ length: 27 }, () => meridianCleansingNeedle.name),
        ],
      }),
    );
    expect(requirements()[0]).toBe(false);
    expect(progress()).toBe(28);
  });

  it('lets an already-open 24-needle save fill the three new slots without losing its opening', () => {
    const store = setup();
    store.dispatch(
      updateBreakthrough({
        ...store.getState().breakthrough,
        meridianOpening: Array.from({ length: 24 }, () => meridianCleansingNeedle.name),
        greaterMeridianOpening: { open: true, count: 1, opened: { eyes: 'Empyrean Eyes' } },
      }),
    );
    store.dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 3 }));
    for (let i = 24; i < 27; i++) expect(store.dispatch(placeMeridianNeedle(i))).toBe(true);
    expect(store.getState().breakthrough.meridianOpening).toHaveLength(27);
    expect(store.getState().breakthrough.greaterMeridianOpening).toEqual({
      open: true,
      count: 1,
      opened: { eyes: 'Empyrean Eyes' },
    });
  });
});

it('can change awakening paths repeatedly before breakthrough, without extra costs or counts', () => {
  const store = setup();
  store.dispatch(
    updateBreakthrough({
      ...store.getState().breakthrough,
      meridianOpening: Array.from({ length: 27 }, () => meridianCleansingNeedle.name),
      greaterMeridianOpening: { open: true, count: 0, opened: {} },
    }),
  );
  const inventory = store.getState().inventory;
  for (const option of [
    'Empyrean Eyes',
    'Worldpiercing Eyes',
    'Heavenjudging Eyes',
    'Empyrean Eyes',
  ]) {
    expect(store.dispatch(awakenMeridianStat('eyes', option))).toBe(true);
    expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe(option);
    expect(store.getState().breakthrough.greaterMeridianOpening?.count).toBe(1);
    expect(store.getState().inventory).toEqual(inventory);
    expect(hasAwakenedAllForgedStats(store.getState().breakthrough)).toBe(true);
  }
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      realm: 'qiCondensation',
      realmProgress: 'Early',
    }),
  );
  expect(store.dispatch(awakenMeridianStat('eyes', 'Worldpiercing Eyes'))).toBe(false);
  expect(store.getState().breakthrough.greaterMeridianOpening?.opened.eyes).toBe('Empyrean Eyes');
});
