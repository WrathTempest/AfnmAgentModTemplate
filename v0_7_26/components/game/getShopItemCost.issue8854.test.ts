/**
 * Regression test for issue #8854:
 *   "Crafting flame missing in sect exchange"
 *
 * The Nine Mountain Disciple Flame (sectCraftingFlame) is stock in the
 * Sect Favour Exchange's bodyForging pool, but the player reported it
 * was not showing up in the shop. The flame carries `valueTier: 0` to
 * mean "no value tier override" (matching every other flame in the
 * game); the shop's price formula used `valueTier ?? 1` for the
 * multiplier, which evaluates `0 ?? 1` to `0`, which zeroed the entire
 * cost, after which the ShopComponent's `cost <= 0` render guard hid
 * the item.
 *
 * The cost-formula fix is to treat `valueTier: 0` and `valueTier: undefined`
 * the same way as the existing `getItemCost` utility in
 * `src/util/getItemCost.ts` already does: use a neutral multiplier of 1
 * whenever the tier is missing or non-positive.
 *
 * A separate concern the fix must not regress: `valueTier: 0` is also the
 * codebase-wide marker for items that should NOT appear in SELL contexts
 * (see `MarketScreen.tsx` and `AuctionItemSelectionDialog.tsx`). The cost
 * formula being neutral now means a `valueTier: 0` item would compute a
 * positive SELL price too, so `isShopItemSellable` exists as the explicit
 * SELL filter that the ShopComponent consults before computing a cost.
 */

import { describe, expect, it } from 'vitest';
import { buyItemCostMap } from '../../types/item';
import { sectCraftingFlame } from '../../data/items/flames/sectCraftingFlame';
import { jadeCanopy } from '../../data/items/battleTreasures/jadeCanopy';
import { getShopItemCost, isShopItemSellable } from './getShopItemCost';

describe('ShopComponent cost calculation (issue #8854)', () => {
  it('does not zero out the cost when an item has valueTier: 0', () => {
    // The flame carries valueTier: 0 to mean "no value tier override".
    // Any non-zero base cost should stay non-zero.
    expect(sectCraftingFlame.valueTier).toBe(0);

    const cost = getShopItemCost(
      sectCraftingFlame,
      buyItemCostMap,
      0.55, // sectFavourExchange.costMultiplier
      0.1, // the flame's valueModifier in the bodyForging pool
      1, // no charisma discount
    );

    expect(cost).toBeGreaterThan(0);
  });

  it('matches the cost the price formula yields for the flame under the bodyForging valueModifier', () => {
    // Sanity check: the cost lands in the same ballpark as the existing
    // issue #8192 expectations (the flame in the Sect Favour Exchange
    // should be affordable: roughly an order of magnitude under the
    // unmodified base cost, not zero).
    const unmodifiedCost = getShopItemCost(
      sectCraftingFlame,
      buyItemCostMap,
      0.55,
      1, // no valueModifier
      1,
    );

    expect(unmodifiedCost).toBeGreaterThan(2000);

    const actualCost = getShopItemCost(
      sectCraftingFlame,
      buyItemCostMap,
      0.55,
      0.1, // the flame's valueModifier in the bodyForging pool
      1,
    );

    expect(actualCost).toBeLessThan(unmodifiedCost / 5);
  });

  it('marks valueTier: 0 items as not sellable in the shop', () => {
    // The SELL-side of the same fix. Without this guard the cost-formula
    // change would expose unsellable items because the cost no longer
    // zeros out. Mirrors `MarketScreen.tsx` and
    // `AuctionItemSelectionDialog.tsx`, which both filter out
    // `valueTier === 0` items at the source.
    expect(isShopItemSellable(sectCraftingFlame)).toBe(false);
  });

  it('marks battle treasures as not sellable', () => {
    expect(jadeCanopy.kind).toBe('battle_treasure');
    expect(isShopItemSellable(jadeCanopy)).toBe(false);
  });

  it('marks items with a positive valueTier as sellable', () => {
    // The opposite case: ordinary items with an explicit valueTier must
    // continue to be sellable.
    const sellable = { ...sectCraftingFlame, valueTier: 3 } as typeof sectCraftingFlame;
    expect(isShopItemSellable(sellable)).toBe(true);
  });
});
