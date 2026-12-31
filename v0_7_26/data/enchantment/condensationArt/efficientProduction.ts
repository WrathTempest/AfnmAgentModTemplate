import { CondensationArtEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const efficientProductionEnchantments: CondensationArtEnchantment[] = realms.flatMap(
  (realm): CondensationArtEnchantment[] =>
    rarities
      .filter((e) => e === 'resplendent' || e === 'incandescent' || e === 'transcendent')
      .map(
        (rarity): CondensationArtEnchantment => ({
          kind: `efficientProduction_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'condensation_art',
          name: 'Efficient Production',
          condenseEfficiency: (realms.indexOf(realm) - 3) * 15 + (rarities.indexOf(rarity) + 1) * 5,
        }),
      ),
);

export const efficientProductionEnchantmentMap: EnchantmentMap<CondensationArtEnchantment> =
  createEnchantmentMap(efficientProductionEnchantments);
