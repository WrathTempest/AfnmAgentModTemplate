import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const charMitEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `glowing_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Glowing',
        charisma: getClothingCharisma(realm, 0.1 + rarities.indexOf(rarity) * 0.025),
        combatStats: {
          barrierMitigation: rarities.indexOf(rarity) + 1,
        },
      }),
    ),
);
