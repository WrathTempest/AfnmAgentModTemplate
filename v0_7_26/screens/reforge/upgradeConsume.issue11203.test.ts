// Regression test for issue #11203: calamity shard loses favourite when upgraded.

import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { addPinnedReforgeItem } from '../../store/slices/characterUiPreferencesSlice';
import {
  monkeyKingsStaffIII,
  rustedMonkeyKingsStaff,
  rustedMonkeyKingsStaffII,
} from '../../data/items/artefacts/monkeyKingsStaff';
import { makePinnedReforgeItem } from './reforgePinUtils';
import {
  buildReforgeResultItem,
  buildRetargetResultItem,
  buildUpgradeResultItem,
  deriveUpgradeRequirements,
} from './equipmentUpgradeUtils';
import { potentialConsume } from './potentialConsume';
import { retargetConsume } from './retargetConsume';
import { addItem, toggleFavoriteItem } from '../../store/slices/inventorySlice';
import { calamityShard, calamityShardII } from '../../data/items/artefacts/calamityShard';
import type { HarmonyAugment } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';
import { getItemKey } from '../../util/itemMatching';
import { findOwnedUpgradeItem, upgradeConsume } from './upgradeConsume';
import { PlayerEntity } from '../../types';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const buildBaseItem = () =>
  getFullItem({
    name: calamityShard.name,
    stacks: 1,
    hiddenPotential: 0,
  });

const buildPlayer = (): PlayerEntity =>
  ({ artefacts: [], talismans: [] }) as unknown as PlayerEntity;

describe('reforge pins (issue #16238)', () => {
  it('keeps the pin through Rusty Stick, Rusted Monkey Staff and Monkey Fighting Staff', () => {
    const store = buildStore();
    store.dispatch(addItem(rustedMonkeyKingsStaff));
    store.dispatch(addPinnedReforgeItem(makePinnedReforgeItem(rustedMonkeyKingsStaff, 'upgrade')));
    for (const name of [rustedMonkeyKingsStaff.name, rustedMonkeyKingsStaffII.name]) {
      const state = store.getState();
      const owned = state.inventory.items.find((entry) => entry.name === name);
      if (!owned) throw new Error('Missing staff');
      const item = getFullItem(owned);
      const target = buildUpgradeResultItem(item);
      if (!target) throw new Error('Missing upgrade');
      const { resultItem: upgrade } = deriveUpgradeRequirements(item, target, {});
      upgradeConsume(
        { item, upgrade, costItems: [], source: 'inventory' },
        store.dispatch,
        state.inventory,
        state.player.player,
        {},
        [],
        state.characterUiPreferences.pinnedReforgeItems,
      );
    }
    const state = store.getState();
    const staff = state.inventory.items.find((entry) => entry.name === monkeyKingsStaffIII.name);
    if (!staff) throw new Error('Missing Monkey Fighting Staff');
    expect(state.characterUiPreferences.pinnedReforgeItems).toEqual([
      makePinnedReforgeItem(getFullItem(staff), 'upgrade'),
    ]);
  });

  it.each([1, 2])('updates only the reforge pin with %i potential remaining', (hiddenPotential) => {
    const store = buildStore();
    const item = getFullItem({ name: monkeyKingsStaffIII.name, stacks: 1, hiddenPotential });
    const potentialUnlocked = buildReforgeResultItem(item);
    const otherPin = makePinnedReforgeItem(item, 'upgrade');
    store.dispatch(addItem(item));
    store.dispatch(addPinnedReforgeItem(otherPin));
    store.dispatch(addPinnedReforgeItem(makePinnedReforgeItem(item, 'reforge')));
    const state = store.getState();
    potentialConsume(
      { item, potentialUnlocked, costItems: [] },
      store.dispatch,
      state.inventory,
      state.player.player,
      {},
      [],
      state.characterUiPreferences.pinnedReforgeItems,
    );
    expect(store.getState().characterUiPreferences.pinnedReforgeItems).toEqual(
      hiddenPotential === 1
        ? [otherPin]
        : [otherPin, makePinnedReforgeItem(potentialUnlocked, 'reforge')],
    );
  });

  it('moves only the retarget pin to the new harmony', () => {
    const store = buildStore();
    const item = getFullItem({
      name: monkeyKingsStaffIII.name,
      stacks: 1,
      harmonyAugment: { type: 'formless', quality: 2 },
    });
    const retargeted = buildRetargetResultItem(item, 'captivatingCadence');
    if (!retargeted) throw new Error('Expected a retargeted staff');
    const otherPin = makePinnedReforgeItem(item, 'reforge');
    store.dispatch(addItem(item));
    store.dispatch(addPinnedReforgeItem(otherPin));
    store.dispatch(addPinnedReforgeItem(makePinnedReforgeItem(item, 'retarget')));
    const state = store.getState();
    retargetConsume(
      { item, retargeted, costItems: [] },
      store.dispatch,
      state.inventory,
      state.player.player,
      {},
      [],
      state.characterUiPreferences.pinnedReforgeItems,
    );
    expect(store.getState().characterUiPreferences.pinnedReforgeItems).toEqual([
      otherPin,
      makePinnedReforgeItem(retargeted, 'retarget'),
    ]);
  });

  it('moves only the selected exact pin for the staff to the next realm', () => {
    const store = buildStore();
    const otherPin = makePinnedReforgeItem(rustedMonkeyKingsStaffII, 'upgrade');
    const item = getFullItem({
      name: rustedMonkeyKingsStaffII.name,
      stacks: 1,
      harmonyAugment: { type: 'formless', quality: 2 },
    });
    store.dispatch(addItem(item));
    store.dispatch(addPinnedReforgeItem(otherPin));
    store.dispatch(addPinnedReforgeItem(makePinnedReforgeItem(item, 'upgrade')));
    const state = store.getState();
    upgradeConsume(
      { item, upgrade: monkeyKingsStaffIII, costItems: [], source: 'inventory' },
      store.dispatch,
      state.inventory,
      buildPlayer(),
      {},
      [],
      state.characterUiPreferences.pinnedReforgeItems,
    );
    expect(store.getState().characterUiPreferences.pinnedReforgeItems).toEqual([
      otherPin,
      makePinnedReforgeItem(monkeyKingsStaffIII, 'upgrade'),
    ]);
  });
});

describe('upgradeConsume preserves favourite across upgrade (issue #11203)', () => {
  it('keeps the new Calamity Shard (III) favourited after upgrading one stack', () => {
    const store = buildStore();
    const oldKey = getItemKey(buildBaseItem());
    const newKey = getItemKey(getFullItem({ name: calamityShardII.name, stacks: 1 }));

    store.dispatch(toggleFavoriteItem(oldKey));

    upgradeConsume(
      {
        item: buildBaseItem(),
        upgrade: getFullItem({ name: calamityShardII.name, stacks: 1 }),
        costItems: [],
        source: 'inventory',
      },
      store.dispatch,
      { items: [], storage: [] },
      buildPlayer(),
      {},
      store.getState().inventory.favoritedItems ?? [],
      [],
    );

    const favorited = store.getState().inventory.favoritedItems ?? [];
    expect(favorited).toContain(newKey);
  });

  it('keeps the new Calamity Shard (III) favourited when its key was already in the favourites list', () => {
    const store = buildStore();
    const oldKey = getItemKey(buildBaseItem());
    const newKey = getItemKey(getFullItem({ name: calamityShardII.name, stacks: 1 }));

    store.dispatch(toggleFavoriteItem(oldKey));
    store.dispatch(toggleFavoriteItem(newKey));

    upgradeConsume(
      {
        item: buildBaseItem(),
        upgrade: getFullItem({ name: calamityShardII.name, stacks: 1 }),
        costItems: [],
        source: 'inventory',
      },
      store.dispatch,
      { items: [], storage: [] },
      buildPlayer(),
      {},
      store.getState().inventory.favoritedItems ?? [],
      [],
    );

    const favorited = store.getState().inventory.favoritedItems ?? [];
    expect(favorited).toContain(newKey);
  });

  it('keeps the upgraded equipped item favorited when its key was already favorited', () => {
    const store = buildStore();
    const baseItem = buildBaseItem();
    const upgradedItem = getFullItem({ name: calamityShardII.name, stacks: 1 });
    const oldKey = getItemKey(baseItem);
    const newKey = getItemKey(upgradedItem);

    store.dispatch(toggleFavoriteItem(oldKey));
    store.dispatch(toggleFavoriteItem(newKey));

    upgradeConsume(
      {
        item: baseItem,
        upgrade: upgradedItem,
        costItems: [],
        source: 'equipped',
      },
      store.dispatch,
      store.getState().inventory,
      { ...store.getState().player.player, artefacts: [baseItem] },
      {},
      store.getState().inventory.favoritedItems ?? [],
      [],
    );

    expect(store.getState().inventory.favoritedItems).toContain(newKey);
  });
});

describe('upgradeConsume respects the selected item source (issue #11636)', () => {
  it('upgrades the inventory copy without replacing an identical equipped item', () => {
    const store = buildStore();
    const baseItem = buildBaseItem();
    store.dispatch(addItem({ ...baseItem, stacks: 1 }));

    const player = { ...store.getState().player.player, artefacts: [baseItem] };
    const equippedBeforeUpgrade = store.getState().player.player.artefacts;

    upgradeConsume(
      {
        item: baseItem,
        upgrade: getFullItem({ name: calamityShardII.name, stacks: 1 }),
        costItems: [],
        source: 'inventory',
      },
      store.dispatch,
      store.getState().inventory,
      player,
      {},
    );

    const inventoryItems = store.getState().inventory.items;
    expect(inventoryItems.some((item) => item.name === calamityShard.name)).toBe(false);
    expect(inventoryItems.some((item) => item.name === calamityShardII.name)).toBe(true);
    expect(store.getState().player.player.artefacts).toEqual(equippedBeforeUpgrade);
  });
});

describe('findOwnedUpgradeItem (issue #11636)', () => {
  it('selects the harmony item that was created instead of a non-harmony copy', () => {
    const store = buildStore();
    const harmonyAugment: HarmonyAugment = { type: 'formless', quality: 2 };
    const harmonyItem = getFullItem({
      name: calamityShardII.name,
      stacks: 1,
      harmonyAugment,
      hiddenPotential: 0,
    });
    store.dispatch(addItem({ name: calamityShardII.name, stacks: 1, hiddenPotential: 0 }));
    store.dispatch(
      addItem({
        name: calamityShardII.name,
        stacks: 1,
        harmonyAugment,
        hiddenPotential: 0,
      }),
    );

    const ownedItem = findOwnedUpgradeItem(
      harmonyItem,
      buildPlayer(),
      store.getState().inventory.items,
      'inventory',
    );

    expect(ownedItem?.item.harmonyAugment).toEqual(harmonyAugment);
    expect(ownedItem?.source).toBe('inventory');
  });

  it('returns no selection when the upgraded item is neither equipped nor in inventory', () => {
    const store = buildStore();
    const harmonyItem = getFullItem({
      name: calamityShardII.name,
      stacks: 1,
      harmonyAugment: { type: 'formless', quality: 2 },
      hiddenPotential: 0,
    });
    store.dispatch(addItem({ name: calamityShardII.name, stacks: 1, hiddenPotential: 0 }));

    const ownedItem = findOwnedUpgradeItem(
      harmonyItem,
      buildPlayer(),
      store.getState().inventory.items,
      'inventory',
    );

    expect(ownedItem).toBeUndefined();
  });

  it('selects an equipped harmony item when no matching inventory copy exists', () => {
    const harmonyItem = getFullItem({
      name: calamityShardII.name,
      stacks: 1,
      harmonyAugment: { type: 'formless', quality: 2 },
      hiddenPotential: 0,
    });
    const player = { ...buildPlayer(), artefacts: [harmonyItem] };

    const ownedItem = findOwnedUpgradeItem(harmonyItem, player, [], 'inventory');

    expect(ownedItem?.item.harmonyAugment).toEqual(harmonyItem.harmonyAugment);
    expect(ownedItem?.source).toBe('equipped');
  });
});
