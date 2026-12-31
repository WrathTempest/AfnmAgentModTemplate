import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const attackEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map(
      (rarity): ArtefactEnchantment => ({
        kind: `deadly_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'artefact',
        name: 'Deadly',
        combatStats: {
          artefactpower: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.04 + rarities.indexOf(rarity) * 0.02),
          ),
        },
      }),
    ),
);

export const artefactAttackEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(attackEnchantments);
