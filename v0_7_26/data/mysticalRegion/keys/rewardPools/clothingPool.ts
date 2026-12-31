import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { clothingEnchantments } from '../../../enchantment/clothing/clothingEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const clothingPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Clothing Enchantment (' + realmToTier[realm] + ')',
      rarity: 'qitouched',
      rewards: [
        ...clothingEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
