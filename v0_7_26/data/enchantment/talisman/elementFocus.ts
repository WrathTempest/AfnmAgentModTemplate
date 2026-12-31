import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { elementToName, techniqueElements } from '../../../types/element';
import { EnchantmentMap, TalismanEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realmScaling, realms } from '../../../types/realm';

import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense } from '../../../util/entityUtils';
import { tr } from '../../../util/translation';

export const elementFocusEnchantments: TalismanEnchantment[] = realms.flatMap(
  (realm): TalismanEnchantment[] =>
    rarities.flatMap((rarity): TalismanEnchantment[] =>
      techniqueElements
        .filter((e) => e !== 'none')
        .map((element) => ({
          kind: `focus_${element}_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'talisman',
          name: `${elementToName[element]} Focus`,
          displayName: tr(`${elementToName[element]} Focus`),
          combatStats: {
            [`${element}Boost`]: Math.floor(
              (realmScaling[realm] - 1) * 1.5 +
                rarities.indexOf(rarity) * (realmScaling[realm] / 3),
            ),
            defense: -getClothingDefense(realm, 0.4),
            maxbarrier: -Math.floor(getFlatHealth(realm, 'Early') * 0.4),
          },
        })),
    ),
);

export const talismanElementFocusEnchantmentMap: EnchantmentMap<TalismanEnchantment> =
  createEnchantmentMap(elementFocusEnchantments);
