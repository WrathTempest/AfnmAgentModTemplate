import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingDefense } from '../../../util/entityUtils';

export const barrierMitEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `shielding_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Shielding',
        combatStats: {
          defense: getClothingDefense(realm, 0.03 + rarities.indexOf(rarity) * 0.015),
          barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
        },
      }),
    ),
);

export const artefactBarrierMitEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(barrierMitEnchantments);
