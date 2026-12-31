import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { cauldronEnchantments } from '../../../enchantment/cauldron/cauldronEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const cauldronPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Cauldron Enchantment (' + realmToTier[realm] + ')',
      rarity: 'qitouched',
      rewards: [
        ...cauldronEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
