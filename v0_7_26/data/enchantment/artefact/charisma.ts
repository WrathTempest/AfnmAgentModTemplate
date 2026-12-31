import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const charismaEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `gaudy_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Gaudy',
        charisma: getClothingCharisma(realm, 0.25 + rarities.indexOf(rarity) * 0.05),
      }),
    ),
);

export const artefactCharismaEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(charismaEnchantments);
