import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

export const charAtkEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `gleaming_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Gleaming',
        charisma: getClothingCharisma(realm, 0.1 + rarities.indexOf(rarity) * 0.025),
        combatStats: {
          artefactpower: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.03 + rarities.indexOf(rarity) * 0.01),
          ),
        },
      }),
    ),
);
