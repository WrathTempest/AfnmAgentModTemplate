import { getEquippedFlames } from '../../util/equippedFlames';
import { Item, ItemDesc } from '../../types/item';
import { InventoryState } from '../../types/reduxState';

export interface ShopHeldCountPlayer {
  clothing: ItemDesc | undefined;
  talismans: (ItemDesc | undefined)[];
  artefacts: (ItemDesc | undefined)[];
  cauldron: ItemDesc | undefined;
  flame: ItemDesc | undefined;
  supportFlame?: ItemDesc;
  extraFlames?: ItemDesc[];
  mount: ItemDesc | undefined;
}

const getEquippedItemsOfKind = (
  item: Item,
  player: ShopHeldCountPlayer,
): (ItemDesc | undefined)[] => {
  if (item.kind === 'clothing') return [player.clothing];
  if (item.kind === 'talisman') return player.talismans;
  if (item.kind === 'artefact') return player.artefacts;
  if (item.kind === 'cauldron') return [player.cauldron];
  if (item.kind === 'flame') return getEquippedFlames(player);
  if (item.kind === 'mount') return [player.mount];
  return [];
};

// A loadout only records which items to equip, so it holds no copies of its own.
export const getShopItemHeldCount = (
  item: Item,
  inventory: InventoryState,
  player: ShopHeldCountPlayer,
): number => {
  const inventoryStacks = inventory.items.reduce(
    (total, held) => total + (held.name === item.name ? held.stacks : 0),
    0,
  );
  const equippedCount = getEquippedItemsOfKind(item, player).filter((equipped) =>
    equipped?.name === item.name,
  ).length;

  return inventoryStacks + equippedCount;
};
