import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../../../store';
import { addItem } from '../../../../store/slices/inventorySlice';
import { setFlags } from '../../../../store/slices/gameDataSlice';
import {
  guidingLightFragment,
  guidingLightOrb,
  legacyOfWisdomFragment,
  legacyOfWisdomOrb,
} from '../../../../data/items/guidanceComprehension';
import { itemMap } from '../../../../data/items/items';
import type { Item } from '../../../../types/item';
import { physicalStatistics } from '../../../../types/stat';
import { flag } from '../../../../util/flag';
import { getInventoryUseGroups } from '../itemActions';

const makeHarness = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(setFlags({}));
  const buttons = (item: Item, usageRestricted = false) => {
    const state = store.getState();
    return getInventoryUseGroups({
      item,
      player: state.player.player,
      inventory: state.inventory,
      breakthrough: state.breakthrough,
      flags: state.gameData.flags,
      knownManuals: [],
      dispatch: store.dispatch,
      setResult: vi.fn(),
      setClicked: vi.fn(),
      playSfx: vi.fn(),
      usageRestricted,
    }).flatMap((group) => group.buttons);
  };
  const count = (item: Item) =>
    store
      .getState()
      .inventory.items.filter((entry) => entry.name === item.name)
      .reduce((total, entry) => total + entry.stacks, 0);
  return { store, buttons, count };
};

describe('guidance comprehension rewards', () => {
  it.each([
    { fragment: guidingLightFragment, orb: guidingLightOrb },
    { fragment: legacyOfWisdomFragment, orb: legacyOfWisdomOrb },
  ])('combines exactly ten $fragment.name into its registered pill', ({ fragment, orb }) => {
    const { store, buttons, count } = makeHarness();
    expect(itemMap[orb.name]).toBe(orb);
    expect(itemMap[fragment.name]).toBe(fragment);
    store.dispatch(addItem({ name: fragment.name, stacks: 9 }));
    expect(buttons(fragment)[0].disabled).toBe(true);
    buttons(fragment)[0].onClick();
    expect(count(fragment)).toBe(9);
    expect(count(orb)).toBe(0);
    store.dispatch(addItem({ name: fragment.name, stacks: 12 }));
    const combine = buttons(fragment)[0];
    expect(combine.disabled).toBe(false);
    combine.onClick();
    combine.onClick();
    combine.onClick(); // A stale button cannot spend fragments that are no longer held.
    expect(count(fragment)).toBe(1);
    expect(count(orb)).toBe(2);
  });

  it('does not mix fragment variants', () => {
    const { store, buttons, count } = makeHarness();
    store.dispatch(addItem({ name: guidingLightFragment.name, stacks: 5 }));
    store.dispatch(addItem({ name: legacyOfWisdomFragment.name, stacks: 5 }));
    for (const fragment of [guidingLightFragment, legacyOfWisdomFragment]) {
      expect(buttons(fragment)[0].disabled).toBe(true);
      buttons(fragment)[0].onClick();
      expect(count(fragment)).toBe(5);
    }
  });

  it('adds only the chosen stat and caps each variant at three lifetime uses across stat choices', () => {
    const { store, buttons, count } = makeHarness();
    const before = store.getState().player.player.physicalStats;
    for (const orb of [guidingLightOrb, legacyOfWisdomOrb]) {
      store.dispatch(addItem({ name: orb.name, stacks: 4 }));
      const stale = buttons(orb)[0];
      expect(buttons(orb)).toHaveLength(physicalStatistics.length);
      for (const stat of ['eyes', 'muscles', 'dantian']) {
        const consume = buttons(orb).find((button) => button.key === `consume-${stat}`);
        if (!consume) throw new Error('Missing physical stat choice');
        expect(consume.disabled).toBe(false);
        consume.onClick();
      }
      expect(buttons(orb).every((button) => button.disabled)).toBe(true);
      stale.onClick();
      expect(store.getState().gameData.flags[flag(orb.name) + 'consumed']).toBe(3);
      expect(count(orb)).toBe(1);
    }
    const after = store.getState().player.player.physicalStats;
    for (const stat of physicalStatistics) {
      expect(after[stat] - before[stat]).toBe(
        ['eyes', 'muscles', 'dantian'].includes(stat) ? 2 : 0,
      );
    }
  });

  it('respects usage restrictions and cannot consume an orb twice', () => {
    const { store, buttons, count } = makeHarness();
    store.dispatch(addItem({ name: guidingLightFragment.name, stacks: 10 }));
    buttons(guidingLightFragment, true)[0].onClick();
    expect(count(guidingLightFragment)).toBe(10);
    buttons(guidingLightFragment)[0].onClick();
    buttons(guidingLightOrb, true)[0].onClick();
    expect(count(guidingLightOrb)).toBe(1);
    const consume = buttons(guidingLightOrb)[0];
    consume.onClick();
    consume.onClick();
    expect(count(guidingLightOrb)).toBe(0);
    expect(store.getState().gameData.flags[flag(guidingLightOrb.name) + 'consumed']).toBe(1);
  });
});
