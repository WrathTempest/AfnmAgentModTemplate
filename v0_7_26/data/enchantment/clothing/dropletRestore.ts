import { ClothingEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

export const dropletRestoreEnchantments: ClothingEnchantment[] = realms.flatMap(
  (realm): ClothingEnchantment[] =>
    rarities.map(
      (rarity): ClothingEnchantment => ({
        kind: `dropletRestore_clothing_${realm}_${rarity}`,
        realm: realm,
        rarity: rarity,
        itemKind: 'clothing',
        name: 'Unleashed Power',
        combatStats: {
          power: Math.floor(
            getScaledStat(realm, 'Early', expectedPowerPerMuscle) *
              (0.04 + rarities.indexOf(rarity) * 0.02),
          ),
          barrierMitigation: -12 + rarities.indexOf(rarity),
        },
        restoredDroplets: 1,
      }),
    ),
);
