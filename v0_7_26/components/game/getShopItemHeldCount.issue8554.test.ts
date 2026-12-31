/**
 * Regression test for issue #8554:
 * "Equipped items are not indexed for 'Held #' inside of sect favour exchange"
 *
 * In the Sect Favour Exchange (and any other `ShopComponent` in buy mode), each
 * item displays a "Held N" counter that is supposed to tell the player how many
 * copies they already own. The previous calculation only counted stacks in
 * `state.inventory.items`, so once the player equipped an item the slot on the
 * player object took over and the bag's entry was gone, leaving "Held 0". The
 * player could see that they owned the item (it was on their body) but the
 * shop still advertised the item as if they had none.
 *
 * The fix counts inventory stacks plus the equipped items of the matching kind.
 */

import { describe, expect, it } from 'vitest';
import { getShopItemHeldCount, ShopHeldCountPlayer } from './getShopItemHeldCount';
import type { Item } from '../../types/item';
import type { InventoryState } from '../../types/reduxState';

const makeItem = (name: string, kind: Item['kind'] = 'clothing', stacks = 1): Item =>
  ({
    kind,
    name,
    stacks,
    rarity: 'mundane',
    realm: 'bodyForging',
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

describe('getShopItemHeldCount (issue #8554: Held # missing equipped items)', () => {
  it('returns 0 when the item is nowhere in the inventory or equipment', () => {
    const clothing = makeItem('Outer Disciple Uniform');

    expect(getShopItemHeldCount(clothing, emptyInventory(), emptyPlayer())).toBe(0);
  });

  it('returns the inventory stack count when the item is only in the bag', () => {
    const clothing = makeItem('Outer Disciple Uniform');
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [{ name: 'Outer Disciple Uniform', stacks: 3 }],
    };

    expect(getShopItemHeldCount(clothing, inventory, emptyPlayer())).toBe(3);
  });

  it('adds the equipped item to the count even when it is no longer in the bag (regression for #8554)', () => {
    // The exact scenario from the bug report: the player bought the item from
    // the favour exchange, then equipped it. The equipped item lives on the
    // player, not in `inventory.items`, so the old code returned 0.
    const clothing = makeItem('Outer Disciple Uniform');
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [], // nothing in the bag, the item is equipped
    };
    const player: ShopHeldCountPlayer = {
      ...emptyPlayer(),
      clothing: { name: 'Outer Disciple Uniform' },
    };

    expect(getShopItemHeldCount(clothing, inventory, player)).toBe(1);
  });

  it('counts the equipped item AND the bag stacks separately', () => {
    // The bug variant where the player bought two copies, equipped one, and
    // has one left in the bag. Old code said 1; the fix should say 2.
    const clothing = makeItem('Outer Disciple Uniform');
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [{ name: 'Outer Disciple Uniform', stacks: 1 }],
    };
    const player: ShopHeldCountPlayer = {
      ...emptyPlayer(),
      clothing: { name: 'Outer Disciple Uniform' },
    };

    expect(getShopItemHeldCount(clothing, inventory, player)).toBe(2);
  });

  it('does not count an equipped item of a different kind', () => {
    // The equipped slot is for clothing; the shop item we are querying is a
    // talisman. The lookup must only add when the equipped item matches the
    // shop item, not blindly add 1 for any occupied slot.
    const talisman = makeItem('Skin of Gold Talisman', 'talisman');
    const player: ShopHeldCountPlayer = {
      ...emptyPlayer(),
      clothing: { name: 'Outer Disciple Uniform' },
    };

    expect(getShopItemHeldCount(talisman, emptyInventory(), player)).toBe(0);
  });

  it('counts same-name inventory and equipped items across item variants', () => {
    const enchantment = { kind: 'fire', rarity: 'resplendent' } as const;
    const shopItem = {
      ...makeItem('Outer Disciple Uniform'),
      enchantment,
    } as Item;
    const inventory: InventoryState = {
      ...emptyInventory(),
      items: [
        { name: 'Outer Disciple Uniform', stacks: 1 },
        {
          name: 'Outer Disciple Uniform',
          stacks: 2,
          harmonyAugment: { type: 'forge', quality: 3 },
        },
      ],
    };
    const player: ShopHeldCountPlayer = {
      ...emptyPlayer(),
      // A different enchantment and no harmony still count as the same item.
      clothing: { name: 'Outer Disciple Uniform' },
    };

    expect(getShopItemHeldCount(shopItem, inventory, player)).toBe(4);
  });
});
