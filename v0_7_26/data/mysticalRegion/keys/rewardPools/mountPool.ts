import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { mountEnchantments } from '../../../enchantment/mount/mountEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const mountPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Mount Enchantment (' + realmToTier[realm] + ')',
      rarity: 'qitouched',
      rewards: [
        ...mountEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
