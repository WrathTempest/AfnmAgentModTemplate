import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { condensationArtEnchantments } from '../../../enchantment/condensationArt/condensationArtEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const condensationArtPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Condensation Art Enchantment (' + realmToTier[realm] + ')',
      rarity: 'resplendent',
      rewards: [
        ...condensationArtEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
