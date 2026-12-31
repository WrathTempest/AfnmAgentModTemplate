import { ShopItem } from '../types';
import { getFullItem } from './getFullItem';

export const getUniqueGuildShopItems = (items: ShopItem[]): ShopItem[] => {
  const itemsByName = new Map<string, ShopItem>();

  for (const item of items) {
    const name = getFullItem(item).name;
    if (!itemsByName.has(name)) {
      itemsByName.set(name, item);
    }
  }

  return Array.from(itemsByName.values());
};
