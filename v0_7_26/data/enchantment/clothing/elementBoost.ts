import { elementToName, techniqueElements } from '../../../types/element';
import { ClothingEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';
import { tr } from '../../../util/translation';

export const elementBoostEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.flatMap((rarity): ClothingEnchantment[] =>
      techniqueElements
        .filter((e) => e !== 'none')
        .map((element) => ({
          kind: `boost_${element}_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'clothing',
          name: `Enhanced ${elementToName[element]}`,
          displayName: tr(`Enhanced ${elementToName[element]}`),
          combatStats: {
            [`${element}Boost`]: (rarities.indexOf(rarity) + 1) * 3,
            power: Math.floor(
              getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
                (0.03 + rarities.indexOf(rarity) * 0.02),
            ),
          },
        })),
    ),
);

export const clothingElementBoostEnchantmentMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(elementBoostEnchantments);
