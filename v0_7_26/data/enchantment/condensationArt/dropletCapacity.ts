import { CondensationArtEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const dropletCapacityEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `dropletCapacity_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Expanded Core',
        maxDroplets: (realms.indexOf(realm) - 2) * 6 + rarities.indexOf(rarity) + 1,
        condenseEfficiency: 0,
      }),
    ),
);

export const dropletCapacityEnchantmentMap: EnchantmentMap<CondensationArtEnchantment> =
  createEnchantmentMap(dropletCapacityEnchantments);
