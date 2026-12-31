import {
  ClothingEnchantment,
  realms,
  rarities,
  EnchantmentMap,
  expectedPowerPerMuscle,
} from '../../../types';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';
import { getScaledStat } from '../../../util/entityUtils';

export const formationRecoveryEnchants: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `partRecovery_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Part Recovery',
        combatStats: {
          formationPartRecovery: 1,
          artefactpower: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.1 + rarities.indexOf(rarity) * 0.05),
          ),
        },
      }),
    ),
);

export const formationRecoveryEnchantsMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(formationRecoveryEnchants);
