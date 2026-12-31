import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getMaxToxicity } from '../../../util/getMaxToxicity';

export const greedyEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `greedy_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Greedy',
        combatStats: {
          maxtoxicity: Math.floor(getMaxToxicity(realm) * (0.15 + rarities.indexOf(rarity) * 0.05)),
        },
      }),
    ),
);

export const clothingGreedyEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(greedyEnchantments);
