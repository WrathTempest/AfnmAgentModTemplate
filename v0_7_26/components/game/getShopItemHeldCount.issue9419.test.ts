// Regression for #9419: loadout references must never raise the "Held N" count.

import { describe, expect, it } from 'vitest';
import { getShopItemHeldCount, ShopHeldCountPlayer } from './getShopItemHeldCount';
import type { Item, ItemDesc } from '../../types/item';
import type { InventoryState } from '../../types/reduxState';
import type { StoredEquipmentLoadout } from '../../types/entity';

type PlayerWithLoadouts = ShopHeldCountPlayer & {
  storedEquipmentLoadouts: StoredEquipmentLoadout[];
};

const makeItem = (name: string, kind: Item['kind'] = 'cauldron'): Item =>
  ({
    kind,
    name,
    stacks: 1,
    rarity: 'mundane',
    realm: 'meridianOpening',
  }) as Item;

const emptyInventory = (): InventoryState => ({
  items: [],
  storage: [],
  recipes: [],
  money: 0,
  favour: 0,
});

const emptyPlayer = (): ShopHeldCountPlayer => ({
  clothing: undefined,
  talismans: [],
  artefacts: [],
  cauldron: undefined,
  flame: undefined,
  mount: undefined,
});

const makeLoadout = (id: string, cauldron: ItemDesc): StoredEquipmentLoadout => ({
  name: id,
  id,
  equipment: {
    cauldron,
    talismans: [],
    artefacts: [],
  },
});

describe('getShopItemHeldCount (issue #9419: loadouts are mappings, not storage)', () => {
  it('counts one equipped piece once no matter how many loadouts reference it', () => {
    const cauldron = makeItem('Empowering Cauldron');
    const equipped = { name: 'Empowering Cauldron' };
    const player: PlayerWithLoadouts = {
      ...emptyPlayer(),
      cauldron: equipped,
      storedEquipmentLoadouts: [makeLoadout('a', equipped), makeLoadout('b', equipped)],
    };

    expect(getShopItemHeldCount(cauldron, emptyInventory(), player)).toBe(1);
  });

  it('counts nothing for an item that only a loadout references', () => {
    const cauldron = makeItem('Empowering Cauldron');
    const player: PlayerWithLoadouts = {
      ...emptyPlayer(),
      storedEquipmentLoadouts: [makeLoadout('a', { name: 'Empowering Cauldron' })],
    };

    expect(getShopItemHeldCount(cauldron, emptyInventory(), player)).toBe(0);
  });

  it('ignores loadouts that hold distinct references with the same name', () => {
    const cauldron = makeItem('Empowering Cauldron');
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [{ name: 'Empowering Cauldron', stacks: 1 }],
    };
    const player: PlayerWithLoadouts = {
      ...emptyPlayer(),
      storedEquipmentLoadouts: [
        makeLoadout('a', { name: 'Empowering Cauldron' }),
        makeLoadout('b', { name: 'Empowering Cauldron' }),
      ],
    };

    expect(getShopItemHeldCount(cauldron, inventory, player)).toBe(1);
  });

  it('counts bag stacks plus the equipped piece and nothing from loadouts', () => {
    const cauldron = makeItem('Empowering Cauldron');
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [{ name: 'Empowering Cauldron', stacks: 2 }],
    };
    const player: PlayerWithLoadouts = {
      ...emptyPlayer(),
      cauldron: { name: 'Empowering Cauldron' },
      storedEquipmentLoadouts: [makeLoadout('a', { name: 'Empowering Cauldron' })],
    };

    expect(getShopItemHeldCount(cauldron, inventory, player)).toBe(3);
  });
});
