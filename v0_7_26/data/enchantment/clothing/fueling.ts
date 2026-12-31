import { expectedPowerPerMuscle } from '../../../types';
import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const invigoratingEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `invigorating_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Invigorating',
        combatStats: {
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.07 + rarities.indexOf(rarity) * 0.015),
          ),
        },
      }),
    ),
);

export const clothinginvigoratingEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(invigoratingEnchantments);
