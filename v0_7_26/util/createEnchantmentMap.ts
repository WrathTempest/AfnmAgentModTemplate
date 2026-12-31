import { Enchantment, EnchantmentMap } from '../types/item';
import type { Rarity } from '../types/rarity';

export const createEnchantmentMap = <T extends Enchantment>(
  enchantments: T[],
): EnchantmentMap<T> => {
  return enchantments.reduce(function (map, obj) {
    if (!map[obj.realm]) {
      map[obj.realm] = {} as Record<Rarity, T>;
    }
    map[obj.realm][obj.rarity] = obj;
    return map;
  }, {} as EnchantmentMap<T>);
};
