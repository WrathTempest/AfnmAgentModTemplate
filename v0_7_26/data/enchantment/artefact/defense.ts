import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense } from '../../../util/entityUtils';

export const defenseEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `guarding_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Guarding',
        combatStats: {
          defense: getClothingDefense(realm, 0.06 + rarities.indexOf(rarity) * 0.035),
        },
      }),
    ),
);

export const artefactDefenseEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(defenseEnchantments);
