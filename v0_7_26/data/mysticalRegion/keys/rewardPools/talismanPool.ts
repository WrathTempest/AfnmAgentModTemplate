import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { talismanEnchantments } from '../../../enchantment/talisman/talismanEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const talismanPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Talisman Enchantment (' + realmToTier[realm] + ')',
      rarity: 'qitouched',
      rewards: [
        ...talismanEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
