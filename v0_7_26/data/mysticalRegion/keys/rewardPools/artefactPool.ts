import { RewardPool } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { artefactEnchantments } from '../../../enchantment/artefact/artefactEnchantments';
import { enchantmentToItemName } from '../../../items/enchantment/enchantments';

export const artefactPoolMap: Record<Realm, RewardPool> = realms.reduce(
  (acc, realm) => {
    acc[realm] = {
      name: 'Artefact Enchantment (' + realmToTier[realm] + ')',
      rarity: 'qitouched',
      rewards: [
        ...artefactEnchantments
          .filter((e) => e.realm === realm)
          .map((e) => ({ rarity: e.rarity, item: { name: enchantmentToItemName(e), stacks: 1 } })),
      ],
    };
    return acc;
  },
  {} as Record<Realm, RewardPool>,
);
