import { CondensationArtEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const condensingEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities.map(
      (rarity): CondensationArtEnchantment => ({
        kind: `condensing_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'condensation_art',
        name: 'Condensing',
        maxDroplets: realms.indexOf(realm) - 3 + Math.floor(rarities.indexOf(rarity) / 3) + 1,
        condenseEfficiency: (realms.indexOf(realm) - 3) * 15 + (rarities.indexOf(rarity) + 1) * 4,
      }),
    ),
);

export const condensingEnchantmentMap: EnchantmentMap<CondensationArtEnchantment> =
  createEnchantmentMap(condensingEnchantments);
