/**
 * Computes the raw shop price for an item, before any in-shop overrides.
 *
 * Extracted from ShopComponent so the cost formula can be unit-tested
 * independent of the component. The math MUST stay identical to the
 * in-component implementation, otherwise the displayed price diverges
 * from the spirit-stone/favour cost the player actually pays. The
 * display formula on the shop row is the only place this price is
 * shown, but the same number is what the player is charged when they
 * confirm a purchase, so a regression here is both visual and economic.
 *
 * `valueTier` semantics: the data files use `valueTier: 0` to mean
 * "no value tier override" (see `src/data/items/flames/sectCraftingFlame.ts`
 * and the existing `getItemCost` utility in `src/util/getItemCost.ts`,
 * which both treat `valueTier === 0` and `valueTier === undefined` as
 * the neutral multiplier of 1). A plain `?? 1` is wrong because
 * `0 ?? 1 === 0`, which would zero out the entire cost and let the
 * ShopComponent's `cost <= 0` render guard hide the item entirely
 * (issue #8854: the Nine Mountain Disciple Flame vanished from the
 * Sect Favour Exchange).
 */
import type { Item, ItemCostMap } from '../../types/item';
import { rarities, rarityCostScaling } from '../../types/rarity';
import { realmScaling } from '../../types/realm';
import { getItemCostMult } from '../../util/getItemCost';

/**
 * Whether an item may be sold through the shop or an auction.
 *
 * Items with `valueTier: 0` are the "not sellable" marker the codebase
 * has used since the market and auction screens were first built: see
 * `src/screens/MarketScreen.tsx` (`.filter((e) => e.valueTier !== 0)` on
 * the player's sellable inventory) and
 * `src/screens/auction/AuctionItemSelectionDialog.tsx`
 * (`item.valueTier === 0 || item.kind === 'trophy' || ...`). They show
 * up in BUY contexts because the cost formula historically zeroed their
 * price and the player could never reach the render guard for them;
 * after the issue #8854 fix the cost formula now treats `valueTier: 0`
 * as a neutral multiplier, so this helper exists to preserve the SELL
 * convention explicitly. Tokens require an explicit positive value tier
 * so currency tokens stay out of spirit stone sales. Battle treasures are
 * protected because they are equipped in combat loadouts and could be lost
 * permanently if sold.
 */
export const isShopItemSellable = (item: Item): boolean =>
  item.valueTier !== 0 &&
  (item.kind !== 'token' || (item.valueTier ?? 0) > 0) &&
  item.kind !== 'pillar_pattern' &&
  item.kind !== 'battle_treasure';

export const getShopItemCost = (
  item: Item,
  valueMap: ItemCostMap,
  costMultiplier: number,
  valueModifier: number,
  charismaDiscount: number,
): number => {
  let cost = Math.floor(
    valueMap[item.kind] *
      (item.realm === 'any' ? realmScaling['bodyForging'] : realmScaling[item.realm]) *
      rarityCostScaling[item.rarity] *
      (item.valueTier && item.valueTier > 0 ? item.valueTier : 1) *
      costMultiplier *
      valueModifier *
      charismaDiscount *
      (item.enchantment ? 1 + (rarities.indexOf(item.enchantment.rarity) + 1) * 0.075 : 1) *
      (item.harmonyAugment?.quality ? 1 + item.harmonyAugment.quality * 0.15 : 1) *
      getItemCostMult(item.name),
  );
  if (isNaN(cost)) {
    cost = 1;
  }
  if (item.realm === 'mundane') {
    cost = Math.ceil(cost / 10);
  }
  return cost;
};
