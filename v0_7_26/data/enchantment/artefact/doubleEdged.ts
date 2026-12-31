import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const doubleEdgedEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map((rarity): ArtefactEnchantment => ({
      kind: `doubleEdged_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'artefact',
      name: 'Double Edged',
      combatStats: {
        artefactpower: Math.floor(
          getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
            (0.05 + rarities.indexOf(rarity) * 0.03),
        ),
        maxhp: -Math.floor(
          getFlatHealth(realm, 'Early') * (0.05 + rarities.indexOf(rarity) * 0.03),
        ),
      },
    })),
);
