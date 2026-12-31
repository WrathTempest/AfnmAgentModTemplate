import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletAttackEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `dropletAttackArtefact_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Qi-Surging Inscription',
        combatStats: {
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.06 + rarities.indexOf(rarity) * 0.04),
          ),
        },
        restoredDroplets: 1,
      }),
    ),
);
