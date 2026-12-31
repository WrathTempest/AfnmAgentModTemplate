import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const violentEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `violent_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Violent',
        combatStats: {
          critchance: rarities.indexOf(rarity) + 1,
          critmultiplier: (rarities.indexOf(rarity) + 1) * 10,
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.04 + rarities.indexOf(rarity) * 0.02),
          ),
        },
      }),
    ),
);

export const clothingViolentEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(violentEnchantments);
