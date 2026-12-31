import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';

export const balancedEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `dancing_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Dancing',
        combatStats: {
          artefactpower: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.02 + rarities.indexOf(rarity) * 0.015),
          ),
          defense: getClothingDefense(realm, 0.05 + rarities.indexOf(rarity) * 0.02),
        },
      }),
    ),
);

export const artefactBalancedEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(balancedEnchantments);
