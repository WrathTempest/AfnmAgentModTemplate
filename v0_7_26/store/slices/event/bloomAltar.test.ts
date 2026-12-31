import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../..';
import { applyBloomAltar } from '../../bloomAltarAction';
import { setFlags } from '../gameDataSlice';
import { updateCalendar } from '../calendarSlice';
import { addItem } from '../inventorySlice';
import { updatePlayer } from '../playerSlice';
import { crossedChambersRobes } from '../../../data/items/clothing/crossedChambersRobe';
import { hollowJadeHeartV } from '../../../data/items/talisman/hollowJadeHeart';
import {
  bloomAltarNextUse,
  bloomAltarUnlocked,
  buildBloomImbuedItem,
  buildBloomCleansedItem,
  bloomCleansingAltarNextUse,
} from '../../../util/bloomAltar';
import { getFullItem } from '../../../util/getFullItem';
import { bloomCorruption } from '../../../data/mine/yuMai/bloomCorruption';
import { corruptionMap } from '../../../data/items/corruptions';
import { getCorruptionName } from '../../../util/itemCorruption';
import { previewEquipmentCorruption } from '../../../util/applyEquipmentCorruption';
import { getItemKey, itemsMatch } from '../../../util/itemMatching';
import type { InventoryItemState } from '../../../types/reduxState';

const gear: InventoryItemState = {
  name: crossedChambersRobes[0].name,
  stacks: 2,
  hiddenPotential: 2,
  harmonyAugment: { type: 'forge', quality: 3 },
  attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
};

const makeStore = (nextUse = 0, unlocked = 1) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(setFlags({ [bloomAltarUnlocked]: unlocked, [bloomAltarNextUse]: nextUse }));
  store.dispatch(updateCalendar({ ...store.getState().calendar, year: 1066, month: 1 }));
  return store;
};

describe('Bloom altar building', () => {
  it('restores corruption from its key and keeps different corruptions distinct', () => {
    corruptionMap['Test Corruption'] = {
      ...corruptionMap['Bloom Corruption'],
      name: 'Test Corruption',
    };
    try {
      const bloomItem = { ...gear, corruption: 'Bloom Corruption' };
      const otherItem = { ...gear, corruption: 'Test Corruption' };
      expect(getFullItem(bloomItem).corruption).toEqual(corruptionMap['Bloom Corruption']);
      expect(getFullItem(otherItem).corruption).toEqual(corruptionMap['Test Corruption']);
      expect(itemsMatch(bloomItem, otherItem)).toBe(false);
      expect(getItemKey(bloomItem)).not.toBe(getItemKey(otherItem));
      expect(itemsMatch(bloomItem, gear)).toBe(false);
      expect(itemsMatch(bloomItem, getFullItem(bloomItem))).toBe(true);
      expect(getItemKey(bloomItem)).toBe(getItemKey(getFullItem(bloomItem)));
      const store = makeStore();
      store.dispatch(addItem(getFullItem(bloomItem)));
      store.dispatch(addItem(getFullItem(otherItem)));
      expect(store.getState().inventory.items).toHaveLength(2);
      expect(store.getState().inventory.items.map((item) => item.corruption)).toEqual([
        'Bloom Corruption',
        'Test Corruption',
      ]);
      expect(
        store.getState().inventory.items.map((item) => getFullItem(item).corruption?.name),
      ).toEqual(['Bloom Corruption', 'Test Corruption']);
      expect(buildBloomImbuedItem(otherItem)).toBeUndefined();
    } finally {
      delete corruptionMap['Test Corruption'];
    }
  });
  it('rejects native Bloom corruption before adding quality or spending the annual use', () => {
    const store = makeStore();
    const native = { name: hollowJadeHeartV.name, stacks: 1 };
    expect(itemsMatch(native, getFullItem(native))).toBe(true);
    expect(getItemKey(native)).toBe(getItemKey(getFullItem(native)));
    store.dispatch(addItem(native));
    store.dispatch(applyBloomAltar(getFullItem(native)));
    expect(store.getState().inventory.items).toEqual([native]);
    expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(0);
  });

  it('replaces one inventory copy, preserves upgrades, and records a twelve-month cooldown', () => {
    const store = makeStore();
    store.dispatch(addItem(gear));
    store.dispatch(applyBloomAltar(getFullItem(gear)));
    expect(store.getState().gameEvent.gameEvent).toBeUndefined();
    const inventory = store.getState().inventory.items;
    expect(inventory.find((entry) => itemsMatch(entry, gear))?.stacks).toBe(1);
    const treated = inventory.find((entry) => entry.corruption);
    expect(treated).toEqual({
      ...gear,
      stacks: 1,
      corruption: 'Bloom Corruption',
      harmonyAugment: { type: 'forge', quality: 8 },
    });
    expect(getFullItem(treated).corruption).toBeDefined();
    expect(getItemKey(treated!)).not.toBe(getItemKey(gear));
    expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(1066 * 12 + 13);
  });

  it.each([
    { nextUse: 1066 * 12 + 2, allowed: false },
    { nextUse: 1066 * 12 + 1, allowed: true },
  ])('enforces the exact cooldown boundary: $allowed', ({ nextUse, allowed }) => {
    const store = makeStore(nextUse);
    store.dispatch(addItem({ ...gear, stacks: 1 }));
    store.dispatch(applyBloomAltar(getFullItem(gear)));
    expect(store.getState().inventory.items.some((entry) => entry.corruption)).toBe(allowed);
    expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(
      allowed ? 1066 * 12 + 13 : nextUse,
    );
  });

  it('replaces frozen equipped gear and its saved loadout without mutating the old state', () => {
    const store = makeStore();
    const equipped = { ...gear, stacks: 1 };
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        clothing: equipped,
        storedEquipmentLoadouts: [
          {
            id: 'altar',
            name: 'Altar',
            equipment: {
              clothing: equipped,
              talismans: [],
              artefacts: [],
            },
          },
        ],
      }),
    );
    const before = store.getState().player.player;
    expect(Object.isFrozen(before)).toBe(true);
    expect(() => store.dispatch(applyBloomAltar(getFullItem(equipped), true))).not.toThrow();
    const after = store.getState().player.player;
    expect(before.clothing?.corruption).toBeUndefined();
    expect(after.clothing).toEqual(buildBloomImbuedItem(equipped));
    expect(after.storedEquipmentLoadouts?.[0].equipment.clothing).toEqual(after.clothing);
    expect(store.getState().inventory.items).toHaveLength(0);
  });

  it('rejects an already treated item without charging the cooldown', () => {
    const store = makeStore();
    const treated = { ...gear, stacks: 1, corruption: 'Bloom Corruption' };
    store.dispatch(addItem(treated));
    store.dispatch(applyBloomAltar(getFullItem(treated)));
    expect(store.getState().inventory.items).toEqual([treated]);
    expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(0);
  });

  it('cannot use a locked altar or transform an item the player does not own', () => {
    for (const unlocked of [0, 1]) {
      const store = makeStore(0, unlocked);
      if (!unlocked) store.dispatch(addItem(gear));
      const before = store.getState().inventory.items;
      store.dispatch(applyBloomAltar(getFullItem(gear)));
      expect(store.getState().inventory.items).toEqual(before);
      expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(0);
    }
  });
});

describe('stripped innate corruption', () => {
  it('survives serialisation, resolved inventory insertion, and item matching', () => {
    const native = { name: hollowJadeHeartV.name, stacks: 1 };
    const stripped = { ...native, corruption: null };
    const restored = getFullItem(JSON.parse(JSON.stringify(stripped)));
    expect(restored.corruption).toBeNull();
    expect(getCorruptionName(restored.corruption)).toBeNull();
    expect(itemsMatch(stripped, restored)).toBe(true);
    expect(itemsMatch(native, stripped)).toBe(false);
    expect(getItemKey(native)).not.toBe(getItemKey(stripped));
    expect(getItemKey(stripped)).toBe(getItemKey(restored));
    const store = makeStore();
    store.dispatch(addItem(native));
    store.dispatch(addItem(restored));
    expect(store.getState().inventory.items).toHaveLength(2);
    expect(store.getState().inventory.items[1].corruption).toBeNull();
    expect(getFullItem(store.getState().inventory.items[1]).corruption).toBeNull();
  });

  it('does not apply native corruption in combat after stripping', () => {
    const store = makeStore();
    const native = { name: hollowJadeHeartV.name, stacks: 1 };
    const player = { ...store.getState().player.player, talismans: [native] };
    expect(previewEquipmentCorruption(player, {}, false)).toHaveLength(1);
    expect(
      previewEquipmentCorruption(
        { ...player, talismans: [{ ...native, corruption: null }] },
        {},
        false,
      ),
    ).toEqual([]);
  });
});

describe('Bloom cleansing altar', () => {
  const native: InventoryItemState = {
    ...gear,
    name: hollowJadeHeartV.name,
    harmonyAugment: { type: 'forge', quality: 7 },
  };

  it('cleanses one native item, preserves its other upgrades, and uses a separate cooldown', () => {
    const store = makeStore(1066 * 12 + 13);
    store.dispatch(addItem(native));
    const result = store.dispatch(applyBloomAltar(getFullItem(native), false, 'cleanse'));
    expect(result).toEqual({
      ...native,
      stacks: 1,
      corruption: null,
      harmonyAugment: { type: 'forge', quality: 2 },
    });
    expect(store.getState().inventory.items.find((item) => itemsMatch(item, native))?.stacks).toBe(
      1,
    );
    expect(getFullItem(result).corruption).toBeNull();
    expect(store.getState().gameData.flags[bloomCleansingAltarNextUse]).toBe(1066 * 12 + 13);
    expect(store.getState().gameData.flags[bloomAltarNextUse]).toBe(1066 * 12 + 13);
    expect(store.dispatch(applyBloomAltar(native, false, 'cleanse'))).toBeUndefined();
    store.dispatch(updateCalendar({ ...store.getState().calendar, year: 1067, month: 1 }));
    expect(store.dispatch(applyBloomAltar(native, false, 'cleanse'))).toBeDefined();
  });

  it('cleanses applied Bloom corruption and allows exactly five quality', () => {
    const item = {
      ...gear,
      corruption: bloomCorruption.name,
      harmonyAugment: { type: 'forge', quality: 5 },
    } satisfies InventoryItemState;
    const result = buildBloomCleansedItem(item);
    expect(result?.harmonyAugment?.quality).toBe(0);
    expect(getFullItem(result).corruption).toBeNull();
    expect(
      itemsMatch(result, {
        ...item,
        corruption: undefined,
        harmonyAugment: { type: 'forge', quality: 0 },
      }),
    ).toBe(true);
  });

  it('rejects insufficient quality, clean items, locked altars and unowned items without spending the cooldown', () => {
    const store = makeStore();
    const low = {
      ...native,
      harmonyAugment: { type: 'forge', quality: 4 },
    } satisfies InventoryItemState;
    store.dispatch(addItem(low));
    store.dispatch(addItem(gear));
    expect(store.dispatch(applyBloomAltar(low, false, 'cleanse'))).toBeUndefined();
    expect(store.dispatch(applyBloomAltar(gear, false, 'cleanse'))).toBeUndefined();
    expect(store.dispatch(applyBloomAltar(native, false, 'cleanse'))).toBeUndefined();
    expect(store.getState().gameData.flags[bloomCleansingAltarNextUse]).toBeUndefined();
    const locked = makeStore(0, 0);
    locked.dispatch(addItem(native));
    expect(locked.dispatch(applyBloomAltar(native, false, 'cleanse'))).toBeUndefined();
    expect(locked.getState().gameData.flags[bloomCleansingAltarNextUse]).toBeUndefined();
  });

  it('updates equipped native items and saved loadouts', () => {
    const store = makeStore();
    const equipped = { ...native, stacks: 1 };
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        talismans: [equipped],
        storedEquipmentLoadouts: [
          { id: 'cleanse', name: 'Cleanse', equipment: { talismans: [equipped], artefacts: [] } },
        ],
      }),
    );
    const result = store.dispatch(applyBloomAltar(getFullItem(equipped), true, 'cleanse'));
    expect(result).toBeDefined();
    const player = store.getState().player.player;
    expect(player.talismans[0]).toEqual(result);
    expect(player.storedEquipmentLoadouts?.[0].equipment.talismans[0]).toEqual(result);
    expect(previewEquipmentCorruption(player, {}, false)).toEqual([]);
  });
});
